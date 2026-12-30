// Intégration au site KZAVO : le pont factory/site/catalog.js est à jour, et le catalogue
// du site (app.js) contient les jeux de la factory, traduits dans les cinq langues.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { buildSiteCatalog } from "../scripts/build-site.mjs";
import { registry } from "./helpers.js";

const LANGS = ["fr", "en", "es", "pt", "it"];
const site = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, site), "utf8");
const spec = JSON.parse(read("factory/site/games.json"));

// Charge le site comme le navigateur : locales, pont, i18n.js, puis app.js sans le DOM.
function loadSite({ withBridge = true } = {}) {
  const storage = new Map();
  const context = vm.createContext({ localStorage: { getItem: (k) => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v) } });
  for (const lang of LANGS) vm.runInContext(read(`locales/${lang}.js`), context);
  if (withBridge) vm.runInContext(read("factory/site/catalog.js"), context);
  vm.runInContext(read("i18n.js"), context);
  vm.runInContext(read("app.js").split('document.addEventListener("click"')[0], context);
  return (code) => JSON.parse(JSON.stringify(vm.runInContext(code, context)));
}

test("factory/site/catalog.js est à jour (npm run site)", () => {
  assert.equal(read("factory/site/catalog.js"), buildSiteCatalog());
});

test("index.html charge le pont avant i18n.js et app.js", () => {
  const html = read("index.html");
  const at = (name) => html.indexOf(name);
  assert.ok(at("./factory/site/catalog.js") > at("./locales/it.js"));
  assert.ok(at("./factory/site/catalog.js") < at("./i18n.js"));
  assert.ok(at("./i18n.js") < at("./app.js"));
});

test("les huit jeux de la factory sont dans le catalogue du site et jouables", () => {
  const exec = loadSite();
  const games = exec("games.map(({id,factory,categories,min,max,time})=>({id,factory,categories,min,max,time}))");
  const linked = games.filter((g) => g.factory);
  assert.deepEqual(linked.map((g) => g.factory).sort(), spec.games.map((e) => e.game).sort());
  assert.equal(new Set(games.map((g) => g.id)).size, games.length, "identifiants uniques");
  assert.equal(games.length, 12 + spec.games.filter((e) => !e.site).length);
  for (const g of linked) {
    assert.ok(registry.has(g.factory), g.factory);
    assert.ok(exec(`games.find(g=>g.id===${JSON.stringify(g.id)}).categories.every(id=>categoryById(id))`), g.id);
    assert.ok(g.min <= g.max && g.time[0] <= g.time[1], g.id);
  }
  // La fiche « alignement » existante ouvre le jeu Alignement 4 de la factory.
  assert.equal(games.find((g) => g.id === "alignement").factory, "alignement-4");
  assert.equal(exec('KZAVO_FACTORY.playUrl("cochon","en")'), "./factory/play/?game=cochon&lang=en");
  // Sans le pont, le site reste tel qu'avant.
  assert.equal(loadSite({ withBridge: false })("games.length"), 12);
});

test("noms, descriptions et textes des jeux ajoutés existent dans les cinq langues du site", () => {
  const exec = loadSite();
  const locales = exec("KZAVO_LOCALES");
  const ref = locales.fr;
  for (const lang of LANGS) {
    assert.deepEqual(Object.keys(locales[lang].strings).sort(), Object.keys(ref.strings).sort(), lang);
    assert.deepEqual(Object.keys(locales[lang].games).sort(), Object.keys(ref.games).sort(), lang);
    assert.ok(locales[lang].strings["factory.playable"], lang);
    for (const entry of spec.games) {
      const id = entry.site ?? entry.game;
      assert.ok(locales[lang].games[id]?.name && locales[lang].games[id]?.description, `${lang} : ${id}`);
    }
    exec(`I18n.setLocale("${lang}",{updateUrl:false})`);
    assert.equal(exec('games.find(g=>g.id==="cochon").name'), locales[lang].games.cochon.name);
  }
  // La fiche du site porte le nom libre du jeu, jamais la marque « Puissance 4 ».
  assert.equal(locales.fr.games.alignement.name, "Alignement 4");
});

test("la recherche et les filtres du site trouvent les jeux de la factory", () => {
  const exec = loadSite();
  const filter = (values) => exec(`category="all";query="";mode="all";duration="all";sort="popular";${Object.entries(values).map(([k, v]) => `${k}=${JSON.stringify(v)}`).join(";")};filtered().map(g=>g.id)`);
  exec('I18n.setLocale("fr",{updateUrl:false})');
  assert.deepEqual(filter({ query: "huit americain" }), ["huit-americain"]);
  assert.ok(filter({ category: "cartes" }).includes("huit-americain"));
  assert.ok(filter({ mode: "solo", category: "strategie" }).includes("morpion"));
  exec('I18n.setLocale("en",{updateUrl:false})');
  assert.deepEqual(filter({ query: "pig" }), ["cochon"]);
});
