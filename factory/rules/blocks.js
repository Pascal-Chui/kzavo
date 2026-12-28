// Règle « placement de blocs » : trois formes sont proposées ; on les pose où l'on veut sur
// la grille, sans chevauchement. Une rangée ou une colonne pleine s'efface (points bonus,
// plus encore si plusieurs s'effacent d'un coup). Trois nouvelles formes arrivent quand les
// trois sont posées. La partie s'arrête quand aucune forme proposée ne trouve de place ;
// avec une cible (`target`), on gagne en l'atteignant.
//
// Options : size, tray (formes proposées), shapes (ensembles de formes), target, score.
// Formes : listes de cases [rangée, colonne] relatives au coin haut-gauche.
export const SHAPES = {
  dot: [[0, 0]],
  bar2: [[0, 0], [0, 1]],
  col2: [[0, 0], [1, 0]],
  bar3: [[0, 0], [0, 1], [0, 2]],
  col3: [[0, 0], [1, 0], [2, 0]],
  bar4: [[0, 0], [0, 1], [0, 2], [0, 3]],
  col4: [[0, 0], [1, 0], [2, 0], [3, 0]],
  bar5: [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]],
  col5: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]],
  square2: [[0, 0], [0, 1], [1, 0], [1, 1]],
  square3: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]],
  corner3a: [[0, 0], [1, 0], [1, 1]],
  corner3b: [[0, 0], [0, 1], [1, 0]],
  corner3c: [[0, 0], [0, 1], [1, 1]],
  corner3d: [[0, 1], [1, 0], [1, 1]],
  hook5a: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]],
  hook5b: [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]],
  tee: [[0, 0], [0, 1], [0, 2], [1, 1]],
  step: [[0, 0], [0, 1], [1, 1], [1, 2]],
};
const SETS = {
  easy: ["dot", "bar2", "col2", "bar3", "col3", "square2", "corner3a", "corner3b", "corner3c", "corner3d"],
  standard: Object.keys(SHAPES),
};

export default {
  type: "rule.blocks",
  defaults: { size: 8, tray: 3, shapes: "standard", target: 0, score: "score" },
  validateOptions(o) {
    const errors = [];
    if (!Number.isInteger(o.size) || o.size < 5 || o.size > 10) errors.push("size : entier entre 5 et 10");
    if (!SETS[o.shapes]) errors.push("shapes : easy ou standard");
    return errors;
  },
  setup: (ctx) => ({ cells: Array(ctx.options.size ** 2).fill(null), tray: deal(ctx), points: 0, lines: 0, last: null }),
  actions: {
    place: {
      validate(ctx, { payload }) {
        const shape = ctx.slice.tray[payload.slot];
        if (!shape) return "error.blocks.noShape";
        return fits(ctx.slice.cells, ctx.options.size, SHAPES[shape], payload.row, payload.col) ? null : "error.blocks.noRoom";
      },
      apply(ctx, { player, payload }) {
        const s = ctx.slice;
        const n = ctx.options.size;
        const shapeId = s.tray[payload.slot];
        const shape = SHAPES[shapeId];
        for (const [dr, dc] of shape) s.cells[(payload.row + dr) * n + payload.col + dc] = shapeId;
        // Rangées et colonnes pleines.
        const full = new Set();
        let lines = 0;
        for (let r = 0; r < n; r++) if ([...Array(n).keys()].every((c) => s.cells[r * n + c])) { lines++; for (let c = 0; c < n; c++) full.add(r * n + c); }
        for (let c = 0; c < n; c++) if ([...Array(n).keys()].every((r) => s.cells[r * n + c])) { lines++; for (let r = 0; r < n; r++) full.add(r * n + c); }
        for (const i of full) s.cells[i] = null;
        const gained = shape.length + lines * lines * 10;
        s.points += gained;
        s.lines += lines;
        s.tray[payload.slot] = null;
        if (s.tray.every((t) => t === null)) s.tray = deal(ctx);
        s.last = { slot: payload.slot, shape: shapeId, lines, gained };
        if (ctx.options.score) ctx.api(ctx.options.score).add(player, gained);
        ctx.emit("blocks.placed", { player, lines, gained });
      },
      enumerate(ctx) {
        const n = ctx.options.size;
        const list = [];
        ctx.slice.tray.forEach((shapeId, slot) => {
          if (!shapeId) return;
          for (let row = 0; row < n; row++) for (let col = 0; col < n; col++) if (fits(ctx.slice.cells, n, SHAPES[shapeId], row, col)) list.push({ slot, row, col });
        });
        return list;
      },
    },
  },
  policies: {
    // Le coup qui efface le plus de lignes, puis celui qui laisse la grille la plus compacte.
    "ai.choose"(ctx, player, actions, settings) {
      if (settings.noise && settings.random.float() < settings.noise) return settings.random.pick(actions);
      const n = ctx.options.size;
      let best = -Infinity, chosen = [];
      for (const a of actions) {
        const shape = SHAPES[ctx.slice.tray[a.payload.slot]];
        const cells = ctx.slice.cells.slice();
        for (const [dr, dc] of shape) cells[(a.payload.row + dr) * n + a.payload.col + dc] = "x";
        let lines = 0;
        for (let r = 0; r < n; r++) if ([...Array(n).keys()].every((c) => cells[r * n + c])) lines++;
        for (let c = 0; c < n; c++) if ([...Array(n).keys()].every((r) => cells[r * n + c])) lines++;
        const edge = shape.filter(([dr, dc]) => { const r = a.payload.row + dr, c = a.payload.col + dc; return r === 0 || c === 0 || r === n - 1 || c === n - 1; }).length;
        const value = lines * 100 + edge;
        if (value > best) { best = value; chosen = [a]; } else if (value === best) chosen.push(a);
      }
      return settings.random.pick(chosen);
    },
  },
  api: (ctx) => ({
    finished() {
      const { target } = ctx.options;
      if (target && ctx.slice.points >= target) return true;
      const n = ctx.options.size;
      return !ctx.slice.tray.some((id) => id && anyFit(ctx.slice.cells, n, SHAPES[id]));
    },
    outcome: () => ({ winners: !ctx.options.target || ctx.slice.points >= ctx.options.target ? [...ctx.players] : [] }),
  }),
  view: (ctx) => ({ size: ctx.options.size, cells: ctx.slice.cells, tray: ctx.slice.tray.map((id) => (id ? { id, cells: SHAPES[id] } : null)), points: ctx.slice.points, lines: ctx.slice.lines, target: ctx.options.target, last: ctx.slice.last }),
};

function deal(ctx) {
  const set = SETS[ctx.options.shapes];
  return Array.from({ length: ctx.options.tray }, () => ctx.rng.pick(set));
}
function fits(cells, n, shape, row, col) {
  if (!Number.isInteger(row) || !Number.isInteger(col)) return false;
  return shape.every(([dr, dc]) => {
    const r = row + dr, c = col + dc;
    return r >= 0 && c >= 0 && r < n && c < n && !cells[r * n + c];
  });
}
function anyFit(cells, n, shape) {
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (fits(cells, n, shape, r, c)) return true;
  return false;
}
