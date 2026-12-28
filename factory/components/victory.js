// Conditions de victoire déclaratives, évaluées après chaque action et chaque fin de tour.
// La première condition remplie termine la partie.
//
// Conditions disponibles (champ `kind`) :
// - line        { grid, length }          → le joueur qui aligne gagne.
// - boardFull   { grid, result }          → grille pleine.
// - gridCleared { grid, result }          → grille vide.
// - scoreAtLeast{ score, value }          → le premier qui atteint la valeur gagne.
// - emptyHand   { cards }                 → le premier qui vide sa main gagne.
// - exhausted   { questions, result }     → plus de question.
// - roundLimit  { turns, rounds, result } → limite de manches dépassée.
// - trackEnd    { track }                 → le premier pion arrivé au bout du parcours gagne.
// - itemAtLeast { inventory, item, value }→ le premier qui possède assez d'objets gagne.
// - finished    { module, result }        → une règle annonce la fin (api.finished()) ; son
//                                           api.outcome() donne le résultat (défaite en solo…).
// `result` : "draw" (égalité) ou "highestScore" (meilleur score, défaut).
const KINDS = {
  line(ctx, c) {
    const line = ctx.api(c.grid).findLine(c.length);
    return line && { winners: [line.owner] };
  },
  boardFull: (ctx, c) => ctx.api(c.grid).isFull() && resolve(ctx, c.result || "draw"),
  gridCleared: (ctx, c) => ctx.api(c.grid).isEmpty() && resolve(ctx, c.result || "highestScore"),
  scoreAtLeast(ctx, c) {
    const api = ctx.api(c.score || "score");
    const reached = Object.entries(api.all()).filter(([, v]) => v >= c.value).map(([k]) => k);
    return reached.length > 0 && { winners: api.playersOf(reached) };
  },
  emptyHand(ctx, c) {
    const api = ctx.api(c.cards || "cards");
    const winner = ctx.players.find((p) => api.handSize(p) === 0);
    return winner && { winners: [winner] };
  },
  exhausted: (ctx, c) => ctx.api(c.questions || "questions").done() && resolve(ctx, c.result || "highestScore"),
  trackEnd(ctx, c) {
    const first = ctx.api(c.track || "track").finished()[0];
    return first && { winners: [first] };
  },
  itemAtLeast(ctx, c) {
    const api = ctx.api(c.inventory || "inventory");
    const reached = ctx.players.filter((p) => api.get(p, c.item) >= c.value);
    return reached.length > 0 && { winners: reached };
  },
  roundLimit: (ctx, c) => ctx.api(c.turns || "turns").round() > c.rounds && resolve(ctx, c.result || "highestScore"),
  finished(ctx, c) {
    const api = ctx.api(c.module);
    if (!api.finished()) return null;
    return api.outcome?.() ?? resolve(ctx, c.result || "highestScore");
  },
};

function resolve(ctx, result) {
  if (result === "draw") return { winners: [], draw: true };
  const score = ctx.api("score");
  const leaders = score.leaders();
  return { winners: score.playersOf(leaders), draw: leaders.length > 1 };
}

export default {
  type: "victory",
  defaults: { conditions: [] },
  validateOptions(o) {
    if (!Array.isArray(o.conditions) || !o.conditions.length) return ["au moins une condition de victoire est requise"]; // message développeur
    return o.conditions.filter((c) => !KINDS[c.kind]).map((c) => `condition inconnue : ${c.kind}`); // message développeur
  },
  setup: () => ({}),
  checkEnd(ctx) {
    for (const condition of ctx.options.conditions) {
      const result = KINDS[condition.kind](ctx, condition);
      if (result) return { ...result, reason: condition.kind };
    }
    return null;
  },
};

export const victoryKinds = Object.keys(KINDS);
