// Nom affiché d'un joueur, partagé par tous les rendus (texte et DOM).
// Ordre : nom donné (hôte d'une salle, équipe nommée), clé de nom traduite (avec ses
// paramètres, ex. « Ordinateur {n} »), sinon « Joueur n ». Aucun texte en dur ici.
export function playerLabel(view, id, tr) {
  const index = view.players.findIndex((p) => p.id === id);
  if (index < 0) return null;
  const player = view.players[index];
  if (player.name) return player.name;
  if (player.nameKey) return tr.t(player.nameKey, player.nameParams);
  return tr.t("player.default", { n: index + 1 });
}
