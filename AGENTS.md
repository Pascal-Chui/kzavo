# Règles pour tout agent IA qui travaille sur KZAVO

Ce fichier est **obligatoire**. Tout agent (Claude, Codex, Cursor, Copilot, Gemini, autre) le lit en entier avant de toucher au dépôt, puis lit [DESIGN.md](DESIGN.md) avant de modifier une page, un style ou un jeu. Une règle de ces deux fichiers ne se contourne pas : si une demande la contredit, l'agent le signale au propriétaire avant d'agir.

KZAVO est un site de jeux statique (HTML, CSS, JavaScript sans dépendances), publié par GitHub Pages depuis `main`. La Game Factory, qui fabrique les jeux, est dans `factory/` ; lire aussi [factory/README.md](factory/README.md) et `factory/docs/` pour le fonctionnement interne.

## 1. Langues : le site est traduit à 100 %

Le site et chaque jeu existent en **français, anglais, espagnol, portugais et italien**. Aucun texte visible n'est écrit en dur, dans aucune langue.

- **Pages HTML** : tout texte visible est porté par un élément `data-i18n="clé"` (ou `data-i18n-aria-label`, `data-i18n-placeholder`, `data-i18n-content`). Le français écrit à l'intérieur n'est qu'une valeur de repli. Les noms propres d'exemple et les logos portent `translate="no"`.
- **JavaScript** : jamais de chaîne affichée dans le code. Le site utilise `t("clé")` (catalogues `locales/*.js`), la factory `tr.t("clé")` (catalogues `factory/locales/*.js`). Cela vaut aussi pour les `aria-label`, les `title`, les messages d'erreur, les confirmations et le nom des boutons.
- **Une clé ajoutée l'est dans les cinq langues**, dans le même commit. Les pluriels utilisent les clés `.one` et `.other` (règles `Intl.PluralRules`).
- **Contenus de jeu** (mots, questions, indices) : ils ont du sens dans chaque langue, ce ne sont pas des traductions mot à mot. Mot de passe n'accepte que des mots simples : aucun mot composé (espace, trait d'union, apostrophe).
- Une langue choisie s'applique partout : un bouton resté en anglais sur la page française est un bogue.

## 2. Design : sobre, net, sans « look IA »

Résumé ; le détail est dans [DESIGN.md](DESIGN.md).

- **Aucun emoji**, nulle part : ni dans l'interface, ni dans les traductions, ni dans les jeux, ni dans les messages. Pas de symbole Unicode décoratif dans les boutons (⏸ ▶ ✓ ✕ ↻ ★ ✨ 🚀…). Les pictogrammes sont les icônes SVG de `styles.css` (classe `.ico`) ou les icônes illustrées de `assets/icons.webp`.
- Garder les polices actuelles : **Space Grotesk** pour les titres et les boutons, **Inter** pour le texte. Ne pas en ajouter.
- Clarté avant décoration : de l'espace, une grille alignée, une seule action principale par zone. Pas de dégradés criards, de lueurs, de barres d'accent sur le bord des cartes, de soulignés décoratifs sous les titres.
- Chaque écran fonctionne sur téléphone (largeur 390 px) et sur grand écran, sans défilement horizontal.

## 2 bis. Charte visuelle : on ne fait rien hors du modèle du site (obligatoire)

Le propriétaire l'exige : **toute nouvelle interface reprend le modèle existant du site**. On copie, on n'invente pas.

- **Couleurs** : uniquement celles du tableau de [DESIGN.md](DESIGN.md) (section 4) et les variables de `styles.css`. Aucune nouvelle couleur d'interface : pas de vert, de bleu, de violet ou de teinte « pour signifier quelque chose » sur un bouton, un bandeau ou un cadre. Les couleurs des joueurs (`--pc`) et des pièces ne servent que dans le plateau.
- **Boutons** : uniquement les classes du site, sans les retoucher : `.button.primary` (rouge en dégradé, action principale ou action qui détruit, comme « Quitter »), `.button.dark` (noir), `.button` simple bordé, `.kz-link`. Même forme partout : rayon 12 px, hauteur 44–47 px, Space Grotesk gras. Une icône seule (plein écran, fermer dans le plateau) est affichée **sans cadre** ; les boutons-icônes carrés blancs bordés sont réservés à la rangée d'icônes de la page de jeu.
- **Fenêtres** : toujours celle du catalogue (`dialog` de `styles.css`) : fond blanc, rayon 20 px, croix ronde sombre `.close-dialog` en haut à droite, titre en 28 px, boutons alignés à gauche (`.button.dark` pour annuler, `.button.primary` pour valider). Pas de bandeau coloré, pas d'autre voile.
- **Effets** : pas d'effet de survol, de lueur, d'anneau ou d'animation qui n'existe pas déjà sur le site. Le focus clavier reste celui du site (contour bleu `#147ab6`, seulement au clavier) ; rien ne doit « s'allumer » à l'ouverture d'une fenêtre ni au passage de la souris.
- **Avant d'ajouter un élément visuel**, trouver son modèle sur l'accueil, le catalogue ou la fiche d'un jeu et le réutiliser. S'il n'existe pas de modèle, demander au propriétaire avant de le créer.
- En revue, comparer la capture de la page modifiée avec l'accueil et la fenêtre d'un jeu du catalogue : même famille de boutons, mêmes couleurs, mêmes coins.

## 3. Jeux

- **Zéro token** : aucun appel à une IA ni à une API payante dans un jeu. Les adversaires utilisent les moteurs déterministes de `factory/ai/engines` (minimax alpha-bêta, Monte-Carlo, arbres de décision), jamais le routeur vers un fournisseur d'IA.
- **Noms et contenus originaux** : pas de nom de jeu commercial protégé, pas de contenu copié.
- Chaque jeu se joue sur téléphone, en solo contre l'IA ou à plusieurs sur le même appareil quand ça s'y prête, et se termine par un état de fin clair (gagnant, égalité ou score), pour que les points des joueurs connectés soient enregistrés.
- Écrire les jeux en JSON (`factory/games/`) avec les briques de `factory/library/` ; une brique nouvelle a son manifeste `kzavo-component/1`.
- **Disposition (obligatoire)** : chaque jeu remplit sa scène, centré, sans débordement ni défilement, sur ordinateur et sur téléphone. Suivre « Disposition des jeux » dans [DESIGN.md](DESIGN.md) (section 6) et passer l'audit `factory/tests/disposition.html` en largeur 1440 et 390 avant la pull request, captures à l'appui.

## 4. Fichiers protégés

Ne pas modifier sans l'accord explicite du propriétaire, après avoir expliqué pourquoi : `factory/ai/`, `supabase/`, `auth.js`, `account.js`, `config.js`, `a-faire/`. Aucun frais engagé, aucun déploiement, aucune clé ni secret dans le dépôt.

## 5. Git et publication

- **Toujours partir de `main` à jour** (`git pull`) : le propriétaire commite parfois directement sur `main`. Ne jamais recopier une ancienne version de `app.js`, `index.html` ou `styles.css` par-dessus la version actuelle : cela efface le travail déjà fusionné. Après un changement de ces fichiers, vérifier que les fonctions récentes sont toujours là (catégories, tri A–Z, reprise de la position, pied de page traduit).
- Une branche et une pull request par changement, avec une description en français. Ne fusionner dans `main` que si le propriétaire l'a autorisé.
- Fins de ligne **LF** (sous Windows avec Python : `open(..., newline="")`).
- **Cache de GitHub Pages** (environ 10 minutes) : à chaque modification d'un CSS ou d'un JS chargé par une page, augmenter son numéro `?v=` dans les pages qui le chargent. Pour les pages de la factory (jeu, quiz, atelier), ne rien faire à la main pour les fichiers de `factory/` (modules, `play.css`, `ui/errors.js`…) : lancer `npm run versions` dans `factory/`, qui écrit l'empreinte de chaque fichier (table d'import des modules, `?v=` des CSS et scripts classiques ; `npm run check` échoue si on l'a oublié). Même chose pour les fichiers de `factory/` chargés par la page d'accueil. Les fichiers de la racine (`styles.css`, `app.js`, `config.js`, `locales/*.js`…) gardent leur numéro écrit à la main.

## 6. Vérifications avant chaque pull request

Tout doit être au vert, en une commande (détail dans [factory/docs/21-chaine-qualite.md](factory/docs/21-chaine-qualite.md)) :

```sh
cd factory && npm run verify   # npm test, npm run check (dont la qualité), tests/unit.cjs, tests/static.py
```

La même commande tourne sur GitHub à chaque pull request (`.github/workflows/verify.yml`), suivie de `npm run smoke`, qui ouvre chaque jeu dans Chrome sans interface et échoue sur toute erreur ; `npm run hooks:install` la lance avant chaque `git push`. Elle échoue, avec un message qui dit quoi corriger, quand :

- un fichier, un export ou une clé de traduction n'est plus utilisé (le supprimer ; une exception va dans `factory/scripts/quality-allow.json`, avec sa raison) ;
- un texte d'interface est écrit en dur, ou une clé manque dans une des cinq langues ;
- une couleur ou une variante de bouton sort de DESIGN.md et de la palette figée (`factory/scripts/quality-baseline.json`, à ne réécrire qu'avec l'accord du propriétaire) ;
- un jeu n'est pas au catalogue, n'a pas de fin claire ou ne se joue pas jusqu'au bout ;
- un code d'erreur est utilisé sans être documenté dans `20-erreurs.md`, ou documenté sans être utilisé ;
- les versions des modules ne sont pas à jour (`npm run versions`).

Puis regarder la page modifiée dans un navigateur, en largeur ordinateur et téléphone, **en thème clair et en thème sombre** (voir les commandes de capture dans [DESIGN.md](DESIGN.md)). Un test vert ne prouve pas qu'une page est belle.

## 6 bis. Erreurs : chacune a un code et laisse une trace (obligatoire)

Le site et chaque jeu tiennent un journal des erreurs, pour retrouver où sont les problèmes. Le détail, la liste des codes et les requêtes pour lire le journal sont dans [factory/docs/20-erreurs.md](factory/docs/20-erreurs.md).

- `factory/ui/errors.js` est chargé **avant tout autre script** par chaque page. Une nouvelle page le charge aussi.
- Une erreur montrée au joueur a un **code stable** (en général la clé de traduction du message), envoyé avec `globalThis.KZAVO_ERRORS?.report("code", "détail")`, et le message affiché montre ce code (`errors.code`).
- Un code nouveau est ajouté au tableau de `20-erreurs.md` dans le même commit (`factory/tests/erreurs.test.js` le vérifie).
- Le détail ne contient **jamais** de donnée personnelle ni de texte tapé par le joueur.
- Avant de corriger un bogue signalé, lire le journal (`select * from public.error_summary;` dans l'éditeur SQL de Supabase) pour trouver le jeu, la page et la version concernés.

## 7. Compte rendu

Terminer par un résumé court en français : ce qui a été fait, fichiers touchés (surtout hors de `factory/`), limites, et ce qui n'a pas été vérifié (navigateur réel, téléphone, relecture des traductions).
