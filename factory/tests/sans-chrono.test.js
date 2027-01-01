// Réglage « Chrono : désactivé » de la page de jeu : chaque brique qui le déclare (`untimed`)
// se joue sans temps, et chaque jeu concerné va quand même jusqu'au bout.
import test from "node:test";
import assert from "node:assert/strict";
import { registry, autoplay, play } from "./helpers.js";
import { builtinModules } from "../components/index.js";

// Options « sans chrono » d'un jeu, comme les envoie la page (play.js, overrides()).
function untimedOverrides(id) {
  const config = registry.get(id);
  const out = {};
  for (const e of [...config.components, ...(config.rules ?? [])]) {
    const option = builtinModules[e.type]?.untimed?.option;
    if (option) out[e.id] = { [option]: true };
  }
  return out;
}

const untimedGames = registry.list().map((g) => g.id).filter((id) => Object.keys(untimedOverrides(id)).length);

test("les jeux chronométrés proposent le réglage sans chrono", () => {
  for (const id of ["quiz-eclair", "calcul-mental", "anagrammes", "faire-24", "fais-deviner", "qui-suis-je", "passe-mots", "mime"]) {
    assert.ok(untimedGames.includes(id), id);
  }
  // Les jeux de vitesse en temps réel n'ont pas ce réglage.
  for (const id of ["course-frappe", "reflexes", "serpent"]) assert.equal(untimedGames.includes(id), false, id);
});

test("sans chrono, chaque jeu concerné se joue jusqu'au bout", () => {
  for (const id of untimedGames) {
    const { players } = registry.list().find((g) => g.id === id);
    const n = Math.max(players.min, Math.min(3, players.max));
    const game = registry.create(id, { players: n, seed: 7, now: 0, overrides: untimedOverrides(id) });
    autoplay(game, { settings: { strategy: "random" }, limit: 20000 });
    assert.equal(game.status, "ended", id);
  }
});

test("chrono désactivé : il ne part jamais et la question attend la réponse", () => {
  const game = registry.create("quiz-eclair", { players: 2, seed: 4, now: 0, overrides: { timer: { off: true } } });
  assert.equal(game.view("p1").modules.timer.data.deadline, null);
  game.tick(120000);
  assert.equal(game.state.c.questions.index, 0);
  // Pas de bonus de rapidité sans chrono : seuls les points de la bonne réponse.
  const answer = game.state.c.questions.deck[0].answer;
  play(game, [{ type: "questions.answer", player: "p1", payload: { choice: answer }, at: 1000 }]);
  assert.equal(game.state.c.score.scores.p1, 10);
});

test("Passe-mots sans chrono : pas de décompte, un mot passé est perdu, la série finit", () => {
  const game = registry.create("passe-mots", { players: 2, seed: 3, now: 0, overrides: { series: { untimed: true } } });
  play(game, [{ type: "series.start", player: "p1", at: 0 }]);
  const view = () => game.view("p1").modules.series.data;
  assert.equal(view().phase, "word");
  assert.equal(view().deadline, null);
  assert.equal(view().untimed, true);
  game.tick(10 * 60 * 1000);
  assert.equal(view().phase, "word");
  play(game, [{ type: "series.pass", player: "p1", at: 1 }]);
  assert.deepEqual(view().passed, []);
  for (let i = 0; i < 4; i++) play(game, [{ type: "series.found", player: "p1", at: 2 + i }]);
  assert.equal(view().phase, "end");
  assert.deepEqual(view().summary.map((w) => w.result), ["passed", "found", "found", "found", "found"]);
  assert.equal(game.state.c.score.scores.p1, 4);
});

test("Fais deviner sans chrono : le tour s'arrête après 5 cartes", () => {
  const game = registry.create("fais-deviner", { players: 4, seed: 5, now: 0, overrides: { timer: { off: true } } });
  const first = game.current;
  play(game, [{ type: "clues.start", player: first, at: 0 }]);
  game.tick(10 * 60 * 1000);
  assert.equal(game.current, first);
  assert.equal(game.view(first).modules.clues.data.left, 5);
  for (let i = 0; i < 4; i++) play(game, [{ type: i % 2 ? "clues.skip" : "clues.found", player: first, at: 1 + i }]);
  assert.equal(game.current, first);
  assert.equal(game.view(first).modules.clues.data.left, 1);
  play(game, [{ type: "clues.found", player: first, at: 9 }]);
  assert.notEqual(game.current, first);
  assert.equal(game.view(first).modules.clues.data.lastTurn.missed, null);
});

test("avec chrono, rien ne change : Fais deviner n'a pas de limite de cartes", () => {
  const game = registry.create("fais-deviner", { players: 4, seed: 5, now: 0 });
  const first = game.current;
  play(game, [{ type: "clues.start", player: first, at: 0 }]);
  assert.equal(game.view(first).modules.clues.data.left, null);
  for (let i = 0; i < 8; i++) play(game, [{ type: "clues.found", player: first, at: 1 + i }]);
  assert.equal(game.current, first);
});
