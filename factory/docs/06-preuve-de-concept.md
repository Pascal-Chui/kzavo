# Preuve de concept : cinq prototypes, puis trois jeux sans code

> Tableaux générés par `npm run measure`. Lignes de code comptées sans lignes vides ni commentaires.

## Les cinq prototypes

Cinq jeux aux mécaniques volontairement différentes, construits avec la même bibliothèque :

| Jeu | Mécanique testée | Composants génériques | Règle spécifique |
|---|---|---|---|
| Quiz éclair | questions, chrono, simultané, bonus de vitesse | `score` `timer` `questions` `victory` | aucune |
| Alignement 4 | grille à gravité, alignement, IA minimax | `turns` `grid` `victory` | aucune |
| Huit américain | paquet, mélange, distribution, main cachée | `turns` `cards` `victory` | `rule.shedding` |
| Cochon | dés, prise de risque, seuil de victoire | `turns` `dice` `score` `victory` | `rule.push-your-luck` |
| Paires | cartes posées face cachée sur une grille, mémoire | `turns` `cards` `grid` `score` `victory` | `rule.pairs` |

## Mesures

| Jeu | Composants réutilisés | Lignes de règle spécifique | Lignes de configuration JSON | Temps humain (estimation) |
|---|:-:|:-:|:-:|:-:|
| Quiz éclair | 4 | 0 | 42 | 1 à 2 h |
| Alignement 4 | 3 | 0 | 35 | 30 min |
| Huit américain | 3 | 47 | 33 | 3 à 4 h |
| Cochon | 4 | 39 | 32 | 1 à 2 h |
| Paires | 5 | 47 | 57 | 2 à 3 h |
| Morpion *(jeu ajouté sans code)* | 3 | 0 | 34 | 15 min |
| Capitales en équipes *(jeu ajouté sans code)* | 6 | 0 | 33 | 30 min |
| Cinq en ligne *(jeu ajouté sans code)* | 3 | 0 | 27 | 15 min |

Code générique partagé (moteur, composants, IA, factory, registre) : **1033 lignes**, écrites une seule fois.

### Réutilisation de chaque composant

| Composant | Jeux qui l'utilisent (sur 8) |
|---|:-:|
| `victory` | 8 |
| `turns` | 7 |
| `score` | 4 |
| `grid` | 4 |
| `timer` | 2 |
| `questions` | 2 |
| `cards` | 2 |
| `dice` | 1 |
| `teams` | 1 |

## Comment lire les temps

- **Temps mesuré (agent IA)**, d'après les horodatages du 28 déc. 2026 (UTC) : moteur, composants et les trois règles de 00 h 14 à 00 h 21 ; les cinq configurations JSON en moins de deux minutes (00 h 21 à 00 h 22) ; les trois jeux supplémentaires dans la même minute ; les tests jusqu'à 00 h 25. Ces durées ne disent rien du temps d'un développeur humain : elles montrent seulement l'écart entre écrire un composant et assembler un jeu.
- **Temps humain** : **estimation** pour un développeur qui connaît déjà la factory, une fois les composants disponibles, tests compris, sans le contenu (questions, illustrations).

## Le sixième jeu (et les suivants) sans toucher au moteur

- **Morpion**, **Capitales en équipes** et **Cinq en ligne** n'ont demandé **aucune ligne de code** : uniquement un fichier JSON.
- Le test « ajouter un jeu avec une nouvelle règle » (`tests/factory.test.js`) crée **Nim** avec une règle inédite de 20 lignes, enregistrée via `registerModule`, sans modifier le moteur ni les composants. L'IA minimax le joue parfaitement sans connaître ses règles.
- Chaque nouveau composant profite à tous les jeux existants (sauvegarde, rejeu, synchronisation, vues par joueur, IA) puisque ces services sont dans le moteur.

## Limites constatées

1. **Performance de l'IA** : le moteur copie l'état à chaque coup simulé. Minimax reste utilisable sur de petits plateaux (Alignement 4 : environ 0,16 s par coup en profondeur 4 et 0,7 s en profondeur 5 en début de partie, sur la machine de test), mais pas sur une grille 15×15 : Cinq en ligne utilise une IA gloutonne, plus faible. Il faudra des heuristiques spécialisées ou un état mutable avec annulation pour les jeux de plateau exigeants (échecs, go).
2. **IA sans mémoire** : pour Paires, l'IA joue au hasard ; une IA qui « se souvient » doit lire l'historique des cartes vues sans tricher, ce qui demande un module dédié.
3. **Information cachée en ligne** : la synchronisation v1 échange les actions entre appareils qui ont tous l'état complet. C'est adapté au jeu entre proches ou contre l'IA, pas à un jeu de cartes en ligne entre inconnus : il faudra un serveur faisant autorité qui n'envoie à chacun que sa vue.
4. **Règles très spécifiques** : les plis, les enchères, la capture aux échecs ou au go relèvent de modules de règles écrits en code. Le JSON assemble et paramètre ; il ne remplace pas la logique d'un jeu riche.
5. **Blocage rare au Huit américain** : si la pioche et la défausse sont épuisées et que personne ne peut jouer, les joueurs passent sans fin. Une condition « personne ne peut jouer » est à ajouter.
6. **Temps réel** : le chrono est déterministe et dépend des actions ou des « ticks » envoyés par l'hôte ; les jeux de réflexes purs demanderont le composant temps réel prévu.
