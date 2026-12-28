// Règle « mots mêlés » : retrouver dans une grille de lettres les mots de la liste.
// On touche la première lettre d'un mot puis la dernière. Un mot trouvé rapporte un
// point par lettre ; à plusieurs, une erreur passe la main.
// La grille est produite par le générateur wordSearch à partir du générateur de mots.
//
// Options : words, score (ids), rows, cols, count (mots à cacher), directions.
import { wordSearch } from "../generators/index.js";

const lineBetween = (a, b, cols) => {
  const [r1, c1, r2, c2] = [Math.floor(a / cols), a % cols, Math.floor(b / cols), b % cols];
  const dr = Math.sign(r2 - r1), dc = Math.sign(c2 - c1);
  const n = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1));
  if (!(r1 === r2 || c1 === c2 || Math.abs(r2 - r1) === Math.abs(c2 - c1))) return null;
  return Array.from({ length: n + 1 }, (_, k) => (r1 + dr * k) * cols + (c1 + dc * k));
};

export default {
  type: "rule.word-search",
  defaults: { words: "words", score: "score", rows: 10, cols: 10, count: 8, directions: ["h", "v"] },
  setup(ctx) {
    const o = ctx.options;
    const longest = Math.max(o.rows, o.cols);
    const chosen = ctx.api(o.words).drawMany(o.count, (w) => w.letters.length <= longest);
    // Les plus longs d'abord : ils se placent plus facilement sur une grille vide.
    const sorted = [...chosen].sort((a, b) => b.letters.length - a.letters.length);
    const { letters, placed } = wordSearch(ctx.rng, { words: sorted.map((w) => w.letters), rows: o.rows, cols: o.cols, directions: o.directions, alphabet: ctx.api(o.words).alphabet() });
    const list = placed.map((p) => ({ text: sorted.find((w) => w.letters === p.word).text, cells: p.cells, by: null }));
    list.sort((a, b) => a.text.localeCompare(b.text));
    return { letters, words: list, anchor: null, miss: null };
  },
  actions: {
    tap: {
      validate(ctx, { payload }) {
        const { rows, cols } = ctx.options;
        return Number.isInteger(payload.row) && Number.isInteger(payload.col) && payload.row >= 0 && payload.row < rows && payload.col >= 0 && payload.col < cols ? null : "error.grid.rowOut";
      },
      apply(ctx, { player, payload }) {
        const s = ctx.slice;
        const index = payload.row * ctx.options.cols + payload.col;
        s.miss = null;
        if (s.anchor === null) { s.anchor = index; return; }
        if (s.anchor === index) { s.anchor = null; return; }
        const line = lineBetween(s.anchor, index, ctx.options.cols);
        s.anchor = null;
        const key = line && line.join(",");
        const reversed = line && [...line].reverse().join(",");
        const word = line && s.words.find((w) => !w.by && (w.cells.join(",") === key || w.cells.join(",") === reversed));
        if (word) {
          word.by = player;
          ctx.api(ctx.options.score).add(player, word.cells.length);
          ctx.emit("wordsearch.found", { player });
        } else {
          s.miss = line ?? [index];
          if (ctx.players.length > 1) ctx.endTurn();
        }
      },
      enumerate(ctx) {
        const { rows, cols } = ctx.options;
        return Array.from({ length: rows * cols }, (_, i) => ({ row: Math.floor(i / cols), col: i % cols }));
      },
    },
  },
  policies: {
    "ai.choose"(ctx, player, actions, settings = {}) {
      const s = ctx.slice;
      const cols = ctx.options.cols;
      const target = s.words.find((w) => !w.by && (s.anchor === null || w.cells[0] === s.anchor));
      if (!target || (settings.random && s.anchor === null && settings.random.float() > (settings.accuracy ?? 1))) return settings.random ? settings.random.pick(actions) : actions[0];
      const cell = s.anchor === null ? target.cells[0] : target.cells.at(-1);
      return actions.find((a) => a.payload.row === Math.floor(cell / cols) && a.payload.col === cell % cols) ?? actions[0];
    },
  },
  api: (ctx) => ({ finished: () => ctx.slice.words.every((w) => w.by) }),
  view: (ctx) => ({
    rows: ctx.options.rows,
    cols: ctx.options.cols,
    letters: ctx.slice.letters,
    anchor: ctx.slice.anchor,
    miss: ctx.slice.miss,
    // La liste des mots est visible ; leur position seulement une fois trouvés.
    words: ctx.slice.words.map((w) => ({ text: w.text, by: w.by, cells: w.by ? w.cells : null })),
  }),
};
