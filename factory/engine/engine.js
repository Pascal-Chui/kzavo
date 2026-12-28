// Game Engine : moteur générique, sans aucune règle de jeu.
//
// Le moteur ne connaît que des « modules » (composants génériques et règles
// spécialisées) qui partagent la même interface (voir docs/03-architecture.md) :
//
//   { type, setup(ctx), actions: { nom: { turn, validate, apply, enumerate } },
//     on: { événement: fn }, onEvent(ctx, ev), policies: { nom: fn },
//     api(ctx), view(ctx, joueur), checkEnd(ctx), evaluate(ctx, joueur) }
//
// Principes
// - L'état est un objet JSON pur : { meta, rng, c: { idModule: tranche } }.
// - step() est une fonction pure : elle copie l'état, applique l'action et renvoie
//   le nouvel état, ou une erreur sans rien modifier.
// - Tout l'aléatoire passe par un générateur à graine stocké dans l'état, et le temps
//   n'entre que par les actions (champ `at`) : une partie est entièrement rejouable.
import { rngApi, seedFrom } from "./rng.js";
import { hashState } from "./hash.js";

const MAX_EVENTS = 2000;
const MAX_TURN_CHAIN = 64;

// Les erreurs ne contiennent aucun texte : un code stable et une clé de traduction
// (factory/locales), avec ses paramètres. Le renderer les traduit.
const fail = (code, key = `error.${code}`, params = {}) => ({ ok: false, error: { code, key, params } });
// Un validate() renvoie null, une clé ("error.grid.taken") ou { key, params }.
const toProblem = (p) => (!p ? null : typeof p === "string" ? { key: p, params: {} } : { key: p.key, params: p.params ?? {} });
// `turn` vaut true par défaut ; false pour une action simultanée ; ou une fonction(ctx).
const needsTurn = (handler, ctx) => (typeof handler.turn === "function" ? handler.turn(ctx) : handler.turn !== false);

function newRun(def, state) {
  const queue = [];
  const flags = { endTurn: false, result: null };
  const rng = rngApi(state);
  const byId = new Map(def.modules.map((m) => [m.id, m]));
  const contexts = new Map();
  const turnsModule = def.modules.find((m) => m.type === "turns") || null;

  const run = {
    state,
    module(ref) {
      return byId.get(ref) || def.modules.find((m) => m.type === ref) || null;
    },
    ctx(m) {
      if (contexts.has(m.id)) return contexts.get(m.id);
      const ctx = {
        id: m.id,
        type: m.type,
        options: m.options,
        state,
        get slice() { return state.c[m.id]; },
        set slice(value) { state.c[m.id] = value; },
        get players() { return state.meta.players.map((p) => p.id); },
        get now() { return state.meta.clock; },
        rng,
        emit: (type, data = {}) => queue.push({ ...data, type, source: m.id }),
        api: (ref) => run.api(ref),
        has: (ref) => Boolean(run.module(ref)),
        policy: (name, ...args) => run.policy(name, ...args),
        current: () => run.current(),
        endTurn: () => { flags.endTurn = true; },
        end: (result) => { flags.result = result; },
      };
      contexts.set(m.id, ctx);
      return ctx;
    },
    api(ref) {
      const m = run.module(ref);
      if (!m) throw new Error(`Module introuvable : ${ref}`);
      return m.impl.api ? m.impl.api(run.ctx(m)) : {};
    },
    // Point d'extension : un composant pose une question (« cette carte peut-elle être
    // jouée ? »), la première règle qui y répond décide.
    policy(name, ...args) {
      for (const m of def.modules) {
        const fn = m.impl.policies?.[name];
        if (!fn) continue;
        const answer = fn(run.ctx(m), ...args);
        if (answer !== undefined) return answer;
      }
      return undefined;
    },
    current() {
      return turnsModule ? run.api(turnsModule.id).current() : null;
    },
    emit(type, data = {}) {
      queue.push({ ...data, type, source: "@engine" });
    },
    drain() {
      let count = 0;
      while (queue.length) {
        if (++count > MAX_EVENTS) throw new Error("Trop d'événements en chaîne (boucle probable).");
        const ev = queue.shift();
        for (const m of def.modules) {
          const ctx = run.ctx(m);
          m.impl.on?.[ev.type]?.(ctx, ev);
          m.impl.onEvent?.(ctx, ev);
        }
      }
    },
    checkEnd() {
      if (state.meta.status !== "playing") return true;
      let result = flags.result;
      if (!result) {
        for (const m of def.modules) {
          result = m.impl.checkEnd?.(run.ctx(m)) || null;
          if (result) break;
        }
      }
      if (!result) return false;
      state.meta.status = "ended";
      state.meta.result = { winners: result.winners || [], draw: Boolean(result.draw), reason: result.reason || null };
      queue.length = 0;
      return true;
    },
    settle() {
      run.drain();
      if (run.checkEnd()) return;
      let chain = 0;
      while (flags.endTurn) {
        if (++chain > MAX_TURN_CHAIN) throw new Error("Fins de tour en cascade.");
        flags.endTurn = false;
        run.emit("turn.end", { player: run.current() });
        run.drain();
        if (run.checkEnd()) return;
        if (turnsModule) run.api(turnsModule.id).advance();
        state.meta.turn = run.current();
        run.emit("turn.start", { player: state.meta.turn });
        run.drain();
        if (run.checkEnd()) return;
      }
    },
  };
  return run;
}

export function initialState(def, { players, seed = 1, now = 0 }) {
  const state = {
    meta: { game: def.id, version: def.version, players, status: "playing", result: null, clock: now, turn: null },
    rng: seedFrom(seed),
    c: {},
  };
  const run = newRun(def, state);
  for (const m of def.modules) state.c[m.id] = m.impl.setup ? m.impl.setup(run.ctx(m)) ?? {} : {};
  state.meta.turn = run.current();
  run.emit("game.start", {});
  if (state.meta.turn) run.emit("turn.start", { player: state.meta.turn });
  run.settle();
  return state;
}

export function step(def, state, input) {
  if (state.meta.status !== "playing") return fail("GAME_OVER");
  const action = { ...input, payload: input.payload ?? {} };
  const draft = structuredClone(state);
  const run = newRun(def, draft);

  if (typeof action.at === "number" && action.at > draft.meta.clock) {
    draft.meta.clock = action.at;
    run.emit("clock", {});
    run.settle();
  }
  if (action.type === "@tick") {
    if (typeof action.at !== "number") return fail("INVALID", "error.TICK_WITHOUT_TIME");
    return { ok: true, state: draft };
  }
  if (draft.meta.status !== "playing") return fail("GAME_OVER");

  const dot = String(action.type).indexOf(".");
  const m = dot > 0 ? run.module(action.type.slice(0, dot)) : null;
  const handler = m?.impl.actions?.[action.type.slice(dot + 1)];
  if (!handler) return fail("UNKNOWN_ACTION", undefined, { type: String(action.type) });
  if (!draft.meta.players.some((p) => p.id === action.player)) return fail("UNKNOWN_PLAYER", undefined, { player: String(action.player) });
  const ctx = run.ctx(m);
  const current = run.current();
  if (needsTurn(handler, ctx) && current !== null && current !== action.player) return fail("NOT_YOUR_TURN");

  const problem = toProblem(handler.validate?.(ctx, action));
  if (problem) return fail("INVALID", problem.key, problem.params);
  handler.apply(ctx, action);
  run.emit("action", { action });
  run.settle();
  return { ok: true, state: draft };
}

export function legalActions(def, state, player) {
  if (state.meta.status !== "playing") return [];
  // validate() et enumerate() ne doivent jamais modifier l'état.
  const run = newRun(def, state);
  const current = run.current();
  const list = [];
  for (const m of def.modules) {
    for (const [name, handler] of Object.entries(m.impl.actions || {})) {
      if (!handler.enumerate) continue;
      const ctx = run.ctx(m);
      if (needsTurn(handler, ctx) && current !== null && current !== player) continue;
      for (const payload of handler.enumerate(ctx, player) || []) {
        const action = { type: `${m.id}.${name}`, player, payload };
        if (!handler.validate || !handler.validate(ctx, action)) list.push(action);
      }
    }
  }
  return list;
}

// Vue d'un joueur : chaque module décide de ce qu'il montre (information cachée).
export function viewOf(def, state, player) {
  const run = newRun(def, state);
  const modules = {};
  for (const m of def.modules) {
    const data = m.impl.view ? m.impl.view(run.ctx(m), player) : state.c[m.id];
    modules[m.id] = { type: m.type, data: structuredClone(data) };
  }
  const { status, result, clock, players } = state.meta;
  return { game: def.id, status, result, clock, players: structuredClone(players), current: run.current(), modules };
}

// Somme des heuristiques fournies par les modules (utilisée par l'IA).
export function evaluate(def, state, player) {
  const run = newRun(def, state);
  return def.modules.reduce((sum, m) => sum + (m.impl.evaluate ? m.impl.evaluate(run.ctx(m), player) : 0), 0);
}

export function askPolicy(def, state, name, ...args) {
  return newRun(def, state).policy(name, ...args);
}

// Enveloppe pratique avec historique, abonnements, sauvegarde et rejeu.
export class Game {
  constructor(def, { players, seed = 1, now = 0 }) {
    this.def = def;
    this.seed = seed;
    this.startedAt = now;
    this.state = initialState(def, { players, seed, now });
    this.log = [];
    this.listeners = new Set();
  }
  get status() { return this.state.meta.status; }
  get result() { return this.state.meta.result; }
  get current() { return this.state.meta.turn; }
  get players() { return this.state.meta.players.map((p) => p.id); }

  dispatch(action) {
    const res = step(this.def, this.state, action);
    if (!res.ok) return res;
    this.state = res.state;
    const entry = { type: action.type, player: action.player, payload: action.payload ?? {} };
    if (typeof action.at === "number") entry.at = action.at;
    if (action.type === "@tick") delete entry.player;
    this.log.push(entry);
    for (const fn of this.listeners) fn(entry, this);
    return { ok: true };
  }
  tick(at) { return this.dispatch({ type: "@tick", at }); }
  legalActions(player) { return legalActions(this.def, this.state, player); }
  view(player) { return viewOf(this.def, this.state, player); }
  hash() { return hashState(this.state); }
  subscribe(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }

  save() {
    return {
      format: "kzavo-save/1",
      game: this.def.id,
      version: this.def.version,
      seed: this.seed,
      now: this.startedAt,
      players: this.state.meta.players,
      // Langue et réglages de la partie : à redonner à la factory pour restaurer.
      lang: this.def.lang ?? null,
      overrides: structuredClone(this.def.overrides ?? {}),
      log: structuredClone(this.log),
      hash: this.hash(),
    };
  }
}

export function restore(def, save) {
  if (save?.format !== "kzavo-save/1") throw new Error("Format de sauvegarde inconnu.");
  if (save.game !== def.id) throw new Error(`Cette sauvegarde concerne « ${save.game} », pas « ${def.id} ».`);
  if (save.version !== def.version) throw new Error(`Sauvegarde de la version ${save.version}, jeu en version ${def.version}.`);
  const game = new Game(def, { players: save.players, seed: save.seed, now: save.now });
  for (const action of save.log) {
    const res = game.dispatch(action);
    if (!res.ok) throw new Error(`Sauvegarde incompatible : ${res.error.key}`);
  }
  if (game.hash() !== save.hash) throw new Error("Sauvegarde incohérente : l'état rejoué diffère.");
  return game;
}
