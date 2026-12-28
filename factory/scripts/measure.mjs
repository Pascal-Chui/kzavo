// Mesure la réutilisation sur les jeux configurés et écrit docs/06-preuve-de-concept.md.
// Usage : node scripts/measure.mjs   (ou npm run measure)
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { loadRegistry } from "../games/load-node.js";
import { builtinModules } from "../components/index.js";
import { locales } from "../locales/index.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const codeLines = (path) => readFileSync(join(root, path), "utf8").split("\n").filter((l) => l.trim() && !/^\s*\/\//.test(l)).length;
const fileOf = (type) => (type.startsWith("rule.") ? `rules/${type.slice(5)}.js` : `components/${type}.js`);

const PROTOTYPES = ["quiz-eclair", "alignement-4", "huit-americain", "cochon", "paires"];
const EXTRA = ["morpion", "capitales-equipes", "gomoku"];
const HUMAN_ESTIMATE = {
  "quiz-eclair": "1 à 2 h", "alignement-4": "30 min", "huit-americain": "3 à 4 h", cochon: "1 à 2 h", paires: "2 à 3 h",
  morpion: "15 min", "capitales-equipes": "30 min", gomoku: "15 min",
};

const registry = loadRegistry();
const ids = [...PROTOTYPES, ...EXTRA];
const games = ids.map((id) => {
  const cfg = registry.get(id);
  const types = [...cfg.components, ...(cfg.rules || [])].map((e) => e.type);
  const generic = [...new Set(types.filter((t) => !t.startsWith("rule.")))];
  const rules = [...new Set(types.filter((t) => t.startsWith("rule.")))];
  const configLines = readFileSync(join(root, "games", `${id}.json`), "utf8").trim().split("\n").length;
  const ruleLines = rules.reduce((s, t) => s + codeLines(fileOf(t)), 0);
  return { id, name: locales.fr.games[id].name, generic, rules, configLines, ruleLines, ai: cfg.ai?.strategy || "—" };
});

const genericFiles = [...readdirSync(join(root, "engine")).map((f) => `engine/${f}`), ...Object.keys(builtinModules).filter((t) => !t.startsWith("rule.")).map(fileOf), "components/ai.js", "factory/factory.js", "factory/registry.js"];
const genericLines = genericFiles.reduce((s, f) => s + codeLines(f), 0);
const usage = {};
for (const g of games) for (const t of g.generic) usage[t] = (usage[t] || 0) + 1;

let md = `# Preuve de concept : cinq prototypes, puis trois jeux sans code

> Tableaux générés par \`npm run measure\`. Lignes de code comptées sans lignes vides ni commentaires.

## Les cinq prototypes

Cinq jeux aux mécaniques volontairement différentes, construits avec la même bibliothèque :

| Jeu | Mécanique testée | Composants génériques | Règle spécifique |
|---|---|---|---|
`;
const mechanic = {
  "quiz-eclair": "questions, chrono, simultané, bonus de vitesse",
  "alignement-4": "grille à gravité, alignement, IA minimax",
  "huit-americain": "paquet, mélange, distribution, main cachée",
  cochon: "dés, prise de risque, seuil de victoire",
  paires: "cartes posées face cachée sur une grille, mémoire",
  morpion: "grille, alignement, IA parfaite",
  "capitales-equipes": "équipes, questions à tour de rôle, chrono par tour",
  gomoku: "grande grille, IA gloutonne",
};
for (const g of games.filter((g) => PROTOTYPES.includes(g.id))) md += `| ${g.name} | ${mechanic[g.id]} | ${g.generic.map((t) => `\`${t}\``).join(" ")} | ${g.rules.map((t) => `\`${t}\``).join(" ") || "aucune"} |\n`;

md += `
## Mesures

| Jeu | Composants réutilisés | Lignes de règle spécifique | Lignes de configuration JSON | Temps humain (estimation) |
|---|:-:|:-:|:-:|:-:|
`;
for (const g of games) md += `| ${g.name}${EXTRA.includes(g.id) ? " *(jeu ajouté sans code)*" : ""} | ${g.generic.length} | ${g.ruleLines} | ${g.configLines} | ${HUMAN_ESTIMATE[g.id]} |\n`;

md += `
Code générique partagé (moteur, composants, IA, factory, registre) : **${genericLines} lignes**, écrites une seule fois.

### Réutilisation de chaque composant

| Composant | Jeux qui l'utilisent (sur ${games.length}) |
|---|:-:|
${Object.entries(usage).sort((a, b) => b[1] - a[1]).map(([t, n]) => `| \`${t}\` | ${n} |`).join("\n")}

## Comment lire les temps

- **Temps mesuré (agent IA)**, d'après les horodatages du 28 déc. 2026 (UTC) : moteur, composants et les trois règles de 00 h 14 à 00 h 21 ; les cinq configurations JSON en moins de deux minutes (00 h 21 à 00 h 22) ; les trois jeux supplémentaires dans la même minute ; les tests jusqu'à 00 h 25. Ces durées ne disent rien du temps d'un développeur humain : elles montrent seulement l'écart entre écrire un composant et assembler un jeu.
- **Temps humain** : **estimation** pour un développeur qui connaît déjà la factory, une fois les composants disponibles, tests compris, sans le contenu (questions, illustrations).

## Le sixième jeu (et les suivants) sans toucher au moteur

- **Morpion**, **Capitales en équipes** et **Cinq en ligne** n'ont demandé **aucune ligne de code** : uniquement un fichier JSON.
- Le test « ajouter un jeu avec une nouvelle règle » (\`tests/factory.test.js\`) crée **Nim** avec une règle inédite de 20 lignes, enregistrée via \`registerModule\`, sans modifier le moteur ni les composants. L'IA minimax le joue parfaitement sans connaître ses règles.
- Chaque nouveau composant profite à tous les jeux existants (sauvegarde, rejeu, synchronisation, vues par joueur, IA) puisque ces services sont dans le moteur.

## Limites constatées

1. **Performance de l'IA** : le moteur copie l'état à chaque coup simulé. Minimax reste utilisable sur de petits plateaux (Alignement 4 : environ 0,16 s par coup en profondeur 4 et 0,7 s en profondeur 5 en début de partie, sur la machine de test), mais pas sur une grille 15×15 : Cinq en ligne utilise une IA gloutonne, plus faible. Il faudra des heuristiques spécialisées ou un état mutable avec annulation pour les jeux de plateau exigeants (échecs, go).
2. **IA sans mémoire** : pour Paires, l'IA joue au hasard ; une IA qui « se souvient » doit lire l'historique des cartes vues sans tricher, ce qui demande un module dédié.
3. **Information cachée en ligne** : la synchronisation v1 échange les actions entre appareils qui ont tous l'état complet. C'est adapté au jeu entre proches ou contre l'IA, pas à un jeu de cartes en ligne entre inconnus : il faudra un serveur faisant autorité qui n'envoie à chacun que sa vue.
4. **Règles très spécifiques** : les plis, les enchères, la capture aux échecs ou au go relèvent de modules de règles écrits en code. Le JSON assemble et paramètre ; il ne remplace pas la logique d'un jeu riche.
5. **Blocage rare au Huit américain** : si la pioche et la défausse sont épuisées et que personne ne peut jouer, les joueurs passent sans fin. Une condition « personne ne peut jouer » est à ajouter.
6. **Temps réel** : le chrono est déterministe et dépend des actions ou des « ticks » envoyés par l'hôte ; les jeux de réflexes purs demanderont le composant temps réel prévu.
`;

writeFileSync(join(root, "docs/06-preuve-de-concept.md"), md);
console.log(`Mesures écrites : ${games.length} jeux, ${genericLines} lignes génériques.`);
