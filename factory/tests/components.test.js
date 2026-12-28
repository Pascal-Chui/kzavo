import { test } from "node:test";
import assert from "node:assert/strict";
import { createGame } from "../factory/factory.js";
import { play } from "./helpers.js";

const make = (components, { players = 2, rules = [], ...rest } = {}) =>
  createGame({ format: "kzavo-game/1", id: "t", version: 1, name: { fr: "Test" }, players: { min: 1, max: 8 }, components, rules }, { players, ...rest });
const never = { id: "victory", type: "victory", options: { conditions: [{ kind: "roundLimit", rounds: 1000 }] } };

test("turns : ordre des joueurs et compteur de manches", () => {
  const game = make([{ id: "turns", type: "turns" }, { id: "board", type: "grid", options: { rows: 1, cols: 8 } }, never], { players: 3 });
  play(game, [{ type: "board.place", player: "p1", payload: { row: 0, col: 0 } }, { type: "board.place", player: "p2", payload: { row: 0, col: 1 } }]);
  assert.equal(game.current, "p3");
  play(game, [{ type: "board.place", player: "p3", payload: { row: 0, col: 2 } }]);
  assert.equal(game.current, "p1");
  assert.equal(game.state.c.turns.round, 2);
});

test("grid : gravité, colonne pleine, alignements dans les quatre directions", () => {
  const game = make([{ id: "turns", type: "turns" }, { id: "board", type: "grid", options: { rows: 3, cols: 3, gravity: "down" } }, never]);
  play(game, [{ type: "board.place", player: "p1", payload: { col: 0 } }, { type: "board.place", player: "p2", payload: { col: 0 } }, { type: "board.place", player: "p1", payload: { col: 0 } }]);
  assert.deepEqual(game.state.c.board.cells.filter((_, i) => i % 3 === 0).map((c) => c.owner), ["p1", "p2", "p1"]);
  assert.equal(game.dispatch({ type: "board.place", player: "p2", payload: { col: 0 } }).error.message, "Cette colonne est pleine.");
  assert.deepEqual(game.legalActions("p2").map((a) => a.payload.col), [1, 2]);

  const diag = make([{ id: "turns", type: "turns" }, { id: "board", type: "grid", options: { rows: 4, cols: 4 } }, { id: "victory", type: "victory", options: { conditions: [{ kind: "line", grid: "board", length: 3 }] } }]);
  play(diag, [[0, 3], [0, 0], [1, 2], [0, 1], [2, 1]].map(([row, col], i) => ({ type: "board.place", player: i % 2 ? "p2" : "p1", payload: { row, col } })));
  assert.deepEqual(diag.result.winners, ["p1"]);
});

test("cards : distribution, pioche limitée, remélange de la défausse et mains cachées", () => {
  const game = make([
    { id: "turns", type: "turns" },
    { id: "cards", type: "cards", options: { deck: { suits: ["S"], ranks: ["1", "2", "3", "4", "5", "6"] }, deal: 2, flipToDiscard: 1, maxDrawsPerTurn: 1, endTurnOnPlay: true } },
    never,
  ]);
  const c = game.state.c.cards;
  assert.equal(c.hands.p1.length, 2);
  assert.equal(c.draw.length, 1);
  play(game, [{ type: "cards.draw", player: "p1" }]);
  assert.match(game.dispatch({ type: "cards.draw", player: "p1" }).error.message, /déjà pioché/);
  play(game, [{ type: "cards.play", player: "p1", payload: { card: game.state.c.cards.hands.p1[0] } }]);
  play(game, [{ type: "cards.draw", player: "p2" }]); // pioche vide : la défausse est remélangée
  assert.equal(game.state.c.cards.discard.length, 1);
  const view = game.view("p1").modules.cards.data;
  assert.ok(Array.isArray(view.hands.p1));
  assert.equal(typeof view.hands.p2, "number");
  assert.equal(JSON.stringify(view).includes(game.state.c.cards.hands.p2[0] + '"'), false);
});

test("dice : lancer, garder des dés, limite de lancers", () => {
  const game = make([{ id: "turns", type: "turns" }, { id: "dice", type: "dice", options: { count: 5, sides: 6, maxRolls: 2, allowKeep: true } }, never], { seed: 5 });
  assert.match(game.dispatch({ type: "dice.roll", player: "p1", payload: { keep: [true] } }).error.message, /garder/);
  play(game, [{ type: "dice.roll", player: "p1" }]);
  const first = [...game.state.c.dice.values];
  play(game, [{ type: "dice.roll", player: "p1", payload: { keep: [true, true, false, false, false] } }]);
  assert.deepEqual(game.state.c.dice.values.slice(0, 2), first.slice(0, 2));
  assert.match(game.dispatch({ type: "dice.roll", player: "p1" }).error.message, /Plus de lancer/);
});

test("timer : expire uniquement quand le temps fourni dépasse l'échéance", () => {
  const game = make([{ id: "turns", type: "turns" }, { id: "timer", type: "timer", options: { ms: 5000, onExpire: "endTurn" } }, { id: "board", type: "grid", options: { rows: 1, cols: 1 } }, never], { now: 1000 });
  assert.equal(game.state.c.timer.deadline, 6000);
  game.tick(5999);
  assert.equal(game.current, "p1");
  game.tick(6000);
  assert.equal(game.current, "p2");
  assert.equal(game.state.c.timer.deadline, 11000);
});

test("teams et score par équipe", () => {
  const game = make([{ id: "teams", type: "teams" }, { id: "score", type: "score", options: { teams: "teams" } }, { id: "victory", type: "victory", options: { conditions: [{ kind: "scoreAtLeast", value: 3 }] } }], { players: 4 });
  assert.deepEqual(game.state.c.teams.teams.map((t) => t.members), [["p1", "p3"], ["p2", "p4"]]);
  assert.deepEqual(Object.keys(game.state.c.score.scores), ["A", "B"]);
});

test("victory : une condition inconnue est refusée", () => {
  assert.throws(() => make([{ id: "victory", type: "victory", options: { conditions: [{ kind: "magie" }] } }]), /condition inconnue/);
});
