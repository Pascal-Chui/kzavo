# Règles de design de KZAVO

À lire avant de créer ou de modifier une page, un composant, un style ou l'affichage d'un jeu. Les règles marquées **obligatoire** sont vérifiées par `factory/tests/design.test.js` ou en revue.

## 1. Principes

- **Clarté d'abord.** Référence de ton : les sites produits sobres comme ElevenLabs. Beaucoup d'espace, une grille régulière, du texte noir sur fond blanc, une hiérarchie portée par la taille et la graisse des caractères, pas par la décoration.
- **Une action principale par zone.** Un seul bouton rouge (`.button.primary`) visible à la fois dans une zone ; les autres actions sont secondaires.
- **Le contenu remplit l'écran utile.** Sur ordinateur, un jeu occupe toute la largeur disponible ; les textes longs (règles, réglages, salle) s'ouvrent dans des fiches par-dessus le jeu. Pas de petit bloc perdu au milieu d'une grande page.
- **Pas de « look IA ».** Le site doit avoir l'air dessiné par une personne, pas généré.

## 2. Interdits (obligatoire)

- **Tout ce qui sort du modèle du site** : nouvelle couleur, nouveau style de bouton, effet de survol ou de lueur inventé. Voir la « Charte visuelle » d'[AGENTS.md](AGENTS.md) (section 2 bis).

- **Emojis** : aucun, nulle part (interface, traductions, contenus de jeu, messages, documentation affichée).
- **Symboles Unicode décoratifs** dans l'interface : ⏸ ▶ ◀ ✓ ✔ ✕ ✗ ↻ ⛶ ⏱ ★ ☆ ✦ ✨ ☰ ▾ et autres flèches ou pictos en caractères. Utiliser une icône SVG (section 5).
- Dans les jeux, un glyphe qui sert de pièce ou de carte ne doit jamais s'afficher en emoji couleur sur téléphone (caractères `Emoji_Presentation`, comme ⚡ ⚓ ☕ ⛵ ⌛). Pour des images (animaux, objets, drapeaux), prévoir de vraies illustrations dans `assets/`. Exception temporaire, à remplacer : `factory/renderer/symbols.js` (Symbole commun).
- Dégradés néon ou arc-en-ciel, lueurs (`glow`), ombres lourdes, verre dépoli décoratif.
- Barre de couleur sur un seul bord d'une carte, trait décoratif sous les titres, bandeaux d'accent.
- Cartes imbriquées dans des cartes, badges partout, texte en majuscules sur des paragraphes entiers.
- Paragraphes centrés (seuls les titres courts et les écrans de jeu plein écran peuvent l'être).
- Formules creuses (« Bienvenue dans l'expérience ultime… »), faux contenu (lorem ipsum, chiffres inventés présentés comme réels).

## 3. Typographie

- **Space Grotesk** (`--font-display`) : titres, boutons, navigation, noms de jeux. **Inter** : tout le reste. Ce choix est validé par le propriétaire ; ne pas en changer et ne pas ajouter de police.
- Échelle : titre de page 36–54 px (34–44 px sur téléphone), titre de section 20–24 px, texte 15–16 px, texte secondaire 13–14 px, jamais moins de 12 px.
- Interlignage du texte courant : 1,45 à 1,6. Titres serrés : 1 à 1,15.

## 4. Couleurs et formes

Toujours utiliser les variables de `styles.css` plutôt que de nouvelles couleurs.

| Rôle | Valeur |
|---|---|
| Fond des pages | `--paper` `#ffffff` |
| Texte | `--ink` `#14151c` |
| Texte secondaire | `--muted` `#575964` ; légendes `#8a8b94` |
| Traits et bordures | `--line` `#e8e8ec` |
| Action principale | `--red` `#c81d36` (bouton `.button.primary`) |
| Accent de marque | `--gold` `#ffc04d`, avec parcimonie |
| Barre du haut, blocs sombres | `#10121b` / `#11121a` |
| Fond du pied de page | `#10121b` (même noir que la barre du haut, liens blancs, survol doré) |
| Fond de la page de jeu | `#f3f3f6` derrière des blocs blancs bordés `#d6d6de` |

- Rayons (**obligatoire**) : rectangles aux coins arrondis, jamais de pilule ni d'ovale (`border-radius: 999px` interdit sur un bouton, une puce, un champ ou une bannière). 14–16 px pour les cartes et panneaux, 12 px pour les boutons, champs, listes et bannières, 10 px pour les puces de filtre. Seuls les points de couleur et boutons ronds de lecture sont des cercles, et les barres de progression ont des bouts arrondis.
- Bordure fine `1px solid var(--line)` plutôt qu'une ombre. Pas d'ombre sur les cartes du catalogue.
- Espacements en multiples de 4 px (8, 12, 16, 24, 32, 48, 56). Largeur maximale `--wrap` (1440 px), marges 34 px (ordinateur), 24 px (tablette), 15 px (téléphone).

## 5. Icônes (obligatoire)

- **Petits pictogrammes** (flèches, lecture, pause, coche, fermer, plein écran, étoile, joueurs, durée…) : icônes au trait en SVG définies une seule fois dans `styles.css` (variables `--i-nom`), affichées avec `<span class="ico ico-nom" aria-hidden="true"></span>` ou en `::before` avec `--ico: var(--i-nom)`. Elles prennent la couleur du texte.
- **Ajouter une icône** : la dessiner dans une grille 24 × 24, trait de 2, extrémités arrondies (ou forme pleine pour lecture, pause, étoile pleine), l'ajouter au bloc « Icônes » de `styles.css` avec sa classe `.ico-nom`. Ne pas importer de bibliothèque d'icônes.
- **Grandes icônes illustrées** (catégories, navigation) : sprite `assets/icons.webp` (fonction `sprite()` de `app.js`). Les visuels des jeux sont dans `assets/cards/`.
- Une icône seule dans un bouton a un `aria-label` traduit.

## 6. Composants

- **Boutons** : `.button.primary` (rouge, action principale), `.button.dark` (sombre), `.button` simple à bordure fine (secondaire), `.kz-link` (lien texte). Hauteur minimale 44 px sur téléphone.
- **Cartes de jeu** : image en haut ou en fond, nom en Space Grotesk, ligne joueurs et durée avec icônes `.ico-user` et `.ico-clock`, bouton de lecture rond.
- **Pied de page** : pleine largeur sur fond noir `#10121b`, comme la barre du haut. À gauche : logo, phrase courte, choix de la langue dans **un seul sélecteur compact** (icône globe + nom de la langue), jamais une rangée de boutons. À droite : colonnes de liens avec un petit intitulé gris (Jouer, Ensemble, Créer). En bas : ligne légale séparée par un trait fin. Sur téléphone : liens sur deux colonnes.
- **Page de jeu** : en-tête sombre avec retour au catalogue et langue, sur toute la largeur. **Sur ordinateur (960 px et plus)**, deux zones fixes qui remplissent l'écran sans faire défiler la page :
  - **colonne de gauche** (264 px) : nom du jeu, résumé des réglages en cours (« Contre l'ordinateur · Normal »), une rangée de boutons-icônes carrés de 48 px, puis sous un trait fin la bannière du tour, **les scores des joueurs et les lignes de décompte** (« Noirs : 2 · Blancs : 2 », une pastille par joueur sur toute la largeur, points à droite ; `placeInfo()` dans `play.js` les sort du plateau), et les outils empilés sur toute la largeur de la colonne, **texte centré** : Pause (`.button` bordé), **Nouvelle partie** en `.button.dark` et **Quitter** en `.button.primary` (rouge du site), comme les boutons de la fenêtre d'un jeu du catalogue. Les icônes sont **Comment jouer** (feuille `.ico-rules`), **Réglages** (engrenage `.ico-gear`), **Salle** (joueurs `.ico-users`, jeux en ligne seulement) et **Favori** (étoile, dorée quand le jeu est en favori) ;
  - **scène à droite** : bloc de la hauteur de l'écran (`100dvh` moins l'en-tête), qui ne bouge plus pendant la partie. Le plateau s'y agrandit jusqu'à remplir la hauteur (environ 90 % de la scène ou plus), centré, en gardant ses proportions (`fit.js`).
  - **Plein écran** : icône seule, **sans cadre**, dans le coin haut droit de la scène sur ordinateur, dans la rangée des outils sur téléphone. Exception à la règle des icônes : elle est dessinée en SVG dans la page (`stroke="currentColor"`, mêmes tracés que `--i-fullscreen` et `--i-close`), car une icône masquée sans fond devient invisible quand le téléphone force un thème sombre. Il met toute la page de jeu (colonne et scène) en plein écran ; le même bouton devient alors une croix (`.ico-close`) au même endroit pour en sortir, et « Quitter » disparaît. Sur téléphone et tablette, il est sur sa propre ligne au-dessus du plateau, à droite, pour ne jamais cacher une case.
  - **Message de connexion** (« Connecte-toi avec Google pour garder tes points ») : jamais dans la scène, pour ne pas réduire ni déplacer le plateau quand il apparaît. Ordinateur : en bas de la colonne de gauche, sous un trait fin, bouton `.button.dark` sur toute la largeur. Téléphone : sous le plateau. Masqué en plein écran.
  - **Téléphone et tablette** (moins de 960 px) : un en-tête compact, puis le plateau sur toute la largeur. Ligne 1 : titre et réglages en cours à gauche, icônes à droite (40 px sous 520 px de large). Ligne 2 : bannière du tour qui prend la place libre, puis Nouvelle partie (`.button.dark`) et Quitter (`.button.primary`) réduits à leur icône, et l'icône plein écran sans cadre. Ligne 3 : les scores en pastilles sur une ligne et le décompte en petit texte. Le message de connexion vient sous le plateau.
  Chaque icône ouvre une fiche (`<dialog class="kz-sheet">`) par-dessus le jeu, identique à la fenêtre d'un jeu du catalogue : fond blanc, rayon 20 px, croix ronde sombre `.close-dialog`, titre 28 px, boutons `.button.dark` (Annuler) et `.button.primary` (Sauvegarder) alignés à gauche ; à l'ouverture, le focus va à la fiche, rien ne s'allume ; panneau blanc centré sur ordinateur, feuille qui monte du bas sur téléphone, croix de fermeture, Échap et clic sur le voile la ferment.
- **Disposition des jeux (obligatoire, tous les jeux)** : chaque plateau est redimensionné et repositionné pour remplir la scène, sur ordinateur comme sur téléphone. Un jeu nouveau ou modifié doit respecter ces règles avant sa pull request :
  - **Remplir** : sur ordinateur, la zone jouable (cases, cartes, pièces, boutons du plateau) occupe environ 90 % de la scène sur la dimension qui limite (hauteur pour un plateau carré, largeur pour une rangée de cartes). Sur téléphone, elle prend toute la largeur. Jamais de petit plateau collé en haut à gauche d'un grand cadre vide.
  - **Mécanisme commun** (`factory/ui/fit.js`, appelé par `fit()` dans `play.js`) : les grilles (`.kz-grid`, `.kz-dots`) sont mises à la largeur puis réduites pour tenir en hauteur (`fitBoard`) ; les jeux sans grille (cartes, dés, allumettes, claviers, textes) sont agrandis d'un même facteur, jusqu'à 1,75 fois, par `growBoard()` sur ordinateur, et un plateau trop haut est réduit (jusqu'à 0,7 sur ordinateur, 0,75 sur téléphone) pour ne pas faire défiler la page. Le facteur est gardé pendant la partie : le plateau ne grandit pas d'un coup quand une ligne apparaît. Une nouvelle pièce se dessine donc en tailles fixes (px) ou relatives à la largeur, jamais en `vh`, pour que ce facteur s'applique.
  - **Ne pas bouger** : la scène a une hauteur fixe ; ce qui change pendant la partie (main de cartes, messages) ne doit ni pousser le plateau ni faire apparaître de barre de défilement. Prévoir la place de la plus grande main ou du plus long message.
  - **Centrer** : le plateau est centré dans la scène ; les boutons d'action du plateau (`.kz-actions`, Effacer, Valider) sont centrés sous lui ; une courte rangée de lettres ou de touches est centrée. Les listes de texte (indices, règles) restent alignées à gauche.
  - **Deux zones de jeu** (mer adverse et ta flotte, deux cartes) : côte à côte sur ordinateur, l'une sous l'autre sur téléphone, chacune avec son titre (exemple : `.kz-fleet.duel` dans `play.css`).
  - **Textes** : consignes 17 px, textes secondaires 16 px, jamais moins de 13 px dans le plateau (intitulés de grilles compris). Les scores et décomptes vont dans la colonne de gauche (`placeInfo()`), pas sous le plateau. Un décompte dessiné dans un bloc du plateau (Sudoku, Démineur, Gemmes…) porte la classe `kz-count` : la page en met une copie dans la colonne et le masque dans le plateau.
  - **Le coin haut droit de la scène** est réservé à l'icône plein écran : rien d'important dessous.
  - **Vérifier** : la page d'audit `factory/tests/disposition.html` ouvre tous les jeux un par un et mesure, pour chacun, la part de la scène occupée, les débordements et les petits textes. Avec le serveur local lancé à la racine :
    ```sh
    msedge --headless=new --window-size=1500,900 --virtual-time-budget=500000 --dump-dom \
      "http://localhost:8765/factory/tests/disposition.html?w=1440&h=860"        # ordinateur
    msedge --headless=new --window-size=600,900 --virtual-time-budget=500000 --dump-dom \
      "http://localhost:8765/factory/tests/disposition.html?w=390&h=844"         # téléphone
    ```
    Le résultat JSON est dans `<pre id="out" data-done="1">`. Pour un seul jeu, ajouter `&game=identifiant` (et `&click=Texte du bouton` pour passer à la phase suivante, comme « Je suis prêt ») ; avec `--screenshot=capture.png` à la place de `--dump-dom`, on obtient la capture. À zéro : `overflowY`, `pageScroll` (sauf jeux à lire longuement, comme Qui fait quoi sur téléphone), `overflowX`. La mesure ne compte que les éléments cliquables : un jeu surtout fait de texte se juge sur la capture.
- **Emplacements prévus pour la publicité (pas encore utilisés)** : (1) sur grand écran, les bandes vides à gauche et à droite du plateau dans la scène, qui apparaissent quand le plateau est plus haut que large (Alignement 4, dames, grilles) ; (2) le bas de la colonne de gauche, sous les outils (au-dessus du message de connexion quand il est affiché). Un encart ne doit jamais réduire le plateau, couvrir un bouton ni bouger pendant la partie. Pas d'encart sur téléphone pendant une partie, ni dans les fiches, ni en plein écran.
- **Fiche Réglages** : mode (contre l'ordinateur ou à plusieurs), joueurs, difficulté, niveau, thèmes… puis « Annuler » et « Sauvegarder ». Rien ne s'applique avant « Sauvegarder » ; fermer la fiche autrement rend les réglages d'avant. Sans partie en cours, « Sauvegarder » lance une partie avec ces réglages ; pendant une partie, on demande avant de recommencer, et si l'on continue, les réglages attendent la prochaine « Nouvelle partie » (bandeau jaune sous le titre).
- **Barre de navigation** : la position des menus ne change pas avec la langue. Chaque libellé prend la largeur de sa traduction la plus longue parmi les cinq langues (`stabilizeNav()` dans `app.js`). Un nouveau menu passe par le même mécanisme.
- **Défilement** : la barre du navigateur est masquée sur la page (elle décalait le site). `scroll.js` affiche à la place un indicateur fin, sous l'en-tête, qui apparaît pendant le défilement ou au survol du bord droit et que l'on peut faire glisser. Toute nouvelle page charge `scroll.js`. Les zones internes qui défilent gardent une barre fine (6 px) et discrète ; jamais de grosse barre grise.
- **Informations de partie** (toutes les pages de jeu) : le bouton « Retour au catalogue » et les outils (Nouvelle partie, Plein écran, Quitter) sont de la même famille que les boutons de l'accueil : rayon 12 px, Space Grotesk 14 px gras, icône 18 px ; variante sombre bordée sur l'en-tête, variante blanche bordée sur fond clair. Le tour est une bannière à la couleur du joueur (pastille + nom). Les scores sont des pastilles, une par joueur, à sa couleur ; celle du joueur dont c'est le tour est encadrée. Le chrono est un bloc bien visible : gros chiffres (24–34 px) et barre du temps restant, qui passent au rouge dans les dernières secondes. Couleurs des joueurs : variable `--pc` selon `data-owner` (`play.css`).
- **Police sur la page de jeu** : Space Grotesk pour tout ce qui structure le jeu (tour, scores, chrono, consignes, boutons, cases, intitulés des réglages), Inter pour le texte courant. Textes secondaires à 16 px, règle à 17 px.
- **Jeux chronométrés** (chrono ou temps réel) : la partie s'ouvre sur un écran « Prêt à jouer ? » avec la règle et un bouton Commencer ; le chrono ne part qu'au clic. Cette carte (comme celles de pause et d'erreur, `.kz-gate`) remplit toute la scène, contenu centré, et n'est jamais agrandie par `growBoard()` : son bouton garde la taille des boutons du site. Un bouton Pause (outils, à côté de Nouvelle partie) arrête le chrono et masque le plateau ; la partie se met aussi en pause quand on quitte l'onglet. Logique dans `play.js` (`gameNow()`, `pauseGame()`, `resumeGame()`).
- **Bouton profil** : présent dans l'en-tête de toutes les pages (accueil, jeux, atelier), à droite après la langue. Hors de l'accueil, il mène à « Ton espace » (`#profil` sur l'accueil) et montre la photo du compte Google quand le joueur est connecté (`factory/ui/profile-link.js`). Une partie en cours demande confirmation avant de partir.
- **Salles (jouer à plusieurs)** : « Créer une salle » ne quitte pas la page du jeu : la fenêtre « Jouer en salle » reste ouverte et montre l'invitation (QR code, code avec « Copier le code », lien avec « Copier le lien » ; le lien ne s'ouvre pas dans une nouvelle page). La liste des joueurs marque l'hôte, « toi » et les joueurs sans compte. Seul l'hôte lance la partie ; les invités lisent « C'est l'hôte qui lance la partie ». Dans un jeu jusqu'à 10 joueurs, l'hôte joue (place 1) ; dans un grand quiz, son écran présente. Un même compte n'entre qu'une fois : un téléphone connecté avec le compte de l'hôte (ou d'un joueur déjà présent) est refusé et peut « Continuer sans compte ». Pendant la partie, la salle (« Salle … · 2 joueurs », « Tu joues : … ») s'affiche dans la colonne de gauche, sous la bannière du tour, jamais sur la scène (le plein écran garde sa place habituelle) ; « Quitter » devient « Fermer la salle » pour l'hôte et « Quitter la salle » pour un joueur. Les autres joueurs ne sont jamais présentés comme l'ordinateur. En fin de partie, le gagnant a la fête de victoire (« Tu as gagné ! »), le perdant une carte sobre « Perdu ! » et une égalité « Égalité ! », sans fête, toutes avec Rejouer et Quitter. **Revanche** : Rejouer propose de rejouer aux autres (« Ana veut rejouer » et un bouton Rejouer dans la colonne) ; la partie repart, mêmes places, dès que tous les joueurs l'ont demandé. En attendant le lancement, la scène garde le plateau du jeu (partie neuve, qu'on ne peut pas toucher) : la salle reste sur la page du jeu. **Quitter** : on confirme (« Quitter la salle ? » avec « Rester dans la salle » et « Quitter la salle » ; pour l'hôte « Fermer la salle ? »), puis on revient au jeu seul. Les autres sont prévenus : « Ana a quitté la salle » dans la colonne (plus de revanche possible), ou « L'hôte a fermé la salle » avec « Retour au jeu ». Un invité peut toujours quitter. Le bouton de l'en-tête devient « Retour au jeu ». Changer de langue redessine la salle. La salle suit la police et les bordures du jeu.
- **Difficulté et niveau** : deux réglages différents, chacun sous son propre intitulé. « Difficulté » règle la force de l'ordinateur ou la taille du défi ; « Niveau » est une étape numérotée d'un jeu à niveaux (Gemmes, Pousse-caisses, Taquin…). Dans un jeu à niveaux, la liste « Niveau » ne montre que les numéros, et la difficulté du niveau choisi s'affiche à part, en lecture seule, sous « Difficulté ».
- **Force des adversaires** : les jeux de stratégie contre l'ordinateur ont cinq difficultés, facile, moyen, normal, difficile et avancé, « normal » par défaut. Les niveaux faibles jouent bien mais se trompent parfois (`mistakes`, `spread`, `safe` dans `components/ai.js`) ; ils ne jouent pas au hasard. Un changement de réglage se vérifie par un tournoi contre un joueur simulé : au niveau facile, un joueur occasionnel doit gagner le plus souvent ; au niveau avancé, presque jamais.
- **Comment jouer** : fiche ouverte par l'icône feuille : description, « Pour gagner », puis les règles complètes, toujours dépliées. Sur téléphone et tablette, la hauteur du titre du jeu est réservée pour la plus longue des cinq langues (`reserveText()` dans `play.js`) : changer de langue ne fait pas bouger le plateau. Sur ordinateur, rien n'est réservé : le plateau est dans sa propre colonne et ne bouge pas, et un vide sous le titre ne servirait à rien.
- **Taille des éléments de jeu** : les consignes font au moins 17 px, les listes à trouver (mots, objets) sont des pastilles de 17 px placées à côté du plateau sur grand écran, jamais une ligne de petit texte sous la grille.
- **Listes déroulantes** : jamais le menu natif du système sur ordinateur. `select.js` (chargé par toutes les pages) remplace l'affichage de chaque `<select>` par un bouton au style du site et un menu blanc arrondi (coche sur le choix actif, survol gris, clavier complet). Le `<select>` reste dans la page : le code continue d'utiliser `value` et l'événement `change`. Sur écran tactile, le sélecteur du téléphone est gardé. Une liste qui doit rester native porte `data-native-select` sur un parent.
- **Pièces en relief** (dés de Cochon, Course des comètes et Moisson d'étoiles, billes de Code secret, ballons et confettis, graines et plateau de l'Awalé, pierres des Gemmes) : jamais en dégradé CSS, que les modes sombres recolorent (le reflet blanc devient une tache noire). Chaque pièce est une petite image SVG (`factory/play/marbles/`, `factory/play/celebrate/`, `factory/play/awale/` pour le plateau en bois, les trous et les graines, `factory/play/gems/` pour les pierres, sur un plateau sombre dans les deux thèmes, `factory/play/dice/` pour les dés : blancs, coins arrondis, bordure fine et socle gris comme les cartes, points à l'encre du site, dé vide en pointillés avant le premier lancer) affichée avec `color-scheme: only light`. Couleurs franches et assez foncées, reflet net en haut à gauche, ombre portée légère. Testé en thème clair et sombre.
- **Animations des pièces** : un coup se voit. Aux Gemmes, les deux pierres glissent l'une vers l'autre (environ 220 ms) ; un échange refusé fait se croiser les pierres puis les ramène à leur place avec un petit tremblement ; les pierres alignées gonflent puis s'effacent, et les colonnes tombent avec un léger rebond ; quand plus aucun échange n'est possible, les pierres s'effacent, le nouveau plateau apparaît et la ligne du score le dit ; après 8 secondes sans jouer, deux pierres d'un échange possible se soulèvent deux fois (même mouvement que la pierre choisie). Rien de tout cela si l'utilisateur limite les animations.
- **Jeux en construction** : un jeu qui fonctionne mais n'est pas encore finalisé (graphismes) porte sur sa carte un voile gris opaque et un badge « En construction » en haut à gauche (icône `.ico-construction`). La carte reste cliquable : la fenêtre du jeu explique qu'il est en construction, sans bouton Jouer, et la page de jeu affiche le même message. Seul un compte au rôle « admin » (table `profiles`, lu par `factory/ui/role.js`) voit le bouton Jouer et ouvre le jeu. Pour ouvrir un jeu à tous : `"ready": true` dans `factory/site/games.json`, puis `npm run site`. Les jeux ouverts passent en tête des « Jeux populaires », et « Jeu aléatoire » les choisit en priorité.
- **Fête de victoire** : quand un joueur de l'appareil gagne, des ballons montent et des confettis tombent pendant environ 7 secondes, avec dix célébrations différentes tirées au hasard, jamais deux fois de suite la même (`factory/ui/celebrate.js`), sans bloquer les clics, une seule fois par partie, et rien si l'utilisateur limite les animations.
- **Écrans projetés** (Mot de passe, quiz) : très grands caractères, contraste fort, une information principale par écran, commandes clavier indiquées discrètement.

## 7. Téléphone et accessibilité (obligatoire)

- Concevoir d'abord pour 390 px de large ; aucune barre de défilement horizontale.
- Zones tactiles d'au moins 44 × 44 px, espacées.
- Contraste AA au minimum ; focus clavier toujours visible.
- Respecter `prefers-reduced-motion`. Animations courtes (150–250 ms), jamais décoratives en boucle.
- Le lecteur d'écran reçoit un texte traduit pour chaque élément interactif.

## 8. Vérifier le rendu

Avant une pull request qui touche l'affichage, regarder la page en largeur ordinateur (1440 px) et téléphone (390 px). Sous Windows, avec un serveur local lancé à la racine (`python -m http.server 8765`) :

```sh
"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless=new --hide-scrollbars \
  --window-size=390,844 --virtual-time-budget=5000 --screenshot=capture.png "http://localhost:8765/index.html"
```

**Thème clair et thème sombre (obligatoire)** : le site est clair, mais beaucoup de téléphones et d'extensions forcent un mode sombre qui recolore la page. Toute modification d'affichage se regarde dans les deux thèmes. Le thème sombre forcé se simule en ajoutant à la commande ci-dessus `--force-dark-mode --enable-features=WebContentsForceDark`.

Vérifier : rien ne déborde, rien ne se chevauche, aucun emoji, aucun texte dans une autre langue que celle choisie, un seul bouton principal par zone, et dans le thème sombre : textes lisibles, pièces et icônes qui gardent leur sens (une bille noire ne doit pas devenir blanche).
