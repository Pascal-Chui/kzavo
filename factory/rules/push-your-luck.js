// Règle « stop ou encore » (famille du Cochon). Chaque lancer s'ajoute au total du tour ;
// une face perdante annule ce total et passe la main ; « encaisser » l'ajoute au score.
//
// Options : dice, score (ids), bustOn (faces perdantes), holdAt (seuil de l'IA).
export default {
  type: "rule.push-your-luck",
  defaults: { dice: "dice", score: "score", bustOn: [1], holdAt: 20, target: 100 },
  setup: () => ({ turnTotal: 0, lastBust: null }),
  on: {
    "turn.start": (ctx) => { ctx.slice.turnTotal = 0; },
    "dice.rolled"(ctx, ev) {
      if (ev.values.some((v) => ctx.options.bustOn.includes(v))) {
        ctx.slice.turnTotal = 0;
        ctx.slice.lastBust = { player: ev.player, values: ev.values };
        ctx.emit("luck.bust", { player: ev.player });
        ctx.endTurn();
      } else ctx.slice.turnTotal += ev.values.reduce((a, b) => a + b, 0);
    },
  },
  actions: {
    hold: {
      validate: (ctx) => (ctx.slice.turnTotal > 0 ? null : "Lance au moins une fois avant d'encaisser."),
      apply(ctx, { player }) {
        ctx.api(ctx.options.score).add(player, ctx.slice.turnTotal);
        ctx.emit("luck.held", { player, points: ctx.slice.turnTotal });
        ctx.slice.turnTotal = 0;
        ctx.endTurn();
      },
      enumerate: () => [{}],
    },
  },
  policies: {
    // IA à seuil : encaisser dès que le total du tour atteint holdAt, ou que la victoire est assurée.
    "ai.choose"(ctx, player, actions, settings = {}) {
      const holdAt = settings.holdAt ?? ctx.options.holdAt;
      const total = ctx.slice.turnTotal;
      const banked = ctx.api(ctx.options.score).get(player);
      const hold = actions.find((a) => a.type.endsWith(".hold"));
      if (hold && (total >= holdAt || banked + total >= ctx.options.target)) return hold;
      return actions.find((a) => a.type.endsWith(".roll")) || actions[0];
    },
  },
  view: (ctx) => ({ turnTotal: ctx.slice.turnTotal, lastBust: ctx.slice.lastBust }),
};
