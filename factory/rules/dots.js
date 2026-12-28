// Règle « points et carrés » : on trace à tour de rôle un trait entre deux points voisins.
// Celui qui ferme un carré le marque et rejoue. Le plus de carrés gagne.
//
// Options : rows, cols (nombre de carrés), score (id du score : un point par carré).
// Numérotation des traits : d'abord les horizontaux, rangée par rangée ((rows + 1) × cols),
// puis les verticaux (rows × (cols + 1)).
export default {
  type: "rule.dots",
  defaults: { rows: 3, cols: 3, score: "score" },
  validateOptions(o) {
    const errors = [];
    if (!Number.isInteger(o.rows) || !Number.isInteger(o.cols) || o.rows < 1 || o.cols < 1 || o.rows > 8 || o.cols > 8) errors.push("rows et cols : entiers entre 1 et 8");
    return errors;
  },
  setup(ctx) {
    const { rows, cols } = ctx.options;
    return { edges: Array(edgeCount(rows, cols)).fill(null), boxes: Array(rows * cols).fill(null), last: null };
  },
  actions: {
    trace: {
      validate(ctx, { payload }) {
        const e = payload.edge;
        if (!Number.isInteger(e) || e < 0 || e >= ctx.slice.edges.length) return "error.dots.noEdge";
        return ctx.slice.edges[e] === null ? null : "error.dots.taken";
      },
      apply(ctx, { player, payload }) {
        const s = ctx.slice;
        s.edges[payload.edge] = player;
        let closed = 0;
        for (const b of boxesOf(ctx.options, payload.edge)) {
          if (s.boxes[b] === null && sidesOf(ctx.options, b).every((e) => s.edges[e] !== null)) {
            s.boxes[b] = player;
            closed++;
          }
        }
        if (closed && ctx.options.score) ctx.api(ctx.options.score).add(player, closed);
        s.last = { player, edge: payload.edge, closed };
        ctx.emit("dots.traced", { player, edge: payload.edge, closed });
        if (!closed) ctx.endTurn();
      },
      enumerate: (ctx) => ctx.slice.edges.map((e, edge) => (e === null ? { edge } : null)).filter(Boolean),
    },
  },
  policies: {
    // 1) fermer un carré ; 2) un trait sûr (qui ne donne pas de troisième côté) ;
    // 3) sinon, donner la plus petite chaîne de carrés possible.
    "ai.choose"(ctx, player, actions, settings) {
      const o = ctx.options;
      const edges = ctx.slice.edges;
      if (settings.noise && settings.random.float() < settings.noise) return settings.random.pick(actions);
      const sides = (b, list) => sidesOf(o, b).filter((e) => list[e] !== null).length;
      const closing = actions.filter((a) => boxesOf(o, a.payload.edge).some((b) => sides(b, edges) === 3));
      if (closing.length) return settings.random.pick(closing);
      const safe = actions.filter((a) => boxesOf(o, a.payload.edge).every((b) => sides(b, edges) < 2));
      if (safe.length) return settings.random.pick(safe);
      let best = Infinity, chosen = [];
      for (const a of actions) {
        const given = chainGiven(o, edges, a.payload.edge);
        if (given < best) { best = given; chosen = [a]; } else if (given === best) chosen.push(a);
      }
      return settings.random.pick(chosen);
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.edges.every((e) => e !== null),
  }),
  view: (ctx) => ({ rows: ctx.options.rows, cols: ctx.options.cols, edges: ctx.slice.edges, boxes: ctx.slice.boxes, last: ctx.slice.last }),
};

const edgeCount = (rows, cols) => (rows + 1) * cols + rows * (cols + 1);
// Côtés du carré b : haut, bas, gauche, droite.
export function sidesOf({ rows, cols }, b) {
  const r = Math.floor(b / cols), c = b % cols;
  const H = (rows + 1) * cols;
  return [r * cols + c, (r + 1) * cols + c, H + r * (cols + 1) + c, H + r * (cols + 1) + c + 1];
}
// Carrés touchés par un trait (un ou deux).
export function boxesOf({ rows, cols }, edge) {
  const H = (rows + 1) * cols;
  if (edge < H) {
    const r = Math.floor(edge / cols), c = edge % cols;
    return [r - 1, r].filter((y) => y >= 0 && y < rows).map((y) => y * cols + c);
  }
  const v = edge - H;
  const r = Math.floor(v / (cols + 1)), c = v % (cols + 1);
  return [c - 1, c].filter((x) => x >= 0 && x < cols).map((x) => r * cols + x);
}
// Nombre de carrés que l'adversaire peut fermer à la suite si l'on trace `edge`.
function chainGiven(o, edges, edge) {
  const list = edges.slice();
  list[edge] = "x";
  let taken = 0;
  for (let guard = 0; guard < 200; guard++) {
    const box = [...Array(o.rows * o.cols).keys()].find((b) => sidesOf(o, b).filter((e) => list[e] !== null).length === 3);
    if (box === undefined) break;
    const missing = sidesOf(o, box).find((e) => list[e] === null);
    list[missing] = "y";
    taken += boxesOf(o, missing).filter((b) => sidesOf(o, b).every((e) => list[e] !== null)).length;
  }
  return taken;
}
