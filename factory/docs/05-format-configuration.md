# Format de configuration `kzavo-game/1`

Un jeu = un fichier JSON dans `games/`. Il décrit **quoi assembler** ; le code n'est nécessaire que pour une règle vraiment nouvelle.

## Exemple complet : Morpion (aucune ligne de code)

```json
{
  "format": "kzavo-game/1",
  "id": "morpion",
  "version": 1,
  "name": { "fr": "Morpion", "en": "Tic-tac-toe" },
  "description": { "fr": "Aligne trois symboles…", "en": "Get three in a row…" },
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
  "difficulty": { "default": "imbattable", "levels": { "facile": { "ai": { "strategy": "random" } }, "imbattable": {} } }
}
```

## Champs

| Champ | Obligatoire | Description |
|---|:-:|---|
| `format` | oui | Toujours `"kzavo-game/1"`. |
| `id` | oui | Minuscules, chiffres, tirets. Unique dans le registre. |
| `version` | oui | Entier. À augmenter quand les règles changent : les anciennes sauvegardes sont alors refusées proprement. |
| `name`, `description` | `name.fr` oui | Textes traduits `{ "fr": …, "en": … }`. |
| `category` | non | Familles du catalogue (`cartes`, `strategie`, `culture`…). |
| `players` | oui | `{ "min", "max" }`. |
| `modes` | non | Parmi `solo`, `local`, `online`. |
| `components` | oui | Composants génériques, dans l'ordre de création. Un composant qui en utilise un autre vient après lui (ex. `teams` avant `score`, `cards` avant une `grid` remplie de cartes). |
| `rules` | non | Règles spécialisées (`type` commençant par `rule.`). |
| `ai` | non | Réglages de l'IA (voir plus bas). |
| `difficulty` | non | Niveaux qui modifient la configuration. |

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

## Contenus externes

Une option peut pointer vers un contenu enregistré dans le registre : `"bank": "$content:culture-generale"` charge `content/culture-generale.json`. Les mêmes composants servent ainsi plusieurs jeux (Quiz éclair et Capitales en équipes).

## Référence des composants v1

| Type | Options principales | Actions | Événements émis |
|---|---|---|---|
| `turns` | `start` (`first`, `random`), `direction` | — | — |
| `grid` | `rows`, `cols`, `gravity` (`null`, `down`), `allowPlace`, `endTurnOnPlace`, `fill: { from, faceDown }`, `lineLength` (heuristique IA) | `place { row, col }` ou `{ col }` | `grid.placed` |
| `cards` | `deck` (`standard52`, `{ suits, ranks }`, `{ pairsOf }`, `{ items }`), `copies`, `shuffle`, `deal` (nombre ou `{ "2": 7, "default": 5 }`), `flipToDiscard`, `reshuffleDiscard`, `drawAction`, `playAction`, `maxDrawsPerTurn`, `endTurnOnPlay` | `draw`, `play { card }` | `cards.drawn`, `cards.played`, `cards.reshuffled` |
| `dice` | `count`, `sides`, `maxRolls`, `allowKeep` | `roll { keep? }` | `dice.rolled` |
| `score` | `initial`, `teams` (id du composant équipes) | — | `score.changed` |
| `teams` | `teams: [{ id, name }]`, `assign` (`alternate`, `explicit`) | — | — |
| `timer` | `ms`, `startOn`, `stopOn`, `onExpire` (`event`, `endTurn`) | — | `timer.expired` |
| `questions` | `bank`, `count`, `shuffle`, `shuffleChoices`, `mode` (`all`, `turns`), `points`, `speedBonus`, `score`, `timer` | `answer { choice, q? }` | `questions.answered`, `questions.next`, `questions.exhausted` |
| `victory` | `conditions: [...]` | — | — |

### Conditions de victoire

| `kind` | Paramètres | Effet |
|---|---|---|
| `line` | `grid`, `length` | Le joueur qui aligne gagne. |
| `boardFull` | `grid`, `result` | Grille pleine (`draw` par défaut). |
| `gridCleared` | `grid`, `result` | Grille vide (`highestScore` par défaut). |
| `scoreAtLeast` | `score`, `value` | Premier à atteindre la valeur. |
| `emptyHand` | `cards` | Premier à vider sa main. |
| `exhausted` | `questions`, `result` | Plus de question. |
| `roundLimit` | `turns`, `rounds`, `result` | Limite de manches dépassée. |

### Règles v1

| Type | Options | Actions | Répond aux points d'extension |
|---|---|---|---|
| `rule.shedding` | `cards`, `wildRank`, `suits` | `pass` | `cards.canPlay`, `cards.playVariants`, `ai.choose` |
| `rule.push-your-luck` | `dice`, `score`, `bustOn`, `holdAt`, `target` | `hold` | `ai.choose` |
| `rule.pairs` | `grid`, `score`, `matchBy` | `flip { row, col }` | — |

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
