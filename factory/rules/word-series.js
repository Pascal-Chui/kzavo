// Règle « séries de mots en équipe » (Mot de passe) : chaque équipe joue à son tour
// une série de mots tirés des thèmes choisis. Un joueur fait deviner chaque mot à son
// équipe, sans le dire, sans mot de la même famille, sans traduction et sans l'épeler.
//
// Déroulé, comme un diaporama (pensé pour un grand écran ou un vidéoprojecteur) :
//   « Équipe X, prête ? » → un écran par mot → fin de série → (après chaque tour complet)
//   scores → équipe suivante … → classement final.
// Le mot n'est jamais dans la vue avant « Prêts ! », ni pendant une pause.
//
// Un seul chrono pour TOUTE la série : l'équipe a le temps choisi (options.seconds)
// pour trouver tous ses mots. « Passer » met le mot de côté ; quand tous les autres mots
// ont été joués, les mots passés reviennent, tant qu'il reste du temps. La série se
// termine quand tous les mots sont trouvés ou quand le temps est écoulé.
// Les mots passés restent visibles à côté du mot : en toucher un (« recall ») le remet à
// l'écran tout de suite ; le mot qu'il remplace revient juste après.
//
// Pause : avec le composant `pause`, le chrono s'arrête (politique « pause.allowed » :
// seulement pendant un mot) et l'échéance est repoussée de la durée de la pause.
//
// Pas d'IA : on joue à plusieurs équipes autour d'un même appareil (chaque « joueur » du
// moteur est une équipe ; son nom est le nom de l'équipe).
//
// Options
// - bank    : { themes: { id: { easy: [], medium: [], hard: [] } } } ;
// - themes  : thèmes retenus (vide = tous) ;
// - mix     : difficultés des mots d'une série, dans l'ordre ;
// - rare    : true = les mots difficiles sont tirés dans la seconde moitié des listes
//             (les mots les plus rares ou abstraits, rangés en fin de liste) ;
// - seconds : temps TOTAL de la série, en secondes ; series : séries PAR ÉQUIPE ;
// - points  : points par difficulté de mot (1 partout : un mot trouvé vaut 1 point) ;
// - roster  : joueurs de chaque équipe, [[noms…], …] (noms vides = noms par défaut) ;
//             celui qui fait deviner change à chaque série de l'équipe ;
// - perTeam : joueurs par équipe quand roster ne le dit pas ;
// - score, turns, pause : ids des composants.
import { isPaused } from "../components/pause.js";

const LEVELS = ["easy", "medium", "hard"];

// Jusqu'à 8 équipes, chacune à la couleur de son joueur (--pc de play.css, data-owner).
export const MAX_TEAMS = 8;

// Noms des joueurs par défaut : équipe 1 en chiffres (Joueur 1, 2, 3…), équipe 2 en
// lettres (A, B, C…), équipe 3 en chiffres romains (I, II, III…), équipe 4 en lettres
// grecques (α, β, γ…) ; les équipes 5 à 8 reprennent ces quatre styles.
const GREEK = "αβγδεζηθικλμνξοπρστυφχψω";
const ROMAN = [["M", 1000], ["CM", 900], ["D", 500], ["CD", 400], ["C", 100], ["XC", 90], ["L", 50], ["XL", 40], ["X", 10], ["IX", 9], ["V", 5], ["IV", 4], ["I", 1]];
export function roman(n) {
  let out = "";
  for (const [s, v] of ROMAN) while (n >= v) { out += s; n -= v; }
  return out;
}
const letters = (j) => (j < 26 ? String.fromCharCode(65 + j) : letters(Math.floor(j / 26) - 1) + String.fromCharCode(65 + (j % 26)));
export function playerMark(team, j) {
  const style = team % 4;
  if (style === 0) return String(j + 1);
  if (style === 1) return letters(j);
  if (style === 2) return roman(j + 1);
  return j < GREEK.length ? GREEK[j] : `${GREEK[j % GREEK.length]}${Math.floor(j / GREEK.length) + 1}`;
}

function pool(ctx, level, rare = false) {
  const { bank, themes } = ctx.options;
  const ids = themes?.length ? themes.filter((t) => bank.themes[t]) : Object.keys(bank.themes);
  return ids.flatMap((t) => {
    const list = bank.themes[t][level] ?? [];
    const part = rare ? list.slice(Math.floor(list.length / 2)) : list;
    // Une entrée peut être un objet { word, img } (cartes illustrées, Mime) : on la déplie ;
    // une chaîne garde le comportement historique.
    return part.map((entry) => (entry && typeof entry === "object" ? { word: entry.word, img: entry.img, theme: t, level } : { word: entry, theme: t, level }));
  });
}

function draw(ctx, level) {
  const s = ctx.slice;
  const rare = ctx.options.rare && level === "hard";
  const tries = [[level, rare], ...(rare ? [[level, false]] : []), ...LEVELS.filter((l) => l !== level).map((l) => [l, false])];
  // Mots des parties précédentes sur cet appareil (option avoid) : évités tant qu'il en reste d'autres.
  const avoid = new Set(ctx.options.avoid ?? []);
  for (const [l, r, a] of [...tries.map(([l, r]) => [l, r, true]), ...tries.map(([l, r]) => [l, r, false])]) {
    const free = pool(ctx, l, r).filter((w) => !s.used.includes(w.word) && !(a && avoid.has(w.word)));
    if (free.length) {
      const pick = ctx.rng.pick(free);
      s.used.push(pick.word);
      return { ...pick, level };
    }
  }
  // Tous les mots ont servi : on recommence la banque.
  s.used = [];
  const pick = ctx.rng.pick(pool(ctx, level).length ? pool(ctx, level) : LEVELS.flatMap((l) => pool(ctx, l)));
  s.used.push(pick.word);
  return { ...pick, level };
}

function currentWord(ctx) {
  const s = ctx.slice;
  return s.queue.length ? s.words[s.queue[0]] : null;
}

function resolveFound(ctx) {
  const s = ctx.slice;
  const o = ctx.options;
  const team = ctx.api(o.turns).current();
  const w = currentWord(ctx);
  if (!w) return;
  w.result = "found";
  const points = o.points[w.level] ?? 1;
  w.points = points;
  if (ctx.has(o.score)) ctx.api(o.score).add(team, points);
  ctx.emit("series.word", { team, result: "found" });
  s.queue.shift();
  if (!s.queue.length) { s.phase = "end"; s.deadline = null; }
}

function resolvePass(ctx) {
  const s = ctx.slice;
  const team = ctx.api(ctx.options.turns).current();
  if (!s.queue.length) return;
  // Sans chrono, un mot passé est perdu (sinon la série ne finirait jamais).
  if (ctx.options.untimed) {
    s.words[s.queue.shift()].result = "passed";
    ctx.emit("series.word", { team, result: "passed" });
    if (!s.queue.length) s.phase = "end";
    return;
  }
  // Le mot est mis de côté : il reviendra après les autres, tant qu'il reste du temps.
  s.words[s.queue[0]].passed = true;
  s.queue.push(s.queue.shift());
  ctx.emit("series.word", { team, result: "passed" });
}

function resolveTimeout(ctx) {
  const s = ctx.slice;
  const team = ctx.api(ctx.options.turns).current();
  for (const i of s.queue) {
    s.words[i].result = "timeout";
    ctx.emit("series.word", { team, result: "timeout" });
  }
  s.queue = [];
  s.phase = "end";
  s.deadline = null;
}

// Fin du décompte « 3, 2, 1, Go » : le premier mot apparaît et le chrono part.
function beginWords(ctx, at) {
  const s = ctx.slice;
  s.phase = "word";
  s.goAt = null;
  s.deadline = ctx.options.untimed ? null : at + ctx.options.seconds * 1000;
}

// Mot compté comme trouvé, après une éventuelle correction en fin de série.
const counted = (w) => (w.result === "found") !== Boolean(w.fixed);
// Résultat montré dans le bilan : un mot trouvé puis annulé est « annulé ».
const shownResult = (w) => (counted(w) ? "found" : w.result === "found" ? "cancelled" : w.result);

const paused = (ctx) => isPaused(ctx);
const wordPhase = (ctx) => ctx.slice.phase === "word" && !paused(ctx);
// Mots passés en attente (le mot à l'écran n'en fait pas partie).
const waiting = (s) => s.queue.slice(1).filter((i) => s.words[i].passed);

export default {
  type: "rule.word-series",
  defaults: { bank: null, themes: [], mix: ["easy", "easy", "medium", "medium", "hard"], rare: false, seconds: 50, countdown: 3, avoid: [], series: 5, points: { easy: 1, medium: 1, hard: 1 }, roster: [], perTeam: 2, score: "score", turns: "turns", pause: "pause", rulesKey: null, untimed: false },
  // Noms des « joueurs » (les équipes) par défaut, clés de traduction données à la page de jeu.
  playerNames: Array.from({ length: MAX_TEAMS }, (_, i) => `series.team.${i + 1}`),
  // Repère des joueurs sans nom (Joueur 1, Joueur A, Joueur II, Joueur β…).
  playerMark,
  // Mémoire entre les parties (page de jeu) : les mots déjà sortis sur cet appareil sont
  // gardés (les plus récents, jusqu'à `limit`) et rendus à la partie suivante dans `avoid`,
  // pour qu'un mot ne revienne pas d'une partie à l'autre tant que la banque en a d'autres.
  recent: { option: "avoid", limit: 1500, words: (slice) => slice.used },
  // Réglage « Chrono : désactivé » de la page de jeu (untimed) : pas de décompte ni de temps,
  // la série finit quand chaque mot est trouvé ou passé.
  pageOptions: ["avoid", "untimed"],
  untimed: { option: "untimed" },
  // Réglages proposés par la page de jeu (voir play/play.js et ui/settings-panel.js).
  settingsSpec: {
    themes: { kind: "themes", bank: "bank" },
    seconds: { kind: "number", min: 10, max: 300, step: 5, clock: true },
    series: { kind: "number", min: 1, max: 20, step: 1 },
    roster: { kind: "teams", playerKey: "series.defaultPlayer", perTeam: 2, maxPerTeam: 8 },
  },
  // Pilotage au clavier et à la télécommande de présentation (voir ui/presenter.js).
  presenterKeys: Object.fromEntries([
    ...["ArrowRight", "PageDown", "Enter"].map((k) => [k, ["start", "found", "next", "resume"]]),
    ...["ArrowLeft", "PageUp", "Backspace"].map((k) => [k, ["pass"]]),
    [" ", ["start", "next", "pause", "resume"]],
    ...["p", "b", "."].map((k) => [k, ["pause", "resume"]]),
  ]),
  validateOptions(o) {
    const errors = [];
    if (!o.bank?.themes || !Object.keys(o.bank.themes).length) errors.push("bank : au moins un thème"); // message développeur
    if (!Array.isArray(o.mix) || !o.mix.length || o.mix.some((l) => !LEVELS.includes(l))) errors.push("mix : liste de easy, medium, hard"); // message développeur
    if (!Number.isFinite(o.seconds) || o.seconds < 5 || o.seconds > 600) errors.push("seconds : entre 5 et 600"); // message développeur
    if (!Array.isArray(o.avoid) || o.avoid.some((w) => typeof w !== "string")) errors.push("avoid : liste de mots"); // message développeur
    if (!Number.isInteger(o.countdown) || o.countdown < 0 || o.countdown > 10) errors.push("countdown : entre 0 et 10"); // message développeur
    if (!Number.isInteger(o.series) || o.series < 1 || o.series > 20) errors.push("series : entre 1 et 20"); // message développeur
    if (!Array.isArray(o.roster) || o.roster.some((team) => !Array.isArray(team) || team.some((p) => typeof p !== "string"))) errors.push("roster : liste de listes de noms"); // message développeur
    if (!Number.isInteger(o.perTeam) || o.perTeam < 1 || o.perTeam > 8) errors.push("perTeam : entre 1 et 8"); // message développeur
    if (o.bank?.themes && Array.isArray(o.themes) && o.themes.length && !o.themes.some((t) => o.bank.themes[t])) errors.push("themes : aucun thème connu"); // message développeur
    if (o.rulesKey != null && typeof o.rulesKey !== "string") errors.push("rulesKey : chaîne ou null"); // message développeur
    if (typeof o.untimed !== "boolean") errors.push("untimed : vrai ou faux"); // message développeur
    return errors;
  },
  setup: () => ({ phase: "ready", words: [], queue: [], deadline: null, goAt: null, played: 0, used: [], over: false }),
  actions: {
    // « Prêts » : décompte « 3, 2, 1, Go » (une seconde chacun), puis l'équipe découvre son
    // premier mot et le chrono part. Sans décompte (countdown: 0), le mot apparaît tout de suite.
    start: {
      validate: (ctx) => (ctx.slice.phase === "ready" && !ctx.slice.over ? null : "error.series.notNow"),
      apply(ctx) {
        const s = ctx.slice;
        s.words = ctx.options.mix.map((level) => draw(ctx, level));
        s.queue = s.words.map((_, i) => i);
        if (!ctx.options.countdown || ctx.options.untimed) { beginWords(ctx, ctx.now); return; }
        s.phase = "count";
        s.deadline = null;
        s.goAt = ctx.now + (ctx.options.countdown + 1) * 1000;
      },
      enumerate: (ctx) => (ctx.slice.phase === "ready" && !ctx.slice.over ? [{}] : []),
    },
    found: {
      validate: (ctx) => (paused(ctx) ? "error.series.paused" : ctx.slice.phase === "word" ? null : "error.series.notNow"),
      apply: (ctx) => resolveFound(ctx),
      enumerate: (ctx) => (wordPhase(ctx) ? [{}] : []),
    },
    pass: {
      validate: (ctx) => (paused(ctx) ? "error.series.paused" : ctx.slice.phase === "word" ? null : "error.series.notNow"),
      apply: (ctx) => resolvePass(ctx),
      enumerate: (ctx) => (wordPhase(ctx) ? [{}] : []),
    },
    // Remettre à l'écran un mot passé : le mot affiché revient juste après lui.
    recall: {
      validate: (ctx, { payload }) => (paused(ctx) ? "error.series.paused" : ctx.slice.phase !== "word" || !waiting(ctx.slice).includes(payload?.index) ? "error.series.notNow" : null),
      apply(ctx, { payload }) {
        const s = ctx.slice;
        s.queue.splice(s.queue.indexOf(payload.index), 1);
        s.queue.unshift(payload.index);
      },
      enumerate: (ctx) => (wordPhase(ctx) ? waiting(ctx.slice).map((index) => ({ index })) : []),
    },
    // Fin de série : un mot du bilan touché change de camp (trouvé → annulé, ou l'inverse),
    // pour retirer un point donné par erreur ou en rendre un ; les points suivent.
    fix: {
      validate: (ctx, { payload }) => (ctx.slice.phase === "end" && Number.isInteger(payload?.index) && ctx.slice.words[payload.index] ? null : "error.series.notNow"),
      apply(ctx, { payload }) {
        const o = ctx.options;
        const w = ctx.slice.words[payload.index];
        const was = counted(w);
        w.fixed = !w.fixed;
        const points = was ? -(w.points ?? 0) : (o.points[w.level] ?? 1);
        w.points = was ? 0 : points;
        if (ctx.has(o.score)) ctx.api(o.score).add(ctx.api(o.turns).current(), points);
      },
      enumerate: (ctx) => (ctx.slice.phase === "end" ? ctx.slice.words.map((_, index) => ({ index })) : []),
    },
    // Fin de série → scores (après chaque tour complet) → équipe suivante.
    next: {
      validate: (ctx) => (["end", "scores"].includes(ctx.slice.phase) ? null : "error.series.notNow"),
      apply(ctx) {
        const s = ctx.slice;
        if (s.phase === "scores") { ctx.endTurn(); return; }
        s.played++;
        if (s.played >= ctx.options.series * ctx.players.length) { s.over = true; s.phase = "over"; return; }
        if (s.played % ctx.players.length === 0) { s.phase = "scores"; return; }
        ctx.endTurn();
      },
      enumerate: (ctx) => (["end", "scores"].includes(ctx.slice.phase) ? [{}] : []),
    },
  },
  policies: {
    // La pause n'a de sens que pendant le décompte ou un mot (le temps tourne).
    "pause.allowed": (ctx) => ["count", "word"].includes(ctx.slice.phase),
  },
  on: {
    "turn.start"(ctx) {
      const s = ctx.slice;
      if (s.over) return;
      s.phase = "ready";
      s.words = [];
      s.queue = [];
      s.deadline = null;
      s.goAt = null;
    },
    // La pause est finie : le chrono reprend là où il s'était arrêté.
    "pause.end"(ctx, ev) {
      const s = ctx.slice;
      if (s.deadline !== null) s.deadline += ev.duration;
      if (s.goAt != null) s.goAt += ev.duration;
    },
    clock(ctx) {
      const s = ctx.slice;
      if (s.phase === "count" && !paused(ctx) && ctx.now >= s.goAt) beginWords(ctx, s.goAt);
      if (s.phase === "word" && s.deadline !== null && !paused(ctx) && ctx.now >= s.deadline) resolveTimeout(ctx);
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.over,
  }),
  view(ctx) {
    const s = ctx.slice;
    const o = ctx.options;
    const n = ctx.players.length;
    const team = ctx.api(o.turns).current();
    const teamIndex = ctx.players.indexOf(team);
    const isPausedNow = paused(ctx);
    const current = s.phase === "word" && !isPausedNow ? currentWord(ctx) : null;
    const foundCount = s.words.filter((w) => w.result === "found").length;
    // Qui fait deviner : chaque équipe change de joueur à chaque série.
    const members = o.roster[teamIndex]?.length || o.perTeam;
    const slot = Math.floor(s.played / n) % members;
    const frozen = isPausedNow ? ctx.api(o.pause).frozenAt() : null;
    return {
      phase: s.phase,
      team,
      teamIndex,
      paused: isPausedNow,
      // Couleur de l'équipe : celle de sa pastille de score (data-owner).
      owner: teamIndex,
      series: Math.min(o.series, Math.floor(s.played / n) + 1),
      // Série qui vient de se finir (écran des scores).
      round: Math.floor(s.played / n),
      totalSeries: o.series,
      giver: { name: o.roster[teamIndex]?.[slot] || null, mark: playerMark(teamIndex, slot) },
      nextTeam: s.phase === "scores" || s.phase === "end" ? ctx.players[(teamIndex + 1) % n] : null,
      // Numéro du mot affiché dans la série (0 = premier) : un mot passé qui revient garde
      // son numéro (« Mot 2/5 »), au lieu d'un compteur de mots trouvés.
      index: s.phase === "word" && s.queue.length ? s.queue[0] : foundCount,
      count: o.mix.length,
      word: current ? { word: current.word, level: current.level, theme: current.theme, ...(current.img ? { img: current.img } : {}) } : null,
      // Clé du texte de règles de l'écran « prêt » (Mime a les siennes) ; null = « series.rules ».
      rulesKey: o.rulesKey ?? null,
      // Mots passés, à toucher pour les remettre à l'écran (jamais pendant une pause).
      passed: current ? waiting(s).map((i) => ({ index: i, word: s.words[i].word })) : [],
      // Décompte avant le premier mot : 3, 2, 1, puis 0 pour « Go ».
      countdown: s.phase === "count" && !isPausedNow ? Math.max(0, Math.ceil((s.goAt - ctx.now) / 1000) - 1) : null,
      deadline: isPausedNow ? null : s.deadline,
      // Temps restant figé pendant la pause (ms) ; pendant le décompte, le chrono n'a pas commencé.
      left: isPausedNow ? (s.phase === "count" ? o.seconds * 1000 : s.deadline !== null ? Math.max(0, s.deadline - frozen) : null) : null,
      seconds: o.seconds,
      untimed: o.untimed,
      // Bilan de la série, montré seulement sur la page de fin.
      summary: s.phase === "end" ? s.words.map((w, index) => ({ index, word: w.word, level: w.level, result: shownResult(w), points: w.points ?? 0 })) : null,
      gained: s.phase === "end" ? s.words.reduce((sum, w) => sum + (w.points ?? 0), 0) : null,
    };
  },
};
