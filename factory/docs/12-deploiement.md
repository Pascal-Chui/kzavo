# Configuration locale et déploiement

## Prérequis

- Node 20 ou plus récent. Aucune dépendance npm.
- Facultatif : [Ollama](https://ollama.com) pour un modèle local gratuit (`ollama pull llama3.2`).
- Production uniquement : un projet Supabase et la [CLI Supabase](https://supabase.com/docs/guides/cli).

## 1. Travailler en local, sans aucun coût

```sh
cd factory
npm test            # toute la suite, sans réseau
npm run check       # manifestes = code, copie Edge à jour, schémas à jour, catalogue du site à jour
npm run dev         # http://127.0.0.1:8787/ : site + atelier + passerelle /api/ai en mode « mock »
```

Ouvrir http://127.0.0.1:8787/factory/studio/ pour l'atelier, http://127.0.0.1:8787/ pour le site.

En mode `mock` (par défaut), la passerelle locale répond avec des sorties simulées valides et un coût **estimé** : tout le circuit (quotas, cache, validation, journal) est exercé sans appel réel.

## 2. Brancher OpenAI en local (facultatif, payant)

1. Copier `.env.example` en `.env.local` à la racine du dépôt. `.env.local` est ignoré par Git (vérifié par `tests/security.test.js`).
2. Y mettre `OPENAI_API_KEY=…` **en l'éditant soi-même**, ou définir la variable dans l'environnement du terminal. La clé n'est lue que par `factory/server/` ; elle n'est jamais envoyée au navigateur, jamais écrite dans un journal, et `npm run ai:check` n'affiche que sa présence et sa source.
3. Régler les plafonds dans `.env.local` : `KZAVO_AI_DAILY_BUDGET_USD` (0,50 $ par défaut), `KZAVO_AI_MAX_REQUESTS_PER_MINUTE`, `KZAVO_AI_MAX_OUTPUT_TOKENS`. Les modèles sont choisis par l'orchestrateur (voir [09-ia-hybride.md](09-ia-hybride.md)) : `KZAVO_AI_MAX_CLASS` (`complex` par défaut), épingles facultatives `OPENAI_MODEL_FAST|BALANCED|COMPLEX`. Vérifier les prix indicatifs (ou les fixer dans `OPENAI_PRICING`) sur la grille tarifaire d'OpenAI : les coûts suivis en dépendent.
4. Passer `KZAVO_AI_MODE=live`, puis :

```sh
npm run ai:check              # configuration, sans appel
npm run ai:check -- --live    # un seul petit appel réel pour vérifier la clé
npm run dev                   # l'atelier peut maintenant escalader vers OpenAI si la case est cochée
```

La passerelle locale n'écoute que sur 127.0.0.1, refuse les appels d'une autre origine et les requêtes qui ne sont pas en JSON (un autre site ouvert dans le navigateur ne peut pas déclencher d'appel payant).

## 3. Production : Supabase Edge Function

GitHub Pages ne sert que des fichiers statiques : la clé OpenAI vit dans les secrets Supabase, et le site appelle la fonction `ai-gateway` avec le jeton de session de l'utilisateur.

```
site (GitHub Pages) ──JWT──▶ ai-gateway (Edge Function) ──clé──▶ OpenAI
                               │ RPC service_role
                               ▼
                        Postgres : ai_settings (interrupteur, plafonds)
                                   ai_allowlist (comptes autorisés)
                                   ai_requests (journal sans contenu)
```

Contrôles, dans l'ordre : JWT valide (vérifié par la plateforme, `verify_jwt = true`) → origine autorisée (`KZAVO_ALLOWED_ORIGINS`) → taille du corps (16 Ko) → compte non anonyme → interrupteur `KZAVO_AI_GATEWAY_ENABLED` → compte sur liste blanche → schéma de la requête → tâche connue → entrée valide → injection signalée → réservation atomique en base (interrupteur `ai_settings.enabled`, demandes par minute et par jour, budget global) → appel → sortie validée → coût réel enregistré. Si le budget du jour est atteint, `ai_settings.enabled` repasse à `false` tout seul (`disabled_reason = 'budget'`).

**Rien de tout cela n'est déployé par cette branche.** Les étapes ci-dessous sont à lancer par le propriétaire du projet, quand il le décide.

### 3.1 Base de données

```sh
supabase link --project-ref <ref-du-projet>
supabase db push            # applique supabase/migrations/20261227000000_ai_gateway.sql
```

L'IA est créée **désactivée** (`ai_settings.enabled = false`), avec un budget quotidien de 1,00 $, 20 demandes par jour et 5 par minute par utilisateur. Aucune table n'est lisible depuis le navigateur (RLS sans politique, droits retirés à `anon` et `authenticated`).

### 3.2 Installer la clé dans les secrets Supabase

La clé se saisit sur ta machine, jamais dans un fichier versionné ni dans une conversation :

```sh
# Saisie interactive (la clé n'apparaît pas dans l'historique du shell) :
read -s OPENAI_API_KEY && supabase secrets set OPENAI_API_KEY="$OPENAI_API_KEY" && unset OPENAI_API_KEY

supabase secrets set KZAVO_AI_MODE=mock                      # commencer en mode simulé
supabase secrets set KZAVO_ALLOWED_ORIGINS=https://pascal-chui.github.io
supabase secrets set KZAVO_AI_MAX_CLASS=complex                # Astra exclu
# Facultatif : épingler un modèle par classe, corriger un prix ($ / million de jetons)
# supabase secrets set OPENAI_MODEL_FAST=gpt-6-luna
# supabase secrets set 'OPENAI_PRICING={"gpt-6-luna":[0.1,0.5]}'
supabase secrets list                                        # affiche les noms, pas les valeurs
```

Sous PowerShell : `$k = Read-Host -AsSecureString` puis passer la valeur convertie à `supabase secrets set`, ou utiliser le tableau de bord Supabase (Project Settings → Edge Functions → Secrets). `SUPABASE_URL` et `SUPABASE_SERVICE_ROLE_KEY` sont fournis automatiquement à la fonction.

### 3.3 Déployer la fonction

```sh
cd factory && npm run edge && cd ..     # copie à jour du code partagé (testé sous Node)
supabase functions deploy ai-gateway
```

Tant que `KZAVO_AI_GATEWAY_ENABLED` n'est pas `true`, la fonction répond « désactivée » à tout le monde : **aucun point d'accès facturable n'est ouvert**.

### 3.4 Ouvrir l'accès, progressivement

```sql
-- 1. Autoriser un compte : rôle créateur (quotas communs)…
update public.profiles set role = 'creator' where id = '<uuid>';
--    …ou liste blanche (quotas individuels) :
insert into public.ai_allowlist (user_id, granted_by) values ('<uuid>', 'pascal');
-- 2. Ajuster les plafonds si besoin :
update public.ai_settings set daily_budget_usd = 0.50, user_daily_requests = 10 where id;
-- 3. Ouvrir l'interrupteur en base :
update public.ai_settings set enabled = true, disabled_reason = null where id;
```

```sh
supabase secrets set KZAVO_AI_GATEWAY_ENABLED=true      # 4. interrupteur de la fonction
supabase secrets set KZAVO_AI_MODE=live                 # 5. vrais appels (après essais en mock)
```

`config.js` (racine du site) contient déjà `aiGatewayUrl` (fonction `ai-gateway` du projet KZAVO) : tant que la fonction n'est pas déployée et ouverte, la page « Créer un quiz » affiche un message et le reste du site fonctionne.

**Création de quiz pour tous** (migration `20261229000000_quiz_ouvert.sql`) : toute tâche listée dans `ai_settings.open_tasks` (par défaut `quiz.create`) est permise à tout compte Google connecté, avec `open_daily_requests` créations par jour et par personne (3 par défaut). Le plafond global `daily_budget_usd` reste la limite de dépense.

```sql
update public.ai_settings set open_daily_requests = 5 where id;   -- plus de quiz par personne
update public.ai_settings set open_tasks = '{}' where id;          -- réserver de nouveau aux créateurs
```

Ancienne consigne, toujours valable pour un autre projet : renseigner `aiGatewayUrl: "https://<ref>.supabase.co/functions/v1/ai-gateway"` dans `config.js`. L'atelier envoie le jeton de la session Google (`window.kzavoSession.accessToken`). La connexion Google se configure d'abord : voir [14-comptes.md](14-comptes.md).

### 3.5 Surveiller, couper, réactiver

```sql
select public.ai_spent_today();                                   -- dépense du jour (USD)
select task, status, count(*), sum(cost_usd) from public.ai_requests
 where created_at > now() - interval '1 day' group by 1, 2;       -- usage, sans aucun contenu
update public.ai_settings set enabled = false where id;          -- coupure immédiate
update public.ai_settings set enabled = true, disabled_reason = null where id;  -- réactivation après un arrêt « budget »
select public.ai_purge(90);                                       -- purge du journal de plus de 90 jours
```

En cas de doute : `supabase secrets set KZAVO_AI_GATEWAY_ENABLED=false` coupe tout sans toucher à la base. Pour changer de clé, la révoquer chez OpenAI puis refaire 3.2.

### 3.6 Salles entre téléphones

`config.js` contient `realtimeRooms: true` : les salles (quiz en direct, jeux de groupe) passent par Supabase Realtime, canal « broadcast » ; aucune table ni fonction à déployer. Offre gratuite : quotas de connexions simultanées et de messages par mois, à surveiller dans le tableau de bord (Realtime → Usage). Pour revenir aux salles d'un seul navigateur, mettre `realtimeRooms: false`.

## 4. Site public

Le site reste 100 % statique. Les fichiers ajoutés (`factory/studio/`, deux jeux, le lien vers l'atelier) se publient avec le reste via GitHub Pages ; sans passerelle configurée, l'atelier fonctionne entièrement dans le navigateur, gratuitement.
