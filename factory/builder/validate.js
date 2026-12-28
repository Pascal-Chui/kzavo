// Validation automatique d'une configuration de jeu, en cinq étapes :
//   1. schema     : format kzavo-game/1 (schéma JSON versionné)
//   2. factory    : règles de la fabrique (ids, sections, victoire obligatoire…)
//   3. library    : options conformes aux manifestes, liens entre modules, dépendances
//   4. resolve    : difficultés, contenus, validateOptions de chaque brique
//   5. simulation : parties jouées par l'IA au hasard (plusieurs graines) : actions possibles
//                   au départ, aucune erreur, fin de partie atteinte
// Chaque problème est { stage, path, key, params } : traduisible (clés check.*, schema.*).
import { gameSchema } from "../schema/game.js";
import { validate } from "../schema/validate.js";
import { validateConfig, resolveConfig, normalizePlayers } from "../factory/factory.js";
import { Game } from "../engine/engine.js";
import { chooseAction } from "../components/ai.js";
import { builtinModules } from "../components/index.js";

export function simulate(def, { players, seed, maxSteps = 600, stepMs = 1000 }) {
  const game = new Game(def, { players: normalizePlayers(players, def.players), seed, now: 0 });
  const startActions = (game.current ? [game.current] : game.players).some((p) => game.legalActions(p).length);
  let at = 0, steps = 0;
  while (game.status === "playing" && steps < maxSteps) {
    at += stepMs;
    game.tick(at);
    if (game.status !== "playing") break;
    const actors = game.current ? [game.current] : game.players;
    for (const player of actors) {
      if (game.status !== "playing") break;
      const action = chooseAction(game, player, { strategy: "random", seed: seed * 7919 + steps });
      if (!action) continue;
      const res = game.dispatch({ ...action, at });
      if (!res.ok) throw new Error(`action légale refusée : ${res.error.key}`);
      steps++;
    }
  }
  return { seed, startActions, ended: game.status === "ended", steps, reason: game.result?.reason ?? null };
}

export function validateGame(config, { library, modules = builtinModules, content = {}, lang = "fr", seeds = [1, 2, 3], maxSteps = 600 } = {}) {
  const errors = [], warnings = [];
  const add = (stage, list) => errors.push(...list.map((e) => ({ stage, ...e })));
  add("schema", validate(gameSchema, config).map((e) => ({ path: e.path, key: `schema.${e.keyword}`, params: e.params })));
  if (errors.length) return { ok: false, errors, warnings, simulation: [] };
  add("factory", validateConfig(config, modules).map((message) => ({ path: "", key: "check.factory", params: { message } })));
  if (library) add("library", library.checkConfig(config));
  if (errors.length) return { ok: false, errors, warnings, simulation: [] };

  const levels = config.difficulty ? Object.keys(config.difficulty.levels) : [null];
  const simulation = [];
  for (const difficulty of levels) {
    let def;
    try {
      def = resolveConfig(config, { difficulty: difficulty ?? undefined, content, modules, lang });
    } catch (error) {
      add("resolve", (error.errors || [error.message]).map((message) => ({ path: difficulty ?? "", key: "check.resolve", params: { message } })));
      continue;
    }
    // Simulation au nombre de joueurs minimal (et à deux si possible) : les cas les plus courants.
    const counts = [...new Set([config.players.min, Math.min(config.players.max, Math.max(2, config.players.min))])];
    for (const players of counts) {
      for (const seed of difficulty === levels[0] ? seeds : seeds.slice(0, 1)) {
        try {
          const run = { difficulty, players, ...simulate(def, { players, seed, maxSteps }) };
          simulation.push(run);
          if (!run.startActions) errors.push({ stage: "simulation", path: "", key: "check.noActions", params: { players, seed } });
          else if (!run.ended) warnings.push({ stage: "simulation", path: "", key: "check.neverEnds", params: { players, seed, steps: run.steps } });
        } catch (error) {
          errors.push({ stage: "simulation", path: "", key: "check.crash", params: { players, seed, message: error.message } });
        }
      }
    }
  }
  return { ok: errors.length === 0, errors, warnings, simulation };
}
