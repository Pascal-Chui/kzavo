// Voile « En construction » : seuls les jeux marqués "ready" dans site/games.json sont ouverts à tous.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { buildSiteCatalog } from "../scripts/build-site.mjs";
import { locales } from "../locales/index.js";

test("catalogue du site : jeux prêts ouverts, les autres en construction", () => {
  const sandbox = { globalThis: {} };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(buildSiteCatalog(), sandbox);
  const { games, building } = sandbox.KZAVO_FACTORY;
  const ready = games.filter((g) => !g.building).map((g) => g.factory).sort();
  assert.equal(ready.join(","), "alignement-4,anagrammes,atteindre-cible,attrape-totem,awale,bataille,bataille-corse,bataille-navale,bible-qui-suis-je,bible-versets,blocs,calcudoku,calcul-mental,capitales-equipes,cochon,code-secret,course-cometes,course-frappe,dames,demineur,devinettes-indices,echecs,enigmes-logiques,faire-24,fais-deviner,frise,fusion-tuiles,gemmes,go,gomoku,groupes-mots,huit-americain,intrus,mahjong-solitaire,mime,moisson-etoiles,morpion,mot-mystere,mots-meles,nim,nonogramme,paires,passe-mots,pendu,pipopipette,plus-moins,pousse-caisses,qui-suis-je,quiz-biblique,quiz-direct,quiz-eclair,quiz-paliers,reflexes,relier-couleurs,reversi,sequence,serpent,speed,sudoku,suites-logiques,taquin,vrai-faux");
  assert.equal(building("serpent"), false);
  assert.equal(building("symbole-commun"), true);
  assert.equal(building("taquin"), false);
  assert.equal(building("bataille"), false);
  assert.equal(building("echecs"), false);
  assert.equal(building("dames"), false);
  assert.equal(building("gemmes"), false);
  // Une fiche du site reliée à un jeu en construction garde le voile après merge().
  const merged = sandbox.KZAVO_FACTORY.merge([{ id: "symbole-commun", categories: [] }]);
  assert.equal(merged.find((g) => g.id === "symbole-commun").building, true);
});

test("textes du voile dans les cinq langues, et blocage sur la page de jeu", () => {
  for (const [lang, cat] of Object.entries(locales)) {
    for (const key of ["site.building", "site.buildingText", "site.buildingAdmin", "play.building"]) assert.ok(cat.strings[key], `${lang} ${key}`);
  }
  const play = readFileSync(new URL("../play/play.js", import.meta.url), "utf8");
  assert.match(play, /KZAVO_FACTORY\?\.building\?\.\(gameId\) && !\(await globalThis\.KZAVO_ROLE\?\.isAdmin\?\.\(\)\)/);
  const role = readFileSync(new URL("../ui/role.js", import.meta.url), "utf8");
  assert.match(role, /role === "admin"/);
  assert.doesNotMatch(role, /@/, "aucune adresse e-mail dans le code");
});
