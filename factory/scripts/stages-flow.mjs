// Fabrique les niveaux à étapes de Relier les couleurs (games/relier-couleurs.json, « stages »).
//
// Niveaux originaux, tirés par le générateur du jeu (generators/logic.js, flow) puis figés :
// la grille est couverte de chemins dont on ne garde que les extrémités, donc chaque niveau a
// au moins une solution (la grille d'origine, gardée dans `solution`). On ne garde que les
// grilles à SOLUTION UNIQUE (solveur flowSolutions) : il faut raisonner, pas remplir au hasard.
// Parmi elles, celle qui demande le plus de recherche au solveur ; la grille grandit de palier
// en palier : 5×5 → 9×9.
//
//   node scripts/stages-flow.mjs        (écrit)
//   node scripts/stages-flow.mjs --dry  (affiche seulement)
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { rngApi } from "../engine/rng.js";
import { flow, flowSolutions } from "../generators/logic.js";

const file = join(dirname(fileURLToPath(import.meta.url)), "..", "games", "relier-couleurs.json");
// Par niveau : palier, taille, longueur maximale d'un chemin, points.
const PLAN = [
  ...[5, 5, 5, 5, 6, 6, 6, 6].map((size) => ({ tier: "facile", size, points: 60 })),
  ...[6, 6, 7, 7, 7, 7, 7, 7].map((size) => ({ tier: "normal", size, points: 100 })),
  ...[7, 7, 8, 8, 8, 8, 8, 8].map((size) => ({ tier: "difficile", size, points: 150 })),
  ...[8, 8, 8, 9, 9, 9].map((size) => ({ tier: "expert", size, points: 200 })),
];

const rng = rngApi({ rng: 20261231 });
const seen = new Set();
const stages = PLAN.map((plan, i) => {
  // On cherche quelques grilles uniques (limite de temps), et l'on garde la plus « fouillée ».
  const found = [];
  const t0 = Date.now();
  const wanted = i % 8 < 4 ? 2 : 4;
  for (let k = 0; found.length < wanted && Date.now() - t0 < 90000; k++) {
    const n = plan.size;
    const [maxLen, minPaths] = k % 2 ? [n + 2, n] : [n + 4, n - 1];
    let p;
    try { p = flow(rng, { size: n, minLen: 3, maxLen, minPaths }); } catch { continue; }
    const key = p.ends.map((e) => [...e].sort((a, b) => a - b).join("-")).sort().join("|");
    // Douze couleurs au plus : la palette du jeu (play/play.css) en a douze.
    if (seen.has(key) || p.ends.length > 12) continue;
    const r = flowSolutions(n, p.ends, { limit: 2, nodes: 150000 });
    if (r.complete && r.count === 1) { seen.add(key); found.push({ p, nodes: r.nodes }); }
  }
  if (!found.length) throw new Error(`niveau ${i + 1} : aucune grille unique en ${plan.size}×${plan.size}`); // contrôle du script
  const best = found.sort((a, b) => b.nodes - a.nodes)[0];
  console.error(`niveau ${i + 1} ${plan.size}×${plan.size} : ${best.p.ends.length} couleurs, ${best.nodes} nœuds, ${Date.now() - t0} ms`);
  return { ...plan, nodes: best.nodes, puzzle: { ends: best.p.ends, solution: best.p.solution } };
});
// Dans chaque palier et chaque taille, de la grille la moins fouillée à la plus fouillée.
stages.sort((a, b) => PLAN.indexOf(PLAN.find((p) => p.tier === a.tier)) - PLAN.indexOf(PLAN.find((p) => p.tier === b.tier)) || a.size - b.size || a.nodes - b.nodes);

const letters = "ABCDEFGHIJKLMNOP";
if (process.argv.includes("--dry")) {
  stages.forEach((s, i) => {
    const grid = Array(s.size * s.size).fill(".");
    s.puzzle.ends.forEach((e, k) => e.forEach((c) => (grid[c] = letters[k])));
    console.log(`\n${i + 1} ${s.tier} ${s.size}×${s.size}, ${s.puzzle.ends.length} couleurs`);
    for (let r = 0; r < s.size; r++) console.log(grid.slice(r * s.size, (r + 1) * s.size).join(" "));
  });
} else {
  const config = JSON.parse(readFileSync(file, "utf8"));
  config.stages = stages.map((s) => ({ tier: s.tier, rules: { flow: { options: { size: s.size, points: s.points, puzzle: s.puzzle } } } }));
  writeFileSync(file, JSON.stringify(config, null, 2) + "\n");
  console.log(`${stages.length} niveaux écrits dans games/relier-couleurs.json`);
}
