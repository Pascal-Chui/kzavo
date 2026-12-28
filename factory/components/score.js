// Score : points par joueur ou par équipe (option `teams` = id du composant équipes).
export default {
  type: "score",
  defaults: { initial: 0, teams: null },
  setup(ctx) {
    const keys = ctx.options.teams ? ctx.api(ctx.options.teams).list().map((t) => t.id) : ctx.players;
    return { scores: Object.fromEntries(keys.map((k) => [k, ctx.options.initial])) };
  },
  api(ctx) {
    const key = (player) => (ctx.options.teams ? ctx.api(ctx.options.teams).teamOf(player) : player);
    const scores = () => ctx.slice.scores;
    return {
      byTeam: () => Boolean(ctx.options.teams),
      add(player, points) {
        scores()[key(player)] += points;
        ctx.emit("score.changed", { key: key(player), points, total: scores()[key(player)] });
      },
      get: (player) => scores()[key(player)],
      all: () => ({ ...scores() }),
      leaders() {
        const best = Math.max(...Object.values(scores()));
        return Object.keys(scores()).filter((k) => scores()[k] === best);
      },
      // Joueurs correspondant à une liste de clés (joueurs ou équipes).
      playersOf: (keys) => (ctx.options.teams ? keys.flatMap((t) => ctx.api(ctx.options.teams).members(t)) : keys),
    };
  },
  evaluate(ctx, player) {
    const api = this.api(ctx);
    const mine = api.get(player);
    const others = Object.entries(api.all()).filter(([k]) => k !== (api.byTeam() ? ctx.api(ctx.options.teams).teamOf(player) : player));
    return mine - (others.length ? Math.max(...others.map(([, v]) => v)) : 0);
  },
};
