// Fabrique les niveaux à étapes du Nonogramme (games/nonogramme.json, « stages »).
//
// Chaque niveau est un petit dessin original (fait pour KZAVO, aucun repris d'un recueil publié)
// qu'on découvre en noircissant les cases. Le script vérifie que chaque dessin se résout ligne
// par ligne (lineSolve), donc qu'il a une seule solution et qu'on n'a jamais à deviner.
// Paliers : 5×5, puis 8×8, puis 10×10 avec moins d'aides.
//
//   node scripts/stages-nonogram.mjs        (écrit)
//   node scripts/stages-nonogram.mjs --dry  (vérifie seulement)
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { lineSolve, runs } from "../generators/logic.js";

const file = join(dirname(fileURLToPath(import.meta.url)), "..", "games", "nonogramme.json");
const PICTURES = {
// 5x5 facile
coeur: [".#.#.","#####","#####",".###.","..#.."],
maison: ["..#..",".###.","#####",".#.#.",".###."],
fleche: ["..#..",".###.","#.#.#","..#..","..#.."],
etoile5: ["..#..",".###.","#####",".###.",".#.#."],
sapin: ["..#..",".###.","..#..","#####","..#.."],
bonhomme: ["..#..",".###.","#.#.#","..#..",".#.#."],
// 8x8 normal
chat: ["#......#","##....##","########","#.##.#.#","########","##.##.##",".######.","..####.."],
champignon: ["..####..",".##..##.","########","#.####.#","########","..#..#..","..#..#..","..####.."],
parapluie: ["...##...",".######.","########","#.#..#.#","...#....","...#....","...#.#..","...###.."],
poisson: ["........","...##...","..####.#",".#.#####","########","..####.#","...##...","........"],
voiture: ["..####..",".#..#.#.","########","########","#.####.#",".##..##.","#..##..#",".##..##."],
bateau: ["....#...","....##..","....###.","....#...","########",".######.","..####..","........"],
// 10x10 difficile
fusee: ["....##....","...####...","...#..#...","...####...","...####...","..######..",".##.##.##.","##..##..##","....##....","...#..#..."],
pomme: [".....#....","....#.....","..##.###..",".#########","##########","##########","##########",".########.","..######..","...##.##.."],
cloche: ["....##....","...####...","..######..","..######..","..######..",".########.",".########.","##########","....##....","....##...."],
couronne: ["#...##...#","##.####.##","##########","#.##..##.#","##########","##########",".########.","..........","##########","##########"],
tortue: ["..........","...####...","..##.###.#",".########.","##########","#.######.#",".##....##.",".#......#.","..........",".........."],
note: ["...######.","...#....#.","...######.","...#....#.","...#....#.","...#....#.",".###..###.","####.####.","####.####.",".##...##.."],
// 10x10 expert
canard: ["...###....","..#####...","..##.####.","..#######.","...###....",".######...","##########","#########.",".#######..","..#####..."],
ancre: ["....##....","...#..#...","....##....","....##....","..######..","....##....","#...##...#","##..##..##",".##.##.##.","..######.."],
chouette: ["#........#","##......##","##########","#..####..#","#.#.##.#.#","#..####..#","##########",".########.","..##..##..",".##....##."],
papillon: ["##......##","###....###","####..####",".###..###.","..######..",".###..###.","####..####","####..####","###....###","##......##"],
tracteur: ["....####..","....#..#..","....#..#..","##########","##########","###.###.##",".##....##.","#..#..#..#","#..#..#..#",".##....##."],
etoile: ["....##....","...####...","...####...","##########",".########.","..######..","..######..",".###..###.",".##....##.","##......##"],
};
// Aides par palier : erreurs permises, indices, points.
const TIERS = {
  facile: { mistakes: 5, hints: 2, points: 60 },
  normal: { mistakes: 3, hints: 1, points: 100 },
  difficile: { mistakes: 3, hints: 1, points: 150 },
  expert: { mistakes: null, hints: 0, points: 200 },
};
const ORDER = Object.keys(PICTURES);
const tierOf = (i) => (i < 6 ? "facile" : i < 12 ? "normal" : i < 18 ? "difficile" : "expert");

const stages = ORDER.map((name, i) => {
  const picture = PICTURES[name];
  const rows = picture.length, cols = picture[0].length;
  if (picture.some((row) => row.length !== cols)) throw new Error(`${name} : rangées de longueurs différentes`); // contrôle du script
  const grid = picture.map((row) => [...row].map((ch) => (ch === "#" ? 1 : 0)));
  const rowClues = grid.map(runs), colClues = [...Array(cols).keys()].map((c) => runs(grid.map((r) => r[c])));
  if (!lineSolve(rowClues, colClues)) throw new Error(`${name} : ne se résout pas ligne par ligne`); // contrôle du script
  const tier = tierOf(i);
  return { tier, components: { puzzle: { options: { generator: { kind: "nonogram", rows, cols, picture }, ...TIERS[tier] } } } };
});
if (process.argv.includes("--dry")) {
  console.log(`${stages.length} dessins vérifiés : ${ORDER.join(", ")}`);
} else {
  const config = JSON.parse(readFileSync(file, "utf8"));
  config.stages = stages;
  writeFileSync(file, JSON.stringify(config, null, 2) + "\n");
  console.log(`${stages.length} niveaux écrits dans games/nonogramme.json`);
}
