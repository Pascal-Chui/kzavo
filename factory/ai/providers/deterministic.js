// Fournisseur déterministe : algorithmes locaux, gratuits, reproductibles. Toujours essayé
// en premier par le routeur ; un modèle génératif n'est sollicité que s'il ne suffit pas.
//
// Tâches
// - game.move       : coup de l'IA adverse (hasard, glouton, minimax alpha-bêta, Monte-Carlo,
//                     stratégie de la règle) — components/ai.js et engines/montecarlo.js.
// - game.analyze    : analyse d'une description de jeu (builder/analyze.js).
// - difficulty.next : difficulté adaptative par arbre de décision (engines/decision-tree.js).
import { chooseAction } from "../../components/ai.js";
import { analyzeDescription } from "../../builder/analyze.js";
import { nextDifficulty } from "../engines/decision-tree.js";

const TASKS = {
  "game.move": ({ game, player, settings }) => ({ output: chooseAction(game, player, settings), confidence: 1 }),
  "game.analyze": ({ description, lang }) => {
    const brief = analyzeDescription(description, { lang });
    return { output: brief, confidence: brief.confidence };
  },
  "difficulty.next": ({ levels, current, stats }) => ({ output: nextDifficulty(levels, current, stats), confidence: 1 }),
};

export function createDeterministicProvider() {
  return {
    id: "deterministic",
    tier: "deterministic",
    supports: (task) => Object.hasOwn(TASKS, task),
    available: async () => true,
    run: async (task, input) => ({ ...TASKS[task](input), costUsd: 0 }),
  };
}
