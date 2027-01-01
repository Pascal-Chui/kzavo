import { loadRegistry } from "../games/load-node.js";
import { chooseAction } from "../components/ai.js";
import { createGame } from "../factory/factory.js";

export const registry = loadRegistry();

// Passe-mots sans le décompte « 3, 2, 1, Go » : le mot apparaît dès « Prêts ! », ce qui garde
// les horaires des tests simples (le décompte a son propre test).
export function createWithoutCountdown(id, options = {}) {
  const config = structuredClone(registry.get(id));
  for (const entry of config.rules || []) if (entry.type === "rule.word-series") entry.options = { ...entry.options, countdown: 0 };
  return createGame(config, { ...options, modules: registry.modules, content: registry.content });
}

// Joue une suite d'actions et échoue au premier refus.
export function play(game, actions) {
  for (const action of actions) {
    const res = game.dispatch(action);
    if (!res.ok) throw new Error(`Action refusée ${JSON.stringify(action)} : ${res.error.key}`);
  }
  return game;
}

// Fait jouer l'IA pour tous les joueurs jusqu'à la fin (ou la limite d'actions).
export function autoplay(game, { settings = {}, limit = 5000, stepMs = 1000 } = {}) {
  let at = game.state.meta.clock;
  for (let i = 0; i < limit && game.status === "playing"; i++) {
    at += stepMs;
    // Le temps avance d'abord : un chrono qui expire peut changer le joueur courant.
    game.tick(at);
    if (game.status !== "playing") break;
    const actors = game.current ? [game.current] : game.players;
    let moved = false;
    for (const player of actors) {
      if (game.status !== "playing") break;
      const action = chooseAction(game, player, settings);
      if (!action) continue;
      const res = game.dispatch({ ...action, at });
      if (!res.ok) throw new Error(`L'IA a proposé une action refusée : ${res.error.key}`);
      moved = true;
    }
    if (!moved) game.tick(at);
  }
  return game;
}
