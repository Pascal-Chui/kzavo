// Règle « paires de tuiles libres » (solitaire de tuiles empilées) : on retire deux tuiles
// identiques à condition qu'elles soient libres (en haut de leur pile, et dégagées à gauche
// ou à droite). On gagne en vidant le plateau. Si plus aucune paire n'est libre, on peut
// mélanger les tuiles restantes (nombre limité) ; sinon la partie est perdue.
// La disposition de départ a toujours une solution (generators/boards.js, tileStacks).
//
// Options : rows, cols, heights (hauteurs des piles, facultatif), symbols (sortes de tuiles),
// shuffles (mélanges autorisés).
import { tileStacks, tileFree } from "../generators/boards.js";

export default {
  type: "rule.tile-pairs",
  defaults: { rows: 6, cols: 8, heights: null, symbols: 18, shuffles: 2 },
  validateOptions(o) {
    const errors = [];
    if (!Number.isInteger(o.rows) || !Number.isInteger(o.cols) || o.rows < 2 || o.cols < 2 || o.rows > 10 || o.cols > 10) errors.push("rows et cols : entiers entre 2 et 10");
    if (!Number.isInteger(o.symbols) || o.symbols < 2 || o.symbols > 36) errors.push("symbols : entier entre 2 et 36");
    return errors;
  },
  setup: (ctx) => ({ stacks: tileStacks(ctx.rng, ctx.options), shuffles: ctx.options.shuffles, removed: 0, last: null }),
  actions: {
    pair: {
      validate(ctx, { payload }) {
        const { a, b } = payload;
        const s = ctx.slice;
        if (!Number.isInteger(a) || !Number.isInteger(b) || a === b || !s.stacks[a] || !s.stacks[b]) return "error.tiles.notFree";
        if (!tileFree(s.stacks, a, ctx.options.cols) || !tileFree(s.stacks, b, ctx.options.cols)) return "error.tiles.notFree";
        return s.stacks[a].at(-1) === s.stacks[b].at(-1) ? null : "error.tiles.different";
      },
      apply(ctx, { player, payload }) {
        const s = ctx.slice;
        const symbol = s.stacks[payload.a].pop();
        s.stacks[payload.b].pop();
        s.removed += 2;
        s.last = { a: payload.a, b: payload.b, symbol };
        ctx.emit("tiles.paired", { player, symbol });
      },
      enumerate: (ctx) => pairs(ctx).map(([a, b]) => ({ a, b })),
    },
    shuffle: {
      validate: (ctx) => (ctx.slice.shuffles > 0 && !pairs(ctx).length ? null : "error.tiles.noShuffle"),
      apply(ctx) {
        const s = ctx.slice;
        const symbols = ctx.rng.shuffle(s.stacks.flat());
        let k = 0;
        s.stacks = s.stacks.map((stack) => stack.map(() => symbols[k++]));
        s.shuffles--;
        s.last = { shuffled: true };
      },
      enumerate: (ctx) => (ctx.slice.shuffles > 0 && !pairs(ctx).length ? [{}] : []),
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.stacks.every((s) => !s.length) || (!pairs(ctx).length && ctx.slice.shuffles <= 0),
    outcome: () => ({ winners: ctx.slice.stacks.every((s) => !s.length) ? [...ctx.players] : [] }),
  }),
  view(ctx) {
    const { stacks } = ctx.slice;
    const cols = ctx.options.cols;
    return {
      rows: ctx.options.rows, cols,
      tiles: stacks.map((s, i) => (s.length ? { symbol: s.at(-1), height: s.length, free: tileFree(stacks, i, cols) } : null)),
      left: stacks.reduce((a, s) => a + s.length, 0), shuffles: ctx.slice.shuffles, last: ctx.slice.last,
    };
  },
};

function pairs(ctx) {
  const { stacks } = ctx.slice;
  const free = stacks.map((s, i) => i).filter((i) => tileFree(stacks, i, ctx.options.cols));
  const list = [];
  for (let x = 0; x < free.length; x++) for (let y = x + 1; y < free.length; y++) if (stacks[free[x]].at(-1) === stacks[free[y]].at(-1)) list.push([free[x], free[y]]);
  return list;
}
