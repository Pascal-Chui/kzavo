# Composants prioritaires

> Section « Calcul » générée par `npm run docs` ; l'interprétation est dans `docs/07-feuille-de-route.md`.

## Calcul

Méthode : on part des composants présents partout (`V`, `RNG`, `SV`, `NET`). À chaque étape, on ajoute le composant qui rend jouable le plus grand nombre de jeux supplémentaires (un jeu est « jouable » quand tous ses composants existent ; ses règles spécifiques restent à écrire). Les codes fournis par un même module sont construits ensemble. À égalité, on prend celui qui fait le plus avancer les jeux encore incomplets.

| Étape | Composant | Jeux débloqués | Jeux couverts (cumul) |
|:-:|---|:-:|:-:|
| 1 | `SC` Score | 0 | 0 |
| 2 | `G` Grille et cases + `PL` Placement sur une case + `PAT` Détection d'alignements et de motifs | 1 | 1 |
| 3 | `PC` Pièces et propriétaires + `MV` Déplacements déclaratifs | 2 | 3 |
| 4 | `TM` Chronomètre | 1 | 4 |
| 5 | `RT` Temps réel et réflexes | 2 | 6 |
| 6 | `CD` Cartes : paquet, zones, mains + `SH` Mélange et distribution | 2 | 8 |
| 7 | `T` Gestion des tours | 3 | 11 |
| 8 | `AI` IA adverse | 5 | 16 |
| 9 | `HID` Information cachée (vue par joueur) | 7 | 23 |
| 10 | `DF` Niveaux de difficulté | 5 | 28 |
| 11 | `GEN` Générateur de grilles et d'énigmes | 8 | 36 |
| 12 | `IN` Saisie et vérification de réponse | 4 | 40 |
| 13 | `Q` Questions et contenus | 8 | 48 |
| 14 | `MED` Médias (images, sons) | 9 | 57 |
| 15 | `W` Dictionnaire et validation de mots | 8 | 65 |
| 16 | `MLD` Combinaisons (suites, brelans…) | 3 | 68 |
| 17 | `VO` Vote | 3 | 71 |
| 18 | `DI` Dés | 2 | 73 |
| 19 | `P` Plateau-parcours (graphe de cases) | 8 | 81 |
| 20 | `R` Manches et phases | 3 | 84 |
| 21 | `BID` Enchères et mises | 3 | 87 |
| 22 | `TE` Équipes | 2 | 89 |
| 23 | `TR` Plis | 5 | 94 |
| 24 | `RO` Rôles secrets | 4 | 98 |
| 25 | `DR` Dessin libre | 2 | 100 |

## Couverture de la bibliothèque v1

Avec les composants livrés en v1, **57 jeux sur 100** ont tous leurs composants disponibles (règles spécifiques à écrire pour certains) :

- Sudoku
- Démineur
- Fusion de tuiles (type 2048)
- Taquin
- Nonogramme
- Code secret (type Mastermind)
- Pousse-caisses (type Sokoban)
- Relier les couleurs
- Alignement de gemmes (match-3)
- Puzzle de blocs (placement)
- Mahjong solitaire
- Énigmes de déduction
- Paires (memory)
- Échecs
- Dames
- Morpion
- Alignement 4 (gravité)
- Gomoku (cinq en ligne)
- Reversi
- Go
- Bataille navale
- Nim (allumettes)
- Pipopipette (points et carrés)
- Pose de tuiles
- Solitaire (Klondike)
- Cellules libres (FreeCell)
- Araignée (Spider)
- Bataille
- Huit américain
- Speed (vitesse)
- Bataille corse
- Menteur (bluff)
- Vrai ou faux
- Capitales du monde
- Quiz à paliers
- Frise chronologique
- Pendu
- Mot mystère (cinq lettres)
- Mots croisés
- Mots mêlés
- Mots sur plateau
- Grille de lettres (type Boggle)
- Anagrammes
- Groupes de mots
- Atteindre la cible (calcul)
- Calcul mental chrono
- Faire 24
- Calcudoku (cages arithmétiques)
- Plus ou moins
- Action ou vérité
- Devinettes et énigmes
- Qui suis-je ?
- Test de réflexes
- Course de frappe
- Serpent
- Attrape le totem
- Cochon (stop ou encore)

## Ordre conseillé après la v1

Même calcul, en partant des composants déjà livrés :

| Étape | Composant | Jeux débloqués | Jeux couverts (cumul) |
|:-:|---|:-:|:-:|
| 1 | `P` Plateau-parcours (graphe de cases) | 9 | 66 |
| 2 | `MED` Médias (images, sons) | 9 | 75 |
| 3 | `MLD` Combinaisons (suites, brelans…) | 4 | 79 |
| 4 | `R` Manches et phases | 4 | 83 |
| 5 | `BID` Enchères et mises | 3 | 86 |
| 6 | `TR` Plis | 5 | 91 |
| 7 | `VO` Vote | 3 | 94 |
| 8 | `RO` Rôles secrets | 4 | 98 |
| 9 | `DR` Dessin libre | 2 | 100 |

## Fréquence des composants

| Composant | Jeux |
|---|:-:|
| `SC` Score | 58 |
| `T` Gestion des tours | 49 |
| `AI` IA adverse | 41 |
| `CD` Cartes : paquet, zones, mains | 32 |
| `SH` Mélange et distribution | 32 |
| `TM` Chronomètre | 32 |
| `G` Grille et cases | 31 |
| `IN` Saisie et vérification de réponse | 29 |
| `HID` Information cachée (vue par joueur) | 26 |
| `DF` Niveaux de difficulté | 22 |
| `GEN` Générateur de grilles et d'énigmes | 20 |
| `Q` Questions et contenus | 18 |
| `PL` Placement sur une case | 17 |
| `MV` Déplacements déclaratifs | 16 |
| `R` Manches et phases | 12 |
| `PC` Pièces et propriétaires | 12 |
| `W` Dictionnaire et validation de mots | 12 |
| `DI` Dés | 11 |
| `P` Plateau-parcours (graphe de cases) | 9 |
| `PAT` Détection d'alignements et de motifs | 9 |
| `RT` Temps réel et réflexes | 9 |
| `MED` Médias (images, sons) | 9 |
| `TE` Équipes | 8 |
| `BID` Enchères et mises | 7 |
| `MLD` Combinaisons (suites, brelans…) | 7 |
| `VO` Vote | 6 |
| `RO` Rôles secrets | 5 |
| `TR` Plis | 5 |
| `DR` Dessin libre | 2 |
