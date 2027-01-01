# 22 — Progression des joueurs

Chaque partie terminée enregistre, **sur l'appareil**, la progression du joueur pour ce jeu. Le module est prêt à être relié aux comptes ; ce n'est pas encore fait.

## Ce qui est gardé, par jeu

| Champ | Contenu |
|---|---|
| `played` | parties terminées |
| `wins`, `losses`, `draws` | victoires, défaites, égalités (une partie à plusieurs sur un appareil compte seulement comme jouée) |
| `bestScore` | meilleur score, si le jeu compte des points (pas en partie à plusieurs sur l'appareil, où le score de la place 1 n'est pas celui du joueur) |
| `lastDifficulty` | dernière difficulté choisie (`facile` … `avance`) |
| `lastStage` | dernier niveau joué (jeux à niveaux) |
| `timeMs` | temps de jeu cumulé, pauses et onglet caché retirés (parties locales, `playedMs()`) |
| `lastPlayed` | date de la dernière partie |

Rien d'autre : ni compte, ni texte tapé, ni code de salle.

## Où

- `factory/core/progress.js` : le module, pur, sans DOM. Interface :
  - `createProgress({ adapter, now })` ;
  - `get(jeu)`, `all()`, `record(résumé)`, `export()` (format `kzavo-progress/1`), `reset()`.
- Adaptateurs : `localAdapter()` (une seule entrée `localStorage`, `kzavo:progress`, par défaut) et `memoryAdapter()` (tests). Un adaptateur est `{ load(), save(données) }`. Stockage refusé ou plein : la page continue, la progression reste en mémoire.
- Branchement : **un seul endroit**, `keepResult()` dans `factory/play/play.js`, à la fin de chaque partie de chaque jeu, connecté ou non. Le résumé vient de `summarizeResult()` (`factory/factory/result.js`), complété du niveau et de la durée.
- Tests : `factory/tests/progress.test.js`.

Le résumé envoyé au compte par `auth.recordResult()` porte maintenant aussi la durée (`durationMs`), que la table `game_results` avait déjà prévue (`duration_ms`).

## Prêt à brancher : les comptes (Supabase)

Écrits, **pas branchés, pas appliqués** :

- `factory/core/progress-supabase.js` : `supabaseProgress({ client })` avec `pull()` (progression du compte, même format que `all()`) et `push(résumé)` (une ligne dans `game_results`, niveau compris).
- `supabase/migrations/20270101000000_progression.sql` : colonne facultative `stage` dans `game_results` et vue `player_progress` (parties, victoires, défaites, égalités, meilleur score, temps, dernière difficulté, dernier niveau). Aucune suppression ; lecture réservée au compte connecté (RLS existante, `security_invoker`).

### Le jour du branchement

1. Appliquer la migration : `npx supabase db push --remote`.
2. Dans `keepResult()`, pour un joueur connecté, remplacer `auth.recordResult(summary)` par `supabaseProgress({ client }).push(summary)`, **pas les deux** : sinon chaque partie compte double. Le client Supabase est celui d'`auth.js` (fichier protégé : à exposer avec l'accord du propriétaire).
3. À la connexion, envoyer la progression de l'appareil (`progress.export()`) ou fusionner avec `pull()` ; afficher `pull()` dans « Ton espace ».
4. Documenter les codes d'erreur `progress.pull` et `progress.push` dans [20-erreurs.md](20-erreurs.md) dès qu'ils sont signalés.

## Limites

- La progression locale est propre à l'appareil et au navigateur ; elle disparaît si le joueur efface les données du site.
- Les parties en salle ne comptent pas de temps de jeu (pas d'horloge locale fiable pour tous).
- Deux onglets ouverts : `record()` relit le stockage avant d'écrire, pour ne pas effacer la partie enregistrée par l'autre onglet.
- Compte : un résultat refusé pour une raison passagère (réseau, serveur) est remis de côté jusqu'à la prochaine connexion ; un résultat que la base refusera toujours (`refusedForGood()` : résumé invalide, erreur Postgres des classes 22, 23 ou 42) est abandonné après une trace `auth.saveError`.
- Rien ne l'affiche encore au joueur : c'est voulu, ce lot ne change rien de visible.
