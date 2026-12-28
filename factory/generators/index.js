// Générateurs de grilles et d'énigmes (composant GEN de la matrice).
//
// Un générateur est une fonction pure : (rng, paramètres) → énigme. Le hasard vient du
// générateur à graine de la partie (rng), donc une même graine redonne la même énigme
// (sauvegarde, rejeu, tests). Aucun texte n'est produit : un énoncé est une clé de
// traduction avec ses paramètres ({ key, params }), les réponses sont des nombres ou des
// identifiants. La difficulté se règle par les paramètres (niveaux du JSON du jeu).
//
// Familles : questions générées (calcul, suites), nombres secrets, codes secrets,
// champs de mines, taquins, grilles de mots, mélanges de lettres.

const range = (n) => [...Array(n).keys()];

// Propositions : la bonne réponse et des leurres proches, mélangés. Renvoie { labels, answer }.
export function numberChoices(rng, answer, { count = 4, spread = null } = {}) {
  const width = spread ?? Math.max(3, Math.ceil(Math.abs(answer) * 0.2));
  const set = new Set([answer]);
  for (let guard = 0; set.size < count && guard < 200; guard++) {
    const delta = rng.int(1, width) * (rng.float() < 0.5 ? -1 : 1);
    const value = answer + delta;
    if (value >= 0 || answer < 0) set.add(value);
  }
  for (let d = 1; set.size < count; d++) set.add(answer + d);
  const labels = rng.shuffle([...set]);
  return { labels, answer: labels.indexOf(answer) };
}

// ── Questions générées (utilisées par le composant questions, option `generator`) ──

// Calcul mental. ops : liste parmi "+", "-", "×", "÷" ; max : plus grand opérande.
export function arith(rng, { ops = ["+", "-"], max = 20, tableMax = 10, choices = 4 } = {}) {
  const op = rng.pick(ops);
  let a, b, result;
  if (op === "+") { a = rng.int(1, max); b = rng.int(1, max); result = a + b; }
  else if (op === "-") { a = rng.int(2, max); b = rng.int(1, a); result = a - b; }
  else if (op === "×") { a = rng.int(2, tableMax); b = rng.int(2, tableMax); result = a * b; }
  else { b = rng.int(2, tableMax); result = rng.int(2, tableMax); a = b * result; }
  return { prompt: { key: "gen.arith", params: { a, op, b } }, ...numberChoices(rng, result, { count: choices, spread: Math.max(3, Math.ceil(result * 0.15)) }) };
}

// Suites logiques : trouver le terme suivant. kinds : familles de suites autorisées.
const SEQUENCES = {
  add: (rng) => { const start = rng.int(1, 20), step = rng.int(2, 9); return (i) => start + i * step; },
  sub: (rng) => { const step = rng.int(2, 9), start = step * 6 + rng.int(1, 30); return (i) => start - i * step; },
  mul: (rng) => { const start = rng.int(1, 5), ratio = rng.int(2, 3); return (i) => start * ratio ** i; },
  squares: (rng) => { const offset = rng.int(1, 6); return (i) => (i + offset) ** 2; },
  growing: (rng) => { const start = rng.int(1, 10), step = rng.int(1, 3); return (i) => start + step * (i * (i + 1)) / 2; },
  alternate: (rng) => { const a = rng.int(3, 9), b = rng.int(1, a - 1), start = rng.int(5, 20); return (i) => start + Math.ceil(i / 2) * a - Math.floor(i / 2) * b; },
  fibonacci: (rng) => { const s = [rng.int(1, 5), rng.int(1, 6)]; for (let i = 2; i < 8; i++) s.push(s[i - 1] + s[i - 2]); return (i) => s[i]; },
};
export const sequenceKinds = Object.keys(SEQUENCES);

export function sequence(rng, { kinds = sequenceKinds, terms = 5, choices = 4 } = {}) {
  const f = SEQUENCES[rng.pick(kinds)](rng);
  const shown = range(terms).map(f);
  const next = f(terms);
  return { prompt: { key: "gen.sequence", params: { terms: shown.join(", ") } }, ...numberChoices(rng, next, { count: choices, spread: Math.max(2, Math.ceil(Math.abs(next - shown.at(-1)) * 0.6)) }) };
}

export const questionGenerators = { arith, sequence };

// ── Énigmes de jeux ──

export const secretNumber = (rng, { min = 1, max = 100 } = {}) => rng.int(min, max);

// Code secret : `length` couleurs parmi `colors`, avec ou sans répétition.
export function secretCode(rng, { length = 4, colors, repeats = true }) {
  if (repeats) return range(length).map(() => rng.pick(colors));
  return rng.shuffle(colors).slice(0, length);
}

// Champ de mines : `mines` mines placées hors de la case `safe` et de ses voisines
// (le premier coup ne perd jamais). Renvoie la liste des indices minés.
export function minefield(rng, { rows, cols, mines, safe = null }) {
  const protectedCells = new Set();
  if (safe) for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    const r = safe.row + dr, c = safe.col + dc;
    if (r >= 0 && r < rows && c >= 0 && c < cols) protectedCells.add(r * cols + c);
  }
  const free = range(rows * cols).filter((i) => !protectedCells.has(i));
  return rng.shuffle(free).slice(0, Math.min(mines, free.length)).sort((a, b) => a - b);
}

// Taquin toujours soluble : on part de la position résolue et on fait `moves` glissements
// au hasard (sans revenir aussitôt en arrière). Renvoie { tiles, path } : path est la
// suite des cases vides visitées, qui permet de donner un indice.
export function slidingPuzzle(rng, { size = 3, moves = 60 }) {
  const tiles = [...range(size * size - 1).map((i) => i + 1), 0];
  let blank = tiles.length - 1, previous = -1;
  const path = [];
  for (let i = 0; i < moves; i++) {
    const options = neighbours(blank, size).filter((n) => n !== previous);
    const next = rng.pick(options);
    [tiles[blank], tiles[next]] = [tiles[next], tiles[blank]];
    path.push(blank);
    previous = blank;
    blank = next;
  }
  if (tiles.every((t, i) => t === (i === tiles.length - 1 ? 0 : i + 1))) return slidingPuzzle(rng, { size, moves: moves + 1 });
  return { tiles, path };
}

export function neighbours(index, cols, rows = cols) {
  const r = Math.floor(index / cols), c = index % cols;
  return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([y, x]) => y >= 0 && y < rows && x >= 0 && x < cols).map(([y, x]) => y * cols + x);
}

// Mélange de lettres différent de l'original (quand c'est possible).
export function scramble(rng, letters) {
  if (new Set(letters).size < 2) return [...letters];
  for (let i = 0; i < 20; i++) {
    const order = rng.shuffle(range(letters.length));
    if (order.some((o, k) => letters[o] !== letters[k])) return order.map((o) => letters[o]);
  }
  return [...letters].reverse();
}

// Grille de mots mêlés. words : mots déjà normalisés (tableaux de lettres). directions :
// "h" (→), "v" (↓), "d" (↘), "r" (lecture à l'envers, ←, ↑, ↖, ↗…). Les cases libres
// reçoivent des lettres de `alphabet`. Renvoie { letters, placed: [{ word, cells }] }.
const DIRS = { h: [[0, 1]], v: [[1, 0]], d: [[1, 1], [-1, 1]], r: [[0, -1], [-1, 0], [-1, -1], [1, -1]] };

export function wordSearch(rng, { words, rows, cols, directions = ["h", "v"], alphabet }) {
  const grid = Array(rows * cols).fill(null);
  const steps = directions.flatMap((d) => DIRS[d] || []);
  const placed = [];
  for (const word of words) {
    let done = false;
    for (let attempt = 0; attempt < 150 && !done; attempt++) {
      const [dr, dc] = rng.pick(steps);
      const r0 = rng.int(0, rows - 1), c0 = rng.int(0, cols - 1);
      const cells = word.map((_, k) => [r0 + dr * k, c0 + dc * k]);
      if (!cells.every(([r, c]) => r >= 0 && r < rows && c >= 0 && c < cols)) continue;
      if (!cells.every(([r, c], k) => grid[r * cols + c] === null || grid[r * cols + c] === word[k])) continue;
      cells.forEach(([r, c], k) => { grid[r * cols + c] = word[k]; });
      placed.push({ word, cells: cells.map(([r, c]) => r * cols + c) });
      done = true;
    }
  }
  const letters = grid.map((l) => l ?? rng.pick(alphabet));
  return { letters, placed };
}
