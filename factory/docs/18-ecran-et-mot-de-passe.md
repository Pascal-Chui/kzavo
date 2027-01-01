# Disposition de l'écran et Mot de passe

Ce document décrit deux chantiers :
- **(A)** la page de jeu commune mieux adaptée à l'écran, pour tous les jeux ;
- **(B)** le jeu « Mot de passe » (identifiant `passe-mots`), pensé pour être projeté sur un grand écran.

## (A) Disposition de l'écran, pour tous les jeux

Tout se passe dans la page de jeu commune (`play/index.html`, `play/play.js`, `play/play.css`) et dans trois briques d'interface rangées dans `ui/`. Aucun jeu n'a été modifié.

```
Ordinateur (≥ 960 px)                         Téléphone
┌──────────────┬──────────────────────────┐   ┌──────────────────────┐
│ Titre        │ État   [↻] [⛶] ([✕])     │   │ Titre                │
│ ▾ Réglages   │ ┌──────────────────────┐ │   │ ▸ Réglages · résumé  │
│   champs…    │ │ plateau agrandi à la │ │   │ État   [↻] [⛶]       │
│ [Lancer]     │ │ place disponible     │ │   │ ┌──────────────────┐ │
│ Salle        │ └──────────────────────┘ │   │ │ plateau          │ │
└──────────────┴──────────────────────────┘   └──────────────────────┘
```

### Panneau de réglages (`ui/settings-panel.js`, brique `@settings-panel`)
- Sur ordinateur, une colonne fixe à gauche (300 px, 340 px sur très grand écran). Sur téléphone, un volet repliable au-dessus du jeu. Le titre du volet montre toujours un **résumé** des réglages en cours (difficulté, joueurs, réglages propres au jeu).
- Les champs sont décrits sans connaître le jeu : `number`, `choice`, `themes` (cases à cocher avec « Tout cocher » et « Tout décocher ») et `teams` (nombre d'équipes, joueurs par équipe, noms facultatifs). La page les tire des `settingsSpec` des règles.
- **Un réglage ne casse plus une partie en cours.** Avant le premier coup, la partie est relancée aussitôt avec le nouveau réglage. Après, le réglage attend le bouton « Lancer la partie », qui demande confirmation.
- Sur téléphone, le volet se replie au premier coup.
- Les champs inutiles sont cachés : le mode « contre l'IA » pour un jeu sans solo, et le nombre de joueurs quand il est fixe.

### Plateau agrandi (`ui/fit.js`, brique `@stage-fit`)
- Les grilles (`.kz-grid`, `.kz-dots`) prennent toute la largeur de la zone de jeu. `fitBoard()` les réduit ensuite juste assez pour que tout tienne en hauteur. Les cases restent carrées, avec un plancher de 18 px par colonne.
- La hauteur disponible vient de la fenêtre réelle (`visualViewport`, `100dvh`). Elle est recalculée à chaque changement de taille, d'orientation et de plein écran.
- La variable CSS `--stage-h` sert aussi aux diapositives (Mot de passe), aux gros boutons des jeux de réflexes, aux cartes rondes (Symbole commun) et au Simon.
- La taille du texte des cases suit la taille de la grille (unités `cqi`, réglables par `--cell-ratio`).

### Plein écran sans défilement
- Le bouton ⛶ utilise l'API plein écran du navigateur. Sans cette API (iPhone), un mode « immersif » couvre la fenêtre.
- Dans les deux cas, la zone de jeu fait `100dvh`, la page ne défile plus (`overflow: hidden`) et les marges respectent les encoches (`safe-area-inset`).
- Les boutons ↻ (nouvelle partie), ⛶ et ✕ (quitter, visible en plein écran) sont **en haut**, dans la barre d'état, à l'écart de la zone où l'on touche pour jouer. Échap quitte le mode immersif.

### Confirmation (`ui/confirm.js`, brique `@confirm`)
- Une partie est « en cours » quand au moins un vrai coup a été joué (les tops d'horloge ne comptent pas) et qu'elle n'est pas finie.
- Dans ce cas, une boîte de dialogue demande confirmation avant de recommencer (↻, « Lancer la partie »), de quitter (✕, « ← Jeux », le logo) ou de fermer l'onglet (`beforeunload`).
- Le bouton qui a le focus est « Continuer la partie » : un appui de trop sur Entrée ne détruit rien.

### Tests
`tests/ecran.test.js` vérifie :
- le calcul de réduction des grilles ;
- la règle « partie en cours » ;
- les bornes et le résumé du panneau, ainsi que « tout cocher » et « tout décocher » ;
- que **tous les jeux du manifeste** se lancent et se dessinent, avec des grilles qui annoncent leurs colonnes ;
- la place des boutons de sortie, la confirmation et le plein écran sans défilement.

### Limites
- Le calcul se fait dans le navigateur. Les tests vérifient la logique, pas le rendu réel : il faut encore vérifier sur un vrai navigateur, un téléphone et un vidéoprojecteur.
- Les modules JavaScript importés par `play.js` n'ont pas de numéro de version : après une mise en ligne, GitHub Pages peut servir l'ancienne version environ 10 minutes.

## (B) Mot de passe : réglages, pause, mode présentation

### Réglages (panneau de la page de jeu)
| Réglage | Par défaut | Bornes |
|---|---|---|
| Difficulté | Normal | Facile, Normal, Moyen, Difficile, Expert |
| Équipes et joueurs | 2 équipes, 2 joueurs par équipe | 2 à 8 équipes, 1 à 8 joueurs par équipe |
| Durée du chrono (secondes) | **50** | 10 à 300 |
| Séries par équipe | **5** | 1 à 20 |
| Thèmes des mots | tous | sélection multiple, « Tout cocher » et « Tout décocher » |

- **Équipes** : par défaut « Équipe 1 », « Équipe 2 »… Le nom est modifiable : il devient le nom du « joueur » du moteur, et il apparaît partout, jusqu'au classement.
- **Joueurs** (facultatif) : celui qui fait deviner change à chaque série de son équipe, et son nom s'affiche sur l'écran « prête ? ». Sans nom saisi, la convention est la suivante :
  - équipe 1 : Joueur 1, 2, 3… ;
  - équipe 2 : Joueur A, B, C… ;
  - équipe 3 : Joueur I, II, III… ;
  - équipe 4 : Joueur α, β, γ….
- **Niveaux** : seul le mélange des 5 mots change. Chaque mot trouvé vaut 1 point, quel que soit son niveau et le chrono ne dépend plus de la difficulté.

| Niveau | Mélange | Points max |
|---|---|---|
| Facile | F F F F M | 6 |
| Normal | F F M M D | 9 |
| Moyen | F M M M D | 10 |
| Difficile | M M D D D | 13 |
| Expert | M D D D D, mots difficiles tirés dans la **seconde moitié** des listes (les banques rangent les mots difficiles du plus courant au plus rare) | 14 |

### Pause (`components/pause.js`, brique `pause`)
- Actions `pause.pause` et `pause.resume`, que n'importe quelle équipe peut déclencher. Une règle dit quand la pause est possible grâce à la politique `pause.allowed` ; pour Mot de passe, c'est pendant un mot.
- Pendant la pause, l'échéance n'expire pas. À la reprise, l'événement `pause.end { duration }` la repousse de la durée de la pause. Le composant `timer` se met aussi en pause : n'importe quel jeu chronométré peut s'en servir.
- La vue ne contient plus le mot pendant la pause : l'écran montre « Pause », le temps restant figé et « Reprendre ».
- Le temps reste déterministe : il vient de l'horloge de la partie, jamais de l'heure de l'appareil.

### Mode présentation
Le déroulé suit un diaporama :
1. « Équipe X, prête ? », avec le numéro de série et le nom de celui qui fait deviner ;
2. un écran par mot ;
3. fin de série (bilan et points gagnés) ;
4. après chaque tour complet, les scores ;
5. l'équipe suivante… puis le classement final (gagnant ou égalité).

- **Décompte** : après « Prêts ! », un grand « 3, 2, 1, Go ! » (une seconde chacun, sur la couleur de l'équipe) laisse le temps de se placer ; le premier mot apparaît et le chrono part seulement ensuite. Option `countdown` de la règle (3 par défaut, 0 pour s'en passer). Avec le réglage « Chrono : Désactivé » (option `untimed`), ni décompte ni chrono : un mot passé est perdu et la série finit quand chaque mot est trouvé ou passé (voir « Réglage Chrono » dans 05-format-configuration.md). Une pause pendant le décompte l'arrête, la reprise le continue.
- **Couleurs des équipes** : chaque équipe garde la couleur de sa pastille de score (`--pc` selon `data-owner`, 8 couleurs dans `play.css`), sur le titre « prête ? », le décompte et l'écran du mot.
- **Bilan de série corrigeable** : chaque mot du bilan est un bouton. Un mot trouvé se touche pour l'annuler (croix, le point est retiré) ; un mot annulé, passé ou pas trouvé à temps se touche pour le compter (coche, le point est donné). Action `fix` de la règle, possible seulement sur l'écran de fin de série.
- **Choix des mots** (banques `content/passe-mots-<langue>.json`, réécrites en janvier 2027 après une partie test) : mots de tous les jours qu'un jeune de 18 ans, ou quelqu'un qui apprend la langue, connaît ; surtout des noms concrets (objets, lieux, animaux, plats, métiers, fêtes), qu'on fait trouver en une dizaine de secondes avec un indice. Pas de mot rare (« bourrasque ») ni de mot abstrait difficile à faire deviner (« veille »), pas de mot composé, un mot n'apparaît qu'une fois dans la banque (hors thème `classic`, la liste du propriétaire, gardée telle quelle). Le niveau difficile reste courant, juste un peu moins fréquent.
- **Pas de mot en double d'une partie à l'autre** : dans une partie, un mot ne sort qu'une fois ; la page de jeu garde aussi sur l'appareil (localStorage `kzavo:recent:passe-mots:series:<langue>`, 1 500 mots au plus) les mots déjà sortis et les passe à la partie suivante (option `avoid`, déclarée dans `pageOptions` de la règle). Ils ne reviennent que quand la banque n'a plus d'autres mots.
- **Écran d'un mot** : mot en très grand, chrono en très grand (en jaune sous 10 s), et trois boutons côte à côte : Passer, Pause, Trouvé ; les mots passés attendent à gauche.
- **Taille du texte** : calculée d'après la hauteur disponible (`--stage-h`), pour rester lisible de loin sur un vidéoprojecteur. Sur la diapo, rien d'autre ne s'affiche.
- **Clavier et télécommande** (`ui/presenter.js`, brique `@presenter`). Chaque règle déclare ses touches dans `presenterKeys`.

| Touche | Action |
|---|---|
| → · Page suivante · Entrée | Prêts, Trouvé, Continuer, Reprendre |
| ← · Page précédente | Passer |
| Espace | Prêts et Continuer ; pendant un mot : Pause ou Reprendre |
| P · B · « . » (écran noir d'une télécommande) | Pause ou Reprendre |
| Échap | quitte le plein écran |

- **Horloge** : la page envoie des tops d'horloge à toute règle qui réagit à l'événement `clock`. Avant ce correctif, la série ne se terminait pas d'elle-même à 0 s : il fallait appuyer sur un bouton.

### Tests (`tests/mot-de-passe.test.js`)
- Valeurs par défaut : 50 s, 5 séries par équipe, 2 équipes, niveau Normal.
- Pause : le chrono ne bouge pas, même 150 s après ; le mot est masqué ; ni « trouvé » ni « passé » pendant la pause ; la reprise rend les 40 s restantes. Le chrono générique est gelé lui aussi.
- Niveaux : le mélange attendu dans les 5 langues ; au niveau Expert, les mots viennent de la fin des listes.
- Noms : noms d'équipes saisis, joueurs par défaut (1, A, I, α), rotation de celui qui fait deviner.
- Scores entre les séries, classement final, gagnant ou égalité, rendu texte dans les 5 langues.
- Le mot n'apparaît jamais dans la vue avant « Prêts ! ».
- Décompte : 3, 2, 1, Go, puis le mot avec les 50 s pleines ; gelé par la pause. Les autres tests partent sans décompte (`createWithoutCountdown` dans `tests/helpers.js`).
- Touches du diaporama et de la télécommande.

### Limites
- Vérifié dans Chrome sans affichage, en 1920×1080 et 390×844. Pas vérifié sur un vrai vidéoprojecteur ni avec une vraie télécommande. Certaines télécommandes envoient d'autres touches (F5, Échap) : seules les touches du tableau ci-dessus sont reconnues.
- Pendant la boîte de confirmation (« Quitter ? »), la partie se met en pause et reprend si l'on reste.
