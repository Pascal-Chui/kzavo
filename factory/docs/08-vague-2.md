# Deuxième vague : 14 jeux « zéro jeton »

Aucun de ces jeux n'appelle une IA générative : tout est calculé dans le navigateur, à partir de briques réutilisables et de contenus écrits une fois. L'IA générative pourra plus tard **produire du contenu** (nouvelles banques de mots, nouvelles devinettes), jamais faire tourner une partie.

## Les jeux

| Jeu | Joueurs | Briques | Code propre au jeu |
|---|:-:|---|---|
| Pendu | 1 à 4 | words, entry, score, turns | `rules/hangman.js` |
| Mot mystère | 1 à 2 | words (liste de 5 lettres), entry | `rules/mystery-word.js` |
| Anagrammes | 1 à 4 | words, entry (tuiles), timer, score | `rules/anagram.js` |
| Mots mêlés | 1 à 4 | words, générateur de grille, score | `rules/word-search.js` |
| Fais deviner | 4 à 12 | words, teams, timer, score | `rules/clue-rounds.js` |
| Qui suis-je ? | 2 à 10 | **même règle** que Fais deviner, autre réglage | aucun (JSON seul) |
| L'intrus | 3 à 10 | words, vote secret, écran à passer | `rules/secret-role.js` |
| Devinettes en indices | 1 à 8 | questions (indices progressifs), timer, score | aucun (JSON + contenus) |
| Calcul mental | 1 à 8 | questions + générateur `arith` | aucun (JSON seul) |
| Suites logiques | 1 à 8 | questions + générateur `sequence` | aucun (JSON seul) |
| Plus ou moins | 1 à 2 | entry (chiffres), générateur de nombre | `rules/higher-lower.js` |
| Code secret | 1 à 2 | entry (couleurs), générateur de code | `rules/code-breaker.js` |
| Démineur | 1 | générateur de champ de mines | `rules/minesweeper.js` |
| Taquin | 1 | générateur de taquin soluble | `rules/sliding.js` |

Quatre jeux n'ont **aucune ligne de code** propre : seulement un JSON et des textes.

## Les briques réutilisables

### Générateur de mots (`components/words.js`)

Une pioche de mots tirée de banques **par thème et par langue** : `content/words-fr.json`, `words-en.json`… Huit thèmes (animaux, nourriture, maison, nature, métiers, sport, transports, personnages), environ 240 mots par langue, plus une liste de mots de cinq lettres pour Mot mystère.

- **Pas une traduction mot à mot** : chaque langue a sa liste, parce qu'un jeu de lettres dépend de l'orthographe. L'alphabet est propre à la langue (le Ñ espagnol est une vraie lettre) et les accents sont retirés pour les jeux de lettres (« éléphant » se joue ELEPHANT).
- **Thèmes et mots des joueurs** : avant la partie, le joueur choisit un thème ou écrit ses propres mots (au moins trois, séparés par des virgules). Ils remplacent alors les thèmes. C'est la première étape de « chacun ajoute ses sujets ».
- **Sécurité des réglages** : un joueur ne peut changer que les options listées dans `"settings"` du JSON du jeu (ici `themes` et `custom`). Tout autre réglage est refusé par la factory.
- **Utilisé par 7 jeux** : Pendu, Mot mystère, Anagrammes, Mots mêlés, Fais deviner, Qui suis-je ?, L'intrus.

### Saisie à l'écran (`components/entry.js`)

Un clavier dessiné sur la page (pas le clavier du téléphone) : lettres de l'alphabet de la langue, chiffres, couleurs, ou tuiles fournies par la règle. Il compose une réponse touche par touche, l'efface, la valide ; la règle décide si elle est acceptée. Comme l'IA appuie sur les mêmes touches, aucun jeu n'a besoin d'une IA écrite à part pour la saisie.

Utilisé par Pendu, Mot mystère, Anagrammes, Plus ou moins, Code secret.

### Générateurs d'énigmes (`generators/index.js`)

Des fonctions pures « graine → énigme » : calcul mental, suites logiques, nombre secret, code secret, champ de mines (premier coup toujours sûr), taquin toujours soluble, grille de mots mêlés, mélange de lettres. Même graine = même énigme (sauvegarde, rejeu, tests). La difficulté passe par les paramètres des niveaux du JSON.

Le composant `questions` accepte maintenant un `generator` à la place d'une banque : c'est ce qui fait Calcul mental et Suites logiques sans code. Il accepte aussi des **indices progressifs** (un de plus toutes les `clueMs`) : c'est Devinettes en indices.

### Autres ajouts

- Condition de victoire `finished` : une règle annonce la fin et le résultat, y compris une défaite en solo (« Perdu ! »).
- La factory reçoit la **langue de la partie** : `"$content:words-{lang}"` charge la banque de la bonne langue, avec repli sur le français. Changer de langue sur la page de jeu relance une partie de mots dans la nouvelle langue.
- La page de jeu ne charge plus que les contenus du jeu ouvert, et passe l'appareil (« C'est moi, afficher ») dès qu'une règle annonce un écran secret (rôles et vote de L'intrus).
- Le pont du site (`site/games.json`) ajoute les 14 jeux au catalogue, chacun avec sa fiche et son bouton Jouer. Aucun fichier du site hors `factory/` n'a changé.

## Ajouter un jeu de mots ou un thème

- **Un thème** : une liste dans chacune des cinq banques `content/words-<langue>.json`, et la clé `theme.<id>` dans les cinq `locales/`. Le test « une banque de mots par langue » vérifie qu'aucune langue n'est oubliée.
- **Un jeu de mots** : souvent un JSON seul (comme Qui suis-je ?, qui réutilise la règle de Fais deviner). Sinon une règle courte qui écoute `entry.submitted`.

## Limites connues

- **Pas de dictionnaire complet** : Mot mystère accepte n'importe quelle suite de cinq lettres. Une liste de mots sous licence libre, par langue, permettrait de refuser les mots inventés (à vérifier : la licence).
- **Contenus écrits par une IA** : les banques de mots, les devinettes et les traductions es, pt, it n'ont pas été relues par des locuteurs natifs.
- **Jeux d'ambiance sur un seul appareil** : Fais deviner, Qui suis-je ? et L'intrus se jouent en se passant le téléphone. Une version en ligne demande le serveur faisant autorité de la feuille de route.
- **Vérification visuelle** : les parties ont été jouées dans un DOM simulé (jsdom) ; aucun vrai navigateur n'a pu être lancé dans l'environnement de développement. À vérifier sur téléphone une fois en ligne.
