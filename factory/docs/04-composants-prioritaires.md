# Composants prioritaires

> Section « Calcul » générée par `npm run docs` ; l'interprétation est dans `docs/07-feuille-de-route.md`.

## Calcul

Méthode : on part des composants présents partout (`V`, `RNG`, `SV`, `NET`). À chaque étape, on ajoute le composant qui rend jouable le plus grand nombre de jeux supplémentaires (un jeu est « jouable » quand tous ses composants existent ; ses règles spécifiques restent à écrire). Les codes fournis par un même module sont construits ensemble. À égalité, on prend celui qui fait le plus avancer les jeux encore incomplets.

| Étape | Composant | Jeux débloqués | Jeux couverts (cumul) |
|:-:|---|:-:|:-:|
| 1 | `SC` Score | 0 | 0 |
| 2 | `G` Grille et cases + `PL` Placement sur une case + `PAT` Détection d'alignements et de motifs | 1 | 1 |
| 3 | `MV` Déplacements déclaratifs | 1 | 2 |
| 4 | `TM` Chronomètre | 1 | 3 |
| 5 | `RT` Temps réel et réflexes | 2 | 5 |
| 6 | `CD` Cartes : paquet, zones, mains + `SH` Mélange et distribution | 2 | 7 |
| 7 | `T` Gestion des tours | 3 | 10 |
| 8 | `AI` IA adverse | 4 | 14 |
| 9 | `HID` Information cachée (vue par joueur) | 7 | 21 |
| 10 | `DF` Niveaux de difficulté | 3 | 24 |
| 11 | `GEN` Générateur de grilles et d'énigmes | 7 | 31 |
| 12 | `PC` Pièces et propriétaires | 5 | 36 |
| 13 | `IN` Saisie et vérification de réponse | 4 | 40 |
| 14 | `Q` Questions et contenus | 8 | 48 |
| 15 | `MED` Médias (images, sons) | 9 | 57 |
| 16 | `W` Dictionnaire et validation de mots | 8 | 65 |
| 17 | `MLD` Combinaisons (suites, brelans…) | 3 | 68 |
| 18 | `VO` Vote | 3 | 71 |
| 19 | `DI` Dés | 2 | 73 |
| 20 | `P` Plateau-parcours (graphe de cases) | 8 | 81 |
| 21 | `R` Manches et phases | 3 | 84 |
| 22 | `BID` Enchères et mises | 3 | 87 |
| 23 | `TE` Équipes | 2 | 89 |
| 24 | `TR` Plis | 5 | 94 |
| 25 | `RO` Rôles secrets | 4 | 98 |
| 26 | `DR` Dessin libre | 2 | 100 |

## Couverture de la bibliothèque v1

Avec les composants livrés en v1, **40 jeux sur 100** ont tous leurs composants disponibles (règles spécifiques à écrire pour certains) :

- Sudoku
- Démineur
- Nonogramme
- Code secret (type Mastermind)
- Relier les couleurs
- Puzzle de blocs (placement)
- Énigmes de déduction
- Paires (memory)
- Morpion
- Alignement 4 (gravité)
- Gomoku (cinq en ligne)
- Reversi
- Go
- Bataille navale
- Pipopipette (points et carrés)
- Pose de tuiles
- Bataille
- Huit américain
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
- Cochon (stop ou encore)

## Ordre conseillé après la v1

Même calcul, en partant des composants déjà livrés :

| Étape | Composant | Jeux débloqués | Jeux couverts (cumul) |
|:-:|---|:-:|:-:|
| 1 | `MV` Déplacements déclaratifs | 6 | 46 |
| 2 | `RT` Temps réel et réflexes | 6 | 52 |
| 3 | `MED` Médias (images, sons) | 9 | 61 |
| 4 | `PC` Pièces et propriétaires | 5 | 66 |
| 5 | `P` Plateau-parcours (graphe de cases) | 9 | 75 |
| 6 | `MLD` Combinaisons (suites, brelans…) | 4 | 79 |
| 7 | `R` Manches et phases | 4 | 83 |
| 8 | `BID` Enchères et mises | 3 | 86 |
| 9 | `TR` Plis | 5 | 91 |
| 10 | `VO` Vote | 3 | 94 |
| 11 | `RO` Rôles secrets | 4 | 98 |
| 12 | `DR` Dessin libre | 2 | 100 |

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
