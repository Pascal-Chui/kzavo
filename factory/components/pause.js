// Pause d'une partie chronométrée (voir library/components/pause.json).
//
// « Pause » arrête le temps de jeu : les règles et le chrono (timer) ne font plus expirer
// leurs échéances tant que la pause dure, et elles les repoussent de la durée de la pause
// à la reprise (événement pause.end { duration }). Une règle dit quand la pause a du sens
// grâce à la politique « pause.allowed » (sinon : seulement quand un chrono tourne).
//
// Le temps reste déterministe : la durée de la pause vient de l'horloge de la partie
// (champ `at` des actions), jamais de l'heure de l'appareil.
export default {
  type: "pause",
  defaults: {},
  setup: () => ({ paused: false, since: null, total: 0 }),
  actions: {
    pause: {
      // N'importe quel joueur peut demander la pause (contestation, discussion).
      turn: false,
      validate(ctx) {
        if (ctx.slice.paused) return "error.pause.already";
        return allowed(ctx) ? null : "error.pause.notNow";
      },
      apply(ctx) {
        ctx.slice.paused = true;
        ctx.slice.since = ctx.now;
        ctx.emit("pause.start", {});
      },
      enumerate: (ctx) => (!ctx.slice.paused && allowed(ctx) ? [{}] : []),
    },
    resume: {
      turn: false,
      validate: (ctx) => (ctx.slice.paused ? null : "error.pause.notPaused"),
      apply(ctx) {
        const duration = Math.max(0, ctx.now - ctx.slice.since);
        ctx.slice.paused = false;
        ctx.slice.since = null;
        ctx.slice.total += duration;
        ctx.emit("pause.end", { duration });
      },
      enumerate: (ctx) => (ctx.slice.paused ? [{}] : []),
    },
  },
  api: (ctx) => ({
    paused: () => ctx.slice.paused,
    // Temps de jeu « gelé » : l'heure de la partie au début de la pause.
    frozenAt: () => (ctx.slice.paused ? ctx.slice.since : null),
    total: () => ctx.slice.total,
  }),
  view: (ctx) => ({ paused: ctx.slice.paused, since: ctx.slice.since }),
};

function allowed(ctx) {
  const answer = ctx.policy("pause.allowed");
  if (answer !== undefined) return answer === true;
  return ctx.has("timer") && ctx.api("timer").running();
}

// Aide pour les règles et composants : la pause est-elle en cours ?
export const isPaused = (ctx) => ctx.has("pause") && ctx.api("pause").paused();
