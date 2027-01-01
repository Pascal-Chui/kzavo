// Chaîne qualité (scripts/quality.mjs) : le dépôt passe tous les contrôles, et chaque contrôle
// repère bien l'oubli qu'il doit repérer (on l'essaie sur une copie en mémoire des sources).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { loadSources, runAll, deadFiles, deadExports, deadKeys, siteKeys, designRules, gameRules, errorRules, usedErrorCodes, repo } from "../scripts/quality.mjs";

const sources = loadSources();
const allow = JSON.parse(readFileSync(join(repo, "factory/scripts/quality-allow.json"), "utf8"));
const baseline = JSON.parse(readFileSync(join(repo, "factory/scripts/quality-baseline.json"), "utf8"));
// Copie des sources avec quelques fichiers modifiés ou ajoutés.
// Ce fichier de test est retiré de la copie : il cite lui-même les noms qu'il invente.
const self = "factory/tests/qualite.test.js";
const variant = (changes, files = []) => ({ ...sources, files: [...sources.files, ...files], text: new Map([...[...sources.text].filter(([f]) => f !== self), ...Object.entries(changes)]) });

test("qualité : le dépôt passe tous les contrôles", () => {
  for (const [name, problems] of runAll(repo, sources)) assert.deepEqual(problems, [], name);
});

test("qualité : un fichier, un export et une clé inutilisés sont repérés", () => {
  const files = deadFiles(variant({ "factory/ui/zz-orphelin.js": "export const x = 1;\n" }, ["factory/ui/zz-orphelin.js"]), allow);
  assert.ok(files.some((p) => p.includes("factory/ui/zz-orphelin.js")));
  const dyn = deadFiles(variant({ "factory/play/dice/die-9.svg": "<svg/>" }, ["factory/play/dice/die-9.svg"]), allow);
  assert.ok(!dyn.some((p) => p.includes("die-9")), "un nom construit (`die-${n}.svg`) compte comme utilisé");

  const code = sources.text.get("factory/ui/fit.js");
  const exports = deadExports(variant({ "factory/ui/fit.js": `${code}\nexport function jamaisAppelee() {}\n` }), allow);
  assert.ok(exports.some((p) => p.includes("jamaisAppelee")));

  const fr = sources.text.get("factory/locales/fr.js").replace('"strings": {', '"strings": {\n    "essai.jamaisUtilisee": "x",');
  assert.ok(deadKeys(variant({ "factory/locales/fr.js": fr }), allow).some((p) => p.includes("essai.jamaisUtilisee")));
  const named = deadExports(variant({ "factory/ui/fit.js": `${code}\n// zzCommente est mentionnée ici\nexport function zzCommente() {}\n` }), allow);
  assert.ok(named.some((p) => p.includes("zzCommente")), "une mention dans un commentaire ne compte pas");
  const list = deadExports(variant({ "factory/ui/fit.js": `${code}\nconst zzListe = 1;\nexport { zzListe };\n` }), allow);
  assert.ok(list.some((p) => p.includes("zzListe")), "export { … } est lu");
  const page = sources.text.get("factory/play/index.html").replace('<script type="importmap">{"imports":{', '<script type="importmap">{"imports":{"../ui/zz-carte.js":"../ui/zz-carte.js?v=1",');
  const mapped = variant({ "factory/ui/zz-carte.js": "export const x = 1;\n", "factory/play/index.html": page }, ["factory/ui/zz-carte.js"]);
  assert.ok(deadFiles(mapped, allow).some((p) => p.includes("zz-carte.js")), "la table d'import générée ne compte pas comme usage");
  const testOnly = variant({ "factory/ui/zz-test-seul.js": "export const x = 1;\n", "factory/tests/zz.test.js": 'import "../ui/zz-test-seul.js";\n' }, ["factory/ui/zz-test-seul.js", "factory/tests/zz.test.js"]);
  assert.ok(deadFiles(testOnly, allow).some((p) => p.includes("zz-test-seul.js")), "un fichier cité seulement par un test est mort");
  const frTest = sources.text.get("factory/locales/fr.js").replace('"strings": {', '"strings": {\n    "essai.citeeParUnTest": "x",');
  assert.ok(deadKeys(variant({ "factory/locales/fr.js": frTest, "factory/tests/zz.test.js": 'tr.t("essai.citeeParUnTest")' }, ["factory/tests/zz.test.js"]), allow).some((p) => p.includes("essai.citeeParUnTest")), "une clé citée seulement par un test est morte");
  const gem = deadKeys(variant({}), allow);
  assert.ok(!gem.some((p) => /« (gem|stone|disc)\./.test(p)), "clés construites (`gem.${k}`, `${a ? \"disc\" : \"stone\"}.${n}`) comptées comme utilisées");
});

test("qualité : clé du site absente d'une langue", () => {
  const html = sources.text.get("index.html").replace("</main>", '<p data-i18n="essai.absente">x</p></main>');
  const problems = siteKeys(variant({ "index.html": html }));
  assert.equal(problems.filter((p) => p.includes("essai.absente")).length, 5);
});

test("qualité : couleur et variante de bouton hors charte", () => {
  const css = `${sources.text.get("styles.css")}\n.button.verte{background:#00ff7f}\n`;
  const problems = designRules(variant({ "styles.css": css }), baseline);
  assert.ok(problems.some((p) => p.includes("#00ff7f")));
  assert.ok(problems.some((p) => p.includes(".button.verte")));
  const anchor = sources.text.get("index.html").replace("</main>", '<a href="#abcdef">x</a></main>');
  assert.deepEqual(designRules(variant({ "index.html": anchor }), baseline), [], "une ancre #id n'est pas une couleur");
  // Toutes les écritures d'une couleur, dans tout le code du site (pas seulement les feuilles de style).
  const play = `${sources.text.get("factory/play/play.css")}\n.a{color:#00ff7f80}.b{color:#0f7a}.c{color:rgb(0, 255, 127)}.d{color:hsl(150 100% 50%)}\n`;
  const found = designRules(variant({ "factory/play/play.css": play }), baseline).join("\n");
  for (const c of ["#00ff7f80", "#0f7a", "rgb(0,255,127)", "hsl(150100%50%)"]) assert.ok(found.includes(c), c);
  const comp = designRules(variant({ "factory/components/essai.js": 'export const c = "#00ff7f";\n' }, ["factory/components/essai.js"]), baseline);
  assert.ok(comp.some((p) => p.includes("#00ff7f")), "une couleur dans une brique est vue");
  const html = sources.text.get("index.html").replace("</main>", '<button class="button verte">x</button></main>');
  assert.ok(designRules(variant({ "index.html": html }), baseline).some((p) => p.includes("button verte")), "classe de bouton dans le HTML");
  const js = `${sources.text.get("app.js")}\nb.className = "button turquoise";\n`;
  assert.ok(designRules(variant({ "app.js": js }), baseline).some((p) => p.includes("button turquoise")), "classe de bouton posée en JavaScript");
});

test("qualité : jeu hors catalogue, sans fin ou sans nom", () => {
  assert.deepEqual(gameRules(sources, allow), []);
  assert.deepEqual(Object.keys(allow.offCatalog), ["quiz-perso"]);
  assert.ok(gameRules(sources, { ...allow, offCatalog: {} }).some((p) => p.includes("quiz-perso")));
  const morpion = JSON.parse(sources.text.get("factory/games/morpion.json"));
  const sansFin = { ...morpion, id: "essai-sans-fin", components: morpion.components.filter((c) => c.type !== "victory") };
  const manifest = JSON.parse(sources.text.get("factory/games/manifest.json"));
  const site = JSON.parse(sources.text.get("factory/site/games.json"));
  const v = variant({
    "factory/games/essai-sans-fin.json": JSON.stringify(sansFin),
    "factory/games/manifest.json": JSON.stringify({ ...manifest, games: [...manifest.games, "essai-sans-fin"] }),
    "factory/site/games.json": JSON.stringify({ ...site, games: [...site.games, { game: "essai-sans-fin" }] }),
  }, ["factory/games/essai-sans-fin.json"]);
  const problems = gameRules(v, allow);
  assert.ok(problems.some((p) => p.includes("essai-sans-fin : aucune condition de fin")));
  assert.equal(problems.filter((p) => p.includes("essai-sans-fin : nom absent")).length, 5, "nom absent des cinq langues");
  const horsCatalogue = variant({ "factory/games/essai-sans-fin.json": JSON.stringify(morpion) }, ["factory/games/essai-sans-fin.json"]);
  const p2 = gameRules(horsCatalogue, allow).join("\n");
  assert.match(p2, /essai-sans-fin absent de factory\/games\/manifest\.json/);
  assert.match(p2, /essai-sans-fin absent du catalogue/);
});

test("qualité : code d'erreur non documenté, ou documenté mais jamais utilisé", () => {
  const play = `${sources.text.get("factory/play/play.js")}\nglobalThis.KZAVO_ERRORS?.report("essai.nouveau", "");\n`;
  const v = variant({ "factory/play/play.js": play });
  assert.ok(usedErrorCodes(v).has("essai.nouveau"));
  assert.ok(errorRules(v, allow).some((p) => p.includes("non documenté : essai.nouveau")));
  for (const call of ["report('essai.simple')", "report(`essai.gabarit`)", "info(ok ? \"essai.oui\" : \"essai.non\")"]) {
    const v2 = variant({ "factory/play/play.js": `${sources.text.get("factory/play/play.js")}\nglobalThis.KZAVO_ERRORS?.${call};\n` });
    assert.ok(errorRules(v2, allow).some((p) => /non documenté : essai\./.test(p)), call);
  }
  const dyn = variant({ "factory/play/play.js": `${sources.text.get("factory/play/play.js")}\nglobalThis.KZAVO_ERRORS?.report(inconnu, "");\n` });
  assert.ok(errorRules(dyn, allow).some((p) => p.includes("non littéral") && p.includes("inconnu")), "un code non littéral doit être justifié");
  const studio = sources.text.get("factory/studio/studio.js").replaceAll("studio.loadError", "studio.autre");
  assert.ok(errorRules(variant({ "factory/studio/studio.js": studio }), allow).some((p) => p.includes("jamais utilisé : studio.loadError")));
});

test("qualité : la lecture des catalogues voit toutes les clés (garde-fou sur l'indentation)", async () => {
  const { catalogKeys } = await import("../scripts/quality.mjs");
  const factory = (await import("../locales/fr.js")).default;
  assert.equal(catalogKeys(sources.text.get("factory/locales/fr.js")).length, Object.keys(factory.strings).length);
  const ctx = {};
  new Function("globalThis", sources.text.get("locales/fr.js"))(ctx);
  assert.equal(catalogKeys(sources.text.get("locales/fr.js")).length, Object.keys(ctx.KZAVO_LOCALES.fr.strings).length);
});

test("qualité : une clé écrite deux fois dans un catalogue est signalée", async () => {
  const { duplicateKeys } = await import("../scripts/quality.mjs");
  assert.deepEqual(duplicateKeys(sources), []);
  const fr = sources.text.get("factory/locales/fr.js").replace('    "slap.active":', '    "slap.turn": "x",\n    "slap.active":');
  assert.ok(duplicateKeys(variant({ "factory/locales/fr.js": fr })).some((p) => p.includes("en double : « slap.turn »")));
});

test("qualité : doublon dans la section des jeux, catalogue reformaté signalé", async () => {
  const { duplicateKeys } = await import("../scripts/quality.mjs");
  const fr = sources.text.get("factory/locales/fr.js");
  const games = fr.replace('  "games": {\n', '  "games": {\n    "morpion": { "name": "X" },\n');
  assert.ok(duplicateKeys(variant({ "factory/locales/fr.js": games })).some((p) => p.includes("« morpion »") && p.includes("section games")));
  const flat = fr.replace(/^ {4}"/gm, '"');
  assert.ok(duplicateKeys(variant({ "factory/locales/fr.js": flat })).some((p) => p.includes("catalogue illisible")));
});
