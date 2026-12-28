# Catalogue des 100 jeux

> Fichier généré par `npm run docs` à partir de `research/catalogue.mjs`. Ne pas modifier à la main.

## Comment lire ce catalogue

- **Ce n'est pas un classement mesuré.** Aucun outil de volume de recherche (Google Trends, outils SEO) n'était accessible gratuitement depuis cet environnement. La sélection combine des signaux mesurés quand ils existent (ventes, joueurs, sondage) et un jugement qualitatif pour couvrir les douze familles demandées.
- **Popularité** : le niveau A, B ou C est une **estimation**. Seules les lignes « Données » sont mesurées, avec leur source.
- **Complexité** (1 à 5) et **temps** (jours-développeur, composants communs supposés prêts, contenu non compris) sont des **estimations**.
- **Réutilisation** est **calculée** : part moyenne des jeux du catalogue qui partagent chacun de ses composants.
- **Propriété intellectuelle** : repère pratique, pas un avis juridique. La règle du projet est de reprendre des mécaniques génériques sous des noms et habillages originaux.

| Catégorie | Jeux |
|---|---|
| Réflexion et logique | 12 |
| Mémoire | 2 |
| Stratégie et société | 20 |
| Cartes | 19 |
| Culture générale | 10 |
| Mots | 11 |
| Mathématiques | 5 |
| Groupe et ambiance | 10 |
| Rapidité | 5 |
| Dés et hasard | 6 |

## Réflexion et logique

### Sudoku

Remplir une grille 9×9 : chaque ligne, colonne et bloc 3×3 contient 1 à 9 une seule fois.

- **Joueurs** : 1 · **Modes** : solo, en ligne · **Mobile** : Bonne
- **Complexité** : 3/5 (estimation) · **Temps** : 3 à 5 j (estimation) · **Réutilisation** : Moyen (24 %)
- **Composants** : `G` `PL` `GEN` `DF` `TM` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre — « Sudoku » est une marque de Nikoli au Japon ; terme générique ailleurs.
- **Popularité** : A (estimation)

### Démineur

Révéler les cases sans mine ; chaque chiffre indique le nombre de mines voisines.

- **Joueurs** : 1 · **Modes** : solo · **Mobile** : Adaptations
- **Complexité** : 2/5 (estimation) · **Temps** : 1 à 2 j (estimation) · **Réutilisation** : Moyen (26 %)
- **Composants** : `G` `GEN` `DF` `TM` `V` `SV` `RNG`
- **Propriété intellectuelle** : Nom déposé — Minesweeper est associé à Microsoft ; mécanique générique.
- **Popularité** : A (estimation)

### Fusion de tuiles (type 2048)

Glisser les tuiles d'une grille 4×4 ; deux tuiles égales fusionnent ; viser la tuile 2048.

- **Joueurs** : 1 · **Modes** : solo · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 1 à 2 j (estimation) · **Réutilisation** : Élevé (35 %)
- **Composants** : `G` `MV` `SC` `V` `SV`
- **Propriété intellectuelle** : Libre — 2048 est open source (MIT) et dérivé de Threes! ; préférer un nom et un habillage propres.
- **Popularité** : B (estimation)
  - Données : Plus de 4 millions de visiteurs en moins d'une semaine après sa sortie web (mars 2014). [Source](https://en.wikipedia.org/wiki/2048_(video_game))

### Taquin

Remettre des tuiles numérotées dans l'ordre en les glissant vers la case vide.

- **Joueurs** : 1 · **Modes** : solo · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 0.5 à 1 j (estimation) · **Réutilisation** : Moyen (22 %)
- **Composants** : `G` `MV` `GEN` `DF` `V` `SV` `RNG`
- **Propriété intellectuelle** : Libre
- **Popularité** : C (estimation)

### Nonogramme

Colorier les cases selon les indices des lignes et colonnes pour révéler une image.

- **Joueurs** : 1 · **Modes** : solo · **Mobile** : Adaptations
- **Complexité** : 3/5 (estimation) · **Temps** : 2 à 4 j (estimation) · **Réutilisation** : Moyen (23 %)
- **Composants** : `G` `PL` `GEN` `DF` `V` `SV` `RNG`
- **Propriété intellectuelle** : Nom déposé — Picross est une marque de Nintendo ; « nonogramme » est générique.
- **Popularité** : B (estimation)

### Code secret (type Mastermind)

Deviner une combinaison cachée grâce aux indices « bien placé » et « mal placé ».

- **Joueurs** : 1 à 2 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 1 à 2 j (estimation) · **Réutilisation** : Élevé (35 %)
- **Composants** : `PL` `GEN` `SC` `DF` `AI` `T` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Nom déposé — Mastermind est une marque ; mécanique issue du jeu traditionnel Bulls and Cows.
- **Popularité** : B (estimation)

### Pousse-caisses (type Sokoban)

Pousser toutes les caisses sur les cibles, sans jamais pouvoir tirer.

- **Joueurs** : 1 · **Modes** : solo · **Mobile** : Adaptations
- **Complexité** : 2/5 (estimation) · **Temps** : 2 à 4 j (estimation) · **Réutilisation** : Moyen (20 %)
- **Composants** : `G` `MV` `PC` `V` `SV`
- **Propriété intellectuelle** : Nom déposé — Sokoban est une marque ; les niveaux publiés sont protégés : créer les siens.
- **Popularité** : C (estimation)

### Relier les couleurs

Relier les paires de points de même couleur sans croiser les chemins et en remplissant la grille.

- **Joueurs** : 1 · **Modes** : solo · **Mobile** : Bonne
- **Complexité** : 3/5 (estimation) · **Temps** : 2 à 4 j (estimation) · **Réutilisation** : Moyen (23 %)
- **Composants** : `G` `PL` `GEN` `DF` `V` `SV` `RNG`
- **Propriété intellectuelle** : Nom déposé — Flow Free est une marque ; Numberlink est générique.
- **Popularité** : B (estimation)

### Alignement de gemmes (match-3)

Échanger deux éléments voisins pour en aligner trois identiques, qui disparaissent.

- **Joueurs** : 1 · **Modes** : solo · **Mobile** : Bonne
- **Complexité** : 3/5 (estimation) · **Temps** : 3 à 5 j (estimation) · **Réutilisation** : Moyen (29 %)
- **Composants** : `G` `MV` `PAT` `SC` `TM` `V` `SV`
- **Propriété intellectuelle** : Habillage protégé — Mécanique libre ; noms et habillages de Candy Crush ou Bejeweled protégés.
- **Popularité** : A (estimation)

### Puzzle de blocs (placement)

Placer des formes sur une grille 10×10 ; une ligne ou colonne pleine disparaît.

- **Joueurs** : 1 · **Modes** : solo · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 2 à 3 j (estimation) · **Réutilisation** : Moyen (29 %)
- **Composants** : `G` `PL` `PAT` `SC` `V` `SV`
- **Propriété intellectuelle** : Habillage protégé — Ne pas reproduire Tetris (pièces qui tombent et habillage défendus en justice par The Tetris Company).
- **Popularité** : A (estimation)

### Mahjong solitaire

Retirer par paires identiques les tuiles libres jusqu'à vider la pyramide.

- **Joueurs** : 1 · **Modes** : solo · **Mobile** : Adaptations
- **Complexité** : 3/5 (estimation) · **Temps** : 3 à 4 j (estimation) · **Réutilisation** : Moyen (18 %)
- **Composants** : `G` `PC` `PAT` `GEN` `V` `SV` `RNG`
- **Propriété intellectuelle** : Libre — Shanghai est une marque ; les tuiles de mahjong traditionnelles sont libres.
- **Popularité** : B (estimation)

### Énigmes de déduction

Résoudre un problème de logique à partir d'indices, sur une grille de déduction.

- **Joueurs** : 1 · **Modes** : solo · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 2 à 4 j (estimation) · **Réutilisation** : Moyen (26 %)
- **Composants** : `G` `Q` `IN` `V` `SV` `RNG`
- **Propriété intellectuelle** : Droits sur le contenu — Rédiger ses propres énigmes.
- **Popularité** : B (estimation)

## Mémoire

### Paires (memory)

Retourner deux cartes ; si elles sont identiques, on les garde et on rejoue.

- **Joueurs** : 1 à 6 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 1 à 2 j (estimation) · **Réutilisation** : Élevé (40 %)
- **Composants** : `G` `CD` `HID` `T` `SC` `AI` `V` `SV` `RNG` `NET` `SH`
- **Propriété intellectuelle** : Nom déposé — Memory est une marque de Ravensburger ; le jeu de paires est traditionnel.
- **Popularité** : B (estimation)

### Répète la séquence (type Simon)

Reproduire une suite de couleurs et de sons qui s'allonge à chaque tour.

- **Joueurs** : 1 à 4 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 1 à 1 j (estimation) · **Réutilisation** : Moyen (30 %)
- **Composants** : `GEN` `IN` `TM` `SC` `MED` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Nom déposé — Simon est une marque de Hasbro.
- **Popularité** : C (estimation)

## Stratégie et société

### Échecs

Mettre le roi adverse échec et mat ; chaque pièce a son propre déplacement.

- **Joueurs** : 2 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 5/5 (estimation) · **Temps** : 10 à 20 j (estimation) · **Réutilisation** : Moyen (29 %)
- **Composants** : `G` `PC` `MV` `T` `AI` `TM` `DF` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : A (estimation)
  - Données : Chess.com annonce 250 millions de membres (2026). [Source](https://www.chess.com/news/view/chesscom-reaches-250-million-members)
  - Données : Lichess annonce plus de 7 milliards de parties jouées au total (fin 2025). [Source](https://lichess.org/@/Lichess/blog/lichess-end-of-year-update-2025/YRiNKoaQ)

### Dames

Avancer en diagonale, capturer en sautant (prise obligatoire), promouvoir en dame.

- **Joueurs** : 2 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 3/5 (estimation) · **Temps** : 4 à 7 j (estimation) · **Réutilisation** : Moyen (28 %)
- **Composants** : `G` `PC` `MV` `T` `AI` `DF` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : B (estimation)

### Morpion

Aligner trois symboles sur une grille 3×3.

- **Joueurs** : 2 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 0.25 à 0.5 j (estimation) · **Réutilisation** : Moyen (29 %)
- **Composants** : `G` `PL` `PAT` `T` `AI` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : B (estimation)

### Alignement 4 (gravité)

Laisser tomber des jetons dans sept colonnes ; aligner quatre jetons.

- **Joueurs** : 2 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 0.5 à 1 j (estimation) · **Réutilisation** : Moyen (28 %)
- **Composants** : `G` `PL` `PAT` `T` `AI` `DF` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Nom déposé — Puissance 4 et Connect Four sont des marques de Hasbro.
- **Popularité** : B (estimation)

### Gomoku (cinq en ligne)

Poser des pierres sur une grande grille ; aligner cinq.

- **Joueurs** : 2 · **Modes** : solo, local, en ligne · **Mobile** : Adaptations
- **Complexité** : 2/5 (estimation) · **Temps** : 1 à 3 j (estimation) · **Réutilisation** : Moyen (28 %)
- **Composants** : `G` `PL` `PAT` `T` `AI` `DF` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : C (estimation)

### Reversi

Poser un pion qui encadre des pions adverses pour les retourner ; finir avec le plus de pions.

- **Joueurs** : 2 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 2 à 3 j (estimation) · **Réutilisation** : Élevé (32 %)
- **Composants** : `G` `PL` `PAT` `T` `AI` `SC` `DF` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Nom déposé — Othello est une marque ; Reversi est générique.
- **Popularité** : B (estimation)

### Go

Poser des pierres pour entourer du territoire et capturer les groupes sans liberté.

- **Joueurs** : 2 · **Modes** : solo, local, en ligne · **Mobile** : Adaptations
- **Complexité** : 5/5 (estimation) · **Temps** : 8 à 15 j (estimation) · **Réutilisation** : Élevé (34 %)
- **Composants** : `G` `PL` `PAT` `T` `AI` `SC` `TM` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : B (estimation)

### Backgammon

Déplacer quinze pions selon deux dés, frapper les pions isolés, sortir ses pions en premier.

- **Joueurs** : 2 · **Modes** : solo, local, en ligne · **Mobile** : Adaptations
- **Complexité** : 4/5 (estimation) · **Temps** : 5 à 8 j (estimation) · **Réutilisation** : Moyen (23 %)
- **Composants** : `P` `PC` `MV` `DI` `T` `AI` `DF` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre — Sans mise d'argent réel.
- **Popularité** : B (estimation)

### Awalé (mancala)

Semer les graines case par case et capturer selon le nombre obtenu.

- **Joueurs** : 2 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 2 à 3 j (estimation) · **Réutilisation** : Élevé (35 %)
- **Composants** : `P` `MV` `T` `AI` `SC` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : C (estimation)

### Bataille navale

Placer sa flotte en secret puis tirer case par case pour couler celle de l'adversaire.

- **Joueurs** : 2 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 2 à 3 j (estimation) · **Réutilisation** : Élevé (33 %)
- **Composants** : `G` `PL` `HID` `T` `AI` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Nom déposé — Battleship est une marque de Hasbro ; la version papier-crayon est traditionnelle.
- **Popularité** : B (estimation)

### Nim (allumettes)

Retirer des allumettes à tour de rôle ; prendre la dernière fait perdre (ou gagner).

- **Joueurs** : 2 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 0.25 à 0.5 j (estimation) · **Réutilisation** : Élevé (34 %)
- **Composants** : `PC` `T` `AI` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : C (estimation)

### Pipopipette (points et carrés)

Tracer des traits entre des points ; fermer un carré rapporte un point et fait rejouer.

- **Joueurs** : 2 à 4 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 1 à 2 j (estimation) · **Réutilisation** : Élevé (39 %)
- **Composants** : `G` `PL` `T` `SC` `AI` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : C (estimation)

### Petits chevaux (ludo)

Sortir ses pions sur un 6, faire le tour du plateau, capturer en tombant sur un adversaire.

- **Joueurs** : 2 à 4 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 2 à 3 j (estimation) · **Réutilisation** : Moyen (23 %)
- **Composants** : `P` `PC` `MV` `DI` `T` `AI` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre — Parcheesi et Sorry! sont des marques ; Ludo et Petits chevaux sont traditionnels.
- **Popularité** : B (estimation)

### Serpents et échelles

Avancer au dé ; les échelles font monter, les serpents redescendre.

- **Joueurs** : 2 à 6 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 0.5 à 1 j (estimation) · **Réutilisation** : Moyen (19 %)
- **Composants** : `P` `PC` `MV` `DI` `T` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : B (estimation)

### Conquête de territoires

Répartir des armées, attaquer les territoires voisins aux dés, conquérir la carte.

- **Joueurs** : 2 à 6 · **Modes** : solo, local, en ligne · **Mobile** : Adaptations
- **Complexité** : 4/5 (estimation) · **Temps** : 7 à 12 j (estimation) · **Réutilisation** : Moyen (25 %)
- **Composants** : `P` `PC` `DI` `T` `AI` `CD` `DF` `V` `SV` `RNG` `NET` `SH`
- **Propriété intellectuelle** : Habillage protégé — Risk est une marque de Hasbro : carte, règles détaillées et nom originaux.
- **Popularité** : B (estimation)

### Jeu de propriétés

Tourner sur un parcours, acheter des cases, percevoir des loyers, ruiner ses adversaires.

- **Joueurs** : 2 à 6 · **Modes** : solo, local, en ligne · **Mobile** : Adaptations
- **Complexité** : 4/5 (estimation) · **Temps** : 7 à 12 j (estimation) · **Réutilisation** : Moyen (28 %)
- **Composants** : `P` `PC` `MV` `DI` `T` `SC` `CD` `AI` `V` `SV` `RNG` `NET` `SH`
- **Propriété intellectuelle** : Habillage protégé — Monopoly (nom, plateau, cartes) appartient à Hasbro : thème et noms originaux.
- **Popularité** : A (estimation)
  - Données : Monopoly : plus de 275 millions d'exemplaires vendus. [Source](https://www.ozziecollectables.com/blogs/the-ozzie-blog/the-20-best-selling-board-games-of-all-time)

### Colonisation et échanges

Produire des ressources aux dés, échanger, construire routes et villes jusqu'à dix points.

- **Joueurs** : 3 à 4 · **Modes** : solo, local, en ligne · **Mobile** : Adaptations
- **Complexité** : 5/5 (estimation) · **Temps** : 12 à 20 j (estimation) · **Réutilisation** : Moyen (29 %)
- **Composants** : `P` `PC` `PL` `DI` `CD` `T` `AI` `SC` `V` `SV` `RNG` `NET` `SH`
- **Propriété intellectuelle** : Habillage protégé — Catan (nom, illustrations, textes) est protégé : rester nettement différent.
- **Popularité** : B (estimation)
  - Données : Catan : plus de 32 millions d'exemplaires vendus. [Source](https://www.ozziecollectables.com/blogs/the-ozzie-blog/the-20-best-selling-board-games-of-all-time)

### Enquête et déduction

Éliminer des hypothèses en interrogeant les autres pour trouver le coupable, l'objet et le lieu.

- **Joueurs** : 3 à 6 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 3/5 (estimation) · **Temps** : 4 à 6 j (estimation) · **Réutilisation** : Élevé (32 %)
- **Composants** : `CD` `SH` `HID` `T` `P` `AI` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Habillage protégé — Cluedo/Clue est une marque de Hasbro.
- **Popularité** : B (estimation)

### Devine qui

Poser des questions oui/non pour éliminer des personnages et trouver celui de l'adversaire.

- **Joueurs** : 2 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 2 à 3 j (estimation) · **Réutilisation** : Moyen (29 %)
- **Composants** : `G` `HID` `Q` `T` `AI` `MED` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Habillage protégé — Qui est-ce ? / Guess Who est une marque de Hasbro : dessiner ses propres personnages.
- **Popularité** : B (estimation)

### Pose de tuiles

Poser une tuile qui prolonge routes et villes, y placer un pion, marquer les zones complétées.

- **Joueurs** : 2 à 5 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 4/5 (estimation) · **Temps** : 7 à 10 j (estimation) · **Réutilisation** : Élevé (34 %)
- **Composants** : `G` `PL` `PAT` `CD` `SH` `T` `SC` `AI` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Habillage protégé — Carcassonne est protégé : créer des tuiles et un thème originaux.
- **Popularité** : B (estimation)
  - Données : Carcassonne : plus de 12 millions d'exemplaires vendus. [Source](https://www.ozziecollectables.com/blogs/the-ozzie-blog/the-20-best-selling-board-games-of-all-time)

## Cartes

### Solitaire (Klondike)

Trier les 52 cartes en quatre piles par couleur, de l'as au roi, via sept colonnes alternées.

- **Joueurs** : 1 · **Modes** : solo · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 2 à 3 j (estimation) · **Réutilisation** : Élevé (33 %)
- **Composants** : `CD` `SH` `HID` `MV` `SC` `TM` `V` `SV` `RNG`
- **Propriété intellectuelle** : Libre
- **Popularité** : A (estimation)
  - Données : 83 % des adultes américains interrogés y ont déjà joué (YouGov, mai 2023). [Source](https://yougov.com/en-us/articles/45795-how-americans-feel-about-30-card-games)
  - Données : Microsoft Solitaire : environ 35 millions de joueurs mensuels (mai 2020). [Source](https://en.wikipedia.org/wiki/Microsoft_Solitaire_Collection)

### Cellules libres (FreeCell)

Ranger toutes les cartes en s'aidant de quatre cellules de réserve ; presque toutes les donnes sont gagnables.

- **Joueurs** : 1 · **Modes** : solo · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 1 à 2 j (estimation) · **Réutilisation** : Moyen (27 %)
- **Composants** : `CD` `SH` `MV` `V` `SV` `RNG`
- **Propriété intellectuelle** : Nom déposé — Nom associé à Microsoft ; jeu générique.
- **Popularité** : B (estimation)

### Araignée (Spider)

Former des suites complètes du roi à l'as dans une même couleur pour les retirer.

- **Joueurs** : 1 · **Modes** : solo · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 1 à 2 j (estimation) · **Réutilisation** : Moyen (27 %)
- **Composants** : `CD` `SH` `HID` `MV` `V` `SV` `RNG`
- **Propriété intellectuelle** : Libre
- **Popularité** : B (estimation)

### Bataille

Chacun retourne sa carte ; la plus forte remporte le pli ; en cas d'égalité, bataille.

- **Joueurs** : 2 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 0.5 à 1 j (estimation) · **Réutilisation** : Élevé (38 %)
- **Composants** : `CD` `SH` `T` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : B (estimation)
  - Données : 62 % des adultes américains interrogés ont déjà joué à War. [Source](https://yougov.com/en-us/articles/45795-how-americans-feel-about-30-card-games)

### Huit américain

Poser une carte de même couleur ou valeur que la défausse ; le 8 change la couleur ; vider sa main.

- **Joueurs** : 2 à 6 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 1 à 2 j (estimation) · **Réutilisation** : Élevé (36 %)
- **Composants** : `CD` `SH` `HID` `T` `AI` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre — Uno (nom, cartes spéciales, visuels) est une marque de Mattel ; le Huit américain est traditionnel.
- **Popularité** : A (estimation)
  - Données : 56 % des adultes américains interrogés ont déjà joué à Crazy Eights. [Source](https://yougov.com/en-us/articles/45795-how-americans-feel-about-30-card-games)
  - Données : Uno, sa variante commerciale : plus de 150 millions d'exemplaires vendus. [Source](https://www.ozziecollectables.com/blogs/the-ozzie-blog/the-20-best-selling-board-games-of-all-time)

### Président

Poser des combinaisons plus fortes que la précédente ; le premier à vider sa main devient président.

- **Joueurs** : 3 à 7 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 2 à 3 j (estimation) · **Réutilisation** : Moyen (28 %)
- **Composants** : `CD` `SH` `HID` `T` `MLD` `AI` `R` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : B (estimation)

### Belote

Choisir l'atout, jouer des plis en équipes de deux, compter cartes et annonces.

- **Joueurs** : 4 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 4/5 (estimation) · **Temps** : 6 à 10 j (estimation) · **Réutilisation** : Moyen (27 %)
- **Composants** : `CD` `SH` `HID` `T` `TE` `BID` `TR` `SC` `AI` `R` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : B (estimation)

### Tarot

Enchérir, jouer des plis avec atouts et excuse ; le preneur doit atteindre un contrat.

- **Joueurs** : 3 à 5 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 4/5 (estimation) · **Temps** : 6 à 10 j (estimation) · **Réutilisation** : Moyen (29 %)
- **Composants** : `CD` `SH` `HID` `T` `BID` `TR` `SC` `AI` `R` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : B (estimation)

### Poker Texas hold'em (jetons fictifs)

Combiner deux cartes privées et cinq communes ; miser, relancer ou se coucher.

- **Joueurs** : 2 à 9 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 4/5 (estimation) · **Temps** : 6 à 10 j (estimation) · **Réutilisation** : Moyen (29 %)
- **Composants** : `CD` `SH` `HID` `T` `BID` `MLD` `SC` `AI` `R` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Jeu d'argent : sans argent réel — Aucune mise ni achat de jetons en argent réel ; prudence pour un public adolescent.
- **Popularité** : A (estimation)
  - Données : 60 % des adultes américains interrogés ont déjà joué au poker, 41 % au Texas hold'em. [Source](https://yougov.com/en-us/articles/45795-how-americans-feel-about-30-card-games)

### Vingt-et-un (blackjack, jetons fictifs)

Approcher 21 sans le dépasser, face au croupier.

- **Joueurs** : 1 à 7 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 1 à 2 j (estimation) · **Réutilisation** : Élevé (35 %)
- **Composants** : `CD` `SH` `HID` `T` `BID` `SC` `AI` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Jeu d'argent : sans argent réel — Aucun argent réel.
- **Popularité** : B (estimation)
  - Données : 70 % des adultes américains interrogés ont déjà joué au blackjack. [Source](https://yougov.com/en-us/articles/45795-how-americans-feel-about-30-card-games)

### Rami

Former des suites et des groupes, piocher, défausser, poser ses combinaisons.

- **Joueurs** : 2 à 6 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 3/5 (estimation) · **Temps** : 3 à 5 j (estimation) · **Réutilisation** : Élevé (35 %)
- **Composants** : `CD` `SH` `HID` `T` `MLD` `SC` `AI` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre — Rummikub est une marque pour la version à tuiles.
- **Popularité** : B (estimation)
  - Données : 52 % des adultes américains interrogés ont déjà joué au gin rummy. [Source](https://yougov.com/en-us/articles/45795-how-americans-feel-about-30-card-games)

### Dame de pique (Hearts)

Éviter de remporter les cœurs et la dame de pique en jouant des plis.

- **Joueurs** : 4 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 3/5 (estimation) · **Temps** : 3 à 4 j (estimation) · **Réutilisation** : Élevé (32 %)
- **Composants** : `CD` `SH` `HID` `T` `TR` `SC` `AI` `R` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : B (estimation)
  - Données : 46 % des adultes américains interrogés ont déjà joué à Hearts. [Source](https://yougov.com/en-us/articles/45795-how-americans-feel-about-30-card-games)

### Pique (Spades)

Annoncer un nombre de plis en équipe, le pique est toujours atout.

- **Joueurs** : 4 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 3/5 (estimation) · **Temps** : 3 à 5 j (estimation) · **Réutilisation** : Moyen (27 %)
- **Composants** : `CD` `SH` `HID` `T` `TE` `BID` `TR` `SC` `AI` `R` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : B (estimation)
  - Données : 50 % des adultes américains interrogés ont déjà joué à Spades. [Source](https://yougov.com/en-us/articles/45795-how-americans-feel-about-30-card-games)

### Bridge

Enchères pour fixer un contrat, puis jeu de plis avec le mort en équipes de deux.

- **Joueurs** : 4 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 5/5 (estimation) · **Temps** : 12 à 20 j (estimation) · **Réutilisation** : Moyen (27 %)
- **Composants** : `CD` `SH` `HID` `T` `TE` `BID` `TR` `SC` `AI` `R` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : C (estimation)

### Pouilleux (Mistigri)

Piocher chez son voisin, défausser ses paires, ne pas finir avec la carte seule.

- **Joueurs** : 2 à 6 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 1 à 1 j (estimation) · **Réutilisation** : Élevé (31 %)
- **Composants** : `CD` `SH` `HID` `T` `MLD` `AI` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : B (estimation)
  - Données : 66 % des adultes américains interrogés ont déjà joué à Old Maid. [Source](https://yougov.com/en-us/articles/45795-how-americans-feel-about-30-card-games)

### Pêche (familles)

Demander une carte précise à un joueur pour compléter des familles de quatre.

- **Joueurs** : 2 à 6 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 1 à 2 j (estimation) · **Réutilisation** : Élevé (31 %)
- **Composants** : `CD` `SH` `HID` `T` `MLD` `AI` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : A (estimation)
  - Données : 79 % des adultes américains interrogés ont déjà joué à Go Fish. [Source](https://yougov.com/en-us/articles/45795-how-americans-feel-about-30-card-games)

### Speed (vitesse)

Sans tour de jeu, poser au plus vite des cartes de valeur voisine sur deux piles centrales.

- **Joueurs** : 2 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 3/5 (estimation) · **Temps** : 3 à 5 j (estimation) · **Réutilisation** : Moyen (24 %)
- **Composants** : `CD` `SH` `RT` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : B (estimation)

### Bataille corse

Poser à tour de rôle et taper sur la pile au bon moment (doublé, sandwich) pour la gagner.

- **Joueurs** : 2 à 6 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 2 à 3 j (estimation) · **Réutilisation** : Élevé (31 %)
- **Composants** : `CD` `SH` `T` `RT` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : C (estimation)

### Menteur (bluff)

Poser des cartes face cachée en annonçant une valeur ; accuser un joueur de mentir.

- **Joueurs** : 3 à 8 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 2 à 3 j (estimation) · **Réutilisation** : Élevé (36 %)
- **Composants** : `CD` `SH` `HID` `T` `AI` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : B (estimation)

## Culture générale

### Quiz de culture générale (QCM)

Répondre à des questions à choix multiples ; les bonnes réponses rapportent des points.

- **Joueurs** : 1 à 8 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 1 à 2 j (estimation) · **Réutilisation** : Moyen (28 %)
- **Composants** : `Q` `IN` `TM` `SC` `DF` `MED` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Droits sur le contenu — Rédiger ses propres questions ; les banques des jeux télévisés et commerciaux sont protégées.
- **Popularité** : A (estimation)
  - Données : Trivial Pursuit : plus de 100 millions d'exemplaires vendus. [Source](https://www.ozziecollectables.com/blogs/the-ozzie-blog/the-20-best-selling-board-games-of-all-time)

### Vrai ou faux

Dire si une affirmation est vraie ou fausse avant la fin du chrono.

- **Joueurs** : 1 à 8 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 0.5 à 1 j (estimation) · **Réutilisation** : Élevé (34 %)
- **Composants** : `Q` `IN` `TM` `SC` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Droits sur le contenu
- **Popularité** : B (estimation)

### Drapeaux du monde

Reconnaître le pays correspondant à un drapeau.

- **Joueurs** : 1 à 8 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 1 à 1 j (estimation) · **Réutilisation** : Moyen (28 %)
- **Composants** : `Q` `IN` `MED` `TM` `SC` `DF` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Droits sur le contenu — Vérifier la licence des images de drapeaux utilisées.
- **Popularité** : B (estimation)

### Capitales du monde

Retrouver la capitale d'un pays parmi plusieurs propositions.

- **Joueurs** : 1 à 8 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 0.5 à 1 j (estimation) · **Réutilisation** : Élevé (32 %)
- **Composants** : `Q` `IN` `TM` `SC` `DF` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : B (estimation)

### Quiz en direct multijoueur

Un hôte lance les questions, chacun répond sur son téléphone ; la rapidité donne un bonus.

- **Joueurs** : 2 à 100 · **Modes** : local, en ligne · **Mobile** : Bonne
- **Complexité** : 3/5 (estimation) · **Temps** : 5 à 8 j (estimation) · **Réutilisation** : Moyen (26 %)
- **Composants** : `Q` `IN` `TM` `SC` `RT` `MED` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Habillage protégé — Kahoot! est une marque ; le format de quiz en direct est générique.
- **Popularité** : A (estimation)
  - Données : Kahoot! annonçait 70 millions d'utilisateurs uniques mensuels (article non daté, vers 2018). [Source](https://techcrunch.com/?p=1588116)

### Quiz sur plateau

Avancer aux dés ; répondre juste dans chaque thème pour gagner toutes les parts.

- **Joueurs** : 2 à 6 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 3/5 (estimation) · **Temps** : 4 à 6 j (estimation) · **Réutilisation** : Moyen (23 %)
- **Composants** : `P` `PC` `MV` `DI` `Q` `IN` `T` `SC` `TE` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Habillage protégé — Trivial Pursuit est une marque de Hasbro.
- **Popularité** : B (estimation)

### Quiz à paliers

Répondre à des questions de difficulté croissante, avec jokers ; s'arrêter ou continuer.

- **Joueurs** : 1 · **Modes** : solo · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 2 à 3 j (estimation) · **Réutilisation** : Élevé (32 %)
- **Composants** : `Q` `IN` `DF` `SC` `TM` `V` `SV` `RNG`
- **Propriété intellectuelle** : Habillage protégé — Les formats télévisés (Qui veut gagner des millions…) sont protégés : format générique.
- **Popularité** : B (estimation)

### Frise chronologique

Placer des événements au bon endroit sur une frise chronologique.

- **Joueurs** : 1 à 8 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 2 à 3 j (estimation) · **Réutilisation** : Élevé (34 %)
- **Composants** : `CD` `SH` `PL` `Q` `T` `SC` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Nom déposé — Timeline est une marque d'Asmodee ; mécanique générique.
- **Popularité** : B (estimation)

### Placer sur la carte

Situer une ville ou un pays sur une carte ; les points dépendent de la distance.

- **Joueurs** : 1 à 8 · **Modes** : solo, local, en ligne · **Mobile** : Adaptations
- **Complexité** : 3/5 (estimation) · **Temps** : 4 à 6 j (estimation) · **Réutilisation** : Moyen (29 %)
- **Composants** : `Q` `IN` `MED` `TM` `SC` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Droits sur le contenu — Utiliser des fonds de carte libres (ex. Natural Earth) ; pas d'images Street View.
- **Popularité** : B (estimation)

### Blind test musical

Reconnaître un extrait musical le plus vite possible.

- **Joueurs** : 1 à 20 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 3/5 (estimation) · **Temps** : 3 à 5 j (estimation) · **Réutilisation** : Moyen (26 %)
- **Composants** : `Q` `IN` `MED` `TM` `SC` `RT` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Droits sur le contenu — Risque élevé : droits musicaux ; licences nécessaires ou musiques libres.
- **Popularité** : A (estimation)

## Mots

### Pendu

Deviner un mot lettre par lettre avant que le dessin soit complet.

- **Joueurs** : 1 à 2 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 0.5 à 1 j (estimation) · **Réutilisation** : Moyen (28 %)
- **Composants** : `W` `IN` `GEN` `DF` `SC` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : B (estimation)

### Mot mystère (cinq lettres)

Deviner un mot en six essais ; chaque lettre est colorée selon qu'elle est bien ou mal placée.

- **Joueurs** : 1 à 2 · **Modes** : solo, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 1 à 2 j (estimation) · **Réutilisation** : Moyen (28 %)
- **Composants** : `W` `IN` `GEN` `DF` `SC` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Habillage protégé — Wordle est une marque du New York Times et Motus un format TV : nom, couleurs et grille originaux.
- **Popularité** : A (estimation)
  - Données : Wordle : 5,3 milliards de parties en 2024. [Source](https://wiki.krisyotam.com/content/wikipedia_en_all_nopic_2026-03/NYT_Games)

### Mots croisés

Remplir une grille à partir de définitions horizontales et verticales.

- **Joueurs** : 1 · **Modes** : solo · **Mobile** : Adaptations
- **Complexité** : 3/5 (estimation) · **Temps** : 4 à 8 j (estimation) · **Réutilisation** : Moyen (22 %)
- **Composants** : `Q` `IN` `G` `W` `GEN` `V` `SV` `RNG`
- **Propriété intellectuelle** : Droits sur le contenu — Rédiger ses propres définitions et grilles.
- **Popularité** : A (estimation)

### Mots mêlés

Retrouver une liste de mots cachés dans une grille de lettres.

- **Joueurs** : 1 à 4 · **Modes** : solo, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 1 à 2 j (estimation) · **Réutilisation** : Moyen (25 %)
- **Composants** : `G` `W` `GEN` `IN` `TM` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : B (estimation)

### Mots sur plateau

Poser des lettres sur un plateau pour former des mots croisés, avec cases bonus.

- **Joueurs** : 2 à 4 · **Modes** : solo, local, en ligne · **Mobile** : Adaptations
- **Complexité** : 4/5 (estimation) · **Temps** : 7 à 10 j (estimation) · **Réutilisation** : Élevé (33 %)
- **Composants** : `G` `PL` `W` `CD` `SH` `HID` `T` `SC` `AI` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Habillage protégé — Scrabble est une marque (Hasbro/Mattel) : plateau, valeurs des lettres et nom à différencier.
- **Popularité** : A (estimation)
  - Données : Scrabble : plus de 150 millions d'exemplaires vendus. [Source](https://www.ozziecollectables.com/blogs/the-ozzie-blog/the-20-best-selling-board-games-of-all-time)

### Grille de lettres (type Boggle)

Trouver un maximum de mots en reliant des lettres voisines en temps limité.

- **Joueurs** : 1 à 8 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 2 à 3 j (estimation) · **Réutilisation** : Élevé (30 %)
- **Composants** : `G` `W` `GEN` `IN` `TM` `SC` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Nom déposé — Boggle est une marque de Hasbro.
- **Popularité** : B (estimation)

### Anagrammes

Former un maximum de mots avec un ensemble de lettres imposé.

- **Joueurs** : 1 à 8 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 1 à 2 j (estimation) · **Réutilisation** : Élevé (30 %)
- **Composants** : `W` `GEN` `IN` `TM` `SC` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre — Spelling Bee est une marque du New York Times.
- **Popularité** : B (estimation)

### Groupes de mots

Classer seize mots en quatre groupes cachés de quatre ; quatre erreurs au maximum.

- **Joueurs** : 1 · **Modes** : solo, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 1 à 2 j (estimation) · **Réutilisation** : Élevé (35 %)
- **Composants** : `Q` `IN` `SC` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Habillage protégé — Connections est une marque du New York Times : produire ses propres grilles et un nom original.
- **Popularité** : A (estimation)
  - Données : Connections : 3,3 milliards de parties terminées en 2024. [Source](https://wiki.krisyotam.com/content/wikipedia_en_all_nopic_2026-03/NYT_Games)

### Petit bac

Trouver un mot par catégorie commençant par la lettre tirée, avant la fin du chrono.

- **Joueurs** : 2 à 10 · **Modes** : local, en ligne · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 2 à 3 j (estimation) · **Réutilisation** : Moyen (27 %)
- **Composants** : `W` `IN` `TM` `SC` `VO` `V` `SV` `NET`
- **Propriété intellectuelle** : Libre — Scattergories est une marque de Hasbro.
- **Popularité** : B (estimation)

### Indices en équipes

Un meneur donne un mot-indice et un nombre ; son équipe désigne les mots liés sur une grille.

- **Joueurs** : 4 à 8 · **Modes** : local, en ligne · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 2 à 4 j (estimation) · **Réutilisation** : Moyen (27 %)
- **Composants** : `G` `W` `HID` `TE` `T` `RO` `SC` `V` `SV` `NET`
- **Propriété intellectuelle** : Habillage protégé — Codenames est protégé : ne pas copier grille, cartes et règles à l'identique.
- **Popularité** : A (estimation)
  - Données : Codenames : plus de 16 millions d'exemplaires vendus en dix ans (2025). [Source](https://www.expats.cz/czech-news/article/this-czech-board-game-has-outsold-kingdom-come-and-turns-10-with-a-new-edition)

### Faire deviner sans les mots interdits

Faire deviner un mot à son équipe sans prononcer les mots interdits, en temps limité.

- **Joueurs** : 4 à 12 · **Modes** : local, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 1 à 2 j (estimation) · **Réutilisation** : Moyen (25 %)
- **Composants** : `CD` `SH` `TE` `TM` `SC` `RO` `VO` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Nom déposé — Taboo est une marque de Hasbro.
- **Popularité** : B (estimation)

## Mathématiques

### Atteindre la cible (calcul)

Combiner six nombres avec + − × ÷ pour approcher un nombre cible.

- **Joueurs** : 1 à 4 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 1 à 2 j (estimation) · **Réutilisation** : Élevé (32 %)
- **Composants** : `GEN` `IN` `TM` `SC` `DF` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Habillage protégé — « Le compte est bon » est un format télévisé ; mécanique générique.
- **Popularité** : B (estimation)

### Calcul mental chrono

Résoudre le plus d'opérations possible avant la fin du temps.

- **Joueurs** : 1 à 8 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 0.5 à 1 j (estimation) · **Réutilisation** : Élevé (32 %)
- **Composants** : `GEN` `IN` `TM` `SC` `DF` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : B (estimation)

### Faire 24

Utiliser quatre nombres et les quatre opérations pour obtenir 24.

- **Joueurs** : 1 à 4 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 0.5 à 1 j (estimation) · **Réutilisation** : Élevé (35 %)
- **Composants** : `GEN` `IN` `TM` `SC` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Nom déposé — 24 Game est une marque de Suntex.
- **Popularité** : C (estimation)

### Calcudoku (cages arithmétiques)

Remplir une grille latine où chaque cage doit donner un résultat avec une opération.

- **Joueurs** : 1 · **Modes** : solo · **Mobile** : Bonne
- **Complexité** : 3/5 (estimation) · **Temps** : 3 à 4 j (estimation) · **Réutilisation** : Moyen (23 %)
- **Composants** : `G` `PL` `GEN` `DF` `V` `SV` `RNG`
- **Propriété intellectuelle** : Nom déposé — KenKen est une marque de Nextoy.
- **Popularité** : C (estimation)

### Plus ou moins

Deviner un nombre secret en sachant à chaque essai s'il est plus grand ou plus petit.

- **Joueurs** : 1 à 2 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 0.25 à 0.5 j (estimation) · **Réutilisation** : Élevé (37 %)
- **Composants** : `GEN` `IN` `SC` `AI` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : C (estimation)

## Groupe et ambiance

### Loup-garou (rôles cachés)

La nuit, les loups éliminent un villageois ; le jour, le village vote pour démasquer un loup.

- **Joueurs** : 6 à 18 · **Modes** : local, en ligne · **Mobile** : Bonne
- **Complexité** : 3/5 (estimation) · **Temps** : 4 à 6 j (estimation) · **Réutilisation** : Faible (16 %)
- **Composants** : `RO` `HID` `VO` `R` `TM` `V` `SV` `NET`
- **Propriété intellectuelle** : Nom déposé — Les Loups-garous de Thiercelieux est une marque ; Mafia/Werewolf sont traditionnels.
- **Popularité** : A (estimation)

### Dessine et devine

Un joueur dessine un mot, les autres devinent le plus vite possible.

- **Joueurs** : 3 à 12 · **Modes** : local, en ligne · **Mobile** : Bonne
- **Complexité** : 3/5 (estimation) · **Temps** : 4 à 6 j (estimation) · **Réutilisation** : Moyen (21 %)
- **Composants** : `DR` `W` `IN` `TM` `SC` `TE` `RO` `V` `SV` `NET`
- **Propriété intellectuelle** : Nom déposé — Pictionary est une marque de Mattel.
- **Popularité** : A (estimation)
  - Données : Pictionary : plus de 38 millions d'exemplaires vendus. [Source](https://www.ozziecollectables.com/blogs/the-ozzie-blog/the-20-best-selling-board-games-of-all-time)

### Téléphone dessiné

Alterner phrase et dessin de joueur en joueur, puis révéler la chaîne déformée.

- **Joueurs** : 4 à 16 · **Modes** : local, en ligne · **Mobile** : Bonne
- **Complexité** : 3/5 (estimation) · **Temps** : 4 à 5 j (estimation) · **Réutilisation** : Moyen (19 %)
- **Composants** : `DR` `IN` `TM` `R` `V` `SV` `NET`
- **Propriété intellectuelle** : Habillage protégé — Gartic Phone et Telestrations sont protégés ; le téléphone arabe est traditionnel.
- **Popularité** : B (estimation)

### Célébrités en trois manches

Faire deviner des noms : description libre, puis un seul mot, puis mime.

- **Joueurs** : 4 à 12 · **Modes** : local · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 1 à 2 j (estimation) · **Réutilisation** : Moyen (29 %)
- **Composants** : `CD` `SH` `TE` `TM` `SC` `R` `V` `SV` `RNG`
- **Propriété intellectuelle** : Nom déposé — Time's Up! est une marque ; le « salad bowl » est traditionnel.
- **Popularité** : B (estimation)

### L'intrus (mot secret)

Tous reçoivent le même mot sauf l'intrus ; chacun donne un indice, puis on vote.

- **Joueurs** : 3 à 12 · **Modes** : local, en ligne · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 2 à 3 j (estimation) · **Réutilisation** : Moyen (20 %)
- **Composants** : `RO` `HID` `W` `VO` `T` `V` `SV` `NET`
- **Propriété intellectuelle** : Nom déposé — Undercover et Spyfall sont des marques.
- **Popularité** : B (estimation)

### Tu préfères ?

Choisir entre deux options et comparer avec le groupe.

- **Joueurs** : 2 à 20 · **Modes** : local, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 0.5 à 1 j (estimation) · **Réutilisation** : Faible (12 %)
- **Composants** : `Q` `VO` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre — Contenus à modérer pour un public adolescent.
- **Popularité** : B (estimation)

### Action ou vérité

Choisir action ou vérité et relever le défi tiré.

- **Joueurs** : 2 à 12 · **Modes** : local · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 0.5 à 1 j (estimation) · **Réutilisation** : Élevé (34 %)
- **Composants** : `Q` `T` `V` `SV` `RNG`
- **Propriété intellectuelle** : Libre — Contenus à modérer pour un public adolescent.
- **Popularité** : B (estimation)

### Devinettes et énigmes

Trouver la réponse d'une devinette avant les autres.

- **Joueurs** : 1 à 8 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 1 à 1 j (estimation) · **Réutilisation** : Élevé (34 %)
- **Composants** : `Q` `IN` `TM` `SC` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Droits sur le contenu — Rédiger ses propres devinettes.
- **Popularité** : B (estimation)

### Qui suis-je ?

Chacun a un nom secret visible de tous sauf de lui ; il pose des questions oui/non.

- **Joueurs** : 3 à 10 · **Modes** : local, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 1 à 2 j (estimation) · **Réutilisation** : Élevé (35 %)
- **Composants** : `HID` `CD` `T` `TM` `V` `SV` `RNG` `NET` `SH`
- **Propriété intellectuelle** : Nom déposé — Heads Up! est une marque.
- **Popularité** : B (estimation)

### Réponses drôles votées

Répondre à une question ouverte le plus drôlement possible ; les autres votent.

- **Joueurs** : 3 à 10 · **Modes** : local, en ligne · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 3 à 4 j (estimation) · **Réutilisation** : Moyen (29 %)
- **Composants** : `Q` `IN` `VO` `TM` `SC` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Habillage protégé — Quiplash/Jackbox sont protégés ; format générique.
- **Popularité** : B (estimation)

## Rapidité

### Symbole commun

Trouver avant les autres l'unique symbole commun à deux cartes.

- **Joueurs** : 2 à 8 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 2 à 3 j (estimation) · **Réutilisation** : Moyen (26 %)
- **Composants** : `CD` `GEN` `RT` `SC` `MED` `V` `SV` `RNG` `NET` `SH`
- **Propriété intellectuelle** : Habillage protégé — Dobble/Spot It est une marque d'Asmodee ; le principe mathématique est libre, créer ses symboles.
- **Popularité** : B (estimation)

### Test de réflexes

Toucher l'écran dès que le signal apparaît ; le plus rapide gagne.

- **Joueurs** : 1 à 8 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 0.5 à 1 j (estimation) · **Réutilisation** : Élevé (33 %)
- **Composants** : `RT` `TM` `SC` `V` `SV` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : C (estimation)

### Course de frappe

Taper un texte le plus vite et le plus juste possible.

- **Joueurs** : 1 à 8 · **Modes** : solo, local, en ligne · **Mobile** : Difficile
- **Complexité** : 2/5 (estimation) · **Temps** : 1 à 2 j (estimation) · **Réutilisation** : Moyen (28 %)
- **Composants** : `W` `IN` `TM` `SC` `RT` `V` `SV` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : B (estimation)

### Serpent

Diriger un serpent qui grandit en mangeant, sans se mordre ni toucher les murs.

- **Joueurs** : 1 à 4 · **Modes** : solo, local, en ligne · **Mobile** : Adaptations
- **Complexité** : 1/5 (estimation) · **Temps** : 1 à 1 j (estimation) · **Réutilisation** : Moyen (28 %)
- **Composants** : `G` `MV` `RT` `SC` `V` `SV` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : B (estimation)

### Attrape le totem

Retourner ses cartes ; quand deux symboles identiques apparaissent, attraper le totem le premier.

- **Joueurs** : 3 à 8 · **Modes** : local, en ligne · **Mobile** : Bonne
- **Complexité** : 3/5 (estimation) · **Temps** : 3 à 4 j (estimation) · **Réutilisation** : Élevé (31 %)
- **Composants** : `CD` `SH` `RT` `T` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Nom déposé — Jungle Speed est une marque.
- **Popularité** : C (estimation)

## Dés et hasard

### Yams (cinq dés)

Lancer cinq dés jusqu'à trois fois et remplir une grille de combinaisons.

- **Joueurs** : 1 à 6 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 2 à 3 j (estimation) · **Réutilisation** : Moyen (30 %)
- **Composants** : `DI` `T` `SC` `MLD` `AI` `R` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Nom déposé — Yahtzee est une marque de Hasbro ; Yams et Yacht sont traditionnels.
- **Popularité** : A (estimation)
  - Données : Yahtzee : 50 millions de boîtes vendues par an selon Hasbro (2007). [Source](https://wikiwand.com/en/Yahtzee)

### Cochon (stop ou encore)

Lancer le dé et cumuler ; s'arrêter pour encaisser ; un 1 fait tout perdre ; premier à 100.

- **Joueurs** : 2 à 6 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 0.5 à 1 j (estimation) · **Réutilisation** : Élevé (40 %)
- **Composants** : `DI` `T` `SC` `AI` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : C (estimation)

### Dés menteurs

Enchérir sur l'ensemble des dés cachés de tous ; contester ou surenchérir.

- **Joueurs** : 2 à 6 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 3/5 (estimation) · **Temps** : 3 à 4 j (estimation) · **Réutilisation** : Moyen (27 %)
- **Composants** : `DI` `HID` `BID` `T` `AI` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Nom déposé — Perudo est une marque.
- **Popularité** : B (estimation)

### Dix mille (Farkle)

Lancer six dés, mettre de côté les combinaisons qui rapportent, relancer ou encaisser.

- **Joueurs** : 2 à 6 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 2/5 (estimation) · **Temps** : 1 à 2 j (estimation) · **Réutilisation** : Élevé (33 %)
- **Composants** : `DI` `T` `SC` `MLD` `AI` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : C (estimation)

### Loto (bingo, sans argent)

Cocher les numéros tirés sur sa grille ; le premier à compléter une ligne gagne.

- **Joueurs** : 2 à 50 · **Modes** : local, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 1 à 2 j (estimation) · **Réutilisation** : Élevé (33 %)
- **Composants** : `G` `MED` `SC` `V` `SV` `NET`
- **Propriété intellectuelle** : Jeu d'argent : sans argent réel — Aucune mise ni lot payant.
- **Popularité** : B (estimation)

### Pierre-feuille-ciseaux

Choisir en secret, révéler en même temps ; la pierre bat les ciseaux, etc.

- **Joueurs** : 2 · **Modes** : solo, local, en ligne · **Mobile** : Bonne
- **Complexité** : 1/5 (estimation) · **Temps** : 0.25 à 0.5 j (estimation) · **Réutilisation** : Élevé (33 %)
- **Composants** : `HID` `IN` `SC` `R` `AI` `V` `SV` `RNG` `NET`
- **Propriété intellectuelle** : Libre
- **Popularité** : C (estimation)

## Sources

- [Chess.com Reaches 250 Million Members (Chess.com, mis à jour le 27 févr. 2026)](https://www.chess.com/news/view/chesscom-reaches-250-million-members)
- [Lichess end of year update 2025 (blog Lichess)](https://lichess.org/@/Lichess/blog/lichess-end-of-year-update-2025/YRiNKoaQ)
- [The 20 Best Selling Board Games of All Time (Ozzie Collectables)](https://www.ozziecollectables.com/blogs/the-ozzie-blog/the-20-best-selling-board-games-of-all-time)
- [This Czech game has outsold Kingdom Come… (Expats.cz, 1er juin 2025)](https://www.expats.cz/czech-news/article/this-czech-board-game-has-outsold-kingdom-come-and-turns-10-with-a-new-edition)
- [Yahtzee (Wikiwand / Wikipédia anglophone)](https://wikiwand.com/en/Yahtzee)
- [The New York Times Games (copie Wikipédia, mars 2026)](https://wiki.krisyotam.com/content/wikipedia_en_all_nopic_2026-03/NYT_Games)
- [How Americans feel about 30 card games (YouGov, 8 juin 2023, 1 000 adultes américains)](https://yougov.com/en-us/articles/45795-how-americans-feel-about-30-card-games)
- [Microsoft Solitaire Collection (Wikipédia, citant The Verge, mai 2020)](https://en.wikipedia.org/wiki/Microsoft_Solitaire_Collection)
- [2048 (video game) (Wikipédia)](https://en.wikipedia.org/wiki/2048_(video_game))
- [Kahoot says it's now used by 50% of all US K-12 students, 70M users overall (TechCrunch)](https://techcrunch.com/?p=1588116)
- [2025 at Poki: a year in review (Poki, 3 déc. 2025)](https://poki.com/blog/2025-at-poki-a-year-in-review)
