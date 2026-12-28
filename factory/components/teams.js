// Équipes : répartition des joueurs (alternée, ou imposée par le champ `team` des joueurs).
// Options : teams ([{ id, name }]), assign ("alternate" | "explicit").
export default {
  type: "teams",
  // Le nom affiché d'une équipe est la clé de traduction team.<id>.
  defaults: { teams: [{ id: "A" }, { id: "B" }], assign: "alternate" },
  validateOptions: (o) => (Array.isArray(o.teams) && o.teams.length >= 2 ? [] : ["il faut au moins deux équipes"]),
  setup(ctx) {
    const teams = ctx.options.teams.map((t) => ({ ...t, members: [] }));
    ctx.state.meta.players.forEach((p, i) => {
      const team = ctx.options.assign === "explicit" ? teams.find((t) => t.id === p.team) : teams[i % teams.length];
      if (!team) throw new Error(`Équipe inconnue pour le joueur ${p.id}`);
      team.members.push(p.id);
    });
    return { teams };
  },
  api: (ctx) => ({
    list: () => ctx.slice.teams.map(({ id }) => ({ id })),
    teamOf: (player) => ctx.slice.teams.find((t) => t.members.includes(player))?.id ?? null,
    members: (team) => [...(ctx.slice.teams.find((t) => t.id === team)?.members || [])],
  }),
};
