// Règle « séries de mots en équipe » (Mot de passe) : chaque équipe joue à son tour
// une série de mots (par défaut 2 faciles, 2 moyens, 1 difficile) tirés des thèmes
// choisis. Un joueur fait deviner chaque mot à son équipe, sans le dire, sans mot
// de la même famille, sans traduction et sans l’épeler.
//
// Déroulé, comme un diaporama : page « Prêts ? » de l’équipe → un écran par mot →
// page de fin de série → équipe suivante. Seule l’équipe qui joue voit ses mots.
//
// Un seul chrono pour TOUTE la série : l’équipe a le temps choisi (options.seconds)
// pour trouver tous ses mots. « Passer » met le mot de côté et on passe au
// suivant ; quand tous les autres mots ont été joués, les mots passés reviennent,
// tant qu’il reste du temps. La série se termine quand tous les mots sont trouvés
// ou quand le temps est écoulé (les mots restants sont alors « temps écoulé »).
//
// Pas d’IA : on joue à plusieurs équipes autour d’un même appareil (chaque « joueur » du
// moteur est une équipe).
//
// Options
// - bank    : { themes: { id: { easy: [], medium: [], hard: [] } } } ;
// - themes  : thèmes retenus (vide = tous) ;
// - mix     : difficultés des mots d’une série, dans l’ordre ;
// - seconds : temps TOTAL de la série, en secondes ; series : séries par équipe ;
// - points  : points par difficulté ;
// - score   : id du composant score.
const LEVELS = ["easy", "medium", "hard"];
export const SERIES_COLORS = ["blue", "red", "green", "yellow"];

function pool(ctx, level) {
  const { bank, themes } = ctx.options;
  const ids = themes?.length ? themes.filter((t) => bank.themes[t]) : Object.keys(bank.themes);
  return ids.flatMap((t) => (bank.themes[t][level] ?? []).map((word) => ({ word, theme: t, level })));
}

function draw(ctx, level) {
  const s = ctx.slice;
  const order = [level, ...LEVELS.filter((l) => l !== level)];
  for (const l of order) {
    const free = pool(ctx, l).filter((w) => !s.used.includes(w.word));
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
  const o = ctx.options;
  const team = ctx.api(o.turns).current();
  if (!s.queue.length) return;
  // Le mot est mis de côté : il reviendra après les autres, tant qu’il reste du temps.
  s.queue.push(s.queue.shift());
  ctx.emit("series.word", { team, result: "passed" });
}

function resolveTimeout(ctx) {
  const s = ctx.slice;
  const o = ctx.options;
  const team = ctx.api(o.turns).current();
  for (const i of s.queue) {
    s.words[i].result = "timeout";
    ctx.emit("series.word", { team, result: "timeout" });
  }
  s.queue = [];
  s.phase = "end";
  s.deadline = null;
}

export default {
  type: "rule.word-series",
  defaults: { bank: null, themes: [], mix: ["easy", "easy", "medium", "medium", "hard"], seconds: 90, series: 2, points: { easy: 1, medium: 2, hard: 3 }, score: "score", turns: "turns" },
  // Noms des « joueurs » (les équipes), clés de traduction données à la page de jeu.
  playerNames: SERIES_COLORS.map((c) => `series.team.${c}`),
  // Réglages proposés par la page de jeu (voir play/play.js).
  settingsSpec: {
    themes: { kind: "themes", bank: "bank" },
    seconds: { kind: "number", min: 10, max: 120, step: 5 },
    series: { kind: "number", min: 1, max: 10, step: 1 },
  },
  validateOptions(o) {
    const errors = [];
    if (!o.bank?.themes || !Object.keys(o.bank.themes).length) errors.push("bank : au moins un thème"); // message développeur
    if (!Array.isArray(o.mix) || !o.mix.length || o.mix.some((l) => !LEVELS.includes(l))) errors.push("mix : liste de easy, medium, hard"); // message développeur
    if (!Number.isFinite(o.seconds) || o.seconds < 5 || o.seconds > 600) errors.push("seconds : entre 5 et 600"); // message développeur
    if (!Number.isInteger(o.series) || o.series < 1 || o.series > 20) errors.push("series : entre 1 et 20"); // message développeur
    if (o.bank?.themes && Array.isArray(o.themes) && o.themes.length && !o.themes.some((t) => o.bank.themes[t])) errors.push("themes : aucun thème connu"); // message développeur
    return errors;
  },
  setup: () => ({ phase: "ready", words: [], queue: [], deadline: null, played: 0, used: [], over: false }),
  actions: {
    // « Prêts » : l'équipe découvre son premier mot, le chrono part.
    start: {
      validate: (ctx) => (ctx.slice.phase === "ready" && !ctx.slice.over ? null : "error.series.notNow"),
      apply(ctx) {
        const s = ctx.slice;
        s.words = ctx.options.mix.map((level) => draw(ctx, level));
        s.queue = s.words.map((_, i) => i);
        s.phase = "word";
        s.deadline = ctx.now + ctx.options.seconds * 1000;
      },
      enumerate: (ctx) => (ctx.slice.phase === "ready" && !ctx.slice.over ? [{}] : []),
    },
    found: {
      validate: (ctx) => (ctx.slice.phase === "word" ? null : "error.series.notNow"),
      apply: (ctx) => resolveFound(ctx),
      enumerate: (ctx) => (ctx.slice.phase === "word" ? [{}] : []),
    },
    pass: {
      validate: (ctx) => (ctx.slice.phase === "word" ? null : "error.series.notNow"),
      apply: (ctx) => resolvePass(ctx),
      enumerate: (ctx) => (ctx.slice.phase === "word" ? [{}] : []),
    },
    // Fin de série : on passe l'appareil à l'équipe suivante.
    next: {
      validate: (ctx) => (ctx.slice.phase === "end" ? null : "error.series.notNow"),
      apply(ctx) {
        const s = ctx.slice;
        s.played++;
        if (s.played >= ctx.options.series * ctx.players.length) { s.over = true; s.phase = "over"; return; }
        ctx.endTurn();
      },
      enumerate: (ctx) => (ctx.slice.phase === "end" ? [{}] : []),
    },
  },
  on: {
    "turn.start"(ctx) {
      const s = ctx.slice;
      if (s.over) return;
      s.phase = "ready";
      s.words = [];
      s.queue = [];
      s.deadline = null;
    },
    clock(ctx) {
      const s = ctx.slice;
      if (s.phase === "word" && s.deadline !== null && ctx.now >= s.deadline) resolveTimeout(ctx);
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.over,
  }),
  view(ctx) {
    const s = ctx.slice;
    const o = ctx.options;
    const team = ctx.api(o.turns).current();
    const current = s.phase === "word" ? currentWord(ctx) : null;
    const foundCount = s.words.filter((w) => w.result === "found").length;
    return {
      phase: s.phase,
      team,
      color: SERIES_COLORS[ctx.players.indexOf(team) % SERIES_COLORS.length],
      colors: Object.fromEntries(ctx.players.map((p, i) => [p, SERIES_COLORS[i % SERIES_COLORS.length]])),
      series: Math.floor(s.played / ctx.players.length) + 1,
      totalSeries: o.series,
      // Numéro du mot affiché dans la série (0 = premier) : un mot passé qui revient garde
      // son numéro (« Mot 2/5 »), au lieu d'un compteur de mots trouvés.
      index: current ? s.queue[0] : foundCount,
      count: o.mix.length,
      word: current ? { word: current.word, level: current.level, theme: current.theme } : null,
      deadline: s.deadline,
      seconds: o.seconds,
      // Bilan de la série, montré seulement sur la page de fin.
      summary: s.phase === "end" ? s.words.map(({ word, level, result, points }) => ({ word, level, result, points: points ?? 0 })) : null,
    };
  },
};
