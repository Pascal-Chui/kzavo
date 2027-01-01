// Progression des joueurs (core/progress.js) et adaptateur Supabase non branché (core/progress-supabase.js).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createProgress, memoryAdapter, localAdapter, cleanSummary, emptyStats, PROGRESS_FORMAT, PROGRESS_KEY, playedMs, refusedForGood } from "../core/progress.js";
import { supabaseProgress } from "../core/progress-supabase.js";
import { loadRegistry } from "../games/load-node.js";
import { summarizeResult } from "../factory/result.js";
import { autoplay } from "./helpers.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const clock = (iso = "2026-12-31T12:00:00.000Z") => () => new Date(iso);

test("progression : parties, victoires, défaites, nulles, meilleur score, temps, dernière difficulté et dernier niveau", () => {
  const p = createProgress({ adapter: memoryAdapter(), now: clock() });
  assert.deepEqual(p.get("gemmes"), emptyStats());
  p.record({ game: "gemmes", outcome: "win", score: 1200, difficulty: "normal", stage: 3, durationMs: 60000 });
  p.record({ game: "gemmes", outcome: "loss", score: 800, difficulty: "difficile", stage: 4, durationMs: 30500.4 });
  p.record({ game: "gemmes", outcome: "draw", score: null, difficulty: null, stage: null, durationMs: null });
  const s = p.get("gemmes");
  assert.equal(s.played, 3);
  assert.equal(s.wins, 1);
  assert.equal(s.losses, 1);
  assert.equal(s.draws, 1);
  assert.equal(s.bestScore, 1200, "le meilleur score reste le plus haut");
  assert.equal(s.lastDifficulty, "difficile", "une partie sans difficulté ne l'efface pas");
  assert.equal(s.lastStage, 4);
  assert.equal(s.timeMs, 90500);
  assert.equal(s.lastPlayed, "2026-12-31T12:00:00.000Z");
  p.record({ game: "gemmes", outcome: "end", score: -5 });
  assert.equal(p.get("gemmes").played, 4, "« end » (partie à plusieurs) compte une partie jouée");
  assert.equal(p.get("gemmes").bestScore, 1200);
});

test("progression : les jeux sont séparés, export au format kzavo-progress/1, copies indépendantes", () => {
  const p = createProgress({ adapter: memoryAdapter(), now: clock() });
  p.record({ game: "morpion", outcome: "win" });
  p.record({ game: "dames", outcome: "loss" });
  const all = p.all();
  assert.deepEqual(Object.keys(all).sort(), ["dames", "morpion"]);
  all.morpion.played = 99;
  assert.equal(p.get("morpion").played, 1, "all() renvoie une copie");
  const out = p.export();
  assert.equal(out.format, PROGRESS_FORMAT);
  assert.equal(out.exportedAt, "2026-12-31T12:00:00.000Z");
  assert.equal(out.games.dames.losses, 1);
  p.reset();
  assert.deepEqual(p.all(), {});
});

test("progression : un résumé invalide est refusé et les valeurs aberrantes sont écartées", () => {
  const p = createProgress({ adapter: memoryAdapter() });
  for (const bad of [null, {}, { game: "Gemmes", outcome: "win" }, { game: "gemmes", outcome: "bravo" }, { game: "../x", outcome: "win" }, "gemmes"]) {
    assert.equal(p.record(bad), null, JSON.stringify(bad));
  }
  assert.deepEqual(p.all(), {});
  const r = cleanSummary({ game: "gemmes", outcome: "win", score: 1e9, difficulty: "<script>", stage: 0, durationMs: 3 * 24 * 3600 * 1000 });
  assert.deepEqual(r, { game: "gemmes", outcome: "win", score: null, difficulty: null, stage: null, durationMs: null });
});

test("progression : stockage local (une seule clé), relu au démarrage, données corrompues ignorées", () => {
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  const a = createProgress({ adapter: localAdapter(storage) });
  a.record({ game: "taquin", outcome: "win", stage: 7, durationMs: 1000 });
  assert.deepEqual([...store.keys()], [PROGRESS_KEY]);
  const b = createProgress({ adapter: localAdapter(storage) });
  assert.equal(b.get("taquin").lastStage, 7, "un nouvel objet relit l'appareil");

  store.set(PROGRESS_KEY, "{pas du json");
  assert.deepEqual(createProgress({ adapter: localAdapter(storage) }).all(), {});
  store.set(PROGRESS_KEY, JSON.stringify({ games: { taquin: { played: -3, wins: "beaucoup", bestScore: 12, lastPlayed: "hier" }, "Mauvais Id": { played: 1 } } }));
  const c = createProgress({ adapter: localAdapter(storage) });
  assert.deepEqual(Object.keys(c.all()), ["taquin"]);
  assert.deepEqual(c.get("taquin"), { ...emptyStats(), bestScore: 12 });
});

test("progression : sans stockage (navigation privée, quota plein) rien ne casse", () => {
  const broken = { getItem: () => { throw new Error("SecurityError"); }, setItem: () => { throw new Error("QuotaExceeded"); } };
  const p = createProgress({ adapter: localAdapter(broken) });
  assert.equal(p.record({ game: "nim", outcome: "win" }).played, 1);
  assert.equal(p.get("nim").played, 1, "gardé en mémoire pour la page ouverte");
  assert.equal(createProgress({ adapter: localAdapter(null) }).record({ game: "nim", outcome: "loss" }).losses, 1);
});

test("progression : un navigateur qui bloque les données du site ne fait pas planter la page", () => {
  const had = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", { configurable: true, get() { throw new Error("SecurityError"); } });
  try {
    const p = createProgress();
    assert.equal(p.record({ game: "nim", outcome: "win" }).wins, 1);
    assert.equal(p.get("nim").played, 1);
  } finally {
    if (had) Object.defineProperty(globalThis, "localStorage", had); else delete globalThis.localStorage;
  }
});

test("progression : la page enregistre le niveau joué et une durée bornée à 24 h", () => {
  const play = readFileSync(join(root, "play/play.js"), "utf8");
  const keep = play.slice(play.indexOf("function keepResult()"), play.indexOf("function recordPending()"));
  assert.match(keep, /summary\.stage = game\.def\?\.stage/, "niveau de la partie, pas celui du réglage");
  assert.match(keep, /playedMs\(\{ now: gameNow\(\), startedAt, hiddenTotal, hiddenAt \}\)/, "durée sans l'onglet caché, bornée par playedMs");
});

test("progression : une vraie partie terminée, résumée par summarizeResult, s'enregistre", () => {
  const registry = loadRegistry();
  const game = autoplay(registry.create("morpion", { players: 2, seed: 7 }), { settings: { strategy: "random" } });
  assert.equal(game.status, "ended");
  const summary = { ...summarizeResult(game, "p1"), stage: null, durationMs: 12000 };
  const p = createProgress({ adapter: memoryAdapter() });
  const stats = p.record(summary);
  assert.equal(stats.played, 1);
  assert.equal(stats.wins + stats.losses + stats.draws, 1);
  assert.equal(stats.timeMs, 12000);
});

test("progression : la page de jeu enregistre à la fin de chaque partie, à un seul endroit", () => {
  const play = readFileSync(join(root, "play/play.js"), "utf8");
  assert.match(play, /import \{ createProgress[^}]*\} from "\.\.\/core\/progress\.js"/);
  assert.equal((play.match(/progress\.record\(/g) || []).length, 1, "un seul appel, dans keepResult()");
  const keep = play.slice(play.indexOf("function keepResult()"), play.indexOf("function recordPending()"));
  assert.ok(keep.indexOf("progress.record(") < keep.indexOf("if (!auth?.configured) return;"), "enregistré même sans compte");
  assert.doesNotMatch(play, /progress-supabase/, "l'adaptateur Supabase n'est pas encore branché");
});

test("progression Supabase (non branchée) : lecture de player_progress et écriture dans game_results", async () => {
  const calls = [];
  const client = {
    from: (table) => ({
      select: async (cols) => { calls.push(["select", table, cols]); return { data: [{ game_id: "gemmes", played: 3, wins: 2, losses: 1, draws: 0, best_score: 900, time_ms: "65000", last_difficulty: "normal", last_stage: 5, last_played: "2026-12-30T10:00:00Z" }], error: null }; },
      insert: async (row) => { calls.push(["insert", table, row]); return { error: null }; },
    }),
  };
  const remote = supabaseProgress({ client });
  const games = await remote.pull();
  assert.deepEqual(games.gemmes, { played: 3, wins: 2, losses: 1, draws: 0, bestScore: 900, lastDifficulty: "normal", lastStage: 5, timeMs: 65000, lastPlayed: "2026-12-30T10:00:00Z" });
  assert.equal(calls[0][1], "player_progress");
  assert.equal(await remote.push({ game: "gemmes", outcome: "win", score: 900, difficulty: "normal", stage: 5, durationMs: 1000, players: 1 }), true);
  assert.deepEqual(calls[1], ["insert", "game_results", { game_id: "gemmes", outcome: "win", score: 900, difficulty: "normal", stage: 5, duration_ms: 1000, players: 1 }]);
  assert.equal(await remote.push({ game: "x", outcome: "?" }), false, "résumé invalide : rien n'est envoyé");
  assert.equal(calls.length, 2);
  const failing = supabaseProgress({ client: { from: () => ({ select: async () => ({ data: null, error: { message: "permission denied" } }) }) } });
  await assert.rejects(failing.pull(), (e) => e.code === "progress.pull");
  assert.throws(() => supabaseProgress({}), /client Supabase manquant/);
});

test("progression Supabase : la migration est écrite, sans rien supprimer, et réservée aux comptes connectés", () => {
  const sql = readFileSync(join(root, "../supabase/migrations/20270101000000_progression.sql"), "utf8");
  assert.match(sql, /add column if not exists stage integer/);
  assert.match(sql, /create or replace view public\.player_progress with \(security_invoker = true\)/);
  assert.match(sql, /revoke all on public\.player_progress from anon/);
  assert.doesNotMatch(sql, /\bdrop\s+(table|column)\b|\bdelete\s+from\b|\btruncate\b/i);
  const cols = ["played", "wins", "losses", "draws", "best_score", "time_ms", "last_difficulty", "last_stage", "last_played"];
  for (const c of cols) assert.match(sql, new RegExp(`as ${c}\\b`), c);
});

test("progression : deux onglets ouverts ne s'effacent pas l'un l'autre", () => {
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  const a = createProgress({ adapter: localAdapter(storage) });
  const b = createProgress({ adapter: localAdapter(storage) });
  a.get("morpion"); // onglet A a déjà lu les données
  b.record({ game: "gemmes", outcome: "win", score: 120 });
  a.record({ game: "morpion", outcome: "loss" });
  const saved = JSON.parse(store.get(PROGRESS_KEY)).games;
  assert.equal(saved.gemmes.wins, 1, "la partie de l'onglet B est gardée");
  assert.equal(saved.morpion.losses, 1);
});

test("progression : temps de jeu sans l'onglet caché, rien au-delà de 24 h", () => {
  assert.equal(playedMs({ now: 10000, startedAt: 1000 }), 9000);
  assert.equal(playedMs({ now: 10000, startedAt: 1000, hiddenTotal: 4000 }), 5000);
  assert.equal(playedMs({ now: 10000, startedAt: 1000, hiddenTotal: 1000, hiddenAt: 8000 }), 6000, "encore caché à la fin");
  assert.equal(playedMs({ now: 1000 + 25 * 3600e3, startedAt: 1000 }), null);
  assert.equal(playedMs({ now: 1000 + 25 * 3600e3, startedAt: 1000, hiddenTotal: 20 * 3600e3 }), 5 * 3600e3, "une nuit onglet caché ne compte pas");
  assert.equal(playedMs({ now: 10, startedAt: 0 }), null, "partie non commencée");
});

test("compte : seuls les refus passagers sont remis de côté", () => {
  assert.ok(refusedForGood({ code: "invalid" }));
  assert.ok(refusedForGood({ code: "23514" }), "contrainte de la table");
  assert.ok(refusedForGood({ code: "42501" }), "droits");
  assert.ok(!refusedForGood(new TypeError("Failed to fetch")), "réseau");
  assert.ok(!refusedForGood({ code: "PGRST301" }), "jeton expiré : réessayer");
  assert.ok(!refusedForGood({ code: "57014" }), "délai dépassé");
  assert.ok(!refusedForGood(null));
});
