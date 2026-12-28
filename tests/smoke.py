"""Smoke test: run server at localhost:8000 before executing."""
from playwright.sync_api import sync_playwright, expect
import sys
url=sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:8000/"
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path="/usr/bin/chromium",args=["--no-sandbox"])
    page=browser.new_page(viewport={"width":1440,"height":1000},locale="fr-CA")
    errors=[]
    requests=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    page.on("response",lambda response:requests.append(response.status) if response.status>=400 else None)
    page.goto(url,wait_until="networkidle")
    expect(page.locator("#popular-grid .game-card")).to_have_count(6)
    page.screenshot(path="/tmp/kzavo-desktop.png",full_page=True)
    page.get_by_role("link",name="Jouer maintenant").click()
    expect(page.locator("#catalog-grid .game-card")).to_have_count(12)
    page.locator("#search-input").fill("echecs")
    expect(page.locator("#catalog-grid .game-card")).to_have_count(1)
    page.locator("#search-input").fill("introuvable")
    expect(page.locator("#catalog-empty")).to_be_visible()
    page.get_by_role("button",name="Afficher tous les jeux").click()
    expect(page.locator("#catalog-grid .game-card")).to_have_count(12)
    page.locator("#filter-chips").get_by_role("button",name="Stratégie").click()
    expect(page.locator("#catalog-grid .game-card")).to_have_count(4)
    page.locator("#duration-filter").select_option("short")
    expect(page.locator("#catalog-grid .game-card")).to_have_count(1)
    page.locator("#mode-filter").select_option("solo")
    expect(page.locator("#catalog-empty")).to_be_visible()
    page.get_by_role("button",name="Réinitialiser les filtres").click()
    page.locator("#sort-filter").select_option("name")
    assert page.locator("#catalog-grid h3").first.inner_text()=="Association d’idées"
    page.locator("#catalog-grid [data-game=echecs] .favorite").click()
    page.get_by_role("link",name="Mes favoris",exact=True).click()
    expect(page.locator("#favorites-grid .game-card")).to_have_count(1)
    page.reload()
    expect(page.locator("#favorites-grid .game-card")).to_have_count(1)
    page.locator("#favorites-grid .favorite").click()
    expect(page.locator("#favorites-empty")).to_be_visible()
    page.get_by_role("link",name="Jeux",exact=True).click()
    page.locator("#catalog-grid [data-game=quiz] [data-play]").click()
    expect(page.get_by_role("dialog",name="Quiz de culture générale")).to_be_visible()
    page.get_by_role("button",name="Jouer",exact=True).click()
    for answer in ["Saturne","Ottawa","Fer","Pacifique"]:
        page.get_by_role("button",name=answer,exact=True).click()
        page.locator("#quiz-next").click()
    expect(page.locator("#dialog-body")).to_contain_text("4 / 4")
    page.get_by_role("button",name="Terminer").click()
    expect(page.locator("#game-dialog")).not_to_be_visible()
    page.get_by_role("link",name="Créer",exact=True).click()
    page.locator("#idea-name").fill("Test KZAVO")
    page.locator("#idea-description").fill("Une idée de jeu de logique.")
    page.get_by_role("button",name="Enregistrer mon concept").click()
    expect(page.locator("#idea-list")).to_contain_text("Test KZAVO")
    page.reload()
    expect(page.locator("#idea-list")).to_contain_text("Test KZAVO")
    page.get_by_role("link",name="Classement",exact=True).click()
    expect(page.locator("#ranking-view table tbody tr")).to_have_count(4)
    page.get_by_role("link",name="Communauté",exact=True).click()
    expect(page.locator("#community-view")).to_be_visible()
    page.get_by_role("button",name="Rechercher un jeu").click()
    expect(page.locator("#search-input")).to_be_focused()
    page.goto(url+"#jeux?cat=cartes")
    expect(page.locator("#catalog-grid .game-card")).to_have_count(1)
    for width in (320,375,390,768,1024,1440):
        page.set_viewport_size({"width":width,"height":850})
        for route in ("accueil","jeux","creer","favoris","classement","communaute"):
            page.goto(url+"#"+route)
            assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"),f"Overflow {width} {route}"
        if width==390:
            page.goto(url+"#accueil")
            page.screenshot(path="/tmp/kzavo-mobile.png",full_page=True)
            page.get_by_role("button",name="Ouvrir le menu").click()
            expect(page.get_by_role("link",name="Jeux",exact=True)).to_be_visible()
            page.keyboard.press("Escape")
            expect(page.get_by_role("button",name="Ouvrir le menu")).to_be_focused()
            page.get_by_role("button",name="Rechercher un jeu").click()
            expect(page.locator("#search-input")).to_be_focused()
    page.goto(url+"#accueil")
    assert page.locator("html").get_attribute("lang")=="fr"
    assert page.locator("main").count()==1
    assert page.locator("h1:visible").count()==1
    assert not errors,errors
    assert not requests,requests
    print("PASS: navigation, search, filters, sorting, favorites, persistence, quizzes, concepts, route links, mobile menu, keyboard focus, 36 viewport checks, no JS errors or failed HTTP responses.")
    # Language switch recovers the same IDs and updates interface and native accessibility labels.
    for lang, title, game_name in [("en","All games","Chess"),("es","Todos los juegos","Ajedrez"),("pt","Todos os jogos","Xadrez"),("it","Tutti i giochi","Scacchi"),("fr","Tous les jeux","Échecs")]:
        page.locator("#language-select").select_option(lang)
        expect(page.locator("html")).to_have_attribute("lang",lang)
        page.goto(url+"?lang="+lang+"#jeux")
        expect(page.locator("#catalog-title")).to_have_text(title)
        expect(page.locator("#catalog-grid [data-game=echecs] h3")).to_have_text(game_name)
        page.locator("#search-input").fill(game_name)
        expect(page.locator("#catalog-grid .game-card")).to_have_count(1)
        page.reload()
        expect(page.locator("html")).to_have_attribute("lang",lang)
    print("PASS: five languages, localized game results and preference retained after reload.")
    browser.close()
