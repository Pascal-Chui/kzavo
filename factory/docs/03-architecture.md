# Architecture technique de la Game Factory

## 1. L'idée en une image

Pense à une boîte de briques de construction. Chaque brique fait **une seule chose** (un paquet de cartes, une grille, un chrono, un score). Un jeu n'est pas un programme écrit de zéro : c'est un **plan de montage** (un fichier JSON) qui dit quelles briques prendre, comment les régler et comment elles se branchent.

C'est le principe de Gumloop appliqué aux jeux : des blocs indépendants, reliés entre eux, que l'on assemble sans réécrire l'outil.

```
                 games/morpion.json  (plan de montage)
                          │
                          ▼
   ┌──────────── Game Factory ─────────────┐      Game Registry
   │ valide la config, applique la          │◀──── catalogue des jeux,
   │ difficulté, injecte les contenus,      │      modules et contenus
   │ règle les options par défaut           │
   └───────────────────┬───────────────────┘
                       ▼
   ┌──────────────── Game Engine ──────────────────────────────┐
   │  État JSON pur  ◀── step(action) ──  actions des joueurs   │
   │  { meta, rng, c: { turns, board, victory, … } }            │
   │                                                            │
   │  Modules branchés :  turns ─ grid ─ victory ─ rule.*       │
   │  reliés par : événements · API · points d'extension        │
   └───────┬────────────────────┬───────────────────┬──────────┘
           ▼                    ▼                   ▼
     view(joueur)          save()/restore()     legalActions()
           │                    │                   │
     Game Renderer         sauvegarde,          IA générique,
     (texte, DOM…)         synchro en ligne      aide de jeu
```

**À quoi ça sert** : chaque nouvelle brique augmente le nombre de jeux que KZAVO peut produire, et chaque service du moteur (sauvegarde, rejeu, IA, multijoueur) profite immédiatement à tous les jeux.

## 2. Les neuf parties demandées

| Partie | Rôle | Où |
|---|---|---|
| **Game Engine** | Moteur générique : applique les actions, gère les événements, la fin de tour, la victoire. Ne contient aucune règle de jeu. | `engine/engine.js` |
| **Game Components** | Briques réutilisables : tours, grille, cartes, dés, score, équipes, chrono, questions, victoire, IA. | `components/` |
| **Game Rules** | Règles spécialisées, quand le paramétrage ne suffit pas (Huit américain, Cochon, Paires). Même interface que les composants. | `rules/` |
| **Game Factory** | Transforme une configuration JSON en partie jouable. | `factory/factory.js` |
| **Game Registry** | Catalogue des jeux, des modules et des contenus ; filtres par catégorie, joueurs, mode. | `factory/registry.js` |
| **Game Config** | Format déclaratif `kzavo-game/1`, sans aucun texte affiché. | `games/*.json`, [05-format-configuration.md](05-format-configuration.md) |
| **Textes (i18n)** | Catalogues fr, en, es, pt, it et traducteur, séparés du moteur. | `locales/`, `i18n/translator.js` |
| **Game State** | Objet JSON pur, copié à chaque action ; aléatoire et temps inclus. | `engine/engine.js`, `engine/rng.js` |
| **Game Renderer** | Dessine la vue d'un joueur, sans jamais toucher à l'état. Deux renderers génériques prouvent l'indépendance : texte (terminal) et DOM (banc d'essai). | `renderer/text.js`, `playground/` |
| **Game Tests** | Tests déterministes (graines fixes) de chaque brique et de chaque jeu. | `tests/` |

## 3. Vocabulaire

- **Module** : brique branchée dans un jeu. Un *composant* est générique (`grid`), une *règle* est propre à une famille de jeux (`rule.shedding`). Le moteur les traite de la même façon.
- **Tranche d'état** : la partie de l'état qui appartient à un module (`state.c.board`).
- **Action** : ce qu'un joueur fait, par exemple `{ type: "board.place", player: "p1", payload: { col: 3 } }`. Le type se lit « module.verbe ».
- **Événement** : ce qui vient de se passer, diffusé à tous les modules (`grid.placed`, `turn.start`, `timer.expired`).
- **API** : fonctions qu'un module offre aux autres (`ctx.api("board").findLine(4)`).
- **Point d'extension (policy)** : question posée par un composant, à laquelle une règle peut répondre (« cette carte peut-elle être jouée ? »).
- **Vue** : ce qu'un joueur a le droit de voir (sa main, mais pas celle des autres).

## 4. Le trajet d'une action

```
action ─▶ 1. horloge : si `at` est fourni, le temps avance (le chrono peut expirer)
         2. qui ? joueur connu, et c'est bien son tour (sauf action simultanée)
         3. validate()  → refus avec message clair, état inchangé
         4. apply()     → modifie la copie de l'état, émet des événements
         5. événements  → chaque module peut réagir (une règle, le score, le chrono…)
         6. victoire ?  → les conditions sont vérifiées
         7. fin de tour → turn.end, joueur suivant, turn.start, victoire ?
         ─▶ nouvel état (ou erreur, et l'ancien état reste intact)
```

`step()` est une fonction **pure** : elle ne modifie jamais l'état reçu. C'est ce qui rend possibles l'IA (simuler des coups), le rejeu et la synchronisation.

## 5. L'interface d'un module

Tout est facultatif sauf `type`.

| Champ | Rôle |
|---|---|
| `type` | Nom unique (`grid`, `rule.pairs`). |
| `defaults`, `validateOptions(o)` | Options par défaut et contrôle des options du JSON. |
| `setup(ctx)` | Crée la tranche d'état initiale. |
| `actions.verbe` | `{ turn, validate(ctx, a), apply(ctx, a), enumerate(ctx, joueur) }`. `turn` vaut `true` (il faut que ce soit ton tour), `false` (action simultanée) ou une fonction. `enumerate` liste les coups possibles (IA, aide). |
| `on["événement"]`, `onEvent(ctx, ev)` | Réactions aux événements. |
| `policies["nom"]` | Réponses aux points d'extension. |
| `api(ctx)` | Fonctions offertes aux autres modules. |
| `view(ctx, joueur)` | Ce que voit ce joueur (information cachée). |
| `checkEnd(ctx)` | Fin de partie : `{ winners, draw, reason }`. |
| `evaluate(ctx, joueur)` | Heuristique pour l'IA (plus c'est grand, mieux c'est pour ce joueur). |

Le `ctx` donné à chaque fonction expose : `slice` (sa tranche), `options`, `players`, `now`, `rng`, `emit`, `api`, `policy`, `current`, `endTurn`, `end`.

## 6. Trois façons de brancher les briques

1. **API directe** quand un module a besoin d'un autre : la victoire demande `findLine` à la grille.
2. **Événements** quand un module annonce un fait : les dés émettent `dice.rolled`, la règle du Cochon décide si le tour est perdu.
3. **Points d'extension** quand un composant générique doit déléguer une décision : les cartes demandent `cards.canPlay`, la règle du Huit américain répond.

Résultat : le composant `cards` ne connaît aucun jeu de cartes, et la règle du Huit américain ne contient que ce qui lui est propre (47 lignes).

## 7. Déterminisme : aléatoire et temps

- **Aléatoire** : un générateur à graine (`mulberry32`) dont l'état est stocké dans `state.rng`. Même graine + mêmes actions = même partie.
- **Temps** : le moteur ne lit jamais l'horloge du système. Le temps entre par le champ `at` des actions (ms) ou par des actions système `@tick` envoyées par l'hôte. Les chronos sont donc testables à la milliseconde près.

## 8. Ce qui est prévu sans dépendance lourde

| Besoin | Ce que la v1 fournit | Suite prévue |
|---|---|---|
| **Sauvegarde** | `game.save()` stocke graine, joueurs et actions ; `restore()` rejoue et vérifie l'empreinte. Une sauvegarde d'une autre version est refusée. | Instantanés pour les longues parties ; migration de versions. |
| **Multijoueur** | `engine/sync.js` : échange des actions et vérification d'empreinte (lockstep), transport en mémoire pour les tests. | Serveur faisant autorité qui garde l'état et n'envoie que les vues (nécessaire pour les cartes cachées entre inconnus). Le transport (WebSocket…) reste hors du moteur. |
| **Internationalisation** | Aucun texte dans le moteur, les composants, les règles, les configurations ni les contenus. Les modules renvoient des clés (`error.grid.taken`) ; cinq catalogues (fr, en, es, pt, it) dans `factory/locales`, mêmes conventions que `i18n.js` de KZAVO ; `registry.list({ lang })`, `registry.translator(lang)`. | Fusionner ces catalogues avec ceux de l'interface lors de l'intégration ; valider l'affichage de droite à gauche. |
| **Mobile** | Aucune dépendance au DOM dans le moteur ; `legalActions()` donne au renderer les zones jouables (utile pour de grosses cibles tactiles). | Renderer DOM tactile intégré à l'interface KZAVO. |
| **IA** | Stratégies génériques : hasard, gloutonne, minimax alpha-bêta, « compétence » (quiz), ou stratégie fournie par la règle. | Heuristiques par famille, état mutable pour les plateaux exigeants. |

## 9. Intégration future avec l'interface KZAVO

Rien n'a été modifié dans l'interface actuelle. Le jour de l'intégration, l'interface n'a besoin que de quatre appels :

```js
registry.list({ category, players, mode, lang });   // remplir le catalogue
const game = registry.create(id, { players, difficulty, seed });
game.view(joueur);  game.legalActions(joueur);      // afficher et rendre cliquable
game.dispatch(action); game.subscribe(redessiner);  // jouer
```

## 10. Choix techniques

- **JavaScript moderne (modules ES), zéro dépendance** : comme le reste de KZAVO, aucun outil de build ni service payant. Node 20+ pour les tests (`node --test`), navigateurs récents pour l'exécution.
- **État copié à chaque action** (`structuredClone`) : simple et sûr. C'est la limite de performance connue pour l'IA sur grands plateaux (voir [06-preuve-de-concept.md](06-preuve-de-concept.md)).
- **Pas de schéma JSON externe** : la validation est écrite dans la factory et dans chaque module (`validateOptions`), avec des messages en français.

## 11. Ce qui est appris, ce qui reste à apprendre

- **Acquis** : assembler un jeu en JSON, ajouter un module sans toucher au moteur, garantir le déterminisme, cacher l'information par joueur, sauvegarder et rejouer, synchroniser deux appareils de confiance.
- **À construire** : les composants les plus rentables suivants (générateur d'énigmes, dictionnaire, médias, temps réel, plateaux-parcours), un serveur faisant autorité, un renderer DOM, et des IA plus fines. L'ordre est dans [07-feuille-de-route.md](07-feuille-de-route.md).
