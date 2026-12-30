// Règle « relier les couleurs » : chaque paire de points de même couleur est reliée par un
// chemin de cases voisines ; les chemins ne se croisent pas et remplissent toute la grille.
// Le générateur (generators/logic.js, flow) garantit au moins une solution.
//
// Action unique `step { color, cell }`, qui suffit au doigt comme au clavier :
// - sur un point de la couleur : (re)part de ce point ;
// - sur une case du chemin : le chemin est raccourci jusqu'à elle ;
// - sur une case voisine du bout du chemin : le chemin s'allonge (et coupe un autre chemin
//   qui passait là).
//
// Options : size, minLen, maxLen, minPaths (réglages du générateur), points, score.
// puzzle : grille fixe { ends, solution } (niveaux à étapes, voir games/relier-couleurs.json),
// à la place du générateur ; `solution` donne un chemin par couleur (indices de cases).
import { flow } from "../generators/logic.js";
import { neighbours } from "../generators/index.js";

const endpointOwner = (s, cell) => s.ends.findIndex((e) => e.includes(cell));
const done = (s, k) => {
  const p = s.paths[k];
  return p.length > 1 && s.ends[k].includes(p[0]) && s.ends[k].includes(p.at(-1)) && p[0] !== p.at(-1);
};

export default {
  type: "rule.flow",
  defaults: { size: 6, minLen: 3, maxLen: 8, minPaths: 4, points: 100, score: "score", puzzle: null },
  validateOptions(o) {
    if (!(Number.isInteger(o.size) && o.size >= 4 && o.size <= 10)) return ["size doit être entre 4 et 10"]; // message développeur
    const p = o.puzzle;
    if (p && !(Array.isArray(p.ends) && Array.isArray(p.solution) && p.ends.length === p.solution.length && p.ends.length >= 2)) return ["puzzle : { ends, solution } de même longueur"]; // message développeur
    return [];
  },
  setup(ctx) {
    const { size, minLen, maxLen, minPaths, puzzle } = ctx.options;
    const p = puzzle ?? flow(ctx.rng, { size, minLen, maxLen, minPaths });
    return { size, ends: p.ends, solution: p.solution, paths: p.ends.map(() => []), active: null, moves: 0, won: false };
  },
  actions: {
    step: {
      validate(ctx, { payload }) {
        const s = ctx.slice;
        if (s.won) return "error.puzzle.over";
        const { color, cell } = payload;
        if (!Number.isInteger(color) || color < 0 || color >= s.ends.length) return "error.flow.color";
        if (!Number.isInteger(cell) || cell < 0 || cell >= s.size * s.size) return "error.puzzle.cell";
        const owner = endpointOwner(s, cell);
        if (owner >= 0 && owner !== color) return "error.flow.otherDot";
        const path = s.paths[color];
        if (owner === color || path.includes(cell)) return null;
        if (!path.length) return "error.flow.start";
        if (done(s, color)) return "error.flow.done";
        return neighbours(path.at(-1), s.size).includes(cell) ? null : "error.flow.far";
      },
      apply(ctx, { payload: { color, cell } }) {
        const s = ctx.slice;
        const path = s.paths[color];
        s.moves++;
        s.active = color;
        const at = path.indexOf(cell);
        if (at >= 0) s.paths[color] = path.slice(0, at + 1);
        else if (endpointOwner(s, cell) === color && !(path.length && !done(s, color) && neighbours(path.at(-1), s.size).includes(cell))) s.paths[color] = [cell];
        else {
          // La case prise coupe le chemin d'une autre couleur à cet endroit.
          s.paths.forEach((other, k) => {
            const i = other.indexOf(cell);
            if (k !== color && i >= 0) s.paths[k] = other.slice(0, i);
          });
          path.push(cell);
        }
        const covered = new Set(s.paths.flat());
        if (covered.size === s.size * s.size && s.ends.every((_, k) => done(s, k))) {
          s.won = true;
          const score = ctx.options.score;
          if (score && ctx.has(score)) ctx.api(score).add(ctx.players[0], ctx.options.points);
          ctx.emit("flow.solved", {});
        }
      },
      enumerate(ctx) {
        const s = ctx.slice;
        if (s.won) return [];
        const out = [];
        s.ends.forEach((ends, color) => {
          for (const cell of ends) out.push({ color, cell });
          const path = s.paths[color];
          if (!path.length || done(s, color)) return;
          for (const cell of neighbours(path.at(-1), s.size)) {
            // Les points (de cette couleur ou d'une autre) sont déjà listés ou interdits.
            if (!path.includes(cell) && endpointOwner(s, cell) < 0) out.push({ color, cell });
          }
        });
        return out;
      },
    },
  },
  policies: {
    // IA (tests et démonstration) : suit la solution du générateur, couleur par couleur.
    "ai.choose"(ctx, player, actions) {
      const s = ctx.slice;
      for (let color = 0; color < s.ends.length; color++) {
        const sol = s.solution[color];
        const path = s.paths[color];
        const way = path[0] === sol.at(-1) ? [...sol].reverse() : sol;
        const prefix = path.length && path.every((c, i) => way[i] === c);
        if (prefix && path.length === way.length) continue;
        const cell = prefix ? way[path.length] : way[0];
        return actions.find((a) => a.payload.color === color && a.payload.cell === cell) ?? null;
      }
      return null;
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.won,
    outcome: () => ({ winners: [...ctx.players] }),
  }),
  view(ctx) {
    const s = ctx.slice;
    const cells = Array(s.size * s.size).fill(-1);
    s.paths.forEach((p, k) => p.forEach((c) => (cells[c] = k)));
    return {
      size: s.size, ends: s.ends, paths: s.paths, cells, active: s.active, moves: s.moves, won: s.won,
      linked: s.ends.filter((_, k) => done(s, k)).length,
      filled: cells.filter((k) => k >= 0).length,
    };
  },
};
