// Règle « combiner des nombres » (Atteindre la cible, Faire 24) : à son tour, le joueur
// combine deux de ses nombres avec + − × ÷ ; le résultat remplace les deux nombres. Il
// propose ensuite un nombre : les points dépendent de l'écart à la cible. Chaque joueur reçoit
// un nouveau tirage à son tour ; la partie dure `rounds` manches.
//
// Options
// - generator : { kind: "countdown" | "target", ...paramètres } (generators/numbers.js) ;
// - rounds    : nombre de manches ;
// - useAll    : la proposition doit utiliser tous les nombres (Faire 24) ;
// - points    : [[écart maximal, points], …] du plus proche au plus loin, ex. [[0, 10], [5, 7], [10, 5]] ;
// - score     : id du composant score.
// Si un chronomètre expire, le meilleur nombre du joueur est proposé à sa place.
import { countdown, makeTarget, apply } from "../generators/numbers.js";

const GENERATORS = { countdown, target: makeTarget };
const OPS = ["+", "-", "×", "÷"];

function deal(ctx) {
  const { kind, ...params } = ctx.options.generator;
  const p = GENERATORS[kind](ctx.rng, params);
  return {
    target: p.target,
    tiles: p.numbers.map((value, id) => ({ id, value, used: false, from: null })),
    solution: p.solution,
    // Tirée une fois par tirage : l'IA trouve la solution si luck < son adresse.
    luck: ctx.rng.float(),
  };
}

const active = (s) => s.puzzle.tiles.filter((t) => !t.used);
const pointsFor = (ctx, value) => {
  const gap = Math.abs(ctx.slice.puzzle.target - value);
  return ctx.options.points.find(([max]) => gap <= max)?.[1] ?? 0;
};

function finish(ctx, player, value) {
  const s = ctx.slice;
  const points = value === null ? 0 : pointsFor(ctx, value);
  if (points && ctx.has(ctx.options.score)) ctx.api(ctx.options.score).add(player, points);
  s.last = { player, value, target: s.puzzle.target, points, solution: s.puzzle.solution };
  s.played++;
  ctx.emit("combine.submitted", { player, value, points });
  if (s.played >= ctx.options.rounds * ctx.players.length) s.over = true;
  else s.puzzle = deal(ctx);
  ctx.endTurn();
}

const best = (ctx) => {
  const s = ctx.slice;
  const list = ctx.options.useAll ? (active(s).length === 1 ? active(s) : []) : active(s);
  return list.reduce((b, t) => (!b || Math.abs(t.value - s.puzzle.target) < Math.abs(b.value - s.puzzle.target) ? t : b), null);
};

export default {
  type: "rule.combine",
  defaults: { generator: { kind: "target" }, rounds: 3, useAll: false, points: [[0, 10], [5, 7], [10, 5]], score: "score" },
  validateOptions(o) {
    if (!GENERATORS[o.generator?.kind]) return [`générateur inconnu : ${o.generator?.kind}`]; // message développeur
    return Number.isInteger(o.rounds) && o.rounds > 0 ? [] : ["rounds doit être un entier positif"]; // message développeur
  },
  setup: (ctx) => ({ puzzle: deal(ctx), played: 0, last: null, over: false }),
  actions: {
    combine: {
      validate(ctx, { payload: { a, b, op } }) {
        const s = ctx.slice;
        if (s.over) return "error.puzzle.over";
        const ta = s.puzzle.tiles[a], tb = s.puzzle.tiles[b];
        if (!ta || !tb || ta.used || tb.used || a === b) return "error.combine.tile";
        if (!OPS.includes(op)) return "error.combine.op";
        const value = apply(op, ta.value, tb.value);
        return value === null || value <= 0 ? "error.combine.result" : null;
      },
      apply(ctx, { payload: { a, b, op } }) {
        const tiles = ctx.slice.puzzle.tiles;
        tiles[a].used = tiles[b].used = true;
        tiles.push({ id: tiles.length, value: apply(op, tiles[a].value, tiles[b].value), used: false, from: { a, b, op } });
      },
      enumerate(ctx) {
        const s = ctx.slice;
        if (s.over) return [];
        const list = active(s);
        const out = [];
        for (const x of list) for (const y of list) {
          if (x.id === y.id) continue;
          // Les deux ordres sont jouables : 24 × 2 comme 2 × 24 (l'ordre de sélection compte
          // pour − et ÷ seulement, mais le joueur peut toucher les nombres dans n'importe quel ordre).
          for (const op of OPS) {
            const v = apply(op, x.value, y.value);
            if (v !== null && v > 0) out.push({ a: x.id, b: y.id, op });
          }
        }
        return out;
      },
    },
    // Annule le dernier calcul (la dernière tuile créée n'a encore servi à rien).
    undo: {
      validate: (ctx) => (!ctx.slice.over && ctx.slice.puzzle.tiles.at(-1).from ? null : "error.combine.nothing"),
      apply(ctx) {
        const tiles = ctx.slice.puzzle.tiles;
        const { a, b } = tiles.pop().from;
        tiles[a].used = tiles[b].used = false;
      },
      enumerate: (ctx) => (!ctx.slice.over && ctx.slice.puzzle.tiles.at(-1).from ? [{}] : []),
    },
    submit: {
      validate(ctx, { payload: { tile } }) {
        const s = ctx.slice;
        if (s.over) return "error.puzzle.over";
        const t = s.puzzle.tiles[tile];
        if (!t || t.used) return "error.combine.tile";
        return ctx.options.useAll && active(s).length > 1 ? "error.combine.useAll" : null;
      },
      apply: (ctx, { player, payload: { tile } }) => finish(ctx, player, ctx.slice.puzzle.tiles[tile].value),
      enumerate: (ctx) => (ctx.slice.over || (ctx.options.useAll && active(ctx.slice).length > 1) ? [] : active(ctx.slice).map((t) => ({ tile: t.id }))),
    },
    pass: {
      validate: (ctx) => (ctx.slice.over ? "error.puzzle.over" : null),
      apply: (ctx, { player }) => finish(ctx, player, null),
      enumerate: (ctx) => (ctx.slice.over ? [] : [{}]),
    },
  },
  on: {
    "timer.expired"(ctx) {
      if (ctx.slice.over) return;
      const t = best(ctx);
      finish(ctx, ctx.api("turns").current(), t ? t.value : null);
    },
  },
  policies: {
    // IA : si le tirage lui sourit (luck < skill), elle déroule la solution du générateur ;
    // sinon elle se rapproche de la cible d'un calcul à la fois, puis propose son meilleur nombre.
    "ai.choose"(ctx, player, actions, settings = {}) {
      const s = ctx.slice;
      const find = (type, test) => actions.find((a) => a.type.endsWith(`.${type}`) && test(a.payload));
      const tiles = active(s);
      const done = find("submit", (p) => s.puzzle.tiles[p.tile].value === s.puzzle.target);
      if (done) return done;
      if (s.puzzle.luck < (settings.skill ?? 0.5)) {
        // Prochaine étape de la solution réalisable avec les nombres en jeu.
        for (const st of s.puzzle.solution) {
          const x = tiles.find((t) => t.value === st.a);
          const y = tiles.find((t) => t.value === st.b && t.id !== x?.id);
          if (x && y) {
            const move = find("combine", (p) => p.a === x.id && p.b === y.id && p.op === st.op) ?? find("combine", (p) => p.a === y.id && p.b === x.id && p.op === st.op);
            if (move) return move;
          }
        }
      }
      const gap = (v) => Math.abs(v - s.puzzle.target);
      const current = Math.min(...tiles.map((t) => gap(t.value)));
      const combos = actions.filter((a) => a.type.endsWith(".combine"));
      const better = combos
        .map((a) => [gap(apply(a.payload.op, s.puzzle.tiles[a.payload.a].value, s.puzzle.tiles[a.payload.b].value)), a])
        .filter(([g]) => g < current || ctx.options.useAll)
        .sort((p, q) => p[0] - q[0]);
      if (better.length && (ctx.options.useAll || better[0][0] < current)) return better[0][1];
      const b = best(ctx);
      return (b && find("submit", (p) => p.tile === b.id)) ?? find("pass", () => true);
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.over,
  }),
  view(ctx) {
    const s = ctx.slice;
    return {
      target: s.puzzle.target,
      tiles: s.puzzle.tiles.map(({ id, value, used, from }) => ({ id, value, used, from })),
      round: Math.min(ctx.options.rounds, Math.floor(s.played / ctx.players.length) + 1),
      rounds: ctx.options.rounds,
      useAll: ctx.options.useAll,
      last: s.last,
      over: s.over,
    };
  },
};
