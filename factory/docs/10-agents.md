# Architecture des agents

Dans KZAVO, un « agent » est un rôle bien délimité dans la chaîne qui va d'une idée de jeu à une partie jouée. Chaque agent a une entrée et une sortie validées par schéma, ne fait confiance à aucune sortie d'un autre sans la revérifier, et n'exécute jamais de code fourni par un modèle. Seuls deux agents peuvent faire appel à un modèle génératif, et seulement à travers le routeur.

```
 description libre
        │
        ▼
 ┌──────────────┐  brief kzavo-brief/1   ┌──────────────┐  config kzavo-game/1   ┌──────────────┐
 │  Analyste    │ ─────────────────────▶ │  Assembleur  │ ─────────────────────▶ │  Validateur  │
 │ (routeur IA) │  ids + nombres bornés  │ (déterministe)│  briques autorisées   │(déterministe)│
 └──────────────┘                        └──────┬───────┘                        └──────┬───────┘
                                                │ fonctionnalités manquantes            │ rapport + simulations
                                                ▼                                       ▼
                                         ┌──────────────┐                        ┌──────────────┐
                                         │ Proposeur de │  kzavo-proposal/1      │ Prévisualisa-│ partie jouable
                                         │   briques    │ ──▶ relecture humaine  │    tion      │ (moteur habituel)
                                         └──────────────┘                        └──────────────┘
                                                                                        │
                                                       brouillon kzavo-draft/1  ◀───────┘
                                                       (atelier : modifier, sauvegarder, exporter)
                                                                │ relecture humaine
                                                                ▼
                                                       import dans factory/games (script)

 En partie :  Adversaire (game.move)  ·  Coach de difficulté (difficulty.next)
 Contenu   :  Rédacteur de contenu (content.questions) ──▶ relecture humaine ──▶ content/ + locales/
```

## Les agents

| Agent | Code | Entrée → sortie | Moteurs possibles | Peut coûter ? |
|---|---|---|---|---|
| **Analyste** | `builder/analyze.js`, tâche `game.analyze` | description → brief | lexique déterministe (5 langues) ; Ollama ; OpenAI via passerelle | Oui, seulement si l'utilisateur l'autorise et que l'analyse locale hésite |
| **Assembleur** | `builder/assemble.js` | brief → configuration + décisions + manques | recettes déterministes (parcours, grille, quiz) et gabarits de jeux validés | Non |
| **Validateur** | `builder/validate.js`, `library/registry.js` | configuration → rapport | schéma, fabrique, contrôle profond des briques, simulation de parties à graine fixe | Non |
| **Proposeur de briques** | `builder/proposals.js` | fonctionnalités manquantes → propositions | indices déterministes (actions, événements, options suggérés) | Non |
| **Prévisualisation** | `builder/builder.js` (`previewRegistry`), `studio/` | brouillon → partie | moteur habituel, renderer DOM | Non |
| **Adversaire** | `components/ai.js`, tâche `game.move` | partie, joueur → action légale | aléatoire, glouton, minimax alpha-bêta, Monte-Carlo, règles ; UCI pour un moteur d'échecs externe | Non |
| **Coach de difficulté** | `ai/engines/decision-tree.js`, tâche `difficulty.next` | statistiques → niveau suivant | arbre de décision déclaratif | Non |
| **Rédacteur de contenu** | tâche `content.questions` | thème, nombre, difficulté → questions en cinq langues | Ollama ; OpenAI via passerelle | Oui ; entrées fermées (aucun texte libre), sortie revue par un humain avant publication |

## Contrats entre agents

- **Brief** (`kzavo-brief/1`, `builder/brief.js`) : langue, liste d'identifiants de fonctionnalités pris dans `builder/features.js`, paramètres numériques bornés (`PARAM_LIMITS`), objets pris dans une liste fermée, confiance. Schéma strict compatible avec les sorties structurées d'OpenAI : un modèle ne peut rien y glisser d'autre. Tout brief, d'où qu'il vienne, repasse par `checkBrief`.
- **Configuration** (`kzavo-game/1`, `schema/game.js`) : seulement des types de briques enregistrés et leurs options, sans aucun texte affiché.
- **Proposition** (`kzavo-proposal/1`) : fonctionnalité manquante, brique suggérée (type, actions, événements, options), indices tirés de la description, statut `pending-review`. Seul `reviewProposal` (avec le nom du relecteur) la fait passer à `accepted` ou `rejected`.
- **Brouillon** (`kzavo-draft/1`) : configuration, textes dans les cinq langues (marqués « à traduire » sauf la langue de l'auteur), dates. Revalidé à chaque lecture (stockage local, import de fichier).

## Principes

1. **Le moins cher d'abord.** Un algorithme répond quand il suffit ; un modèle local ensuite ; un modèle payant seulement sur autorisation explicite, sous plafond.
2. **Le modèle propose, le code décide.** Un modèle ne renvoie que des données conformes à un schéma strict ; l'assemblage, la validation et la partie sont déterministes.
3. **Aucun code arbitraire.** Les configurations ne référencent que des briques enregistrées dans la bibliothèque ; les arbres de décision et machines à états sont des données ; l'UCI valide les positions.
4. **Humain dans la boucle.** Une nouvelle brique, un contenu généré ou un jeu créé dans l'atelier n'entre dans la bibliothèque qu'après relecture (`npm run proposals`, `npm run import-draft`).
5. **Remplaçable.** Chaque agent passe par une interface (`provider.run(task, input)`, analyseur `(texte) → { brief, engine, costUsd }`) : changer de fournisseur ne touche pas aux jeux.

## Ajouter un agent ou un fournisseur

- **Nouveau fournisseur** : un objet `{ id, tier, supports(task), available(), run(task, input) }` qui renvoie `{ output, confidence, costUsd }`, ajouté à la liste passée à `createRouter`. Les sorties restent validées par l'appelant.
- **Nouvelle tâche distante** : une entrée dans `ai/core/tasks.js` avec schéma d'entrée fermé si possible, schéma de sortie strict, prompt, plafond de jetons et `mock`. Puis `npm run edge` pour mettre à jour la copie de l'Edge Function, et des tests dans `tests/ai.test.js`.
