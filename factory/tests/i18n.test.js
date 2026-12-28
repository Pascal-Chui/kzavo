// Directive KZAVO : aucun texte d'interface codé en dur, y compris dans les jeux.
// Ces tests vérifient la couverture des cinq langues et l'absence de texte dans le code.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { locales } from "../locales/index.js";
import { registry, autoplay } from "./helpers.js";
import { renderText, describeAction, translatorFor } from "../renderer/text.js";

const LANGS = ["fr", "en", "es", "pt", "it"];
const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const filesIn = (dir, ext = ".js") => readdirSync(new URL(dir, root)).filter((f) => f.endsWith(ext)).map((f) => `${dir}/${f}`);
const params = (text) => [...String(text).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

test("les cinq langues sont présentes, avec exactement les mêmes clés et paramètres", () => {
  assert.deepEqual(Object.keys(locales).sort(), [...LANGS].sort());
  const fr = locales.fr;
  for (const lang of LANGS) {
    const cat = locales[lang];
    assert.ok(cat.language && ["ltr", "rtl"].includes(cat.dir), lang);
    assert.deepEqual(Object.keys(cat.strings).sort(), Object.keys(fr.strings).sort(), `${lang} : clés`);
    for (const [key, value] of Object.entries(fr.strings)) {
      assert.ok(cat.strings[key].trim(), `${lang} : ${key} vide`);
      assert.deepEqual(params(cat.strings[key]), params(value), `${lang} : paramètres de ${key}`);
    }
    assert.deepEqual(Object.keys(cat.games).sort(), Object.keys(fr.games).sort(), `${lang} : jeux`);
    assert.deepEqual(Object.keys(cat.questions).sort(), Object.keys(fr.questions).sort(), `${lang} : questions`);
  }
});

test("chaque jeu et chaque question existent dans les cinq langues", () => {
  for (const { id } of registry.list()) {
    for (const lang of LANGS) assert.ok(locales[lang].games[id]?.name && locales[lang].games[id]?.description, `${lang} : games.${id}`);
  }
  for (const [contentId, bank] of Object.entries(registry.content)) {
    for (const item of bank) {
      for (const lang of LANGS) {
        const text = locales[lang].questions[item.id];
        assert.ok(text?.q, `${lang} : ${contentId}/${item.id}`);
        assert.equal(text.choices.length, item.choices, `${lang} : propositions de ${item.id}`);
      }
      assert.ok(locales.fr.strings[`theme.${item.theme}`], `thème ${item.theme}`);
    }
  }
  for (const config of registry.list()) for (const d of config.difficulties) assert.ok(locales.fr.strings[`difficulty.${d}`], `difficulty.${d}`);
});

test("les configurations et contenus ne contiennent aucun texte affiché", () => {
  for (const file of filesIn("games", ".json")) {
    const config = JSON.parse(read(file));
    assert.ok(!("name" in config) && !("description" in config), file);
  }
  for (const file of filesIn("content", ".json")) {
    for (const item of JSON.parse(read(file))) assert.deepEqual(Object.keys(item).sort(), ["answer", "choices", "id", "theme"], `${file} ${item.id}`);
  }
});

test("toute clé utilisée dans le code existe dans les catalogues", () => {
  const sources = [...filesIn("engine"), ...filesIn("components"), ...filesIn("rules"), ...filesIn("renderer"), ...filesIn("playground"), ...filesIn("play"), "scripts/play.mjs", "scripts/build-site.mjs", "playground/index.html", "play/index.html"];
  const keys = new Set();
  for (const file of sources) {
    const text = read(file);
    for (const m of text.matchAll(/["'`](error\.[A-Za-z_.]+)["'`]/g)) keys.add(m[1]);
    for (const m of text.matchAll(/\bt\("([A-Za-z_.]+)"/g)) keys.add(m[1]);
    for (const m of text.matchAll(/data-i18n(?:-aria-label)?="([A-Za-z_.]+)"/g)) keys.add(m[1]);
    for (const m of text.matchAll(/fail\("([A-Z_]+)"(?:\)|, undefined)/g)) keys.add(`error.${m[1]}`);
  }
  assert.ok(keys.size > 50, `${keys.size} clés trouvées`);
  const missing = [...keys].filter((k) => !k.endsWith(".") && !(k in locales.fr.strings));
  assert.deepEqual(missing, []);
});

test("aucun texte d'interface codé en dur dans le moteur, les composants, les règles et les renderers", () => {
  const sources = [...filesIn("engine"), ...filesIn("components"), ...filesIn("rules"), ...filesIn("renderer"), ...filesIn("playground"), ...filesIn("play"), ...filesIn("i18n"), "scripts/play.mjs", "scripts/build-site.mjs"];
  // Exceptions : messages destinés aux développeurs (configuration invalide, erreurs internes),
  // reconnus par leur contexte ou par le commentaire « message développeur ».
  const developerOnly = /throw new Error|errors\.push|validateOptions|ConfigError|^\s*return \[/;
  const offenders = [];
  for (const file of sources) {
    read(file).split("\n").forEach((line, i) => {
      const code = line.replace(/\/\/.*$/, "");
      if (developerOnly.test(code) || line.includes("// message développeur")) return;
      for (const m of code.matchAll(/(["'`])((?:(?!\1).)*)\1/g)) {
        if (/className: $/.test(code.slice(0, m.index))) continue; // classes CSS, pas du texte
        if (/[A-Za-zÀ-ÿœ]{3,} [A-Za-zÀ-ÿœ]{2,}/.test(m[2]) && !/^[\w.\-/ ]*\$\{/.test(m[2]) && !/^(use strict|kzavo-)/.test(m[2])) offenders.push(`${file}:${i + 1} ${m[2]}`);
      }
    });
  }
  assert.deepEqual(offenders, []);
  // La page de banc d'essai n'a aucun texte en dur : seulement des éléments data-i18n vides.
  const body = read("playground/index.html").split("<body>")[1].replace(/<script[\s\S]*?<\/script>/g, "").replace(/<!--[\s\S]*?-->/g, "");
  assert.deepEqual(body.replace(/<[^>]+>/g, "").trim(), "");
  // Page de jeu du site : seuls la marque KZAVO et une flèche sont écrits dans le HTML.
  const play = read("play/index.html").split("<body")[1].replace(/<script[\s\S]*?<\/script>/g, "").replace(/<!--[\s\S]*?-->/g, "");
  assert.match(play.replace(/^[^>]*>/, "").replace(/<[^>]+>/g, "").replace(/\s+/g, ""), /^(KZAVO\.)?←?$/);
});

test("chaque jeu s'affiche dans les cinq langues sans clé non traduite", () => {
  const raw = /\b(?:error|ui|status|result|player|team|cards|card|suit|dice|score|timer|questions|luck|shedding|action|difficulty|theme)\.[A-Za-z_]+/;
  for (const { id, players } of registry.list()) {
    const game = autoplay(registry.create(id, { players: Math.max(players.min, 2), seed: 1 }), { settings: { strategy: "random" }, limit: 6 });
    for (const lang of LANGS) {
      const tr = translatorFor(lang);
      const out = renderText(game, "p1", tr);
      assert.doesNotMatch(out, raw, `${id} en ${lang}`);
      for (const action of game.legalActions(game.current ?? "p1")) assert.doesNotMatch(describeAction(game, action, tr), raw, `${id} ${action.type} en ${lang}`);
    }
  }
});

test("les erreurs du moteur se traduisent dans chaque langue", () => {
  const game = registry.create("morpion", { players: 2 });
  const res = game.dispatch({ type: "board.place", player: "p2", payload: { row: 0, col: 0 } });
  assert.deepEqual(res.error, { code: "NOT_YOUR_TURN", key: "error.NOT_YOUR_TURN", params: {} });
  assert.equal(translatorFor("fr").error(res.error), "Ce n'est pas ton tour.");
  assert.equal(translatorFor("en").error(res.error), "It's not your turn.");
  assert.equal(translatorFor("it").error(res.error), "Non è il tuo turno.");
  assert.equal(translatorFor("de").lang, "fr"); // langue absente : repli sur le français
});
