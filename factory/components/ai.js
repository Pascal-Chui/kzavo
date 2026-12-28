// IA adverse générique. Elle ne connaît aucune règle : elle interroge le moteur
// (actions légales, simulation, heuristiques des modules) et s'adapte donc à tout jeu.
//
// Stratégies
// - random  : une action légale au hasard.
// - greedy  : l'action qui maximise l'évaluation après un coup.
// - minimax : recherche alpha-bêta à profondeur fixe (jeux à tour de rôle, information complète).
// - skill   : greedy avec une probabilité `accuracy`, sinon random (quiz, jeux d'adresse).
// - mcts    : Monte-Carlo (fins de partie simulées), pour les jeux de hasard.
// - rule    : délègue à la règle du jeu (policy "ai.choose"), sinon greedy ; la règle peut
//             répondre false pour attendre (jeux en temps réel).
import { legalActions, step, evaluate, askPolicy } from "../engine/engine.js";
import { rngApi } from "../engine/rng.js";
import { monteCarloChoose } from "../ai/engines/montecarlo.js";

const WIN = 1e6;

export function chooseAction(game, player, settings = {}) {
  const { strategy = "random", depth = 2, accuracy = 0.7, playouts = 40, seed = game.log.length + 1 } = { ...game.def.ai, ...settings };
  const def = game.def;
  const actions = legalActions(def, game.state, player);
  if (!actions.length) return null;
  const random = rngApi({ rng: (seed * 2654435761) | 0 });

  if (strategy === "rule") {
    // La règle reçoit les réglages du jeu et un hasard local : elle ne doit jamais tirer
    // dans le générateur de la partie (l'état ne bouge pas pendant la réflexion de l'IA).
    const chosen = askPolicy(def, game.state, "ai.choose", player, actions, { ...game.def.ai, ...settings, random });
    // `false` : la règle demande d’attendre (IA d’un jeu en temps réel qui n’a pas encore réagi).
    if (chosen === false) return null;
    if (chosen) return chosen;
  }
  if (strategy === "random" || actions.length === 1) return random.pick(actions);
  if (strategy === "skill" && random.float() > accuracy) return random.pick(actions);
  if (strategy === "mcts") return monteCarloChoose(def, game.state, player, actions, { playouts, seed });
  if (strategy === "minimax") {
    return bestBy(actions, random, (a) => {
      const next = after(def, game.state, a);
      const value = negamax(def, next, depth - 1, -Infinity, Infinity, player, 1);
      return next.meta.turn === player ? value : -value;
    });
  }
  return bestBy(actions, random, (a) => score(def, after(def, game.state, a), player));
}

function after(def, state, action) {
  const res = step(def, state, action);
  if (!res.ok) throw new Error(`Action légale refusée : ${res.error.message}`);
  return res.state;
}

function score(def, state, me) {
  if (state.meta.status === "ended") {
    const { winners, draw } = state.meta.result;
    if (draw) return 0;
    return winners.includes(me) ? WIN : -WIN;
  }
  return evaluate(def, state, me);
}

// Valeur du point de vue du joueur qui doit jouer dans `state`.
function negamax(def, state, depth, alpha, beta, me, ply) {
  const mover = state.meta.turn;
  const sign = mover === me ? 1 : -1;
  if (state.meta.status === "ended" || depth <= 0 || !mover) {
    const raw = score(def, state, me);
    const adjusted = Math.abs(raw) >= WIN ? raw - Math.sign(raw) * ply : raw; // gagner vite, perdre tard
    return sign * adjusted;
  }
  let best = -Infinity;
  for (const action of legalActions(def, state, mover)) {
    const next = after(def, state, action);
    const value = next.meta.turn === mover ? negamax(def, next, depth - 1, alpha, beta, me, ply + 1) : -negamax(def, next, depth - 1, -beta, -alpha, me, ply + 1);
    if (value > best) best = value;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
  }
  return best === -Infinity ? sign * score(def, state, me) : best;
}

function bestBy(actions, random, valueOf) {
  let best = [], bestValue = -Infinity;
  for (const action of actions) {
    const value = valueOf(action);
    if (value > bestValue) { bestValue = value; best = [action]; }
    else if (value === bestValue) best.push(action);
  }
  return random.pick(best);
}
