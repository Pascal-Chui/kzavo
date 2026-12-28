# Composants prioritaires

> Section « Calcul » générée par `npm run docs` ; l'interprétation est dans `docs/07-feuille-de-route.md`.

## Calcul

Méthode : on part des composants présents partout (`V`, `RNG`, `SV`, `NET`). À chaque étape, on ajoute le composant qui rend jouable le plus grand nombre de jeux supplémentaires (un jeu est « jouable » quand tous ses composants existent ; ses règles spécifiques restent à écrire). Les codes fournis par un même module sont construits ensemble. À égalité, on prend celui qui fait le plus avancer les jeux encore incomplets.

| Étape | Composant | Jeux débloqués | Jeux couverts (cumul) |
|:-:|---|:-:|:-:|
| 1 | `SC` Score | 0 | 0 |
| 2 | `Q` Questions et contenus + `IN` Saisie et vérification de réponse | 1 | 1 |
| 3 | `TM` Chronomètre | 2 | 3 |
| 4 | `G` Grille et cases + `PL` Placement sur une case + `PAT` Détection d'alignements et de motifs | 2 | 5 |
| 5 | `DF` Niveaux de difficulté | 2 | 7 |
| 6 | `GEN` Générateur de grilles et d'énigmes | 8 | 15 |
| 7 | `W` Dictionnaire et validation de mots | 6 | 21 |
| 8 | `MED` Médias (images, sons) | 5 | 26 |
| 9 | `RT` Temps réel et réflexes | 4 | 30 |
| 10 | `MV` Déplacements déclaratifs | 4 | 34 |
| 11 | `CD` Cartes : paquet, zones, mains + `SH` Mélange et distribution | 3 | 37 |
| 12 | `T` Gestion des tours | 5 | 42 |
| 13 | `AI` IA adverse | 9 | 51 |
| 14 | `HID` Information cachée (vue par joueur) | 9 | 60 |
| 15 | `PC` Pièces et propriétaires | 5 | 65 |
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

Avec les composants livrés en v1, **23 jeux sur 100** ont tous leurs composants disponibles (règles spécifiques à écrire pour certains) :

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
- Groupes de mots
- Action ou vérité
- Devinettes et énigmes
- Qui suis-je ?
- Cochon (stop ou encore)

## Ordre conseillé après la v1

Même calcul, en partant des composants déjà livrés :

| Étape | Composant | Jeux débloqués | Jeux couverts (cumul) |
|:-:|---|:-:|:-:|
| 1 | `GEN` Générateur de grilles et d'énigmes | 10 | 33 |
| 2 | `W` Dictionnaire et validation de mots | 7 | 40 |
| 3 | `MV` Déplacements déclaratifs | 6 | 46 |
| 4 | `RT` Temps réel et réflexes | 6 | 52 |
| 5 | `MED` Médias (images, sons) | 9 | 61 |
| 6 | `PC` Pièces et propriétaires | 5 | 66 |
| 7 | `P` Plateau-parcours (graphe de cases) | 9 | 75 |
| 8 | `MLD` Combinaisons (suites, brelans…) | 4 | 79 |
| 9 | `R` Manches et phases | 4 | 83 |
| 10 | `BID` Enchères et mises | 3 | 86 |
| 11 | `TR` Plis | 5 | 91 |
| 12 | `VO` Vote | 3 | 94 |
| 13 | `RO` Rôles secrets | 4 | 98 |
| 14 | `DR` Dessin libre | 2 | 100 |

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
