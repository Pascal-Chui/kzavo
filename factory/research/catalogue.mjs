// Catalogue des 100 jeux recensés pour KZAVO.
//
// Ce fichier est la source unique : catalogue.json, la matrice jeux/composants
// et l'analyse des composants prioritaires en sont générés (npm run docs).
//
// Lecture des champs
// - comps   : composants génériques nécessaires (codes définis dans components.mjs).
//             V (victoire), SV (sauvegarde) et RNG sont ajoutés automatiquement quand ils
//             s'appliquent, NET (synchronisation) quand le mode « en ligne » est prévu.
// - cx      : complexité technique de 1 (triviale) à 5 (très élevée). ESTIMATION.
// - dev     : jours-développeur pour une première version jouable, en supposant les
//             composants communs disponibles. ESTIMATION, hors création de contenu.
// - mobile  : 3 = naturel au tactile, 2 = jouable avec adaptations, 1 = difficile.
// - modes   : S = solo (puzzle ou contre IA), L = local sur un même appareil, E = en ligne.
// - pi      : [code, note]. Codes : libre (jeu traditionnel ou générique),
//             nom (mécanique libre, nom déposé : renommer), habillage (mécanique
//             générique mais nom, visuels, textes ou format protégés : créer une version
//             originale nettement différente), contenu (droits sur le contenu : musique,
//             images, questions), reglemente (jeu d'argent : aucun argent réel).
//             Ce n'est pas un avis juridique.
// - pop     : [niveau, preuves]. Le niveau A/B/C (très forte / forte / moyenne demande)
//             est une ESTIMATION qualitative. Les preuves sont des faits mesurés et
//             sourcés ; un jeu sans preuve n'a pas de donnée mesurée dans nos sources.

const g = (id, nom, cat, joueurs, regle, comps, cx, dev, mobile, modes, pi, pop) => ({
  id, nom, cat, joueurs, regle, comps: comps.split(" "), cx, dev, mobile, modes,
  pi: { code: pi[0], note: pi[1] || "" },
  pop: { niveau: pop[0], preuves: (pop[1] || []).map(([fait, source]) => ({ fait, source })) },
});

export const catalogue = [
  // ── Réflexion et logique ────────────────────────────────────────────────
  g("sudoku", "Sudoku", "reflexion", [1, 1], "Remplir une grille 9×9 : chaque ligne, colonne et bloc 3×3 contient 1 à 9 une seule fois.", "G PL GEN DF TM", 3, [3, 5], 3, "SE", ["libre", "« Sudoku » est une marque de Nikoli au Japon ; terme générique ailleurs."], ["A"]),
  g("demineur", "Démineur", "reflexion", [1, 1], "Révéler les cases sans mine ; chaque chiffre indique le nombre de mines voisines.", "G GEN DF TM", 2, [1, 2], 2, "S", ["nom", "Minesweeper est associé à Microsoft ; mécanique générique."], ["A"]),
  g("fusion-tuiles", "Fusion de tuiles (type 2048)", "reflexion", [1, 1], "Glisser les tuiles d'une grille 4×4 ; deux tuiles égales fusionnent ; viser la tuile 2048.", "G MV SC", 2, [1, 2], 3, "S", ["libre", "2048 est open source (MIT) et dérivé de Threes! ; préférer un nom et un habillage propres."], ["B", [["Plus de 4 millions de visiteurs en moins d'une semaine après sa sortie web (mars 2014).", "jeu2048"]]]),
  g("taquin", "Taquin", "reflexion", [1, 1], "Remettre des tuiles numérotées dans l'ordre en les glissant vers la case vide.", "G MV GEN DF", 1, [0.5, 1], 3, "S", ["libre"], ["C"]),
  g("nonogramme", "Nonogramme", "reflexion", [1, 1], "Colorier les cases selon les indices des lignes et colonnes pour révéler une image.", "G PL GEN DF", 3, [2, 4], 2, "S", ["nom", "Picross est une marque de Nintendo ; « nonogramme » est générique."], ["B"]),
  g("code-secret", "Code secret (type Mastermind)", "reflexion", [1, 2], "Deviner une combinaison cachée grâce aux indices « bien placé » et « mal placé ».", "PL GEN SC DF AI T", 2, [1, 2], 3, "SLE", ["nom", "Mastermind est une marque ; mécanique issue du jeu traditionnel Bulls and Cows."], ["B"]),
  g("pousse-caisses", "Pousse-caisses (type Sokoban)", "reflexion", [1, 1], "Pousser toutes les caisses sur les cibles, sans jamais pouvoir tirer.", "G MV PC", 2, [2, 4], 2, "S", ["nom", "Sokoban est une marque ; les niveaux publiés sont protégés : créer les siens."], ["C"]),
  g("relier-couleurs", "Relier les couleurs", "reflexion", [1, 1], "Relier les paires de points de même couleur sans croiser les chemins et en remplissant la grille.", "G PL GEN DF", 3, [2, 4], 3, "S", ["nom", "Flow Free est une marque ; Numberlink est générique."], ["B"]),
  g("gemmes", "Alignement de gemmes (match-3)", "reflexion", [1, 1], "Échanger deux éléments voisins pour en aligner trois identiques, qui disparaissent.", "G MV PAT SC TM", 3, [3, 5], 3, "S", ["habillage", "Mécanique libre ; noms et habillages de Candy Crush ou Bejeweled protégés."], ["A"]),
  g("blocs", "Puzzle de blocs (placement)", "reflexion", [1, 1], "Placer des formes sur une grille 10×10 ; une ligne ou colonne pleine disparaît.", "G PL PAT SC", 2, [2, 3], 3, "S", ["habillage", "Ne pas reproduire Tetris (pièces qui tombent et habillage défendus en justice par The Tetris Company)."], ["A"]),
  g("mahjong-solitaire", "Mahjong solitaire", "reflexion", [1, 1], "Retirer par paires identiques les tuiles libres jusqu'à vider la pyramide.", "G PC PAT GEN", 3, [3, 4], 2, "S", ["libre", "Shanghai est une marque ; les tuiles de mahjong traditionnelles sont libres."], ["B"]),
  g("enigmes-logiques", "Énigmes de déduction", "reflexion", [1, 1], "Résoudre un problème de logique à partir d'indices, sur une grille de déduction.", "G Q IN", 2, [2, 4], 3, "S", ["contenu", "Rédiger ses propres énigmes."], ["B"]),

  // ── Mémoire ─────────────────────────────────────────────────────────────
  g("paires", "Paires (memory)", "memoire", [1, 6], "Retourner deux cartes ; si elles sont identiques, on les garde et on rejoue.", "G CD HID T SC AI", 1, [1, 2], 3, "SLE", ["nom", "Memory est une marque de Ravensburger ; le jeu de paires est traditionnel."], ["B"]),
  g("sequence", "Répète la séquence (type Simon)", "memoire", [1, 4], "Reproduire une suite de couleurs et de sons qui s'allonge à chaque tour.", "GEN IN TM SC MED", 1, [1, 1], 3, "SLE", ["nom", "Simon est une marque de Hasbro."], ["C"]),

  // ── Stratégie et jeux de société ────────────────────────────────────────
  g("echecs", "Échecs", "strategie", [2, 2], "Mettre le roi adverse échec et mat ; chaque pièce a son propre déplacement.", "G PC MV T AI TM DF", 5, [10, 20], 3, "SLE", ["libre"], ["A", [["Chess.com annonce 250 millions de membres (2026).", "chesscom"], ["Lichess annonce plus de 7 milliards de parties jouées au total (fin 2025).", "lichess"]]]),
  g("dames", "Dames", "strategie", [2, 2], "Avancer en diagonale, capturer en sautant (prise obligatoire), promouvoir en dame.", "G PC MV T AI DF", 3, [4, 7], 3, "SLE", ["libre"], ["B"]),
  g("morpion", "Morpion", "strategie", [2, 2], "Aligner trois symboles sur une grille 3×3.", "G PL PAT T AI", 1, [0.25, 0.5], 3, "SLE", ["libre"], ["B"]),
  g("alignement-4", "Alignement 4 (gravité)", "strategie", [2, 2], "Laisser tomber des jetons dans sept colonnes ; aligner quatre jetons.", "G PL PAT T AI DF", 1, [0.5, 1], 3, "SLE", ["nom", "Puissance 4 et Connect Four sont des marques de Hasbro."], ["B"]),
  g("gomoku", "Gomoku (cinq en ligne)", "strategie", [2, 2], "Poser des pierres sur une grande grille ; aligner cinq.", "G PL PAT T AI DF", 2, [1, 3], 2, "SLE", ["libre"], ["C"]),
  g("reversi", "Reversi", "strategie", [2, 2], "Poser un pion qui encadre des pions adverses pour les retourner ; finir avec le plus de pions.", "G PL PAT T AI SC DF", 2, [2, 3], 3, "SLE", ["nom", "Othello est une marque ; Reversi est générique."], ["B"]),
  g("go", "Go", "strategie", [2, 2], "Poser des pierres pour entourer du territoire et capturer les groupes sans liberté.", "G PL PAT T AI SC TM", 5, [8, 15], 2, "SLE", ["libre"], ["B"]),
  g("backgammon", "Backgammon", "strategie", [2, 2], "Déplacer quinze pions selon deux dés, frapper les pions isolés, sortir ses pions en premier.", "P PC MV DI T AI DF", 4, [5, 8], 2, "SLE", ["libre", "Sans mise d'argent réel."], ["B"]),
  g("awale", "Awalé (mancala)", "strategie", [2, 2], "Semer les graines case par case et capturer selon le nombre obtenu.", "P MV T AI SC", 2, [2, 3], 3, "SLE", ["libre"], ["C"]),
  g("bataille-navale", "Bataille navale", "strategie", [2, 2], "Placer sa flotte en secret puis tirer case par case pour couler celle de l'adversaire.", "G PL HID T AI", 2, [2, 3], 3, "SLE", ["nom", "Battleship est une marque de Hasbro ; la version papier-crayon est traditionnelle."], ["B"]),
  g("nim", "Nim (allumettes)", "strategie", [2, 2], "Retirer des allumettes à tour de rôle ; prendre la dernière fait perdre (ou gagner).", "PC T AI", 1, [0.25, 0.5], 3, "SLE", ["libre"], ["C"]),
  g("pipopipette", "Pipopipette (points et carrés)", "strategie", [2, 4], "Tracer des traits entre des points ; fermer un carré rapporte un point et fait rejouer.", "G PL T SC AI", 2, [1, 2], 3, "SLE", ["libre"], ["C"]),
  g("petits-chevaux", "Petits chevaux (ludo)", "strategie", [2, 4], "Sortir ses pions sur un 6, faire le tour du plateau, capturer en tombant sur un adversaire.", "P PC MV DI T AI", 2, [2, 3], 3, "SLE", ["libre", "Parcheesi et Sorry! sont des marques ; Ludo et Petits chevaux sont traditionnels."], ["B"]),
  g("serpents-echelles", "Serpents et échelles", "strategie", [2, 6], "Avancer au dé ; les échelles font monter, les serpents redescendre.", "P PC MV DI T", 1, [0.5, 1], 3, "SLE", ["libre"], ["B"]),
  g("conquete", "Conquête de territoires", "strategie", [2, 6], "Répartir des armées, attaquer les territoires voisins aux dés, conquérir la carte.", "P PC DI T AI CD DF", 4, [7, 12], 2, "SLE", ["habillage", "Risk est une marque de Hasbro : carte, règles détaillées et nom originaux."], ["B"]),
  g("proprietes", "Jeu de propriétés", "strategie", [2, 6], "Tourner sur un parcours, acheter des cases, percevoir des loyers, ruiner ses adversaires.", "P PC MV DI T SC CD AI", 4, [7, 12], 2, "SLE", ["habillage", "Monopoly (nom, plateau, cartes) appartient à Hasbro : thème et noms originaux."], ["A", [["Monopoly : plus de 275 millions d'exemplaires vendus.", "ventes"]]]),
  g("colons", "Colonisation et échanges", "strategie", [3, 4], "Produire des ressources aux dés, échanger, construire routes et villes jusqu'à dix points.", "P PC PL DI CD T AI SC", 5, [12, 20], 2, "SLE", ["habillage", "Catan (nom, illustrations, textes) est protégé : rester nettement différent."], ["B", [["Catan : plus de 32 millions d'exemplaires vendus.", "ventes"]]]),
  g("enquete", "Enquête et déduction", "strategie", [3, 6], "Éliminer des hypothèses en interrogeant les autres pour trouver le coupable, l'objet et le lieu.", "CD SH HID T P AI", 3, [4, 6], 3, "SLE", ["habillage", "Cluedo/Clue est une marque de Hasbro."], ["B"]),
  g("devine-qui", "Devine qui", "strategie", [2, 2], "Poser des questions oui/non pour éliminer des personnages et trouver celui de l'adversaire.", "G HID Q T AI MED", 2, [2, 3], 3, "SLE", ["habillage", "Qui est-ce ? / Guess Who est une marque de Hasbro : dessiner ses propres personnages."], ["B"]),
  g("pose-tuiles", "Pose de tuiles", "strategie", [2, 5], "Poser une tuile qui prolonge routes et villes, y placer un pion, marquer les zones complétées.", "G PL PAT CD SH T SC AI", 4, [7, 10], 3, "SLE", ["habillage", "Carcassonne est protégé : créer des tuiles et un thème originaux."], ["B", [["Carcassonne : plus de 12 millions d'exemplaires vendus.", "ventes"]]]),

  // ── Cartes ──────────────────────────────────────────────────────────────
  g("solitaire", "Solitaire (Klondike)", "cartes", [1, 1], "Trier les 52 cartes en quatre piles par couleur, de l'as au roi, via sept colonnes alternées.", "CD SH HID MV SC TM", 2, [2, 3], 3, "S", ["libre"], ["A", [["83 % des adultes américains interrogés y ont déjà joué (YouGov, mai 2023).", "yougov"], ["Microsoft Solitaire : environ 35 millions de joueurs mensuels (mai 2020).", "mssolitaire"]]]),
  g("cellules-libres", "Cellules libres (FreeCell)", "cartes", [1, 1], "Ranger toutes les cartes en s'aidant de quatre cellules de réserve ; presque toutes les donnes sont gagnables.", "CD SH MV", 2, [1, 2], 3, "S", ["nom", "Nom associé à Microsoft ; jeu générique."], ["B"]),
  g("araignee", "Araignée (Spider)", "cartes", [1, 1], "Former des suites complètes du roi à l'as dans une même couleur pour les retirer.", "CD SH HID MV", 2, [1, 2], 3, "S", ["libre"], ["B"]),
  g("bataille", "Bataille", "cartes", [2, 2], "Chacun retourne sa carte ; la plus forte remporte le pli ; en cas d'égalité, bataille.", "CD SH T", 1, [0.5, 1], 3, "SLE", ["libre"], ["B", [["62 % des adultes américains interrogés ont déjà joué à War.", "yougov"]]]),
  g("huit-americain", "Huit américain", "cartes", [2, 6], "Poser une carte de même couleur ou valeur que la défausse ; le 8 change la couleur ; vider sa main.", "CD SH HID T AI", 2, [1, 2], 3, "SLE", ["libre", "Uno (nom, cartes spéciales, visuels) est une marque de Mattel ; le Huit américain est traditionnel."], ["A", [["56 % des adultes américains interrogés ont déjà joué à Crazy Eights.", "yougov"], ["Uno, sa variante commerciale : plus de 150 millions d'exemplaires vendus.", "ventes"]]]),
  g("president", "Président", "cartes", [3, 7], "Poser des combinaisons plus fortes que la précédente ; le premier à vider sa main devient président.", "CD SH HID T MLD AI R", 2, [2, 3], 3, "SLE", ["libre"], ["B"]),
  g("belote", "Belote", "cartes", [4, 4], "Choisir l'atout, jouer des plis en équipes de deux, compter cartes et annonces.", "CD SH HID T TE BID TR SC AI R", 4, [6, 10], 3, "SLE", ["libre"], ["B"]),
  g("tarot", "Tarot", "cartes", [3, 5], "Enchérir, jouer des plis avec atouts et excuse ; le preneur doit atteindre un contrat.", "CD SH HID T BID TR SC AI R", 4, [6, 10], 3, "SLE", ["libre"], ["B"]),
  g("poker", "Poker Texas hold'em (jetons fictifs)", "cartes", [2, 9], "Combiner deux cartes privées et cinq communes ; miser, relancer ou se coucher.", "CD SH HID T BID MLD SC AI R", 4, [6, 10], 3, "SLE", ["reglemente", "Aucune mise ni achat de jetons en argent réel ; prudence pour un public adolescent."], ["A", [["60 % des adultes américains interrogés ont déjà joué au poker, 41 % au Texas hold'em.", "yougov"]]]),
  g("vingt-et-un", "Vingt-et-un (blackjack, jetons fictifs)", "cartes", [1, 7], "Approcher 21 sans le dépasser, face au croupier.", "CD SH HID T BID SC AI", 2, [1, 2], 3, "SLE", ["reglemente", "Aucun argent réel."], ["B", [["70 % des adultes américains interrogés ont déjà joué au blackjack.", "yougov"]]]),
  g("rami", "Rami", "cartes", [2, 6], "Former des suites et des groupes, piocher, défausser, poser ses combinaisons.", "CD SH HID T MLD SC AI", 3, [3, 5], 3, "SLE", ["libre", "Rummikub est une marque pour la version à tuiles."], ["B", [["52 % des adultes américains interrogés ont déjà joué au gin rummy.", "yougov"]]]),
  g("dame-de-pique", "Dame de pique (Hearts)", "cartes", [4, 4], "Éviter de remporter les cœurs et la dame de pique en jouant des plis.", "CD SH HID T TR SC AI R", 3, [3, 4], 3, "SLE", ["libre"], ["B", [["46 % des adultes américains interrogés ont déjà joué à Hearts.", "yougov"]]]),
  g("pique", "Pique (Spades)", "cartes", [4, 4], "Annoncer un nombre de plis en équipe, le pique est toujours atout.", "CD SH HID T TE BID TR SC AI R", 3, [3, 5], 3, "SLE", ["libre"], ["B", [["50 % des adultes américains interrogés ont déjà joué à Spades.", "yougov"]]]),
  g("bridge", "Bridge", "cartes", [4, 4], "Enchères pour fixer un contrat, puis jeu de plis avec le mort en équipes de deux.", "CD SH HID T TE BID TR SC AI R", 5, [12, 20], 3, "SLE", ["libre"], ["C"]),
  g("pouilleux", "Pouilleux (Mistigri)", "cartes", [2, 6], "Piocher chez son voisin, défausser ses paires, ne pas finir avec la carte seule.", "CD SH HID T MLD AI", 1, [1, 1], 3, "SLE", ["libre"], ["B", [["66 % des adultes américains interrogés ont déjà joué à Old Maid.", "yougov"]]]),
  g("peche", "Pêche (familles)", "cartes", [2, 6], "Demander une carte précise à un joueur pour compléter des familles de quatre.", "CD SH HID T MLD AI", 1, [1, 2], 3, "SLE", ["libre"], ["A", [["79 % des adultes américains interrogés ont déjà joué à Go Fish.", "yougov"]]]),
  g("speed", "Speed (vitesse)", "cartes", [2, 2], "Sans tour de jeu, poser au plus vite des cartes de valeur voisine sur deux piles centrales.", "CD SH RT", 3, [3, 5], 3, "SLE", ["libre"], ["B"]),
  g("bataille-corse", "Bataille corse", "cartes", [2, 6], "Poser à tour de rôle et taper sur la pile au bon moment (doublé, sandwich) pour la gagner.", "CD SH T RT", 2, [2, 3], 3, "SLE", ["libre"], ["C"]),
  g("menteur", "Menteur (bluff)", "cartes", [3, 8], "Poser des cartes face cachée en annonçant une valeur ; accuser un joueur de mentir.", "CD SH HID T AI", 2, [2, 3], 3, "SLE", ["libre"], ["B"]),

  // ── Culture générale ────────────────────────────────────────────────────
  g("quiz", "Quiz de culture générale (QCM)", "culture", [1, 8], "Répondre à des questions à choix multiples ; les bonnes réponses rapportent des points.", "Q IN TM SC DF MED", 1, [1, 2], 3, "SLE", ["contenu", "Rédiger ses propres questions ; les banques des jeux télévisés et commerciaux sont protégées."], ["A", [["Trivial Pursuit : plus de 100 millions d'exemplaires vendus.", "ventes"]]]),
  g("vrai-faux", "Vrai ou faux", "culture", [1, 8], "Dire si une affirmation est vraie ou fausse avant la fin du chrono.", "Q IN TM SC", 1, [0.5, 1], 3, "SLE", ["contenu"], ["B"]),
  g("drapeaux", "Drapeaux du monde", "culture", [1, 8], "Reconnaître le pays correspondant à un drapeau.", "Q IN MED TM SC DF", 1, [1, 1], 3, "SLE", ["contenu", "Vérifier la licence des images de drapeaux utilisées."], ["B"]),
  g("capitales", "Capitales du monde", "culture", [1, 8], "Retrouver la capitale d'un pays parmi plusieurs propositions.", "Q IN TM SC DF", 1, [0.5, 1], 3, "SLE", ["libre"], ["B"]),
  g("quiz-direct", "Quiz en direct multijoueur", "culture", [2, 100], "Un hôte lance les questions, chacun répond sur son téléphone ; la rapidité donne un bonus.", "Q IN TM SC RT MED", 3, [5, 8], 3, "LE", ["habillage", "Kahoot! est une marque ; le format de quiz en direct est générique."], ["A", [["Kahoot! annonçait 70 millions d'utilisateurs uniques mensuels (article non daté, vers 2018).", "kahoot"]]]),
  g("quiz-plateau", "Quiz sur plateau", "culture", [2, 6], "Avancer aux dés ; répondre juste dans chaque thème pour gagner toutes les parts.", "P PC MV DI Q IN T SC TE", 3, [4, 6], 3, "SLE", ["habillage", "Trivial Pursuit est une marque de Hasbro."], ["B"]),
  g("quiz-paliers", "Quiz à paliers", "culture", [1, 1], "Répondre à des questions de difficulté croissante, avec jokers ; s'arrêter ou continuer.", "Q IN DF SC TM", 2, [2, 3], 3, "S", ["habillage", "Les formats télévisés (Qui veut gagner des millions…) sont protégés : format générique."], ["B"]),
  g("frise", "Frise chronologique", "culture", [1, 8], "Placer des événements au bon endroit sur une frise chronologique.", "CD SH PL Q T SC", 2, [2, 3], 3, "SLE", ["nom", "Timeline est une marque d'Asmodee ; mécanique générique."], ["B"]),
  g("carte-geo", "Placer sur la carte", "culture", [1, 8], "Situer une ville ou un pays sur une carte ; les points dépendent de la distance.", "Q IN MED TM SC", 3, [4, 6], 2, "SLE", ["contenu", "Utiliser des fonds de carte libres (ex. Natural Earth) ; pas d'images Street View."], ["B"]),
  g("blind-test", "Blind test musical", "culture", [1, 20], "Reconnaître un extrait musical le plus vite possible.", "Q IN MED TM SC RT", 3, [3, 5], 3, "SLE", ["contenu", "Risque élevé : droits musicaux ; licences nécessaires ou musiques libres."], ["A"]),

  // ── Mots ────────────────────────────────────────────────────────────────
  g("pendu", "Pendu", "mots", [1, 2], "Deviner un mot lettre par lettre avant que le dessin soit complet.", "W IN GEN DF SC", 1, [0.5, 1], 3, "SLE", ["libre"], ["B"]),
  g("mot-mystere", "Mot mystère (cinq lettres)", "mots", [1, 2], "Deviner un mot en six essais ; chaque lettre est colorée selon qu'elle est bien ou mal placée.", "W IN GEN DF SC", 1, [1, 2], 3, "SE", ["habillage", "Wordle est une marque du New York Times et Motus un format TV : nom, couleurs et grille originaux."], ["A", [["Wordle : 5,3 milliards de parties en 2024.", "nytgames"]]]),
  g("mots-croises", "Mots croisés", "mots", [1, 1], "Remplir une grille à partir de définitions horizontales et verticales.", "Q IN G W GEN", 3, [4, 8], 2, "S", ["contenu", "Rédiger ses propres définitions et grilles."], ["A"]),
  g("mots-meles", "Mots mêlés", "mots", [1, 4], "Retrouver une liste de mots cachés dans une grille de lettres.", "G W GEN IN TM", 1, [1, 2], 3, "SE", ["libre"], ["B"]),
  g("mots-plateau", "Mots sur plateau", "mots", [2, 4], "Poser des lettres sur un plateau pour former des mots croisés, avec cases bonus.", "G PL W CD SH HID T SC AI", 4, [7, 10], 2, "SLE", ["habillage", "Scrabble est une marque (Hasbro/Mattel) : plateau, valeurs des lettres et nom à différencier."], ["A", [["Scrabble : plus de 150 millions d'exemplaires vendus.", "ventes"]]]),
  g("grille-lettres", "Grille de lettres (type Boggle)", "mots", [1, 8], "Trouver un maximum de mots en reliant des lettres voisines en temps limité.", "G W GEN IN TM SC", 2, [2, 3], 3, "SLE", ["nom", "Boggle est une marque de Hasbro."], ["B"]),
  g("anagrammes", "Anagrammes", "mots", [1, 8], "Former un maximum de mots avec un ensemble de lettres imposé.", "W GEN IN TM SC", 1, [1, 2], 3, "SLE", ["libre", "Spelling Bee est une marque du New York Times."], ["B"]),
  g("groupes-mots", "Groupes de mots", "mots", [1, 1], "Classer seize mots en quatre groupes cachés de quatre ; quatre erreurs au maximum.", "Q IN SC", 1, [1, 2], 3, "SE", ["habillage", "Connections est une marque du New York Times : produire ses propres grilles et un nom original."], ["A", [["Connections : 3,3 milliards de parties terminées en 2024.", "nytgames"]]]),
  g("petit-bac", "Petit bac", "mots", [2, 10], "Trouver un mot par catégorie commençant par la lettre tirée, avant la fin du chrono.", "W IN TM SC VO", 2, [2, 3], 3, "LE", ["libre", "Scattergories est une marque de Hasbro."], ["B"]),
  g("indices-equipes", "Indices en équipes", "mots", [4, 8], "Un meneur donne un mot-indice et un nombre ; son équipe désigne les mots liés sur une grille.", "G W HID TE T RO SC", 2, [2, 4], 3, "LE", ["habillage", "Codenames est protégé : ne pas copier grille, cartes et règles à l'identique."], ["A", [["Codenames : plus de 16 millions d'exemplaires vendus en dix ans (2025).", "codenames"]]]),
  g("mots-interdits", "Faire deviner sans les mots interdits", "mots", [4, 12], "Faire deviner un mot à son équipe sans prononcer les mots interdits, en temps limité.", "CD SH TE TM SC RO VO", 1, [1, 2], 3, "LE", ["nom", "Taboo est une marque de Hasbro."], ["B"]),

  // ── Mathématiques ───────────────────────────────────────────────────────
  g("atteindre-cible", "Atteindre la cible (calcul)", "maths", [1, 4], "Combiner six nombres avec + − × ÷ pour approcher un nombre cible.", "GEN IN TM SC DF", 2, [1, 2], 3, "SLE", ["habillage", "« Le compte est bon » est un format télévisé ; mécanique générique."], ["B"]),
  g("calcul-mental", "Calcul mental chrono", "maths", [1, 8], "Résoudre le plus d'opérations possible avant la fin du temps.", "GEN IN TM SC DF", 1, [0.5, 1], 3, "SLE", ["libre"], ["B"]),
  g("faire-24", "Faire 24", "maths", [1, 4], "Utiliser quatre nombres et les quatre opérations pour obtenir 24.", "GEN IN TM SC", 1, [0.5, 1], 3, "SLE", ["nom", "24 Game est une marque de Suntex."], ["C"]),
  g("calcudoku", "Calcudoku (cages arithmétiques)", "maths", [1, 1], "Remplir une grille latine où chaque cage doit donner un résultat avec une opération.", "G PL GEN DF", 3, [3, 4], 3, "S", ["nom", "KenKen est une marque de Nextoy."], ["C"]),
  g("plus-moins", "Plus ou moins", "maths", [1, 2], "Deviner un nombre secret en sachant à chaque essai s'il est plus grand ou plus petit.", "GEN IN SC AI", 1, [0.25, 0.5], 3, "SLE", ["libre"], ["C"]),

  // ── Groupe et ambiance ──────────────────────────────────────────────────
  g("loup-garou", "Loup-garou (rôles cachés)", "groupe", [6, 18], "La nuit, les loups éliminent un villageois ; le jour, le village vote pour démasquer un loup.", "RO HID VO R TM", 3, [4, 6], 3, "LE", ["nom", "Les Loups-garous de Thiercelieux est une marque ; Mafia/Werewolf sont traditionnels."], ["A"]),
  g("dessine-devine", "Dessine et devine", "groupe", [3, 12], "Un joueur dessine un mot, les autres devinent le plus vite possible.", "DR W IN TM SC TE RO", 3, [4, 6], 3, "LE", ["nom", "Pictionary est une marque de Mattel."], ["A", [["Pictionary : plus de 38 millions d'exemplaires vendus.", "ventes"]]]),
  g("telephone-dessine", "Téléphone dessiné", "groupe", [4, 16], "Alterner phrase et dessin de joueur en joueur, puis révéler la chaîne déformée.", "DR IN TM R", 3, [4, 5], 3, "LE", ["habillage", "Gartic Phone et Telestrations sont protégés ; le téléphone arabe est traditionnel."], ["B"]),
  g("celebrites", "Célébrités en trois manches", "groupe", [4, 12], "Faire deviner des noms : description libre, puis un seul mot, puis mime.", "CD SH TE TM SC R", 1, [1, 2], 3, "L", ["nom", "Time's Up! est une marque ; le « salad bowl » est traditionnel."], ["B"]),
  g("intrus", "L'intrus (mot secret)", "groupe", [3, 12], "Tous reçoivent le même mot sauf l'intrus ; chacun donne un indice, puis on vote.", "RO HID W VO T", 2, [2, 3], 3, "LE", ["nom", "Undercover et Spyfall sont des marques."], ["B"]),
  g("tu-preferes", "Tu préfères ?", "groupe", [2, 20], "Choisir entre deux options et comparer avec le groupe.", "Q VO", 1, [0.5, 1], 3, "LE", ["libre", "Contenus à modérer pour un public adolescent."], ["B"]),
  g("action-verite", "Action ou vérité", "groupe", [2, 12], "Choisir action ou vérité et relever le défi tiré.", "Q T", 1, [0.5, 1], 3, "L", ["libre", "Contenus à modérer pour un public adolescent."], ["B"]),
  g("devinettes", "Devinettes et énigmes", "groupe", [1, 8], "Trouver la réponse d'une devinette avant les autres.", "Q IN TM SC", 1, [1, 1], 3, "SLE", ["contenu", "Rédiger ses propres devinettes."], ["B"]),
  g("qui-suis-je", "Qui suis-je ?", "groupe", [3, 10], "Chacun a un nom secret visible de tous sauf de lui ; il pose des questions oui/non.", "HID CD T TM", 1, [1, 2], 3, "LE", ["nom", "Heads Up! est une marque."], ["B"]),
  g("reponses-drolles", "Réponses drôles votées", "groupe", [3, 10], "Répondre à une question ouverte le plus drôlement possible ; les autres votent.", "Q IN VO TM SC", 2, [3, 4], 3, "LE", ["habillage", "Quiplash/Jackbox sont protégés ; format générique."], ["B"]),

  // ── Rapidité ────────────────────────────────────────────────────────────
  g("symbole-commun", "Symbole commun", "rapidite", [2, 8], "Trouver avant les autres l'unique symbole commun à deux cartes.", "CD GEN RT SC MED", 2, [2, 3], 3, "SLE", ["habillage", "Dobble/Spot It est une marque d'Asmodee ; le principe mathématique est libre, créer ses symboles."], ["B"]),
  g("reflexes", "Test de réflexes", "rapidite", [1, 8], "Toucher l'écran dès que le signal apparaît ; le plus rapide gagne.", "RT TM SC", 1, [0.5, 1], 3, "SLE", ["libre"], ["C"]),
  g("course-frappe", "Course de frappe", "rapidite", [1, 8], "Taper un texte le plus vite et le plus juste possible.", "W IN TM SC RT", 2, [1, 2], 1, "SLE", ["libre"], ["B"]),
  g("serpent", "Serpent", "rapidite", [1, 4], "Diriger un serpent qui grandit en mangeant, sans se mordre ni toucher les murs.", "G MV RT SC", 1, [1, 1], 2, "SLE", ["libre"], ["B"]),
  g("attrape-totem", "Attrape le totem", "rapidite", [3, 8], "Retourner ses cartes ; quand deux symboles identiques apparaissent, attraper le totem le premier.", "CD SH RT T", 3, [3, 4], 3, "LE", ["nom", "Jungle Speed est une marque."], ["C"]),

  // ── Dés et jeux de hasard sans argent ───────────────────────────────────
  g("yams", "Yams (cinq dés)", "des", [1, 6], "Lancer cinq dés jusqu'à trois fois et remplir une grille de combinaisons.", "DI T SC MLD AI R", 2, [2, 3], 3, "SLE", ["nom", "Yahtzee est une marque de Hasbro ; Yams et Yacht sont traditionnels."], ["A", [["Yahtzee : 50 millions de boîtes vendues par an selon Hasbro (2007).", "yahtzee"]]]),
  g("cochon", "Cochon (stop ou encore)", "des", [2, 6], "Lancer le dé et cumuler ; s'arrêter pour encaisser ; un 1 fait tout perdre ; premier à 100.", "DI T SC AI", 1, [0.5, 1], 3, "SLE", ["libre"], ["C"]),
  g("des-menteurs", "Dés menteurs", "des", [2, 6], "Enchérir sur l'ensemble des dés cachés de tous ; contester ou surenchérir.", "DI HID BID T AI", 3, [3, 4], 3, "SLE", ["nom", "Perudo est une marque."], ["B"]),
  g("dix-mille", "Dix mille (Farkle)", "des", [2, 6], "Lancer six dés, mettre de côté les combinaisons qui rapportent, relancer ou encaisser.", "DI T SC MLD AI", 2, [1, 2], 3, "SLE", ["libre"], ["C"]),
  g("loto", "Loto (bingo, sans argent)", "des", [2, 50], "Cocher les numéros tirés sur sa grille ; le premier à compléter une ligne gagne.", "G MED SC", 1, [1, 2], 3, "LE", ["reglemente", "Aucune mise ni lot payant."], ["B"]),
  g("pierre-feuille-ciseaux", "Pierre-feuille-ciseaux", "des", [2, 2], "Choisir en secret, révéler en même temps ; la pierre bat les ciseaux, etc.", "HID IN SC R AI", 1, [0.25, 0.5], 3, "SLE", ["libre"], ["C"]),
];
