# KZAVO — Game Engine & Game Factory

Infrastructure de production de jeux pour KZAVO : un moteur générique, une bibliothèque de composants réutilisables et une fabrique qui assemble un jeu à partir d'un fichier JSON.

Ce dossier est **indépendant de l'interface actuelle** de KZAVO : il ne modifie aucun fichier existant et n'ajoute aucune dépendance ni service payant.

**Multilingue** : aucun texte d'interface n'est codé en dur. Noms de jeux, questions, libellés et erreurs sont dans `locales/` en français, anglais, espagnol, portugais et italien ; le code et les configurations ne manipulent que des clés.

## Démarrer

Node 20 ou plus récent, rien à installer :

```sh
cd factory
npm test                 # 82 tests déterministes
npm run play -- morpion  # jouer dans le terminal contre l'IA (ajouter --lang=en, es, pt ou it)
npm run docs             # régénérer catalogue, matrice et priorités
npm run measure          # régénérer les mesures de la preuve de concept
```

Banc d'essai dans le navigateur (page de test distincte de l'interface KZAVO) : depuis la racine du dépôt, lancer `python3 -m http.server 8000` puis ouvrir http://localhost:8000/factory/playground/. Les 22 jeux y sont dessinés par un même renderer générique.

Dans du code :

```js
import { loadRegistry } from "./games/load-node.js";
import { chooseAction } from "./components/ai.js";

const registry = loadRegistry();
const game = registry.create("alignement-4", { players: 2, difficulty: "facile" });
game.dispatch({ type: "board.place", player: "p1", payload: { col: 3 } });
game.dispatch(chooseAction(game, "p2"));
console.log(game.view("p1"), game.status, game.result);
```

## Livrables

| Demande | Où |
|---|---|
| Catalogue des 100 jeux | [docs/01-catalogue.md](docs/01-catalogue.md), données dans [research/catalogue.json](research/catalogue.json) |
| Matrice jeux / composants | [docs/02-matrice.md](docs/02-matrice.md), [docs/matrice.csv](docs/matrice.csv) |
| Architecture technique | [docs/03-architecture.md](docs/03-architecture.md) |
| Composants prioritaires | [docs/04-composants-prioritaires.md](docs/04-composants-prioritaires.md) |
| Format de configuration | [docs/05-format-configuration.md](docs/05-format-configuration.md) |
| Bibliothèque de composants | [components/](components/), [rules/](rules/), [engine/](engine/) |
| Cinq prototypes (+ trois jeux en JSON seul) | [games/](games/) |
| Mesures et limites | [docs/06-preuve-de-concept.md](docs/06-preuve-de-concept.md) |
| Tests automatisés | [tests/](tests/) |
| Feuille de route | [docs/07-feuille-de-route.md](docs/07-feuille-de-route.md) |
| Deuxième vague : 14 jeux sans IA générative | [docs/08-vague-2.md](docs/08-vague-2.md) |

## Organisation

```
factory/
├── engine/       moteur pur : état, actions, événements, aléatoire, sauvegarde, synchro
├── components/   briques génériques : turns, grid, cards, dice, score, teams, timer, questions, victory, ai, words, entry
├── rules/        règles spécialisées : shedding, push-your-luck, pairs, hangman, mystery-word, anagram,
│                 word-search, clue-rounds, secret-role, higher-lower, code-breaker, minesweeper, sliding
├── generators/   générateurs d'énigmes à graine : calculs, suites, codes, mines, taquin, mots mêlés
├── factory/      fabrique (config → partie) et registre (catalogue)
├── games/        configurations JSON des jeux
├── content/      contenus : structure des questions (sans texte) et banques de mots par langue (words-<langue>.json)
├── locales/      textes en fr, en, es, pt, it (jeux, questions, libellés, erreurs)
├── i18n/         traducteur, indépendant du moteur
├── renderer/     rendu texte (text.js) et rendu DOM partagé (dom.js)
├── playground/   banc d'essai navigateur pour développeurs
├── play/         page de jeu du site : play/?game=<id>&lang=<code>
├── site/         pont vers le site : games.json (fiches du catalogue) et catalog.js (généré)
├── research/     données du recensement (source des documents générés)
├── scripts/      génération des documents, mesures, jeu en terminal
├── docs/         documentation
└── tests/        tests node:test
```

## Intégration au site KZAVO

Les jeux de la factory apparaissent dans le catalogue du site et se jouent sur `factory/play/`.

- `site/games.json` dit quels jeux vont au catalogue, avec leurs catégories du site, leur durée et leur icône. `"site": "<id>"` relie un jeu à une fiche qui existe déjà (la fiche « Puissance 4 » ouvre Alignement 4).
- `npm run site` génère `site/catalog.js`, un script classique chargé par `index.html` avant `i18n.js` : il ajoute aux catalogues du site les noms et descriptions venant de `locales/` et les clés `site.*` (sous le préfixe `factory.`). Ne jamais le modifier à la main : `tests/site.test.js` échoue s'il n'est pas à jour.
- Côté site, seuls deux endroits changent : `app.js` (la liste des jeux passe par `KZAVO_FACTORY.merge`, la fiche d'un jeu de la factory a un bouton Jouer) et `index.html` (une balise `<script>`). Sans `catalog.js`, le site fonctionne comme avant.
- Ajouter un jeu au site : sa configuration dans `games/`, ses textes dans les cinq `locales/`, une ligne dans `site/games.json`, puis `npm run site`.

## Avertissements

- Les niveaux de popularité, complexités et durées du catalogue sont des **estimations**, signalées comme telles ; seuls les faits accompagnés d'une source sont mesurés.
- Les remarques de propriété intellectuelle sont des repères pratiques, pas un avis juridique. Les jeux livrés utilisent des mécaniques génériques sous des noms originaux.
