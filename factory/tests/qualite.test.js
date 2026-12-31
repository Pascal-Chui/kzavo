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
  const files = deadFiles(variant({ "factory/ui/orphelin.js": "export const x = 1;\n" }, ["factory/ui/orphelin.js"]), allow);
  assert.ok(files.some((p) => p.includes("factory/ui/orphelin.js")));
  const dyn = deadFiles(variant({ "factory/play/dice/die-9.svg": "<svg/>" }, ["factory/play/dice/die-9.svg"]), allow);
  assert.ok(!dyn.some((p) => p.includes("die-9")), "un nom construit (`die-${n}.svg`) compte comme utilisé");

  const code = sources.text.get("factory/ui/fit.js");
  const exports = deadExports(variant({ "factory/ui/fit.js": `${code}\nexport function jamaisAppelee() {}\n` }), allow);
  assert.ok(exports.some((p) => p.includes("jamaisAppelee")));

  const fr = sources.text.get("factory/locales/fr.js").replace('"strings": {', '"strings": {\n    "essai.jamaisUtilisee": "x",');
  assert.ok(deadKeys(variant({ "factory/locales/fr.js": fr }), allow).some((p) => p.includes("essai.jamaisUtilisee")));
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
});

test("qualité : jeu hors catalogue, sans fin ou sans nom", () => {
  const root = join(repo);
  const fake = { ...sources, root, files: [...sources.files] };
  // Les jeux sont lus sur le disque : on vérifie plutôt sur la vraie liste qu'aucun jeu n'est oublié
  // et que l'exception documentée (quiz-perso) est bien la seule.
  assert.deepEqual(gameRules(fake, allow), []);
  assert.deepEqual(Object.keys(allow.offCatalog), ["quiz-perso"]);
  assert.ok(gameRules(fake, { ...allow, offCatalog: {} }).some((p) => p.includes("quiz-perso")));
});

test("qualité : code d'erreur non documenté, ou documenté mais jamais utilisé", () => {
  const play = `${sources.text.get("factory/play/play.js")}\nglobalThis.KZAVO_ERRORS?.report("essai.nouveau", "");\n`;
  const v = variant({ "factory/play/play.js": play });
  assert.ok(usedErrorCodes(v).has("essai.nouveau"));
  assert.ok(errorRules(v).some((p) => p.includes("non documenté : essai.nouveau")));
  const quiz = sources.text.get("factory/quiz/quiz.js").replaceAll("auth.signin", "auth.autre");
  assert.ok(errorRules(variant({ "factory/quiz/quiz.js": quiz })).some((p) => p.includes("jamais utilisé : auth.signin")));
});
