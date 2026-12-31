-- KZAVO : progression par jeu côté compte (factory/core/progress-supabase.js, factory/docs/22-progression.md).
-- ÉCRITE, PAS APPLIQUÉE. À appliquer le jour du branchement : npx supabase db push --remote
-- Sans danger pour l'existant : une colonne facultative et une vue en lecture, rien n'est supprimé.

-- Dernier niveau joué (jeux à niveaux : Gemmes, Pousse-caisses, Taquin…).
alter table public.game_results add column if not exists stage integer check (stage between 1 and 1000);

-- Progression de chaque joueur, par jeu. Vue évaluée avec les droits de l'appelant (security_invoker) :
-- la règle RLS « résultats : lecture des siens » limite chacun à ses propres lignes.
create or replace view public.player_progress with (security_invoker = true) as
  select user_id, game_id,
         count(*)::integer as played,
         count(*) filter (where outcome = 'win')::integer as wins,
         count(*) filter (where outcome = 'loss')::integer as losses,
         count(*) filter (where outcome = 'draw')::integer as draws,
         max(score) as best_score,
         coalesce(sum(duration_ms), 0)::bigint as time_ms,
         (array_agg(difficulty order by played_at desc) filter (where difficulty is not null))[1] as last_difficulty,
         (array_agg(stage order by played_at desc) filter (where stage is not null))[1] as last_stage,
         max(played_at) as last_played
    from public.game_results
   group by user_id, game_id;

revoke all on public.player_progress from anon;
grant select on public.player_progress to authenticated;
