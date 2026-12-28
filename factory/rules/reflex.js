// Règle « réflexes » : à chaque manche, un signal apparaît après une attente imprévisible.
// Chacun touche son bouton dès qu'il le voit ; trop tôt, c'est un faux départ. Un signal
// piège (leurre) peut apparaître : il ne faut pas le toucher.
//
// Les points dépendent du temps de réaction ; à plusieurs, le plus rapide gagne un bonus.
// Il faut le composant « realtime » (tops d'horloge, temps de réaction de l'IA).
//
// Options
// - rounds  : nombre de manches ;
// - wait    : [min, max] attente avant le signal (ms) ;
// - window  : temps laissé pour toucher après le signal (ms) ;
// - pause   : affichage du résultat de la manche (ms) ;
// - decoys  : probabilité qu'un signal soit un leurre (0 à 1) ;
// - points  : points d'une réaction instantanée (diminuent jusqu'à 1 à la fin de la fenêtre) ;
// - bonus   : bonus du plus rapide (à plusieurs) ;
// - penalty : points retirés pour un faux départ ou un leurre touché ;
// - score   : id du composant score ; realtime : id du composant temps réel.
function newRound(ctx) {
  const s = ctx.slice;
  const [min, max] = ctx.options.wait;
  s.phase = "wait";
  s.goAt = ctx.now + ctx.rng.int(min, max);
  s.decoy = ctx.rng.float() < ctx.options.decoys;
  s.taps = {};
}

function closeRound(ctx) {
  const s = ctx.slice;
  const o = ctx.options;
  const score = ctx.has(o.score) ? ctx.api(o.score) : null;
  const valid = Object.entries(s.taps).filter(([, t]) => t.ok).sort((a, b) => a[1].ms - b[1].ms);
  const gains = {};
  for (const [player, t] of Object.entries(s.taps)) {
    let points = t.ok ? Math.max(1, Math.round(o.points * (1 - t.ms / o.window))) : -o.penalty;
    if (t.ok && ctx.players.length > 1 && valid[0][0] === player) points += o.bonus;
    gains[player] = points;
    if (points && score) score.add(player, points);
    if (t.ok) {
      const best = s.best[player];
      s.best[player] = best === undefined ? t.ms : Math.min(best, t.ms);
    }
  }
  s.last = { round: s.round, decoy: s.decoy, taps: structuredClone(s.taps), gains, fastest: valid[0]?.[0] ?? null };
  ctx.emit("reflex.round", { round: s.round });
  s.phase = "pause";
  s.until = ctx.now + o.pause;
}

const tapped = (s, player) => Object.hasOwn(s.taps, player);

export default {
  type: "rule.reflex",
  defaults: { rounds: 8, wait: [1200, 4000], window: 1500, pause: 1400, decoys: 0, points: 10, bonus: 5, penalty: 5, score: "score", realtime: "realtime" },
  validateOptions(o) {
    const errors = [];
    if (!Number.isInteger(o.rounds) || o.rounds < 1) errors.push("rounds : entier ≥ 1"); // message développeur
    if (!Array.isArray(o.wait) || !(o.wait[0] >= 0 && o.wait[1] >= o.wait[0])) errors.push("wait : [min, max]"); // message développeur
    if (!(o.window > 0)) errors.push("window : durée positive"); // message développeur
    if (!(o.decoys >= 0 && o.decoys < 1)) errors.push("decoys : entre 0 et 1"); // message développeur
    return errors;
  },
  setup(ctx) {
    const s = { round: 1, phase: "wait", goAt: 0, decoy: false, taps: {}, best: {}, last: null, until: 0, over: false };
    ctx.slice = s;
    newRound(ctx);
    return s;
  },
  actions: {
    tap: {
      turn: false,
      validate(ctx, { player }) {
        const s = ctx.slice;
        if (s.over || s.phase === "pause") return "error.reflex.notNow";
        return tapped(s, player) ? "error.reflex.already" : null;
      },
      apply(ctx, { player }) {
        const s = ctx.slice;
        if (s.phase === "wait") s.taps[player] = { ok: false, early: true };
        else s.taps[player] = s.decoy ? { ok: false, decoy: true } : { ok: true, ms: ctx.now - s.goAt };
        if (ctx.players.every((p) => tapped(s, p))) closeRound(ctx);
      },
      enumerate: (ctx, player) => (ctx.slice.over || ctx.slice.phase === "pause" || tapped(ctx.slice, player) ? [] : [{}]),
    },
  },
  on: {
    clock(ctx) {
      const s = ctx.slice;
      const o = ctx.options;
      if (s.over) return;
      if (s.phase === "wait" && ctx.now >= s.goAt) s.phase = "go";
      if (s.phase === "go" && ctx.now >= s.goAt + o.window) closeRound(ctx);
      if (s.phase === "pause" && ctx.now >= s.until) {
        if (s.round >= o.rounds) s.over = true;
        else { s.round++; newRound(ctx); }
      }
    },
  },
  policies: {
    // IA : elle touche après son temps de réaction, rate parfois le signal, et se laisse
    // parfois prendre par un leurre (même probabilité que de rater).
    "ai.choose"(ctx, player, actions) {
      const s = ctx.slice;
      const rt = ctx.api(ctx.options.realtime);
      const tap = actions.find((a) => a.type.endsWith(".tap"));
      if (!tap || s.phase !== "go") return false;
      const fooled = rt.misses(player, s.goAt, "reflex");
      if (s.decoy ? !fooled : fooled) return false;
      return rt.ready(player, s.goAt, "reflex") ? tap : false;
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.over,
  }),
  view(ctx) {
    const s = ctx.slice;
    return {
      round: s.round,
      rounds: ctx.options.rounds,
      phase: s.over ? "over" : s.phase,
      decoy: s.phase === "go" ? s.decoy : false,
      taps: Object.fromEntries(Object.entries(s.taps).map(([p, t]) => [p, { ...t }])),
      best: { ...s.best },
      last: s.last,
    };
  },
};
