// Règle « alignements de trois » : on échange deux pierres voisines pour en aligner au moins
// trois identiques ; elles disparaissent, les pierres du dessus tombent et de nouvelles
// arrivent (réactions en chaîne : points multipliés). Nombre de coups limité ; avec une
// cible (`target`), on gagne en l'atteignant, sinon le score final compte.
// Si plus aucun échange n'est possible, le plateau est mélangé de nouveau.
//
// Options : rows, cols, kinds (nombre de sortes de pierres), moves, target (0 = score libre),
// score (id du score).
import { gemGrid, findMatches, findSwaps } from "../generators/boards.js";

export default {
  type: "rule.match",
  defaults: { rows: 8, cols: 8, kinds: 6, moves: 20, target: 0, score: "score" },
  validateOptions(o) {
    const errors = [];
    if (!Number.isInteger(o.rows) || !Number.isInteger(o.cols) || o.rows < 4 || o.cols < 4 || o.rows > 10 || o.cols > 10) errors.push("rows et cols : entiers entre 4 et 10");
    if (!Number.isInteger(o.kinds) || o.kinds < 3 || o.kinds > 7) errors.push("kinds : entier entre 3 et 7");
    if (!Number.isInteger(o.moves) || o.moves < 1) errors.push("moves : entier positif");
    return errors;
  },
  setup: (ctx) => ({ cells: gemGrid(ctx.rng, ctx.options), left: ctx.options.moves, points: 0, last: null, reshuffled: 0 }),
  actions: {
    swap: {
      validate(ctx, { payload }) {
        const { a, b } = payload;
        const { rows, cols } = ctx.options;
        if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0 || a >= rows * cols || b >= rows * cols) return "error.match.outside";
        if (!findSwaps(ctx.slice.cells, rows, cols).some(([x, y]) => (x === a && y === b) || (x === b && y === a))) return "error.match.noLine";
        return null;
      },
      apply(ctx, { player, payload }) {
        const s = ctx.slice;
        const { rows, cols, kinds } = ctx.options;
        const cells = s.cells.slice();
        [cells[payload.a], cells[payload.b]] = [cells[payload.b], cells[payload.a]];
        let combo = 0, gained = 0, cleared = 0;
        // Étapes de la réaction en chaîne, pour que l'écran les montre une à une : plateau
        // avant l'explosion, pierres qui explosent, plateau après la chute et le remplissage.
        const steps = [];
        for (let hits = findMatches(cells, rows, cols); hits.size; hits = findMatches(cells, rows, cols)) {
          combo++;
          gained += hits.size * 10 * combo;
          cleared += hits.size;
          const step = { before: cells.slice(), hits: [...hits].sort((x, y) => x - y), after: null };
          steps.push(step);
          for (const i of hits) cells[i] = null;
          // Chute puis remplissage par le haut.
          for (let c = 0; c < cols; c++) {
            const column = [];
            for (let r = rows - 1; r >= 0; r--) if (cells[r * cols + c] !== null) column.push(cells[r * cols + c]);
            for (let r = rows - 1, k = 0; r >= 0; r--, k++) cells[r * cols + c] = k < column.length ? column[k] : ctx.rng.int(0, kinds - 1);
          }
          step.after = cells.slice();
        }
        // Plus aucun échange possible : nouveau plateau, annoncé et montré par l'écran.
        const stuck = !findSwaps(cells, rows, cols).length;
        s.cells = stuck ? (s.reshuffled++, gemGrid(ctx.rng, ctx.options)) : cells;
        s.left--;
        s.points += gained;
        s.last = { a: payload.a, b: payload.b, combo, gained, cleared, steps, reshuffled: stuck };
        if (ctx.options.score) ctx.api(ctx.options.score).add(player, gained);
        ctx.emit("match.cleared", { player, combo, gained });
      },
      enumerate: (ctx) => findSwaps(ctx.slice.cells, ctx.options.rows, ctx.options.cols).map(([a, b]) => ({ a, b })),
    },
  },
  policies: {
    "ai.choose"(ctx, player, actions, settings) {
      if (settings.noise && settings.random.float() < settings.noise) return settings.random.pick(actions);
      const { rows, cols } = ctx.options;
      let best = -1, chosen = [];
      for (const a of actions) {
        const cells = ctx.slice.cells.slice();
        [cells[a.payload.a], cells[a.payload.b]] = [cells[a.payload.b], cells[a.payload.a]];
        const size = findMatches(cells, rows, cols).size;
        if (size > best) { best = size; chosen = [a]; } else if (size === best) chosen.push(a);
      }
      return settings.random.pick(chosen);
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.left <= 0 || (ctx.options.target > 0 && ctx.slice.points >= ctx.options.target),
    outcome: () => ({ winners: !ctx.options.target || ctx.slice.points >= ctx.options.target ? [...ctx.players] : [] }),
  }),
  view: (ctx) => ({ rows: ctx.options.rows, cols: ctx.options.cols, cells: ctx.slice.cells, left: ctx.slice.left, points: ctx.slice.points, target: ctx.options.target, last: ctx.slice.last }),
};
