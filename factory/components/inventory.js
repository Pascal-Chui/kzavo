// Inventaire : réserves d'objets par joueur (étoiles, gemmes, pions en réserve…).
// Les autres modules y ajoutent ou retirent des objets par l'API (jamais en dessous de 0).
//
// Options
// - items     : identifiants des objets (nom affiché : clé item.<id> des catalogues).
// - initial   : quantités de départ, ex. { "star": 0 }.
// - max       : plafond par objet (null = aucun).
// - hidden    : true → chacun ne voit que le total des autres, pas le détail.
// - score     : id du composant score qui suit un objet (facultatif).
// - scoreItem : objet dont chaque variation est reportée dans le score.
export default {
  type: "inventory",
  defaults: { items: ["star"], initial: {}, max: null, hidden: false, score: null, scoreItem: null },
  validateOptions(o) {
    const errors = [];
    if (!Array.isArray(o.items) || !o.items.length || o.items.some((i) => !/^[a-z][a-z0-9-]*$/.test(i))) errors.push("items : liste d'identifiants en minuscules");
    if (o.scoreItem !== null && !o.items.includes(o.scoreItem)) errors.push("scoreItem doit faire partie de items");
    if (o.max !== null && (!Number.isInteger(o.max) || o.max < 1)) errors.push("max doit être un entier positif ou null");
    return errors;
  },
  setup(ctx) {
    const bag = () => Object.fromEntries(ctx.options.items.map((item) => [item, ctx.options.initial[item] ?? 0]));
    return { bags: Object.fromEntries(ctx.players.map((p) => [p, bag()])) };
  },
  api(ctx) {
    const bags = () => ctx.slice.bags;
    return {
      items: () => [...ctx.options.items],
      get: (player, item) => bags()[player]?.[item] ?? 0,
      all: (player) => ({ ...bags()[player] }),
      // Renvoie la variation réellement appliquée (bornée par 0 et max).
      add(player, item, amount) {
        if (!ctx.options.items.includes(item)) throw new Error(`Objet inconnu : ${item}`);
        const before = bags()[player][item];
        const ceiling = ctx.options.max ?? Infinity;
        const after = Math.max(0, Math.min(ceiling, before + amount));
        bags()[player][item] = after;
        const delta = after - before;
        if (delta !== 0) {
          ctx.emit("inventory.changed", { player, item, delta, total: after });
          if (ctx.options.score && item === ctx.options.scoreItem) ctx.api(ctx.options.score).add(player, delta);
        }
        return delta;
      },
    };
  },
  view(ctx, viewer) {
    if (!ctx.options.hidden) return { items: ctx.options.items, bags: structuredClone(ctx.slice.bags) };
    const bags = Object.fromEntries(Object.entries(ctx.slice.bags).map(([p, bag]) => [p, p === viewer ? { ...bag } : Object.values(bag).reduce((a, b) => a + b, 0)]));
    return { items: ctx.options.items, bags };
  },
  // Sans score lié, l'objet suivi sert d'heuristique à l'IA (sinon le score s'en charge).
  evaluate(ctx, player) {
    const item = ctx.options.scoreItem;
    if (!item || ctx.options.score) return 0;
    const mine = ctx.slice.bags[player][item];
    const others = Object.entries(ctx.slice.bags).filter(([p]) => p !== player).map(([, b]) => b[item]);
    return mine - (others.length ? Math.max(...others) : 0);
  },
};
