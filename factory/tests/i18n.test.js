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
// Contenus écrits séparément dans chaque langue (mots, groupes, déduction) : <id>-<langue>.
const PER_LANG = /-(fr|en|es|pt|it)$/;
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
  // Banques dont les propositions sont communes (option `labels` des questions : Vrai / Faux).
  const shared = new Set(registry.list().flatMap(({ id }) => registry.get(id).components.filter((m) => m.type === "questions" && m.options?.labels).map((m) => String(m.options.bank).slice(9))));
  for (const [contentId, bank] of Object.entries(registry.content)) {
    if (!Array.isArray(bank) || PER_LANG.test(contentId)) continue; // contenus écrits par langue : tests dédiés
    for (const item of bank) {
      for (const lang of LANGS) {
        const text = locales[lang].questions[item.id];
        assert.ok(text?.q, `${lang} : ${contentId}/${item.id}`);
        if (item.choices && !shared.has(contentId)) assert.equal(text.choices.length, item.choices, `${lang} : propositions de ${item.id}`);
        if (item.clues) assert.equal(text.clues?.length, item.clues, `${lang} : indices de ${item.id}`);
      }
      if (item.theme !== undefined) assert.ok(locales.fr.strings[`theme.${item.theme}`], `thème ${item.theme}`);
    }
  }
  for (const config of registry.list()) for (const d of config.difficulties) assert.ok(locales.fr.strings[`difficulty.${d}`], `difficulty.${d}`);
});

test("les configurations et contenus ne contiennent aucun texte affiché", () => {
  for (const file of filesIn("games", ".json")) {
    const config = JSON.parse(read(file));
    assert.ok(!("name" in config) && !("description" in config), file);
  }
  // Contenus communs à toutes les langues : seulement des identifiants, des nombres et des
  // thèmes ; les textes sont dans les catalogues. Les contenus écrits par langue (mots,
  // groupes, déduction) ont leurs propres tests.
  const ALLOWED = new Set(["answer", "choices", "clues", "id", "level", "theme", "year"]);
  for (const file of filesIn("content", ".json")) {
    if (PER_LANG.test(file.slice(8, -5))) continue;
    for (const item of JSON.parse(read(file))) {
      assert.ok(typeof item.id === "string", `${file} : id`);
      for (const [k, v] of Object.entries(item)) assert.ok(ALLOWED.has(k) && (k === "id" || k === "theme" || Number.isInteger(v)), `${file} ${item.id} : ${k}`);
    }
  }
});

// Les banques de mots sont du contenu propre à chaque langue (pas des traductions mot à
// mot) : une par langue, mêmes thèmes partout, chaque thème traduit (theme.<id>).
test("une banque de mots par langue, avec les mêmes thèmes, tous nommés dans les catalogues", () => {
  const banks = Object.fromEntries(LANGS.map((lang) => [lang, JSON.parse(read(`content/words-${lang}.json`))]));
  const themes = Object.keys(banks.fr.themes).sort();
  for (const lang of LANGS) {
    const bank = banks[lang];
    assert.deepEqual(Object.keys(bank.themes).sort(), themes, `${lang} : thèmes`);
    assert.equal(new Set(bank.alphabet).size, [...bank.alphabet].length, `${lang} : alphabet`);
    for (const theme of themes) {
      assert.ok(bank.themes[theme].length >= 20, `${lang} : ${theme}`);
      assert.ok(locales[lang].strings[`theme.${theme}`], `${lang} : theme.${theme}`);
    }
    assert.ok(bank.five.length >= 50, `${lang} : mots de cinq lettres`);
  }
});

test("toute clé utilisée dans le code existe dans les catalogues", () => {
  const sources = [...filesIn("engine"), ...filesIn("components"), ...filesIn("rules"), ...filesIn("renderer"), ...filesIn("playground"), ...filesIn("play"), "scripts/play.mjs", "scripts/build-site.mjs", "playground/index.html", "play/index.html", ...filesIn("studio"), "studio/index.html", ...filesIn("ui")];
  const keys = new Set();
  for (const file of sources) {
    const text = read(file);
    for (const m of text.matchAll(/["'`](error\.[A-Za-z_.]+)["'`]/g)) keys.add(m[1]);
    for (const m of text.matchAll(/\bt\("([A-Za-z_.]+)"/g)) keys.add(m[1]);
    for (const m of text.matchAll(/data-i18n(?:-aria-label)?="([A-Za-z_.]+)"/g)) keys.add(m[1]);
    for (const m of text.matchAll(/fail\("([A-Z_]+)"(?:\)|, undefined)/g)) keys.add(`error.${m[1]}`);
  }
  assert.ok(keys.size > 50, `${keys.size} clés trouvées`);
  // Une clé plurielle est appelée sans suffixe : elle existe sous sa forme « .other ».
  const missing = [...keys].filter((k) => !k.endsWith(".") && !(k in locales.fr.strings) && !(`${k}.other` in locales.fr.strings));
  assert.deepEqual(missing, []);
});

test("aucun texte d'interface codé en dur dans le moteur, les composants, les règles et les renderers", () => {
  const sources = [...filesIn("engine"), ...filesIn("components"), ...filesIn("rules"), ...filesIn("renderer"), ...filesIn("playground"), ...filesIn("play"), ...filesIn("studio"), ...filesIn("i18n"), ...filesIn("ui"), "scripts/play.mjs", "scripts/build-site.mjs"];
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
  // Atelier : même règle.
  const studio = read("studio/index.html").split("<body")[1].replace(/<script[\s\S]*?<\/script>/g, "").replace(/<!--[\s\S]*?-->/g, "");
  assert.match(studio.replace(/^[^>]*>/, "").replace(/<[^>]+>/g, "").replace(/\s+/g, ""), /^(KZAVO\.)?←?$/);
});

// Clés produites par la fabrique intelligente et la couche IA (décisions, contrôles,
// fonctionnalités, briques, erreurs) : toutes traduites, pour que l'atelier n'affiche
// jamais une clé brute.
test("les clés de la fabrique, de la bibliothèque et de la couche IA existent dans les catalogues", async () => {
  const { FEATURE_IDS } = await import("../builder/features.js");
  const { ComponentLibrary } = await import("../library/registry.js");
  const { AIError } = await import("../ai/core/errors.js");
  const keys = new Set();
  for (const file of [...filesIn("builder"), ...filesIn("library"), ...filesIn("ai/core")]) {
    for (const m of read(file).matchAll(/key: ["'`]((?:decision|check|builder|schema)\.[A-Za-z_.]+)["'`]/g)) keys.add(m[1]);
  }
  for (const id of FEATURE_IDS) keys.add(`feature.${id}`);
  for (const m of new ComponentLibrary().list()) keys.add(m.summary);
  for (const code of ["disabled", "unauthorized", "forbidden", "rate_limited", "budget_exceeded", "invalid_input", "invalid_output", "refused", "truncated", "timeout", "upstream", "unavailable", "not_configured"]) keys.add(new AIError(code).key);
  for (const stage of ["schema", "factory", "library", "resolve", "simulation", "assemble"]) keys.add(`studio.stage.${stage}`);
  assert.ok(keys.size > 100, `${keys.size} clés`);
  for (const lang of LANGS) assert.deepEqual([...keys].filter((k) => !(k in locales[lang].strings) && !(`${k}.other` in locales[lang].strings)), [], lang);
});

test("chaque jeu s'affiche dans les cinq langues sans clé non traduite", () => {
  const raw = /\b(?:error|ui|status|result|player|team|cards|card|suit|dice|score|timer|questions|luck|shedding|action|difficulty|theme)\.[A-Za-z_]+/;
  for (const { id, players } of registry.list()) {
    const game = autoplay(registry.create(id, { players: Math.max(players.min, Math.min(2, players.max)), seed: 1 }), { settings: { strategy: "random" }, limit: 6 });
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

// Pluriel générique (Intl.PluralRules) : une clé « x.one » a toujours sa forme « x.other »,
// et la forme est choisie selon la langue affichée, nombre brut en paramètre.
test("pluriel : formes CLDR complètes et choisies selon la langue", () => {
  const categories = new Set(["zero", "one", "two", "few", "many", "other"]);
  for (const lang of LANGS) {
    const keys = Object.keys(locales[lang].strings);
    for (const key of keys) {
      const m = key.match(/^(.+)\.(zero|one|two|few|many)$/);
      if (m && categories.has(m[2])) assert.ok(keys.includes(`${m[1]}.other`), `${lang} : ${m[1]}.other manquant`);
      assert.ok(!(keys.includes(`${key}.one`) || keys.includes(`${key}.other`)), `${lang} : ${key} existe aussi au pluriel`);
    }
  }
  const it = translatorFor("it");
  assert.equal(it.t("mines.count", { count: 1 }), "1 mina intorno");
  assert.equal(it.t("mines.count", { count: 3 }), "3 mine intorno");
  const fr = translatorFor("fr");
  assert.equal(fr.t("mines.count", { count: 0 }), "0 mine autour"); // en français, 0 est au singulier
  assert.equal(fr.t("mines.count", { count: 2 }), "2 mines autour");
  assert.equal(fr.t("cards.count", { count: 1000 }), `${fr.number(1000)} cartes`); // nombre formaté
  const en = translatorFor("en");
  assert.equal(en.t("mines.count", { count: 0 }), "0 mines around");
  assert.equal(en.t("cards.count", { count: 1 }), "1 card");
  assert.equal(translatorFor("es").t("inventory.hidden", { player: "Ana", count: 1 }), "Ana 1 objeto");
  assert.equal(translatorFor("pt").plural("builder.badBrief", 2), "A análise produziu um resultado inválido (2 problemas): foi recusado.");
  // « many » (1 000 000 en italien) : repli sur « other ».
  assert.equal(it.t("cards.count", { count: 1e6 }), `${it.number(1e6)} carte`);
  // Clé inconnue : la clé elle-même, comme pour t().
  assert.equal(it.t("absent.key", { count: 2 }), "absent.key");
});
