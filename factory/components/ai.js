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
//
// Erreurs dosées (greedy, minimax et plateaux) : `mistakes` est la probabilité, à chaque coup,
// de ne pas jouer le meilleur coup mais l'un des `spread` coups suivants du classement. Avec
// `safe` (par défaut), ce coup de remplacement ne perd jamais la partie tout de suite : l'IA
// joue moins bien sans devenir absurde. Les niveaux faciles règlent `safe: false`.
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
  // Hasard des erreurs dosées : la graine de la partie y entre, pour que l'IA ne se trompe
  // pas aux mêmes coups d'une partie à l'autre.
  const slips = rngApi({ rng: ((seed + (game.seed ?? 1) * 7919) * 2246822519) | 0 });

  if (strategy === "rule") {
    // La règle reçoit les réglages du jeu et un hasard local : elle ne doit jamais tirer
    // dans le générateur de la partie (l'état ne bouge pas pendant la réflexion de l'IA).
    const chosen = askPolicy(def, game.state, "ai.choose", player, actions, { ...game.def.ai, ...settings, random, slips });
    // `false` : la règle demande d’attendre (IA d’un jeu en temps réel qui n’a pas encore réagi).
    if (chosen === false) return null;
    if (chosen) return chosen;
  }
  if (strategy === "random" || actions.length === 1) return random.pick(actions);
  if (strategy === "skill" && random.float() > accuracy) return random.pick(actions);
  if (strategy === "mcts") return monteCarloChoose(def, game.state, player, actions, { playouts, seed });
  const levels = { ...game.def.ai, ...settings, slips };
  if (strategy === "minimax") {
    return pickRanked(actions.map((a) => {
      const next = after(def, game.state, a);
      // Fenêtre pleine pour chaque coup : les valeurs servent aussi à classer les coups suivants.
      const value = negamax(def, next, depth - 1, -Infinity, Infinity, player, 1);
      return { item: a, value: next.meta.turn === player ? value : -value };
    }), random, levels, WIN);
  }
  return pickRanked(actions.map((a) => ({ item: a, value: score(def, after(def, game.state, a), player) })), random, levels, WIN);
}

// Choix parmi des coups notés : le meilleur (au hasard entre ex aequo), ou, avec la probabilité
// `mistakes`, l'un des `spread` coups suivants. `win` est la valeur d'une partie gagnée : avec
// `safe`, un coup noté sous -win/2 (défaite forcée) n'est jamais choisi par erreur.
export function pickRanked(scored, random, { mistakes = 0, spread = 3, safe = true, slips = random } = {}, win = WIN) {
  const sorted = [...scored].sort((a, b) => b.value - a.value);
  const top = sorted[0].value;
  const best = sorted.filter((s) => s.value === top);
  if (mistakes > 0 && slips.float() < mistakes) {
    const others = sorted.filter((s) => s.value < top && (!safe || s.value > -win / 2)).slice(0, Math.max(1, spread));
    if (others.length) return slips.pick(others).item;
  }
  return random.pick(best).item;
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
