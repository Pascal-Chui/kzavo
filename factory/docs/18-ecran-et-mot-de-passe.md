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
