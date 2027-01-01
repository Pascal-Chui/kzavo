# Cinquième vague : temps réel, réflexes, cartes rapides et salles, 11 jeux

Aucun jeu n'appelle une IA générative. Les adversaires jouent avec des règles déterministes : chemin le plus court au Serpent, mémoire limitée à la Séquence, temps de réaction tirés d'une table fixe pour les jeux de vitesse.

## Les jeux

| Jeu (identifiant) | Nom affiché (fr) | Joueurs | Briques | Code propre au jeu |
|---|---|:-:|---|---|
| reflexes | Éclair réflexe | 1 à 8 | **realtime**, score, victory | `rules/reflex.js` |
| serpent | Serpent gourmand | 1 à 4 | **realtime**, score, victory | `rules/snake.js` |
| sequence | Écho des couleurs | 1 à 4 | turns, score, victory | `rules/sequence.js` |
| course-frappe | Course de frappe | 1 à 8 | turns, score, contenus par langue | `rules/typing.js` |
| bataille | Bataille | 2 | **realtime**, générateur `decks` | `rules/war.js` |
| bataille-corse | Bataille corse | 2 à 6 | **realtime**, générateur `decks` | `rules/slap.js` |
| attrape-totem | Attrape le totem | 2 à 8 | **realtime**, générateur `decks` (formes) | `rules/totem.js` |
| speed | Cartes éclair | 2 | **realtime**, générateur `decks` | `rules/speed.js` |
| symbole-commun | Symbole commun | 2 à 8 | **realtime**, générateur `decks` (plan projectif) | `rules/spot.js` |
| quiz-direct | Quiz en direct | 1 à 100 | questions, timer, score, **salle** | aucun (JSON seul) |
| passe-mots | Passe-mots | 2 à 4 équipes | score, contenus par langue, **plein écran** | `rules/word-series.js` |

Les noms évitent les marques : Simon, Dobble/Spot it!, Jungle Speed, Kahoot, Snake et le jeu télévisé « Mot de passe ».

Dans les cinq langues, **Passe-mots** s'appelle Passe-mots, Word Relay, Relevo de palabras, Revezamento de palavras et Staffetta di parole.

## Fin de partie

Chaque jeu se termine par un gagnant, une égalité ou un score, que la page enregistre pour les joueurs connectés :
- **Réflexes, Séquence, Frappe, Quiz, Passe-mots** : meilleur score.
- **Serpent** : seul, le score ; à plusieurs, le dernier serpent en vie.
- **Bataille** : le joueur qui a le plus de cartes à la fin des manches.
- **Bataille corse, Cartes éclair** : le premier qui n'a plus de cartes gagne.
- **Attrape le totem** : le premier qui n'a plus de cartes gagne ; sinon, à la limite de cartes retournées, celui qui en a le moins.
- **Symbole commun** : le joueur qui a gagné le plus de cartes.

Les jeux de cartes ont une limite de manches ou de cartes retournées. Pour Cartes éclair, la partie s'arrête quand les réserves sont vides. Une partie se termine donc toujours.

## Les briques

### `realtime` : horloge et réflexes de l'IA (`components/realtime.js`)

La page envoie un top d'horloge régulier (`tick`, réglable). À chaque top, les règles vérifient leurs délais (fin de chrono, pas du serpent, délai pour ramasser une pile) et l'IA décide si elle agit.

- Les actions simultanées (`turn: false`) sont datées, et la première arrivée l'emporte.
- **Temps de réaction de l'IA** : il est tiré de la plage `reaction: [min, max]` selon le niveau. Les ratés suivent la probabilité `miss`.
  - Ces tirages viennent d'un hachage du joueur et de l'instant (`hash01`). Ils ne touchent pas au générateur aléatoire de la partie.
  - Une partie rejouée ou synchronisée donne donc exactement le même résultat.
- **Changement de l'IA générique** (`components/ai.js`) : une politique de jeu peut répondre `false`, qui veut dire « attendre ». C'est indispensable pour une IA qui doit laisser passer le temps.

### Générateur `decks` (`generators/decks.js`)

- Un jeu de 52 cartes et la distribution des cartes.
- Un **plan projectif** d'ordre *n* pour Symbole commun : deux cartes ont toujours exactement un symbole commun. Avec l'ordre 7, cela donne 57 symboles et 57 cartes, et la propriété est vérifiée en test sur toutes les paires.
- Un jeu de formes et de couleurs, avec des cartes spéciales, pour Attrape le totem.

### Règles

- **`reflex`** :
  - attendre le signal, puis toucher le plus vite possible ;
  - les points dépendent du temps de réaction, avec un bonus pour le plus rapide ;
  - toucher trop tôt ou toucher un leurre (signal bleu) coûte des points.
- **`snake`** :
  - le serpent avance à chaque top ; jusqu'à deux virages sont mis en file d'attente ;
  - murs solides ou traversables (niveau facile) ;
  - à plusieurs, les serpents partent en moulinet ;
  - l'IA cherche le fruit par un parcours en largeur, en évitant les impasses et les collisions de têtes.
- **`sequence`** :
  - une démonstration lumineuse, puis le joueur répète la suite, qui s'allonge à chaque réussite ;
  - la case allumée est aussi annoncée au lecteur d'écran ;
  - l'IA retient un nombre limité d'éléments selon le niveau.
- **`typing`** :
  - des mots tirés des thèmes de la langue choisie ;
  - les accents et les majuscules sont facultatifs ;
  - chacun joue à son tour pendant un temps fixé.
- **`war`** : en cas d'égalité, une bataille avec une carte cachée.
- **`slap`** :
  - on tape sur un doublé ou un sandwich ;
  - une figure lance un défi (un essai pour un valet, jusqu'à quatre pour un as) ;
  - taper à tort coûte une carte.
- **`totem`** :
  - deux formes identiques déclenchent un duel ;
  - la carte « tous » fait jouer tout le monde ;
  - une erreur fait ramasser toutes les cartes visibles.
- **`speed`** :
  - on pose une carte de rang voisin (l'as suit le roi) ;
  - si personne ne peut jouer, les réserves relancent le jeu.
- **`spot`** :
  - trouver le symbole commun entre sa carte et celle du centre ;
  - une erreur bloque le joueur un court instant.
- **`word-series`** (Passe-mots) :
  - réglages avant la partie : les thèmes, les secondes par série et le nombre de séries ;
  - une série de 5 mots, présentée en diapositives : écran jaune « Êtes-vous prêts ? », puis un mot par écran à la couleur de l'équipe avec le chrono en grand, puis un écran orange de fin qui récapitule les mots trouvés ou non trouvés à temps ;
  - un seul chrono pour toute la série (réglable). « Passer » met le mot de côté : il revient après les autres, avec son numéro (« Mot 2/5 »), tant qu'il reste du temps ;
  - la série se termine quand les 5 mots sont trouvés ou quand le temps est écoulé ;
  - l'équipe suivante prend ensuite l'appareil ;
  - les mots mélangent les niveaux et ne reviennent pas dans la même partie ;
  - comme les mots ne s'affichent qu'au moment de jouer, une équipe ne peut pas voir ceux d'une autre.
  - **mis à jour après la vague 5** : chrono de 50 s, 5 séries par équipe, 5 niveaux, équipes et joueurs nommés, pause, écran des scores et mode présentation. Voir [18-ecran-et-mot-de-passe.md](18-ecran-et-mot-de-passe.md).

### Salles : un téléphone par joueur (`net/room.js`, `net/qr.js`)

Première étape du quiz où chacun joue sur son propre téléphone, dans le style des quiz en direct :

- **L'hôte** (l'écran principal) crée une salle et affiche :
  - un code de 5 caractères, sans lettres ambiguës ;
  - un **QR code**, généré dans la page sans bibliothèque externe ;
  - un lien direct.
- **Les joueurs** rejoignent par le QR code, le lien ou le code, jusqu'à 100. Chacun reçoit un **profil invité temporaire**, gardé sur son téléphone.
- **Points gardés** : si le joueur n'est pas connecté, ses points sont mis de côté sur son téléphone. Ils sont enregistrés dès qu'il connecte son compte Google.
- **Protocole** :
  - L'hôte fait autorité. Il date chaque action avec sa propre horloge et l'envoie à tous, par lots de 250 ms, avec l'empreinte de l'état.
  - Un téléphone désynchronisé ou arrivé en retard reçoit une copie complète.
  - Un joueur ne peut jouer que pour sa propre place.
- **Transports** :
  - **Même navigateur** (onglets ou fenêtres, `BroadcastChannel`) : actif dès maintenant, utile pour tester.
  - **Supabase Realtime Broadcast** (offre gratuite) : prêt, mais **désactivé**. Pour l'activer, il faut ajouter `realtimeRooms: true` dans `config.js`, un fichier auquel je n'ai pas touché.
  - **Mémoire** : réservé aux tests.
- La salle apparaît sur les 13 jeux qui ont le mode « online » : Quiz en direct, et aussi Morpion, Vrai ou faux, etc.

### Plein écran

Le bouton plein écran apparaît sur tous les jeux quand le navigateur le permet. Passe-mots occupe alors tout l'écran avec ses diapositives.

## Contenus, écrits pour chaque langue

- **Passe-mots** (`content/passe-mots-<langue>.json`) : 23 thèmes communs aux cinq langues, chacun avec 40 mots faciles, 40 moyens et 40 difficiles, soit 2 760 mots par langue, **tous des mots courants** (ni savants, ni scolaires, ni rares). **Uniquement des mots simples** : jamais de mot composé (pas d'espace, de trait d'union ni d'apostrophe), un test le vérifie :
  - maison, nourriture, métiers, animaux, sport, transports, lieux, pays et villes, nature, corps humain, école, cinéma et séries, musique, fêtes et traditions, sciences, émotions et actions, vêtements, jouets et jeux, famille et gens, vacances et plage, contes et magie, écrans et technologie, objets du quotidien ;
  - les mots sont écrits dans chaque langue, pas traduits : plats, fêtes, villes, musiques et sports propres à chaque pays (Espagne et Amérique latine, Portugal et Brésil, Italie, pays anglophones, France) ;
  - facile : mots qu'un enfant de 7 ou 8 ans connaît ; moyen : mots de tous les jours ; difficile : mots courants que tout adulte connaît, seulement plus durs à faire deviner (jamais un mot technique ou savant) ;
  - pas de marques, pas de titres d'œuvres protégés, pas de personnes réelles vivantes ;
  - `tests/mots-banques.test.js` vérifie les 23 thèmes, les 40 mots par niveau, l'absence de mot composé et de doublon dans un thème, les noms de thèmes traduits et le fait que les langues ne sont pas des copies.
- **Série classique (fr)** : ta liste de 1 000 mots en français (400 faciles, 400 moyens, 200 difficiles). C'est le thème « Série classique ».
- **Course de frappe** : réutilise la banque de mots par thème de chaque langue, créée à la vague 2.
- **Symboles** : 57 symboles, chacun avec un nom traduit pour le lecteur d'écran.

## Branchement au site

Les 11 jeux sont ajoutés à `site/games.json`, puis `npm run site` régénère `site/catalog.js`. Aucun fichier du site hors de `factory/` n'a changé.

## Fichiers communs touchés

| Fichier | Changement |
|---|---|
| `play/index.html` | réglages supplémentaires, bloc « salle », barre d'état avec bouton plein écran ; versions `play.css?v=6`, `play.js?v=5` |
| `play/play.js` | horloge temps réel et boucle d'IA, réglages `settingsSpec`, plein écran, salles (hôte, joueur, QR), points mis de côté |
| `play/play.css` | styles de la vague 5 (gros boutons, serpent, séquence, cartes, symboles, diapositives) |
| `studio/index.html` | version de la feuille de style uniquement |
| `renderer/dom.js`, `renderer/text.js` | branchement du nouveau rendu temps réel |
| `components/ai.js` | une politique peut répondre « attendre » |
| `research/components.mjs` | `RT` marqué livré ; notes `GEN` et `NET` |

## Limites connues

- **Salles sur plusieurs téléphones** : elles ne fonctionnent qu'après l'activation de Supabase Realtime dans `config.js`. Sans cela, la salle relie seulement les onglets d'un même navigateur.
  - L'offre gratuite de Supabase limite le nombre de messages par mois. Les lots de 250 ms et les tops non diffusés réduisent ce nombre, mais une salle de 100 joueurs reste à mesurer.
- **Triche possible en salle** : chaque téléphone reçoit l'état complet de la partie, réponses comprises. Il faudrait un serveur qui fait autorité ; voir les chantiers transversaux.
- **Jeux d'adresse sur un seul écran** : à plusieurs, les joueurs se partagent l'écran, avec une zone chacun. Sur un petit téléphone, au-delà de 4 joueurs, c'est serré.
- **Pas encore de jeu « téléphone sur le front »** : incliner le téléphone ou glisser le doigt pour valider ou passer un mot n'est pas encore géré. Passe-mots se joue avec des boutons.
- **Symboles en emoji** : leur dessin dépend du système, et certains peuvent manquer sur les vieux appareils.
- **Couleurs** : la Séquence associe une position fixe à chaque couleur, mais les serpents et les formes se distinguent surtout par leur couleur.
- **Matrice** : la brique `RT` passe à « livrée ». La couverture passe de 51 à 57 jeux sur 100.

## Tests

`tests/vague5.test.js`, 21 tests :
- parties complètes contre l'IA à chaque niveau, seul et à plusieurs ;
- règles : faux départ et leurre, demi-tour interdit, croissance et murs, démonstration puis saisie, accents facultatifs, bataille avec carte cachée, doublé et tape à tort, défis des figures, duels du totem, rangs voisins, symbole commun unique ;
- Passe-mots :
  - l'ordre des diapositives ;
  - le chrono ;
  - aucun mot ne revient ;
  - les cinq langues ;
- QR code : structure, masques et capacité. 30 codes ont aussi été décodés par OpenCV, hors des tests ;
- salle : un hôte et trois téléphones obtiennent le même état ; un message forgé pour une autre place est refusé ; un téléphone arrivé en retard est resynchronisé ; profils invités ; points mis de côté ;
- rendu DOM des 11 jeux en deux langues.
