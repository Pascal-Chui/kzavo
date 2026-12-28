# Quatrième vague : grilles logiques, calculs, mots et quiz, 11 jeux

Aucun jeu n'appelle une IA générative. Les énigmes sont générées dans le navigateur, et des solveurs vérifient qu'elles ont une solution. Les adversaires (calculs, frise, quiz) jouent avec des règles déterministes.

## Les jeux

| Jeu (identifiant) | Nom affiché (fr) | Joueurs | Briques | Code propre au jeu |
|---|---|:-:|---|---|
| sudoku | Sudoku | 1 | **puzzle** (générateur `sudoku`), score | aucun (JSON seul) |
| calcudoku | Calcudoku | 1 | **puzzle** (générateur `cages`), score | aucun (JSON seul) |
| nonogramme | Nonogramme | 1 | **puzzle** (générateur `nonogram`), score | aucun (JSON seul) |
| enigmes-logiques | Qui fait quoi ? | 1 | **puzzle** (générateur `deduction`), contenus par langue | aucun (JSON seul) |
| relier-couleurs | Relie les couleurs | 1 | score, générateur `flow` | `rules/flow.js` |
| atteindre-cible | Chasse au nombre | 1 à 4 | turns, timer, score, générateur `countdown` | `rules/combine.js` |
| faire-24 | Objectif 24 | 1 à 4 | **même règle** que Chasse au nombre, autre réglage | aucun (JSON seul) |
| groupes-mots | Quatre par quatre | 1 | score, contenus par langue | `rules/groups.js` |
| vrai-faux | Vrai ou faux | 1 à 8 | questions 1.1 (propositions communes), timer, score | aucun (JSON seul) |
| quiz-paliers | La grande échelle | 1 | score | `rules/ladder.js` |
| frise | Fil du temps | 1 à 8 | turns, score | `rules/timeline.js` |

**Six jeux n'ont aucune ligne de code propre.**

Les noms affichés évitent les marques : KenKen, Picross, Flow Free, Connections, 24 Game, Timeline et le format télévisé des « millions ».

## Fin de partie

- Les grilles en solo finissent gagnées : le score vaut 100 points, moins 10 % par indice et par erreur.
- En mode strict, elles finissent perdues au-delà des erreurs permises, et la solution est alors montrée.
- Les jeux à plusieurs (calculs, frise, vrai ou faux) donnent un gagnant ou une égalité au meilleur score.

La page de jeu enregistre donc toujours un état de fin et des points.

## Les briques

### `puzzle` : grille logique à remplir (`components/puzzle.js`)

Une grille à remplir où le joueur pose une valeur par case. La configuration du jeu choisit :
- le **générateur** (`sudoku`, `cages`, `nonogram`, `deduction`) et ses réglages : taille, nombre de chiffres donnés, taille des cages…
- le **mode** : libre (aucune aide), ou strict avec un nombre d'erreurs permises (une valeur fausse est alors refusée et comptée) ;
- le nombre d'**indices** : le jeu remplit une case juste.

La grille est gagnée dès qu'elle respecte toutes les contraintes, même si ce n'est pas la solution du générateur. Ainsi, un joueur n'est jamais pénalisé pour une autre bonne réponse. La déduction fait exception, car elle n'a qu'une solution.

### Générateurs (`generators/logic.js`, `generators/numbers.js`)

| Générateur | Construction | Garantie |
|---|---|---|
| **Sudoku** (6×6 ou 9×9) | grille pleine aléatoire, puis on retire des chiffres | solution unique, vérifiée par un solveur par contraintes (moins de 20 ms) |
| **Calcudoku** | carré latin aléatoire découpé en cages ; chaque cage reçoit une opération | solution unique, vérifiée et retentée au besoin |
| **Nonogramme** | image aléatoire | gardée seulement si elle se résout **ligne par ligne**, donc sans deviner |
| **Chemins de couleurs** | grille couverte de chemins d'au moins trois cases | toujours soluble |
| **Déduction** | solution tirée au hasard ; indices ajoutés jusqu'à l'unicité, puis élagués | solution unique ; au niveau difficile, aucun indice direct |
| **Tirages de nombres** | cible construite par un calcul sur les six nombres | toujours atteignable |
| **Objectif 24** | quatre nombres | une solution qui les utilise tous, vérifiée par recherche complète |

### Règles

- **`flow`** : une seule action, `step { color, cell }`, qui suffit au doigt comme au clavier.
  - Partir d'un point, avancer case par case, couper un autre chemin, raccourcir le sien.
  - Le rendu permet de glisser le doigt sur la grille.
- **`combine`** :
  - combiner deux nombres, annuler, proposer, passer ;
  - les points dépendent de l'écart à la cible ;
  - un tirage neuf à chaque tour ;
  - si le chrono expire, le meilleur nombre est proposé.
  - L'IA trouve la solution selon son adresse ; sinon elle s'approche de la cible calcul par calcul.
- **`groups`** :
  - seize mots et quatre groupes ;
  - l'avertissement « presque » quand trois mots sur quatre vont ensemble ;
  - un nombre d'erreurs limité.
  - Un mot affiché n'appartient jamais à deux des groupes tirés.
- **`ladder`** :
  - des questions de niveau croissant ;
  - deux jokers (retirer deux réponses, changer de question) ;
  - des paliers ;
  - la possibilité de s'arrêter avec ses gains.
- **`timeline`** :
  - placer un événement sur sa frise ;
  - un événement mal placé est défaussé, sa date révélée ;
  - le premier qui atteint l'objectif gagne ;
  - seul, on a un nombre de vies limité.
- **`questions` 1.1.0** : nouvelle option `labels`, des propositions communes à toutes les questions (Vrai / Faux). Le catalogue de langue ne contient alors que l'énoncé.

Briques réutilisées sans changement : `turns`, `score`, `timer`, `victory`, l'IA (`rule` et `skill`) et les niveaux de difficulté.

## Contenus, écrits pour chaque langue

- **Qui fait quoi ?** (`content/logic-<langue>.json`) : chaque langue a ses prénoms, ses villes, ses boissons et ses sports. Par exemple :
  - Lyon et la limonade en français ;
  - Sevilla, l'horchata et le pádel en espagnol ;
  - Recife, l'eau de coco et le cavaquinho en portugais ;
  - Torino et la spremuta en italien ;
  - Leeds et le cricket en anglais.
  
  Les phrases d'indices (« Léa boit du thé », « La personne qui a un chat ne boit pas de café ») sont construites avec des tournures écrites dans chaque langue.
- **Quatre par quatre** (`content/groups-<langue>.json`) : 15 à 16 groupes par langue, sur trois niveaux. Le niveau 3 repose sur des jeux de mots propres à la langue :
  - homophones « vèr » et « san » en français ;
  - mots qui précèdent *fly* ou *ball* en anglais ;
  - notes de musique cachées en espagnol, portugais et italien ;
  - prénoms qui sont aussi des noms communs.
  
  Le niveau 2 contient des références locales : fromages français, tapas, doces brésiliens et portugais, formats de pâtes, baraja española, carte napoletane.
- **Vrai ou faux** (30 affirmations), **La grande échelle** (30 questions sur trois niveaux), **Fil du temps** (40 événements datés, de la pyramide de Gizeh à l'euro) : les textes sont dans la section `questions` des cinq catalogues. Les faits sont les mêmes dans toutes les langues ; seule la rédaction change.

## Branchement au site

Les 11 jeux sont ajoutés à `site/games.json`, puis `npm run site` régénère le catalogue :
- 10 nouvelles fiches ;
- la fiche « Énigmes express » du site, qui existait déjà sans jeu, ouvre maintenant « Qui fait quoi ? ».

Aucun fichier du site hors de `factory/` n'a changé.

## Limites connues

- **Visuels sobres** : grilles et pavés numériques en CSS simple, couleurs de chemins sans motif (difficile pour les daltoniens ; les points restent annoncés au lecteur d'écran avec leur numéro de couleur).
- **Relie les couleurs** : la solution n'est pas forcément unique (toute solution valable est acceptée). Glisser le doigt a été testé seulement avec un faux document, pas sur un vrai téléphone.
- **Nonogramme** : les dessins sont aléatoires, ce ne sont pas de vraies images. Des motifs dessinés pourront être ajoutés comme contenus.
- **Banques de contenus encore petites** : 30 affirmations, 30 questions de paliers, 40 événements, 15 ou 16 groupes par langue. On voit vite les mêmes questions. Il faudra les enrichir, et faire relire les traductions par des locuteurs natifs.
- **Faits à vérifier par un humain** : les affirmations et les dates ont été rédigées avec soin, mais personne ne les a relues.
- **Matrice inchangée** : la vague 4 utilise des briques déjà comptées comme livrées (`GEN`, `Q`, `IN`, `TM`, `SC`). 02-matrice.md et matrice.csv ne changent donc pas. Seule la note du composant `GEN` a été complétée.

## Tests

`tests/vague4.test.js`, 21 tests :
- parties complètes à chaque niveau, seul et à plusieurs ;
- sauvegarde et rejeu ;
- rendu dans les cinq langues ;
- unicité des sudokus, des calcudokus et des énigmes de déduction ;
- solubilité ligne par ligne des nonogrammes et couverture des chemins ;
- cibles atteignables ;
- règles : mode strict, indices, points, chemins coupés, chrono, « presque », jokers, paliers, vies ;
- présence des contenus dans les cinq langues ;
- rendu DOM des 11 jeux.

Les deux tests de `tests/i18n.test.js` qui supposaient que tout contenu était une question à quatre propositions acceptent maintenant :
- les contenus écrits par langue ;
- les propositions communes (Vrai / Faux) ;
- les événements datés.

Ils vérifient toujours qu'aucun texte affiché n'est dans les fichiers de contenu communs.
