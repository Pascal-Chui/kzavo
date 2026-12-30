// Générateurs de grilles logiques (vague 4) : fonctions pures (rng, paramètres) → énigme.
// Même graine = même énigme. Chaque générateur garantit une énigme soluble, et le plus
// souvent une solution unique (vérifiée par un solveur) :
// - sudoku     : grille pleine aléatoire, puis on retire des chiffres tant que la solution reste unique ;
// - cages      : carré latin découpé en cages avec une opération (calcudoku), solution unique recherchée ;
// - nonogram   : image aléatoire gardée seulement si elle se résout ligne par ligne, ou image
//                fixe (`picture`, niveaux à étapes : dessins originaux de games/nonogramme.json) ;
// - flow       : grille couverte de chemins ; on ne garde que leurs extrémités ;
// - deduction  : solution tirée au hasard, indices ajoutés jusqu'à l'unicité puis élagués.
// Le résultat commun des grilles à remplir : { rows, cols, max, solution, givens, clues }
// (valeurs 1..max, 0 = vide ; `givens` = cases déjà remplies).
import { neighbours } from "./index.js";

const range = (n) => [...Array(n).keys()];
const bits = (mask) => { const out = []; for (let v = 1; mask >> v; v++) if (mask & (1 << v)) out.push(v); return out; };

// ── Sudoku ───────────────────────────────────────────────────────────────────
// Recherche par contraintes (masques de bits, case la plus contrainte d'abord). Compte les
// solutions jusqu'à `limit` ; avec `rng`, l'ordre des candidats est aléatoire.
export function sudokuSearch(values, [br, bc], { limit = 2, rng = null } = {}) {
  const n = br * bc, all = ((1 << (n + 1)) - 1) & ~1;
  const grid = [...values];
  const row = Array(n).fill(0), col = Array(n).fill(0), box = Array(n).fill(0);
  const boxOf = (i) => Math.floor(Math.floor(i / n) / br) * br + Math.floor((i % n) / bc);
  for (let i = 0; i < n * n; i++) if (grid[i]) {
    const m = 1 << grid[i], r = Math.floor(i / n), c = i % n, b = boxOf(i);
    if ((row[r] | col[c] | box[b]) & m) return { count: 0, solution: null };
    row[r] |= m; col[c] |= m; box[b] |= m;
  }
  let count = 0, solution = null;
  const step = () => {
    let best = -1, bestMask = 0, bestCount = 99;
    for (let i = 0; i < n * n; i++) if (!grid[i]) {
      const mask = all & ~(row[Math.floor(i / n)] | col[i % n] | box[boxOf(i)]);
      const k = bits(mask).length;
      if (k < bestCount) { best = i; bestMask = mask; bestCount = k; if (k <= 1) break; }
    }
    if (best < 0) { count++; if (!solution) solution = [...grid]; return; }
    const r = Math.floor(best / n), c = best % n, b = boxOf(best);
    const candidates = rng ? rng.shuffle(bits(bestMask)) : bits(bestMask);
    for (const v of candidates) {
      const m = 1 << v;
      grid[best] = v; row[r] |= m; col[c] |= m; box[b] |= m;
      step();
      grid[best] = 0; row[r] &= ~m; col[c] &= ~m; box[b] &= ~m;
      if (count >= limit) return;
    }
  };
  step();
  return { count, solution };
}

export function sudoku(rng, { box = [3, 3], givens = 30 } = {}) {
  const [br, bc] = box, n = br * bc;
  const solution = sudokuSearch(Array(n * n).fill(0), box, { limit: 1, rng }).solution;
  const puzzle = [...solution];
  let filled = n * n;
  for (const i of rng.shuffle(range(n * n))) {
    if (filled <= givens) break;
    const saved = puzzle[i];
    puzzle[i] = 0;
    if (sudokuSearch(puzzle, box, { limit: 2 }).count === 1) filled--;
    else puzzle[i] = saved;
  }
  return { rows: n, cols: n, max: n, solution, givens: puzzle, clues: { box } };
}

// Lignes, colonnes et blocs sans doublon (blocs facultatifs : carré latin).
function latinOk(values, n, box = null) {
  const groups = [];
  for (let r = 0; r < n; r++) groups.push(range(n).map((c) => r * n + c));
  for (let c = 0; c < n; c++) groups.push(range(n).map((r) => r * n + c));
  if (box) {
    const [br, bc] = box;
    for (let b = 0; b < n; b++) {
      const r0 = Math.floor(b / (n / bc)) * br, c0 = (b % (n / bc)) * bc;
      groups.push(range(n).map((k) => (r0 + Math.floor(k / bc)) * n + c0 + (k % bc)));
    }
  }
  return groups.every((g) => new Set(g.map((i) => values[i])).size === n && g.every((i) => values[i] >= 1 && values[i] <= n));
}
export const sudokuOk = (values, { box }) => latinOk(values, box[0] * box[1], box);

// ── Calcudoku (cages) ────────────────────────────────────────────────────────
// Opérations : "+", "-", "×", "÷", "=" (cage d'une case : chiffre donné).
export function cageValue(op, list) {
  if (op === "=") return list[0];
  if (op === "+") return list.reduce((a, b) => a + b, 0);
  if (op === "×") return list.reduce((a, b) => a * b, 1);
  const [a, b] = [Math.max(...list), Math.min(...list)];
  if (op === "-") return a - b;
  return a % b === 0 ? a / b : null;
}

function latinSquare(rng, n) {
  const rows = rng.shuffle(range(n)), cols = rng.shuffle(range(n)), symbols = rng.shuffle(range(n).map((v) => v + 1));
  return range(n * n).map((i) => symbols[(rows[Math.floor(i / n)] + cols[i % n]) % n]);
}

export function cagesSearch(n, cages, limit = 2) {
  const cageOf = Array(n * n);
  cages.forEach((cage, k) => cage.cells.forEach((i) => (cageOf[i] = k)));
  const grid = Array(n * n).fill(0), row = Array(n).fill(0), col = Array(n).fill(0);
  let count = 0, solution = null;
  const cageOk = (k) => {
    const cage = cages[k];
    const vals = cage.cells.map((i) => grid[i]).filter(Boolean);
    if (cage.op === "+" && vals.reduce((a, b) => a + b, 0) > cage.target) return false;
    if (cage.op === "×" && cage.target % vals.reduce((a, b) => a * b, 1) !== 0) return false;
    return vals.length < cage.cells.length || cageValue(cage.op, vals) === cage.target;
  };
  const step = (i) => {
    if (i === n * n) { count++; if (!solution) solution = [...grid]; return; }
    const r = Math.floor(i / n), c = i % n;
    for (let v = 1; v <= n && count < limit; v++) {
      const m = 1 << v;
      if ((row[r] | col[c]) & m) continue;
      grid[i] = v; row[r] |= m; col[c] |= m;
      if (cageOk(cageOf[i])) step(i + 1);
      grid[i] = 0; row[r] &= ~m; col[c] &= ~m;
    }
  };
  step(0);
  return { count, solution };
}

function cut(rng, n, maxCage) {
  const owner = Array(n * n).fill(-1);
  const cages = [];
  for (const start of rng.shuffle(range(n * n))) {
    if (owner[start] >= 0) continue;
    const size = rng.pick([1, 2, 2, 2, 3, 3, 3, 4, 4].filter((s) => s <= maxCage));
    const cells = [start];
    owner[start] = cages.length;
    while (cells.length < size) {
      const frontier = cells.flatMap((i) => neighbours(i, n)).filter((j) => owner[j] < 0);
      if (!frontier.length) break;
      const j = rng.pick(frontier);
      owner[j] = cages.length;
      cells.push(j);
    }
    cages.push({ cells: cells.sort((a, b) => a - b) });
  }
  return cages;
}

export function cages(rng, { size = 4, maxCage = 3, ops = ["+", "-", "×", "÷"], tries = 40 } = {}) {
  let best = null;
  for (let attempt = 0; attempt < tries; attempt++) {
    const solution = latinSquare(rng, size);
    const list = cut(rng, size, maxCage).map(({ cells }) => {
      const vals = cells.map((i) => solution[i]);
      let op;
      if (cells.length === 1) op = "=";
      else if (cells.length === 2) {
        const choices = ops.filter((o) => o !== "÷" || cageValue("÷", vals) !== null);
        op = rng.pick(choices.length ? choices : ["+"]);
      } else op = rng.pick(ops.filter((o) => o === "+" || (o === "×" && cageValue("×", vals) <= 500)).concat("+"));
      return { cells, op, target: cageValue(op, vals) };
    });
    const found = { rows: size, cols: size, max: size, solution, givens: Array(size * size).fill(0), clues: { cages: list } };
    if (cagesSearch(size, list).count === 1) return found;
    best = found;
  }
  return best;
}

export const cagesOk = (values, { cages: list }) => {
  const n = Math.round(Math.sqrt(values.length));
  return latinOk(values, n) && list.every((c) => cageValue(c.op, c.cells.map((i) => values[i])) === c.target);
};

// ── Nonogramme ───────────────────────────────────────────────────────────────
// Valeurs des cases : 1 = noircie ; 0 ou 2 (croix posée par le joueur) = blanche.
export const runs = (line) => {
  const out = [];
  let k = 0;
  for (const v of line) { if (v === 1) k++; else if (k) { out.push(k); k = 0; } }
  if (k) out.push(k);
  return out;
};
const lines = (values, rows, cols) => ({
  rows: range(rows).map((r) => values.slice(r * cols, (r + 1) * cols)),
  cols: range(cols).map((c) => range(rows).map((r) => values[r * cols + c])),
});

// Résolution ligne par ligne : chaque ligne connaît ses cases sûres en croisant toutes les
// positions possibles de ses blocs. Rend la grille si elle se résout entièrement ainsi.
export function lineSolve(rowClues, colClues) {
  const rows = rowClues.length, cols = colClues.length;
  const known = Array(rows * cols).fill(-1);
  const solveLine = (clue, cells) => {
    const len = cells.length;
    const can = cells.map(() => [false, false]);
    let any = false;
    const place = (k, pos, line) => {
      if (k === clue.length) {
        for (let i = pos; i < len; i++) { if (cells[i] === 1) return; line[i] = 0; }
        any = true;
        line.forEach((v, i) => (can[i][v] = true));
        return;
      }
      for (let start = pos; start + clue[k] <= len; start++) {
        // Une case noire laissée avant le bloc ne serait couverte par aucun bloc.
        if (start > pos && cells[start - 1] === 1) break;
        let ok = true;
        for (let i = start; i < start + clue[k]; i++) if (cells[i] === 0) ok = false;
        if (start + clue[k] < len && cells[start + clue[k]] === 1) ok = false;
        if (!ok) continue;
        const next = [...line];
        for (let i = pos; i < start; i++) next[i] = 0;
        for (let i = start; i < start + clue[k]; i++) next[i] = 1;
        if (start + clue[k] < len) next[start + clue[k]] = 0;
        place(k + 1, start + clue[k] + 1, next);
      }
    };
    place(0, 0, Array(len).fill(0));
    return any ? can.map(([zero, one]) => (zero && one ? -1 : one ? 1 : 0)) : null;
  };
  for (let changed = true; changed;) {
    changed = false;
    for (let r = 0; r < rows; r++) {
      const idx = range(cols).map((c) => r * cols + c);
      const out = solveLine(rowClues[r], idx.map((i) => known[i]));
      if (!out) return null;
      idx.forEach((i, k) => { if (known[i] !== out[k]) { known[i] = out[k]; changed = true; } });
    }
    for (let c = 0; c < cols; c++) {
      const idx = range(rows).map((r) => r * cols + c);
      const out = solveLine(colClues[c], idx.map((i) => known[i]));
      if (!out) return null;
      idx.forEach((i, k) => { if (known[i] !== out[k]) { known[i] = out[k]; changed = true; } });
    }
  }
  return known.includes(-1) ? null : known;
}

export function nonogram(rng, { rows = 8, cols = 8, density = 0.55, tries = 80, picture = null } = {}) {
  // Image fixe (niveaux à étapes) : une chaîne par rangée, « # » = case noire.
  if (picture) {
    rows = picture.length;
    cols = picture[0].length;
    const solution = picture.flatMap((row) => [...row].map((ch) => (ch === "#" ? 1 : 0)));
    const l = lines(solution, rows, cols);
    return { rows, cols, max: 2, solution, givens: Array(rows * cols).fill(0), clues: { rowClues: l.rows.map(runs), colClues: l.cols.map(runs) } };
  }
  let last = null;
  for (let attempt = 0; attempt < tries; attempt++) {
    const solution = range(rows * cols).map(() => (rng.float() < density ? 1 : 0));
    const l = lines(solution, rows, cols);
    const clues = { rowClues: l.rows.map(runs), colClues: l.cols.map(runs) };
    last = { rows, cols, max: 2, solution, givens: Array(rows * cols).fill(0), clues };
    if (lineSolve(clues.rowClues, clues.colClues)) return last;
  }
  return last;
}

export const nonogramOk = (values, { rowClues, colClues }) => {
  const l = lines(values, rowClues.length, colClues.length);
  const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
  return l.rows.every((line, r) => same(runs(line), rowClues[r])) && l.cols.every((line, c) => same(runs(line), colClues[c]));
};

// ── Relier les couleurs ──────────────────────────────────────────────────────
// La grille est couverte de chemins d'au moins `minLen` cases ; on ne garde que leurs
// extrémités. Toute façon de relier chaque paire en remplissant la grille est acceptée.
export function flow(rng, { size = 6, minLen = 3, maxLen = 8, minPaths = 4, tries = 200 } = {}) {
  const n = size;
  const emptyAround = (owner, i) => neighbours(i, n).filter((j) => owner[j] < 0);
  for (let attempt = 0; attempt < tries; attempt++) {
    const owner = Array(n * n).fill(-1);
    const paths = [];
    let ok = true;
    while (owner.includes(-1)) {
      const empty = range(n * n).filter((i) => owner[i] < 0);
      const fewest = Math.min(...empty.map((i) => emptyAround(owner, i).length));
      const start = rng.pick(empty.filter((i) => emptyAround(owner, i).length === fewest));
      const path = [start];
      owner[start] = paths.length;
      const target = rng.int(minLen, maxLen);
      while (path.length < target) {
        const next = emptyAround(owner, path.at(-1));
        if (!next.length) break;
        const scored = next.map((j) => [emptyAround(owner, j).length + rng.float() * 1.5, j]).sort((a, b) => a[0] - b[0]);
        const j = scored[0][1];
        owner[j] = paths.length;
        path.push(j);
      }
      if (path.length >= minLen) { paths.push(path); continue; }
      // Chemin trop court : on le colle au bout d'un chemin voisin, sinon on recommence.
      const touch = (cell) => paths.findIndex((p) => neighbours(cell, n).includes(p[0]) || neighbours(cell, n).includes(p.at(-1)));
      let k = touch(path[0]), seq = [...path];
      if (k < 0) { k = touch(path.at(-1)); seq = [...path].reverse(); }
      if (k < 0) { ok = false; break; }
      const p = paths[k];
      if (neighbours(seq[0], n).includes(p.at(-1))) p.push(...seq);
      else p.unshift(...seq.reverse());
      for (const c of path) owner[c] = k;
    }
    if (!ok || paths.length < minPaths) continue;
    const order = rng.shuffle(range(paths.length));
    const sorted = order.map((k) => paths[k]);
    return { size: n, ends: sorted.map((p) => [p[0], p.at(-1)]), solution: sorted };
  }
  throw new Error("flow : aucune grille trouvée (réglages trop serrés)"); // message développeur
}

// Nombre de solutions d'une grille « relier les couleurs » (jusqu'à `limit`), par recherche en
// profondeur : on prolonge la couleur qui a le moins de choix, en coupant dès qu'une case vide
// n'a plus deux voisins utilisables ou qu'une zone vide ne peut plus être remplie. Sert à
// choisir des niveaux à solution unique (scripts/stages-flow.mjs) et à les vérifier (tests).
// Renvoie { count, complete, nodes } ; complete = false si la limite de nœuds a été atteinte.
export function flowSolutions(size, ends, { limit = 2, nodes = 200000 } = {}) {
  const N = size * size;
  const owner = new Int8Array(N).fill(-1);
  const K = ends.length;
  const head = ends.map((e) => e[0]), tail = ends.map((e) => e[1]);
  const done = Array(K).fill(false);
  ends.forEach((e, k) => { owner[e[0]] = k; owner[e[1]] = k; });
  const nb = [];
  for (let i = 0; i < N; i++) { const r = (i / size) | 0, c = i % size; const l = []; if (r) l.push(i - size); if (r < size - 1) l.push(i + size); if (c) l.push(i - 1); if (c < size - 1) l.push(i + 1); nb.push(l); }
  let count = 0, visited = 0;
  const isOpenEnd = (j) => { const k = owner[j]; return k >= 0 && !done[k] && (head[k] === j || tail[k] === j); };
  function ok() {
    // cases vides : au moins 2 connexions possibles
    for (let i = 0; i < N; i++) if (owner[i] < 0) {
      let n = 0; for (const j of nb[i]) if (owner[j] < 0 || isOpenEnd(j)) n++;
      if (n < 2) return false;
    }
    // régions vides : chaque couleur ouverte a tête et queue dans une même région (ou adjacentes) ; chaque région touchée par une couleur ouverte des deux côtés
    const reg = new Int32Array(N).fill(-1); let R = 0;
    for (let i = 0; i < N; i++) if (owner[i] < 0 && reg[i] < 0) { const st = [i]; reg[i] = R; while (st.length) { const x = st.pop(); for (const j of nb[x]) if (owner[j] < 0 && reg[j] < 0) { reg[j] = R; st.push(j); } } R++; }
    const served = new Uint8Array(R);
    for (let k = 0; k < K; k++) if (!done[k]) {
      if (nb[head[k]].includes(tail[k])) { // peut finir directement
        const a = new Set(nb[head[k]].filter((j) => owner[j] < 0).map((j) => reg[j]));
        for (const j of nb[tail[k]]) if (owner[j] < 0 && a.has(reg[j])) served[reg[j]] = 1;
        continue;
      }
      const a = new Set(nb[head[k]].filter((j) => owner[j] < 0).map((j) => reg[j]));
      let shared = false;
      for (const j of nb[tail[k]]) if (owner[j] < 0 && a.has(reg[j])) { shared = true; served[reg[j]] = 1; }
      if (!shared) return false;
    }
    for (let r = 0; r < R; r++) if (!served[r]) return false;
    return true;
  }
  function step() {
    if (count >= limit || visited > nodes) return;
    visited++;
    // couleur ouverte avec le moins d'options
    let best = -1, bestOpts = null;
    for (let k = 0; k < K; k++) if (!done[k]) {
      const opts = [];
      for (const j of nb[head[k]]) if (owner[j] < 0 || j === tail[k]) opts.push(j);
      if (!opts.length) return;
      if (!bestOpts || opts.length < bestOpts.length) { best = k; bestOpts = opts; if (opts.length === 1) break; }
    }
    if (best < 0) { if (!owner.includes(-1)) count++; return; }
    const k = best, h = head[k];
    for (const j of bestOpts) {
      if (j === tail[k]) {
        done[k] = true;
        if (ok()) step();
        done[k] = false;
      } else {
        owner[j] = k; head[k] = j;
        if (ok()) step();
        owner[j] = -1; head[k] = h;
      }
      if (count >= limit || visited > nodes) return;
    }
  }
  if (ok()) step();
  return { count, complete: visited <= nodes, nodes: visited };
}

// ── Énigmes de déduction ─────────────────────────────────────────────────────
// Contenu (par langue) : { names: [..], categories: [{ id, label, items: [{ label, pos, neg }] }] }.
// Solution : pour chaque catégorie, l'élément de chaque personne. Indices :
// is { p, c, i } · not { p, c, i } · same { c, i, d, j } · diff { c, i, d, j }.
const permutations = (n) => {
  if (n === 1) return [[0]];
  return permutations(n - 1).flatMap((p) => range(n).map((k) => [...p.slice(0, k), n - 1, ...p.slice(k)]));
};
const holds = (clue, sol) => {
  const who = (c, i) => sol[c].indexOf(i);
  if (clue.t === "is") return sol[clue.c][clue.p] === clue.i;
  if (clue.t === "not") return sol[clue.c][clue.p] !== clue.i;
  if (clue.t === "same") return who(clue.c, clue.i) === who(clue.d, clue.j);
  return who(clue.c, clue.i) !== who(clue.d, clue.j);
};
function countSolutions(perms, k, clues, limit = 2) {
  let count = 0;
  const sol = [];
  const step = (c) => {
    if (count >= limit) return;
    if (c === k) { if (clues.every((cl) => holds(cl, sol))) count++; return; }
    for (const p of perms) {
      sol[c] = p;
      if (clues.every((cl) => (cl.t === "is" || cl.t === "not" ? cl.c > c : Math.max(cl.c, cl.d) > c) || holds(cl, sol))) step(c + 1);
    }
  };
  step(0);
  return count;
}

export function deduction(rng, { people = 3, categories = 2, direct = true, content } = {}) {
  if (!content?.names?.length || !content?.categories?.length) throw new Error("deduction : contenu manquant"); // message développeur
  const names = rng.shuffle(range(content.names.length)).slice(0, people);
  const cats = rng.shuffle(range(content.categories.length)).slice(0, categories).map((c) => ({
    source: c,
    items: rng.shuffle(range(content.categories[c].items.length)).slice(0, people),
  }));
  const perms = permutations(people);
  const sol = cats.map(() => rng.pick(perms));
  const all = [];
  for (let c = 0; c < categories; c++) for (let p = 0; p < people; p++) for (let i = 0; i < people; i++) {
    if (direct || sol[c][p] !== i) all.push({ t: sol[c][p] === i ? "is" : "not", p, c, i });
  }
  for (let c = 0; c < categories; c++) for (let d = c + 1; d < categories; d++) for (let i = 0; i < people; i++) for (let j = 0; j < people; j++) {
    all.push({ t: sol[c].indexOf(i) === sol[d].indexOf(j) ? "same" : "diff", c, i, d, j });
  }
  const clues = [];
  for (const clue of rng.shuffle(all)) {
    if (countSolutions(perms, categories, clues) === 1) break;
    clues.push(clue);
  }
  // Élagage : un indice qui ne sert pas à l'unicité est retiré.
  for (let k = clues.length - 1; k >= 0; k--) {
    const without = clues.filter((_, x) => x !== k);
    if (countSolutions(perms, categories, without) === 1) clues.splice(k, 1);
  }
  // Grille : une ligne par personne, une colonne par catégorie ; valeur = élément + 1.
  const solution = range(people).flatMap((p) => cats.map((_, c) => sol[c][p] + 1));
  return { rows: people, cols: categories, max: people, solution, givens: Array(people * categories).fill(0), clues: { names, cats, list: clues } };
}
// Nombre de solutions d'une énigme de déduction (au plus 2) : pour les tests et l'atelier.
export const deductionSolutions = (people, categories, clues) => countSolutions(permutations(people), categories, clues);
