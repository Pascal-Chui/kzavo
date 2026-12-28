// Générateurs de plateaux (composant GEN) : fonctions pures (rng, paramètres) → plateau.
// Même graine = même plateau. Chaque générateur garantit une partie jouable :
// - pushPuzzle  : pousse-caisses toujours soluble (construit à l'envers depuis la solution) ;
// - fleet       : flotte placée sans chevauchement ni contact ;
// - gemGrid     : grille de gemmes sans alignement au départ et avec au moins un coup ;
// - tileStacks  : piles de tuiles qu'on peut toujours vider (paires retirées à l'envers).
import { neighbours } from "./index.js";

const range = (n) => [...Array(n).keys()];

// ── Pousse-caisses ───────────────────────────────────────────────────────────
// On pose les caisses sur leurs cibles (position résolue), puis on « tire » des caisses :
// chaque tirage est l'inverse exact d'une poussée. Le niveau obtenu se résout donc en
// rejouant les tirages à l'envers. Sortie : rangées de pièces (@ gardien, $ caisse) et de
// décor (# mur, x cible, . sol).
export const FLOOR_CHARS = { "#": "wall", x: "target" };

// Parmi `candidates` niveaux, on garde celui qui demande le plus de poussées (solveur exact),
// avec au moins `minPushes` poussées si possible.
export function pushPuzzle(rng, { rows = 7, cols = 7, crates = 2, pulls = 30, walls = 3, candidates = 8, minPushes = 0 } = {}) {
  let best = null;
  for (let attempt = 0; attempt < 60 && (!best || best.pushes < minPushes || attempt < candidates); attempt++) {
    const level = tryPush(rng, { rows, cols, crates, pulls, walls });
    if (!level) continue;
    const pushes = solvePush(level);
    if (pushes !== null && (!best || pushes > best.pushes)) best = { ...level, pushes };
  }
  if (!best) throw new Error("pushPuzzle : aucun niveau trouvé (réglages trop serrés)"); // message développeur
  return best;
}

// Solveur exact : nombre minimal de poussées (recherche en largeur sur les positions des
// caisses et la zone accessible au gardien). null si aucune solution dans la limite d'états.
export function solvePush({ rows, cols, layout, floor }, limit = 60000) {
  const wall = [], target = [];
  let keeper = -1;
  const box = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c;
    wall[i] = floor[r][c] === "#";
    target[i] = floor[r][c] === "x";
    if (layout[r][c] === "@") keeper = i;
    if (layout[r][c] === "$") box.push(i);
  }
  const keyOf = (boxes, reach) => `${Math.min(...reach)}|${boxes.join(",")}`;
  const start = box.sort((a, b) => a - b);
  let reach = reachable(keeper, wall, new Set(start), cols, rows);
  const seen = new Set([keyOf(start, reach)]);
  let frontier = [{ boxes: start, reach }];
  for (let pushes = 0; frontier.length; pushes++) {
    const next = [];
    for (const { boxes, reach: area } of frontier) {
      if (boxes.every((b) => target[b])) return pushes;
      const set = new Set(boxes);
      for (const b of boxes) {
        for (const d of [1, -1, cols, -cols]) {
          const from = b - d, to = b + d;
          if (!area.has(from) || wall[to] || set.has(to) || !sameLine(from, b, to, cols)) continue;
          const moved = boxes.map((x) => (x === b ? to : x)).sort((x, y) => x - y);
          const zone = reachable(b, wall, new Set(moved), cols, rows);
          const key = keyOf(moved, zone);
          if (seen.has(key)) continue;
          seen.add(key);
          if (seen.size > limit) return null;
          next.push({ boxes: moved, reach: zone });
        }
      }
    }
    frontier = next;
  }
  return null;
}

function tryPush(rng, { rows, cols, crates, pulls, walls }) {
  const wall = Array(rows * cols).fill(false);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (r === 0 || c === 0 || r === rows - 1 || c === cols - 1) wall[r * cols + c] = true;
  const inner = range(rows * cols).filter((i) => !wall[i]);
  for (const i of rng.shuffle(inner).slice(0, walls)) wall[i] = true;
  const floor = range(rows * cols).filter((i) => !wall[i]);
  if (!connected(floor, wall, cols, rows)) return null;
  const spots = rng.shuffle(floor);
  const targets = spots.slice(0, crates);
  const box = new Set(targets);
  let keeper = spots[crates];
  let moved = 0;
  for (let n = 0; n < pulls * 4 && moved < pulls; n++) {
    const reach = reachable(keeper, wall, box, cols, rows);
    // Tirages possibles : gardien à côté d'une caisse, case libre derrière lui.
    const options = [];
    for (const b of box) {
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const p = b + dr * cols + dc, back = p + dr * cols + dc;
        if (!sameLine(b, p, back, cols) || !reach.has(p) || wall[back] || box.has(back)) continue;
        options.push({ b, p, back });
      }
    }
    if (!options.length) break;
    const { b, p, back } = rng.pick(options);
    box.delete(b);
    box.add(p);
    keeper = back;
    moved++;
  }
  if ([...box].every((b) => targets.includes(b))) return null;
  const layout = range(rows).map((r) => range(cols).map((c) => { const i = r * cols + c; return i === keeper ? "@" : box.has(i) ? "$" : "."; }).join(""));
  const decor = range(rows).map((r) => range(cols).map((c) => { const i = r * cols + c; return wall[i] ? "#" : targets.includes(i) ? "x" : "."; }).join(""));
  return { rows, cols, layout, floor: decor };
}

const sameLine = (a, b, c, cols) => {
  const ra = Math.floor(a / cols), rb = Math.floor(b / cols), rc = Math.floor(c / cols);
  return (ra === rb && rb === rc) || (a % cols === b % cols && b % cols === c % cols);
};
function reachable(start, wall, box, cols, rows) {
  const seen = new Set([start]);
  const queue = [start];
  while (queue.length) {
    for (const n of neighbours(queue.shift(), cols, rows)) {
      if (seen.has(n) || wall[n] || box.has(n)) continue;
      seen.add(n);
      queue.push(n);
    }
  }
  return seen;
}
const connected = (floor, wall, cols, rows) => reachable(floor[0], wall, new Set(), cols, rows).size === floor.length;

// ── Flotte (bataille navale) ─────────────────────────────────────────────────
// Navires de longueurs `ships`, horizontaux ou verticaux, sans se toucher (même en diagonale).
// Renvoie une liste de navires { cells: [indices] }.
export function fleet(rng, { size = 8, ships = [4, 3, 3, 2, 2] } = {}) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const taken = new Set();
    const placed = [];
    let ok = true;
    for (const length of ships) {
      let done = false;
      for (let tries = 0; tries < 200 && !done; tries++) {
        const horizontal = rng.float() < 0.5;
        const r0 = rng.int(0, size - (horizontal ? 1 : length)), c0 = rng.int(0, size - (horizontal ? length : 1));
        const cells = range(length).map((k) => (horizontal ? r0 * size + c0 + k : (r0 + k) * size + c0));
        const halo = cells.flatMap((i) => around(i, size));
        if (halo.some((i) => taken.has(i))) continue;
        cells.forEach((i) => taken.add(i));
        placed.push({ cells });
        done = true;
      }
      if (!done) { ok = false; break; }
    }
    if (ok) return placed;
  }
  throw new Error("fleet : flotte impossible à placer"); // message développeur
}
function around(i, size) {
  const r = Math.floor(i / size), c = i % size;
  const list = [];
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    const y = r + dr, x = c + dc;
    if (y >= 0 && x >= 0 && y < size && x < size) list.push(y * size + x);
  }
  return list;
}

// ── Gemmes (alignements de trois) ────────────────────────────────────────────
// Grille sans alignement de trois au départ, avec au moins un échange qui en crée un.
export function gemGrid(rng, { rows = 8, cols = 8, kinds = 6 } = {}) {
  for (let attempt = 0; attempt < 100; attempt++) {
    const cells = Array(rows * cols).fill(0);
    for (let i = 0; i < cells.length; i++) {
      const r = Math.floor(i / cols), c = i % cols;
      const banned = new Set();
      if (c >= 2 && cells[i - 1] === cells[i - 2]) banned.add(cells[i - 1]);
      if (r >= 2 && cells[i - cols] === cells[i - 2 * cols]) banned.add(cells[i - cols]);
      cells[i] = rng.pick(range(kinds).filter((k) => !banned.has(k)));
    }
    if (findSwaps(cells, rows, cols).length) return cells;
  }
  throw new Error("gemGrid : grille impossible"); // message développeur
}

// Groupes alignés (3 ou plus, en ligne ou en colonne) : ensemble d'indices.
export function findMatches(cells, rows, cols) {
  const hit = new Set();
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const v = cells[r * cols + c];
    if (v === null) continue;
    if (c <= cols - 3 && cells[r * cols + c + 1] === v && cells[r * cols + c + 2] === v) {
      for (let k = c; k < cols && cells[r * cols + k] === v; k++) hit.add(r * cols + k);
    }
    if (r <= rows - 3 && cells[(r + 1) * cols + c] === v && cells[(r + 2) * cols + c] === v) {
      for (let k = r; k < rows && cells[k * cols + c] === v; k++) hit.add(k * cols + c);
    }
  }
  return hit;
}
// Échanges de deux cases voisines qui créent un alignement.
export function findSwaps(cells, rows, cols) {
  const list = [];
  for (let i = 0; i < cells.length; i++) {
    for (const j of [i + 1, i + cols]) {
      if (j >= cells.length || (j === i + 1 && j % cols === 0)) continue;
      const copy = cells.slice();
      [copy[i], copy[j]] = [copy[j], copy[i]];
      if (findMatches(copy, rows, cols).size) list.push([i, j]);
    }
  }
  return list;
}

// ── Piles de tuiles (solitaire de paires) ────────────────────────────────────
// Plateau de `rows` × `cols` piles de hauteur variable. Une tuile est libre si elle est en haut
// de sa pile et si la pile voisine de gauche ou de droite ne monte pas jusqu'à son niveau.
// Construction : on simule un retrait complet sur la forme vide, deux tuiles libres à la
// fois, et l'on donne le même symbole aux deux tuiles de chaque paire retirée. Rejouer ce
// retrait vide le plateau : la partie a toujours une solution.
export function tileStacks(rng, { rows = 6, cols = 8, heights = null, symbols = 18 } = {}) {
  const shape = (heights ?? defaultHeights(rows, cols)).flat();
  // Nombre pair de tuiles : on retire au besoin une tuile de la première pile haute.
  if (shape.reduce((a, b) => a + b, 0) % 2) shape[shape.findIndex((h) => h > 1)]--;
  for (let attempt = 0; attempt < 200; attempt++) {
    const stacks = shape.map((h) => Array(h).fill(-1));
    const height = shape.slice();
    let pair = 0, ok = true;
    while (height.some((h) => h > 0)) {
      const free = range(height.length).filter((i) => height[i] > 0 && sideFreeH(height, i, height[i] - 1, cols));
      if (free.length < 2) { ok = false; break; }
      const a = rng.pick(free);
      const b = rng.pick(free.filter((i) => i !== a));
      const symbol = pair++ % symbols;
      for (const i of [a, b]) stacks[i][--height[i]] = symbol;
    }
    if (ok) return stacks;
  }
  throw new Error("tileStacks : disposition impossible"); // message développeur
}
function defaultHeights(rows, cols) {
  // Pyramide douce : plus haut au centre.
  return range(rows).map((r) => range(cols).map((c) => 1 + Math.min(2, Math.min(r, rows - 1 - r, c, cols - 1 - c))));
}
function sideFreeH(height, i, level, cols) {
  const c = i % cols;
  const left = c > 0 && height[i - 1] > level;
  const right = c < cols - 1 && height[i + 1] > level;
  return !left || !right;
}
// La tuile du haut de la pile i est-elle libre ?
export const tileFree = (stacks, i, cols) => stacks[i].length > 0 && sideFreeH(stacks.map((s) => s.length), i, stacks[i].length - 1, cols);
