// Règles de design et de traduction (AGENTS.md et DESIGN.md à la racine du dépôt).
// Ces tests échouent si un agent réintroduit des emojis ou du texte d'interface en dur.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const walk = (dir, ext) => readdirSync(join(ROOT, dir)).flatMap((f) => {
  const p = join(dir, f);
  if (statSync(join(ROOT, p)).isDirectory()) return walk(p, ext);
  return ext.test(f) ? [p] : [];
});

// Fichiers d'interface : pages, styles, rendu, traductions, configurations de jeux.
const UI_FILES = [
  "index.html", "app.js", "styles.css",
  ...walk("locales", /\.js$/),
  ...walk("factory/play", /\.(html|js|css)$/),
  ...walk("factory/studio", /\.(html|js|css)$/),
  ...walk("factory/ui", /\.(js|css)$/),
  // renderer/symbols.js : images du jeu Symbole commun, à remplacer par des illustrations
  // (comme les drapeaux) ; seule exception tolérée pour l'instant.
  ...walk("factory/renderer", /\.js$/).filter((f) => !f.replaceAll("\\", "/").endsWith("renderer/symbols.js")),
  ...walk("factory/locales", /\.js$/),
  ...walk("factory/games", /\.json$/),
];

// Emoji : tout caractère affiché en couleur par défaut, ou forcé en emoji (U+FE0F).
const EMOJI = /\p{Emoji_Presentation}|\uFE0F/u;

test("design : aucun emoji dans l'interface, les traductions ni les jeux", () => {
  const found = [];
  for (const file of UI_FILES) {
    read(file).split("\n").forEach((line, i) => {
      const m = line.match(EMOJI);
      if (m) found.push(`${file.replaceAll("\\", "/")}:${i + 1} « ${m[0]} »`);
    });
  }
  assert.deepEqual(found, [], "Emoji interdit (DESIGN.md) : utiliser une icône SVG .ico");
});

test("design : pas de symbole Unicode décoratif dans les boutons ni les styles", () => {
  // Les pictogrammes d'interface sont des icônes SVG (.ico, variables --i-*), pas des caractères.
  const DECOR = /[\u2190-\u21FF\u2300-\u23FF\u25A0-\u25FF\u2600-\u27BF\u2B00-\u2BFF]/u;
  const found = [];
  const styles = ["styles.css", ...walk("factory/play", /\.css$/), ...walk("factory/studio", /\.css$/)];
  for (const file of styles) {
    for (const m of read(file).matchAll(/content:\s*"([^"]*)"/g)) if (DECOR.test(m[1])) found.push(`${file}: content "${m[1]}"`);
  }
  for (const file of ["index.html", ...walk("factory/play", /\.html$/), ...walk("factory/studio", /\.html$/)]) {
    read(file).split("\n").forEach((line, i) => { if (DECOR.test(line)) found.push(`${file}:${i + 1}`); });
  }
  const locales = [...walk("locales", /\.js$/)];
  for (const file of locales) read(file).split("\n").forEach((line, i) => { if (DECOR.test(line)) found.push(`${file}:${i + 1}`); });
  // Chaînes de l'interface de jeu (boutons, aides) : pas de coche ni de flèche décorative.
  for (const file of walk("factory/locales", /\.js$/)) {
    read(file).split("\n").forEach((line, i) => {
      if (/^\s*"(series|play|ui|settings|room|auth|pause)\./.test(line) && /[\u2713-\u2717\u2600-\u27BF\u23E9-\u23FA]/u.test(line)) found.push(`${file}:${i + 1}`);
    });
  }
  assert.deepEqual(found.map((f) => f.replaceAll("\\", "/")), []);
});

// Texte visible dans une page HTML : il doit être porté par un élément data-i18n
// (le texte français à l'intérieur n'est qu'une valeur de repli remplacée au chargement).
const ALLOWED_TEXT = new Set(["KZ", "A", "VO", "KZAVO", ".", "FR", "·"]);
function untranslatedText(html) {
  const body = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "").replace(/<!--[\s\S]*?-->/g, "").replace(/<head>[\s\S]*?<\/head>/, "");
  const out = [];
  const re = /<([a-zA-Z][^>]*)>([^<]+)|<\/[^>]+>([^<]+)/g;
  for (const m of body.matchAll(re)) {
    const text = (m[2] ?? m[3]).trim();
    if (!text || !/\p{L}/u.test(text) || ALLOWED_TEXT.has(text)) continue;
    const openTag = m[1];
    if (openTag && /\bdata-i18n=/.test(openTag)) continue;
    if (openTag && /^option\b/.test(openTag)) continue;
    // Noms propres et marques (exemples de pseudos, logo) : translate="no".
    if (openTag && /\btranslate="no"/.test(openTag)) continue;
    out.push(text.slice(0, 40));
  }
  return out;
}

test("traduction : aucun texte en dur dans les pages du site et de la factory", () => {
  for (const file of ["index.html", "factory/play/index.html", "factory/studio/index.html"]) {
    assert.deepEqual(untranslatedText(read(file)), [], `${file} : texte sans data-i18n`);
  }
});

test("traduction : le détecteur de texte en dur repère bien un oubli", () => {
  assert.deepEqual(untranslatedText('<footer><h3>Site</h3><a data-i18n="nav.home">Accueil</a></footer>'), ["Site"]);
  assert.deepEqual(untranslatedText('<p><span data-i18n="a">x</span> suite</p>'), ["suite"]);
});


// Texte affiché écrit en dur dans les scripts du site (racine) : tout passe par t("clé").
// Une chaîne de plusieurs mots est suspecte ; le HTML des gabarits est retiré avant la mesure,
// et une liste de classes CSS (mots en minuscules avec au moins un tiret) n'est pas du texte.
function hardCodedText(source, file = "") {
  const out = [];
  source.split("\n").forEach((line, i) => {
    const code = line.replace(/\/\*.*?\*\//g, "").replace(/(^|[^:\\])\/\/.*$/, "$1");
    for (const m of code.matchAll(/(["'`])((?:\\.|(?!\1).)*)\1/g)) {
      const text = m[2].replace(/<[^>]*>/g, " ").replace(/\$\{[^}]*\}/g, " ").trim();
      if (!/[A-Za-zÀ-ÿœ]{3,} [A-Za-zÀ-ÿœ]{2,}/.test(text) || text === "use strict") continue;
      const words = text.split(/\s+/);
      if (words.every((w) => /^[a-z0-9-]+$/.test(w)) && words.some((w) => w.includes("-"))) continue;
      out.push(`${file}:${i + 1} ${text.slice(0, 60)}`);
    }
  });
  return out;
}

test("traduction : aucun texte affiché écrit en dur dans les scripts du site", () => {
  for (const file of ["app.js", "i18n.js", "select.js", "scroll.js"]) assert.deepEqual(hardCodedText(read(file), file), [], file);
  assert.deepEqual(untranslatedText(read("factory/quiz/index.html")), [], "factory/quiz/index.html : texte sans data-i18n");
});

test("traduction : le détecteur des scripts repère un texte en dur, pas les classes ni les clés", () => {
  assert.equal(hardCodedText('el.textContent = "Bonjour le monde";').length, 1);
  assert.equal(hardCodedText('x.innerHTML = `<p class="muted">Partie terminée ici</p>`;').length, 1);
  assert.deepEqual(hardCodedText('x.innerHTML = `<span class="ico ico-chevron-down"></span>${t("nav.home")}`;'), []);
  assert.deepEqual(hardCodedText('const a = t("catalog.resultMany"); // un commentaire en français'), []);
});
