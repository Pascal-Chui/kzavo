// Fabrique les niveaux à étapes du Pousse-caisses (games/pousse-caisses.json, « stages »).
//
// Niveaux originaux, construits par ce script (aucun niveau publié n'est repris) :
// 1. une pièce au hasard : union de rectangles creusés dans la roche, avec quelques piliers ;
// 2. des cibles posées au hasard sur le sol ;
// 3. recherche en largeur À L'ENVERS depuis la position résolue (caisses sur les cibles) :
//    chaque pas « tire » une caisse, l'inverse exact d'une poussée. La position la plus
//    éloignée demande donc le plus de poussées possible pour cette pièce et ces cibles ;
// 4. on garde, pour chaque palier, les niveaux les plus longs et les plus « fouillés » par le
//    solveur exact (generators/boards.js, solvePush), du plus facile au plus dur.
//
//   node scripts/stages-push.mjs            (écrit les niveaux dans games/pousse-caisses.json)
//   node scripts/stages-push.mjs --dry      (affiche seulement)
// Le résultat est figé dans le JSON : relancer le script avec une autre graine change les niveaux.
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { rngApi } from "../engine/rng.js";
import { solvePush } from "../generators/boards.js";

const file = join(dirname(fileURLToPath(import.meta.url)), "..", "games", "pousse-caisses.json");
const range = (n) => [...Array(n).keys()];

// Paliers : nombre de niveaux, taille de la pièce, caisses, poussées minimales visées.
const TIERS = [
  { tier: "facile", count: 8, rows: [5, 7], cols: [5, 7], crates: [1, 2], pushes: [3, 14] },
  { tier: "normal", count: 8, rows: [6, 8], cols: [6, 8], crates: [2, 3], pushes: [10, 30] },
  { tier: "difficile", count: 8, rows: [7, 9], cols: [7, 9], crates: [3, 3], pushes: [18, 60] },
  { tier: "expert", count: 6, rows: [8, 9], cols: [8, 9], crates: [3, 4], pushes: [25, 90] },
];

function room(rng, rows, cols) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const floor = Array(rows * cols).fill(false);
    const rects = rng.int(3, 5);
    for (let k = 0; k < rects; k++) {
      const h = rng.int(1, Math.min(3, rows - 2)), w = rng.int(2, Math.min(4, cols - 2));
      const r0 = rng.int(1, rows - 1 - h), c0 = rng.int(1, cols - 1 - w);
      for (let r = r0; r < r0 + h; r++) for (let c = c0; c < c0 + w; c++) floor[r * cols + c] = true;
    }
    // Quelques piliers isolés à l'intérieur.
    const cells = range(rows * cols).filter((i) => floor[i]);
    for (const i of rng.shuffle(cells).slice(0, rng.int(0, 3))) floor[i] = false;
    const open = range(rows * cols).filter((i) => floor[i]);
    if (open.length < 9 || zone(open[0], floor, new Set(), rows, cols).size !== open.length) continue;
    return floor;
  }
  return null;
}

const near = (i, rows, cols) => {
  const r = Math.floor(i / cols), c = i % cols;
  return [[-1, 0, -cols], [1, 0, cols], [0, -1, -1], [0, 1, 1]].filter(([dr, dc]) => r + dr >= 0 && r + dr < rows && c + dc >= 0 && c + dc < cols).map((x) => x[2]);
};
function zone(start, floor, boxes, rows, cols) {
  const seen = new Set([start]);
  const queue = [start];
  while (queue.length) {
    const i = queue.shift();
    for (const d of near(i, rows, cols)) {
      const j = i + d;
      if (!seen.has(j) && floor[j] && !boxes.has(j)) { seen.add(j); queue.push(j); }
    }
  }
  return seen;
}

// Recherche à l'envers : renvoie la position la plus éloignée de la solution (poussées).
function farthest(floor, targets, rows, cols, limit = 400000) {
  const goal = [...targets].sort((a, b) => a - b);
  const boxSet = new Set(goal);
  const free = range(rows * cols).filter((i) => floor[i] && !boxSet.has(i));
  const seen = new Set();
  let frontier = [];
  for (const i of free) {
    const z = zone(i, floor, boxSet, rows, cols);
    const key = `${Math.min(...z)}|${goal}`;
    if (seen.has(key)) continue;
    seen.add(key);
    frontier.push({ boxes: goal, zone: z });
  }
  let depth = 0, last = frontier;
  while (frontier.length) {
    const next = [];
    for (const { boxes, zone: z } of frontier) {
      const set = new Set(boxes);
      for (const b of boxes) {
        for (const d of near(b, rows, cols)) {
          const p = b + d; // le gardien se tient en p, puis recule en p + d en tirant la caisse
          if (!z.has(p) || !near(p, rows, cols).includes(d)) continue;
          const back = p + d;
          if (!floor[back] || set.has(back)) continue;
          const moved = boxes.map((x) => (x === b ? p : x)).sort((x, y) => x - y);
          const nz = zone(back, floor, new Set(moved), rows, cols);
          const key = `${Math.min(...nz)}|${moved}`;
          if (seen.has(key)) continue;
          seen.add(key);
          next.push({ boxes: moved, zone: nz, keeper: back });
        }
      }
      if (seen.size > limit) return null;
    }
    if (!next.length) break;
    last = next;
    frontier = next;
    depth++;
  }
  return { depth, states: last };
}

function trim(level) {
  // Retire les rangées et colonnes entièrement murées en trop (une seule bordure gardée).
  let { layout, floor } = level;
  const wallRow = (r) => [...floor[r]].every((ch) => ch === "#");
  while (floor.length > 3 && wallRow(0) && wallRow(1)) { floor = floor.slice(1); layout = layout.slice(1); }
  while (floor.length > 3 && wallRow(floor.length - 1) && wallRow(floor.length - 2)) { floor = floor.slice(0, -1); layout = layout.slice(0, -1); }
  const wallCol = (c) => floor.every((row) => row[c] === "#");
  while (floor[0].length > 3 && wallCol(0) && wallCol(1)) { floor = floor.map((r) => r.slice(1)); layout = layout.map((r) => r.slice(1)); }
  while (floor[0].length > 3 && wallCol(floor[0].length - 1) && wallCol(floor[0].length - 2)) { floor = floor.map((r) => r.slice(0, -1)); layout = layout.map((r) => r.slice(0, -1)); }
  return { rows: floor.length, cols: floor[0].length, layout, floor };
}

function candidate(rng, spec) {
  const rows = rng.int(...spec.rows) + 2, cols = rng.int(...spec.cols) + 2;
  const floor = room(rng, rows, cols);
  if (!floor) return null;
  const crates = rng.int(...spec.crates);
  const open = range(rows * cols).filter((i) => floor[i]);
  // Pièce serrée : peu de sol libre autour des caisses, des passages étroits à négocier.
  if (open.length < crates * 4 + 5 || open.length > crates * 5 + 12) return null;
  const targets = rng.shuffle(open).slice(0, crates);
  const far = farthest(floor, targets, rows, cols);
  if (!far || far.depth < spec.pushes[0]) return null;
  // Parmi les positions les plus éloignées : le moins de caisses déjà sur une cible.
  const pick = far.states.map((s) => ({ s, onTarget: s.boxes.filter((b) => targets.includes(b)).length })).sort((a, b) => a.onTarget - b.onTarget)[0].s;
  const keeper = rng.pick([...pick.zone]);
  const box = new Set(pick.boxes);
  const layout = range(rows).map((r) => range(cols).map((c) => { const i = r * cols + c; return i === keeper ? "@" : box.has(i) ? "$" : "."; }).join(""));
  const decor = range(rows).map((r) => range(cols).map((c) => { const i = r * cols + c; return !floor[i] ? "#" : targets.includes(i) ? "x" : "."; }).join(""));
  const level = trim({ layout, floor: decor });
  const pushes = solvePush(level, 2000000);
  if (pushes !== far.depth) throw new Error(`incohérence : ${pushes} ≠ ${far.depth}`); // contrôle du script
  return { ...level, pushes, crates, area: open.length };
}

const rng = rngApi({ rng: 20261230 });
const stages = [];
for (const spec of TIERS) {
  const pool = [];
  const t0 = Date.now();
  for (let n = 0; pool.length < spec.count * 4 && n < 4000 && Date.now() - t0 < 120000; n++) {
    const c = candidate(rng, spec);
    if (c && c.pushes <= spec.pushes[1]) pool.push(c);
  }
  // Un niveau par tranche de difficulté (poussées), sans doublon de pièce.
  pool.sort((a, b) => a.pushes - b.pushes || a.area - b.area);
  const chosen = [];
  for (let k = 0; k < spec.count; k++) {
    const at = Math.round(((pool.length - 1) * (k + 0.5)) / spec.count);
    const c = pool[Math.min(pool.length - 1, at)];
    if (c && !chosen.includes(c)) chosen.push(c);
  }
  for (const c of chosen) stages.push({ tier: spec.tier, c });
  console.log(`${spec.tier} : ${pool.length} candidats, poussées ${chosen.map((c) => c.c?.pushes ?? c.pushes).join(" ")}`);
}

const out = stages.map(({ tier, c }) => ({
  tier,
  components: { board: { options: { generator: null, rows: c.rows, cols: c.cols, layout: c.layout, floor: c.floor } } },
}));
if (process.argv.includes("--dry")) {
  stages.forEach(({ tier, c }, i) => console.log(`\n${i + 1} ${tier} ${c.crates} caisses, ${c.pushes} poussées\n${c.floor.map((row, r) => [...row].map((ch, k) => (c.layout[r][k] !== "." ? c.layout[r][k] : ch)).join("")).join("\n")}`));
} else {
  const config = JSON.parse(readFileSync(file, "utf8"));
  config.stages = out;
  writeFileSync(file, JSON.stringify(config, null, 2) + "\n");
  console.log(`${out.length} niveaux écrits dans games/pousse-caisses.json`);
}
