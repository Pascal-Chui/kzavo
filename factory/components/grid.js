// Grille et cases : plateau rectangulaire, placement, gravité, détection d'alignements.
// Une case vaut null (vide), { owner } (pion d'un joueur) ou { card, faceUp } (carte posée).
//
// Options
// - rows, cols        : dimensions.
// - gravity           : null | "down" (le pion tombe au plus bas de la colonne choisie).
// - allowPlace        : expose l'action « place » (false pour un plateau rempli d'avance).
// - endTurnOnPlace    : termine le tour après une pose.
// - fill              : { from: idDuComposantCartes, faceDown: true } remplit la grille
//                       avec les cartes de la pioche, dans l'ordre.
// - initial           : pions posés au départ [{ row, col, owner }] (Reversi).
// - style             : "marks" (X, O…) ou "stones" (pierres noires et blanches) pour l'affichage.
//
// Une règle peut refuser une pose (prise obligatoire, suicide, ko…) en répondant à la
// politique « grid.allow » (joueur, rangée, colonne) par une clé d'erreur.
const DIRECTIONS = [[0, 1], [1, 0], [1, 1], [1, -1]];

export default {
  type: "grid",
  defaults: { rows: 3, cols: 3, gravity: null, allowPlace: true, endTurnOnPlace: true, fill: null, initial: [], style: "marks" },
  validateOptions(o) {
    const errors = [];
    if (!Number.isInteger(o.rows) || o.rows < 1 || o.rows > 50) errors.push("rows doit être un entier entre 1 et 50");
    if (!Number.isInteger(o.cols) || o.cols < 1 || o.cols > 50) errors.push("cols doit être un entier entre 1 et 50");
    if (![null, "down"].includes(o.gravity)) errors.push("gravity doit valoir null ou down");
    if (!["marks", "stones"].includes(o.style)) errors.push("style doit valoir marks ou stones");
    for (const p of o.initial || []) if (!(p.row >= 0 && p.row < o.rows && p.col >= 0 && p.col < o.cols)) errors.push("initial : case hors de la grille");
    return errors;
  },
  setup(ctx) {
    const { rows, cols, fill } = ctx.options;
    const cells = Array(rows * cols).fill(null);
    if (fill) {
      const cards = ctx.api(fill.from).takeAll();
      if (cards.length > cells.length) throw new Error("Pas assez de cases pour toutes les cartes.");
      cards.forEach((card, i) => (cells[i] = { card, faceUp: !fill.faceDown }));
    }
    for (const p of ctx.options.initial) cells[p.row * cols + p.col] = { owner: p.owner };
    return { rows, cols, cells, last: null };
  },
  actions: {
    place: {
      validate(ctx, { player, payload }) {
        if (!ctx.options.allowPlace) return "error.grid.noPlace";
        const target = locate(ctx, payload);
        if (typeof target === "string") return target; // clé d'erreur
        return ctx.policy("grid.allow", player, target.row, target.col) ?? null;
      },
      apply(ctx, { player, payload }) {
        const { row, col } = locate(ctx, payload);
        ctx.slice.cells[row * ctx.slice.cols + col] = { owner: player };
        ctx.slice.last = { row, col };
        ctx.emit("grid.placed", { player, row, col });
        if (ctx.options.endTurnOnPlace) ctx.endTurn();
      },
      enumerate(ctx) {
        const { rows, cols, cells } = ctx.slice;
        if (ctx.options.gravity === "down") return [...Array(cols).keys()].filter((c) => cells[c] === null).map((col) => ({ col }));
        const list = [];
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (cells[r * cols + c] === null) list.push({ row: r, col: c });
        return list;
      },
    },
  },
  api(ctx) {
    const s = () => ctx.slice;
    const inside = (r, c) => r >= 0 && c >= 0 && r < s().rows && c < s().cols;
    const get = (r, c) => (inside(r, c) ? s().cells[r * s().cols + c] : undefined);
    return {
      size: () => ({ rows: s().rows, cols: s().cols }),
      get,
      set: (r, c, value) => { s().cells[r * s().cols + c] = value; },
      cells: () => s().cells,
      isFull: () => s().cells.every((x) => x !== null),
      isEmpty: () => s().cells.every((x) => x === null),
      countBy: (owner) => s().cells.filter((x) => x?.owner === owner).length,
      // Premier alignement d'au moins `length` pions d'un même joueur.
      findLine(length) {
        const { rows, cols } = s();
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const owner = get(r, c)?.owner;
            if (owner === undefined) continue;
            for (const [dr, dc] of DIRECTIONS) {
              const cells = [[r, c]];
              while (cells.length < length && get(r + dr * cells.length, c + dc * cells.length)?.owner === owner) cells.push([r + dr * cells.length, c + dc * cells.length]);
              if (cells.length === length) return { owner, cells };
            }
          }
        }
        return null;
      },
      // Nombre maximal de pions alignés ouverts par joueur (heuristique pour l'IA).
      lineThreats(owner, length) {
        const { rows, cols } = s();
        let score = 0;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            for (const [dr, dc] of DIRECTIONS) {
              let mine = 0, blocked = false;
              for (let k = 0; k < length; k++) {
                const cell = get(r + dr * k, c + dc * k);
                if (cell === undefined || (cell && cell.owner !== owner)) { blocked = true; break; }
                if (cell) mine++;
              }
              if (!blocked && mine > 1) score += mine * mine;
            }
          }
        }
        return score;
      },
    };
  },
  view(ctx) {
    const { rows, cols, cells, last } = ctx.slice;
    return { rows, cols, last, style: ctx.options.style, gravity: ctx.options.gravity, cells: cells.map((x) => (x && "card" in x && !x.faceUp ? { hidden: true } : x)) };
  },
  // Heuristique d'alignement : utile aux jeux d'alignement, neutre ailleurs.
  evaluate(ctx, player) {
    const length = ctx.options.lineLength;
    if (!length) return 0;
    const api = this.api(ctx);
    const others = ctx.players.filter((p) => p !== player);
    return api.lineThreats(player, length) - others.reduce((sum, p) => sum + api.lineThreats(p, length), 0);
  },
};

function locate(ctx, payload = {}) {
  const { rows, cols, cells } = ctx.slice;
  const col = payload.col;
  if (!Number.isInteger(col) || col < 0 || col >= cols) return "error.grid.colOut";
  if (ctx.options.gravity === "down") {
    for (let r = rows - 1; r >= 0; r--) if (cells[r * cols + col] === null) return { row: r, col };
    return "error.grid.colFull";
  }
  const row = payload.row;
  if (!Number.isInteger(row) || row < 0 || row >= rows) return "error.grid.rowOut";
  if (cells[row * cols + col] !== null) return "error.grid.taken";
  return { row, col };
}
