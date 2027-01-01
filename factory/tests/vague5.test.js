// Cinquième vague : temps réel et réflexes (réflexes, serpent, séquence, frappe), cartes de
// rapidité (bataille, bataille corse, totem, cartes éclair, symbole commun), quiz en direct
// (salles, QR code) et séries de mots en équipe (Passe-mots).
// Tests déterministes (graines fixes, horloge simulée), sans réseau.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registry, play, createWithoutCountdown } from "./helpers.js";
import { chooseAction } from "../components/ai.js";
import { restore } from "../engine/engine.js";
import { rngApi } from "../engine/rng.js";
import { projectivePlane, symbolDeck, commonSymbol, standardDeck, shapeDeck } from "../generators/decks.js";
import { hash01 } from "../components/realtime.js";
import { fold } from "../rules/typing.js";
import { encodeQR, qrSvgPath } from "../net/qr.js";
import { createHost, createClient, memoryNetwork, makeRoomCode, normalizeCode, guestProfile, keepPending, takePending } from "../net/room.js";
import { translatorFor, renderText, describeAction } from "../renderer/text.js";
import { locales } from "../locales/index.js";

const rng = (seed = 1) => rngApi({ rng: seed });
const LANGS = ["fr", "en", "es", "pt", "it"];
const WAVE5 = ["reflexes", "serpent", "sequence", "course-frappe", "bataille", "bataille-corse", "attrape-totem", "speed", "symbole-commun", "quiz-direct", "passe-mots"];
const AI_GAMES = WAVE5.filter((id) => id !== "passe-mots");
const content = (name) => JSON.parse(readFileSync(new URL(`../content/${name}.json`, import.meta.url), "utf8"));
const tickOf = (game) => game.def.modules.find((m) => m.type === "realtime")?.options.tick ?? 250;

// Partie en temps réel simulée : l'horloge avance d'un top, puis chaque IA peut agir.
function run(game, { limit = 3_600_000, humans = [] } = {}) {
  let at = game.state.meta.clock;
  const end = at + limit;
  while (game.status === "playing" && at < end) {
    at += tickOf(game);
    game.tick(at);
    for (const p of game.players) {
      if (game.status !== "playing" || humans.includes(p)) continue;
      const action = chooseAction(game, p);
      if (action) {
        const res = game.dispatch({ ...action, at });
        if (!res.ok) throw new Error(`${game.def.id} : action de l'IA refusée ${res.error.key}`);
      }
    }
  }
  return game;
}
// Passe-mots : pas d'IA, un joueur humain qui trouve un mot sur deux.
function runSeries(game) {
  let at = game.state.meta.clock, n = 0;
  while (game.status === "playing" && n < 1000) {
    at += 2000;
    game.tick(at);
    const actions = game.legalActions(game.current);
    if (actions.length) game.dispatch({ ...actions[n % actions.length], at });
    n++;
  }
  return game;
}
const act = (game, type, player, payload = {}, ms = 10) => game.dispatch({ type, player, payload, at: game.state.meta.clock + ms });

// ── Toutes les parties se terminent ──
test("les jeux de la vague 5 se terminent à chaque niveau, seul ou à plusieurs, avec un état de fin clair", () => {
  for (const id of WAVE5) {
    const config = registry.get(id);
    for (const difficulty of Object.keys(config.difficulty.levels)) {
      for (const count of [...new Set([config.players.min, Math.min(4, config.players.max)])]) {
        const game = registry.create(id, { players: count, seed: 7, difficulty, lang: "pt", now: 1000 });
        if (id === "passe-mots") runSeries(game); else run(game);
        assert.equal(game.status, "ended", `${id} ${difficulty} ${count}`);
        assert.ok(Array.isArray(game.result.winners) && typeof game.result.draw === "boolean", `${id} résultat`);
      }
    }
  }
});

test("vague 5 : sauvegarde et rejeu (tops d'horloge compris) redonnent la même partie", () => {
  for (const id of AI_GAMES) {
    const game = registry.create(id, { players: registry.get(id).players.min === 1 ? 2 : registry.get(id).players.min, seed: 5, difficulty: "normal", now: 1000 });
    run(game, { limit: 8000 });
    assert.equal(restore(game.def, game.save()).hash(), game.hash(), id);
  }
});

test("vague 5 : chaque jeu s'affiche et décrit ses coups dans les cinq langues, sans clé brute", () => {
  for (const id of WAVE5) {
    for (const lang of LANGS) {
      const game = registry.create(id, { players: 2, seed: 3, difficulty: "normal", lang, now: 1000 });
      if (id === "passe-mots") act(game, "series.start", "p1"); else run(game, { limit: 3000, humans: ["p1"] });
      const tr = translatorFor(lang);
      const text = renderText(game, "p1", tr);
      assert.doesNotMatch(text, /\b(reflex|snake|sequence|typing|war|slap|totem|speed|spot|series|pad|shape|color|symbol|dir)\.[a-zA-Z]+/, `${id} ${lang} : ${text}`);
      for (const p of game.players) {
        for (const a of game.legalActions(p).slice(0, 20)) assert.doesNotMatch(describeAction(game, a, tr), /action\.unknown|\b[a-z]+\.[a-z]+\.[a-z]+|undefined/, `${id} ${a.type} ${lang}`);
      }
    }
  }
});

// ── Briques génériques ──
test("plan projectif : n² + n + 1 cartes de n + 1 symboles, deux cartes partagent exactement un symbole", () => {
  for (const n of [2, 3, 5, 7]) {
    const cards = projectivePlane(n);
    assert.equal(cards.length, n * n + n + 1);
    for (const c of cards) assert.equal(new Set(c).size, n + 1);
    for (let i = 0; i < cards.length; i++) for (let j = i + 1; j < cards.length; j++) {
      assert.equal(cards[i].filter((s) => cards[j].includes(s)).length, 1, `${n} : ${i}/${j}`);
    }
  }
  assert.throws(() => projectivePlane(4));
  const deck = symbolDeck(rng(2), 5);
  assert.ok(commonSymbol(deck[0], deck[1]) !== undefined);
  const cards = standardDeck(rng(3));
  assert.equal(new Set(cards.map((c) => `${c.rank}${c.suit}`)).size, 52);
  assert.equal(shapeDeck(rng(4), { shapes: 8, colors: 4, copies: 2, specials: { everyone: 4 } }).length, 68);
});

test("temps réel : temps de réaction de l'IA déterministe, dans l'intervalle, sans toucher au hasard de la partie", () => {
  const game = registry.create("reflexes", { players: 2, seed: 1, now: 1000 });
  const before = game.state.rng;
  const delays = Array.from({ length: 50 }, (_, i) => {
    const r = hash01("p2", i * 977, "x");
    assert.ok(r >= 0 && r < 1);
    return r;
  });
  assert.ok(new Set(delays).size > 40, "tirages variés");
  assert.equal(hash01("p2", 5, "x"), hash01("p2", 5, "x"));
  chooseAction(game, "p2");
  assert.equal(game.state.rng, before, "l'IA ne tire pas dans le générateur de la partie");
});

// ── Réflexes ──
test("réflexes : faux départ, leurre, bonus du plus rapide, manche close quand tout le monde a touché", () => {
  const game = registry.create("reflexes", { players: 2, seed: 2, now: 1000 });
  const s = () => game.state.c.reflex;
  play(game, [{ type: "reflex.tap", player: "p1", payload: {}, at: 1100 }]);
  assert.equal(s().taps.p1.early, true, "toucher avant le signal = faux départ");
  assert.equal(act(game, "reflex.tap", "p1").ok, false, "une seule touche par manche");
  game.state.c.reflex.decoy = false;
  game.tick(s().goAt);
  assert.equal(s().phase, "go");
  play(game, [{ type: "reflex.tap", player: "p2", payload: {}, at: s().goAt + 300 }]);
  assert.equal(s().phase, "pause", "tout le monde a touché");
  assert.deepEqual(game.state.c.score.scores, { p1: -5, p2: 8 + 5 }, "pénalité, points selon la vitesse et bonus");
  // Leurre : le toucher coûte des points.
  game.tick(s().until);
  game.state.c.reflex.decoy = true;
  game.tick(s().goAt);
  play(game, [{ type: "reflex.tap", player: "p1", payload: {}, at: s().goAt + 100 }]);
  assert.equal(s().taps.p1.decoy, true);
});

// ── Serpent ──
test("serpent : demi-tour refusé, fruit mangé = plus long et un point, mur mortel, bords traversables en mode wrap", () => {
  const game = registry.create("serpent", { players: 1, seed: 3, now: 1000 });
  const sn = () => game.state.c.snake.snakes.p1;
  assert.equal(act(game, "snake.turn", "p1", { dir: "W" }).ok, false, "demi-tour interdit");
  const s = game.state.c.snake;
  const head = sn().body[0];
  s.fruits = [head + 1];
  const length = sn().body.length;
  game.tick(s.next);
  assert.equal(sn().body.length, length, "il avance");
  game.tick(game.state.c.snake.next);
  assert.equal(sn().body.length, length + 1, "il a grandi");
  assert.equal(game.state.c.score.scores.p1, 1);
  // Droit vers le mur : la partie s'arrête.
  for (let i = 0; i < 40 && game.status === "playing"; i++) game.tick(game.state.c.snake.next);
  assert.equal(game.status, "ended");
  const wrap = registry.create("serpent", { players: 1, seed: 3, now: 1000, difficulty: "facile" });
  for (let i = 0; i < 40; i++) wrap.tick(wrap.state.c.snake.next);
  assert.equal(wrap.status, "playing", "on ressort de l'autre côté");
});

test("serpent à plusieurs : le dernier en vie gagne", () => {
  const game = registry.create("serpent", { players: 2, seed: 4, now: 1000 });
  game.state.c.snake.snakes.p2.alive = false;
  game.tick(game.state.c.snake.next);
  assert.equal(game.status, "ended");
  assert.deepEqual(game.result.winners, ["p1"]);
});

// ── Séquence ──
test("séquence : démonstration puis saisie ; réussite = suite plus longue ; erreur = fin en solo", () => {
  const game = registry.create("sequence", { players: 1, seed: 5, now: 1000 });
  const s = () => game.state.c.sequence;
  assert.equal(act(game, "sequence.press", "p1", { pad: 0 }).ok, false, "on attend la démonstration");
  game.tick(s().inputAt);
  assert.equal(s().phase, "input");
  play(game, [{ type: "sequence.press", player: "p1", payload: { pad: s().seq[0] }, at: s().inputAt + 10 }]);
  assert.equal(s().seq.length, 2, "la suite s'allonge");
  game.tick(s().inputAt);
  play(game, [{ type: "sequence.press", player: "p1", payload: { pad: (s().seq[0] + 1) % 4 }, at: s().inputAt + 10 }]);
  assert.equal(game.status, "ended");
  assert.equal(game.state.c.score.scores.p1, 1);
});

// ── Course de frappe ──
test("frappe : accents et majuscules facultatifs, mauvais mot refusé, fin du temps = joueur suivant", () => {
  assert.equal(fold("Éléphant "), "elephant");
  const game = registry.create("course-frappe", { players: 2, seed: 6, now: 1000, lang: "fr" });
  const s = () => game.state.c.typing;
  play(game, [{ type: "typing.go", player: "p1", payload: {}, at: 1100 }]);
  assert.equal(act(game, "typing.type", "p1", { text: "zzzz" }).ok, false);
  const word = s().word;
  play(game, [{ type: "typing.type", player: "p1", payload: { text: word.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") }, at: 1200 }]);
  assert.equal(game.state.c.score.scores.p1, [...word].length);
  game.tick(s().endsAt);
  assert.equal(game.current, "p2");
  assert.equal(s().phase, "ready");
});

// ── Cartes ──
test("bataille : la plus forte carte remporte le pli ; égalité = bataille avec une carte cachée", () => {
  const game = registry.create("bataille", { players: 2, seed: 7, now: 1000 });
  const s = game.state.c.war;
  s.piles.p1.unshift({ id: "x1", suit: "S", rank: "9", value: 9 }, { id: "x2", suit: "S", rank: "2", value: 2 }, { id: "x3", suit: "S", rank: "K", value: 13 });
  s.piles.p2.unshift({ id: "y1", suit: "H", rank: "9", value: 9 }, { id: "y2", suit: "H", rank: "3", value: 3 }, { id: "y3", suit: "H", rank: "4", value: 4 });
  const before = s.piles.p1.length;
  play(game, [{ type: "war.flip", player: "p1", payload: {}, at: 1100 }, { type: "war.flip", player: "p2", payload: {}, at: 1200 }]);
  assert.equal(game.state.c.war.war, true, "égalité");
  play(game, [{ type: "war.flip", player: "p1", payload: {}, at: 1300 }, { type: "war.flip", player: "p2", payload: {}, at: 1400 }]);
  assert.equal(game.state.c.war.last.winner, "p1");
  assert.equal(game.state.c.war.piles.p1.length, before - 3 + 6, "il ramasse les six cartes");
});

test("bataille corse : doublé ramassé, tape à tort pénalisée, défi d'une figure gagné par son auteur", () => {
  const game = registry.create("bataille-corse", { players: 2, seed: 8, now: 1000 });
  const s = () => game.state.c.slap;
  s().hands.p1.unshift({ id: "a", suit: "S", rank: "7", value: 7 }, { id: "b", suit: "S", rank: "J", value: 11 });
  s().hands.p2.unshift({ id: "z", suit: "C", rank: "5", value: 5 }, { id: "c", suit: "H", rank: "7", value: 7 }, { id: "d", suit: "H", rank: "2", value: 2 });
  play(game, [{ type: "slap.flip", player: "p1", payload: {}, at: 1100 }]);
  const count = s().hands.p2.length;
  play(game, [{ type: "slap.slap", player: "p2", payload: {}, at: 1150 }]);
  assert.equal(s().hands.p2.length, count - 1, "tape à tort : une carte sous la pile");
  play(game, [{ type: "slap.flip", player: "p2", payload: {}, at: 1200 }]);
  assert.equal(s().pile.at(-1).rank, s().pile.at(-2).rank, "doublé");
  play(game, [{ type: "slap.slap", player: "p1", payload: {}, at: 1250 }]);
  assert.equal(s().pile.length, 0);
  assert.equal(s().last.reason, "double");
  assert.equal(s().current, "p1", "le gagnant repart");
  // Valet : p2 a un essai, rate, et p1 ramasse après le délai.
  play(game, [{ type: "slap.flip", player: "p1", payload: {}, at: 1300 }]);
  assert.deepEqual(s().challenge, { by: "p1", left: 1 });
  s().hands.p2.unshift({ id: "e", suit: "D", rank: "5", value: 5 });
  play(game, [{ type: "slap.flip", player: "p2", payload: {}, at: 1400 }]);
  assert.equal(s().claim.by, "p1");
  game.tick(s().claim.at);
  assert.equal(s().last.reason, "challenge");
});

test("totem : duel gagné, faute, carte « tous » ; les cartes bloquent pendant un duel", () => {
  const game = registry.create("attrape-totem", { players: 2, seed: 9, now: 1000 });
  const s = () => game.state.c.totem;
  s().hands.p1.unshift({ id: "a", shape: 3, color: 0 });
  s().hands.p2.unshift({ id: "b", shape: 3, color: 2 });
  play(game, [{ type: "totem.flip", player: "p1", payload: {}, at: 1100 }, { type: "totem.flip", player: "p2", payload: {}, at: 1200 }]);
  assert.equal(game.view("p1").modules.totem.data.duel, true);
  assert.equal(act(game, "totem.flip", "p1").ok, false, "duel en cours");
  const p2 = s().hands.p2.length;
  play(game, [{ type: "totem.grab", player: "p1", payload: {}, at: 1300 }]);
  assert.equal(s().hands.p2.length, p2 + 2, "le perdant reprend les deux piles visibles");
  assert.equal(s().last.kind, "won");
  const p1 = s().hands.p1.length;
  play(game, [{ type: "totem.grab", player: "p1", payload: {}, at: 1400 }]);
  assert.equal(s().last.kind, "fault");
  assert.equal(s().hands.p1.length, p1, "aucune pile visible à ramasser");
  s().hands[s().current].unshift({ id: "z", special: "everyone" });
  play(game, [{ type: "totem.flip", player: s().current, payload: {}, at: 1500 }, { type: "totem.grab", player: "p2", payload: {}, at: 1600 }]);
  assert.equal(s().last.kind, "everyone");
  assert.ok(s().center.length >= 1, "pile glissée sous le totem");
});

test("cartes éclair : seulement une carte voisine, l'as touche le roi ; blocage = nouvelles cartes au centre", () => {
  const game = registry.create("speed", { players: 2, seed: 10, now: 1000 });
  const s = () => game.state.c.speed;
  s().center = [[{ id: "k", suit: "S", rank: "K", value: 13 }], [{ id: "f", suit: "H", rank: "5", value: 5 }]];
  s().hands.p1 = [{ id: "a", suit: "C", rank: "A", value: 1 }, { id: "n", suit: "C", rank: "9", value: 9 }];
  s().hands.p2 = [{ id: "t", suit: "D", rank: "10", value: 10 }];
  assert.equal(act(game, "speed.play", "p1", { card: "n", pile: 0 }).ok, false, "9 sur roi refusé");
  play(game, [{ type: "speed.play", player: "p1", payload: { card: "a", pile: 0 }, at: 1100 }]);
  assert.equal(s().center[0].at(-1).rank, "A");
  // Plus personne ne peut jouer : après le délai, une carte de chaque réserve.
  s().hands.p1 = [{ id: "n", suit: "C", rank: "9", value: 9 }];
  s().draws.p1 = [];
  const stalls = s().stalls;
  game.tick(1200);
  game.tick(1200 + 1600);
  assert.equal(s().stalls, stalls + 1);
});

test("symbole commun : un mauvais symbole bloque, le bon gagne la carte du centre", () => {
  const game = registry.create("symbole-commun", { players: 2, seed: 11, now: 1000 });
  const s = () => game.state.c.spot;
  const right = commonSymbol(s().mine.p1, s().center);
  const wrong = s().mine.p1.symbols.find((x) => x !== right);
  play(game, [{ type: "spot.spot", player: "p1", payload: { symbol: wrong }, at: 1100 }]);
  assert.equal(act(game, "spot.spot", "p1", { symbol: right }).ok, false, "bloqué");
  game.tick(1100 + 1300);
  const center = s().center.id;
  play(game, [{ type: "spot.spot", player: "p1", payload: { symbol: right }, at: 2500 }]);
  assert.equal(s().mine.p1.id, center);
  assert.equal(game.state.c.score.scores.p1, 1);
  const view = game.view("p1").modules.spot.data;
  assert.ok(view.center.symbols.every((id) => locales.it.strings[`symbol.${id}`]), "chaque symbole a un nom");
});

// ── Passe-mots ──
test("passe-mots : prêts → un chrono pour la série → les mots passés reviennent → fin de série → équipe suivante", () => {
  const game = createWithoutCountdown("passe-mots", { players: 2, seed: 12, now: 1000, lang: "fr", overrides: { series: { seconds: 20, series: 1, themes: ["classic"] } } });
  const s = () => game.state.c.series;
  const data = () => game.view(game.current).modules.series.data;
  assert.equal(s().phase, "ready");
  assert.equal(data().word, null, "aucun mot avant « prêts »");
  play(game, [{ type: "series.start", player: "p1", payload: {}, at: 1100 }]);
  assert.deepEqual(s().words.map((w) => w.level), ["easy", "easy", "medium", "medium", "hard"]);
  assert.ok(s().words.every((w) => w.theme === "classic"));
  assert.equal(data().index, 0, "Mot 1/5 au départ");
  const second = s().words[1].word;
  // Mot 1 trouvé, mot 2 passé : on voit le mot 3, puis le mot 2 revient en dernier avec son numéro.
  play(game, [{ type: "series.found", player: "p1", payload: {}, at: 1200 }, { type: "series.pass", player: "p1", payload: {}, at: 1300 }]);
  assert.equal(data().index, 2, "Mot 3/5 après un mot passé");
  play(game, [3, 4, 5].map((k) => ({ type: "series.found", player: "p1", payload: {}, at: 1300 + k * 100 })));
  assert.equal(s().phase, "word", "il reste le mot passé");
  assert.equal(data().word.word, second);
  assert.equal(data().index, 1, "le mot passé garde son numéro (Mot 2/5)");
  // Le passer encore ne termine pas la série : il revient tant qu'il reste du temps.
  play(game, [{ type: "series.pass", player: "p1", payload: {}, at: 2000 }]);
  assert.equal(data().word.word, second);
  game.tick(1100 + 20000);
  assert.equal(s().phase, "end", "temps écoulé : fin de série");
  assert.equal(s().words[1].result, "timeout");
  assert.equal(game.state.c.score.scores.p1, 4, "1 point par mot trouvé, quel que soit son niveau");
  play(game, [{ type: "series.next", player: "p1", payload: {}, at: 21200 }]);
  assert.equal(game.current, "p2");
  play(game, [{ type: "series.start", player: "p2", payload: {}, at: 21300 }]);
  const words = [...game.state.c.series.used];
  assert.equal(new Set(words).size, words.length, "aucun mot ne revient d'une série à l'autre");
});

test("passe-mots : banques propres à chaque langue, mêmes thèmes nommés, série classique en français", () => {
  const fr = content("passe-mots-fr");
  assert.deepEqual([fr.themes.classic.easy.length, fr.themes.classic.medium.length, fr.themes.classic.hard.length], [400, 400, 200]);
  const themes = ["home", "food", "jobs", "animals", "sport", "transport", "places"];
  for (const lang of LANGS) {
    const bank = content(`passe-mots-${lang}`);
    for (const t of themes) {
      assert.ok(bank.themes[t], `${lang} ${t}`);
      const words = Object.values(bank.themes[t]).flat();
      assert.equal(new Set(words).size, words.length, `${lang} ${t} sans doublon`);
      assert.ok(bank.themes[t].easy.length >= 5 && bank.themes[t].hard.length >= 3);
    }
    for (const t of Object.keys(bank.themes)) assert.ok(locales[lang].strings[`theme.${t}`], `${lang} theme.${t}`);
    for (const c of ["blue", "red", "green", "yellow"]) assert.ok(locales[lang].strings[`series.team.${c}`]);
  }
  // Les banques ne sont pas des traductions mot à mot.
  assert.notDeepEqual(content("passe-mots-es").themes.food.easy, content("passe-mots-it").themes.food.easy);
});

// ── QR code ──
test("QR code : taille selon la version, motifs de repérage aux trois coins, résultat stable", () => {
  const small = encodeQR("KZAVO");
  assert.equal(small.version, 1);
  assert.equal(small.size, 21);
  const url = "https://pascal-chui.github.io/kzavo/factory/play/?game=quiz-direct&room=K7QM2&lang=fr";
  const qr = encodeQR(url);
  assert.equal(qr.size, qr.version * 4 + 17);
  const finder = (x, y) => [0, 6].every((d) => qr.modules[y][x + d] && qr.modules[y + d][x]) && qr.modules[y + 3][x + 3] && !qr.modules[y + 1][x + 1];
  assert.ok(finder(0, 0) && finder(qr.size - 7, 0) && finder(0, qr.size - 7));
  assert.equal(qr.modules[qr.size - 8][8], true, "module sombre obligatoire");
  assert.deepEqual(encodeQR(url).modules, qr.modules);
  assert.match(qrSvgPath(qr).path, /^M\d+ \d+h1v1h-1z/);
  assert.throws(() => encodeQR("x".repeat(600)));
});

// ── Salles en direct ──
test("salle : l'hôte et trois téléphones jouent la même partie ; chacun n'agit que pour sa place", () => {
  const net = memoryNetwork();
  let clock = 5000;
  const now = () => clock;
  const create = (setup) => registry.create(setup.game, { players: setup.players, seed: setup.seed, now: setup.now, lang: setup.lang, difficulty: setup.difficulty ?? undefined, overrides: setup.overrides });
  const restoreGame = (setup, entries) => { const g = create(setup); entries.forEach((e) => g.dispatch(e)); return g; };
  const host = createHost({ transport: net.connect(), code: "ABCDE", game: "quiz-direct", createGame: create, now });
  const clients = ["Ana", "Bo", "Chloé"].map((name, i) => createClient({ transport: net.connect(), code: "ABCDE", profile: { id: `g${i}`, name }, restore: restoreGame, now }));
  assert.deepEqual(host.players().map((p) => p.name), ["Ana", "Bo", "Chloé"]);
  assert.equal(clients[0].lobby.players.length, 3);
  host.start({ seed: 9, lang: "es" });
  assert.deepEqual(clients.map((c) => c.seat), ["p1", "p2", "p3"]);
  assert.equal(host.game.view("p1").players[1].name, "Bo");
  // Un joueur ne peut pas répondre à la place d'un autre, même avec un message forgé.
  net.connect().send({ t: "act", id: "g0", action: { type: "questions.answer", player: "p2", payload: { choice: 0 } } });
  assert.equal(host.game.log.length, 0);
  const flushAll = () => new Promise((r) => setTimeout(r, 300));
  return (async () => {
    for (const [i, c] of clients.entries()) { clock += 100; c.act({ type: "questions.answer", player: c.seat, payload: { choice: i % 4 } }); }
    await flushAll();
    for (const c of clients) assert.equal(c.game.hash(), host.game.hash(), "même état partout");
    // Tops d'horloge : seuls ceux qui changent la partie sont diffusés.
    assert.equal(host.tick(), false);
    clock += 60000;
    assert.equal(host.tick(), true, "le chrono expire : question suivante");
    // Un téléphone qui arrive en retard reçoit une copie complète.
    const late = createClient({ transport: net.connect(), code: "ABCDE", profile: { id: "g0", name: "Ana" }, restore: restoreGame, now });
    await flushAll();
    for (const c of [...clients, late]) assert.equal(c.game.hash(), host.game.hash());
    assert.equal(late.seat, "p1", "même profil : même place");
    host.close();
  })();
});

test("salle : codes lisibles, profil invité gardé, points mis de côté jusqu'à la connexion", () => {
  const code = makeRoomCode(() => 0.5);
  assert.match(code, /^[A-Z2-9]{5}$/);
  assert.equal(normalizeCode(" ab-c 12 "), "ABC12");
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) };
  const a = guestProfile(storage, () => 0.3);
  assert.deepEqual(guestProfile(storage, () => 0.9), a, "le même profil revient");
  keepPending({ game: "quiz-direct", outcome: "win", score: 300 }, storage);
  assert.deepEqual(takePending(storage), [{ game: "quiz-direct", outcome: "win", score: 300 }]);
  assert.deepEqual(takePending(storage), []);
});

// ── Renderer DOM ──
function fakeDocument() {
  class Node {
    constructor(tag) { this.tagName = tag; this.children = []; this.dataset = {}; this.style = { setProperty() {} }; this.attrs = {}; this.listeners = {}; this.hidden = false; this.disabled = false; this.className = ""; this.parent = null; }
    append(...nodes) { for (const n of nodes) if (n !== null && n !== undefined && n !== false) { this.children.push(n); if (n instanceof Node) n.parent = this; } }
    replaceChildren(...nodes) { this.children = []; this.append(...nodes); }
    replaceWith(node) { const i = this.parent.children.indexOf(this); this.parent.children[i] = node; node.parent = this.parent; }
    setAttribute(k, v) { this.attrs[k] = v; }
    addEventListener(type, fn) { this.listeners[type] = fn; }
    get classList() { const self = this; return { toggle(name, on) { const set = new Set(self.className.split(" ").filter(Boolean)); if (on) set.add(name); else set.delete(name); self.className = [...set].join(" "); } }; }
    *walk() { yield this; for (const c of this.children) if (c instanceof Node) yield* c.walk(); }
  }
  return { createElement: (tag) => new Node(tag), addEventListener() {}, Node };
}

test("renderer DOM : les 11 jeux se dessinent et un appui déclenche un coup légal", async () => {
  globalThis.document = fakeDocument();
  try {
    const { renderBoard } = await import("../renderer/dom.js");
    for (const id of WAVE5) {
      for (const lang of ["fr", "es"]) {
        const game = registry.create(id, { players: 2, seed: 4, now: 1000, lang });
        // Séquence : on attend la fin de la démonstration.
        if (id === "sequence") game.tick(game.state.c.sequence.inputAt);
        const acted = [];
        const viewer = game.current ?? "p1";
        const { status, nodes } = renderBoard(game, { tr: translatorFor(lang), viewer, humans: new Set(game.players), onAct: (a) => acted.push(a) });
        assert.ok(status && nodes.length, `${id} dessiné`);
        const root = document.createElement("div");
        root.append(...nodes);
        const live = [...root.walk()].filter((n) => n.tagName === "button" && !n.disabled && (n.onclick || n.onpointerdown));
        assert.ok(live.length, `${id} : un bouton actif`);
        const pick = live[0];
        if (pick.onpointerdown) pick.onpointerdown({ preventDefault() {} }); else pick.onclick({ detail: 0 });
        assert.ok(acted.length >= 1, `${id} : un coup choisi`);
        const res = game.dispatch({ ...acted[0], at: game.state.meta.clock + 1 });
        assert.ok(res.ok, `${id} : coup accepté (${res.error?.key})`);
      }
    }
  } finally {
    delete globalThis.document;
  }
});
