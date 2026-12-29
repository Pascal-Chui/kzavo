// Pièces noires et blanches en relief, communes aux Dames, au Reversi, au Go, au Cinq en ligne
// et à l'Alignement 4 : de petites images SVG (play/stones/), jamais des dégradés CSS, que les
// modes sombres des navigateurs recolorent. Ce module dessine aussi les animations des coups :
// pose, chute, retournement, prise et déplacement. Sans `animate` (DOM simulé des tests) ou
// quand l'utilisateur limite les animations, rien ne bouge et le rendu reste synchrone.
import { el } from "./dom.js";
import { EASE, EASE_IN, EASE_OUT, MS, VANISH } from "./motion.js";

const src = (name) => new URL(`../play/stones/${name}.svg`, import.meta.url).href;
// Pierres (grilles « stones ») : le premier joueur a les noirs, comme au Go. Sur le cadre
// à gravité (Alignement 4), des jetons rouges (premier joueur) et jaunes.
export const stoneSrc = (owner, look) => (look === "frame" ? src(owner === 0 ? "disc-red" : "disc-yellow") : src(owner === 0 ? "black" : "white"));
// Pions des Dames et pièces d'échecs : le premier joueur a les blancs.
const CHESS = new Set(["pawn", "knight", "bishop", "rook", "queen", "king"]);
// Pousse-caisses : le déménageur et la caisse (play/push/), une seule couleur.
const PUSH = new Set(["keeper", "crate"]);
export const checkerSrc = (owner, kind) => {
  if (PUSH.has(kind)) return new URL(`../play/push/${kind}.svg`, import.meta.url).href;
  const color = owner === 0 ? "white" : "black";
  if (CHESS.has(kind)) return new URL(`../play/chess/${kind}-${color}.svg`, import.meta.url).href;
  return src(`${kind === "crowned" ? "crowned" : "checker"}-${color}`);
};
const DUEL_PIECES = new Set(["checker", "crowned", ...CHESS]);
export const IMAGE_PIECES = new Set([...DUEL_PIECES, ...PUSH]);
export const isPushPiece = (kind) => PUSH.has(kind);

export const stoneImage = (owner, look) => el("img", { className: "kz-stone", src: stoneSrc(owner, look), alt: "", draggable: false });
export const pieceImage = (piece, owner, extra = "") => el("img", { className: `kz-stone${extra}`, src: checkerSrc(owner, piece.kind), alt: "", draggable: false });

// Jeu de pièces de la partie, pour les pastilles du tour et des scores (play.js) :
// "stones" (premier joueur noir), "discs" (rouge et jaune : Alignement 4), "checkers"
// (premier joueur blanc : Dames, échecs) ou null.
export function pieceSet(view) {
  for (const { type, data } of Object.values(view.modules)) {
    if (type === "grid" && data.style === "stones") return data.gravity ? "discs" : "stones";
    if (type === "board" && data.cells.some((p) => p && DUEL_PIECES.has(p.kind))) return "checkers";
  }
  return null;
}

// Aspect du plateau d'une grille à pierres, d'après la règle du jeu.
export function stoneLook(view, data) {
  if (data.gravity) return "frame";
  const types = Object.values(view.modules).map((m) => m.type);
  if (types.includes("rule.surround")) return "goban";
  if (types.includes("rule.flank")) return "felt";
  return "wood";
}

// Goban : les lignes passent par le centre des cases, les pierres se posent sur les
// intersections. Dessin en SVG (image de fond), que les modes sombres ne recolorent pas.
// Avec `edges`, les lignes suivent au contraire le bord des cases (grille de cases en bois).
const STAR_POINTS = { 9: [2, 6, 4], 13: [3, 9, 6], 15: [3, 11, 7], 19: [3, 15, 9] };
export function gobanImage(rows, cols, { edges = false } = {}) {
  const lines = [];
  const o = edges ? 0 : 0.5;
  for (let r = edges ? 1 : 0; r < rows; r++) lines.push(`M${o} ${r + o}H${cols - o}`);
  for (let c = edges ? 1 : 0; c < cols; c++) lines.push(`M${c + o} ${o}V${rows - o}`);
  const star = rows === cols && !edges ? STAR_POINTS[rows] : null;
  const dots = star ? [[star[0], star[0]], [star[0], star[1]], [star[1], star[0]], [star[1], star[1]], [star[2], star[2]]] : [];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cols} ${rows}" preserveAspectRatio="none">`
    + `<path d="${lines.join("")}" fill="none" stroke="${edges ? "#9c763c" : "#3d2a12"}" stroke-width="1.2" vector-effect="non-scaling-stroke"/>`
    + dots.map(([r, c]) => `<circle r=".09" cx="${c + 0.5}" cy="${r + 0.5}" fill="#3d2a12"/>`).join("")
    + "</svg>";
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

const reducedMotion = () => Boolean(globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
const canAnimate = (node) => node && typeof node.animate === "function" && !reducedMotion();
const GAP = 4;
const shift = (dx, dy, gap) => `translate(calc(${dx} * (100% + ${gap}px)), calc(${dy} * (100% + ${gap}px)))`;

// Copie de l'ancienne pièce, posée au-dessus de la case le temps d'une animation.
function ghost(node, srcUrl, frames, options) {
  const copy = el("img", { className: "kz-stone kz-stone-ghost", src: srcUrl, alt: "", draggable: false });
  node.append(copy);
  const done = () => copy.remove();
  copy.animate(frames, { fill: "forwards", ...options }).finished.then(done, done);
}

// Dernier état dessiné de chaque plateau : permet d'animer le passage au suivant, et de ne
// rien rejouer quand le même état est redessiné (changement de langue, redimensionnement).
const memory = new Map();
const owners = (cells, view) => cells.map((c) => (c && !c.hidden && !c.card ? view.players.findIndex((p) => p.id === c.owner) : -1));

// Grille à pierres : pose (ou chute si la grille a de la gravité), retournements, prises.
export function animateStones(key, nodes, data, view) {
  const now = owners(data.cells, view);
  const look = stoneLook(view, data);
  const before = memory.get(key);
  memory.set(key, now);
  if (!before || before.length !== now.length || !data.last || !canAnimate(nodes[0])) return;
  if (before.every((o, i) => o === now[i])) return;
  const at = data.last.row * data.cols + data.last.col;
  if (before[at] !== -1 || now[at] === -1) return; // pas une simple pose : nouvelle partie, retour…
  const placed = nodes[at].querySelector(".kz-stone");
  if (data.gravity) {
    // Le pion tombe du haut de la colonne et rebondit légèrement au fond.
    const fall = data.last.row + 1;
    placed.animate([{ transform: shift(0, -fall, GAP) }, { transform: "none", offset: 0.8 }, { transform: shift(0, -0.05, GAP), offset: 0.9 }, { transform: "none" }], { duration: MS.fall + fall * MS.fallStep, easing: EASE_IN, fill: "backwards" });
  } else {
    placed.animate([{ transform: "scale(.55)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: MS.pose, easing: EASE_OUT, fill: "backwards" });
  }
  const r0 = data.last.row, c0 = data.last.col;
  now.forEach((o, i) => {
    if (i === at || before[i] === o) return;
    const dist = Math.max(Math.abs(Math.floor(i / data.cols) - r0), Math.abs((i % data.cols) - c0));
    const delay = 220 + dist * 90;
    if (before[i] >= 0 && o >= 0) {
      // Retournement : l'ancienne couleur se referme, la nouvelle s'ouvre.
      ghost(nodes[i], stoneSrc(before[i], look), [{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }], { duration: MS.flip, delay, easing: EASE_IN });
      nodes[i].querySelector(".kz-stone:not(.kz-stone-ghost)").animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: MS.flip, delay: delay + MS.flip, easing: EASE_OUT, fill: "backwards" });
    } else if (before[i] >= 0 && o < 0) {
      // Prise : la pierre gonfle puis disparaît.
      ghost(nodes[i], stoneSrc(before[i], look), VANISH, { duration: MS.vanish, delay, easing: EASE_IN });
    }
  });
}

// Plateau à pièces (Dames, échecs) : la pièce glisse de sa case de départ, les pièces prises
// gonflent puis disparaissent au passage ; au roque, la tour glisse aussi. Au pousse-caisses,
// le déménageur avance d'une case et la caisse poussée glisse devant lui, au même rythme.
export function animatePieces(key, nodes, data, view) {
  const now = data.cells.map((p) => (p ? `${p.owner}:${p.kind}` : ""));
  const before = memory.get(key);
  memory.set(key, now);
  const last = data.last;
  if (!before || before.length !== now.length || !last || !canAnimate(nodes.get(0))) return;
  if (before.every((p, i) => p === now[i])) return;
  if (!before[last.from] || now[last.from]) return; // l'état n'est pas celui d'avant ce coup
  const img = nodes.get(last.to).querySelector(".kz-stone");
  if (!img) return;
  const dx = (last.from % data.cols) - (last.to % data.cols), dy = Math.floor(last.from / data.cols) - Math.floor(last.to / data.cols);
  const steps = Math.max(Math.abs(dx), Math.abs(dy));
  const duration = MS.slide + steps * MS.step;
  img.animate([{ transform: shift(dx, dy, 0) }, { transform: "none" }], { duration, easing: EASE, fill: "backwards" });
  // Autre pièce déplacée par le même coup (la tour au roque) : elle glisse aussi.
  const gone = before.map((p, i) => (p && !now[i] && i !== last.from ? i : -1)).filter((i) => i >= 0 && !(last.captured ?? []).includes(i));
  // Caisse poussée : elle quitte la case où arrive le déménageur.
  if (before[last.to] && before[last.to] !== now[last.to]) gone.push(last.to);
  for (const i of now.map((p, k) => (p && !before[k] && k !== last.to ? k : -1)).filter((k) => k >= 0)) {
    const from = gone.find((g) => before[g] === now[i]);
    const piece = from !== undefined && nodes.get(i).querySelector(".kz-stone");
    if (!piece) continue;
    piece.animate([{ transform: shift((from % data.cols) - (i % data.cols), Math.floor(from / data.cols) - Math.floor(i / data.cols), 0) }, { transform: "none" }], { duration, easing: EASE, fill: "backwards" });
  }
  for (const c of last.captured ?? []) {
    const [ownerId, kind] = (before[c] || "").split(":");
    if (!kind || !IMAGE_PIECES.has(kind)) continue;
    const owner = view.players.findIndex((p) => p.id === ownerId);
    // La pièce prise disparaît quand la pièce qui saute passe au-dessus d'elle.
    const along = Math.max(Math.abs((c % data.cols) - (last.from % data.cols)), Math.abs(Math.floor(c / data.cols) - Math.floor(last.from / data.cols)));
    ghost(nodes.get(c), checkerSrc(owner, kind), VANISH, { duration: MS.vanish, delay: Math.round(duration * (along / Math.max(1, steps))), easing: EASE_IN });
  }
}
