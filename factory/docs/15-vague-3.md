# Troisième vague : pièces et déplacements, 13 jeux

Comme la vague 2, cette vague n'appelle **aucune IA générative** : les adversaires utilisent des recherches déterministes (alpha-bêta, solveur exact, heuristiques), exécutées dans le navigateur.

## Les jeux

| Jeu | Joueurs | Briques | Code propre au jeu |
|---|:-:|---|---|
| Dames | 1 à 2 | **board**, turns, victory | aucun (JSON seul) |
| Échecs | 1 à 2 | **board** (roi, roque, prise en passant, promotion) | aucun (JSON seul) |
| Pousse-caisses | 1 | **board** (poussée, cases cibles, annulation), générateur `push` | aucun (JSON seul) |
| Reversi | 1 à 2 | grid 1.1 (position initiale), turns | `rules/flank.js` |
| Go (9×9) | 1 à 2 | grid 1.1 (style pierres), turns | `rules/surround.js` |
| Nim | 1 à 2 | turns | `rules/heaps.js` |
| Awalé | 1 à 2 | turns, score | `rules/sowing.js` |
| Bataille navale | 1 à 2 | turns, vue cachée, générateur `fleet` | `rules/fleet.js` |
| Pipopipette | 1 à 4 | turns, score | `rules/dots.js` |
| Fusion de tuiles | 1 | score | `rules/tilt.js` |
| Gemmes | 1 | score, générateur `gemGrid` | `rules/match.js` |
| Blocs | 1 | score | `rules/blocks.js` |
| Mahjong solitaire | 1 | générateur `tileStacks` | `rules/tile-pairs.js` |

Trois jeux n'ont **aucune ligne de code propre** : les dames, les échecs et le pousse-caisses ne sont que des JSON qui décrivent leurs pièces et leurs déplacements.

Tous ont trois niveaux (facile, normal, difficile), se jouent en solo contre l'IA ou à deux sur le même appareil quand ça a un sens, et se terminent par un état clair (gagnant, égalité ou score) que la page de jeu enregistre.

## La brique `board` (pièces et déplacements déclaratifs)

`components/board.js` couvre les codes `PC` et `MV` de la matrice. Un plateau se décrit par :

- une **disposition** en texte (`layout`) et sa légende (`legend`) qui associe une lettre à un type de pièce et à un joueur ;
- des **types de pièces** : valeur (pour l'IA), roi (`royal`), promotion, et une liste de **déplacements** `{ dirs, range, firstRange, mode }`. `mode` vaut `move`, `capture`, `both`, `jump` (prise par saut) ou `push` (pousser une caisse). `range: 0` = portée illimitée ;
- des **règles générales** : prise obligatoire, prises en chaîne, échec au roi, roque, prise en passant, nulle après N coups sans prise, nulle par matériel insuffisant, sol (murs, cibles), objectif solo, limite de coups, annulation.

L'IA est intégrée : une recherche alpha-bêta (négamax) avec profondeur et bruit réglables par niveau, qui ne recopie pas l'état du moteur à chaque coup simulé. Aux échecs elle cherche en « pseudo-légal » et traite la prise du roi comme une victoire, ce qui la rend dix fois plus rapide. Mesures sur PC : moins de 0,5 s par coup au niveau difficile pour les dames, les échecs, le reversi et l'awalé.

## Les autres briques

- **`grid` 1.1.0** : position initiale (`initial`) et style « pierres » (`style: "stones"`). Une règle peut maintenant refuser une case (`grid.allow`) : c'est ce qui fait le Reversi et le Go sans réécrire la grille.
- **`generators/boards.js`** : niveaux de pousse-caisses construits à l'envers (en tirant les caisses) puis résolus exactement pour garder le plus difficile ; flotte sans contact ; grille de gemmes sans alignement de départ ; piles de tuiles **toujours solubles** (construites par simulation de retrait).
- **Dix règles** (`rules/`) avec leur manifeste dans `library/components/` : `flank`, `surround`, `heaps`, `sowing`, `fleet`, `dots`, `tilt`, `match`, `blocks`, `tile-pairs`.
- **Rendu** : `renderer/boards.js` (DOM tactile : sélection en deux temps, glisser du doigt et flèches pour la fusion de tuiles) et `renderer/boards-text.js` (rendu texte et descriptions pour lecteur d'écran). Les styles sont dans `play/play.css`.

Briques réutilisées sans changement : `turns`, `score`, `victory`, l'IA de `components/ai.js` (minimax et stratégie « rule »), les niveaux de difficulté.

## Branchement au site

Les 13 jeux sont ajoutés à `site/games.json` (puis `npm run site`). Le site avait déjà des fiches « Échecs » et « Dames » sans jeu : elles ouvrent maintenant les jeux de la factory, comme « Puissance 4 » ouvre Alignement 4. Les 11 autres jeux ont une nouvelle fiche. Aucun fichier du site hors de `factory/` n'a changé.

## Limites connues

- **Visuels provisoires** : les pièces et les gemmes sont des caractères Unicode, les tuiles de mahjong des symboles simples. À remplacer par de vrais dessins plus tard.
- **Dames** : la règle de la prise majoritaire (obligation de prendre le plus de pièces) n'est pas appliquée ; seule la prise est obligatoire.
- **Échecs** : pas de nulle par triple répétition ; la nulle par 50 coups et par matériel insuffisant (roi contre roi) sont gérées. L'IA est de niveau débutant à moyen.
- **Go** : 9×9 seulement, IA heuristique (pas de Monte-Carlo) ; score par territoire + komi.
- **Atelier** : les nouvelles briques n'ont pas reçu de nouvelles « fonctions » dans `builder/features.js` (cela aurait obligé à régénérer la copie dans `supabase/functions/_shared`) ; leurs manifestes utilisent les fonctions existantes.

## Ce qui n'a pas été vérifié

- Aucun essai dans un vrai navigateur ni sur un vrai téléphone : le rendu DOM est testé avec un faux DOM (dessin des 13 jeux, sélection en deux temps).
- Les vitesses de l'IA sont mesurées sur PC ; un téléphone d'entrée de gamme peut être 3 à 5 fois plus lent.
- Les traductions (es, pt, it) n'ont pas été relues par des locuteurs natifs.

## Tests

`tests/vague3.test.js` : parties complètes à tous les niveaux, sauvegarde et rejeu, rendu texte dans les cinq langues, cas de règles (mat du berger, roque, prise en passant, promotion, pat ; prise obligatoire et en chaîne aux dames ; suicide et ko au go ; grand chelem à l'awalé…), solubilité des générateurs, rendu DOM.
