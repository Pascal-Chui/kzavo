// Progression côté compte (Supabase) : PRÊT, MAIS PAS BRANCHÉ. Aucune page ne l'importe encore.
// Le brancher demande d'abord la migration supabase/migrations/20270101000000_progression.sql
// (colonne stage et vue player_progress), puis les étapes de factory/docs/22-progression.md.
//
//   const remote = supabaseProgress({ client });   // client supabase-js déjà connecté (auth.js)
//   await remote.pull();                           // { gemmes: { played, wins, …, timeMs } }
//   await remote.push(summary);                    // une ligne dans game_results
//
// Attention : auth.recordResult() écrit déjà une ligne dans game_results à la fin d'une partie d'un
// joueur connecté. Le jour du branchement, utiliser push() à sa place, jamais les deux (sinon chaque
// partie compte double).
import { cleanSummary, emptyStats } from "./progress.js";

export function supabaseProgress({ client }) {
  if (!client?.from) throw new Error("supabaseProgress : client Supabase manquant");
  return {
    // Statistiques du compte connecté, par jeu, au même format que createProgress().all().
    async pull() {
      const { data, error } = await client.from("player_progress").select("game_id, played, wins, losses, draws, best_score, time_ms, last_difficulty, last_stage, last_played");
      if (error) throw Object.assign(new Error(error.message ?? "pull"), { code: "progress.pull" });
      const games = {};
      for (const row of data ?? []) {
        games[row.game_id] = {
          ...emptyStats(),
          played: row.played ?? 0, wins: row.wins ?? 0, losses: row.losses ?? 0, draws: row.draws ?? 0,
          bestScore: row.best_score ?? null, timeMs: Number(row.time_ms ?? 0),
          lastDifficulty: row.last_difficulty ?? null, lastStage: row.last_stage ?? null, lastPlayed: row.last_played ?? null,
        };
      }
      return games;
    },
    // Enregistre une partie terminée dans le compte (les droits RLS limitent à ses propres lignes).
    async push(summary) {
      const r = cleanSummary(summary);
      if (!r) return false;
      const row = { game_id: r.game, outcome: r.outcome, score: r.score, difficulty: r.difficulty, stage: r.stage, duration_ms: r.durationMs, players: Number.isInteger(summary.players) && summary.players >= 1 && summary.players <= 32 ? summary.players : null }; // table : 1 à 32
      const { error } = await client.from("game_results").insert(row);
      if (error) throw Object.assign(new Error(error.message ?? "push"), { code: "progress.push" });
      return true;
    },
  };
}
