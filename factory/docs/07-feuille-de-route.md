# Feuille de route

> Les durées sont des **estimations** pour un développeur à temps plein qui connaît la factory. Les nombres de jeux viennent du calcul de [04-composants-prioritaires.md](04-composants-prioritaires.md).

## Lecture rapide

Un jeu « couvert » a toutes ses **briques** disponibles. Pour certains, il reste une **règle spécifique** à écrire (la capture aux échecs, le comptage au go, les annonces à la belote). La feuille de route maximise d'abord le nombre de jeux couverts, puis s'attaque aux règles les plus demandées.

| Phase | Contenu | Jeux couverts (cumul) | Durée (estimation) |
|---|---|:-:|:-:|
| 1 — fait | Moteur, 9 composants, IA, sauvegarde, synchro, 8 jeux en 5 langues, 51 tests | 23 / 100 | — |
| 2 — en grande partie fait (vague 2) | Générateur de mots, saisie, générateurs d'énigmes, 14 jeux de plus ([08-vague-2.md](08-vague-2.md)). Reste : dictionnaire complet (vague 9), sudoku et nonogramme (vague 4) | 40 / 100 | — |
| Vague 3 — fait | Pièces et déplacements (`PC`, `MV`) : brique `board`, 10 règles, 13 jeux de plateau et de réflexion ([15-vague-3.md](15-vague-3.md)) | 51 / 100 | — |
| Vague 4 — fait | Grilles logiques (`puzzle`), chemins, calculs, groupes de mots, paliers, frise : 11 jeux ([16-vague-4.md](16-vague-4.md)). 48 jeux jouables au total | 51 / 100 (briques déjà comptées) | — |
| Vague 5 — fait | Temps réel (`RT`), réflexes, cartes rapides, Passe-mots en plein écran, salles avec QR code (base) : 11 jeux ([17-vague-5.md](17-vague-5.md)). 59 jeux jouables au total | 57 / 100 | — |
| 3 | Temps réel, médias, pièces | 66 / 100 | 3 à 4 semaines |
| 4 | Plateaux-parcours, combinaisons, manches | 83 / 100 | 3 à 4 semaines |
| 5 | Enchères, plis, vote, rôles secrets, dessin | 100 / 100 | 4 à 6 semaines |

## Phase 2 — les briques les plus rentables

1. **`GEN` Générateurs** (+10 jeux) : un cadre commun « générer une grille, vérifier qu'elle a une solution unique, la noter en difficulté », puis des générateurs pour Sudoku, Démineur, Taquin, Nonogramme, Mots mêlés, Calcul mental. Attention : chaque générateur reste un algorithme propre ; le cadre évite de réécrire la difficulté, la graine et la vérification.
2. **`W` Dictionnaire** (+7 jeux) : liste de mots français et anglais, validation, tirage de mots. À vérifier avant tout : **la licence de la liste de mots** (privilégier une liste sous licence libre, éviter les dictionnaires commerciaux).
3. **`MV` Déplacements déclaratifs** (+6 jeux, **livré en vague 3**) : glisser, sauter, pousser, décrits en JSON (`{ "step": [[0,1]], "slide": true }`), base des dames, du taquin, de la fusion de tuiles et du serpent.

Règles à écrire en parallèle, par ordre de popularité : Mot mystère, Sudoku, Solitaire (Klondike), Dames.

## Phase 3 — vitesse et contenus

4. **`RT` Temps réel** (+6 jeux) : actions simultanées horodatées, arbitrage « premier arrivé », latence réseau. Base du quiz en direct et des jeux de réflexes.
5. **`MED` Médias** (+9 jeux) : images et sons référencés dans les contenus, préchargement, poids adapté au mobile. **Point de vigilance juridique** : ne pas utiliser de musique ou d'images sans licence (blind test notamment).
6. **`PC` Pièces** (+5 jeux, **livré en vague 3** dans `components/board.js`) : pièces typées avec propriétaire et rang (échecs, dames, mahjong, pousse-caisses).

## Phase 4 — plateaux et combinaisons

7. **`P` Plateaux-parcours** (+9 jeux) : graphe de cases (parcours circulaire, raccourcis, cases spéciales) pour Petits chevaux, Serpents et échelles, Backgammon, jeu de propriétés, quiz sur plateau.
8. **`MLD` Combinaisons** (+4 jeux) : reconnaître suites, brelans, carrés (Rami, Yams, Président, poker).
9. **`R` Manches et phases** (+4 jeux) : enchaîner des phases (enchères, jeu, décompte) et des manches.

## Phase 5 — jeux de table et d'ambiance

10. **`BID` Enchères** et **`TR` Plis** (+8 jeux) : belote, tarot, dame de pique, pique, bridge, poker. Le poker et le vingt-et-un restent **sans argent réel**.
11. **`VO` Vote**, **`RO` Rôles secrets**, **`DR` Dessin** (+9 jeux) : loup-garou, l'intrus, dessine et devine, téléphone dessiné. Ces jeux demandent une **modération des contenus** adaptée aux adolescents.

## Vagues suivantes (plan validé)

| Vague | Briques | Jeux |
|---|---|---|
| 4 — fait | grilles logiques (`puzzle`), `flow`, `combine`, `groups`, `ladder`, `timeline` | Sudoku, Calcudoku, Nonogramme, Relier les couleurs, Énigmes logiques, Atteindre la cible, Faire 24, Groupes de mots, Vrai ou faux, Quiz à paliers, Frise |
| 5 — fait | temps réel, réflexes, salles multi-téléphones (base) | Serpent, Réflexes, Séquence, Course de frappe, Speed, Bataille corse, Attrape-totem, Symbole commun, Bataille, Quiz en direct, Passe-mots |
| 6 — prochaine | plateau-parcours, dés avancés | Petits chevaux, Serpents et échelles, Backgammon, Quiz sur plateau, Propriétés, Conquête, Colons, Enquête, Pose de tuiles, Loto, Devine qui |
| 7 | combinaisons, manches | Solitaire, Cellules libres, Araignée, Président, Rami, Pouilleux, Pêche, Menteur, Yams, Dix mille, Dés menteurs, Pierre-feuille-ciseaux, Vingt-et-un |
| 8 | vote, rôles, dessin, cartes et drapeaux (provisoires) | Loup-garou, Célébrités, Indices en équipes, Tu préfères, Action ou vérité, Réponses drôles, Petit bac, Dessine et devine, Téléphone dessiné, Drapeaux, Carte |
| 9 | plis, enchères, dictionnaire complet | Belote, Tarot, Dame de pique, Pique, Bridge, Poker, Mots sur plateau, Grille de lettres, Mots croisés, Blind test |

## Demandes à venir

| Demande | État |
|---|---|
| **Salles de groupe** : QR code, lien ou code ; jusqu'à 100 joueurs ; profil invité temporaire ; points gardés en connectant son compte Google | Base livrée en vague 5 (`net/room.js`, `net/qr.js`). Fonctionne entre onglets d'un même navigateur. Entre téléphones : activer `realtimeRooms` dans `config.js` (Supabase Realtime, offre gratuite), puis mesurer les quotas de messages |
| **Téléphone sur le front** : incliner vers l'avant ou l'arrière, ou glisser à gauche ou à droite, pour valider ou passer | À faire. Il faut une brique « mouvement » : capteur d'orientation, avec permission sur iPhone, et repli sur le glissement du doigt. Passe-mots et Devine qui en profiteront |
| **Plein écran** | Livré en vague 5. Revu pour tous les jeux : plein écran sans défilement, plateau agrandi, panneau de réglages, confirmation avant de quitter ([18](18-ecran-et-mot-de-passe.md)) |
| **Passe-mots** (thèmes, chrono réglable et visible, diapositives par équipe) | Livré en vague 5. Puis : 50 s, 5 séries par équipe, 5 niveaux, équipes et joueurs nommés, pause, scores, mode présentation au clavier et à la télécommande ([18](18-ecran-et-mot-de-passe.md)). Banques de mots enrichies : 23 thèmes de mots courants, 40 mots simples par niveau (jamais de mot composé), dans les cinq langues |
| **Quiz créés avec l'IA** (texte ou dictée, énigmes à 10 indices ou questions à choix) | Livré ([19](19-quiz-ia.md)) : page `factory/quiz/`, jeu `quiz-perso`, partage par lien, quiz biblique écrit à la main. La création appelle OpenAI par la passerelle Supabase ; jouer reste gratuit. Mise en ligne : voir [12](12-deploiement.md) |
| **Billes 3D, ballons et confettis** | Livré pour Code secret (billes de couleur) et la fête de victoire de tous les jeux. À planifier : **billes 3D noires et blanches** pour les jeux de pions bicolores (Dames, Reversi, Go, Gomoku, Alignement de 4, Awalé), même matière brillante en images SVG, validées en thème clair et sombre ; puis les autres jeux à couleurs (Relier les couleurs, Gemmes) |
| **Drapeaux et visuels** | Provisoires (vague 8) ; les visuels définitifs seront fournis par l'utilisateur |

## Chantiers transversaux

| Chantier | Pourquoi | Quand |
|---|---|---|
| **Intégration à l'interface KZAVO** | Brancher le catalogue sur `registry.list()`, créer un renderer DOM tactile et réunir les catalogues de traduction de la factory avec ceux de `locales/`. À coordonner avec l'agent qui travaille sur l'interface. | Dès la validation de cette branche |
| **Serveur faisant autorité** | Indispensable pour les jeux de cartes en ligne entre inconnus (sinon chaque appareil connaît les cartes cachées). Implique un hébergement : choix et éventuels coûts à décider par toi. | Avant tout jeu de cartes en ligne |
| **Performance de l'IA** | Éviter la copie complète de l'état à chaque coup simulé. Fait en vague 3 pour les plateaux : `board` cherche en interne (alpha-bêta sans copie du moteur, prise du roi), moins de 0,5 s par coup au niveau difficile. Reste : go au-delà de 9×9. | En partie fait |
| **Contenus** | Banques de questions originales dans les cinq langues, relecture des traductions par des locuteurs natifs, contrôle qualité des faits. | Continu |
| **Intégration continue** | Lancer `npm test` à chaque push (GitHub Actions est gratuit pour un dépôt public ; à confirmer selon la visibilité du dépôt). | Après validation |
| **Versionnage des sauvegardes** | Migrer une sauvegarde quand la version d'un jeu change, plutôt que la refuser. | Phase 3 |

## Règle de travail

Avant de coder un nouveau jeu, se demander : **quelle brique manque, et combien d'autres jeux en profiteraient ?** Si la réponse est « aucun », la logique va dans une règle (`rules/`) ; sinon, elle mérite un composant.
