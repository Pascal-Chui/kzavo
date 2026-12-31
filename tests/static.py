"""Contrôles statiques des pages du site, sans dépendance (bibliothèque standard de Python 3).

Accueil (index.html) : langue, repères, identifiants uniques, libellés, noms accessibles, ressources
locales, styles adaptés au téléphone et au mouvement réduit. Pages de la factory (jeu, quiz, atelier) :
identifiants uniques, ressources locales et journal des erreurs chargé en premier.
"""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

root = Path(__file__).resolve().parents[1]
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}


class Node:
    def __init__(self, tag, attrs, parent):
        self.tag, self.attrs, self.parent, self.children, self.text = tag, dict(attrs), parent, [], []

    def get(self, name):
        return self.attrs.get(name)

    def walk(self):
        yield self
        for child in self.children:
            yield from child.walk()

    def all_text(self):
        return "".join(self.text) + "".join(c.all_text() for c in self.children)

    def ancestors(self):
        node = self.parent
        while node is not None:
            yield node
            node = node.parent


class Builder(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.doc = Node("#document", [], None)
        self.current = self.doc

    def handle_starttag(self, tag, attrs):
        node = Node(tag, attrs, self.current)
        self.current.children.append(node)
        if tag not in VOID:
            self.current = node

    def handle_startendtag(self, tag, attrs):
        self.current.children.append(Node(tag, attrs, self.current))

    def handle_endtag(self, tag):
        node = self.current
        while node is not self.doc and node.tag != tag:
            node = node.parent
        if node is not self.doc:
            self.current = node.parent

    def handle_data(self, data):
        self.current.text.append(data)


def parse(path):
    builder = Builder()
    builder.feed(path.read_text(encoding="utf-8"))
    return builder.doc


def local_assets(doc, page):
    for el in doc.walk():
        path = (el.tag == "link" and el.get("href")) or (el.tag == "script" and el.get("src"))
        if path and not urlsplit(path).scheme and not path.startswith("//"):
            target = (page.parent / urlsplit(path).path).resolve()
            assert target.is_file(), f"{page.name} : ressource introuvable {path}"


def unique_ids(doc, page):
    ids = [el.get("id") for el in doc.walk() if el.get("id")]
    assert len(ids) == len(set(ids)), f"{page} : identifiants en double {sorted({i for i in ids if ids.count(i) > 1})}"
    return set(ids)


# ── Accueil ──
home = root / "index.html"
doc = parse(home)
nodes = list(doc.walk())
html_el = next(el for el in nodes if el.tag == "html")
assert html_el.get("lang") == "fr", "index.html : lang=\"fr\" attendu"
assert sum(el.tag == "main" for el in nodes) == 1, "index.html : un seul <main>"
assert sum(el.tag == "nav" and any(a.tag == "header" for a in el.ancestors()) for el in nodes) == 1, "index.html : une seule navigation dans l'en-tête"
ids = unique_ids(doc, "index.html")
for el in nodes:
    if el.tag == "label" and el.get("for"):
        assert el.get("for") in ids, f"label for={el.get('for')} sans champ"
    for label in (el.get("aria-labelledby") or "").split():
        if label == "dialog-title":
            continue  # inséré avant l'ouverture de la fenêtre
        assert label in ids, f"aria-labelledby={label} introuvable"
    if el.tag in ("button", "a"):
        assert el.get("aria-label") or el.all_text().strip(), f"<{el.tag}> sans nom accessible : {el.attrs}"
    if el.tag in ("input", "select", "textarea"):
        ident = el.get("id")
        labelled = any(n.tag == "label" and n.get("for") == ident for n in nodes) or any(a.tag == "label" for a in el.ancestors()) or el.get("aria-label")
        assert labelled, f"champ sans libellé : {ident}"
local_assets(doc, home)
for item in ("assets/icons.webp", "assets/visuals.webp"):
    assert (root / item).stat().st_size > 0, item
css = (root / "styles.css").read_text(encoding="utf-8")
for needle in ("prefers-reduced-motion", ":focus-visible", "@media(max-width:720px)", "skip-link"):
    assert needle in css, f"styles.css : {needle} attendu"

# ── Pages de la factory ──
for rel in ("factory/play/index.html", "factory/quiz/index.html", "factory/studio/index.html", "factory/playground/index.html"):
    page = root / rel
    pdoc = parse(page)
    unique_ids(pdoc, rel)
    local_assets(pdoc, page)
    scripts = [el.get("src") for el in pdoc.walk() if el.tag == "script" and el.get("src")]
    assert scripts and "ui/errors.js" in scripts[0], f"{rel} : factory/ui/errors.js doit être le premier script"
    assert next(el for el in pdoc.walk() if el.tag == "html").get("lang"), f"{rel} : attribut lang manquant"

print("PASS — static checks: French language, landmarks, unique IDs, input labels, names, local assets, responsiveness and reduced motion; factory pages: unique IDs, local assets, error journal first.")
