// Règle « tas » (Nim et variantes) : à son tour, on retire des objets d'un seul tas.
// Version « misère » : celui qui prend le dernier objet perd ; sinon il gagne.
//
// Options : heaps (tailles de départ), maxTake (retrait maximal par coup, 0 = sans limite),
// misere (true / false).
//
// IA : résolution exacte de la position (recherche mémorisée, toutes variantes), avec une part
// de hasard réglable (noise) pour les niveaux faciles.
export default {
  type: "rule.heaps",
  defaults: { heaps: [1, 3, 5, 7], maxTake: 0, misere: true },
  validateOptions(o) {
    const errors = [];
    if (!Array.isArray(o.heaps) || !o.heaps.length || o.heaps.some((h) => !Number.isInteger(h) || h < 1 || h > 20)) errors.push("heaps : entiers entre 1 et 20");
    if (o.heaps?.length > 6) errors.push("heaps : 6 tas au plus");
    if (!Number.isInteger(o.maxTake) || o.maxTake < 0) errors.push("maxTake : entier positif ou nul");
    return errors;
  },
  setup: (ctx) => ({ heaps: [...ctx.options.heaps], last: null }),
  actions: {
    take: {
      validate(ctx, { payload }) {
        const { heap, count } = payload;
        const size = ctx.slice.heaps[heap];
        if (!Number.isInteger(heap) || size === undefined) return "error.heaps.noHeap";
        if (!Number.isInteger(count) || count < 1 || count > size) return "error.heaps.badCount";
        if (ctx.options.maxTake && count > ctx.options.maxTake) return { key: "error.heaps.tooMany", params: { max: ctx.options.maxTake } };
        return null;
      },
      apply(ctx, { player, payload }) {
        ctx.slice.heaps[payload.heap] -= payload.count;
        ctx.slice.last = { player, heap: payload.heap, count: payload.count };
        ctx.emit("heaps.taken", { player, heap: payload.heap, count: payload.count });
        ctx.endTurn();
      },
      enumerate: (ctx) => movesOf(ctx.slice.heaps, ctx.options.maxTake),
    },
  },
  policies: {
    "ai.choose"(ctx, player, actions, settings) {
      if (settings.noise && settings.random.float() < settings.noise) return settings.random.pick(actions);
      const { maxTake, misere } = ctx.options;
      const winning = actions.filter((a) => {
        const next = ctx.slice.heaps.slice();
        next[a.payload.heap] -= a.payload.count;
        return !wins(next, maxTake, misere);
      });
      return settings.random.pick(winning.length ? winning : actions);
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.heaps.every((h) => h === 0),
    outcome() {
      const last = ctx.slice.last?.player;
      const others = ctx.players.filter((p) => p !== last);
      return ctx.options.misere ? { winners: others } : { winners: [last] };
    },
  }),
  view: (ctx) => ({ heaps: ctx.slice.heaps, last: ctx.slice.last, misere: ctx.options.misere, maxTake: ctx.options.maxTake }),
};

function movesOf(heaps, maxTake) {
  const list = [];
  heaps.forEach((size, heap) => { for (let count = 1; count <= (maxTake ? Math.min(size, maxTake) : size); count++) list.push({ heap, count }); });
  return list;
}

// Le joueur qui doit jouer gagne-t-il ? Mémoïsé sur la position triée.
const memo = new Map();
function wins(heaps, maxTake, misere) {
  const key = `${maxTake}|${misere}|${[...heaps].sort((a, b) => a - b).join(",")}`;
  if (memo.has(key)) return memo.get(key);
  let result;
  if (heaps.every((h) => h === 0)) result = misere; // l'adversaire a pris le dernier objet
  else result = movesOf(heaps, maxTake).some(({ heap, count }) => {
    const next = heaps.slice();
    next[heap] -= count;
    return !wins(next, maxTake, misere);
  });
  if (memo.size > 200000) memo.clear();
  memo.set(key, result);
  return result;
}
