// Gemmes : la règle garde chaque étape d'une réaction en chaîne (plateau avant l'explosion,
// pierres qui explosent, plateau après la chute), pour que l'écran les rejoue une à une.
import { test } from "node:test";
import assert from "node:assert/strict";
import { registry, play } from "./helpers.js";
import { chooseAction } from "../components/ai.js";
import { findMatches } from "../generators/boards.js";

test("gemmes : étapes de la réaction en chaîne, dans l'ordre et sans saut", () => {
  let chains = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const g = registry.create("gemmes", { seed });
    while (g.status === "playing") {
      const before = g.view("p1").modules.match.data.cells;
      const action = chooseAction(g, "p1");
      play(g, [action]);
      const data = g.view("p1").modules.match.data;
      const { steps } = data.last;
      const swapped = before.slice();
      [swapped[action.payload.a], swapped[action.payload.b]] = [swapped[action.payload.b], swapped[action.payload.a]];
      assert.ok(steps.length >= 1);
      assert.deepEqual(steps[0].before, swapped, "la première étape part du plateau échangé");
      steps.forEach((step, k) => {
        assert.deepEqual(step.hits, [...findMatches(step.before, data.rows, data.cols)].sort((x, y) => x - y), "explosent : les pierres alignées, rien d'autre");
        if (k) assert.deepEqual(step.before, steps[k - 1].after, "chaque étape part du plateau posé de la précédente");
      });
      assert.equal(steps.length, data.last.combo);
      if (steps.length > 1) chains++;
      // Sans nouveau mélange, le plateau final est celui de la dernière étape.
      if (!data.last.reshuffled) assert.equal(findMatches(steps.at(-1).after, data.rows, data.cols).size, 0);
    }
  }
  assert.ok(chains > 0, "au moins une réaction en chaîne vue");
});
