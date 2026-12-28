// Règle « taquin » : remettre les tuiles dans l'ordre en les faisant glisser dans la case
// vide. Le mélange vient du générateur (slidingPuzzle), qui part de la solution : la
// grille est donc toujours soluble. Le chemin du mélange sert aussi à donner un indice
// (et à l'IA des tests) : défaire le dernier glissement rapproche toujours de la solution.
//
// Options : size, moves (nombre de glissements du mélange).
import { slidingPuzzle, neighbours } from "../generators/index.js";

export default {
  type: "rule.sliding",
  defaults: { size: 3, moves: 60 },
  setup(ctx) {
    const { tiles, path } = slidingPuzzle(ctx.rng, ctx.options);
    return { tiles, trail: path, moves: 0, finished: false };
  },
  actions: {
    move: {
      validate(ctx, { payload }) {
        const s = ctx.slice;
        const blank = s.tiles.indexOf(0);
        return Number.isInteger(payload.index) && neighbours(blank, ctx.options.size).includes(payload.index) ? null : "error.sliding.notNext";
      },
      apply(ctx, { payload }) {
        const s = ctx.slice;
        const blank = s.tiles.indexOf(0);
        [s.tiles[blank], s.tiles[payload.index]] = [s.tiles[payload.index], s.tiles[blank]];
        s.moves++;
        // Le chemin vers la solution : on retire un pas si l'on revient en arrière, sinon on l'ajoute.
        if (s.trail.at(-1) === payload.index) s.trail.pop(); else s.trail.push(blank);
        s.finished = s.tiles.every((t, i) => t === (i === s.tiles.length - 1 ? 0 : i + 1));
      },
      enumerate: (ctx) => neighbours(ctx.slice.tiles.indexOf(0), ctx.options.size).map((index) => ({ index })),
    },
  },
  policies: {
    "ai.choose": (ctx, player, actions) => actions.find((a) => a.payload.index === ctx.slice.trail.at(-1)) ?? actions[0],
  },
  api: (ctx) => ({
    finished: () => ctx.slice.finished,
    outcome: () => ({ winners: [...ctx.players] }),
  }),
  view: (ctx) => ({ size: ctx.options.size, tiles: ctx.slice.tiles, moves: ctx.slice.moves}),
};
