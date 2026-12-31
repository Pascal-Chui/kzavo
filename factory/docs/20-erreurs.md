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
- L'erreur montrée au joueur porte son code, par exemple « (code : quiz.unreachable · timeout) ». Un joueur qui signale un problème peut donner ce code.

## Ce qui est enregistré

| Champ | Contenu |
|---|---|
| `code` | code stable de l'erreur (tableau ci-dessous) |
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
| `js.unknown-code` | toutes les pages | `report()` appelé avec un code mal formé : bogue à corriger | — |
| `play.loadError` | page de jeu (`play/play.js`) | le jeu ou ses contenus n'ont pas pu être chargés | message de l'erreur, langue du contenu |
| `play.unknown` | page de jeu | `?game=` ne correspond à aucun jeu | — |
| `quiz.missing` | page de jeu | quiz partagé ou enregistré introuvable ou illisible | — |
| `room.unsupported` | page de jeu | salle à plusieurs demandée mais indisponible (Supabase Realtime) | — |
| `room.copy` | page de jeu, salle | la copie du code ou du lien a échoué (presse-papiers refusé) | message |
| `quiz.unreachable` | création de quiz (`quiz/quiz.js`) | la passerelle IA ne répond pas | code de la passerelle : `timeout`, `unavailable` |
| `quiz.offline` | création de quiz | passerelle coupée ou non configurée | `disabled`, `not_configured` |
| `quiz.forbidden` | création de quiz | compte non autorisé | `unauthorized`, `forbidden` |
| `ai.rateLimited` | création de quiz | quota du jour atteint | `rate_limited` |
| `quiz.budget` | création de quiz | plafond de dépense atteint | `budget_exceeded` |
| `quiz.invalid` | création de quiz | réponse de l'IA inutilisable | `invalid_output`, `upstream`, `truncated`… |
| `auth.signin` | création de quiz | la connexion Google a échoué | message |
| `studio.loadError` | atelier (`studio/studio.js`) | la factory n'a pas pu être chargée | — |

`play.building` (jeu en construction) s'affiche comme une erreur mais n'en est pas une : il n'est pas journalisé.

## Ajouter un code

1. Choisir un code en minuscules, sous la forme `zone.quoi` (lettres, chiffres, `.`, `_`, `-`), de préférence la clé de traduction du message montré au joueur.
2. L'envoyer avec `globalThis.KZAVO_ERRORS?.report("zone.quoi", détail)`. Le détail ne contient jamais de texte du joueur.
3. L'ajouter au tableau ci-dessus. `tests/erreurs.test.js` échoue si un code utilisé dans le code n'y figure pas.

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
