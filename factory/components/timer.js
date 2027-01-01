// Chronomètre déterministe : le temps n'avance qu'avec les actions (champ `at`, en ms)
// ou les actions système @tick envoyées par l'hôte de la partie.
//
// Options
// - ms        : durée.
// - startOn   : événements qui (re)lancent le chrono, ex. ["turn.start"], ["questions.next"].
// - stopOn    : événements qui l'arrêtent.
// - onExpire  : "event" (émet seulement timer.expired) | "endTurn" (termine aussi le tour).
// - off       : true = partie sans chrono (réglage « Chrono » de la page de jeu) : le chrono
//               ne part jamais, rien n'expire.
// Avec le composant `pause`, le chrono ne s'écoule pas pendant une pause : l'échéance est
// repoussée de la durée de la pause (événement pause.end).
import { isPaused } from "./pause.js";

export default {
  type: "timer",
  defaults: { ms: 15000, startOn: ["turn.start"], stopOn: [], onExpire: "event", off: false },
  // Réglage « Chrono : désactivé » donné par la page de jeu (voir play.js, untimedModules).
  pageOptions: ["off"],
  untimed: { option: "off" },
  validateOptions: (o) => [
    ...(Number.isFinite(o.ms) && o.ms > 0 ? [] : ["ms doit être un nombre positif"]), // message développeur
    ...(typeof o.off === "boolean" ? [] : ["off : vrai ou faux"]), // message développeur
  ],
  setup: () => ({ deadline: null, startedAt: null }),
  onEvent(ctx, ev) {
    const s = ctx.slice;
    if (ctx.options.off) return;
    if (ctx.options.startOn.includes(ev.type)) {
      s.startedAt = ctx.now;
      s.deadline = ctx.now + ctx.options.ms;
    } else if (ctx.options.stopOn.includes(ev.type)) {
      s.deadline = null;
    } else if (ev.type === "pause.end" && s.deadline !== null) {
      s.deadline += ev.duration;
    } else if (ev.type === "clock" && s.deadline !== null && !isPaused(ctx) && ctx.now >= s.deadline) {
      s.deadline = null;
      ctx.emit("timer.expired", {});
      if (ctx.options.onExpire === "endTurn") ctx.endTurn();
    }
  },
  api: (ctx) => ({
    running: () => ctx.slice.deadline !== null,
    off: () => ctx.options.off,
    remaining: () => (ctx.slice.deadline === null ? 0 : Math.max(0, ctx.slice.deadline - ctx.now)),
    duration: () => ctx.options.ms,
    fractionLeft: () => (ctx.slice.deadline === null ? 0 : Math.max(0, (ctx.slice.deadline - ctx.now) / ctx.options.ms)),
  }),
  view: (ctx) => ({ deadline: ctx.slice.deadline, ms: ctx.options.ms, remaining: ctx.slice.deadline === null ? 0 : Math.max(0, ctx.slice.deadline - ctx.now) }),
};
