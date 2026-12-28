// Règle « bascule et fusion » : on fait glisser toutes les tuiles d'un côté ; deux tuiles de
// même valeur qui se rencontrent fusionnent (leur somme rapporte des points). Après chaque
// glissement, une nouvelle tuile apparaît. On gagne en atteignant la tuile `target` ; la
// partie s'arrête aussi quand plus aucun glissement n'est possible (le score reste acquis).
//
// Options : size, target, four (probabilité qu'une nouvelle tuile vaille 4 au lieu de 2),
// score (id du score).
const DIRS = ["up", "down", "left", "right"];

export default {
  type: "rule.tilt",
  defaults: { size: 4, target: 2048, four: 0.1, score: "score" },
  validateOptions(o) {
    const errors = [];
    if (!Number.isInteger(o.size) || o.size < 3 || o.size > 8) errors.push("size : entier entre 3 et 8");
    if (!Number.isInteger(o.target) || o.target < 8 || (o.target & (o.target - 1))) errors.push("target : puissance de 2 au moins égale à 8");
    return errors;
  },
  setup(ctx) {
    const cells = Array(ctx.options.size ** 2).fill(0);
    spawn(ctx, cells);
    spawn(ctx, cells);
    return { cells, moves: 0, best: Math.max(...cells), won: false, lost: false, last: null };
  },
  actions: {
    slide: {
      validate: (ctx, { payload }) => (DIRS.includes(payload.dir) && slide(ctx.slice.cells, ctx.options.size, payload.dir).moved ? null : "error.tilt.blocked"),
      apply(ctx, { player, payload }) {
        const s = ctx.slice;
        const { cells, gained, merged } = slide(s.cells, ctx.options.size, payload.dir);
        spawn(ctx, cells);
        s.cells = cells;
        s.moves++;
        s.best = Math.max(...cells);
        s.last = { dir: payload.dir, gained, merged };
        if (gained && ctx.options.score) ctx.api(ctx.options.score).add(player, gained);
        if (s.best >= ctx.options.target) s.won = true;
        else if (!DIRS.some((d) => slide(cells, ctx.options.size, d).moved)) s.lost = true;
      },
      enumerate: (ctx) => DIRS.filter((dir) => slide(ctx.slice.cells, ctx.options.size, dir).moved).map((dir) => ({ dir })),
    },
  },
  policies: {
    // Glouton prudent : garder la plus grosse tuile dans un coin et un maximum de cases vides.
    "ai.choose"(ctx, player, actions, settings) {
      if (settings.noise && settings.random.float() < settings.noise) return settings.random.pick(actions);
      const n = ctx.options.size;
      let best = -Infinity, chosen = [];
      for (const a of actions) {
        const { cells, gained } = slide(ctx.slice.cells, n, a.payload.dir);
        const empty = cells.filter((v) => v === 0).length;
        const top = Math.max(...cells);
        const corner = [0, n - 1, n * (n - 1), n * n - 1].some((i) => cells[i] === top) ? 20 : 0;
        const value = gained + empty * 8 + corner;
        if (value > best) { best = value; chosen = [a]; } else if (value === best) chosen.push(a);
      }
      return settings.random.pick(chosen);
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.won || ctx.slice.lost,
    outcome: () => ({ winners: ctx.slice.won ? [...ctx.players] : [] }),
  }),
  view: (ctx) => ({ size: ctx.options.size, cells: ctx.slice.cells, best: ctx.slice.best, target: ctx.options.target, moves: ctx.slice.moves, last: ctx.slice.last, won: ctx.slice.won }),
};

function spawn(ctx, cells) {
  const empty = cells.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
  if (!empty.length) return;
  cells[ctx.rng.pick(empty)] = ctx.rng.float() < ctx.options.four ? 4 : 2;
}

// Glissement pur : renvoie la nouvelle grille, les points gagnés et si quelque chose a bougé.
export function slide(cells, n, dir) {
  const out = Array(n * n).fill(0);
  let gained = 0, merged = 0;
  for (let line = 0; line < n; line++) {
    const index = (k) => {
      if (dir === "left") return line * n + k;
      if (dir === "right") return line * n + (n - 1 - k);
      if (dir === "up") return k * n + line;
      return (n - 1 - k) * n + line;
    };
    const values = [];
    for (let k = 0; k < n; k++) if (cells[index(k)]) values.push(cells[index(k)]);
    const packed = [];
    for (let k = 0; k < values.length; k++) {
      if (values[k] === values[k + 1]) { packed.push(values[k] * 2); gained += values[k] * 2; merged++; k++; } else packed.push(values[k]);
    }
    packed.forEach((v, k) => { out[index(k)] = v; });
  }
  return { cells: out, gained, merged, moved: out.some((v, i) => v !== cells[i]) };
}
