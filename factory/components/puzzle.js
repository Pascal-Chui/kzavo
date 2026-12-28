// Grille logique à remplir (vague 4) : sudoku, calcudoku, nonogramme, énigme de déduction.
// Le générateur (generators/logic.js) fournit la solution, les cases données et les indices ;
// le joueur pose une valeur par case. La grille est gagnée dès qu'elle respecte toutes les
// contraintes (pas forcément la solution du générateur, sauf pour la déduction, qui en a une seule).
//
// Options
// - generator : { kind: "sudoku" | "cages" | "nonogram" | "deduction", ...paramètres du générateur }.
// - content   : contenu de la déduction (noms, catégories), "$content:logic-{lang}".
// - mistakes  : null = libre (aucune aide) ; sinon nombre d'erreurs permises : une valeur fausse
//               est refusée et comptée, et la partie est perdue au-delà.
// - hints     : nombre d'indices (une case juste remplie par le jeu).
// - points, score : points du score en cas de réussite (moins 10 % par indice et par erreur).
import { sudoku, sudokuOk, cages, cagesOk, nonogram, nonogramOk, deduction } from "../generators/logic.js";

const KINDS = {
  sudoku: { make: (rng, p) => sudoku(rng, p), ok: (v, s) => sudokuOk(v, s.clues) },
  cages: { make: (rng, p) => cages(rng, p), ok: (v, s) => cagesOk(v, s.clues) },
  nonogram: { make: (rng, p) => nonogram(rng, p), ok: (v, s) => nonogramOk(v, s.clues), blank: true },
  deduction: { make: (rng, p, content) => deduction(rng, { ...p, content }), ok: (v, s) => v.every((x, i) => x === s.solution[i]) },
};

const solved = (s) => KINDS[s.kind].ok(s.values, s) && (KINDS[s.kind].blank || !s.values.includes(0));
// Nonogramme : une case est juste si elle est noircie quand il faut (croix = blanc).
const right = (s, i, v) => (s.kind === "nonogram" ? (v === 1) === (s.solution[i] === 1) : v === s.solution[i]);

export default {
  type: "puzzle",
  defaults: { generator: { kind: "sudoku" }, content: null, mistakes: null, hints: 0, points: 100, score: "score" },
  validateOptions(o) {
    if (!o.generator || !KINDS[o.generator.kind]) return [`générateur inconnu : ${o.generator?.kind}`]; // message développeur
    if (o.generator.kind === "deduction" && !o.content) return ["la déduction demande un contenu"]; // message développeur
    return o.mistakes === null || (Number.isInteger(o.mistakes) && o.mistakes >= 0) ? [] : ["mistakes doit être null ou un entier positif"]; // message développeur
  },
  setup(ctx) {
    const { kind, ...params } = ctx.options.generator;
    const p = KINDS[kind].make(ctx.rng, params, ctx.options.content);
    return {
      kind, rows: p.rows, cols: p.cols, max: p.max, clues: p.clues, solution: p.solution,
      fixed: p.givens.map(Boolean), values: [...p.givens],
      mistakes: 0, hintsLeft: ctx.options.hints, hintsUsed: 0, moves: 0, won: false, lost: false, wrong: null,
    };
  },
  actions: {
    set: {
      validate(ctx, { payload }) {
        const s = ctx.slice;
        if (s.won || s.lost) return "error.puzzle.over";
        const { cell, value } = payload;
        if (!Number.isInteger(cell) || cell < 0 || cell >= s.values.length) return "error.puzzle.cell";
        if (s.fixed[cell]) return "error.puzzle.fixed";
        if (!Number.isInteger(value) || value < 0 || value > s.max) return "error.puzzle.value";
        return value === s.values[cell] ? "error.puzzle.same" : null;
      },
      apply(ctx, { payload: { cell, value } }) {
        const s = ctx.slice;
        s.moves++;
        // Mode strict : une valeur fausse est refusée et comptée (pas pour effacer ni pour une croix).
        if (ctx.options.mistakes !== null && value !== 0 && !(s.kind === "nonogram" && value === 2) && !right(s, cell, value)) {
          s.mistakes++;
          s.wrong = { cell, value };
          ctx.emit("puzzle.mistake", { cell });
          if (s.mistakes > ctx.options.mistakes) s.lost = true;
          return;
        }
        s.wrong = null;
        s.values[cell] = value;
        check(ctx);
      },
      // Tous les coups possibles : pour l'IA et les tests (le renderer les regroupe par case).
      enumerate(ctx) {
        const s = ctx.slice;
        if (s.won || s.lost) return [];
        const out = [];
        s.values.forEach((v, cell) => {
          if (s.fixed[cell]) return;
          for (let value = 0; value <= s.max; value++) if (value !== v) out.push({ cell, value });
        });
        return out;
      },
    },
    hint: {
      validate: (ctx) => (ctx.slice.won || ctx.slice.lost ? "error.puzzle.over" : ctx.slice.hintsLeft > 0 ? null : "error.puzzle.noHint"),
      apply(ctx) {
        const s = ctx.slice;
        const cells = s.values.map((v, i) => i).filter((i) => !s.fixed[i] && !right(s, i, s.values[i]));
        if (!cells.length) return;
        const cell = ctx.rng.pick(cells);
        s.values[cell] = s.kind === "nonogram" && s.solution[cell] === 0 ? 2 : s.solution[cell];
        s.fixed[cell] = true;
        s.hintsLeft--;
        s.hintsUsed++;
        s.wrong = null;
        check(ctx);
      },
      enumerate: (ctx) => (ctx.slice.won || ctx.slice.lost || ctx.slice.hintsLeft <= 0 ? [] : [{}]),
    },
  },
  policies: {
    // IA (tests et démonstration) : pose la bonne valeur sur une case fausse ou vide ;
    // `noise` = probabilité de jouer au hasard.
    "ai.choose"(ctx, player, actions, settings = {}) {
      const s = ctx.slice;
      const sets = actions.filter((a) => a.type.endsWith(".set"));
      if (!sets.length) return null;
      if (settings.random && settings.noise && settings.random.float() < settings.noise) return settings.random.pick(sets);
      const target = (i) => (s.kind === "nonogram" && s.solution[i] === 0 ? (s.values[i] === 1 ? 0 : null) : s.solution[i]);
      return sets.find((a) => !right(s, a.payload.cell, s.values[a.payload.cell]) && a.payload.value === target(a.payload.cell)) ?? null;
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.won || ctx.slice.lost,
    outcome: () => (ctx.slice.won ? { winners: [...ctx.players] } : { winners: [], draw: false }),
    won: () => ctx.slice.won,
  }),
  view(ctx) {
    const s = ctx.slice;
    const over = s.won || s.lost;
    return {
      kind: s.kind, rows: s.rows, cols: s.cols, max: s.max, clues: s.clues,
      values: s.values, fixed: s.fixed, moves: s.moves,
      mistakes: s.mistakes, allowed: ctx.options.mistakes, hintsLeft: s.hintsLeft, hintsUsed: s.hintsUsed,
      wrong: s.wrong, won: s.won, lost: s.lost,
      solution: s.lost ? s.solution : null,
      names: s.kind === "deduction" ? labels(ctx, s) : null,
      over,
    };
  },
};

function check(ctx) {
  const s = ctx.slice;
  if (!solved(s)) return;
  s.won = true;
  const score = ctx.options.score;
  if (score && ctx.has(score)) {
    const penalty = Math.min(0.9, 0.1 * (s.hintsUsed + s.mistakes));
    ctx.api(score).add(ctx.players[0], Math.round(ctx.options.points * (1 - penalty)));
  }
  ctx.emit("puzzle.solved", {});
}

// Déduction : textes du contenu de la langue de la partie (noms, catégories, éléments).
function labels(ctx, s) {
  const c = ctx.options.content;
  return {
    people: s.clues.names.map((k) => c.names[k]),
    categories: s.clues.cats.map(({ source, items }) => ({
      label: c.categories[source].label,
      items: items.map((k) => c.categories[source].items[k]),
    })),
  };
}
