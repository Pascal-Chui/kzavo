-- KZAVO — création de quiz ouverte à tout compte connecté.
--
-- Jusqu'ici, seule la liste blanche (ai_allowlist) et les rôles creator/admin pouvaient appeler
-- l'IA. Les tâches listées dans ai_settings.open_tasks sont désormais permises à tout compte Google
-- connecté, avec un quota propre (open_daily_requests par jour et par personne). Le plafond
-- global (daily_budget_usd) et la limite par minute s'appliquent toujours, et rien ne part tant
-- que ai_settings.enabled reste à false.

alter table public.ai_settings
  add column if not exists open_tasks text[] not null default '{quiz.create}',
  add column if not exists open_daily_requests integer not null default 3 check (open_daily_requests >= 0);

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
    elsif p_task = any (s.open_tasks) then
      cap := s.open_daily_requests;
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
