// Quiz biblique : contenus complets dans les 5 langues, points dégressifs selon les indices.
import { test } from "node:test";
import assert from "node:assert/strict";
import { registry, autoplay } from "./helpers.js";
import { translatorFor } from "../renderer/text.js";
import { chooseAction } from "../components/ai.js";

const LANGS = ["fr", "en", "es", "pt", "it"];

test("Bible : 10 indices et 4 propositions distinctes par énigme, dans les 5 langues", () => {
  for (const lang of LANGS) {
    const tr = translatorFor(lang);
    for (const item of registry.content["bible-enigmes"]) {
      const q = tr.question(item.id);
      assert.equal(q.clues.length, 10, `${lang} ${item.id}`);
      assert.equal(new Set(q.choices).size, 4, `${lang} ${item.id}`);
    }
    for (const item of registry.content["bible-versets"]) assert.equal(new Set(tr.question(item.id).choices).size, 4, `${lang} ${item.id}`);
  }
});

// Répond juste à la première question, après `ms` millisecondes.
function scoreAfter(ms) {
  const game = registry.create("bible-qui-suis-je", { players: 1, seed: 3, now: 0 });
  game.tick(ms);
  const s = game.state.c.questions;
  const action = game.legalActions("p1").find((a) => a.payload.choice === s.deck[s.index].answer);
  assert.ok(!game.dispatch({ ...action, at: ms }).error);
  return game.state.c.score.scores.p1;
}

test("Bible : trouver au premier indice rapporte plus qu'au dernier", () => {
  const early = scoreAfter(1000), late = scoreAfter(57000);
  assert.equal(early, 100);
  assert.equal(late, 10);
});

test("Bible : les deux jeux se jouent jusqu'au bout", () => {
  for (const id of ["bible-qui-suis-je", "bible-versets"]) {
    const game = registry.create(id, { players: 2, seed: 5, now: 0 });
    autoplay(game);
    assert.equal(game.status, "ended", id);
    assert.ok(game.result, id);
  }
});

test("Bible : l'IA attend plusieurs indices avant de répondre", () => {
  const game = registry.create("bible-qui-suis-je", { players: 2, seed: 4, now: 0 });
  const ai = (ms) => { game.tick(ms); return chooseAction(game, "p2", { accuracy: 0.6 }); };
  assert.equal(ai(1000), null, "1er indice : elle attend");
  assert.ok(ai(54000), "dernier indice : elle répond");
});
