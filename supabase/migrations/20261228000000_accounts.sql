-- KZAVO — comptes joueurs (connexion Google via Supabase Auth) : profil, points, jeux créés.
--
-- Principes
-- - Un profil est créé automatiquement à la première connexion (nom et avatar Google).
-- - Chaque utilisateur ne lit et n'écrit que ses propres lignes (RLS). Le rôle (joueur,
--   créateur, admin) n'est modifiable que par le service : un utilisateur ne peut pas se
--   promouvoir lui-même.
-- - Les résultats de parties sont envoyés par le navigateur : ils servent à garder sa
--   progression, pas encore à un classement public (voir factory/docs/14-comptes.md pour la
--   vérification côté serveur prévue avant tout classement).
-- - Aucune donnée Google autre que le nom et l'avatar n'est recopiée ; l'adresse e-mail reste
--   dans auth.users.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 60),
  avatar_url text check (avatar_url is null or avatar_url ~ '^https://'),
  locale text check (locale is null or locale in ('fr', 'en', 'es', 'pt', 'it')),
  role text not null default 'player' check (role in ('player', 'creator', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.game_results (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  game_id text not null check (game_id ~ '^[a-z][a-z0-9-]{1,40}$'),
  outcome text not null check (outcome in ('win', 'loss', 'draw', 'end')),
  score integer check (score between -100000 and 100000),
  difficulty text check (char_length(difficulty) <= 20),
  players integer check (players between 1 and 32),
  duration_ms integer check (duration_ms between 0 and 86400000),
  played_at timestamptz not null default now()
);
create index if not exists game_results_user_game on public.game_results (user_id, game_id, played_at desc);

create table if not exists public.user_games (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users (id) on delete cascade,
  draft_key text not null check (draft_key ~ '^[a-z][a-z0-9-]{1,59}$'),
  draft jsonb not null check (draft ->> 'format' = 'kzavo-draft/1' and octet_length(draft::text) <= 200000),
  status text not null default 'private' check (status in ('private', 'submitted', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner, draft_key)
);

-- Profil créé à l'inscription.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'), 60),
    case when (new.raw_user_meta_data ->> 'avatar_url') ~ '^https://' then new.raw_user_meta_data ->> 'avatar_url' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at := now(); return new; end;
$$;
drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();
drop trigger if exists user_games_touch on public.user_games;
create trigger user_games_touch before update on public.user_games for each row execute function public.touch_updated_at();

-- Limite anti-abus : 120 résultats par heure et par utilisateur.
create or replace function public.limit_game_results()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.game_results where user_id = new.user_id and played_at > now() - interval '1 hour') >= 120 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
drop trigger if exists game_results_limit on public.game_results;
create trigger game_results_limit before insert on public.game_results for each row execute function public.limit_game_results();

-- Sécurité au niveau des lignes : chacun chez soi.
alter table public.profiles enable row level security;
alter table public.game_results enable row level security;
alter table public.user_games enable row level security;

revoke all on public.profiles, public.game_results, public.user_games from anon;
revoke all on public.profiles, public.game_results, public.user_games from authenticated;
grant select on public.profiles to authenticated;
grant update (display_name, locale) on public.profiles to authenticated;
grant select, insert on public.game_results to authenticated;
grant select, insert, delete on public.user_games to authenticated;
grant update (draft_key, draft) on public.user_games to authenticated;

drop policy if exists "profil : lecture du sien" on public.profiles;
create policy "profil : lecture du sien" on public.profiles for select to authenticated using (id = (select auth.uid()));
drop policy if exists "profil : modification du sien" on public.profiles;
create policy "profil : modification du sien" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists "résultats : lecture des siens" on public.game_results;
create policy "résultats : lecture des siens" on public.game_results for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "résultats : ajout des siens" on public.game_results;
create policy "résultats : ajout des siens" on public.game_results for insert to authenticated with check (user_id = (select auth.uid()));

drop policy if exists "jeux créés : lecture des siens" on public.user_games;
create policy "jeux créés : lecture des siens" on public.user_games for select to authenticated using (owner = (select auth.uid()));
drop policy if exists "jeux créés : ajout des siens" on public.user_games;
create policy "jeux créés : ajout des siens" on public.user_games for insert to authenticated with check (owner = (select auth.uid()) and status = 'private');
drop policy if exists "jeux créés : modification des siens" on public.user_games;
create policy "jeux créés : modification des siens" on public.user_games for update to authenticated using (owner = (select auth.uid())) with check (owner = (select auth.uid()));
drop policy if exists "jeux créés : suppression des siens" on public.user_games;
create policy "jeux créés : suppression des siens" on public.user_games for delete to authenticated using (owner = (select auth.uid()));

-- Progression par jeu (vue évaluée avec les droits de l'appelant : seulement ses lignes).
create or replace view public.player_stats with (security_invoker = true) as
  select user_id, game_id,
         count(*)::integer as played,
         count(*) filter (where outcome = 'win')::integer as wins,
         max(score) as best_score,
         coalesce(sum(score), 0)::bigint as total_score,
         max(played_at) as last_played
    from public.game_results
   group by user_id, game_id;
revoke all on public.player_stats from anon;
grant select on public.player_stats to authenticated;

revoke execute on function public.handle_new_user(), public.limit_game_results() from public, anon, authenticated;

-- IA distante : les créateurs de jeux (rôle « creator » ou « admin », attribué par le service)
-- y ont accès sans inscription séparée dans ai_allowlist ; mêmes quotas et même plafond.
create or replace function public.ai_reserve(p_user uuid, p_task text, p_estimated numeric)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  s public.ai_settings;
  cap integer;
  spent numeric;
  rid uuid;
begin
  perform pg_advisory_xact_lock(hashtext('kzavo_ai_budget'));
  select * into s from public.ai_settings where id;
  if not s.enabled then
    return jsonb_build_object('ok', false, 'reason', 'disabled');
  end if;
  select coalesce(a.daily_requests, s.user_daily_requests) into cap from public.ai_allowlist a where a.user_id = p_user;
  if not found then
    if exists (select 1 from public.profiles p where p.id = p_user and p.role in ('creator', 'admin')) then
      cap := s.user_daily_requests;
    else
      return jsonb_build_object('ok', false, 'reason', 'forbidden');
    end if;
  end if;
  if (select count(*) from public.ai_requests where user_id = p_user and created_at > now() - interval '1 minute') >= s.user_per_minute then
    return jsonb_build_object('ok', false, 'reason', 'rate');
  end if;
  if (select count(*) from public.ai_requests where user_id = p_user and created_at >= (date_trunc('day', now() at time zone 'utc') at time zone 'utc')) >= cap then
    return jsonb_build_object('ok', false, 'reason', 'quota');
  end if;
  spent := public.ai_spent_today();
  if spent + p_estimated > s.daily_budget_usd then
    if spent >= s.daily_budget_usd then
      update public.ai_settings set enabled = false, disabled_reason = 'budget', updated_at = now() where id;
    end if;
    return jsonb_build_object('ok', false, 'reason', 'budget');
  end if;
  insert into public.ai_requests (user_id, task, estimated_cost_usd) values (p_user, p_task, p_estimated) returning id into rid;
  return jsonb_build_object('ok', true, 'request_id', rid);
end;
$$;
revoke execute on function public.ai_reserve(uuid, text, numeric) from public, anon, authenticated;
grant execute on function public.ai_reserve(uuid, text, numeric) to service_role;
