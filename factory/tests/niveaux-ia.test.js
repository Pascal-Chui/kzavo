// Niveaux des adversaires : cinq niveaux dans l'ordre, du plus faible au plus fort, et des
// erreurs dosées qui ne rendent jamais l'IA absurde aux niveaux intermédiaires.
import { test } from "node:test";
import assert from "node:assert/strict";
import { registry } from "./helpers.js";
import { pickRanked } from "../components/ai.js";
import { rngApi } from "../engine/rng.js";

const DUELS = ["morpion", "alignement-4", "dames", "echecs", "reversi", "awale", "go", "gomoku", "nim", "pipopipette", "bataille-navale"];
const LEVELS = ["facile", "moyen", "normal", "difficile", "avance"];

test("adversaires : cinq niveaux, de facile à avancé, normal par défaut", () => {
  for (const id of DUELS) {
    const config = registry.get(id);
    assert.deepEqual(Object.keys(config.difficulty.levels), LEVELS, id);
    assert.equal(config.difficulty.default, "normal", id);
    const info = registry.list().find((g) => g.id === id);
    assert.deepEqual(info.difficulties, LEVELS, `${id} : le registre annonce les niveaux`);
    for (const level of LEVELS) assert.ok(registry.create(id, { players: 2, difficulty: level }), `${id} ${level}`);
  }
});

test("erreurs dosées : jamais d'erreur à 0, jamais un coup perdant quand safe", () => {
  const scored = [{ item: "gagne", value: 10 }, { item: "bon", value: 5 }, { item: "moyen", value: 2 }, { item: "perd", value: -1e6 }];
  const random = rngApi({ rng: 7 });
  for (let i = 0; i < 200; i++) assert.equal(pickRanked(scored, random, { mistakes: 0 }), "gagne");
  const seen = new Set();
  for (let i = 0; i < 400; i++) seen.add(pickRanked(scored, random, { mistakes: 1, spread: 5 }));
  assert.ok(!seen.has("perd") && !seen.has("gagne") && seen.has("bon") && seen.has("moyen"));
  const loose = new Set();
  for (let i = 0; i < 400; i++) loose.add(pickRanked(scored, random, { mistakes: 1, spread: 5, safe: false }));
  assert.ok(loose.has("perd"), "au niveau facile, une vraie bourde reste possible");
});
