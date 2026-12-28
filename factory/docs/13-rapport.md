# Rapport : infrastructure IA hybride et Game Factory

Branche `feature/hybrid-ai-infrastructure`. Aucun service n'a été déployé, aucun abonnement créé. Seuls deux appels réels à OpenAI ont été faits pour vérifier l'orchestrateur (≈ 0,0003 $ au total).

## Réalisé

| Phase | Résultat | Où |
|---|---|---|
| 1. Récupération | Dépôt synchronisé, architecture et travaux précédents relus (moteur, 22 jeux, i18n, pont du site). Fins de ligne normalisées (`.gitattributes`) : le test du site échouait sous Windows à cause des CRLF | `.gitattributes` |
| 2. IA hybride | Routeur à trois niveaux (déterministe → local → distant), interfaces communes de fournisseurs, disjoncteur, plafond de session. Moteurs : minimax alpha-bêta (existant), Monte-Carlo, arbre de décision, machine à états, adaptateur UCI pour Stockfish. Fournisseurs Ollama et Transformers.js (WebGPU/WASM) | `ai/`, [09-ia-hybride.md](09-ia-hybride.md) |
| 3. OpenAI | Client unique côté serveur (API Responses, sorties JSON strictes), modèles et tarifs configurables, validation des sorties, erreurs typées, nouvelles tentatives, délais, limites de requêtes et de jetons, budget quotidien avec disjoncteur, suivi des coûts, cache, mode `mock` par défaut, `.env.example` sans secret, fichiers de secrets ignorés par Git | `ai/core/`, `server/`, `.env.example`, `.gitignore` |
| 4. Production | Edge Function Supabase `ai-gateway` (JWT, comptes non anonymes, liste blanche, origines autorisées, double interrupteur, quotas atomiques en base, désactivation automatique au plafond, journal sans contenu, identifiants pseudonymisés). Migration SQL fermée au navigateur. Guide d'installation de la clé dans les secrets Supabase | `supabase/`, [12-deploiement.md](12-deploiement.md) |
| 5. Briques | 32 manifestes `kzavo-component/1` (identifiant, version, entrées/sorties, paramètres, docs, dépendances, tests, compatibilité, licence), contrôlés contre le code. Nouvelles briques `track` (parcours) et `inventory` (pions, réserves). Registre central `ComponentLibrary` | `library/`, `schema/component.js`, [11-game-builder.md](11-game-builder.md) |
| 6. Création intelligente | Les dix étapes, de la description au brouillon sauvegardé ; formats versionnés `kzavo-brief/1`, `kzavo-game/1`, `kzavo-draft/1`, `kzavo-proposal/1` avec schémas JSON publiés ; aucun code arbitraire ; propositions de briques soumises à relecture humaine ; atelier dans le site | `builder/`, `studio/`, `schema/*.schema.json` |
| 7. Langues | Tout texte d'interface en clés, dans les cinq langues (≈ 240 clés ajoutées par langue) ; identifiants stables ; analyseur de descriptions en fr, en, es, pt, it | `locales/`, `builder/lexicon.js` |
| Orchestrateur | Choix du modèle par tâche selon le besoin (classes fast → balanced → complex, Astra exclu par défaut), découverte des modèles du compte, escalade sur échec, budget couvrant les essais | `ai/core/models.js`, [09-ia-hybride.md](09-ia-hybride.md) |
| Comptes Google | Connexion Google (Supabase Auth, PKCE) dans le site, la page de jeu et l'atelier ; points des parties et jeux créés gardés par compte ; rôle créateur qui ouvre l'IA distante ; RLS « chacun chez soi » | `auth.js`, `account.js`, `config.js`, `supabase/migrations/20261228000000_accounts.sql`, [14-comptes.md](14-comptes.md) |
| 8. Validation | Deux jeux originaux (Course des comètes, Moisson d'étoiles) partageant cinq briques, ajoutés au catalogue du site ; jeux recréés par l'atelier sans réseau ; 153 tests | `games/`, `tests/` |

### Tests

`npm test` : **153 tests, 153 réussis** (82 existants + 71 nouveaux), sans réseau. `npm run check` : manifestes conformes au code, copie de l'Edge Function, schémas JSON et catalogue du site à jour. Tests du site à la racine (`tests/unit.cjs`, `tests/static.py`) : réussis.

| Fichier | Couvre |
|---|---|
| `tests/ai.test.js` | routeur (moins cher d'abord, distant jamais sans autorisation, escalade, plafond de session, disjoncteur), budget et limites, coûts, cache, client OpenAI (mock sans réseau, format de requête, erreurs HTTP, sorties invalides ou non sûres, refus, troncature), passerelle (autorisations, quotas, journaux sans contenu), fournisseurs, injection de prompt, masquage des secrets, Monte-Carlo, arbre de décision, machine à états, UCI |
| `tests/library.test.js` | manifestes complets et valides, couverture de tous les modules, absence d'écart avec le code, catalogue à jour, briques demandées par la mission, semver, registre qui refuse les manifestes invalides, contrôle profond de tous les jeux, configurations invalides |
| `tests/track.test.js` | briques parcours et inventaire, cas limites, jeux de démonstration (briques partagées, parties complètes à chaque niveau, rendu en cinq langues) |
| `tests/builder.test.js` | analyse en cinq langues, deux jeux créés et joués sans appel payant (`fetch` interdit pendant le test), chaque famille d'assemblage, manques et propositions, brief de modèle revalidé, injection dans la description, configurations invalides, brouillons, atelier sans passerelle, enrichissement de la bibliothèque, import d'un brouillon |
| `tests/security.test.js` | aucun secret dans le dépôt, fichiers de secrets ignorés, `.env.example` vide de secret, clé absente des résumés, code du navigateur sans accès à l'environnement ni au serveur, réglages de production fermés par défaut, copies générées à jour, serveur local (fichiers cachés, JSON obligatoire, même origine), liens de l'atelier vers des fichiers existants |
| `tests/accounts.test.js` | connexion désactivée sans configuration, PKCE et adresse de retour, nettoyage de l'URL, enregistrements assainis, résumé de fin de partie, règles de la migration (RLS, rôle non modifiable), `config.js` sans secret, SDK figé avec empreinte SRI |
| `tests/i18n.test.js` (étendu) | atelier sans texte codé en dur ; toutes les clés produites par la fabrique, la bibliothèque et la couche IA traduites |

L'atelier a aussi été parcouru dans Chrome (sans interface) : création, prévisualisation jouée, enregistrement, modification invalide refusée, changement de langue, brouillon rouvert, proposition de brique, escalade simulée vers la passerelle locale avec retour à l'analyse locale.

### Corrections faites en chemin

- Analyseur : les élisions (« d'enchères », « dell'impiccato ») empêchaient de reconnaître le mot ; l'unité « sec » reconnaissait « secrète » comme une durée.
- Registre : `satisfies` acceptait `0.4.0` pour `^0.3.0` (règle semver des versions 0.x).
- Serveur local : un autre site ouvert dans le navigateur pouvait déclencher un appel payant par un POST « simple » en mode `live` ; JSON et même origine sont désormais exigés.

## Limites restantes et décisions à prendre

1. **Clé OpenAI** : copiée (à la demande) depuis `transcripteur/.env.local` vers `kzavo/.env.local`, ignoré par Git, sans que sa valeur soit affichée. Le mode reste `mock` par défaut ; `ai:check --live` et une analyse réelle (`gpt-6-luna`, 0,00017 $) ont réussi.
2. **Tarifs** : les prix indicatifs des familles (Luna 0,10/0,50 $, Terra 1/5 $, Sol 2/10 $, Astra 8/40 $ par million de jetons) viennent de comparateurs tiers, pas de la page officielle d'OpenAI ; à confirmer, ou à fixer dans `OPENAI_PRICING`.
3. **Comptes** : projet Supabase `kzavo` (ionglsluvsozvqclcmax, Canada) créé, client OAuth Google configuré, migrations appliquées, `config.js` rempli. Vérifié contre le vrai projet : Google activé, comptes anonymes refusés, aucune lecture ni écriture possible sans connexion, fonctions IA inaccessibles au navigateur ; le bouton mène bien à Google. Reste à faire une vraie connexion avec un compte Google (impossible sans navigateur interactif). Les points sont déclarés par le navigateur (pas encore de vérification serveur ni de classement public). Voir [14-comptes.md](14-comptes.md).
4. **Edge Function non exécutée** : Deno et la CLI Supabase ne sont pas installés ici ; `index.ts` n'a pas été vérifié par `deno check` ni lancé. La logique qu'elle appelle (passerelle, client, quotas) est la même que celle testée sous Node (copie générée, contrôlée par `npm run check`). La migration SQL n'a pas été appliquée à une base.
5. **Modèles locaux** : Ollama n'est pas installé sur cette machine et Transformers.js (chargé depuis un CDN, désactivé par défaut) n'a pas été essayé dans un navigateur. Les deux sont testés avec de faux transports.
6. **Stockfish** : non inclus (GPL-3.0) ; seul l'adaptateur UCI est fourni, testé avec un faux moteur. La factory n'a pas encore de jeu d'échecs.
7. **Analyse déterministe** : reposant sur un lexique, elle reconnaît bien les descriptions concrètes (parcours, grilles, quiz, règles connues) mais pas les règles originales complexes ; certaines fonctionnalités sont parfois détectées en trop (« cases » ajoute « plateau en grille » à un parcours, sans effet sur le jeu produit). Les recettes génériques couvrent parcours, grilles et quiz ; les autres jeux passent par les gabarits des jeux existants.
8. **Propositions de briques** : ce sont des cahiers des charges ; le code d'une nouvelle brique reste écrit et testé par un développeur (aucune génération de code, par principe).
9. **Traductions des jeux créés** : l'atelier recopie le nom et la description de l'auteur dans les autres langues, marquées « à traduire » ; `import-draft` le rappelle. Pas de traduction automatique.
10. **Licence** : le dépôt n'a pas de fichier `LICENSE`. Les manifestes déclarent `LicenseRef-KZAVO` (création originale) ; à remplacer par la licence choisie.
11. **Mode simulé** : en `mock`, un coût estimé est compté, y compris pour une réponse simulée refusée, afin d'exercer les plafonds ; ces montants ne sont pas facturés.
