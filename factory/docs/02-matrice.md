# Matrice jeux / composants

> Générée par `npm run docs`. Version tableur : `docs/matrice.csv`.

## Légende

| Code | Composant | Statut | Jeux qui l'utilisent |
|---|---|---|---|
| `V` | Conditions de victoire | Livré (v1) | 100 |
| `SV` | Sauvegarde et rejeu | Livré (v1) | 100 |
| `RNG` | Génération aléatoire reproductible | Livré (v1) | 86 |
| `NET` | Synchronisation multijoueur | Livré (v1) | 82 |
| `SC` | Score | Livré (v1) | 58 |
| `T` | Gestion des tours | Livré (v1) | 49 |
| `AI` | IA adverse | Livré (v1) | 41 |
| `CD` | Cartes : paquet, zones, mains | Livré (v1) | 32 |
| `SH` | Mélange et distribution | Livré (v1) | 32 |
| `TM` | Chronomètre | Livré (v1) | 32 |
| `G` | Grille et cases | Livré (v1) | 31 |
| `IN` | Saisie et vérification de réponse | Livré (v1) | 29 |
| `HID` | Information cachée (vue par joueur) | Livré (v1) | 26 |
| `DF` | Niveaux de difficulté | Livré (v1) | 22 |
| `GEN` | Générateur de grilles et d'énigmes | Livré (v1) | 20 |
| `Q` | Questions et contenus | Livré (v1) | 18 |
| `PL` | Placement sur une case | Livré (v1) | 17 |
| `MV` | Déplacements déclaratifs | Livré (v1) | 16 |
| `R` | Manches et phases | Prévu | 12 |
| `PC` | Pièces et propriétaires | Livré (v1) | 12 |
| `W` | Dictionnaire et validation de mots | Livré (v1) | 12 |
| `DI` | Dés | Livré (v1) | 11 |
| `P` | Plateau-parcours (graphe de cases) | Prévu | 9 |
| `PAT` | Détection d'alignements et de motifs | Livré (v1) | 9 |
| `RT` | Temps réel et réflexes | Livré (v1) | 9 |
| `MED` | Médias (images, sons) | Prévu | 9 |
| `TE` | Équipes | Livré (v1) | 8 |
| `BID` | Enchères et mises | Prévu | 7 |
| `MLD` | Combinaisons (suites, brelans…) | Prévu | 7 |
| `VO` | Vote | Prévu | 6 |
| `RO` | Rôles secrets | Prévu | 5 |
| `TR` | Plis | Prévu | 5 |
| `DR` | Dessin libre | Prévu | 2 |

## Matrice

| Jeu | T | R | G | P | PC | MV | PL | PAT | CD | SH | HID | DI | TM | SC | Q | IN | TE | V | RNG | SV | NET | DF | AI | W | VO | RO | DR | GEN | RT | BID | TR | MLD | MED | Total |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Sudoku |  |  | ● |  |  |  | ● |  |  |  |  |  | ● |  |  |  |  | ● | ● | ● | ● | ● |  |  |  |  |  | ● |  |  |  |  |  | 9 |
| Démineur |  |  | ● |  |  |  |  |  |  |  |  |  | ● |  |  |  |  | ● | ● | ● |  | ● |  |  |  |  |  | ● |  |  |  |  |  | 7 |
| Fusion de tuiles (type 2048) |  |  | ● |  |  | ● |  |  |  |  |  |  |  | ● |  |  |  | ● |  | ● |  |  |  |  |  |  |  |  |  |  |  |  |  | 5 |
| Taquin |  |  | ● |  |  | ● |  |  |  |  |  |  |  |  |  |  |  | ● | ● | ● |  | ● |  |  |  |  |  | ● |  |  |  |  |  | 7 |
| Nonogramme |  |  | ● |  |  |  | ● |  |  |  |  |  |  |  |  |  |  | ● | ● | ● |  | ● |  |  |  |  |  | ● |  |  |  |  |  | 7 |
| Code secret (type Mastermind) | ● |  |  |  |  |  | ● |  |  |  |  |  |  | ● |  |  |  | ● | ● | ● | ● | ● | ● |  |  |  |  | ● |  |  |  |  |  | 10 |
| Pousse-caisses (type Sokoban) |  |  | ● |  | ● | ● |  |  |  |  |  |  |  |  |  |  |  | ● |  | ● |  |  |  |  |  |  |  |  |  |  |  |  |  | 5 |
| Relier les couleurs |  |  | ● |  |  |  | ● |  |  |  |  |  |  |  |  |  |  | ● | ● | ● |  | ● |  |  |  |  |  | ● |  |  |  |  |  | 7 |
| Alignement de gemmes (match-3) |  |  | ● |  |  | ● |  | ● |  |  |  |  | ● | ● |  |  |  | ● |  | ● |  |  |  |  |  |  |  |  |  |  |  |  |  | 7 |
| Puzzle de blocs (placement) |  |  | ● |  |  |  | ● | ● |  |  |  |  |  | ● |  |  |  | ● |  | ● |  |  |  |  |  |  |  |  |  |  |  |  |  | 6 |
| Mahjong solitaire |  |  | ● |  | ● |  |  | ● |  |  |  |  |  |  |  |  |  | ● | ● | ● |  |  |  |  |  |  |  | ● |  |  |  |  |  | 7 |
| Énigmes de déduction |  |  | ● |  |  |  |  |  |  |  |  |  |  |  | ● | ● |  | ● | ● | ● |  |  |  |  |  |  |  |  |  |  |  |  |  | 6 |
| Paires (memory) | ● |  | ● |  |  |  |  |  | ● | ● | ● |  |  | ● |  |  |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  | 11 |
| Répète la séquence (type Simon) |  |  |  |  |  |  |  |  |  |  |  |  | ● | ● |  | ● |  | ● | ● | ● | ● |  |  |  |  |  |  | ● |  |  |  |  | ● | 9 |
| Échecs | ● |  | ● |  | ● | ● |  |  |  |  |  |  | ● |  |  |  |  | ● | ● | ● | ● | ● | ● |  |  |  |  |  |  |  |  |  |  | 11 |
| Dames | ● |  | ● |  | ● | ● |  |  |  |  |  |  |  |  |  |  |  | ● | ● | ● | ● | ● | ● |  |  |  |  |  |  |  |  |  |  | 10 |
| Morpion | ● |  | ● |  |  |  | ● | ● |  |  |  |  |  |  |  |  |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  | 9 |
| Alignement 4 (gravité) | ● |  | ● |  |  |  | ● | ● |  |  |  |  |  |  |  |  |  | ● | ● | ● | ● | ● | ● |  |  |  |  |  |  |  |  |  |  | 10 |
| Gomoku (cinq en ligne) | ● |  | ● |  |  |  | ● | ● |  |  |  |  |  |  |  |  |  | ● | ● | ● | ● | ● | ● |  |  |  |  |  |  |  |  |  |  | 10 |
| Reversi | ● |  | ● |  |  |  | ● | ● |  |  |  |  |  | ● |  |  |  | ● | ● | ● | ● | ● | ● |  |  |  |  |  |  |  |  |  |  | 11 |
| Go | ● |  | ● |  |  |  | ● | ● |  |  |  |  | ● | ● |  |  |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  | 11 |
| Backgammon | ● |  |  | ● | ● | ● |  |  |  |  |  | ● |  |  |  |  |  | ● | ● | ● | ● | ● | ● |  |  |  |  |  |  |  |  |  |  | 11 |
| Awalé (mancala) | ● |  |  | ● |  | ● |  |  |  |  |  |  |  | ● |  |  |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  | 9 |
| Bataille navale | ● |  | ● |  |  |  | ● |  |  |  | ● |  |  |  |  |  |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  | 9 |
| Nim (allumettes) | ● |  |  |  | ● |  |  |  |  |  |  |  |  |  |  |  |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  | 7 |
| Pipopipette (points et carrés) | ● |  | ● |  |  |  | ● |  |  |  |  |  |  | ● |  |  |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  | 9 |
| Petits chevaux (ludo) | ● |  |  | ● | ● | ● |  |  |  |  |  | ● |  |  |  |  |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  | 10 |
| Serpents et échelles | ● |  |  | ● | ● | ● |  |  |  |  |  | ● |  |  |  |  |  | ● | ● | ● | ● |  |  |  |  |  |  |  |  |  |  |  |  | 9 |
| Conquête de territoires | ● |  |  | ● | ● |  |  |  | ● | ● |  | ● |  |  |  |  |  | ● | ● | ● | ● | ● | ● |  |  |  |  |  |  |  |  |  |  | 12 |
| Jeu de propriétés | ● |  |  | ● | ● | ● |  |  | ● | ● |  | ● |  | ● |  |  |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  | 13 |
| Colonisation et échanges | ● |  |  | ● | ● |  | ● |  | ● | ● |  | ● |  | ● |  |  |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  | 13 |
| Enquête et déduction | ● |  |  | ● |  |  |  |  | ● | ● | ● |  |  |  |  |  |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  | 10 |
| Devine qui | ● |  | ● |  |  |  |  |  |  |  | ● |  |  |  | ● |  |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  |  |  |  | ● | 10 |
| Pose de tuiles | ● |  | ● |  |  |  | ● | ● | ● | ● |  |  |  | ● |  |  |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  | 12 |
| Solitaire (Klondike) |  |  |  |  |  | ● |  |  | ● | ● | ● |  | ● | ● |  |  |  | ● | ● | ● |  |  |  |  |  |  |  |  |  |  |  |  |  | 9 |
| Cellules libres (FreeCell) |  |  |  |  |  | ● |  |  | ● | ● |  |  |  |  |  |  |  | ● | ● | ● |  |  |  |  |  |  |  |  |  |  |  |  |  | 6 |
| Araignée (Spider) |  |  |  |  |  | ● |  |  | ● | ● | ● |  |  |  |  |  |  | ● | ● | ● |  |  |  |  |  |  |  |  |  |  |  |  |  | 7 |
| Bataille | ● |  |  |  |  |  |  |  | ● | ● |  |  |  |  |  |  |  | ● | ● | ● | ● |  |  |  |  |  |  |  |  |  |  |  |  | 7 |
| Huit américain | ● |  |  |  |  |  |  |  | ● | ● | ● |  |  |  |  |  |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  | 9 |
| Président | ● | ● |  |  |  |  |  |  | ● | ● | ● |  |  |  |  |  |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  | 11 |
| Belote | ● | ● |  |  |  |  |  |  | ● | ● | ● |  |  | ● |  |  | ● | ● | ● | ● | ● |  | ● |  |  |  |  |  |  | ● | ● |  |  | 14 |
| Tarot | ● | ● |  |  |  |  |  |  | ● | ● | ● |  |  | ● |  |  |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  | ● | ● |  |  | 13 |
| Poker Texas hold'em (jetons fictifs) | ● | ● |  |  |  |  |  |  | ● | ● | ● |  |  | ● |  |  |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  | ● |  | ● |  | 13 |
| Vingt-et-un (blackjack, jetons fictifs) | ● |  |  |  |  |  |  |  | ● | ● | ● |  |  | ● |  |  |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  | ● |  |  |  | 11 |
| Rami | ● |  |  |  |  |  |  |  | ● | ● | ● |  |  | ● |  |  |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  | 11 |
| Dame de pique (Hearts) | ● | ● |  |  |  |  |  |  | ● | ● | ● |  |  | ● |  |  |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  |  | ● |  |  | 12 |
| Pique (Spades) | ● | ● |  |  |  |  |  |  | ● | ● | ● |  |  | ● |  |  | ● | ● | ● | ● | ● |  | ● |  |  |  |  |  |  | ● | ● |  |  | 14 |
| Bridge | ● | ● |  |  |  |  |  |  | ● | ● | ● |  |  | ● |  |  | ● | ● | ● | ● | ● |  | ● |  |  |  |  |  |  | ● | ● |  |  | 14 |
| Pouilleux (Mistigri) | ● |  |  |  |  |  |  |  | ● | ● | ● |  |  |  |  |  |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  | 10 |
| Pêche (familles) | ● |  |  |  |  |  |  |  | ● | ● | ● |  |  |  |  |  |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  | 10 |
| Speed (vitesse) |  |  |  |  |  |  |  |  | ● | ● |  |  |  |  |  |  |  | ● | ● | ● | ● |  |  |  |  |  |  |  | ● |  |  |  |  | 7 |
| Bataille corse | ● |  |  |  |  |  |  |  | ● | ● |  |  |  |  |  |  |  | ● | ● | ● | ● |  |  |  |  |  |  |  | ● |  |  |  |  | 8 |
| Menteur (bluff) | ● |  |  |  |  |  |  |  | ● | ● | ● |  |  |  |  |  |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  | 9 |
| Quiz de culture générale (QCM) |  |  |  |  |  |  |  |  |  |  |  |  | ● | ● | ● | ● |  | ● | ● | ● | ● | ● |  |  |  |  |  |  |  |  |  |  | ● | 10 |
| Vrai ou faux |  |  |  |  |  |  |  |  |  |  |  |  | ● | ● | ● | ● |  | ● | ● | ● | ● |  |  |  |  |  |  |  |  |  |  |  |  | 8 |
| Drapeaux du monde |  |  |  |  |  |  |  |  |  |  |  |  | ● | ● | ● | ● |  | ● | ● | ● | ● | ● |  |  |  |  |  |  |  |  |  |  | ● | 10 |
| Capitales du monde |  |  |  |  |  |  |  |  |  |  |  |  | ● | ● | ● | ● |  | ● | ● | ● | ● | ● |  |  |  |  |  |  |  |  |  |  |  | 9 |
| Quiz en direct multijoueur |  |  |  |  |  |  |  |  |  |  |  |  | ● | ● | ● | ● |  | ● | ● | ● | ● |  |  |  |  |  |  |  | ● |  |  |  | ● | 10 |
| Quiz sur plateau | ● |  |  | ● | ● | ● |  |  |  |  |  | ● |  | ● | ● | ● | ● | ● | ● | ● | ● |  |  |  |  |  |  |  |  |  |  |  |  | 13 |
| Quiz à paliers |  |  |  |  |  |  |  |  |  |  |  |  | ● | ● | ● | ● |  | ● | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  |  | 8 |
| Frise chronologique | ● |  |  |  |  |  | ● |  | ● | ● |  |  |  | ● | ● |  |  | ● | ● | ● | ● |  |  |  |  |  |  |  |  |  |  |  |  | 10 |
| Placer sur la carte |  |  |  |  |  |  |  |  |  |  |  |  | ● | ● | ● | ● |  | ● | ● | ● | ● |  |  |  |  |  |  |  |  |  |  |  | ● | 9 |
| Blind test musical |  |  |  |  |  |  |  |  |  |  |  |  | ● | ● | ● | ● |  | ● | ● | ● | ● |  |  |  |  |  |  |  | ● |  |  |  | ● | 10 |
| Pendu |  |  |  |  |  |  |  |  |  |  |  |  |  | ● |  | ● |  | ● | ● | ● | ● | ● |  | ● |  |  |  | ● |  |  |  |  |  | 9 |
| Mot mystère (cinq lettres) |  |  |  |  |  |  |  |  |  |  |  |  |  | ● |  | ● |  | ● | ● | ● | ● | ● |  | ● |  |  |  | ● |  |  |  |  |  | 9 |
| Mots croisés |  |  | ● |  |  |  |  |  |  |  |  |  |  |  | ● | ● |  | ● | ● | ● |  |  |  | ● |  |  |  | ● |  |  |  |  |  | 8 |
| Mots mêlés |  |  | ● |  |  |  |  |  |  |  |  |  | ● |  |  | ● |  | ● | ● | ● | ● |  |  | ● |  |  |  | ● |  |  |  |  |  | 9 |
| Mots sur plateau | ● |  | ● |  |  |  | ● |  | ● | ● | ● |  |  | ● |  |  |  | ● | ● | ● | ● |  | ● | ● |  |  |  |  |  |  |  |  |  | 13 |
| Grille de lettres (type Boggle) |  |  | ● |  |  |  |  |  |  |  |  |  | ● | ● |  | ● |  | ● | ● | ● | ● |  |  | ● |  |  |  | ● |  |  |  |  |  | 10 |
| Anagrammes |  |  |  |  |  |  |  |  |  |  |  |  | ● | ● |  | ● |  | ● | ● | ● | ● |  |  | ● |  |  |  | ● |  |  |  |  |  | 9 |
| Groupes de mots |  |  |  |  |  |  |  |  |  |  |  |  |  | ● | ● | ● |  | ● | ● | ● | ● |  |  |  |  |  |  |  |  |  |  |  |  | 7 |
| Petit bac |  |  |  |  |  |  |  |  |  |  |  |  | ● | ● |  | ● |  | ● |  | ● | ● |  |  | ● | ● |  |  |  |  |  |  |  |  | 8 |
| Indices en équipes | ● |  | ● |  |  |  |  |  |  |  | ● |  |  | ● |  |  | ● | ● |  | ● | ● |  |  | ● |  | ● |  |  |  |  |  |  |  | 10 |
| Faire deviner sans les mots interdits |  |  |  |  |  |  |  |  | ● | ● |  |  | ● | ● |  |  | ● | ● | ● | ● | ● |  |  |  | ● | ● |  |  |  |  |  |  |  | 11 |
| Atteindre la cible (calcul) |  |  |  |  |  |  |  |  |  |  |  |  | ● | ● |  | ● |  | ● | ● | ● | ● | ● |  |  |  |  |  | ● |  |  |  |  |  | 9 |
| Calcul mental chrono |  |  |  |  |  |  |  |  |  |  |  |  | ● | ● |  | ● |  | ● | ● | ● | ● | ● |  |  |  |  |  | ● |  |  |  |  |  | 9 |
| Faire 24 |  |  |  |  |  |  |  |  |  |  |  |  | ● | ● |  | ● |  | ● | ● | ● | ● |  |  |  |  |  |  | ● |  |  |  |  |  | 8 |
| Calcudoku (cages arithmétiques) |  |  | ● |  |  |  | ● |  |  |  |  |  |  |  |  |  |  | ● | ● | ● |  | ● |  |  |  |  |  | ● |  |  |  |  |  | 7 |
| Plus ou moins |  |  |  |  |  |  |  |  |  |  |  |  |  | ● |  | ● |  | ● | ● | ● | ● |  | ● |  |  |  |  | ● |  |  |  |  |  | 8 |
| Loup-garou (rôles cachés) |  | ● |  |  |  |  |  |  |  |  | ● |  | ● |  |  |  |  | ● |  | ● | ● |  |  |  | ● | ● |  |  |  |  |  |  |  | 8 |
| Dessine et devine |  |  |  |  |  |  |  |  |  |  |  |  | ● | ● |  | ● | ● | ● |  | ● | ● |  |  | ● |  | ● | ● |  |  |  |  |  |  | 10 |
| Téléphone dessiné |  | ● |  |  |  |  |  |  |  |  |  |  | ● |  |  | ● |  | ● |  | ● | ● |  |  |  |  |  | ● |  |  |  |  |  |  | 7 |
| Célébrités en trois manches |  | ● |  |  |  |  |  |  | ● | ● |  |  | ● | ● |  |  | ● | ● | ● | ● |  |  |  |  |  |  |  |  |  |  |  |  |  | 9 |
| L'intrus (mot secret) | ● |  |  |  |  |  |  |  |  |  | ● |  |  |  |  |  |  | ● |  | ● | ● |  |  | ● | ● | ● |  |  |  |  |  |  |  | 8 |
| Tu préfères ? |  |  |  |  |  |  |  |  |  |  |  |  |  |  | ● |  |  | ● | ● | ● | ● |  |  |  | ● |  |  |  |  |  |  |  |  | 6 |
| Action ou vérité | ● |  |  |  |  |  |  |  |  |  |  |  |  |  | ● |  |  | ● | ● | ● |  |  |  |  |  |  |  |  |  |  |  |  |  | 5 |
| Devinettes et énigmes |  |  |  |  |  |  |  |  |  |  |  |  | ● | ● | ● | ● |  | ● | ● | ● | ● |  |  |  |  |  |  |  |  |  |  |  |  | 8 |
| Qui suis-je ? | ● |  |  |  |  |  |  |  | ● | ● | ● |  | ● |  |  |  |  | ● | ● | ● | ● |  |  |  |  |  |  |  |  |  |  |  |  | 9 |
| Réponses drôles votées |  |  |  |  |  |  |  |  |  |  |  |  | ● | ● | ● | ● |  | ● | ● | ● | ● |  |  |  | ● |  |  |  |  |  |  |  |  | 9 |
| Symbole commun |  |  |  |  |  |  |  |  | ● | ● |  |  |  | ● |  |  |  | ● | ● | ● | ● |  |  |  |  |  |  | ● | ● |  |  |  | ● | 10 |
| Test de réflexes |  |  |  |  |  |  |  |  |  |  |  |  | ● | ● |  |  |  | ● |  | ● | ● |  |  |  |  |  |  |  | ● |  |  |  |  | 6 |
| Course de frappe |  |  |  |  |  |  |  |  |  |  |  |  | ● | ● |  | ● |  | ● |  | ● | ● |  |  | ● |  |  |  |  | ● |  |  |  |  | 8 |
| Serpent |  |  | ● |  |  | ● |  |  |  |  |  |  |  | ● |  |  |  | ● |  | ● | ● |  |  |  |  |  |  |  | ● |  |  |  |  | 7 |
| Attrape le totem | ● |  |  |  |  |  |  |  | ● | ● |  |  |  |  |  |  |  | ● | ● | ● | ● |  |  |  |  |  |  |  | ● |  |  |  |  | 8 |
| Yams (cinq dés) | ● | ● |  |  |  |  |  |  |  |  |  | ● |  | ● |  |  |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  | 10 |
| Cochon (stop ou encore) | ● |  |  |  |  |  |  |  |  |  |  | ● |  | ● |  |  |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  | 8 |
| Dés menteurs | ● |  |  |  |  |  |  |  |  |  | ● | ● |  |  |  |  |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  | ● |  |  |  | 9 |
| Dix mille (Farkle) | ● |  |  |  |  |  |  |  |  |  |  | ● |  | ● |  |  |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  |  |  | ● |  | 9 |
| Loto (bingo, sans argent) |  |  | ● |  |  |  |  |  |  |  |  |  |  | ● |  |  |  | ● |  | ● | ● |  |  |  |  |  |  |  |  |  |  |  | ● | 6 |
| Pierre-feuille-ciseaux |  | ● |  |  |  |  |  |  |  |  | ● |  |  | ● |  | ● |  | ● | ● | ● | ● |  | ● |  |  |  |  |  |  |  |  |  |  | 9 |
