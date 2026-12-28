# Game Factory : bibliothèque de briques et création intelligente

La Game Factory fonctionne comme un atelier de briques, dans l'esprit des workflows modulaires (type Gumloop) : chaque brique a des entrées, des sorties et des réglages déclarés ; un jeu est un assemblage de briques reliées par leurs identifiants. La création intelligente part d'une description en langue naturelle et produit un tel assemblage, validé et jouable, sans écrire de code.

## 1. Registre central des briques

`library/` est le registre de toutes les briques disponibles.

```
library/
├── components/*.json   un manifeste kzavo-component/1 par brique (32 : 26 modules + 6 capacités)
├── catalog.js          généré (npm run library) : tous les manifestes, importables dans le navigateur
├── registry.js         ComponentLibrary : enregistrement, recherche, couverture, dépendances, contrôle profond
└── proposals/          propositions de nouvelles briques en attente de relecture (npm run proposals)
```

### Le manifeste d'une brique (`schema/component.js`)

| Champ | Contenu |
|---|---|
| `id`, `type`, `kind` | identifiant unique stable (`kzavo.component.track`), type utilisé dans les configurations, nature : `component`, `rule` ou `capability` |
| `version`, `status`, `since` | version semver, `stable` / `experimental` / `deprecated` |
| `summary`, `docs` | clé de traduction `lib.*` (affichée dans les cinq langues) et documentation |
| `features` | fonctionnalités fournies (identifiants de `builder/features.js`), utilisées par la recherche |
| `inputs` | événements écoutés ; modules attendus (option, type, obligatoire ?) |
| `outputs` | actions, événements émis, API offerte aux autres briques, conditions de victoire, politiques |
| `params` | schéma JSON des options (types, bornes, énumérations, valeurs par défaut) |
| `dependencies` | briques requises ou facultatives, avec plage de versions `^x.y.z` |
| `tests` | fichiers de tests qui couvrent la brique |
| `compatibility` | version du moteur, format de configuration, environnements (navigateur, Node, Deno), nombre de joueurs, tour par tour requis |
| `license` | identifiant SPDX, origine (création originale, adaptation, tiers), mention éventuelle |

Les manifestes ne sont pas écrits à l'aveugle : `npm run library -- --check` compare chaque manifeste au code (actions, événements, API, politiques, événements écoutés, options) et échoue au moindre écart. `npm run library -- --new <type>` produit le squelette d'une nouvelle brique à partir de son code.

### Briques disponibles (extraits)

Plateaux et grilles (`grid`), parcours de cases (`track`), cartes (`cards`), dés (`dice`), pions et inventaires (`inventory`), joueurs et équipes (`teams`, capacité `@players`), tours (`turns`), chronomètres (`timer`), scores (`score`), victoire et défaite (`victory`), générateurs de questions (`questions`, générateurs `arith`, `sequence`…), mots (`words`), saisie (`entry`), adversaires (`ai`, capacité `@ai-opponent`), difficulté (`@difficulty`), sauvegarde et restauration (`@save`), événements (`@events`), plus les règles spécialisées (`rule.*`). La liste complète, traduite, s'affiche dans l'atelier.

### Contrôle profond d'une configuration

`library.checkConfig(config)` complète la validation de la fabrique : options conformes au schéma de chaque brique, liens vers des modules du bon type, dépendances obligatoires présentes, tour par tour fourni quand il est requis, nombre de joueurs compatible, briques dépréciées signalées. Chaque problème est une clé traduisible (`check.*`, `schema.*`).

## 2. Création intelligente : les dix étapes

`buildGame(description, { library, templates, analyzer })` (`builder/builder.js`) :

| # | Étape | Comment |
|---|---|---|
| 1 | Analyser la description | `analyzer` : par défaut le lexique déterministe en cinq langues (`builder/lexicon.js`), sinon le routeur IA. Description nettoyée et limitée à 2 000 caractères |
| 2 | Identifier règles et fonctionnalités | brief `kzavo-brief/1` : identifiants de fonctionnalités + paramètres (joueurs, taille de grille, longueur du parcours, dés, questions, chrono, manches, objets…), toujours revalidé par `checkBrief` |
| 3 | Rechercher les briques compatibles | `library.coverage(features)` : briques qui fournissent chaque fonctionnalité, stables d'abord |
| 4 | Assembler | `assemble` : recette générique (parcours, grille, quiz) ou gabarit d'un jeu validé quand une règle spécialisée est demandée |
| 5 | Générer la configuration | `kzavo-game/1`, sans texte affiché, avec niveaux de difficulté et IA adaptée |
| 6 | Identifier les manques | fonctionnalités sans brique (`missing`) et fonctionnalités reconnues mais non intégrées par la recette (`notIntegrated`) |
| 7 | Proposer de nouvelles briques, seulement si nécessaire | `proposeComponents` : une proposition par fonctionnalité manquante, statut `pending-review` |
| 8 | Valider | `validateGame` : schéma → fabrique → bibliothèque → résolution de chaque niveau → simulation de parties à graine fixe (aucune action possible = erreur ; partie qui ne finit pas = avertissement) |
| 9 | Prévisualiser | `previewRegistry(draft)` : registre temporaire, partie jouée par le moteur habituel |
| 10 | Modifier et sauvegarder | brouillon `kzavo-draft/1`, `updateDraft` (revalidation complète), stockage local, export et import JSON |

Les décisions de l'assembleur (« Parcours de 30 cases », « 2 dés : le joueur choisit… ») sont des clés `decision.*` : l'utilisateur les lit dans sa langue.

### Sécurité de la génération

- Un modèle ne produit qu'un brief : identifiants pris dans une liste fermée, nombres bornés, schéma strict. Il ne produit jamais une configuration ni du code.
- L'assembleur ne fait que choisir des types de briques enregistrés et remplir leurs options ; la configuration repasse par le schéma et le contrôle profond.
- Les brouillons relus (stockage local, fichier importé) sont revalidés ; un brouillon modifié à la main passe par toute la validation avant de pouvoir être joué.

## 3. L'atelier (`factory/studio/`)

Page du site (lien « Essayer l'atelier Game Factory » dans la section Créer) :

- description libre, trois exemples, bouton « Créer le jeu » ;
- résultat : fonctionnalités reconnues, briques assemblées (avec leur description traduite), choix de la fabrique, manques, propositions (exportables), validation étape par étape et nombre de parties simulées ;
- modification du nom, de la description et de la configuration JSON, avec revalidation ;
- prévisualisation jouable (le joueur 1 est humain, l'ordinateur joue les autres) ;
- brouillons enregistrés sur l'appareil, export et import JSON.

Tout tourne dans le navigateur, gratuitement. La case « Demander aussi à l'IA distante » n'est active que si une passerelle est configurée (`aiGatewayUrl` dans `config.js` à la racine, ou `/api/ai` du serveur de développement) **et** active. Un compte Google permet aussi d'« Enregistrer dans mon compte » (voir [14-comptes.md](14-comptes.md)).

## 4. Enrichir la bibliothèque (validation humaine)

```sh
npm run proposals -- add brouillon.proposals.json      # propositions exportées de l'atelier
npm run proposals -- list
npm run proposals -- accept bidding --by "Prénom" --note "utile pour 3 jeux"
npm run library -- --new bidding                       # squelette du manifeste à partir du code écrit
npm run import-draft -- course.draft.json --id ma-course   # brouillon relu → games/, locales/, manifest
```

Une proposition acceptée est un cahier des charges, pas du code : un développeur écrit la brique, ses tests et son manifeste ; `npm run check` vérifie que tout concorde avant la fusion.

## 5. Jeux de démonstration

Deux jeux originaux, créés uniquement avec des briques et sans appel payant, partagent cinq briques (`turns`, `dice`, `inventory`, `track`, `victory`) :

| Jeu | Principe | Briques propres | IA |
|---|---|---|---|
| Course des comètes (`course-cometes`) | 2 dés, on choisit celui qui fait avancer ; cases d'accélération, trous noirs, étoiles. Premier arrivé ou premier à 4 étoiles | — | facile : aléatoire ; normal : glouton ; difficile : Monte-Carlo |
| Moisson d'étoiles (`moisson-etoiles`) | circuit en boucle ; cases qui donnent ou retirent des étoiles, reportées dans le score. 12 étoiles ou le plus d'étoiles après 10 manches | `score` | idem |

Ils figurent au catalogue du site et se jouent sur `factory/play/?game=<id>`. Les tests (`tests/track.test.js`, `tests/builder.test.js`) vérifient leurs briques communes, des parties complètes à chaque niveau, et que l'atelier recrée des jeux de ce type à partir d'une description en français ou en anglais, sans réseau.
