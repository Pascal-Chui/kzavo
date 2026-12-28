// Règle « démineur » : découvrir toutes les cases sans mine. Chaque case découverte
// indique le nombre de mines voisines. Les mines sont placées par le générateur
// (minefield) au premier coup, jamais sous ni autour de la première case touchée.
// Sur téléphone, un bouton bascule entre « découvrir » et « poser un drapeau ».
//
// Options : rows, cols, mines.
import { minefield } from "../generators/index.js";

const around = (i, cols, rows) => {
  const r = Math.floor(i / cols), c = i % cols;
  const out = [];
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    const y = r + dr, x = c + dc;
    if ((dr || dc) && y >= 0 && y < rows && x >= 0 && x < cols) out.push(y * cols + x);
  }
  return out;
};

export default {
  type: "rule.minesweeper",
  defaults: { rows: 9, cols: 9, mines: 10 },
  validateOptions: (o) => (o.mines > 0 && o.mines <= o.rows * o.cols - 9 ? [] : ["trop de mines pour la grille"]), // message développeur
  setup: (ctx) => ({ mines: null, open: [], flags: [], mode: "reveal", finished: false, lost: null }),
  actions: {
    reveal: {
      validate(ctx, { payload }) {
        const i = cell(ctx, payload);
        if (i === null) return "error.grid.rowOut";
        if (ctx.slice.flags.includes(i)) return "error.mines.flagged";
        return ctx.slice.open.includes(i) ? "error.mines.open" : null;
      },
      apply(ctx, { payload }) {
        const s = ctx.slice;
        const { rows, cols } = ctx.options;
        const i = cell(ctx, payload);
        if (!s.mines) s.mines = minefield(ctx.rng, { rows, cols, mines: ctx.options.mines, safe: payload });
        if (s.mines.includes(i)) { s.lost = i; s.finished = true; return; }
        // Une case sans mine voisine découvre automatiquement ses voisines.
        const stack = [i];
        while (stack.length) {
          const k = stack.pop();
          if (s.open.includes(k) || s.flags.includes(k)) continue;
          s.open.push(k);
          if (count(s, k, cols, rows) === 0) stack.push(...around(k, cols, rows));
        }
        if (s.open.length === rows * cols - s.mines.length) s.finished = true;
      },
      enumerate: (ctx) => (ctx.slice.mode === "reveal" ? closed(ctx).filter((i) => !ctx.slice.flags.includes(i)).map((i) => pos(ctx, i)) : []),
    },
    flag: {
      validate(ctx, { payload }) {
        const i = cell(ctx, payload);
        if (i === null) return "error.grid.rowOut";
        return ctx.slice.open.includes(i) ? "error.mines.open" : null;
      },
      apply(ctx, { payload }) {
        const flags = ctx.slice.flags;
        const i = cell(ctx, payload);
        const at = flags.indexOf(i);
        if (at >= 0) flags.splice(at, 1); else flags.push(i);
      },
      enumerate: (ctx) => (ctx.slice.mode === "flag" ? closed(ctx).map((i) => pos(ctx, i)) : []),
    },
    mode: {
      apply(ctx) { ctx.slice.mode = ctx.slice.mode === "reveal" ? "flag" : "reveal"; },
      enumerate: () => [{}],
    },
  },
  policies: {
    // IA (pour les tests et l'aide) : déduit des chiffres les mines certaines puis les cases
    // sûres ; sinon une case au hasard.
    "ai.choose"(ctx, player, actions, settings = {}) {
      const reveals = actions.filter((a) => a.type.endsWith(".reveal"));
      if (!reveals.length) return actions.find((a) => a.type.endsWith(".mode")) ?? null;
      const s = ctx.slice;
      const { rows, cols } = ctx.options;
      if (s.mines) {
        const hiddenAround = (k) => around(k, cols, rows).filter((j) => !s.open.includes(j));
        const known = new Set();
        for (const k of s.open) {
          const hidden = hiddenAround(k);
          if (hidden.length && count(s, k, cols, rows) === hidden.length) hidden.forEach((j) => known.add(j));
        }
        for (const k of s.open) {
          const hidden = hiddenAround(k);
          if (count(s, k, cols, rows) === hidden.filter((j) => known.has(j)).length) {
            const safe = hidden.find((j) => !known.has(j) && !s.flags.includes(j));
            if (safe !== undefined) return reveals.find((a) => cell(ctx, a.payload) === safe) ?? reveals[0];
          }
        }
        const unknown = reveals.filter((a) => !known.has(cell(ctx, a.payload)));
        if (unknown.length) return settings.random ? settings.random.pick(unknown) : unknown[0];
      }
      return settings.random ? settings.random.pick(reveals) : reveals[0];
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.finished,
    outcome: () => (ctx.slice.lost === null ? { winners: [...ctx.players] } : { winners: [], draw: false }),
  }),
  view(ctx) {
    const s = ctx.slice;
    const { rows, cols } = ctx.options;
    const cells = Array.from({ length: rows * cols }, (_, i) => {
      if (s.open.includes(i)) return { open: true, count: count(s, i, cols, rows) };
      if (s.finished && s.mines?.includes(i)) return { mine: true, boom: s.lost === i };
      return { flag: s.flags.includes(i) };
    });
    return { rows, cols, mines: ctx.options.mines, flags: s.flags.length, mode: s.mode, cells };
  },
};

function cell(ctx, { row, col }) {
  const { rows, cols } = ctx.options;
  return Number.isInteger(row) && Number.isInteger(col) && row >= 0 && row < rows && col >= 0 && col < cols ? row * cols + col : null;
}
const pos = (ctx, i) => ({ row: Math.floor(i / ctx.options.cols), col: i % ctx.options.cols });
const closed = (ctx) => Array.from({ length: ctx.options.rows * ctx.options.cols }, (_, i) => i).filter((i) => !ctx.slice.open.includes(i));
const count = (s, i, cols, rows) => (s.mines ? around(i, cols, rows).filter((j) => s.mines.includes(j)).length : 0);
