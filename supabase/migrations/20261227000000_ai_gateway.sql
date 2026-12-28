-- KZAVO — passerelle IA : autorisations, quotas, plafond global et journal sans contenu.
--
-- Principes
-- - Rien n'est accessible depuis le navigateur : RLS activée sans aucune politique, droits
--   retirés aux rôles anon et authenticated. Seule l'Edge Function (service_role) y accède.
-- - L'IA est DÉSACTIVÉE par défaut (ai_settings.enabled = false) et réservée aux comptes
--   inscrits dans ai_allowlist : aucun point d'accès payant n'est ouvert au public.
-- - Chaque demande réserve d'abord son coût estimé (pire cas). Si le budget du jour serait
--   dépassé, elle est refusée ; si le budget est atteint, l'IA se désactive d'elle-même
--   (enabled = false, disabled_reason = 'budget') jusqu'à réactivation par un humain.
-- - Le journal ne contient ni texte, ni prompt, ni réponse : tâche, statut, jetons, coût.

create table if not exists public.ai_settings (
  id boolean primary key default true check (id),
  enabled boolean not null default false,
  disabled_reason text,
  daily_budget_usd numeric(10, 4) not null default 1.00 check (daily_budget_usd >= 0),
  user_daily_requests integer not null default 20 check (user_daily_requests >= 0),
  user_per_minute integer not null default 5 check (user_per_minute >= 0),
  updated_at timestamptz not null default now()
);
insert into public.ai_settings (id) values (true) on conflict (id) do nothing;

create table if not exists public.ai_allowlist (
  user_id uuid primary key references auth.users (id) on delete cascade,
  daily_requests integer check (daily_requests is null or daily_requests >= 0),
  granted_by text not null,
  granted_at timestamptz not null default now()
);

create table if not exists public.ai_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  task text not null check (task ~ '^[a-z]+\.[a-z]+$'),
  status text not null default 'pending',
  estimated_cost_usd numeric(12, 6) not null check (estimated_cost_usd >= 0),
  cost_usd numeric(12, 6) not null default 0 check (cost_usd >= 0),
  input_tokens integer not null default 0,
  output_tokens integer not null default 0,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);
create index if not exists ai_requests_user_time on public.ai_requests (user_id, created_at desc);
create index if not exists ai_requests_time on public.ai_requests (created_at);

alter table public.ai_settings enable row level security;
alter table public.ai_allowlist enable row level security;
alter table public.ai_requests enable row level security;
revoke all on public.ai_settings, public.ai_allowlist, public.ai_requests from anon, authenticated;

-- Dépense du jour (UTC) : coût réel des demandes terminées + estimation des demandes en cours.
create or replace function public.ai_spent_today()
returns numeric
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(sum(case when status = 'pending' then estimated_cost_usd else cost_usd end), 0)
  from public.ai_requests
  where created_at >= (date_trunc('day', now() at time zone 'utc') at time zone 'utc');
$$;

-- Réserve une demande. Renvoie { ok, reason, request_id }.
-- reason : disabled | forbidden | rate | quota | budget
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
  -- Une réservation à la fois : le plafond global ne peut pas être dépassé par des demandes simultanées.
  perform pg_advisory_xact_lock(hashtext('kzavo_ai_budget'));
  select * into s from public.ai_settings where id;
  if not s.enabled then
    return jsonb_build_object('ok', false, 'reason', 'disabled');
  end if;
  select coalesce(a.daily_requests, s.user_daily_requests) into cap from public.ai_allowlist a where a.user_id = p_user;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'forbidden');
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

-- Enregistre l'usage réel ; coupe l'IA si le plafond du jour est atteint.
create or replace function public.ai_commit(p_request uuid, p_cost numeric, p_input integer, p_output integer, p_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.ai_requests
     set status = left(p_status, 32), cost_usd = greatest(p_cost, 0), input_tokens = greatest(p_input, 0), output_tokens = greatest(p_output, 0), completed_at = now()
   where id = p_request and status = 'pending';
  if public.ai_spent_today() >= (select daily_budget_usd from public.ai_settings where id) then
    update public.ai_settings set enabled = false, disabled_reason = 'budget', updated_at = now() where id and enabled;
  end if;
end;
$$;

-- Conservation limitée du journal (à lancer périodiquement, par exemple avec pg_cron).
create or replace function public.ai_purge(p_days integer default 90)
returns integer
language sql
security definer
set search_path = public
as $$
  with gone as (delete from public.ai_requests where created_at < now() - make_interval(days => greatest(p_days, 7)) returning 1)
  select count(*)::integer from gone;
$$;

revoke execute on function public.ai_spent_today(), public.ai_reserve(uuid, text, numeric), public.ai_commit(uuid, numeric, integer, integer, text), public.ai_purge(integer) from public, anon, authenticated;
grant execute on function public.ai_spent_today(), public.ai_reserve(uuid, text, numeric), public.ai_commit(uuid, numeric, integer, integer, text), public.ai_purge(integer) to service_role;
