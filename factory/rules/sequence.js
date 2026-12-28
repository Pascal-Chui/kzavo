// Règle « séquence » : des touches de couleur s'allument l'une après l'autre ; le joueur
// doit les rejouer dans le même ordre. À chaque réussite, la suite s'allonge d'une touche.
//
// Seul : la partie s'arrête à la première erreur (le score compte). À plusieurs, chacun
// rejoue à son tour la même suite qui s'allonge ; une erreur coûte une vie, sans vie on
// est éliminé, et le dernier en jeu gagne.
// Il faut les composants « turns » et « realtime » (la suite s'affiche au fil du temps).
//
// Options
// - pads   : nombre de touches (3 à 6) ; start : longueur de départ ;
// - show   : durée d'une touche allumée pendant la démonstration (ms) ; gap : pause entre deux ;
// - lives  : vies de chaque joueur (à plusieurs) ;
// - points : points par touche de la suite réussie ;
// - score, realtime : ids des composants.
function demo(ctx) {
  const s = ctx.slice;
  s.phase = "show";
  s.showAt = ctx.now + 500;
  s.progress = 0;
  s.inputAt = s.showAt + s.seq.length * (ctx.options.show + ctx.options.gap);
}

const alive = (s) => Object.keys(s.lives).filter((p) => s.lives[p] > 0);

export default {
  type: "rule.sequence",
  defaults: { pads: 4, start: 1, show: 550, gap: 200, lives: 1, points: 1, score: "score", realtime: "realtime", turns: "turns" },
  validateOptions(o) {
    const errors = [];
    if (!Number.isInteger(o.pads) || o.pads < 3 || o.pads > 6) errors.push("pads : entre 3 et 6"); // message développeur
    if (!Number.isInteger(o.start) || o.start < 1) errors.push("start : entier ≥ 1"); // message développeur
    if (!Number.isInteger(o.lives) || o.lives < 1) errors.push("lives : entier ≥ 1"); // message développeur
    return errors;
  },
  setup(ctx) {
    const seq = Array.from({ length: ctx.options.start }, () => ctx.rng.int(0, ctx.options.pads - 1));
    return { seq, phase: "show", showAt: 0, inputAt: 0, progress: 0, lives: Object.fromEntries(ctx.players.map((p) => [p, ctx.options.lives])), best: 0, last: null, over: false, lastPressAt: 0 };
  },
  actions: {
    press: {
      validate(ctx, { payload: { pad } }) {
        const s = ctx.slice;
        if (s.over || s.phase !== "input") return "error.sequence.wait";
        return Number.isInteger(pad) && pad >= 0 && pad < ctx.options.pads ? null : "error.sequence.pad";
      },
      apply(ctx, { player, payload: { pad } }) {
        const s = ctx.slice;
        const o = ctx.options;
        s.lastPressAt = ctx.now;
        if (pad === s.seq[s.progress]) {
          s.progress++;
          ctx.emit("sequence.pressed", { player, pad, ok: true });
          if (s.progress < s.seq.length) return;
          if (ctx.has(o.score)) ctx.api(o.score).add(player, s.seq.length * o.points);
          s.best = Math.max(s.best, s.seq.length);
          s.last = { player, ok: true, length: s.seq.length };
          s.seq.push(ctx.rng.int(0, o.pads - 1));
        } else {
          ctx.emit("sequence.pressed", { player, pad, ok: false });
          s.lives[player]--;
          s.last = { player, ok: false, length: s.seq.length, expected: s.seq[s.progress], pad };
          const left = alive(s);
          if (ctx.players.length === 1 ? left.length === 0 : left.length <= 1) { s.over = true; s.phase = "over"; return; }
        }
        s.phase = "done";
        ctx.endTurn();
      },
      enumerate: (ctx) => (ctx.slice.over || ctx.slice.phase !== "input" ? [] : Array.from({ length: ctx.options.pads }, (_, pad) => ({ pad }))),
    },
  },
  on: {
    "turn.start"(ctx, ev) {
      const s = ctx.slice;
      if (s.over) return;
      // Les joueurs éliminés passent leur tour.
      if (s.lives[ev.player] <= 0) { ctx.endTurn(); return; }
      demo(ctx);
    },
    clock(ctx) {
      const s = ctx.slice;
      if (s.phase === "show" && ctx.now >= s.inputAt) {
        s.phase = "input";
        s.lastPressAt = ctx.now;
      }
    },
  },
  policies: {
    // IA : elle retient sans faute une suite courte (span), puis se trompe de plus en plus.
    "ai.choose"(ctx, player, actions, settings = {}) {
      const s = ctx.slice;
      if (s.phase !== "input") return false;
      const rt = ctx.api(ctx.options.realtime);
      const salt = `${s.seq.length}:${s.progress}`;
      if (!rt.ready(player, s.lastPressAt, salt)) return false;
      const span = settings.span ?? 7;
      const sure = s.seq.length <= span ? 0.99 : 0.99 * 0.85 ** (s.seq.length - span);
      const right = s.seq[s.progress];
      const pad = rt.chance(player, s.lastPressAt, salt) < sure ? right : (right + 1) % ctx.options.pads;
      return actions.find((a) => a.payload.pad === pad) ?? false;
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.over,
    outcome() {
      const s = ctx.slice;
      if (ctx.players.length === 1) return undefined;
      const left = alive(s);
      return left.length === 1 ? { winners: left } : undefined;
    },
  }),
  view(ctx) {
    const s = ctx.slice;
    const o = ctx.options;
    // Touche allumée pendant la démonstration, calculée avec l'horloge de la partie.
    let lit = null;
    if (s.phase === "show" && ctx.now >= s.showAt) {
      const t = ctx.now - s.showAt;
      const i = Math.floor(t / (o.show + o.gap));
      if (i < s.seq.length && t % (o.show + o.gap) < o.show) lit = s.seq[i];
    }
    return { pads: o.pads, length: s.seq.length, progress: s.progress, phase: s.over ? "over" : s.phase, lit, lives: { ...s.lives }, best: s.best, last: s.last };
  },
};
