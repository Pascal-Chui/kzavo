# KZAVO — Game Engine & Game Factory

Infrastructure de production de jeux pour KZAVO : un moteur générique, une bibliothèque de composants réutilisables et une fabrique qui assemble un jeu à partir d'un fichier JSON.

Ce dossier est **indépendant de l'interface actuelle** de KZAVO et n'ajoute aucune dépendance. Il comprend aussi une **couche IA hybride** (algorithmes d'abord, modèles locaux ensuite, OpenAI seulement sur autorisation et sous plafond) et une **fabrique intelligente** qui crée un jeu jouable à partir d'une description, sans appel payant.

**Multilingue** : aucun texte d'interface n'est codé en dur. Noms de jeux, questions, libellés et erreurs sont dans `locales/` en français, anglais, espagnol, portugais et italien ; le code et les configurations ne manipulent que des clés.

## Démarrer

Node 22 ou plus récent (et Python 3 pour `npm run verify`), rien à installer :

```sh
cd factory
npm run verify           # toute la chaîne de contrôle avant une pull request
npm run smoke            # chaque jeu ouvert dans Chrome ou Edge sans interface (erreurs, plateau)
npm test                 # tests déterministes, sans réseau
npm run check            # manifestes = code, copies générées à jour
npm run dev              # site + atelier + passerelle IA simulée sur http://127.0.0.1:8787/
npm run ai:check         # configuration IA (présence de la clé, jamais sa valeur)
npm run play -- morpion  # jouer dans le terminal contre l'IA (ajouter --lang=en, es, pt ou it)
npm run docs             # régénérer catalogue, matrice et priorités
npm run measure          # régénérer les mesures de la preuve de concept
```

Banc d'essai dans le navigateur (page de test distincte de l'interface KZAVO) : depuis la racine du dépôt, lancer `python3 -m http.server 8000` puis ouvrir http://localhost:8000/factory/playground/. Les 24 jeux y sont dessinés par un même renderer générique.

Atelier de création : http://localhost:8000/factory/studio/ (ou `npm run dev`). Décrire un jeu, l'essayer, le modifier, l'enregistrer.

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
| Infrastructure IA hybride (déterministe, local, OpenAI) | [docs/09-ia-hybride.md](docs/09-ia-hybride.md), [ai/](ai/) |
| Architecture des agents | [docs/10-agents.md](docs/10-agents.md) |
| Registre des briques et création intelligente | [docs/11-game-builder.md](docs/11-game-builder.md), [library/](library/), [builder/](builder/), [studio/](studio/) |
| Configuration locale et déploiement (secrets Supabase) | [docs/12-deploiement.md](docs/12-deploiement.md), [server/](server/), [../supabase/](../supabase/) |
| Comptes Google (points, jeux créés, rôle créateur) | [docs/14-comptes.md](docs/14-comptes.md), [../auth.js](../auth.js), [../config.js](../config.js) |
| Rapport : réalisé et limites | [docs/13-rapport.md](docs/13-rapport.md) |
| Chaîne qualité (`npm run verify`, contrôles, crochet, GitHub Actions) | [docs/21-chaine-qualite.md](docs/21-chaine-qualite.md) |
| Progression des joueurs (appareil, puis comptes) | [docs/22-progression.md](docs/22-progression.md), [core/](core/) |

## Organisation

```
factory/
├── core/         services communs des pages : progression des joueurs (progress.js)
├── engine/       moteur pur : état, actions, événements, aléatoire, sauvegarde, synchro
├── components/   briques génériques : turns, grid, track, cards, dice, inventory, score, teams, timer, questions, victory, ai, words, entry
├── rules/        règles spécialisées : shedding, push-your-luck, pairs, hangman, mystery-word, anagram,
│                 word-search, clue-rounds, secret-role, higher-lower, code-breaker, minesweeper, sliding
├── generators/   générateurs d'énigmes à graine : calculs, suites, codes, mines, taquin, mots mêlés
├── factory/      fabrique (config → partie) et registre (catalogue)
├── schema/       schémas versionnés : kzavo-game/1, kzavo-component/1 (+ copies JSON générées) et validateur
├── library/      registre central des briques : un manifeste par brique, catalogue généré, propositions
├── builder/      création intelligente : analyse, assemblage, validation, propositions, brouillons
├── ai/           couche IA hybride : routeur, fournisseurs, moteurs, client OpenAI, budget, garde-fous
├── server/       serveur de développement local (seul endroit, avec l'Edge Function, qui lit la clé)
├── studio/       atelier de création de jeux du site : studio/
├── games/        configurations JSON des jeux
├── content/      contenus : structure des questions (sans texte) et banques de mots par langue (words-<langue>.json)
├── locales/      textes en fr, en, es, pt, it (jeux, questions, libellés, erreurs)
├── i18n/         traducteur, indépendant du moteur
├── renderer/     rendu texte (text.js) et rendu DOM partagé (dom.js)
├── playground/   banc d'essai navigateur pour développeurs
├── play/         page de jeu du site : play/?game=<id>&lang=<code>
├── site/         pont vers le site : games.json (fiches du catalogue) et catalog.js (généré)
├── research/     données du recensement (source des documents générés)
├── scripts/      documents, mesures, jeu en terminal, bibliothèque, copie Edge, schémas, propositions, import
├── docs/         documentation
└── tests/        tests node:test
```

## Intégration au site KZAVO

Les jeux de la factory apparaissent dans le catalogue du site et se jouent sur `factory/play/`.

- `site/games.json` dit quels jeux vont au catalogue, avec leurs catégories du site, leur durée et leur icône. `"site": "<id>"` relie un jeu à une fiche qui existe déjà (la fiche « alignement » du site ouvre Alignement 4).
- `npm run site` génère `site/catalog.js`, un script classique chargé par `index.html` avant `i18n.js` : il ajoute aux catalogues du site les noms et descriptions venant de `locales/` et les clés `site.*` (sous le préfixe `factory.`). Ne jamais le modifier à la main : `tests/site.test.js` échoue s'il n'est pas à jour.
- Côté site, seuls deux endroits changent : `app.js` (la liste des jeux passe par `KZAVO_FACTORY.merge`, la fiche d'un jeu de la factory a un bouton Jouer) et `index.html` (une balise `<script>`). Sans `catalog.js`, le site fonctionne comme avant.
- Ajouter un jeu au site : sa configuration dans `games/`, ses textes dans les cinq `locales/`, une ligne dans `site/games.json`, puis `npm run site`.

## Avertissements

- Les niveaux de popularité, complexités et durées du catalogue sont des **estimations**, signalées comme telles ; seuls les faits accompagnés d'une source sont mesurés.
- Les remarques de propriété intellectuelle sont des repères pratiques, pas un avis juridique. Les jeux livrés utilisent des mécaniques génériques sous des noms originaux.
