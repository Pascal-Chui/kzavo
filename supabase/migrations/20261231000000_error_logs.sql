-- KZAVO : journal des erreurs du site et des jeux (factory/ui/errors.js, factory/docs/20-erreurs.md).
-- Le navigateur écrit seulement : aucune lecture publique. Le propriétaire lit le journal dans
-- l'éditeur SQL de Supabase (vue error_summary). Aucune donnée personnelle : ni compte, ni adresse.
create table if not exists public.error_logs (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  code text not null check (code ~ '^[a-z0-9][a-z0-9._-]{2,79}$'),
  page text not null check (char_length(page) between 1 and 80),
  game text check (char_length(game) <= 60),
  lang text check (char_length(lang) <= 5),
  detail text check (char_length(detail) <= 300),
  version text check (char_length(version) <= 40),
  device text check (device in ('phone', 'desktop'))
);

alter table public.error_logs enable row level security;
revoke all on public.error_logs from anon, authenticated;
grant insert (code, page, game, lang, detail, version, device) on public.error_logs to anon, authenticated;
drop policy if exists error_logs_insert on public.error_logs;
create policy error_logs_insert on public.error_logs for insert to anon, authenticated with check (true);

create index if not exists error_logs_recent on public.error_logs (created_at desc);
create index if not exists error_logs_code on public.error_logs (code, created_at desc);

-- Synthèse des 30 derniers jours : quelles erreurs, dans quel jeu, combien, la dernière fois.
create or replace view public.error_summary with (security_invoker = true) as
  select code, coalesce(game, '-') as game, page, count(*) as total, max(created_at) as last_seen, (array_agg(detail order by created_at desc))[1] as last_detail
  from public.error_logs
  where created_at > now() - interval '30 days'
  group by code, coalesce(game, '-'), page
  order by total desc;
revoke all on public.error_summary from anon, authenticated;

-- Ménage : erreurs de plus de 90 jours (à lancer à la main : select public.error_logs_purge();).
create or replace function public.error_logs_purge() returns integer
language sql security definer set search_path = public as $$
  with gone as (delete from public.error_logs where created_at < now() - interval '90 days' returning 1)
  select count(*)::integer from gone;
$$;
revoke all on function public.error_logs_purge() from public, anon, authenticated;
