// Robustesse : adresses piégées, stockage bloqué, liens de quiz trop gros, geste du Serpent.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createTranslator } from "../i18n/translator.js";
import { loadRegistry } from "../games/load-node.js";
import { guestProfile, saveGuest, keepPending, takePending } from "../net/room.js";
import { decodeQuiz, encodeQuiz } from "../ui/quiz-store.js";
import { summarizeResult } from "../factory/result.js";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

test("langue : « ?lang=constructor », « __proto__ » ou « toString » retombent sur le français", () => {
  const { locales } = loadRegistry();
  for (const lang of ["constructor", "__proto__", "toString", "hasOwnProperty", "", null, undefined, 42]) {
    const tr = createTranslator(locales, lang);
    assert.equal(tr.lang, "fr", String(lang));
    assert.equal(typeof tr.number(1200), "string");
  }
  assert.equal(createTranslator(locales, "it").lang, "it");
});

test("salles : un navigateur qui bloque le stockage n'empêche ni d'entrer en salle ni de finir une partie", () => {
  const had = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", { configurable: true, get() { throw new Error("SecurityError"); } });
  try {
    const profile = guestProfile();
    assert.ok(profile.id.startsWith("g"));
    saveGuest(profile);
    keepPending({ game: "nim", outcome: "win" });
    assert.deepEqual(takePending(), []);
  } finally {
    if (had) Object.defineProperty(globalThis, "localStorage", had); else delete globalThis.localStorage;
  }
});

test("quiz partagé : un lien qui se déplie au-delà de la taille permise est refusé sans tout décompresser", async () => {
  // 5 Mo de « a » compressés tiennent en quelques kilo-octets.
  const big = new TextEncoder().encode("a".repeat(5_000_000));
  const packed = new Uint8Array(await new Response(new Blob([big]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer());
  const b64 = Buffer.from(packed).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  assert.ok(b64.length < 20000);
  assert.equal(await decodeQuiz(`z${b64}`), null);
  // Un vrai quiz passe toujours.
  const quiz = { title: "Essai", kind: "choices", lang: "fr", items: [{ q: "Deux plus deux ?", clues: [], choices: ["3", "4", "5", "6"], answer: 1 }] };
  const link = await encodeQuiz(quiz);
  assert.equal(link[0], "z", "lien compressé");
  assert.deepEqual(await decodeQuiz(link), quiz);
});

test("résultat : seul contre le jeu, une partie perdue (sans gagnant) compte comme une défaite", () => {
  const fake = (players, winners) => ({ status: "ended", result: { winners, draw: false }, players, def: { id: "demineur", difficulty: null }, view: () => ({ modules: {} }) });
  assert.equal(summarizeResult(fake(["p1"], []), "p1").outcome, "loss");
  assert.equal(summarizeResult(fake(["p1"], ["p1"]), "p1").outcome, "win");
  assert.equal(summarizeResult(fake(["p1", "p2"], []), "p1").outcome, "end", "à plusieurs sans gagnant : fin");
});

test("décomptes : l'heure de la partie (pauses retirées) et le champ de saisie refocalisé à la reprise", () => {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const rt = readFileSync(join(root, "renderer/realtime.js"), "utf8");
  assert.doesNotMatch(rt.slice(rt.indexOf("function countdown"), rt.indexOf("return node;", rt.indexOf("function countdown"))), /Date\.now\(\)/, "countdown() lit clock(), pas Date.now()");
  const play = readFileSync(join(root, "play/play.js"), "utf8");
  assert.match(play, /globalThis\.KZAVO_GAME_NOW = gameNow;/);
  assert.match(play.slice(play.indexOf("function resumeGame()"), play.indexOf("function resumeGame()") + 600), /kz-typing-input/);
});

test("typographie française : espace insécable devant ? ! : ; (textes et fiches de jeu), autres langues intactes", () => {
  const locales = { fr: { strings: { a: "Prêt ? Go !", b: "Score : {n}", c: "« Mes quiz »" }, games: { x: { name: "X", description: "Égalité ? Bataille !" } } }, en: { strings: { a: "Ready ? Go !" }, games: {} } };
  const fr = createTranslator(locales, "fr");
  assert.equal(fr.t("a"), "Prêt\u00a0? Go\u00a0!");
  assert.equal(fr.t("b", { n: "Ana : 2" }), "Score\u00a0: Ana : 2", "le texte des joueurs n'est pas touché");
  assert.equal(fr.t("c"), "«\u00a0Mes quiz\u00a0»");
  assert.equal(fr.game("x").description, "Égalité\u00a0? Bataille\u00a0!");
  assert.equal(createTranslator(locales, "en").t("a"), "Ready ? Go !");
});

test("page de jeu : une erreur sans partie s'affiche en carte dans la scène, avec le retour au catalogue", () => {
  const play = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "play", "play.js"), "utf8");
  const fn = play.slice(play.indexOf("function showLoadError"), play.indexOf("async function boot"));
  assert.match(fn, /kz-gate kz-failed/);
  assert.match(fn, /play\.errorTitle/);
  assert.match(fn, /className: "button dark"/);
  assert.match(fn, /classList\.toggle\("sr-only", failed\)/, "texte gardé pour les lecteurs d'écran, sans doublon à l'écran");
});

test("page de jeu : un seul joueur, pas de pastille de score isolée (la ligne de points suffit)", () => {
  const play = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "play", "play.js"), "utf8");
  const fn = play.slice(play.indexOf("function placeInfo"), play.indexOf("function render()"));
  assert.match(fn, /matches\?\.\("ul\.kz-scores"\) && node\.children\.length === 1\) node\.remove\(\)/);
});

test("Passe-mots : le mot à deviner n'est pas réduit par la taille des textes des blocs", () => {
  const css = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "play", "play.css"), "utf8");
  assert.match(css, /\.kz-block:not\(\.kz-slide\) p \{ font-size: 16px; \}/);
  assert.doesNotMatch(css, /^\.kz-block p \{ font-size: 16px; \}/m);
});

test("page de jeu : le temps s'arrête pendant la question « Quitter ? » ou « Recommencer ? », et reprend si on reste", () => {
  const play = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "play", "play.js"), "utf8");
  const fn = play.slice(play.indexOf("async function confirmLoss"), play.indexOf("const restart ="));
  assert.match(fn, /const resume = holdTime\(\);/);
  assert.match(fn, /if \(!ok\) resume\(\);/);
  assert.match(fn, /pauseGame\("pause"\)/, "jeux chronométrés de la page");
  assert.match(fn, /paused\("pause"\)/, "jeux qui ont leur propre pause (Passe-mots)");
});
