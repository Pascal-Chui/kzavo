// Quiz biblique en direct : banque de plus de 200 questions dans les 5 langues,
// points selon la rapidité, pas de question répétée d'une partie à l'autre.
import { test } from "node:test";
import assert from "node:assert/strict";
import { registry, autoplay } from "./helpers.js";
import { translatorFor } from "../renderer/text.js";

const LANGS = ["fr", "en", "es", "pt", "it"];
const bank = registry.content["quiz-biblique"];

test("Quiz biblique : plus de 200 questions, ids uniques, thèmes connus", () => {
  assert.ok(bank.length >= 200, `${bank.length} questions`);
  assert.equal(new Set(bank.map((q) => q.id)).size, bank.length);
  for (const q of bank) {
    assert.equal(q.choices, 4, q.id);
    assert.ok(["kings", "verse", "ot", "nt"].includes(q.theme), q.id);
  }
});

test("Quiz biblique : chaque question existe dans les 5 langues, 4 réponses distinctes et courtes", () => {
  for (const lang of LANGS) {
    const tr = translatorFor(lang);
    const seen = new Set();
    for (const item of bank) {
      const q = tr.question(item.id);
      assert.ok(q?.q, `${lang} ${item.id}`);
      assert.ok(q.q.length <= 170, `${lang} ${item.id} : énoncé trop long`);
      assert.equal(new Set(q.choices).size, 4, `${lang} ${item.id}`);
      for (const c of q.choices) assert.ok(c.length <= 40, `${lang} ${item.id} : réponse trop longue « ${c} »`);
      assert.ok(!seen.has(q.q), `${lang} ${item.id} : question en double`);
      seen.add(q.q);
    }
  }
});

test("Quiz biblique : 15 questions, la partie se joue jusqu'au bout", () => {
  const game = registry.create("quiz-biblique", { players: 3, seed: 7, now: 0 });
  assert.equal(game.state.c.questions.deck.length, 15);
  autoplay(game);
  assert.equal(game.status, "ended");
  assert.ok(game.result);
});

function scoreAfter(ms) {
  const game = registry.create("quiz-biblique", { players: 1, seed: 3, now: 0 });
  game.tick(ms);
  const s = game.state.c.questions;
  const action = game.legalActions("p1").find((a) => a.payload.choice === s.deck[s.index].answer);
  assert.ok(!game.dispatch({ ...action, at: ms }).error);
  return game.state.c.score.scores.p1;
}

test("Quiz biblique : répondre vite rapporte plus (500 à 1 000 points)", () => {
  assert.equal(scoreAfter(0), 1000);
  const late = scoreAfter(19000);
  assert.ok(late >= 500 && late < 600, String(late));
});

test("Questions : les questions des parties précédentes passent après les autres", () => {
  const first = registry.create("quiz-biblique", { players: 1, seed: 11, now: 0 });
  const asked = first.state.c.questions.deck.map((q) => q.id);
  const next = registry.create("quiz-biblique", { players: 1, seed: 11, now: 0, overrides: { questions: { avoid: asked } } });
  const again = next.state.c.questions.deck.map((q) => q.id);
  assert.equal(again.filter((id) => asked.includes(id)).length, 0);
  // Toutes déjà vues : les plus anciennes reviennent d'abord.
  const all = bank.map((q) => q.id);
  const full = registry.create("quiz-biblique", { players: 1, seed: 11, now: 0, overrides: { questions: { avoid: all } } });
  assert.deepEqual(full.state.c.questions.deck.map((q) => q.id), all.slice(0, 15));
});
