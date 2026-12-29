// Tuiles des puzzles (Taquin, Fusion de tuiles, Blocs, Mahjong) : tuiles en relief (un biseau
// en image SVG posé sur la couleur de la tuile, play/tiles/), symboles du Mahjong en images
// (les dessins des Paires et des échecs), et animations des coups : glissement et fusion des
// tuiles, pose et effacement des blocs, paires retirées. Sans `animate` (DOM simulé des tests)
// ou quand l'utilisateur limite les animations, rien ne bouge et le rendu reste synchrone.
import { el } from "./dom.js";
import { slide } from "../rules/tilt.js";

const asset = (path) => new URL(`../play/${path}.svg`, import.meta.url).href;

// Mahjong : un dessin par sorte de tuile (24 au plus dans les jeux actuels). Au-delà, le
// symbole texte d'origine reste affiché.
const MAHJONG_ART = [
  "cards/sym-star", "cards/sym-moon", "cards/sym-sun", "cards/sym-cloud", "cards/sym-sparkle", "cards/sym-snow",
  "cards/sym-heart", "cards/sym-club", "cards/sym-diamond", "cards/sym-spade", "cards/sym-note", "cards/sym-umbrella",
  "cards/sym-flower", "cards/sym-cross", "cards/sym-shamrock", "cards/sym-horse", "cards/sym-plane", "cards/sym-twinkle",
  "tiles/drop", "chess/king-black", "chess/queen-black", "chess/rook-black", "chess/bishop-black", "chess/pawn-black",
];
// Nom lu par le lecteur d'écran : celui du dessin affiché (tileArt.<nom>), sinon le symbole texte.
export const tileArtName = (symbol, tr) => (symbol < MAHJONG_ART.length ? tr.t(`tileArt.${MAHJONG_ART[symbol].split("/")[1].replace(/^sym-/, "").replace(/-black$/, "")}`) : null);
export const mahjongArt = (symbol) => (symbol < MAHJONG_ART.length ? el("img", { className: "kz-tile-art", src: asset(MAHJONG_ART[symbol]), alt: "", draggable: false }) : null);

// Blocs : une teinte par famille de formes.
export function blockTint(shape) {
  if (!shape) return "";
  if (/^(dot)/.test(shape)) return "0";
  if (/^(bar|col)/.test(shape)) return "1";
  if (/^square/.test(shape)) return "2";
  if (/^corner/.test(shape)) return "3";
  return String(4 + ([...shape].reduce((a, c) => a + c.charCodeAt(0), 0) % 2));
}

const reducedMotion = () => Boolean(globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
const canAnimate = (node) => node && typeof node.animate === "function" && !reducedMotion();
const memory = new Map();
const shift = (dx, dy, gap) => `translate(calc(${dx} * (100% + ${gap}px)), calc(${dy} * (100% + ${gap}px)))`;
const POP = [{ transform: "scale(.3)", opacity: 0 }, { transform: "scale(1.1)", opacity: 1, offset: 0.7 }, { transform: "none" }];
const VANISH = [{ transform: "scale(1)", opacity: 1 }, { transform: "scale(1.2)", opacity: 0.9, offset: 0.4 }, { transform: "scale(.2)", opacity: 0 }];
function ghost(node, make, frames, options) {
  const copy = make();
  copy.classList.add("kz-tile-ghost");
  node.append(copy);
  const done = () => copy.remove();
  copy.animate(frames, { fill: "forwards", ...options }).finished.then(done, done);
}

// Fusion de tuiles : on rejoue le glissement de la grille précédente pour savoir d'où vient
// chaque tuile. Les tuiles glissent, celles qui fusionnent se rejoignent puis la nouvelle
// valeur gonfle un instant ; la tuile qui apparaît après le coup surgit en dernier.
export function animateTilt(key, nodes, data, makeTile) {
  const before = memory.get(key);
  memory.set(key, data.cells.slice());
  if (!before || before.length !== data.cells.length || !data.last || !canAnimate(nodes[0])) return;
  if (before.every((v, i) => v === data.cells[i])) return;
  const n = data.size;
  const { cells: slid } = slide(before, n, data.last.dir);
  const index = (line, k) => (data.last.dir === "left" ? line * n + k : data.last.dir === "right" ? line * n + (n - 1 - k) : data.last.dir === "up" ? k * n + line : (n - 1 - k) * n + line);
  const GAP = 8;
  for (let line = 0; line < n; line++) {
    const from = [];
    for (let k = 0; k < n; k++) if (before[index(line, k)]) from.push(index(line, k));
    let t = 0;
    for (let k = 0; k < from.length; k++) {
      const to = index(line, t);
      const merge = before[from[k]] === before[from[k + 1]];
      const sources = merge ? [from[k], from[k + 1]] : [from[k]];
      const tile = nodes[to].querySelector(".kz-tile2");
      if (tile) {
        const dx = (src) => (src % n) - (to % n), dy = (src) => Math.floor(src / n) - Math.floor(to / n);
        // La tuile d'arrivée part de la source la plus proche ; l'autre source glisse en copie.
        tile.animate([{ transform: shift(dx(sources[0]), dy(sources[0]), GAP) }, { transform: "none" }], { duration: 140, easing: "ease-out", fill: "backwards" });
        if (merge) {
          ghost(nodes[to], () => makeTile(before[sources[1]]), [{ transform: shift(dx(sources[1]), dy(sources[1]), GAP) }, { transform: "none", opacity: 1 }, { transform: "none", opacity: 0 }], { duration: 160, easing: "ease-out" });
          tile.animate([{ transform: "none" }, { transform: "scale(1.15)" }, { transform: "none" }], { duration: 160, delay: 140 });
        }
      }
      if (merge) k++;
      t++;
    }
  }
  // Tuile apparue après le glissement.
  data.cells.forEach((v, i) => {
    if (v && !slid[i]) nodes[i].querySelector(".kz-tile2")?.animate(POP, { duration: 200, delay: 150, easing: "ease-out", fill: "backwards" });
  });
}

// Blocs : la forme posée apparaît ; les lignes complètes gonflent puis s'effacent.
export function animateBlocks(key, nodes, data, makeBlock) {
  const before = memory.get(key);
  memory.set(key, data.cells.slice());
  if (!before || before.length !== data.cells.length || !data.last || !canAnimate(nodes[0])) return;
  if (before.every((v, i) => v === data.cells[i])) return;
  before.forEach((v, i) => {
    if (v && !data.cells[i]) ghost(nodes[i], () => makeBlock(v), VANISH, { duration: 280, delay: 160, easing: "ease-in" });
  });
  // Cases nouvellement remplies (la forme posée), et celles de la forme posée puis effacées.
  data.cells.forEach((v, i) => {
    if (v && !before[i]) nodes[i].animate(POP, { duration: 180, easing: "ease-out" });
  });
}

// Mahjong : la paire retirée gonfle puis disparaît.
export function animatePairs(key, nodes, data, makeTile) {
  const before = memory.get(key);
  const now = data.tiles.map((t) => (t ? `${t.symbol}:${t.height}` : ""));
  memory.set(key, now);
  if (!before || before.length !== now.length || !data.last || !canAnimate(nodes[0])) return;
  if (before.every((v, i) => v === now[i])) return;
  for (const i of [data.last.a, data.last.b]) {
    if (!nodes[i]) continue;
    ghost(nodes[i], () => makeTile(data.last.symbol), VANISH, { duration: 300, easing: "ease-in" });
  }
}
