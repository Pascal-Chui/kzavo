// Tests déterministes des prototypes : mêmes graines, mêmes résultats, à chaque exécution.
import { test } from "node:test";
import assert from "node:assert/strict";
import { registry, play, autoplay } from "./helpers.js";
import { chooseAction } from "../components/ai.js";

const place = (player, col, row) => ({ type: "board.place", player, payload: row === undefined ? { col } : { row, col } });

test("chaque jeu du registre se joue jusqu'au bout avec l'IA, de façon reproductible", () => {
  for (const { id, players } of registry.list()) {
    const n = Math.max(players.min, Math.min(3, players.max));
    // IA au hasard, sauf pour les jeux dont la règle fournit son IA (un taquin ne se résout pas au hasard).
    const settings = registry.get(id).ai?.strategy === "rule" ? {} : { strategy: "random" };
    const run = () => autoplay(registry.create(id, { players: n, seed: 2026 }), { settings });
    const a = run();
    assert.equal(a.status, "ended", id);
    assert.equal(run().hash(), a.hash(), `${id} doit être déterministe`);
  }
});

// ── Quiz éclair : questions + chronomètre + score + victoire ───────────────
test("quiz : la bonne réponse n'apparaît jamais avant la fin de la question", () => {
  const game = registry.create("quiz-eclair", { players: 2, seed: 4 });
  const view = game.view("p1").modules.questions.data;
  assert.equal(view.total, 10);
  assert.equal(view.current.choices.length, 4);
  assert.equal(JSON.stringify(view).includes('"answer"'), false);
});

test("quiz : points, bonus de rapidité, double réponse refusée, passage à la question suivante", () => {
  const game = registry.create("quiz-eclair", { players: 2, seed: 4, now: 0 });
  const answer = game.state.c.questions.deck[0].answer;
  play(game, [{ type: "questions.answer", player: "p1", payload: { choice: answer }, at: 0 }]);
  assert.equal(game.state.c.score.scores.p1, 15); // 10 points + bonus complet (réponse immédiate)
  assert.match(game.dispatch({ type: "questions.answer", player: "p1", payload: { choice: answer }, at: 1 }).error.key, /questions\.answered/);
  play(game, [{ type: "questions.answer", player: "p2", payload: { choice: (answer + 1) % 4 }, at: 7500 }]);
  assert.equal(game.state.c.score.scores.p2, 0);
  assert.equal(game.state.c.questions.index, 1);
  const previous = game.view("p2").modules.questions.data.previous;
  assert.deepEqual(previous.results, { p1: true, p2: false });
  assert.equal(previous.answer, answer);
});

test("quiz : le chrono fait passer la question quand personne ne répond", () => {
  const game = registry.create("quiz-eclair", { players: 2, now: 0 });
  game.tick(14999);
  assert.equal(game.state.c.questions.index, 0);
  game.tick(15000);
  assert.equal(game.state.c.questions.index, 1);
  assert.match(game.dispatch({ type: "questions.answer", player: "p1", payload: { choice: 0, q: 0 }, at: 15001 }).error.key, /questions\.past/);
  for (let t = 30000; game.status === "playing"; t += 15000) game.tick(t);
  assert.deepEqual(game.result, { winners: ["p1", "p2"], draw: true, reason: "exhausted" });
});

// ── Alignement 4 : grille + gravité + tours + alignement + IA ─────────────
test("alignement 4 : victoire verticale et IA qui gagne ou bloque", () => {
  const game = play(registry.create("alignement-4", { players: 2 }), [place("p1", 3), place("p2", 4), place("p1", 3), place("p2", 4), place("p1", 3)]);
  // p2 doit bloquer la colonne 3
  assert.deepEqual(chooseAction(game, "p2", { depth: 2 }).payload, { col: 3 });
  play(game, [place("p2", 0)]);
  // p1 doit gagner tout de suite
  assert.deepEqual(chooseAction(game, "p1", { depth: 2 }).payload, { col: 3 });
  play(game, [place("p1", 3)]);
  assert.deepEqual(game.result, { winners: ["p1"], draw: false, reason: "line" });
});

// ── Morpion : sixième jeu, configuration seule ────────────────────────────
test("morpion : l'IA au niveau avancé ne perd jamais contre un joueur au hasard", () => {
  for (const seed of [1, 2, 3]) {
    const game = registry.create("morpion", { players: 2, seed, difficulty: "avance" });
    while (game.status === "playing") {
      const settings = game.current === "p1" ? { strategy: "random", seed: seed * 100 + game.log.length } : {};
      play(game, [chooseAction(game, game.current, settings)]);
    }
    assert.ok(!game.result.winners.includes("p1"), `graine ${seed}`);
  }
});

// ── Huit américain : cartes + mélange + distribution + tours + règle ──────
test("huit américain : distribution et défausse initiale", () => {
  const game = registry.create("huit-americain", { players: 2, seed: 9 });
  const c = game.state.c.cards;
  assert.equal(c.hands.p1.length, 7);
  assert.equal(c.hands.p2.length, 7);
  assert.equal(c.discard.length, 1);
  assert.equal(c.draw.length, 52 - 15);
  assert.equal(registry.create("huit-americain", { players: 4 }).state.c.cards.hands.p4.length, 5);
});

test("huit américain : couleur ou valeur obligatoire, le 8 impose une couleur, passer après avoir pioché", () => {
  const game = registry.create("huit-americain", { players: 2, seed: 9 });
  const c = game.state.c.cards;
  const p = game.current;
  // On fixe une main et une défausse connues pour tester la règle.
  const id = (suit, rank) => Object.values(c.cards).find((x) => x.suit === suit && x.rank === rank).id;
  c.discard = [id("H", "5")];
  c.hands[p] = [id("H", "K"), id("S", "5"), id("C", "2"), id("D", "8")];
  assert.match(game.dispatch({ type: "cards.play", player: p, payload: { card: id("C", "2") } }).error.key, /mustMatch/);
  assert.match(game.dispatch({ type: "shedding.pass", player: p }).error.key, /drawFirst/);
  assert.match(game.dispatch({ type: "cards.play", player: p, payload: { card: id("D", "8") } }).error.key, /chooseSuit/);
  const plays = game.legalActions(p).filter((a) => a.type === "cards.play").map((a) => c.cards[a.payload.card].rank + (a.payload.suit ?? ""));
  assert.deepEqual(plays.sort(), ["5", "8C", "8D", "8H", "8S", "K"]);
  play(game, [{ type: "cards.play", player: p, payload: { card: id("D", "8"), suit: "C" } }]);
  const other = game.current;
  assert.notEqual(other, p);
  assert.equal(game.state.c.shedding.declaredSuit, "C");
  play(game, [{ type: "cards.draw", player: other }, { type: "shedding.pass", player: other }]);
  assert.equal(game.current, p);
});

test("huit américain : une partie complète entre IA se termine par une main vide", () => {
  const game = autoplay(registry.create("huit-americain", { players: 4, seed: 12 }));
  assert.equal(game.result.reason, "emptyHand");
  assert.equal(game.state.c.cards.hands[game.result.winners[0]].length, 0);
});

// ── Cochon : dés + tours + score + règle stop-ou-encore ───────────────────
test("cochon : un 1 annule le tour, encaisser ajoute au score", () => {
  const game = registry.create("cochon", { players: 2, seed: 1 });
  let guard = 0;
  while (guard++ < 200) {
    const p = game.current;
    const before = game.state.c.score.scores[p];
    play(game, [{ type: "dice.roll", player: p }]);
    if (game.current !== p) {
      // Un 1 : total du tour perdu, main passée, lancer conservé pour l'affichage.
      assert.deepEqual(game.state.c.luck.lastBust, { player: p, values: [1] });
      assert.equal(game.state.c.luck.turnTotal, 0);
      assert.equal(game.state.c.score.scores[p], before);
      break;
    }
    const total = game.state.c.luck.turnTotal;
    assert.equal(total, game.state.c.dice.values[0]);
    play(game, [{ type: "luck.hold", player: p }]);
    assert.equal(game.state.c.score.scores[p], before + total);
  }
  assert.ok(guard < 200);
  assert.match(game.dispatch({ type: "luck.hold", player: game.current }).error.key, /rollFirst/);
});

test("cochon : l'IA prudente encaisse plus tôt que l'IA audacieuse", () => {
  const holdsAt = (difficulty) => {
    const game = registry.create("cochon", { players: 2, seed: 5, difficulty });
    const totals = [];
    autoplay(game);
    game.log.forEach((a, i) => a.type === "luck.hold" && totals.push(i));
    return totals.length;
  };
  assert.ok(holdsAt("facile") > holdsAt("difficile"));
});

// ── Paires : cartes + grille + tours + score + règle ──────────────────────
test("paires : les cartes sont cachées, une paire trouvée rapporte un point et fait rejouer", () => {
  const game = registry.create("paires", { players: 2, seed: 3 });
  const view = game.view("p1").modules.board.data;
  assert.equal(view.cells.length, 16);
  assert.ok(view.cells.every((c) => c.hidden));
  const cells = game.state.c.board.cells;
  const first = cells.findIndex(Boolean);
  const twin = cells.findIndex((c, i) => i !== first && c.card.symbol === cells[first].card.symbol);
  const flip = (player, i) => ({ type: "pairs.flip", player, payload: { row: Math.floor(i / 4), col: i % 4 } });
  play(game, [flip("p1", first), flip("p1", twin)]);
  assert.equal(game.state.c.score.scores.p1, 1);
  assert.equal(game.current, "p1");
  assert.equal(game.state.c.board.cells[first], null);
});

test("paires : une erreur laisse les cartes visibles puis les recache au retournement suivant", () => {
  const game = registry.create("paires", { players: 2, seed: 3 });
  const cells = game.state.c.board.cells;
  const a = 0;
  const b = cells.findIndex((c, i) => i > 0 && c.card.symbol !== cells[0].card.symbol);
  const flip = (player, i) => ({ type: "pairs.flip", player, payload: { row: Math.floor(i / 4), col: i % 4 } });
  play(game, [flip("p1", a), flip("p1", b)]);
  assert.equal(game.current, "p2");
  assert.equal(game.view("p2").modules.board.data.cells[a].card.symbol, cells[a].card.symbol);
  const c = game.state.c.board.cells.findIndex((x, i) => x && i !== a && i !== b);
  play(game, [flip("p2", c)]);
  assert.ok(game.view("p2").modules.board.data.cells[a].hidden);
});

test("paires : en solo, la partie se termine quand la grille est vide", () => {
  const game = autoplay(registry.create("paires", { players: 1, difficulty: "facile" }));
  assert.deepEqual(game.result, { winners: ["p1"], draw: false, reason: "gridCleared" });
  assert.equal(game.state.c.score.scores.p1, 6);
});

// ── Capitales en équipes : septième jeu, configuration seule ──────────────
test("capitales en équipes : questions à tour de rôle, points à l'équipe", () => {
  const game = registry.create("capitales-equipes", { players: 4, seed: 8, now: 0 });
  assert.equal(game.current, "p1");
  const answer = game.state.c.questions.deck[0].answer;
  play(game, [{ type: "questions.answer", player: "p1", payload: { choice: answer }, at: 10 }]);
  assert.deepEqual(game.state.c.score.scores, { A: 1, B: 0 });
  assert.equal(game.current, "p2");
  assert.equal(game.dispatch({ type: "questions.answer", player: "p3", payload: { choice: 0 } }).error.key, "error.NOT_YOUR_TURN");
  game.tick(20010); // p2 ne répond pas à temps : la main passe
  assert.equal(game.current, "p3");
});
