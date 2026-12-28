// Règle « plus ou moins » : trouver un nombre secret ; chaque essai indique « plus grand »
// ou « plus petit ». À plusieurs, chacun propose à son tour et tout le monde voit les
// indices : le premier qui trouve gagne. En solo, il faut trouver en `maxTries` essais.
// Le nombre vient du générateur (secretNumber), la saisie du pavé numérique (entry).
//
// Options : entry (id), min, max, maxTries (solo), aiError (part de hasard de l'IA, 0 à 1).
import { secretNumber } from "../generators/index.js";

export default {
  type: "rule.higher-lower",
  defaults: { entry: "entry", min: 1, max: 100, maxTries: 7 },
  setup: (ctx) => ({ secret: secretNumber(ctx.rng, ctx.options), tries: [], finished: false, winner: null }),
  policies: {
    "entry.check"(ctx, player, value) {
      const n = Number(value.join(""));
      return n >= ctx.options.min && n <= ctx.options.max && value[0] !== "0" ? null : { key: "error.number.range", params: { min: ctx.options.min, max: ctx.options.max } };
    },
    // IA : coupe l'intervalle encore possible en deux (dichotomie), avec une part de hasard
    // selon la difficulté (accuracy).
    "ai.choose"(ctx, player, actions, settings = {}) {
      const s = ctx.slice;
      let lo = ctx.options.min, hi = ctx.options.max;
      for (const t of s.tries) {
        if (t.hint === "higher") lo = Math.max(lo, t.value + 1);
        if (t.hint === "lower") hi = Math.min(hi, t.value - 1);
      }
      const draft = ctx.api(ctx.options.entry).draft(player).join("");
      // La cible dépend de l'état (pas du hasard) pour rester la même pendant la saisie.
      const careless = ((s.tries.length + 1) * 0.618034) % 1 > (settings.accuracy ?? 1);
      const target = String(careless ? lo + ((s.tries.length * 7919) % (hi - lo + 1)) : Math.floor((lo + hi) / 2));
      if (draft === target) return actions.find((a) => a.type.endsWith(".submit"));
      if (!target.startsWith(draft)) return actions.find((a) => a.type.endsWith(".erase"));
      return actions.find((a) => a.type.endsWith(".key") && a.payload.key === target[draft.length]) ?? actions[0];
    },
  },
  on: {
    "entry.submitted"(ctx, { player, value }) {
      const s = ctx.slice;
      if (s.finished) return;
      const n = Number(value.join(""));
      const hint = n === s.secret ? "found" : n < s.secret ? "higher" : "lower";
      s.tries.push({ player, value: n, hint });
      if (hint === "found") { s.finished = true; s.winner = player; return; }
      if (ctx.players.length === 1 && s.tries.length >= ctx.options.maxTries) { s.finished = true; return; }
      ctx.endTurn();
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.finished,
    outcome: () => (ctx.slice.winner ? { winners: [ctx.slice.winner] } : { winners: [], draw: false }),
  }),
  view: (ctx) => ({
    min: ctx.options.min,
    max: ctx.options.max,
    maxTries: ctx.players.length === 1 ? ctx.options.maxTries : null,
    tries: ctx.slice.tries,
    secret: ctx.slice.finished ? ctx.slice.secret : null,
  }),
};
