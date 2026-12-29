// Étoiles de victoire (ui/rating.js) : 1 à 5 selon la qualité de la victoire.
import test from "node:test";
import assert from "node:assert/strict";
import { rateWin, starsFromErrors, starsFromTries, starsFromMargin, starsFromTime } from "../ui/rating.js";

test("erreurs : aucune erreur donne 5 étoiles, beaucoup en donnent 1", () => {
  assert.equal(starsFromErrors(0), 5);
  assert.equal(starsFromErrors(1), 4);
  assert.equal(starsFromErrors(9), 1);
  assert.equal(starsFromErrors(0, 4), 5);
  assert.equal(starsFromErrors(4, 4), 1);
});

test("essais, écart de points et temps", () => {
  assert.equal(starsFromTries(2, 2, 1), 5);
  assert.equal(starsFromTries(6, 2, 1), 1);
  assert.equal(starsFromMargin(100, 20), 5);
  assert.equal(starsFromMargin(51, 50), 2);
  assert.equal(starsFromTime(60, [3, 15]), 5);
  assert.equal(starsFromTime(20 * 60, [3, 15]), 2);
  assert.equal(starsFromTime(undefined, [3, 15]), null);
});

test("rateWin lit le premier signe de la partie, sinon 3 étoiles", () => {
  const view = (modules) => ({ modules });
  assert.equal(rateWin(view({ hang: { type: "rule.hangman", data: { errors: 0 } } }), "p1"), 5);
  assert.equal(rateWin(view({ grid: { type: "puzzle", data: { mistakes: 0, allowed: null } } }), "p1", { seconds: 30, time: [1, 5] }), 5);
  assert.equal(rateWin(view({ grid: { type: "puzzle", data: { mistakes: 0, allowed: null } } }), "p1"), 3);
  assert.equal(rateWin(view({ word: { type: "rule.mystery-word", data: { tries: [1, 2, 3, 4, 5, 6] } } }), "p1"), 1);
  assert.equal(rateWin(view({ score: { type: "score", data: { scores: { p1: 10, p2: 2 } } } }), "p1"), 5);
  assert.equal(rateWin(view({}), "p1"), 3);
});
