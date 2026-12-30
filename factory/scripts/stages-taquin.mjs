// Fabrique les niveaux à étapes du Taquin (games/taquin.json, « stages »).
//
// Chaque niveau est un mélange fixe (graine) du générateur du jeu, qui part de la grille rangée :
// il est donc toujours soluble. On choisit les graines pour que la difficulté monte :
// - 3×3 : nombre minimal exact de glissements (recherche en largeur sur toutes les positions) ;
// - 4×4 et 5×5 : distance de Manhattan (somme des distances des tuiles à leur place).
//
//   node scripts/stages-taquin.mjs        (écrit)
//   node scripts/stages-taquin.mjs --dry  (affiche seulement)
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createGame } from "../factory/factory.js";

const file = join(dirname(fileURLToPath(import.meta.url)), "..", "games", "taquin.json");
const config = JSON.parse(readFileSync(file, "utf8"));

// Par niveau : palier, taille, glissements du mélange, mesure visée.
const PLAN = [
  { tier: "facile", size: 3, moves: 30, want: 6 },
  { tier: "facile", size: 3, moves: 40, want: 9 },
  { tier: "facile", size: 3, moves: 50, want: 12 },
  { tier: "facile", size: 3, moves: 60, want: 15 },
  { tier: "normal", size: 3, moves: 80, want: 18 },
  { tier: "normal", size: 3, moves: 100, want: 21 },
  { tier: "normal", size: 3, moves: 120, want: 24 },
  { tier: "normal", size: 4, moves: 40, want: 14 },
  { tier: "difficile", size: 4, moves: 70, want: 20 },
  { tier: "difficile", size: 4, moves: 100, want: 26 },
  { tier: "difficile", size: 4, moves: 140, want: 32 },
  { tier: "difficile", size: 4, moves: 200, want: 38 },
  { tier: "expert", size: 5, moves: 80, want: 30 },
  { tier: "expert", size: 5, moves: 150, want: 45 },
  { tier: "expert", size: 5, moves: 250, want: 60 },
];

const tilesOf = (size, moves, seed) => {
  const cfg = { ...config, stages: [{ seed, rules: { puzzle: { options: { size, moves } } } }] };
  return createGame(cfg, { stage: 1 }).view("p1").modules.puzzle.data.tiles;
};
const manhattan = (tiles, size) => tiles.reduce((sum, t, i) => (t ? sum + Math.abs(Math.floor(i / size) - Math.floor((t - 1) / size)) + Math.abs((i % size) - ((t - 1) % size)) : sum), 0);
// Taquin 3×3 : distance exacte de chaque position à la solution.
const exact = (() => {
  const goal = "123456780";
  const dist = new Map([[goal, 0]]);
  const queue = [goal];
  while (queue.length) {
    const s = queue.shift();
    const b = s.indexOf("0"), r = Math.floor(b / 3), c = b % 3;
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (r + dr < 0 || r + dr > 2 || c + dc < 0 || c + dc > 2) continue;
      const j = (r + dr) * 3 + c + dc;
      const a = [...s];
      [a[b], a[j]] = [a[j], a[b]];
      const t = a.join("");
      if (!dist.has(t)) { dist.set(t, dist.get(s) + 1); queue.push(t); }
    }
  }
  return dist;
})();
const measure = (tiles, size) => (size === 3 ? exact.get(tiles.join("")) : manhattan(tiles, size));

let seed = 1;
const stages = PLAN.map((plan) => {
  // Première graine dont la mesure atteint au moins la valeur visée (et pas beaucoup plus).
  for (let k = 0; k < 5000; k++, seed++) {
    const value = measure(tilesOf(plan.size, plan.moves, seed), plan.size);
    if (value >= plan.want && value <= plan.want + 3) return { ...plan, seed: seed++, value };
  }
  throw new Error(`aucune graine pour ${JSON.stringify(plan)}`); // contrôle du script
});
if (process.argv.includes("--dry")) {
  stages.forEach((s, i) => console.log(`${i + 1} ${s.tier} ${s.size}×${s.size} graine ${s.seed} : ${s.value}${s.size === 3 ? " glissements au minimum" : " (Manhattan)"}`));
} else {
  config.stages = stages.map((s) => ({ tier: s.tier, seed: s.seed, rules: { puzzle: { options: { size: s.size, moves: s.moves } } } }));
  writeFileSync(file, JSON.stringify(config, null, 2) + "\n");
  console.log(`${stages.length} niveaux écrits dans games/taquin.json`);
}
