# KZAVO

Maquette interactive, autonome et responsive de plateforme de jeux en français.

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
