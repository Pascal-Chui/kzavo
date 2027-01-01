# 20 — Journal des erreurs

Le site et chaque jeu gardent la trace de leurs erreurs, pour savoir **où** se trouvent les problèmes sans attendre qu'un joueur les décrive.

## Comment ça marche

- `factory/ui/errors.js` (script classique) est chargé **avant tout autre script** par toutes les pages : accueil (`index.html`), page de jeu, création de quiz, atelier, banc d'essai. Toute nouvelle page le charge aussi.
- Une erreur **prévue** est signalée par son code : `globalThis.KZAVO_ERRORS?.report("code", "détail")`.
- Les erreurs **imprévues** du JavaScript sont captées automatiquement : `js.error` (exception) et `js.promise` (promesse rejetée sans traitement). Le bruit est ignoré : extensions du navigateur, « Script error », boucle de ResizeObserver.
- Chaque erreur est :
  1. gardée sur l'appareil (50 dernières) : dans la console du navigateur, `KZAVO_ERRORS.list()` ;
  2. envoyée dans la table Supabase `public.error_logs` (écriture seule depuis le navigateur, aucune lecture publique).
- Une même erreur n'est envoyée qu'une fois par page ouverte, et 10 envois au plus par page : une boucle d'erreurs ne remplit pas la table.
- Une erreur survenue avant la lecture de `config.js` (sur l'accueil, il est chargé en différé) est mise de côté puis envoyée quand la page a fini de se lire ; sa version est alors lue à l'envoi.
- L'erreur montrée au joueur porte son code, par exemple « (code : quiz.unreachable · timeout) ». Un joueur qui signale un problème peut donner ce code.

## Ce qui est enregistré

| Champ | Contenu |
|---|---|
| `code` | code stable de l'erreur (tableau ci-dessous). La table n'accepte que les minuscules : une majuscule devient un tiret suivi de la minuscule (`play.loadError` est enregistré `play.load-error`) |
| `page` | chemin de la page, sans paramètres (`/factory/play/index.html`) |
| `game` | identifiant du jeu (`?game=`), sinon vide |
| `lang` | langue de la page |
| `detail` | précision technique, 300 caractères au plus, adresses réduites à leur chemin |
| `version` | empreinte du module principal de la page (`?v=`) : dit quelle version tournait |
| `device` | `phone` ou `desktop` |

**Jamais** : compte, adresse e-mail, adresse IP enregistrée par nous, texte tapé par le joueur (demande de quiz, mots personnels), paramètres d'adresse (code de salle, quiz partagé).

## Codes

| Code | Où | Signification | Détail |
|---|---|---|---|
| `js.error` | toutes les pages | exception JavaScript non rattrapée | message, fichier:ligne:colonne |
| `js.promise` | toutes les pages | promesse rejetée sans traitement | message |
| `js.resource` | toutes les pages | un script ou une feuille de style n'a pas pu être chargé (réseau, déploiement partiel) | chemin du fichier |
| `js.boot` | pages de la factory | le module principal n'a pas démarré (un de ses modules manque) : page sans jeu | chemin du module principal |
| `js.unknown-code` | toutes les pages | `report()` appelé avec un code mal formé : bogue à corriger | — |
| `gems.replay` | Gemmes (`renderer/boards.js`) | l'animation d'un coup s'est arrêtée sur une erreur ; le plateau montre quand même l'état juste | message de l'erreur |
| `play.loadError` | page de jeu (`play/play.js`) | le jeu ou ses contenus n'ont pas pu être chargés | message de l'erreur, langue du contenu |
| `play.unknown` | page de jeu | `?game=` ne correspond à aucun jeu | — |
| `quiz.missing` | page de jeu | quiz partagé ou enregistré introuvable ou illisible | — |
| `room.unsupported` | page de jeu | salle à plusieurs demandée mais indisponible (Supabase Realtime) | — |
| `room.copy` | page de jeu, salle | la copie du code ou du lien a échoué (presse-papiers refusé) | message |
| `room.error` | page de jeu, salle | la salle n'a pas pu être créée ou rejointe (exception pendant l'ouverture) | `host` ou `join`, message |
| `room.noHost` | page de jeu, invité | aucun hôte ne répond au code après 12 s (salle fermée ; un code mal formé est refusé tout de suite, sans trace) ; le joueur est prévenu | type de connexion |
| `room.hostLost` | page de jeu, invité | pendant la partie, l'hôte ne s'est plus signalé depuis 30 s, page visible (onglet fermé, réseau coupé) ; le joueur est prévenu, et la partie reprend si l'hôte revient | type de connexion |
| `room.channel` | page de jeu, salle (`net/room.js`) | le canal temps réel Supabase est refusé ou coupé | `CHANNEL_ERROR` ou `TIMED_OUT`, message |
| `auth.saveError` | page de jeu, atelier | les points d'une partie ou un brouillon n'ont pas pu être enregistrés dans le compte | message (préfixe `brouillon :` dans l'atelier) |
| `quiz.unreachable` | création de quiz (`quiz/quiz.js`) | la passerelle IA ne répond pas | code de la passerelle : `timeout`, `unavailable` |
| `quiz.offline` | création de quiz | passerelle coupée ou non configurée | `disabled`, `not_configured` |
| `quiz.forbidden` | création de quiz | compte non autorisé | `unauthorized`, `forbidden` |
| `ai.rateLimited` | création de quiz | quota du jour atteint | `rate_limited` |
| `quiz.budget` | création de quiz | plafond de dépense atteint | `budget_exceeded` |
| `quiz.invalid` | création de quiz | réponse de l'IA inutilisable | `invalid_output`, `upstream`, `truncated`… |
| `auth.signin` | création de quiz, page de jeu, atelier | la connexion Google a échoué | message |
| `studio.loadError` | atelier (`studio/studio.js`) | la factory n'a pas pu être chargée | — |
| `studio.buildError` | atelier | la création d'un jeu a échoué sans raison connue (passerelle IA, bogue) ; une description mal comprise n'est pas journalisée | message |
| `studio.aiSetup` | atelier | l'analyse par l'IA distante n'a pas pu être préparée ; l'analyse locale reste disponible | message |

`play.building` (jeu en construction) s'affiche comme une erreur mais n'en est pas une : il n'est pas journalisé.

Non couvert : la connexion Google depuis l'accueil (`account.js`, fichier protégé) affiche son message d'erreur sans le journaliser.

## Événements

Des événements d'information aident à comprendre ce qui précède une erreur (quel jeu, quel mode, salle ou non). Ils ont la même forme qu'une erreur (`code`, `page`, `game`, `lang`, `detail`, `device`), mais **restent sur l'appareil** : 100 derniers, lisibles dans la console avec `KZAVO_ERRORS.events()`. Ils ne sont jamais envoyés à Supabase. Signalement : `globalThis.KZAVO_ERRORS?.info("code", "détail")`.

| Code | Où | Quand | Détail |
|---|---|---|---|
| `game.start` | page de jeu | une partie commence | mode (`solo`, `local`), difficulté, niveau ; `salle` pour une partie en salle |
| `game.end` | page de jeu | une partie se termine (`keepResult()`) | `win`, `loss`, `draw` ou `end`, `salle` en salle (rien pour l'écran de l'hôte qui présente sans jouer, ni pour un spectateur) |
| `room.created` | page de jeu | l'hôte ouvre une salle | transport : `online` ou `local` |
| `room.joined` | page de jeu | un joueur entre dans une salle | transport |
| `room.left` | page de jeu | un joueur quitte la salle | — |
| `room.closed` | page de jeu | l'hôte ferme la salle | — |

Jamais de code de salle, de nom de joueur ni de compte dans le détail.

## Ajouter un code

1. Choisir un code en minuscules, sous la forme `zone.quoi` (lettres, chiffres, `.`, `_`, `-`), de préférence la clé de traduction du message montré au joueur.
2. L'envoyer avec `globalThis.KZAVO_ERRORS?.report("zone.quoi", détail)`. Le détail ne contient jamais de texte du joueur.
3. L'ajouter au tableau ci-dessus (un événement va dans le tableau « Événements »). `npm run check` (`scripts/quality.mjs`) échoue si un code utilisé n'y figure pas, ou si un code du tableau n'est plus utilisé nulle part.

## Lire le journal (propriétaire)

Dans l'éditeur SQL de Supabase :

```sql
-- Synthèse des 30 derniers jours : quelles erreurs, où, combien, la dernière fois
select * from public.error_summary;

-- Les 50 dernières erreurs
select created_at, code, game, page, detail, version, device from public.error_logs order by created_at desc limit 50;

-- Les erreurs d'un jeu
select * from public.error_logs where game = 'gemmes' order by created_at desc;

-- Ménage des erreurs de plus de 90 jours
select public.error_logs_purge();
```

Les erreurs de la passerelle IA côté serveur sont aussi dans les journaux de l'Edge Function (tableau de bord Supabase → Edge Functions → ai-gateway → Logs).

## Mise en service

La table est créée par la migration `supabase/migrations/20261231000000_error_logs.sql` : `npx supabase db push --remote`. Tant qu'elle n'existe pas, les envois échouent sans bruit et les erreurs restent sur l'appareil.
