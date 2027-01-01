// Progression des joueurs, par jeu : parties jouées, gagnées, perdues, nulles, meilleur score, dernière
// difficulté, dernier niveau, temps joué. Pur, sans DOM : le stockage passe par un adaptateur.
//
//   const progress = createProgress();              // adaptateur local (localStorage) par défaut
//   progress.record({ game: "gemmes", outcome: "win", score: 1200, difficulty: "normal", stage: 3, durationMs: 95000 });
//   progress.get("gemmes");                         // { played: 1, wins: 1, bestScore: 1200, … }
//   progress.export();                              // { format: "kzavo-progress/1", games: {…} }
//
// Un adaptateur est un objet { load() → données | null, save(données) }. Fournis : localAdapter
// (localStorage de l'appareil) et memoryAdapter (tests). L'adaptateur Supabase, prêt mais pas branché,
// est dans progress-supabase.js (factory/docs/22-progression.md).
//
// Vie privée : rien d'autre que des compteurs par jeu ; aucun texte tapé, aucun compte.

export const PROGRESS_FORMAT = "kzavo-progress/1";
export const PROGRESS_KEY = "kzavo:progress";
const OUTCOMES = new Set(["win", "loss", "draw", "end"]);
const GAME_ID = /^[a-z][a-z0-9-]{1,40}$/;
const MAX_MS = 24 * 3600 * 1000; // une partie de plus d'un jour est une erreur de mesure

export const emptyStats = () => ({ played: 0, wins: 0, losses: 0, draws: 0, bestScore: null, lastDifficulty: null, lastStage: null, timeMs: 0, lastPlayed: null });

const int = (v, min, max) => (Number.isInteger(v) && v >= min && v <= max ? v : null);

// Résumé de fin de partie assaini : null s'il est inutilisable.
export function cleanSummary(summary) {
  if (!summary || typeof summary !== "object") return null;
  if (!GAME_ID.test(summary.game ?? "") || !OUTCOMES.has(summary.outcome)) return null;
  return {
    game: summary.game,
    outcome: summary.outcome,
    score: int(summary.score, -100000, 100000),
    difficulty: typeof summary.difficulty === "string" && /^[\w-]{1,20}$/.test(summary.difficulty) ? summary.difficulty : null,
    stage: int(summary.stage, 1, 1000),
    durationMs: int(Math.round(summary.durationMs ?? NaN), 0, MAX_MS),
  };
}

// Données relues (stockage, import) : on ne garde que des statistiques valides.
function cleanStats(raw) {
  const s = emptyStats();
  if (!raw || typeof raw !== "object") return s;
  for (const k of ["played", "wins", "losses", "draws"]) s[k] = int(raw[k], 0, 1e9) ?? 0;
  s.bestScore = int(raw.bestScore, -100000, 100000);
  s.lastDifficulty = typeof raw.lastDifficulty === "string" && /^[\w-]{1,20}$/.test(raw.lastDifficulty) ? raw.lastDifficulty : null;
  s.lastStage = int(raw.lastStage, 1, 1000);
  s.timeMs = int(raw.timeMs, 0, Number.MAX_SAFE_INTEGER) ?? 0;
  s.lastPlayed = typeof raw.lastPlayed === "string" && !Number.isNaN(Date.parse(raw.lastPlayed)) ? raw.lastPlayed : null;
  return s;
}
export function cleanData(raw) {
  const games = {};
  const source = raw && typeof raw === "object" && raw.games && typeof raw.games === "object" ? raw.games : {};
  for (const [id, stats] of Object.entries(source)) if (GAME_ID.test(id)) games[id] = cleanStats(stats);
  return { format: PROGRESS_FORMAT, games };
}

// Ajoute une partie à des statistiques (fonction pure).
export function addResult(stats, result, at) {
  const s = { ...stats };
  s.played += 1;
  if (result.outcome === "win") s.wins += 1;
  else if (result.outcome === "loss") s.losses += 1;
  else if (result.outcome === "draw") s.draws += 1;
  if (result.score !== null && (s.bestScore === null || result.score > s.bestScore)) s.bestScore = result.score;
  if (result.difficulty) s.lastDifficulty = result.difficulty;
  if (result.stage) s.lastStage = result.stage;
  if (result.durationMs !== null) s.timeMs += result.durationMs;
  s.lastPlayed = at;
  return s;
}

// Temps de jeu d'une partie : de son début à maintenant, moins le temps passé onglet caché
// (une partie laissée ouverte toute la nuit ne compte pas la nuit). null au-delà de 24 h.
export function playedMs({ now, startedAt, hiddenTotal = 0, hiddenAt = null }) {
  if (!startedAt) return null;
  const hidden = hiddenTotal + (hiddenAt === null ? 0 : Math.max(0, now - hiddenAt));
  const ms = Math.max(0, Math.round(now - startedAt - hidden));
  return ms <= MAX_MS ? ms : null;
}

// Enregistrement dans le compte refusé pour de bon : résumé invalide (auth.js) ou erreur SQL de
// données, de contrainte ou de droits (classes 22, 23 et 42 de Postgres). Le reste (réseau,
// serveur, délai) peut réussir plus tard.
export const refusedForGood = (error) => error?.code === "invalid" || /^(22|23|42)[0-9A-Z]{3}$/.test(String(error?.code ?? ""));

export function createProgress({ adapter = localAdapter(), now = () => new Date() } = {}) {
  let data = null;
  const load = () => (data ??= cleanData(safe(() => adapter.load())));
  return {
    // Statistiques d'un jeu (vides s'il n'a jamais été joué sur cet appareil).
    get: (game) => ({ ...(load().games[game] ?? emptyStats()) }),
    // Tous les jeux joués.
    all: () => structuredClone(load().games),
    // Enregistre une partie terminée. Renvoie les statistiques du jeu, ou null si le résumé est invalide.
    record(summary) {
      const result = cleanSummary(summary);
      if (!result) return null;
      // Relu à chaque partie : un autre onglet a pu enregistrer entre-temps (sinon on l'effacerait).
      const fresh = safe(() => adapter.load());
      if (fresh) data = cleanData(fresh);
      const games = load().games;
      games[result.game] = addResult(games[result.game] ?? emptyStats(), result, now().toISOString());
      safe(() => adapter.save(data));
      return { ...games[result.game] };
    },
    // Copie complète, au format kzavo-progress/1 (sauvegarde, transfert vers un compte).
    export: () => ({ format: PROGRESS_FORMAT, exportedAt: now().toISOString(), games: structuredClone(load().games) }),
    // Oublie tout (stockage compris).
    reset() { data = cleanData(null); safe(() => adapter.save(data)); },
  };
}

function safe(fn) {
  try { return fn(); } catch { return null; } // stockage plein, interdit ou illisible : on continue sans
}

// Adaptateur de l'appareil : une seule entrée localStorage (« kzavo:progress »).
// Le stockage est lu seulement à l'usage : un navigateur qui bloque les données du site lève
// une erreur dès qu'on touche à `localStorage`, et la page de jeu ne doit pas s'arrêter pour ça.
export function localAdapter(storage, key = PROGRESS_KEY) {
  const store = () => { try { return storage ?? globalThis.localStorage ?? null; } catch { return null; } };
  return {
    load: () => { const s = store(); return s ? JSON.parse(s.getItem(key) ?? "null") : null; },
    save: (value) => store()?.setItem(key, JSON.stringify(value)),
  };
}

// Adaptateur en mémoire (tests, navigation privée sans stockage).
export function memoryAdapter(initial = null) {
  let value = initial === null ? null : structuredClone(initial);
  return { load: () => (value === null ? null : structuredClone(value)), save: (v) => { value = structuredClone(v); } };
}
