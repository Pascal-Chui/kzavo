# Infrastructure IA hybride

La couche IA de KZAVO (`factory/ai/`) choisit pour chaque tâche **le moteur le moins coûteux qui suffit**. Les jeux, l'atelier et les scripts ne connaissent aucun fournisseur : ils demandent une tâche au routeur et reçoivent une sortie validée.

```
                 ┌───────────────────────── routeur (ai/router.js) ─────────────────────────┐
 tâche + entrée ─▶ 1. déterministe ──▶ 2. local / navigateur ──▶ 3. distant (passerelle)      │─▶ sortie validée
                 │    gratuit, hors ligne   Ollama, Transformers.js   OpenAI via serveur      │   + niveau, coût,
                 │    toujours essayé       si disponible             seulement si autorisé   │     tentatives
                 └──────────────────────────────────────────────────────────────────────────┘
```

## Les trois niveaux

| Niveau | Fournisseurs | Coût | Quand |
|---|---|---|---|
| `deterministic` | `providers/deterministic.js` : Minimax alpha-bêta, Monte-Carlo, glouton, arbre de décision, machine à états, analyseur lexical | 0 | Toujours essayé en premier |
| `local` | `providers/ollama.js` (Ollama sur la machine), `providers/transformers.js` (Transformers.js, WebGPU sinon WASM) | 0 (calcul local) | Si disponible et si le déterministe hésite |
| `remote` | `providers/remote.js` : passerelle KZAVO (serveur local en développement, Supabase Edge Function en production) qui appelle OpenAI | payant | Seulement si l'appelant l'autorise **et** que les niveaux gratuits n'ont pas atteint la confiance requise |

Règles du routeur (`createRouter`) :

- Les fournisseurs sont triés par niveau ; le premier dont la confiance atteint le seuil de la tâche (`minConfidence`, 0,6 pour `game.analyze`) gagne. Sinon, le meilleur résultat obtenu est rendu.
- `allowRemote` vaut **false** par défaut : sans autorisation explicite, aucun appel payant n'est possible, même si une passerelle est configurée.
- Plafond de dépense par session (`maxSessionCostUsd`, 1 $ par défaut) : au-delà, le niveau distant est sauté.
- Un **disjoncteur** par fournisseur (machine à états `closed → open → half-open`) écarte un fournisseur après trois échecs, puis le réessaie 30 s plus tard.
- Chaque réponse indique `tier`, `provider`, `costUsd` et la liste des `attempts` (ok, low-confidence, not-allowed, budget, circuit-open, unavailable, error).

## Tâches

| Tâche | Fournisseurs | Entrée | Sortie |
|---|---|---|---|
| `game.move` | déterministe | partie, joueur, réglages d'IA | une action légale |
| `difficulty.next` | déterministe (arbre de décision) | niveaux, niveau actuel, statistiques | niveau suivant |
| `game.analyze` | déterministe, Ollama, passerelle | description libre (≤ 2 000 caractères) | brief `kzavo-brief/1` |
| `content.questions` | Ollama, passerelle | thème, nombre (1 à 10), difficulté : **entrées fermées** | questions en cinq langues |
| `text.classify` | Transformers.js (désactivé par défaut) | texte, étiquettes | étiquette, score |

Les tâches distantes sont déclarées dans `ai/core/tasks.js` : schéma d'entrée, schéma de sortie strict, prompt système (en anglais, la langue la plus fiable pour les consignes), plafond de jetons, contrôles supplémentaires et réponse simulée.

## Moteurs algorithmiques

| Moteur | Fichier | Usage |
|---|---|---|
| Minimax alpha-bêta | `components/ai.js` | jeux à information complète et peu de coups (morpion, alignement) |
| Monte-Carlo (`mcts`) | `ai/engines/montecarlo.js` | jeux de hasard ou à grand nombre de coups (parcours, dés) : parties simulées depuis chaque coup |
| Glouton, aléatoire, taux de réussite, stratégies de règle | `components/ai.js`, `rules/*` | niveaux faciles, quiz, règles spécialisées |
| Arbre de décision | `ai/engines/decision-tree.js` | difficulté adaptative ; conditions déclaratives (`var`, `gte`, `all`…), jamais de code |
| Machine à états | `ai/engines/state-machine.js` | disjoncteurs ; réutilisable pour des comportements d'adversaires |
| UCI (Stockfish) | `ai/engines/uci.js` | adaptateur pour un moteur d'échecs externe ; FEN validée, aucune commande injectable. **Stockfish n'est pas inclus** (GPL-3.0) : à charger séparément, avec sa licence |

La stratégie d'un jeu se choisit dans sa configuration (`"ai": {"strategy": "mcts", "playouts": 24}`) et par niveau de difficulté.

## Client OpenAI (serveur uniquement)

`ai/core/openai-client.js` est le **seul** endroit qui parle à OpenAI. Il n'est utilisé que par le serveur de développement (`server/`) et par l'Edge Function (`supabase/functions/ai-gateway/`).

- API Responses (`POST /v1/responses`), sorties structurées `json_schema` **strictes**, `store: false`.
- Modèles choisis par un **orchestrateur** (voir ci-dessous) ; grille de prix configurable ; un modèle sans prix connu est écarté (le coût ne peut pas être ignoré).
- Validation de la sortie : schéma, chaînes non sûres (HTML, URL, code), contrôles propres à la tâche.
- Erreurs typées (`AIError` : code stable, statut HTTP, clé de traduction `ai.*`), nouvelles tentatives avec attente exponentielle sur 408/409/429/5xx, délai maximal.
- Le corps d'une réponse d'erreur d'OpenAI n'est jamais relu (il peut citer une partie de la clé).
- **Budget** (`ai/core/budget.js`) : limite de requêtes par minute et par utilisateur, plafond de jetons de sortie, budget quotidien en dollars avec réservation du pire cas avant l'appel ; un disjoncteur coupe tout appel jusqu'au lendemain quand le budget est atteint. L'usage d'une réponse refusée est quand même compté (il a été facturé).
- **Cache** (`ai/core/cache.js`) : LRU avec expiration, clé = empreinte stable de la requête. Une demande identique ne coûte rien.
- **Modes** : `mock` (par défaut : faux transport, réponses simulées valides, coût estimé mais aucun appel), `live` (vrais appels, clé obligatoire), `off`.
- Statistiques : appels, mises en cache, échecs, jetons, coût cumulé.

## Orchestrateur de modèles

`ai/core/models.js` répartit chaque tâche distante sur le modèle le moins cher capable de la faire, puis monte d'un cran si besoin.

- **Classes** : `fast` (famille Luna, repli `gpt-4.1-mini`), `balanced` (Terra, repli `gpt-4.1`), `complex` (Sol), `flagship` (Astra). La classe la plus haute autorisée est `KZAVO_AI_MAX_CLASS` (`complex` par défaut : Astra n'est jamais utilisé sans décision explicite).
- **Besoins par tâche** (`ai/core/tasks.js`) : `game.analyze` → `fast` à `balanced` ; `content.questions` → `balanced` à `complex`.
- **Découverte** : au premier appel réel, `GET /v1/models` (gratuit) liste les modèles du compte ; l'orchestrateur garde la version la plus récente de chaque famille et ignore les variantes spécialisées (audio, temps réel, santé…). Sans découverte (mode `mock`, erreur), il utilise les identifiants par défaut.
- **Plan** : un modèle principal par classe, du moins cher au plus cher, puis les replis ; les modèles sans prix connu ou trop chers pour le budget restant sont retirés.
- **Escalade** : sortie invalide, réponse tronquée, modèle indisponible (404), erreur amont, délai ou limite de débit → modèle suivant, au plus `maxAttempts` (2) essais. La réservation budgétaire couvre le pire cas des deux essais ; les deux sont facturés et comptés.
- **Épingles** : `OPENAI_MODEL_FAST`, `OPENAI_MODEL_BALANCED`, `OPENAI_MODEL_COMPLEX` (, `OPENAI_MODEL_FLAGSHIP`) imposent un identifiant pour une classe ; `OPENAI_PRICING` (JSON `{"id":[entrée, sortie]}` en $ par million de jetons) complète ou corrige les prix indicatifs.
- `npm run ai:check` affiche la liste retenue et le plan de chaque tâche (découverte réelle si une clé est présente, sans appel facturé).

## Garde-fous contre les abus

- `ai/core/guard.js` : nettoyage des caractères de contrôle, détection des tentatives d'injection de prompt dans les cinq langues (signalées dans le journal), texte de l'utilisateur encadré par des balises `<user_description>` neutralisées, consignes système qui le déclarent comme donnée.
- Le modèle ne produit **jamais de code** : pour l'analyse d'un jeu, il ne peut renvoyer que des identifiants de fonctionnalités connus et des nombres bornés (voir [11-game-builder.md](11-game-builder.md)).
- `ai/core/redact.js` : journaux en liste blanche de champs, masquage des clés (`sk-…`, `sb_…`), jetons JWT, `Bearer`, adresses e-mail ; identifiants d'utilisateur remplacés par un pseudonyme SHA-256.

## Utilisation

```js
import { createDefaultRouter, routerAnalyzer } from "./ai/index.js";

// Gratuit, hors ligne : seul le niveau déterministe.
const router = createDefaultRouter();
const { output } = await router.run("game.move", { game, player: "p2", settings: { strategy: "mcts" } });

// Avec passerelle (navigateur) : le distant n'est appelé que si allowRemote est vrai.
const hybrid = createDefaultRouter({ gateway: { url: "/api/ai", getToken }, ollama: {} });
const analyze = routerAnalyzer(hybrid, { allowRemote: true });
```

Diagnostic local, sans rien afficher de secret : `npm run ai:check` (mode, présence de la clé et sa source, modèles, plafonds, Ollama, essai simulé). `npm run ai:check -- --live` fait un vrai petit appel, seulement si `KZAVO_AI_MODE=live` et une clé sont configurés.

Voir aussi : [10-agents.md](10-agents.md) (architecture des agents), [12-deploiement.md](12-deploiement.md) (configuration et production).
