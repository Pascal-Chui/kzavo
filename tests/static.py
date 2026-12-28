from pathlib import Path
from urllib.parse import urlsplit
from lxml import html
root=Path(__file__).resolve().parents[1]
doc=html.fromstring((root/"index.html").read_text())
assert doc.get("lang")=="fr"
assert len(doc.xpath("//main"))==1 and len(doc.xpath("//header/nav|//header//nav"))==1
ids=doc.xpath("//*[@id]/@id")
assert len(ids)==len(set(ids)), "Duplicate IDs"
for el in doc.xpath("//label[@for]"):
    assert el.get("for") in ids
for el in doc.xpath("//*[@aria-labelledby]"):
    for label in el.get("aria-labelledby").split():
        if label=="dialog-title": continue # inserted dynamically before dialog opens
        assert label in ids,label
for el in doc.xpath("//button|//a"):
    assert el.get("aria-label") or "".join(el.itertext()).strip(),html.tostring(el)
for el in doc.xpath("//input|//select|//textarea"):
    identifier=el.get("id")
    assert doc.xpath(f'//label[@for="{identifier}"]') or el.xpath("ancestor::label") or el.get("aria-label"),identifier
for el in doc.xpath("//link[@href]|//script[@src]"):
    path=el.get("href") or el.get("src")
    assert (root/urlsplit(path).path).is_file(),path
for item in ("assets/icons.webp","assets/visuals.webp"):
    assert (root/item).stat().st_size>0
css=(root/"styles.css").read_text()
assert "prefers-reduced-motion" in css
assert ":focus-visible" in css
assert "@media(max-width:720px)" in css
assert "skip-link" in css
print("PASS — static checks: French language, landmarks, unique IDs, input labels, names, local assets, responsiveness and reduced motion.")
