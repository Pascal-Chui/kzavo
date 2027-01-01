# Format de configuration `kzavo-game/1`

Un jeu = un fichier JSON dans `games/`. Il décrit **quoi assembler** ; le code n'est nécessaire que pour une règle vraiment nouvelle.

**Aucun texte affiché dans la configuration.** Conformément à la directive de KZAVO, le nom, la description, les questions, les libellés et les messages d'erreur vivent dans `factory/locales/<langue>.js` (fr, en, es, pt, it). La configuration ne contient que des identifiants.

## Exemple complet : Morpion (aucune ligne de code)

```json
{
  "format": "kzavo-game/1",
  "id": "morpion",
  "version": 1,
  "category": ["strategie", "reflexion"],
  "players": { "min": 2, "max": 2 },
  "modes": ["solo", "local", "online"],
  "components": [
    { "id": "turns", "type": "turns" },
    { "id": "board", "type": "grid", "options": { "rows": 3, "cols": 3, "lineLength": 3 } },
    { "id": "victory", "type": "victory", "options": { "conditions": [
      { "kind": "line", "grid": "board", "length": 3 },
      { "kind": "boardFull", "grid": "board", "result": "draw" }
    ] } }
  ],
  "ai": { "strategy": "minimax", "depth": 9 },
  "difficulty": { "default": "normal", "levels": { "facile": { "ai": { "depth": 2, "mistakes": 0.5, "spread": 4, "safe": false } }, "normal": { "ai": { "mistakes": 0.3 } }, "avance": {} } }
}
```

## Champs

| Champ | Obligatoire | Description |
|---|:-:|---|
| `format` | oui | Toujours `"kzavo-game/1"`. |
| `id` | oui | Minuscules, chiffres, tirets. Unique dans le registre. |
| `version` | oui | Entier. À augmenter quand les règles changent : les anciennes sauvegardes sont alors refusées proprement. |
| `name`, `description` | **interdits** | Les textes vont dans `factory/locales` (`games.<id>.name`, `games.<id>.description`) ; la factory refuse une configuration qui en contient. |
| `category` | non | Familles du catalogue (`cartes`, `strategie`, `culture`…). |
| `players` | oui | `{ "min", "max" }`. |
| `modes` | non | Parmi `solo`, `local`, `online`. |
| `components` | oui | Composants génériques, dans l'ordre de création. Un composant qui en utilise un autre vient après lui (ex. `teams` avant `score`, `cards` avant une `grid` remplie de cartes). |
| `rules` | non | Règles spécialisées (`type` commençant par `rule.`). |
| `ai` | non | Réglages de l'IA (voir plus bas). |
| `difficulty` | non | Niveaux qui modifient la configuration. |
| `stages` | non | Niveaux à étapes, du plus facile au plus dur (voir plus bas). |

Chaque entrée de `components` ou `rules` : `{ "id": "nomLocal", "type": "typeDuModule", "options": { … } }`. L'`id` sert à nommer les actions (`board.place`) et à relier les modules entre eux (`"grid": "board"`).

## Niveaux de difficulté

Un niveau est une **retouche** fusionnée avec la configuration, pas une copie :

```json
"difficulty": {
  "default": "normal",
  "levels": {
    "facile":    { "components": { "timer": { "options": { "ms": 25000 } } }, "ai": { "accuracy": 0.4 } },
    "normal":    {},
    "difficile": { "rules": { "luck": { "options": { "holdAt": 25 } } } }
  }
}
```

## Niveaux à étapes

Les jeux qui se jouent niveau par niveau (Pousse-caisses, Relier les couleurs, Nonogramme,
Taquin, Gemmes) ont une liste `stages` : chaque niveau est une retouche, comme un niveau de difficulté,
avec en plus `tier` (palier affiché : `facile`, `normal`, `difficile`, `expert`) et `seed`
(graine fixe : le niveau se rejoue toujours à l'identique). Un niveau à étapes **remplace** la
difficulté : `registry.create(id, { stage: 3 })` joue le niveau 3 (`def.stage` vaut 3,
`def.difficulty` vaut `null`).

```json
"stages": [
  { "tier": "facile", "seed": 35, "rules": { "puzzle": { "options": { "size": 3, "moves": 30 } } } },
  { "tier": "facile", "components": { "board": { "options": { "generator": null, "rows": 7, "cols": 7, "layout": ["…"], "floor": ["…"] } } } }
]
```

La page de jeu affiche alors un choix « Niveau » à la place de la difficulté. Les niveaux réussis
(meilleures étoiles) sont gardés sur l'appareil (`localStorage`, clé `kzavo:stages:<id>`) ; le
niveau qui suit le plus haut réussi est ouvert, les suivants restent fermés. Après une victoire,
la carte de victoire propose « Niveau suivant ».

Les niveaux sont fabriqués et vérifiés par des scripts (rien n'est repris d'un recueil publié) :
`scripts/stages-push.mjs` (pièces et caisses, recherche à l'envers depuis la solution),
`scripts/stages-flow.mjs` (grilles à solution unique), `scripts/stages-nonogram.mjs` (dessins
originaux résolus ligne par ligne), `scripts/stages-taquin.mjs` (mélanges de difficulté
croissante), `scripts/stages-gems.mjs` (objectifs calibrés sur l'IA, plateau de départ gagnable). `tests/niveaux.test.js` rejoue chaque niveau.

## Contenus externes

Une option peut pointer vers un contenu enregistré dans le registre : `"bank": "$content:culture-generale"` charge `content/culture-generale.json`. Les mêmes composants servent ainsi plusieurs jeux (Quiz éclair et Capitales en équipes).

Un contenu ne contient que la structure, par exemple `{ "id": "cap-01", "theme": "oceania", "choices": 4, "answer": 0 }`. La bonne réponse est définie **une seule fois**, quelle que soit la langue ; les textes sont dans la section `questions` des catalogues : `"cap-01": { "q": "Capitale de l'Australie ?", "choices": ["Canberra", "Sydney", "Melbourne", "Perth"] }`.

## Textes et langues

| Où | Quoi |
|---|---|
| `locales/<langue>.js` → `games` | Nom et description de chaque jeu. Le registre refuse un jeu sans nom dans l'une des langues. |
| `locales/<langue>.js` → `questions` | Énoncés et propositions, dans l'ordre d'origine. |
| `locales/<langue>.js` → `strings` | Libellés, statuts, actions, erreurs (`error.*`), thèmes (`theme.*`), difficultés (`difficulty.*`), équipes (`team.*`), rangs de cartes (`card.rank.*`). |

Les modules ne renvoient que des clés : une action refusée donne `{ code, key, params }` (ex. `{ code: "INVALID", key: "error.grid.taken" }`), que le renderer traduit. Les paramètres s'écrivent `{nom}`, comme dans `i18n.js` à la racine de KZAVO. Les tests `tests/i18n.test.js` vérifient que les cinq langues ont les mêmes clés et paramètres, et qu'aucun texte n'est écrit en dur dans le moteur, les composants, les règles ou les renderers.

Ajouter une langue : copier `locales/fr.js`, traduire les valeurs en gardant clés et paramètres, l'ajouter dans `locales/index.js`.

## Référence des composants v1

| Type | Options principales | Actions | Événements émis |
|---|---|---|---|
| `turns` | `start` (`first`, `random`), `direction` | — | — |
| `grid` | `rows`, `cols`, `gravity` (`null`, `down`), `allowPlace`, `endTurnOnPlace`, `fill: { from, faceDown }`, `lineLength` (heuristique IA) | `place { row, col }` ou `{ col }` | `grid.placed` |
| `cards` | `deck` (`standard52`, `{ suits, ranks }`, `{ pairsOf }`, `{ items }`), `copies`, `shuffle`, `deal` (nombre ou `{ "2": 7, "default": 5 }`), `flipToDiscard`, `reshuffleDiscard`, `drawAction`, `playAction`, `maxDrawsPerTurn`, `endTurnOnPlay` | `draw`, `play { card }` | `cards.drawn`, `cards.played`, `cards.reshuffled` |
| `dice` | `count`, `sides`, `maxRolls`, `allowKeep` | `roll { keep? }` | `dice.rolled` |
| `score` | `initial`, `teams` (id du composant équipes) | — | `score.changed` |
| `teams` | `teams: [{ id }]` (nom affiché : clé `team.<id>`), `assign` (`alternate`, `explicit`) | — | — |
| `timer` | `ms`, `startOn`, `stopOn`, `onExpire` (`event`, `endTurn`), `off` (partie sans chrono) | — | `timer.expired` |
| `questions` | `bank` (`{ id, theme, choices, answer }`), `count`, `shuffle`, `shuffleChoices`, `mode` (`all`, `turns`), `points`, `speedBonus`, `score`, `timer` | `answer { choice, q? }` | `questions.answered`, `questions.next`, `questions.exhausted` |
| `victory` | `conditions: [...]` | — | — |
| `words` | `bank` (`"$content:words-{lang}"`), `source` (`themes`, `five`), `themes`, `custom`, `letters`, `minLength`, `maxLength`, `count` | — | — |
| `entry` | `keys` (`letters`, `digits` ou liste), `words`, `length`, `maxLength`, `autoSubmit` | `key { key }`, `erase`, `submit` | `entry.submitted` |

`questions` accepte aussi `generator` (`{ "kind": "arith" | "sequence", … }`, avec `count`) et des questions à indices (`clues` dans le contenu, `clueMs`).

### Réglages des joueurs

Une entrée de `components` peut lister `"settings": ["themes", "custom"]` : seules ces options peuvent être changées par le joueur avant la partie (`registry.create(id, { overrides: { words: { themes: ["animals"] } } })`). Tout autre réglage est refusé. La langue de la partie se passe avec `lang`.

### Conditions de victoire

| `kind` | Paramètres | Effet |
|---|---|---|
| `line` | `grid`, `length` | Le joueur qui aligne gagne. |
| `boardFull` | `grid`, `result` | Grille pleine (`draw` par défaut). |
| `gridCleared` | `grid`, `result` | Grille vide (`highestScore` par défaut). |
| `scoreAtLeast` | `score`, `value` | Premier à atteindre la valeur. |
| `emptyHand` | `cards` | Premier à vider sa main. |
| `exhausted` | `questions`, `result` | Plus de question. |
| `finished` | `module`, `result` | La règle `module` annonce la fin (`api.finished()`) et peut donner le résultat (`api.outcome()`, défaite en solo comprise). |
| `roundLimit` | `turns`, `rounds`, `result` | Limite de manches dépassée. |

### Règles v1

| Type | Options | Actions | Répond aux points d'extension |
|---|---|---|---|
| `rule.shedding` | `cards`, `wildRank`, `suits` | `pass` | `cards.canPlay`, `cards.playVariants`, `ai.choose` |
| `rule.push-your-luck` | `dice`, `score`, `bustOn`, `holdAt`, `target` | `hold` | `ai.choose` |
| `rule.pairs` | `grid`, `score`, `matchBy` | `flip { row, col }` | — |
| `rule.hangman` | `words`, `entry`, `score`, `maxErrors`, `rounds`, `bonus` | — | `entry.keys`, `ai.choose` |
| `rule.mystery-word` | `words`, `entry`, `maxTries` | — | `entry.keys`, `ai.choose` |
| `rule.anagram` | `words`, `entry`, `score`, `timer`, `points`, `speedBonus` | `pass` | `entry.keys`, `entry.check`, `ai.choose` |
| `rule.word-search` | `words`, `score`, `rows`, `cols`, `count`, `directions` | `tap { row, col }` | `ai.choose` |
| `rule.clue-rounds` | `words`, `score`, `timer`, `skipPenalty`, `holder` (`giver`, `guesser`), `perTurn` (cartes par tour sans chrono, 5) | `start`, `found`, `skip` | — |
| `rule.secret-role` | `words` | `seen`, `vote { target? }` | — |
| `rule.higher-lower` | `entry`, `min`, `max`, `maxTries` | — | `entry.check`, `ai.choose` |
| `rule.code-breaker` | `entry`, `colors`, `length`, `repeats`, `maxTries` | — | `entry.keys`, `ai.choose` |
| `rule.minesweeper` | `rows`, `cols`, `mines` | `reveal { row, col }`, `flag { row, col }`, `mode` | `ai.choose` |
| `rule.sliding` | `size`, `moves` | `move { index }` | `ai.choose` |

## Réglages de l'IA

| `strategy` | Pour | Paramètres |
|---|---|---|
| `random` | tout jeu | — |
| `greedy` | tout jeu ayant une heuristique | — |
| `minimax` | deux joueurs à tour de rôle, information complète | `depth` |
| `skill` | quiz, adresse | `accuracy` (0 à 1) |
| `rule` | jeux dont la règle fournit `ai.choose` | options de la règle (ex. `holdAt`) |

## Validation

La factory refuse une configuration invalide avec la liste complète des problèmes, par exemple :

```
Configuration « essai » invalide :
- id : lettres minuscules, chiffres et tirets
- components.board : id en double
- components.x : type inconnu « inconnu »
- un composant victory est requis
```

## Ajouter une règle quand le JSON ne suffit pas

1. Écrire un module `rules/ma-regle.js` avec l'interface décrite dans [03-architecture.md](03-architecture.md) (type `rule.ma-regle`).
2. L'ajouter à `components/index.js`, ou appeler `registry.registerModule(module)`.
3. Le référencer dans `rules` du JSON.

Le moteur n'est jamais modifié. Le test « ajouter un jeu avec une nouvelle règle » le vérifie avec Nim.

## Réglage « Chrono » (jeux sans temps)

Tout jeu chronométré propose dans sa fiche Réglages un choix **Chrono : Activé / Désactivé**. Une brique déclare qu'elle sait se jouer sans temps avec `untimed: { option }` (et cette option dans `pageOptions`) ; la page de jeu (`untimedModules()` dans `play/play.js`) met alors l'option à `true` quand le chrono est désactivé :

- `timer` (`off`) : le chrono ne part jamais, rien n'expire, pas de bonus de rapidité ; l'écran « Prêt à jouer ? » n'apparaît pas.
- `rule.word-series` (`untimed`, Passe-mots et Mime) : pas de décompte « 3, 2, 1 » ni de chrono ; un mot passé est perdu (il ne revient pas) et la série finit quand chaque mot est trouvé ou passé. La durée du chrono disparaît des réglages (`clock: true` dans `settingsSpec`).
- `rule.clue-rounds` (Fais deviner, Qui suis-je ?) suit le chrono du jeu : sans chrono, un tour s'arrête après `perTurn` cartes.

Les jeux de vitesse en temps réel (Course de frappe, Réflexes, Serpent…) n'ont pas ce réglage : le temps y est le jeu. `tests/sans-chrono.test.js` vérifie que chaque jeu concerné va jusqu'au bout sans chrono.
