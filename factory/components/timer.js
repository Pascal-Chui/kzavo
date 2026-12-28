// Chronomètre déterministe : le temps n'avance qu'avec les actions (champ `at`, en ms)
// ou les actions système @tick envoyées par l'hôte de la partie.
//
// Options
// - ms        : durée.
// - startOn   : événements qui (re)lancent le chrono, ex. ["turn.start"], ["questions.next"].
// - stopOn    : événements qui l'arrêtent.
// - onExpire  : "event" (émet seulement timer.expired) | "endTurn" (termine aussi le tour).
export default {
  type: "timer",
  defaults: { ms: 15000, startOn: ["turn.start"], stopOn: [], onExpire: "event" },
  validateOptions: (o) => (Number.isFinite(o.ms) && o.ms > 0 ? [] : ["ms doit être un nombre positif"]),
  setup: () => ({ deadline: null, startedAt: null }),
  onEvent(ctx, ev) {
    const s = ctx.slice;
    if (ctx.options.startOn.includes(ev.type)) {
      s.startedAt = ctx.now;
      s.deadline = ctx.now + ctx.options.ms;
    } else if (ctx.options.stopOn.includes(ev.type)) {
      s.deadline = null;
    } else if (ev.type === "clock" && s.deadline !== null && ctx.now >= s.deadline) {
      s.deadline = null;
      ctx.emit("timer.expired", {});
      if (ctx.options.onExpire === "endTurn") ctx.endTurn();
    }
  },
  api: (ctx) => ({
    running: () => ctx.slice.deadline !== null,
    remaining: () => (ctx.slice.deadline === null ? 0 : Math.max(0, ctx.slice.deadline - ctx.now)),
    duration: () => ctx.options.ms,
    fractionLeft: () => (ctx.slice.deadline === null ? 0 : Math.max(0, (ctx.slice.deadline - ctx.now) / ctx.options.ms)),
  }),
  view: (ctx) => ({ deadline: ctx.slice.deadline, ms: ctx.options.ms, remaining: ctx.slice.deadline === null ? 0 : Math.max(0, ctx.slice.deadline - ctx.now) }),
};
