// Fabrique les niveaux à étapes de Gemmes (games/gemmes.json, « stages »).
//
// Chaque niveau : un plateau (taille, sortes de pierres), un nombre de coups et un score à
// atteindre. L'objectif est calibré en faisant jouer l'IA du jeu (elle prend l'échange qui
// aligne le plus de pierres, sans prévoir la suite) sur 80 parties : le score visé est celui
// qu'elle dépasse dans 85 % des parties au début, puis de moins en moins souvent (30 % au
// palier expert). Chaque niveau a une graine fixe (même plateau de départ), choisie pour que
// l'IA gagne ce plateau-là : il est donc prouvé gagnable.
//
//   node scripts/stages-gems.mjs        (écrit)
//   node scripts/stages-gems.mjs --dry  (affiche seulement)
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createGame } from "../factory/factory.js";
import { chooseAction } from "../components/ai.js";

const file = join(dirname(fileURLToPath(import.meta.url)), "..", "games", "gemmes.json");
const config = JSON.parse(readFileSync(file, "utf8"));
delete config.stages;

// Palier, plateau, sortes, coups, part des parties que l'IA gagne.
const PLAN = [
  ["facile", 6, 6, 4, 15, 0.9], ["facile", 6, 6, 5, 15, 0.85], ["facile", 7, 7, 5, 18, 0.85], ["facile", 7, 7, 5, 15, 0.8],
  ["facile", 8, 8, 5, 20, 0.8], ["facile", 8, 8, 6, 25, 0.8],
  ["normal", 7, 7, 6, 20, 0.7], ["normal", 8, 8, 6, 22, 0.65], ["normal", 6, 8, 5, 15, 0.65], ["normal", 8, 8, 6, 18, 0.6],
  ["normal", 7, 9, 6, 20, 0.6], ["normal", 8, 8, 6, 15, 0.55],
  ["difficile", 8, 8, 7, 25, 0.5], ["difficile", 7, 7, 6, 12, 0.5], ["difficile", 9, 9, 7, 25, 0.45], ["difficile", 8, 8, 7, 20, 0.45],
  ["difficile", 6, 6, 5, 10, 0.4], ["difficile", 8, 10, 7, 22, 0.4],
  ["expert", 8, 8, 7, 15, 0.35], ["expert", 9, 9, 7, 18, 0.35], ["expert", 7, 7, 6, 10, 0.3], ["expert", 10, 10, 7, 25, 0.3],
  ["expert", 8, 8, 7, 12, 0.3], ["expert", 10, 10, 7, 20, 0.3],
];

const options = ([, rows, cols, kinds, moves], target) => ({ rows, cols, kinds, moves, target });
// Score final de l'IA sur une graine (sans cible : elle joue tous ses coups).
function play(opts, seed) {
  const cfg = { ...config, stages: [{ seed, rules: { match: { options: opts } } }] };
  const g = createGame(cfg, { stage: 1 });
  while (g.status === "playing") g.dispatch(chooseAction(g, "p1"));
  return { points: g.view("p1").modules.match.data.points, won: g.result.winners.includes("p1") };
}

let seed = 1000;
const stages = PLAN.map((plan) => {
  const scores = [];
  for (let k = 0; k < 80; k++) scores.push(play(options(plan, 0), 50000 + k).points);
  scores.sort((a, b) => a - b);
  // Score dépassé par l'IA dans la part voulue des parties, arrondi à 50.
  const target = Math.max(100, Math.round(scores[Math.floor(scores.length * (1 - plan[5]))] / 50) * 50);
  let found = false;
  for (let k = 0; k < 500 && !found; k++, seed++) found = play(options(plan, target), seed).won;
  if (!found) throw new Error(`aucune graine gagnante : ${plan}`); // contrôle du script
  seed--;
  return { tier: plan[0], seed: seed++, opts: options(plan, target) };
});
if (process.argv.includes("--dry")) {
  stages.forEach((s, i) => console.log(`${i + 1} ${s.tier} ${s.opts.rows}×${s.opts.cols} ${s.opts.kinds} sortes, ${s.opts.moves} coups, objectif ${s.opts.target} (graine ${s.seed})`));
} else {
  config.stages = stages.map((s) => ({ tier: s.tier, seed: s.seed, rules: { match: { options: s.opts } } }));
  writeFileSync(file, JSON.stringify(config, null, 2) + "\n");
  console.log(`${stages.length} niveaux écrits dans games/gemmes.json`);
}
