// Règle « prise par encadrement » (Reversi) : on pose un pion qui encadre, en ligne droite,
// une ou plusieurs rangées de pions adverses ; ils changent de camp. Une pose qui n'encadre
// rien est refusée (politique grid.allow). Un joueur sans pose possible passe son tour
// automatiquement ; la partie finit quand plus personne ne peut poser.
//
// Options : grid (id de la grille), score (id du score, facultatif : nombre de pions).
const DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]];

export default {
  type: "rule.flank",
  defaults: { grid: "board", score: null },
  setup(ctx) {
    syncScore(ctx);
    return { passed: null, finished: false };
  },
  policies: {
    "grid.allow": (ctx, player, row, col) => (flips(ctx, player, row, col).length ? null : "error.flank.noFlip"),
  },
  on: {
    "grid.placed"(ctx, ev) {
      const grid = ctx.api(ctx.options.grid);
      // La pierre est déjà posée : on calcule les encadrements sans elle.
      grid.set(ev.row, ev.col, null);
      const list = flips(ctx, ev.player, ev.row, ev.col);
      grid.set(ev.row, ev.col, { owner: ev.player });
      for (const [r, c] of list) grid.set(r, c, { owner: ev.player });
      ctx.slice.passed = null;
      ctx.emit("flank.flipped", { player: ev.player, count: list.length });
      syncScore(ctx);
    },
    "turn.start"(ctx, ev) {
      if (canPlace(ctx, ev.player)) return;
      const others = ctx.players.filter((p) => p !== ev.player);
      if (others.some((p) => canPlace(ctx, p))) {
        ctx.slice.passed = ev.player;
        ctx.endTurn();
      } else {
        ctx.slice.finished = true;
      }
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.finished || ctx.api(ctx.options.grid).isFull(),
    outcome() {
      const grid = ctx.api(ctx.options.grid);
      const counts = ctx.players.map((p) => grid.countBy(p));
      const best = Math.max(...counts);
      const winners = ctx.players.filter((p, i) => counts[i] === best);
      return { winners: winners.length > 1 ? [] : winners, draw: winners.length > 1 };
    },
  }),
  view(ctx) {
    const grid = ctx.api(ctx.options.grid);
    return { passed: ctx.slice.passed, counts: Object.fromEntries(ctx.players.map((p) => [p, grid.countBy(p)])) };
  },
  // Heuristique : pions, coins (très forts), cases voisines des coins libres (dangereuses), mobilité.
  evaluate(ctx, player) {
    const grid = ctx.api(ctx.options.grid);
    const { rows, cols } = grid.size();
    const other = ctx.players.find((p) => p !== player);
    const corners = [[0, 0], [0, cols - 1], [rows - 1, 0], [rows - 1, cols - 1]];
    let v = grid.countBy(player) - grid.countBy(other);
    for (const [r, c] of corners) {
      const owner = grid.get(r, c)?.owner;
      if (owner === player) v += 25; else if (owner === other) v -= 25;
      else {
        for (const [dr, dc] of [[0, 1], [1, 0], [1, 1]]) {
          const y = r === 0 ? r + dr : r - dr, x = c === 0 ? c + dc : c - dc;
          const near = grid.get(y, x)?.owner;
          if (near === player) v -= 6; else if (near === other) v += 6;
        }
      }
    }
    return v + 2 * (mobility(ctx, player) - mobility(ctx, other));
  },
};

function flips(ctx, player, row, col) {
  const grid = ctx.api(ctx.options.grid);
  if (grid.get(row, col) !== null) return [];
  const list = [];
  for (const [dr, dc] of DIRS) {
    const line = [];
    let r = row + dr, c = col + dc;
    while (grid.get(r, c) && grid.get(r, c).owner !== player) { line.push([r, c]); r += dr; c += dc; }
    if (line.length && grid.get(r, c)?.owner === player) list.push(...line);
  }
  return list;
}
function mobility(ctx, player) {
  const { rows, cols } = ctx.api(ctx.options.grid).size();
  let n = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (flips(ctx, player, r, c).length) n++;
  return n;
}
const canPlace = (ctx, player) => mobility(ctx, player) > 0;
function syncScore(ctx) {
  if (!ctx.options.score) return;
  const score = ctx.api(ctx.options.score);
  const grid = ctx.api(ctx.options.grid);
  for (const p of ctx.players) {
    const diff = grid.countBy(p) - score.get(p);
    if (diff) score.add(p, diff);
  }
}
