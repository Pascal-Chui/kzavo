// Moteur déterministe Monte-Carlo « plat » : pour chaque coup légal, on joue des fins de
// partie au hasard et on garde le coup qui gagne le plus souvent. Adapté aux jeux de hasard
// (dés, pioche) où le minimax est inadapté. Aucun appel réseau, aucun coût.
//
// Déterminisme : les simulations tirent dans un générateur local à graine ; le hasard du jeu
// (dés) vient de l'état simulé. Même graine + même état = même choix.
import { legalActions, step, evaluate } from "../../engine/engine.js";
import { rngApi } from "../../engine/rng.js";

const valueFor = (def, state, me) => {
  if (state.meta.status === "ended") {
    const { winners, draw } = state.meta.result;
    if (winners.includes(me)) return draw ? 0.5 : 1;
    return draw && !winners.length ? 0.5 : 0;
  }
  // Partie inachevée à l'horizon : l'heuristique des modules, ramenée entre 0 et 1.
  return 1 / (1 + Math.exp(-evaluate(def, state, me) / 20));
};

function playout(def, state, me, random, horizon) {
  let s = state;
  for (let i = 0; i < horizon && s.meta.status === "playing"; i++) {
    const movers = s.meta.turn ? [s.meta.turn] : s.meta.players.map((p) => p.id);
    const options = movers.flatMap((p) => legalActions(def, s, p));
    if (!options.length) break;
    const res = step(def, s, random.pick(options));
    if (!res.ok) break;
    s = res.state;
  }
  return valueFor(def, s, me);
}

// Renvoie l'action choisie parmi `actions` (déjà légales) pour le joueur `me`.
export function monteCarloChoose(def, state, me, actions, { playouts = 40, horizon = 60, seed = 1 } = {}) {
  if (actions.length === 1) return actions[0];
  const random = rngApi({ rng: (seed * 2246822519) | 0 });
  let best = null, bestValue = -Infinity;
  const perAction = Math.max(1, Math.floor(playouts / actions.length) || 1);
  for (const action of actions) {
    const res = step(def, state, action);
    if (!res.ok) continue;
    let total = 0;
    for (let n = 0; n < perAction; n++) total += playout(def, res.state, me, random, horizon);
    const value = total / perAction;
    if (value > bestValue) { bestValue = value; best = action; }
  }
  return best ?? actions[0];
}
