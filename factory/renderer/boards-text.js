// Textes et symboles des plateaux de la vague 3, partagés par le renderer texte et le
// renderer DOM. Aucun texte en dur : symboles graphiques seulement, le reste vient du
// traducteur. Les symboles sont des marqueurs provisoires, faciles à remplacer par des images.
const MARKS = ["X", "O", "△", "□", "◇", "☆"];
export const STONES = ["●", "○"];
export const PIECE_GLYPHS = { pawn: "♟", knight: "♞", bishop: "♝", rook: "♜", queen: "♛", king: "♚", checker: "●", crowned: "◉", keeper: "☻", crate: "▣" };
export const GEM_GLYPHS = ["◆", "●", "▲", "■", "★", "♥", "✚"];
export const TILE_GLYPHS = ["☀", "☁", "☂", "☃", "★", "☘", "♠", "♣", "♥", "♦", "♪", "♫", "✚", "✈", "✿", "❄", "☯", "⚑", "✦", "☾", "⌂", "✂", "✎", "⚙", "✧", "♤", "♞", "♜", "☄", "⚘", "✉", "✱", "☎", "✪", "❀", "☼"];

const nameOf = (view, id, tr) => {
  const index = view.players.findIndex((p) => p.id === id);
  if (index >= 0) return view.players[index].name || tr.t("player.default", { n: index + 1 });
  return tr.t(`team.${id}`);
};
const ownerIndex = (view, id) => view.players.findIndex((p) => p.id === id);
// Couleur d'un camp (noirs/blancs) pour les jeux à deux couleurs.
const side = (tr, view, id) => tr.t(`side.${ownerIndex(view, id)}`);

export function pieceName(tr, view, piece) {
  const kind = tr.t(`piece.${piece.kind}`);
  return ownerIndex(view, piece.owner) >= 0 ? tr.t("piece.of", { piece: kind, player: nameOf(view, piece.owner, tr) }) : kind;
}

export function boardLine(data, view, tr) {
  const parts = [];
  if (data.goal) parts.push(tr.t("board.goal", { done: tr.number(data.goal.done), total: tr.number(data.goal.total) }), tr.t("board.moves", { moves: tr.number(data.moves) }));
  if (data.goal && data.moveLimit) parts.push(tr.t("board.limit", { max: tr.number(data.moveLimit) }));
  for (const p of data.check) parts.push(tr.t("board.check", { player: nameOf(view, p, tr) }));
  if (data.chain !== null) parts.push(tr.t("board.chain"));
  if (!data.goal && data.last?.captured?.length) parts.push(tr.t("board.captured", { player: nameOf(view, data.last.player, tr), count: data.last.captured.length }));
  return parts.join(" · ");
}

export function flankLine(data, view, tr) {
  const counts = Object.entries(data.counts).map(([p, n]) => tr.t("flank.count", { side: side(tr, view, p), player: nameOf(view, p, tr), count: n })).join(" · ");
  return [counts, data.passed && tr.t("flank.passed", { player: nameOf(view, data.passed, tr) })].filter(Boolean).join(" · ");
}

export function surroundLine(data, view, tr) {
  const parts = Object.entries(data.captures).map(([p, n]) => tr.t("surround.captures", { side: side(tr, view, p), player: nameOf(view, p, tr), count: n }));
  parts.push(tr.t("surround.komi", { komi: tr.number(data.komi) }));
  if (data.last?.pass) parts.push(tr.t("surround.passed", { player: nameOf(view, data.last.player, tr) }));
  if (data.area) parts.push(tr.t("surround.area", { scores: Object.entries(data.area).map(([p, v]) => tr.t("score.entry", { name: nameOf(view, p, tr), points: tr.number(v) })).join(" · ") }));
  return parts.join(" · ");
}

export function heapsLine(data, view, tr) {
  const rule = tr.t(data.misere ? "heaps.misere" : "heaps.normal");
  const limit = data.maxTake ? tr.t("heaps.max", { count: data.maxTake }) : "";
  const last = data.last ? tr.t("heaps.last", { player: nameOf(view, data.last.player, tr), count: data.last.count, n: data.last.heap + 1 }) : "";
  return [rule, limit, last].filter(Boolean).join(" · ");
}

export function sowingStores(data, view, tr, index) {
  const p = data.sides[index];
  return tr.t("sowing.store", { player: nameOf(view, p, tr), count: data.stores[p] });
}

export function fleetLine(data, view, tr) {
  if (data.phase === "place") return tr.t("fleet.placeHelp");
  const left = Object.entries(data.left).map(([p, n]) => tr.t("fleet.left", { player: nameOf(view, p, tr), count: n })).join(" · ");
  const last = data.last ? tr.t(`fleet.result.${data.last.result}`, { player: nameOf(view, data.last.player, tr) }) : "";
  return [last, left].filter(Boolean).join(" · ");
}

export function dotsLine(data, view, tr) {
  const counts = {};
  data.boxes.forEach((o) => { if (o) counts[o] = (counts[o] || 0) + 1; });
  const parts = view.players.map((p) => tr.t("dots.count", { player: nameOf(view, p.id, tr), count: counts[p.id] || 0 }));
  if (data.last?.closed) parts.push(tr.t("dots.again", { player: nameOf(view, data.last.player, tr) }));
  return parts.join(" · ");
}

export const tiltLine = (data, view, tr) => [tr.t("tilt.target", { target: tr.number(data.target) }), tr.t("tilt.best", { best: tr.number(data.best) }), tr.t("board.moves", { moves: tr.number(data.moves) })].join(" · ");
export const matchLine = (data, view, tr) => [data.target ? tr.t("match.target", { points: tr.number(data.points), target: tr.number(data.target) }) : tr.t("match.points", { points: tr.number(data.points) }), tr.t("match.left", { count: data.left }), data.last?.combo > 1 && tr.t("match.combo", { combo: tr.number(data.last.combo) })].filter(Boolean).join(" · ");
export const blocksLine = (data, view, tr) => [tr.t("match.points", { points: tr.number(data.points) }), tr.t("blocks.lines", { count: data.lines }), data.target ? tr.t("blocks.target", { target: tr.number(data.target) }) : ""].filter(Boolean).join(" · ");
export const tilesLine = (data, view, tr) => [tr.t("tiles.left", { count: data.left }), tr.t("tiles.shuffles", { count: data.shuffles })].join(" · ");

// ── Renderer texte ───────────────────────────────────────────────────────────
const rowsOf = (cells, cols, fn) => Array.from({ length: cells.length / cols }, (_, r) => cells.slice(r * cols, (r + 1) * cols).map(fn).join(" "));

export const textRenderers = {
  board(data, view, viewer, tr) {
    const glyph = (p, i) => (p ? `${PIECE_GLYPHS[p.kind] ?? "?"}${ownerIndex(view, p.owner) === 1 ? "'" : ""}` : data.floor[i] === "wall" ? "#" : data.floor[i] === "target" ? "x" : "·");
    const lines = Array.from({ length: data.rows }, (_, r) => data.cells.slice(r * data.cols, (r + 1) * data.cols).map((p, c) => glyph(p, r * data.cols + c).padEnd(2)).join(""));
    return [...lines, boardLine(data, view, tr)].filter(Boolean).join("\n");
  },
  "rule.flank": (data, view, viewer, tr) => flankLine(data, view, tr),
  "rule.surround": (data, view, viewer, tr) => surroundLine(data, view, tr),
  "rule.heaps": (data, view, viewer, tr) => [...data.heaps.map((n, i) => `${i + 1} ${"|".repeat(n) || "-"}`), heapsLine(data, view, tr)].join("\n"),
  "rule.sowing": (data, view, viewer, tr) => [
    sowingStores(data, view, tr, 1),
    Array.from({ length: data.pits }, (_, k) => String(data.board[2 * data.pits - 1 - k]).padStart(3)).join(""),
    Array.from({ length: data.pits }, (_, k) => String(data.board[k]).padStart(3)).join(""),
    sowingStores(data, view, tr, 0),
  ].join("\n"),
  "rule.fleet"(data, view, viewer, tr) {
    const ships = new Set(data.own.ships.flat());
    const target = data.phase === "place" ? [] : [tr.t("fleet.targetTitle"), ...rowsOf(Array.from({ length: data.size ** 2 }, (_, i) => i), data.size, (i) => (data.target.shots[i] === "hit" ? "X" : data.target.shots[i] === "miss" ? "o" : "·"))];
    const own = [tr.t("fleet.ownTitle"), ...rowsOf(Array.from({ length: data.size ** 2 }, (_, i) => i), data.size, (i) => (data.own.hits[i] === "hit" ? "X" : ships.has(i) ? "#" : data.own.hits[i] ? "o" : "·"))];
    return [...target, ...own, fleetLine(data, view, tr)].join("\n");
  },
  "rule.dots"(data, view, viewer, tr) {
    const { rows, cols, edges } = data;
    const H = (rows + 1) * cols;
    const lines = [];
    for (let r = 0; r <= rows; r++) {
      lines.push(Array.from({ length: cols }, (_, c) => `+${edges[r * cols + c] ? "--" : "  "}`).join("") + "+");
      if (r < rows) lines.push(Array.from({ length: cols + 1 }, (_, c) => `${edges[H + r * (cols + 1) + c] ? "|" : " "}${c < cols ? (data.boxes[r * cols + c] ? String(ownerIndex(view, data.boxes[r * cols + c]) + 1).padEnd(2) : "  ") : ""}`).join(""));
    }
    return [...lines, dotsLine(data, view, tr)].join("\n");
  },
  "rule.tilt": (data, view, viewer, tr) => [tiltLine(data, view, tr), ...rowsOf(data.cells, data.size, (v) => String(v || ".").padStart(4))].join("\n"),
  "rule.match": (data, view, viewer, tr) => [matchLine(data, view, tr), ...rowsOf(data.cells, data.cols, (k) => GEM_GLYPHS[k])].join("\n"),
  "rule.blocks": (data, view, viewer, tr) => [blocksLine(data, view, tr), ...rowsOf(data.cells, data.size, (v) => (v ? "■" : "·")), data.tray.map((s, i) => `${i + 1}:${s ? s.id : "-"}`).join(" ")].join("\n"),
  "rule.tile-pairs": (data, view, viewer, tr) => [tilesLine(data, view, tr), ...rowsOf(data.tiles, data.cols, (t) => (t ? `${TILE_GLYPHS[t.symbol % TILE_GLYPHS.length]}${t.height}${t.free ? "" : "'"}` : " . "))].join("\n"),
};

// Description d'un coup des nouveaux plateaux (null si le verbe n'est pas d'ici).
export function describeBoardAction(view, action, tr) {
  const [module, verb] = action.type.split(".");
  const type = view.modules[module]?.type;
  const data = view.modules[module]?.data;
  const p = action.payload;
  const cell = (i, cols) => tr.t("ui.cell", { row: Math.floor(i / cols) + 1, col: (i % cols) + 1 });
  if (type === "board" && verb === "move") {
    const piece = data.cells[p.from];
    const text = tr.t("board.move", { piece: tr.t(`piece.${piece.kind}`), from: cell(p.from, data.cols), to: cell(p.to, data.cols) });
    return p.promote ? `${text} · ${tr.t("board.promote", { piece: tr.t(`piece.${p.promote}`) })}` : text;
  }
  if (type === "board" && verb === "undo") return tr.t("board.undo");
  if (type === "rule.surround" && verb === "pass") return tr.t("action.pass");
  if (type === "rule.heaps") return tr.t("heaps.take", { count: p.count, n: p.heap + 1 });
  if (type === "rule.sowing") return tr.t("sowing.sow", { n: (p.pit % data.pits) + 1 });
  if (type === "rule.fleet") return verb === "fire" ? tr.t("fleet.fire", { cell: cell(p.index, data.size) }) : tr.t(`fleet.${verb}`);
  if (type === "rule.dots") return tr.t("dots.trace");
  if (type === "rule.tilt") return tr.t(`dir.${p.dir}`);
  if (type === "rule.match") return tr.t("match.swap", { a: cell(p.a, data.cols), b: cell(p.b, data.cols) });
  if (type === "rule.blocks") return tr.t("blocks.place", { n: p.slot + 1, cell: cell(p.row * data.size + p.col, data.size) });
  if (type === "rule.tile-pairs") return verb === "shuffle" ? tr.t("tiles.shuffle") : tr.t("tiles.pair", { a: cell(p.a, data.cols), b: cell(p.b, data.cols) });
  return null;
}

export { MARKS };
