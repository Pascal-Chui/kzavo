// Règle « encerclement » (Go) sur une grille : un groupe de pierres sans liberté (case vide
// voisine) est capturé. Le suicide est interdit, ainsi que le ko (recréer la position d'avant
// le dernier coup adverse). On peut passer ; deux passes de suite terminent la partie.
// Décompte par zone : pierres posées + territoires vides entourés d'une seule couleur, plus
// le komi pour le second joueur.
//
// Options : grid, komi (points donnés au second joueur), maxMoves (fin forcée, 0 = 3 × cases),
// score (id du score, facultatif : décompte final).
const STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export default {
  type: "rule.surround",
  defaults: { grid: "board", komi: 6.5, maxMoves: 0, score: null },
  setup: (ctx) => ({ passes: 0, prev: null, captures: Object.fromEntries(ctx.players.map((p) => [p, 0])), moves: 0, finished: false, last: null, area: null }),
  policies: {
    "grid.allow"(ctx, player, row, col) {
      const sim = simulate(ctx, player, row, col);
      if (sim.suicide) return "error.surround.suicide";
      if (ctx.slice.prev && sim.key === ctx.slice.prev) return "error.surround.ko";
      return null;
    },
    // IA : choix heuristique (prises, sauvetage, mise en atari, pas de suicide d'un groupe,
    // jamais remplir ses propres yeux), avec une part de hasard réglable.
    "ai.choose"(ctx, player, actions, settings) {
      const pass = actions.find((a) => a.type === `${ctx.id}.pass`);
      const places = actions.filter((a) => a.type.endsWith(".place"));
      if (settings.noise && places.length && settings.random.float() < settings.noise) {
        const quiet = places.filter((a) => !ownEye(ctx, player, a.payload.row, a.payload.col));
        if (quiet.length) return settings.random.pick(quiet);
      }
      let best = -Infinity, chosen = [];
      for (const a of places) {
        const value = judge(ctx, player, a.payload.row, a.payload.col) + settings.random.float() * 0.5;
        if (value > best) { best = value; chosen = [a]; }
      }
      const opponentPassed = ctx.slice.passes > 0;
      if (!chosen.length || best < (opponentPassed ? 2 : -2)) return pass ?? chosen[0];
      return chosen[0];
    },
  },
  on: {
    "grid.placed"(ctx, ev) {
      const grid = ctx.api(ctx.options.grid);
      const before = snapshot(grid);
      before[ev.row * grid.size().cols + ev.col] = ".";
      const sim = simulate(ctx, ev.player, ev.row, ev.col, true);
      for (const [r, c] of sim.captured) grid.set(r, c, null);
      ctx.slice.captures[ev.player] += sim.captured.length;
      ctx.slice.prev = before.join("");
      ctx.slice.passes = 0;
      ctx.slice.last = { player: ev.player, row: ev.row, col: ev.col, captured: sim.captured.length };
      countMove(ctx);
    },
  },
  actions: {
    pass: {
      apply(ctx, { player }) {
        const s = ctx.slice;
        s.passes++;
        s.prev = null;
        s.last = { player, pass: true };
        ctx.emit("surround.passed", { player });
        if (s.passes >= 2) finish(ctx);
        else countMove(ctx);
        ctx.endTurn();
      },
      enumerate: () => [{}],
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.finished,
    outcome() {
      const area = ctx.slice.area ?? areaScore(ctx);
      const best = Math.max(...Object.values(area));
      const winners = ctx.players.filter((p) => area[p] === best);
      return { winners: winners.length > 1 ? [] : winners, draw: winners.length > 1 };
    },
  }),
  view: (ctx) => ({ passes: ctx.slice.passes, captures: ctx.slice.captures, last: ctx.slice.last, komi: ctx.options.komi, area: ctx.slice.area, moves: ctx.slice.moves, maxMoves: maxMoves(ctx) }),
  evaluate(ctx, player) {
    const area = areaScore(ctx);
    const other = ctx.players.find((p) => p !== player);
    return area[player] - area[other];
  },
};

const maxMoves = (ctx) => ctx.options.maxMoves || (() => { const { rows, cols } = ctx.api(ctx.options.grid).size(); return rows * cols * 3; })();
function countMove(ctx) {
  ctx.slice.moves++;
  if (ctx.slice.moves >= maxMoves(ctx)) finish(ctx);
}
function finish(ctx) {
  ctx.slice.finished = true;
  ctx.slice.area = areaScore(ctx);
  if (ctx.options.score) {
    const score = ctx.api(ctx.options.score);
    for (const p of ctx.players) score.add(p, Math.floor(ctx.slice.area[p]) - score.get(p));
  }
}

const snapshot = (grid) => grid.cells().map((x) => (x ? x.owner : "."));

// Simule une pose : pierres capturées, suicide, position obtenue.
function simulate(ctx, player, row, col, placed = false) {
  const grid = ctx.api(ctx.options.grid);
  const { rows, cols } = grid.size();
  const board = snapshot(grid);
  board[row * cols + col] = player;
  const captured = [];
  for (const [dr, dc] of STEPS) {
    const r = row + dr, c = col + dc;
    if (r < 0 || c < 0 || r >= rows || c >= cols) continue;
    const owner = board[r * cols + c];
    if (owner === "." || owner === player) continue;
    const { stones, liberties } = group(board, r * cols + c, rows, cols);
    if (!liberties) for (const s of stones) { if (board[s] !== ".") captured.push([Math.floor(s / cols), s % cols]); board[s] = "."; }
  }
  const mine = group(board, row * cols + col, rows, cols);
  return { captured, suicide: !placed && mine.liberties === 0, key: board.join(""), board, libs: mine.liberties, size: mine.stones.length };
}

function group(board, start, rows, cols) {
  const owner = board[start];
  const stones = [start];
  const seen = new Set(stones);
  const libs = new Set();
  for (let k = 0; k < stones.length; k++) {
    const i = stones[k];
    for (const n of around(i, rows, cols)) {
      if (board[n] === ".") libs.add(n);
      else if (board[n] === owner && !seen.has(n)) { seen.add(n); stones.push(n); }
    }
  }
  return { stones, liberties: libs.size };
}
function around(i, rows, cols) {
  const r = Math.floor(i / cols), c = i % cols;
  return STEPS.map(([dr, dc]) => [r + dr, c + dc]).filter(([y, x]) => y >= 0 && x >= 0 && y < rows && x < cols).map(([y, x]) => y * cols + x);
}

// Décompte par zone.
function areaScore(ctx) {
  const grid = ctx.api(ctx.options.grid);
  const { rows, cols } = grid.size();
  const board = snapshot(grid);
  const area = Object.fromEntries(ctx.players.map((p) => [p, 0]));
  board.forEach((o) => { if (o !== ".") area[o]++; });
  const seen = new Set();
  for (let i = 0; i < board.length; i++) {
    if (board[i] !== "." || seen.has(i)) continue;
    const region = [i];
    const borders = new Set();
    seen.add(i);
    for (let k = 0; k < region.length; k++) {
      for (const n of around(region[k], rows, cols)) {
        if (board[n] === ".") { if (!seen.has(n)) { seen.add(n); region.push(n); } } else borders.add(board[n]);
      }
    }
    if (borders.size === 1) area[[...borders][0]] += region.length;
  }
  const second = ctx.players[1];
  if (second) area[second] += ctx.options.komi;
  return area;
}

// Un « œil » : toutes les cases voisines sont à moi.
function ownEye(ctx, player, row, col) {
  const grid = ctx.api(ctx.options.grid);
  const { rows, cols } = grid.size();
  return around(row * cols + col, rows, cols).every((n) => grid.cells()[n]?.owner === player);
}

function judge(ctx, player, row, col) {
  const grid = ctx.api(ctx.options.grid);
  const { rows, cols } = grid.size();
  if (ownEye(ctx, player, row, col)) return -100;
  const before = snapshot(grid);
  const sim = simulate(ctx, player, row, col);
  let v = sim.captured.length * 10;
  if (sim.libs === 1) v -= 8 + sim.size;
  else if (sim.libs === 2) v -= 1;
  const neighbours = around(row * cols + col, rows, cols);
  for (const n of neighbours) {
    if (before[n] === ".") continue;
    const g = group(sim.board, n, rows, cols);
    if (before[n] === player) {
      const old = group(before, n, rows, cols);
      if (old.liberties === 1 && g.liberties > 1) v += 6 + old.stones.length;
    } else if (sim.board[n] !== "." && g.liberties === 1) v += 3;
  }
  // Rester près des pierres déjà posées, et éviter le bord au début.
  if (neighbours.some((n) => before[n] !== ".")) v += 1;
  const edge = Math.min(row, col, rows - 1 - row, cols - 1 - col);
  if (edge === 0) v -= 1.5;
  else if (edge >= 2) v += 0.5;
  // Territoire : zone gagnée par la pose.
  const area = areaAfter(ctx, sim.board, rows, cols, player);
  return v + area * 0.3;
}
function areaAfter(ctx, board, rows, cols, player) {
  let mine = 0, theirs = 0;
  board.forEach((o) => { if (o === player) mine++; else if (o !== ".") theirs++; });
  const seen = new Set();
  for (let i = 0; i < board.length; i++) {
    if (board[i] !== "." || seen.has(i)) continue;
    const region = [i];
    const borders = new Set();
    seen.add(i);
    for (let k = 0; k < region.length; k++) for (const n of around(region[k], rows, cols)) {
      if (board[n] === ".") { if (!seen.has(n)) { seen.add(n); region.push(n); } } else borders.add(board[n]);
    }
    if (borders.size === 1) { if (borders.has(player)) mine += region.length; else theirs += region.length; }
  }
  return mine - theirs;
}
