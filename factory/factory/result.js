// Résumé d'une partie terminée, du point de vue d'un joueur : ce qui est gardé dans son compte
// (points et progression). Pur, sans DOM ni réseau.
//   outcome : win | loss | draw | end (« end » : partie à plusieurs sur un appareil, ou sans gagnant)
//   score   : points du joueur (ou de son équipe) si le jeu compte des points, sinon null
export function summarizeResult(game, player = "p1", { humans = 1 } = {}) {
  if (game.status !== "ended" || !game.result) return null;
  const { winners = [], draw = false } = game.result;
  const outcome = humans > 1 ? "end" : draw ? "draw" : winners.length === 0 ? "end" : winners.includes(player) ? "win" : "loss";
  const modules = Object.values(game.view(player).modules);
  const team = modules.find((m) => m.type === "teams")?.data?.teams?.find((t) => t.members.includes(player))?.id;
  const scores = modules.find((m) => m.type === "score")?.data?.scores ?? null;
  const raw = scores ? scores[player] ?? (team ? scores[team] : undefined) : undefined;
  return { game: game.def.id, outcome, score: Number.isInteger(raw) ? raw : null, difficulty: game.def.difficulty ?? null, players: game.players.length };
}
