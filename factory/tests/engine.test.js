import { test } from "node:test";
import assert from "node:assert/strict";
import { registry, play, autoplay } from "./helpers.js";
import { rngApi, seedFrom } from "../engine/rng.js";
import { hashState, stableStringify } from "../engine/hash.js";
import { step, restore } from "../engine/engine.js";
import { connectPeer, createMemoryHub } from "../engine/sync.js";

test("le générateur aléatoire est reproductible", () => {
  const a = rngApi({ rng: seedFrom("kzavo") });
  const b = rngApi({ rng: seedFrom("kzavo") });
  const seqA = Array.from({ length: 20 }, () => a.int(1, 6));
  assert.deepEqual(seqA, Array.from({ length: 20 }, () => b.int(1, 6)));
  assert.ok(seqA.every((v) => v >= 1 && v <= 6));
  assert.deepEqual(a.shuffle([1, 2, 3, 4, 5]).sort(), [1, 2, 3, 4, 5]);
});

test("l'empreinte ne dépend pas de l'ordre des clés", () => {
  assert.equal(stableStringify({ b: 1, a: [2, { d: 3, c: 4 }] }), '{"a":[2,{"c":4,"d":3}],"b":1}');
  assert.equal(hashState({ x: 1, y: 2 }), hashState({ y: 2, x: 1 }));
  assert.notEqual(hashState({ x: 1 }), hashState({ x: 2 }));
});

test("step() est pure : l'état d'origine n'est jamais modifié", () => {
  const game = registry.create("morpion", { players: 2 });
  const before = structuredClone(game.state);
  const res = step(game.def, game.state, { type: "board.place", player: "p1", payload: { row: 0, col: 0 } });
  assert.equal(res.ok, true);
  assert.deepEqual(game.state, before);
  assert.notDeepEqual(res.state, before);
});

test("le moteur refuse les actions invalides sans changer l'état", () => {
  const game = registry.create("morpion", { players: 2 });
  const hash = game.hash();
  assert.equal(game.dispatch({ type: "board.place", player: "p2", payload: { row: 0, col: 0 } }).error.code, "NOT_YOUR_TURN");
  assert.equal(game.dispatch({ type: "board.fly", player: "p1" }).error.code, "UNKNOWN_ACTION");
  assert.equal(game.dispatch({ type: "board.place", player: "p9", payload: { row: 0, col: 0 } }).error.code, "UNKNOWN_PLAYER");
  assert.equal(game.dispatch({ type: "board.place", player: "p1", payload: { row: 5, col: 0 } }).error.code, "INVALID");
  play(game, [{ type: "board.place", player: "p1", payload: { row: 0, col: 0 } }]);
  assert.equal(game.dispatch({ type: "board.place", player: "p2", payload: { row: 0, col: 0 } }).error.message, "Cette case est déjà occupée.");
  assert.equal(game.log.length, 1);
  assert.notEqual(game.hash(), hash);
});

test("une partie terminée n'accepte plus d'action", () => {
  const game = play(registry.create("morpion", { players: 2 }), [
    { type: "board.place", player: "p1", payload: { row: 0, col: 0 } },
    { type: "board.place", player: "p2", payload: { row: 1, col: 0 } },
    { type: "board.place", player: "p1", payload: { row: 0, col: 1 } },
    { type: "board.place", player: "p2", payload: { row: 1, col: 1 } },
    { type: "board.place", player: "p1", payload: { row: 0, col: 2 } },
  ]);
  assert.deepEqual(game.result, { winners: ["p1"], draw: false, reason: "line" });
  assert.equal(game.dispatch({ type: "board.place", player: "p2", payload: { row: 2, col: 2 } }).error.code, "GAME_OVER");
  assert.deepEqual(game.legalActions("p2"), []);
});

test("sauvegarde puis restauration redonnent exactement le même état", () => {
  for (const id of ["huit-americain", "cochon", "paires", "quiz-eclair"]) {
    const game = autoplay(registry.create(id, { players: 3, seed: 7 }), { settings: { strategy: "random" }, limit: 25 });
    const save = JSON.parse(JSON.stringify(game.save()));
    const copy = restore(game.def, save);
    assert.equal(copy.hash(), game.hash(), id);
    assert.deepEqual(copy.view("p1"), game.view("p1"), id);
  }
});

test("une sauvegarde altérée ou d'un autre jeu est refusée", () => {
  const game = autoplay(registry.create("cochon", { players: 2, seed: 3 }), { limit: 10 });
  const save = game.save();
  assert.throws(() => restore(game.def, { ...save, hash: "00000000" }), /incohérente/);
  assert.throws(() => restore(registry.create("morpion", { players: 2 }).def, save), /concerne/);
  assert.throws(() => restore(game.def, { ...save, version: 99 }), /version/);
});

test("deux appareils restent synchronisés en échangeant seulement les actions", () => {
  const hub = createMemoryHub();
  const a = registry.create("huit-americain", { players: 2, seed: 11 });
  const b = registry.create("huit-americain", { players: 2, seed: 11 });
  const problems = [];
  connectPeer(a, hub.connect(), { onDesync: (e) => problems.push(e) });
  connectPeer(b, hub.connect(), { onDesync: (e) => problems.push(e) });
  autoplay(a, { settings: { strategy: "random" }, limit: 30 });
  assert.deepEqual(problems, []);
  assert.equal(a.hash(), b.hash());
  assert.equal(b.log.length, a.log.length);
});

test("une divergence entre appareils est détectée", () => {
  const hub = createMemoryHub();
  const a = registry.create("cochon", { players: 2, seed: 1 });
  const b = registry.create("cochon", { players: 2, seed: 2 }); // graine différente : états différents
  const problems = [];
  connectPeer(a, hub.connect());
  connectPeer(b, hub.connect(), { onDesync: (e) => problems.push(e.reason) });
  play(a, [{ type: "dice.roll", player: a.current }]);
  assert.ok(problems.length > 0);
});
