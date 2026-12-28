// Dés : lancer, relancer en gardant certains dés, nombre de lancers par tour.
// Options : count, sides, maxRolls (par tour, null = illimité), allowKeep.
export default {
  type: "dice",
  defaults: { count: 1, sides: 6, maxRolls: null, allowKeep: false },
  validateOptions: (o) => (Number.isInteger(o.count) && o.count > 0 && Number.isInteger(o.sides) && o.sides > 1 ? [] : ["count et sides doivent être des entiers positifs"]),
  setup: () => ({ values: [], rolls: 0 }),
  actions: {
    roll: {
      validate(ctx, { payload }) {
        if (ctx.options.maxRolls !== null && ctx.slice.rolls >= ctx.options.maxRolls) return "Plus de lancer disponible ce tour-ci.";
        if (payload.keep && (!ctx.options.allowKeep || ctx.slice.rolls === 0)) return "Impossible de garder des dés maintenant.";
        return null;
      },
      apply(ctx, { player, payload }) {
        const keep = payload.keep || [];
        const s = ctx.slice;
        s.values = Array.from({ length: ctx.options.count }, (_, i) => (keep[i] ? s.values[i] : ctx.rng.int(1, ctx.options.sides)));
        s.rolls++;
        ctx.emit("dice.rolled", { player, values: [...s.values] });
      },
      enumerate: () => [{}],
    },
  },
  on: { "turn.start": (ctx) => { ctx.slice.values = []; ctx.slice.rolls = 0; } },
  api: (ctx) => ({
    values: () => [...ctx.slice.values],
    sum: () => ctx.slice.values.reduce((a, b) => a + b, 0),
    rolls: () => ctx.slice.rolls,
  }),
};
