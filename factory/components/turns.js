// Gestion des tours : ordre des joueurs, joueur courant, sens, sauts, numéro de manche.
// Options : start ("first" | "random"), direction (1 | -1).
export default {
  type: "turns",
  defaults: { start: "first", direction: 1 },
  validateOptions: (o) => (["first", "random"].includes(o.start) ? [] : ["start doit valoir first ou random"]),
  setup(ctx) {
    const order = ctx.players;
    const index = ctx.options.start === "random" ? ctx.rng.int(0, order.length - 1) : 0;
    return { order, index, direction: ctx.options.direction, skip: 0, turn: 1, round: 1, startIndex: index };
  },
  api(ctx) {
    const s = () => ctx.slice;
    return {
      current: () => s().order[s().index],
      order: () => [...s().order],
      round: () => s().round,
      turn: () => s().turn,
      advance() {
        const t = s();
        const steps = 1 + t.skip;
        t.skip = 0;
        for (let i = 0; i < steps; i++) {
          t.index = (t.index + t.direction + t.order.length) % t.order.length;
          if (t.index === t.startIndex) t.round++;
        }
        t.turn++;
      },
      reverse() { s().direction *= -1; },
      skipNext(count = 1) { s().skip += count; },
    };
  },
};
