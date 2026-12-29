# KZAVO

Maquette interactive, autonome et responsive de plateforme de jeux en français.

> **Agents IA et contributeurs : lisez d'abord [AGENTS.md](AGENTS.md) (règles obligatoires) et [DESIGN.md](DESIGN.md) (règles de design).**

## Démarrage

Ce projet ne requiert ni dépendances, ni clé API, ni forfait payant. Servir le dossier via HTTP (ou GitHub Pages) :

```sh
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000.

## Fonctionnalités

- Navigation par fragment URL et liens directs vers les catégories.
- Catalogue de 12 jeux, recherche sans accents, filtres de catégories, de nombre de joueurs et de durée, tri.
- Fiches de jeux, favoris et concepts sauvegardés dans le stockage local.
- Mini-jeux de démonstration : quiz, devinettes et drapeaux.
- Classement explicitement fictif et communauté de démonstration.
- Mise en page responsive, navigation clavier, dialogues natifs, focus visible, labels accessibles et mouvements réduits.

Les illustrations et icônes sont issues des deux maquettes fournies par le propriétaire du projet ; elles sont réutilisées sous forme de sprites CSS, sans texte d'interface provenant des maquettes. Les interfaces et interactions sont réalisées en HTML, CSS et JavaScript.

## Limites V0.1

Pas de compte serveur, matchmaking, génération IA, scores en ligne ou moteur intégré pour les jeux non marqués disponibles. L'atelier stocke des idées sur l'appareil, sans appeler d'IA. Échecs propose un lien vers le projet Square Chess.

## Game Factory, atelier et IA hybride

Le dossier [factory/](factory/) contient le moteur de jeux, la bibliothèque de briques réutilisables et la fabrique : voir [factory/README.md](factory/README.md).

- **Atelier** (`factory/studio/`, lien depuis la section Créer) : décrire un jeu en français, anglais, espagnol, portugais ou italien ; la fabrique reconnaît les règles, assemble des briques testées, vérifie le jeu en simulant des parties et le rend jouable. Gratuit, dans le navigateur.
- **IA hybride** (`factory/ai/`) : algorithmes (minimax, Monte-Carlo, arbres de décision) d'abord, modèles locaux (Ollama, Transformers.js) ensuite, OpenAI seulement sur autorisation, derrière un serveur et sous plafond, avec un orchestrateur qui choisit le modèle le moins cher adapté à chaque tâche. Le site ne reçoit jamais de clé.
- **Comptes** : connexion Google (Supabase Auth) pour garder ses points et ses jeux créés ; inactive tant que [config.js](config.js) est vide — voir [factory/docs/14-comptes.md](factory/docs/14-comptes.md).
- **Production** : passerelle Supabase Edge Function préparée dans [supabase/](supabase/), **non déployée et désactivée par défaut** — guide dans [factory/docs/12-deploiement.md](factory/docs/12-deploiement.md).

En local : `cd factory && npm test && npm run dev` (Node 20+, aucune dépendance). Les secrets vont dans `.env.local` (ignoré par Git), à partir de [.env.example](.env.example).

## Déploiement GitHub Pages

1. Créer un dépôt public `Pascal-Chui/kzavo`.
2. Pousser les fichiers à la racine de la branche `main`.
3. Repository Settings > Pages > Build and deployment > Deploy from a branch, source `main` et `/(root)`.
4. Vérifier l'URL de déploiement affichée par GitHub.

### Publication via GitHub CLI

Pour un nouveau dépôt, depuis le dossier du projet :

```sh
gh auth login
git init -b main
git add .
git commit -m "feat: initial KZAVO interactive prototype"
gh repo create Pascal-Chui/kzavo --public --source=. --remote=origin --push
gh api --method POST repos/Pascal-Chui/kzavo/pages -f 'source[branch]=main' -f 'source[path]=/'
gh api repos/Pascal-Chui/kzavo/pages --jq '.html_url'
```

Ces commandes utilisent le dépôt demandé et ne nécessitent pas de service payant. Si le dépôt existe déjà, ne pas le recréer : le cloner puis copier les fichiers avant de pousser.

## Tests
`node tests/unit.cjs` vérifie la logique de recherche, filtres, tris et stockage. `python tests/static.py` vérifie la structure sémantique, les libellés et les ressources (nécessite lxml).

Le fichier `tests/smoke.py` utilise Python et Playwright (installés séparément) pour exercer les principales interactions et vérifier les débordements à plusieurs dimensions.

### Résultats de la vérification locale
- Test de syntaxe JavaScript : réussi.
- Tests unitaires : réussis.
- Contrôles sémantiques et des ressources : réussis.
- Serveur HTTP local : 200 pour la page, les styles, le script et tous les visuels.
- Tests de navigateur : non exécutés dans cet environnement, car Chromium n'est pas installé. Le scénario Playwright est fourni pour une exécution ultérieure.

## Internationalisation (i18n)

KZAVO prend en charge le français (FR), l'anglais (EN), l'espagnol (ES), le portugais (PT) et l'italien (IT). Les dictionnaires sont dans `locales/<code>.js`. L'interface, les titres et descriptions de jeux, les boutons, les messages, les libellés accessibles et les questionnaires de démonstration sont traduits. Les identifiants des jeux, catégories, routes, paramètres de filtre et favoris restent indépendants de la langue.

Le moteur `i18n.js` applique une langue explicite dans l'URL (`?lang=en`), puis la préférence locale, puis la langue du navigateur, avec le français comme secours. Il expose `I18n.t(key, params)` pour les messages dynamiques; les balises HTML utilisent `data-i18n` et les attributs `data-i18n-aria-label`, `data-i18n-placeholder`, etc. Les libellés français du HTML sont un secours sans JavaScript. L'utilisateur choisit sa langue dans le sélecteur, sans recharger la page. Les préférences sont stockées sur l'appareil. Les liens partagés conservent leur route et un paramètre de langue explicite. Le catalogue recherche également dans les alias des autres langues. Les réponses correctes des quiz sont définies une seule fois dans les règles, indépendamment des traductions.

Pour ajouter une langue : copier un dictionnaire existant vers `locales/<code>.js`, changer le code et les métadonnées (nom natif/direction), traduire les valeurs en conservant les clés, les paramètres `{count}` et les identifiants, puis déclarer le script dans index.html avant i18n.js. Les tests vérifient la couverture et les paramètres. Les langues RTL sont anticipées via `dir`, mais nécessiteront une adaptation et des tests visuels avant activation. Les concepts écrits par les joueurs ne sont pas traduits automatiquement.

Les futurs composants de la Game Factory doivent utiliser des clés de traduction stables et séparer les textes des règles et données de jeu. La localisation doit rester indépendante du moteur.
