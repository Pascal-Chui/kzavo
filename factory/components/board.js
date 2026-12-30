// Plateau à pièces : pièces typées avec propriétaire (PC) et déplacements déclaratifs (MV).
// Tout est décrit dans le JSON du jeu ; le code ne connaît aucun jeu en particulier.
// Base des dames, des échecs et du pousse-caisses.
//
// Options
// - rows, cols     : dimensions.
// - layout         : position de départ, une chaîne par rangée ; chaque caractère est lu dans
//                    `legend` ({ "m": { "owner": "p1", "kind": "man" } }), les autres sont vides.
// - floor          : décor fixe (murs, cibles), une chaîne par rangée lue dans `floorLegend`
//                    ({ "#": "wall", "x": "target" }). Une pièce ne va jamais sur un mur.
// - generator      : décor et pièces générés avec la graine ({ "type": "push", … }, voir
//                    generators/boards.js) à la place de layout et floor.
// - forward        : sens « vers l'avant » de chaque joueur (-1 : vers le haut, 1 : vers le bas) ;
//                    les directions des pièces sont écrites pour un sens 1 et retournées sinon.
// - pieces         : { type: { value, royal, promote, moves: [règle de déplacement…] } }
//     règle        : { dirs, range, firstRange, mode, pushes }
//       dirs       : liste de [dr, dc] ou "orthogonal" | "diagonal" | "all" | "knight"
//       range      : nombre de cases (1 par défaut, 0 = sans limite)
//       firstRange : portée si la pièce n'a jamais bougé (pion qui avance de deux cases)
//       mode       : move (case vide) | capture (prise sur la case d'arrivée) | both |
//                    jump (saute par-dessus une pièce adverse et la retire) |
//                    push (pousse une pièce de type `pushes` d'une case)
//     promote      : { to: "type" | ["type", …] } sur la dernière rangée (choix proposé si liste)
//     royal        : pièce qu'il ne faut jamais laisser en prise (avec royalCheck)
// - mustCapture    : si une prise est possible, elle est obligatoire.
// - chain          : après une prise par saut, la même pièce continue tant qu'elle peut sauter.
// - maxCapture     : avec mustCapture et chain, il faut choisir la rafle qui prend le plus de
//                    pièces (dames internationales).
// - lateRemoval    : les pièces prises pendant une rafle restent sur le plateau jusqu'à la fin
//                    de la rafle ; on ne peut pas les sauter deux fois (« coup turc »).
// - royalCheck     : interdit les coups qui laissent une pièce royale en prise (échec).
// - castling       : { king, rook } roque (pièces jamais déplacées, cases libres et non attaquées).
// - enPassant      : types de pièces qui peuvent être pris « en passant » après un double pas.
// - quietLimit     : nombre de coups sans prise ni coup de `resetQuiet` avant la nulle (0 = jamais).
// - drawIfOnly     : nulle s'il ne reste que ces types de pièces (ex. ["king"]).
// - repetition     : nulle quand la même position revient ce nombre de fois (0 = jamais ;
//                    3 aux échecs). Même joueur au trait, mêmes droits de roque.
// - deadMaterial   : { minors: [types], bishop: "type" } nulle quand aucun mat n'est possible :
//                    une seule pièce de `minors` en plus des rois, ou seulement des pièces
//                    `bishop` toutes sur des cases de la même couleur.
// - blocked        : joueur sans coup légal : "lose" (défaut) ou "draw" (sans royalCheck).
// - goal           : { kind, floor } partie gagnée quand toutes ces pièces sont sur ce décor (solo).
// - moveLimit      : coups maximum avant défaite (solo, 0 = sans limite).
// - undo           : action « annuler le dernier coup » (casse-têtes solo).
// - endTurnOnMove  : termine le tour après un coup (sauf prise en chaîne).
import { pushPuzzle, FLOOR_CHARS } from "../generators/boards.js";
import { pickRanked } from "./ai.js";

const GENERATORS = { push: pushPuzzle };
const NAMED = {
  orthogonal: [[1, 0], [-1, 0], [0, 1], [0, -1]],
  diagonal: [[1, 1], [1, -1], [-1, 1], [-1, -1]],
  knight: [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]],
};
NAMED.all = [...NAMED.orthogonal, ...NAMED.diagonal];
const MODES = ["move", "capture", "both", "jump", "push"];
const WIN = 1e6;
const HISTORY = 200;

export default {
  type: "board",
  defaults: { rows: 8, cols: 8, layout: [], legend: {}, floor: null, floorLegend: {}, generator: null, forward: { p1: -1, p2: 1 }, pieces: {}, mustCapture: false, chain: false, royalCheck: false, castling: null, enPassant: [], quietLimit: 0, resetQuiet: [], drawIfOnly: [], repetition: 0, deadMaterial: null, maxCapture: false, lateRemoval: false, blocked: "lose", goal: null, moveLimit: 0, undo: false, endTurnOnMove: true },
  validateOptions(o) {
    const errors = [];
    if (!Number.isInteger(o.rows) || o.rows < 1 || o.rows > 20) errors.push("rows doit être un entier entre 1 et 20");
    if (!Number.isInteger(o.cols) || o.cols < 1 || o.cols > 20) errors.push("cols doit être un entier entre 1 et 20");
    for (const [kind, spec] of Object.entries(o.pieces || {})) {
      for (const rule of spec.moves || []) {
        if (!MODES.includes(rule.mode ?? "both")) errors.push(`pieces.${kind} : mode inconnu ${rule.mode}`);
        if (typeof rule.dirs === "string" && !NAMED[rule.dirs]) errors.push(`pieces.${kind} : dirs inconnu ${rule.dirs}`);
      }
      const to = spec.promote ? [].concat(spec.promote.to) : [];
      for (const t of to) if (!o.pieces[t]) errors.push(`pieces.${kind} : promotion vers un type inconnu ${t}`);
    }
    for (const [ch, piece] of Object.entries(o.legend || {})) if (piece && !o.pieces[piece.kind]) errors.push(`legend.${ch} : type inconnu ${piece.kind}`);
    if (!["lose", "draw"].includes(o.blocked)) errors.push("blocked doit valoir lose ou draw");
    return errors;
  },
  setup(ctx) {
    const o = ctx.options;
    let { layout, floor } = o;
    let { rows, cols } = o;
    if (o.generator) {
      const made = GENERATORS[o.generator.type](ctx.rng, o.generator);
      ({ layout, floor, rows, cols } = made);
    }
    const cells = Array(rows * cols).fill(null);
    const ground = Array(rows * cols).fill(null);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const piece = o.legend[layout[r]?.[c]];
        if (piece) cells[r * cols + c] = { owner: piece.owner, kind: piece.kind };
        const decor = floor ? (o.generator ? FLOOR_CHARS : o.floorLegend)[floor[r]?.[c]] : null;
        if (decor) ground[r * cols + c] = decor;
      }
    }
    const pos = { cells, chain: null, ep: null, quiet: 0, taken: [] };
    // La position de départ compte pour la répétition (le dernier joueur « vient de jouer »).
    const seen = o.repetition ? { [positionKey(o, pos, ctx.players.at(-1))]: 1 } : {};
    return { rows, cols, pos, floor: ground, last: null, moves: 0, history: [], seen, repeated: false };
  },
  actions: {
    move: {
      validate(ctx, { player, payload }) {
        return findMove(ctx, player, payload) ? null : "error.board.illegal";
      },
      apply(ctx, { player, payload }) {
        const s = ctx.slice;
        const move = findMove(ctx, player, payload);
        if (ctx.options.undo) s.history = [...s.history.slice(-HISTORY + 1), { pos: s.pos, last: s.last }];
        const before = s.pos.cells[move.from];
        s.pos = applyMove(rules(ctx), s.pos, move);
        s.last = { from: move.from, to: move.to, captured: move.captured ?? [], player };
        s.moves++;
        if (ctx.options.repetition) noteRepetition(rules(ctx), s, player);
        ctx.emit("board.moved", { player, from: move.from, to: move.to, kind: before.kind, captured: (move.captured ?? []).length, promoted: move.promote ?? null });
        if (s.pos.chain === null && ctx.options.endTurnOnMove) ctx.endTurn();
      },
      enumerate(ctx, player) {
        return legalMoves(rules(ctx), ctx.slice.pos, player).map(payloadOf);
      },
    },
    undo: {
      validate: (ctx) => (ctx.options.undo && ctx.slice.history.length ? null : "error.board.noUndo"),
      apply(ctx) {
        const s = ctx.slice;
        const prev = s.history.pop();
        s.pos = prev.pos;
        s.last = prev.last;
        s.moves++;
      },
      enumerate: (ctx) => (ctx.options.undo && ctx.slice.history.length ? [{}] : []),
    },
  },
  policies: {
    // IA : alpha-bêta sur la représentation interne du plateau (bien plus rapide qu'une
    // copie complète de l'état à chaque coup simulé). Profondeur et part de hasard réglables.
    "ai.choose"(ctx, player, actions, settings) {
      const moves = actions.filter((a) => a.type === `${ctx.id}.move`);
      if (!moves.length) return undefined;
      const r = rules(ctx);
      const legal = legalMoves(r, ctx.slice.pos, player);
      if (settings.noise && settings.random.float() < settings.noise) return settings.random.pick(moves);
      if (r.goal) return moves[0] && pickSolo(r, ctx.slice.pos, player, legal, moves, settings);
      const opponent = ctx.players.find((p) => p !== player) ?? player;
      const depth = Math.max(1, settings.depth ?? 2);
      // Chaque coup est noté sur une fenêtre pleine : les erreurs dosées (`mistakes`) choisissent
      // alors parmi les coups suivants du classement.
      const scored = legal.map((move) => ({ item: move, value: searchAfter(r, ctx.slice.pos, move, player, opponent, depth - 1, -Infinity, Infinity, 0) }));
      const pick = pickRanked(scored, settings.random, settings, WIN);
      return moves.find((a) => samePayload(a.payload, payloadOf(pick)));
    },
  },
  api(ctx) {
    const s = () => ctx.slice;
    const mover = () => ctx.current() ?? ctx.players[0];
    return {
      size: () => ({ rows: s().rows, cols: s().cols }),
      piece: (index) => s().pos.cells[index],
      count: (owner, kind) => s().pos.cells.filter((p) => p && p.owner === owner && (!kind || p.kind === kind)).length,
      hasMoves: (player) => legalMoves(rules(ctx), s().pos, player).length > 0,
      inCheck: (player) => inCheck(rules(ctx), s().pos.cells, player),
      finished: () => outcomeOf(ctx, mover()) !== null,
      outcome: () => outcomeOf(ctx, mover()),
    };
  },
  view(ctx) {
    const s = ctx.slice;
    const player = ctx.current() ?? ctx.players[0];
    const r = rules(ctx);
    return {
      rows: s.rows, cols: s.cols, cells: s.pos.cells, floor: s.floor, last: s.last, moves: s.moves,
      chain: s.pos.chain, check: r.royalCheck ? ctx.players.filter((p) => inCheck(r, s.pos.cells, p)) : [],
      moveLimit: ctx.options.moveLimit, goal: ctx.options.goal ? goalProgress(r, s.pos) : null, forward: ctx.options.forward,
      turnPlayer: player, royal: Object.keys(ctx.options.pieces).filter((k) => ctx.options.pieces[k].royal),
    };
  },
  evaluate(ctx, player) {
    const opponent = ctx.players.find((p) => p !== player) ?? player;
    return staticValue(rules(ctx), ctx.slice.pos, player, opponent) / 10;
  },
};

// ── Règles compilées ─────────────────────────────────────────────────────────
function rules(ctx) {
  const o = ctx.options;
  const s = ctx.slice;
  return { ...o, rows: s.rows, cols: s.cols, floor: s.floor };
}
const dirsOf = (d) => (typeof d === "string" ? NAMED[d] : d);
const payloadOf = (m) => (m.promote ? { from: m.from, to: m.to, promote: m.promote } : { from: m.from, to: m.to });
const samePayload = (a, b) => a.from === b.from && a.to === b.to && (a.promote ?? null) === (b.promote ?? null);
function findMove(ctx, player, payload = {}) {
  if (!Number.isInteger(payload.from) || !Number.isInteger(payload.to)) return null;
  return legalMoves(rules(ctx), ctx.slice.pos, player).find((m) => samePayload(payloadOf(m), payload)) ?? null;
}
const lastRow = (r, owner) => ((r.forward[owner] ?? 1) > 0 ? r.rows - 1 : 0);

// Coups « pseudo-légaux » d'un joueur (sans le contrôle d'échec).
function pseudoMoves(r, pos, player, { attacksOnly = false } = {}) {
  const { rows, cols, floor } = r;
  const cells = pos.cells;
  const list = [];
  const free = (i) => cells[i] === null && floor[i] !== "wall";
  for (let from = 0; from < cells.length; from++) {
    const piece = cells[from];
    if (!piece || piece.owner !== player) continue;
    if (pos.chain !== null && pos.chain !== from) continue;
    const spec = r.pieces[piece.kind];
    const fwd = r.forward[player] ?? 1;
    const fr = Math.floor(from / cols), fc = from % cols;
    for (const rule of spec.moves || []) {
      const mode = rule.mode ?? "both";
      if (pos.chain !== null && mode !== "jump") continue;
      if (attacksOnly && (mode === "move" || mode === "push")) continue;
      const range = (!piece.moved && rule.firstRange) || (rule.range ?? 1);
      const limit = range === 0 ? Math.max(rows, cols) : range;
      for (const [dr0, dc] of dirsOf(rule.dirs)) {
        const dr = dr0 * fwd;
        let enemy = null; // pour un saut : la pièce sautée
        for (let k = 1; k <= limit + (mode === "jump" ? 1 : 0); k++) {
          const rr = fr + dr * k, cc = fc + dc * k;
          if (rr < 0 || cc < 0 || rr >= rows || cc >= cols) break;
          const to = rr * cols + cc;
          if (floor[to] === "wall") break;
          const target = cells[to];
          if (mode === "move") { if (target) break; list.push({ from, to, double: k === 2 && dc === 0 && rule.firstRange ? true : undefined }); continue; }
          if (mode === "push") {
            if (!target) { list.push({ from, to }); break; }
            if (!(rule.pushes || []).includes(target.kind)) break;
            const br = rr + dr, bc = cc + dc, beyond = br * cols + bc;
            if (br >= 0 && bc >= 0 && br < rows && bc < cols && free(beyond)) list.push({ from, to, push: { from: to, to: beyond } });
            break;
          }
          if (mode === "capture" || mode === "both") {
            if (target) { if (target.owner !== player) list.push({ from, to, captured: [to] }); break; }
            if (mode === "both") list.push({ from, to });
            else if (r.enPassant?.length && pos.ep && pos.ep.square === to && k === 1) list.push({ from, to, captured: [pos.ep.victim] });
            else if (attacksOnly) list.push({ from, to, captured: [] }); // case contrôlée (pour l'échec)
            if (mode === "capture") break;
            continue;
          }
          // jump
          if (!enemy) {
            if (!target) { if (k >= limit) break; continue; }
            if (target.owner === player || (pos.taken ?? []).includes(to)) break;
            enemy = to;
            continue;
          }
          if (target) break;
          list.push({ from, to, captured: [enemy], jump: true });
          if (range !== 0) break;
        }
      }
    }
  }
  return list;
}

// Coups légaux, avec prise obligatoire, chaîne de prises, promotion, échec, roque, prise en passant.
export function legalMoves(r, pos, player) {
  const list = candidateMoves(r, pos, player);
  return r.royalCheck ? list.filter((m) => !inCheck(r, applyMove(r, pos, m, { quick: true }).cells, player)) : list;
}

// Tous les coups sauf le contrôle d'échec (utilisé tel quel dans la recherche de l'IA).
function candidateMoves(r, pos, player) {
  let list = pseudoMoves(r, pos, player);
  if (r.mustCapture) {
    const captures = list.filter((m) => m.captured?.length);
    if (captures.length) list = captures;
    // Prise majoritaire : seules les rafles qui prennent le plus de pièces restent permises.
    if (captures.length && r.maxCapture && r.chain) {
      const counts = list.map((m) => captureCount(r, pos, m));
      const best = Math.max(...counts);
      list = list.filter((_, i) => counts[i] === best);
    }
  }
  if (r.castling) list.push(...castles(r, pos, player));
  // Promotion : un coup par type proposé (sauf au milieu d'une chaîne de prises).
  list = list.flatMap((m) => {
    const piece = pos.cells[m.from];
    const promote = r.pieces[piece.kind].promote;
    if (!promote || Math.floor(m.to / r.cols) !== lastRow(r, player)) return [m];
    if (r.chain && m.jump && canContinue(r, pos, m)) return [m];
    return [].concat(promote.to).map((to) => ({ ...m, promote: to }));
  });
  return list;
}

// Nombre de pièces prises par la plus longue rafle qui commence par ce coup.
function captureCount(r, pos, m) {
  if (!m.jump) return m.captured?.length ?? 0;
  const next = applyMove(r, pos, { ...m, promote: undefined }, { quick: true, keepChain: true });
  if (next.chain === null) return 1;
  const owner = pos.cells[m.from].owner;
  const more = pseudoMoves(r, next, owner).filter((x) => x.jump);
  return 1 + (more.length ? Math.max(...more.map((x) => captureCount(r, next, x))) : 0);
}

function canContinue(r, pos, m) {
  const next = applyMove(r, pos, { ...m, promote: undefined }, { quick: true, keepChain: true });
  return next.chain !== null;
}

function castles(r, pos, player) {
  const { king, rook } = r.castling;
  const cells = pos.cells;
  const list = [];
  const kingAt = cells.findIndex((p) => p && p.owner === player && p.kind === king && !p.moved);
  if (kingAt < 0 || inCheck(r, cells, player)) return list;
  const row = Math.floor(kingAt / r.cols);
  for (let c = 0; c < r.cols; c++) {
    const at = row * r.cols + c;
    const p = cells[at];
    if (!p || p.owner !== player || p.kind !== rook || p.moved) continue;
    const dir = Math.sign(at - kingAt);
    let clear = true;
    for (let i = kingAt + dir; i !== at; i += dir) if (cells[i]) clear = false;
    if (!clear || Math.abs(at - kingAt) < 3) continue;
    const pass = kingAt + dir, to = kingAt + 2 * dir;
    if (attackedBy(r, cells, pass, player) || attackedBy(r, cells, to, player)) continue;
    list.push({ from: kingAt, to, castle: { from: at, to: pass } });
  }
  return list;
}

// Applique un coup à une position (copie) : prises, poussée, roque, promotion, chaîne.
export function applyMove(r, pos, m, { quick = false, keepChain = false } = {}) {
  const cells = pos.cells.slice();
  const piece = { ...cells[m.from], moved: true };
  cells[m.from] = null;
  if (m.push) cells[m.push.to] = { ...cells[m.push.from], moved: true };
  const late = r.lateRemoval && m.jump;
  if (!late) for (const c of m.captured ?? []) if (c !== m.to) cells[c] = null;
  if (m.castle) { cells[m.castle.to] = { ...cells[m.castle.from], moved: true }; cells[m.castle.from] = null; }
  if (m.promote) piece.kind = m.promote;
  cells[m.to] = piece;
  const next = { cells, chain: null, ep: null, quiet: m.captured?.length || (r.resetQuiet ?? []).includes(cells[m.to].kind) ? 0 : pos.quiet + 1, taken: late ? [...(pos.taken ?? []), ...m.captured] : [] };
  if (m.double && r.enPassant?.includes(piece.kind)) next.ep = { square: (m.from + m.to) / 2, victim: m.to };
  if (r.chain && m.jump && (!m.promote || keepChain)) {
    const probe = { ...next, chain: m.to };
    if (pseudoMoves(r, probe, piece.owner).some((x) => x.jump)) next.chain = m.to;
  }
  // Fin de la rafle : les pièces prises quittent le plateau ensemble.
  if (next.chain === null && next.taken.length) {
    for (const c of next.taken) cells[c] = null;
    next.taken = [];
  }
  if (quick) return next;
  return next;
}

function attackedBy(r, cells, square, player) {
  // Une case est attaquée si une pièce adverse peut y prendre (case vide comprise).
  const probe = cells.slice();
  if (!probe[square]) probe[square] = { owner: player, kind: "__probe" };
  for (const owner of new Set(cells.filter((p) => p && p.owner !== player).map((p) => p.owner))) {
    if (pseudoMoves(r, { cells: probe, chain: null, ep: null, quiet: 0 }, owner, { attacksOnly: true }).some((m) => m.to === square && m.captured)) return true;
  }
  return false;
}
function inCheck(r, cells, player) {
  const royal = cells.findIndex((p) => p && p.owner === player && r.pieces[p.kind]?.royal);
  return royal >= 0 && attackedBy(r, cells, royal, player);
}

function goalProgress(r, pos) {
  const { kind, floor } = r.goal;
  const pieces = pos.cells.map((p, i) => (p?.kind === kind ? i : -1)).filter((i) => i >= 0);
  return { done: pieces.filter((i) => r.floor[i] === floor).length, total: pieces.length };
}

// Matériel insuffisant : aucun mat possible, quelle que soit la suite.
function deadPosition(r, cells) {
  const { minors = [], bishop = null } = r.deadMaterial;
  const others = [];
  cells.forEach((p, i) => { if (p && !r.pieces[p.kind]?.royal) others.push({ kind: p.kind, i }); });
  if (others.length === 0) return true;
  if (others.length === 1 && minors.includes(others[0].kind)) return true;
  if (!bishop || others.some((o) => o.kind !== bishop)) return false;
  const shade = (i) => (Math.floor(i / r.cols) + (i % r.cols)) % 2;
  return others.every((o) => shade(o.i) === shade(others[0].i));
}

// Répétition : compte chaque position (pièces, prise en passant, roques possibles, joueur
// qui vient de jouer). Un coup irréversible (prise, pion) remet le compte à zéro.
function noteRepetition(r, s, player) {
  if (s.pos.chain !== null) return;
  if (s.pos.quiet === 0) s.seen = {};
  const key = positionKey(r, s.pos, player);
  s.seen[key] = (s.seen[key] ?? 0) + 1;
  if (s.seen[key] >= r.repetition) s.repeated = true;
}

function positionKey(r, pos, player) {
  const castle = r.castling ? [r.castling.king, r.castling.rook] : [];
  // La case de prise en passant ne compte que si l'adversaire peut vraiment prendre en passant.
  const owners = new Set(pos.cells.filter((p) => p && p.owner !== player).map((p) => p.owner));
  const ep = pos.ep && [...owners].some((o) => legalMoves(r, pos, o).some((m) => m.to === pos.ep.square && m.captured?.includes(pos.ep.victim))) ? pos.ep.square : "";
  return player + "|" + ep + "|" + pos.cells.map((p) => (p ? `${p.owner}${p.kind}${castle.includes(p.kind) && !p.moved ? "*" : ""}` : ".")).join(",");
}

// Fin de partie vue du joueur qui doit jouer : null si la partie continue.
function outcomeOf(ctx, player) {
  const r = rules(ctx);
  const s = ctx.slice;
  const others = ctx.players.filter((p) => p !== player);
  if (r.goal) {
    const g = goalProgress(r, s.pos);
    if (g.done === g.total) return { winners: [...ctx.players] };
    if (r.moveLimit && s.moves >= r.moveLimit) return { winners: [] };
    return null;
  }
  if (r.drawIfOnly?.length && s.pos.cells.every((p) => !p || r.drawIfOnly.includes(p.kind))) return { winners: [], draw: true };
  if (r.deadMaterial && deadPosition(r, s.pos.cells)) return { winners: [], draw: true };
  if (r.repetition && s.repeated) return { winners: [], draw: true };
  if (r.quietLimit && s.pos.quiet >= r.quietLimit) return { winners: [], draw: true };
  if (legalMoves(r, s.pos, player).length) return null;
  if (r.royalCheck) return inCheck(r, s.pos.cells, player) ? { winners: others } : { winners: [], draw: true };
  return r.blocked === "draw" ? { winners: [], draw: true } : { winners: others };
}

// ── Évaluation et recherche ──────────────────────────────────────────────────
function staticValue(r, pos, me, them) {
  let v = 0;
  const center = (r.rows - 1) / 2, middle = (r.cols - 1) / 2;
  pos.cells.forEach((p, i) => {
    if (!p) return;
    const spec = r.pieces[p.kind];
    let value = (spec.value ?? 1) * 100;
    const row = Math.floor(i / r.cols), col = i % r.cols;
    if (spec.promote) {
      const goal = lastRow(r, p.owner);
      value += (r.rows - 1 - Math.abs(goal - row)) * 4;
    }
    if (!spec.royal) value += 6 - Math.round(Math.abs(row - center) + Math.abs(col - middle));
    v += p.owner === me ? value : p.owner === them ? -value : 0;
  });
  return v;
}

function terminal(r, pos, player) {
  if (r.drawIfOnly?.length && pos.cells.every((p) => !p || r.drawIfOnly.includes(p.kind))) return 0;
  if (r.deadMaterial && deadPosition(r, pos.cells)) return 0;
  if (r.quietLimit && pos.quiet >= r.quietLimit) return 0;
  return null;
}

function searchAfter(r, pos, move, me, them, depth, alpha, beta, ply) {
  const next = applyMove(r, pos, move);
  // Prise en chaîne : le même joueur rejoue, sans changer de signe.
  if (next.chain !== null) return negamax(r, next, me, them, depth, alpha, beta, ply + 1);
  return -negamax(r, next, them, me, depth, -beta, -alpha, ply + 1);
}

// Avec royalCheck, la recherche utilise les coups pseudo-légaux et la « prise du roi » : un coup
// qui prend une pièce royale gagne aussitôt. Bien plus rapide que de vérifier l'échec à chaque
// coup ; le mat et le pat se lisent quand tous les coups mènent à la perte du roi.
function negamax(r, pos, player, other, depth, alpha, beta, ply) {
  const end = terminal(r, pos, player);
  if (end !== null) return end;
  const moves = r.royalCheck ? candidateMoves(r, pos, player) : legalMoves(r, pos, player);
  if (r.royalCheck && moves.some((m) => m.captured?.some((c) => r.pieces[pos.cells[c]?.kind]?.royal))) return WIN - ply;
  if (!moves.length) {
    if (r.royalCheck) return inCheck(r, pos.cells, player) ? -WIN + ply : 0;
    return r.blocked === "draw" ? 0 : -WIN + ply;
  }
  if (depth <= 0) return staticValue(r, pos, player, other);
  // Les prises d'abord : l'élagage alpha-bêta coupe plus tôt.
  moves.sort((a, b) => (b.captured?.length ?? 0) - (a.captured?.length ?? 0));
  let best = -Infinity;
  for (const m of moves) {
    const value = searchAfter(r, pos, m, player, other, depth - 1, alpha, beta, ply);
    if (value > best) best = value;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
  }
  // Tous les coups perdent le roi : mat si l'on est en échec, pat sinon.
  if (r.royalCheck && best <= -WIN / 2 && !inCheck(r, pos.cells, player)) return 0;
  return best;
}

// Casse-tête solo (pousse-caisses) : recherche en largeur bornée d'une solution ; à défaut,
// le coup qui rapproche le plus les pièces de leurs cibles.
function pickSolo(r, pos, player, legal, actions, settings) {
  const key = (p) => p.cells.map((c) => (c ? c.kind[0] : ".")).join("");
  const seen = new Set([key(pos)]);
  let frontier = legal.map((m) => ({ first: m, pos: applyMove(r, pos, m) }));
  const budget = settings.budget ?? 4000;
  let explored = 0;
  while (frontier.length && explored < budget) {
    const next = [];
    for (const node of frontier) {
      if (++explored > budget) break;
      const g = goalProgress(r, node.pos);
      if (g.done === g.total) return actions.find((a) => samePayload(a.payload, payloadOf(node.first)));
      const k = key(node.pos);
      if (seen.has(k)) continue;
      seen.add(k);
      for (const m of legalMoves(r, node.pos, player)) next.push({ first: node.first, pos: applyMove(r, node.pos, m) });
    }
    frontier = next;
  }
  const score = (m) => goalProgress(r, applyMove(r, pos, m)).done;
  const best = Math.max(...legal.map(score));
  const pick = settings.random.pick(legal.filter((m) => score(m) === best));
  return actions.find((a) => samePayload(a.payload, payloadOf(pick)));
}
