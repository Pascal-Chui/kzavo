// Parcours et pions : chaque joueur a un pion sur un chemin de cases (linéaire ou en boucle).
// Les dés décident du déplacement ; des cases spéciales modifient la course ou l'inventaire.
//
// Options
// - length   : nombre de cases (la case 0 est le départ).
// - loop     : false (course : la dernière case est l'arrivée) | true (circuit : chaque passage
//              par le départ compte un tour, événement track.lap).
// - dice     : id du composant dés.
// - moveBy   : "sum" (avance de la somme des dés, automatiquement) | "choose" (le joueur choisit
//              le dé à utiliser : action move { die }).
// - exact    : arrivée exacte obligatoire (sinon le pion recule de l'excédent).
// - inventory: id du composant inventaire touché par les cases gain/lose (facultatif).
// - cells    : cases spéciales fixes { "index": { kind, … } }.
// - specials : cases spéciales générées avec la graine de la partie, ex. { "boost": 3, "gain": 4 }.
// - effects  : réglages des cases générées, ex. { "boost": { "steps": 3 }, "gain": { "item": "star", "amount": 1 } }.
//
// Cases spéciales (kind) : boost { steps }, back { steps }, gain { item, amount },
// lose { item, amount }. Un effet ne déclenche jamais un autre effet (pas de boucle possible).
export const CELL_KINDS = ["boost", "back", "gain", "lose"];
const DEFAULT_EFFECTS = { boost: { steps: 3 }, back: { steps: 3 }, gain: { item: "star", amount: 1 }, lose: { item: "star", amount: 1 } };

export default {
  type: "track",
  defaults: { length: 30, loop: false, dice: "dice", moveBy: "sum", exact: false, inventory: null, cells: {}, specials: {}, effects: {} },
  validateOptions(o) {
    const errors = [];
    if (!Number.isInteger(o.length) || o.length < 4 || o.length > 200) errors.push("length doit être un entier entre 4 et 200");
    if (!["sum", "choose"].includes(o.moveBy)) errors.push("moveBy doit valoir sum ou choose");
    for (const [index, cell] of Object.entries(o.cells || {})) {
      const i = Number(index);
      if (!Number.isInteger(i) || i <= 0 || i >= o.length - (o.loop ? 0 : 1)) errors.push(`cells.${index} : case hors du parcours`);
      if (!CELL_KINDS.includes(cell?.kind)) errors.push(`cells.${index} : kind inconnu`);
    }
    const generated = Object.values(o.specials || {}).reduce((a, b) => a + b, 0);
    if (Object.keys(o.specials || {}).some((k) => !CELL_KINDS.includes(k))) errors.push("specials : kind inconnu");
    if (generated + Object.keys(o.cells || {}).length > o.length - 2) errors.push("specials : trop de cases spéciales pour ce parcours");
    return errors;
  },
  setup(ctx) {
    const { length, loop, cells, specials, effects } = ctx.options;
    const layout = Array(length).fill(null);
    for (const [index, cell] of Object.entries(cells)) layout[Number(index)] = { ...cell };
    // Cases générées : tirées avec la graine de la partie, donc identiques au rejeu.
    const free = ctx.rng.shuffle([...Array(length).keys()].filter((i) => i > 0 && (loop || i < length - 1) && layout[i] === null));
    for (const [kind, count] of Object.entries(specials)) {
      for (let n = 0; n < count && free.length; n++) layout[free.pop()] = { kind, ...DEFAULT_EFFECTS[kind], ...(effects[kind] || {}) };
    }
    // Les cases gain/lose doivent viser un objet que l'inventaire connaît.
    if (ctx.options.inventory) {
      const known = ctx.api(ctx.options.inventory).items();
      const wrong = layout.filter((c) => c && (c.kind === "gain" || c.kind === "lose") && !known.includes(c.item));
      if (wrong.length) throw new Error(`track : objet inconnu de l'inventaire « ${wrong[0].item} »`);
    }
    const positions = Object.fromEntries(ctx.players.map((p) => [p, 0]));
    const laps = Object.fromEntries(ctx.players.map((p) => [p, 0]));
    return { length, loop, cells: layout, positions, laps, pending: null, finished: [], last: null };
  },
  on: {
    "dice.rolled"(ctx, ev) {
      if (ev.source !== ctx.options.dice) return;
      if (ctx.options.moveBy === "sum") move(ctx, ev.player, ev.values.reduce((a, b) => a + b, 0));
      else ctx.slice.pending = { player: ev.player, values: [...ev.values] };
    },
    "turn.start": (ctx) => { ctx.slice.pending = null; },
  },
  actions: {
    move: {
      validate(ctx, { player, payload }) {
        const pending = ctx.slice.pending;
        if (!pending || pending.player !== player) return "error.track.rollFirst";
        if (!Number.isInteger(payload.die) || payload.die < 0 || payload.die >= pending.values.length) return "error.track.badDie";
        return null;
      },
      apply(ctx, { player, payload }) {
        const steps = ctx.slice.pending.values[payload.die];
        ctx.slice.pending = null;
        move(ctx, player, steps);
      },
      enumerate(ctx, player) {
        const pending = ctx.slice.pending;
        if (!pending || pending.player !== player) return [];
        // Deux dés identiques donnent le même coup : une seule action.
        const seen = new Set();
        return pending.values.map((v, die) => ({ die, v })).filter(({ v }) => !seen.has(v) && seen.add(v)).map(({ die }) => ({ die }));
      },
    },
  },
  api(ctx) {
    return {
      position: (player) => ctx.slice.positions[player],
      laps: (player) => ctx.slice.laps[player],
      finished: () => [...ctx.slice.finished],
      cell: (index) => ctx.slice.cells[index],
      waiting: () => ctx.slice.pending !== null,
    };
  },
  view: (ctx) => structuredClone(ctx.slice),
  // Course : avance par rapport au meilleur adversaire. Circuit : neutre (le score décide).
  evaluate(ctx, player) {
    if (ctx.options.loop) return 0;
    const pos = ctx.slice.positions;
    const others = Object.entries(pos).filter(([p]) => p !== player).map(([, v]) => v);
    return (pos[player] - (others.length ? Math.max(...others) : 0)) * 10;
  },
};

function move(ctx, player, steps) {
  const s = ctx.slice;
  const last = s.length - 1;
  const from = s.positions[player];
  let to = from + steps;
  if (s.loop) {
    if (to >= s.length) { s.laps[player] += Math.floor(to / s.length); ctx.emit("track.lap", { player, laps: s.laps[player] }); }
    to %= s.length;
  } else if (to > last) {
    to = ctx.options.exact ? last - (to - last) : last;
  }
  const cell = s.cells[to];
  let effect = null;
  if (cell && !(!s.loop && to === last)) {
    effect = cell.kind;
    if (cell.kind === "boost") to = s.loop ? (to + cell.steps) % s.length : Math.min(last, to + cell.steps);
    else if (cell.kind === "back") to = s.loop ? (to - cell.steps + s.length) % s.length : Math.max(0, to - cell.steps);
    else if ((cell.kind === "gain" || cell.kind === "lose") && ctx.options.inventory) ctx.api(ctx.options.inventory).add(player, cell.item, cell.kind === "gain" ? cell.amount : -cell.amount);
  }
  s.positions[player] = to;
  s.last = { player, from, to, steps, effect };
  ctx.emit("track.moved", { player, from, to, steps, effect });
  if (!s.loop && to === last && !s.finished.includes(player)) {
    s.finished.push(player);
    ctx.emit("track.finished", { player });
  }
  ctx.endTurn();
}
