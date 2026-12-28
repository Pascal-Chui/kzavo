// Règle « semailles » (famille des mancalas, ici l'awalé) : deux rangées de trous, chaque
// joueur possède la sienne. On prend toutes les graines d'un de ses trous et on les sème une
// à une dans les trous suivants, dans le sens inverse des aiguilles d'une montre (en sautant
// le trou de départ). Si la dernière graine tombe chez l'adversaire et y fait un total de 2
// ou 3, on les prend, ainsi que les trous précédents chez l'adversaire qui font aussi 2 ou 3.
// On ne peut pas affamer l'adversaire : s'il n'a plus de graines, il faut le nourrir.
// Prendre toutes ses graines d'un coup (« grand chelem ») ne capture rien.
//
// Options : pits (trous par joueur), seeds (graines par trou au départ), captureOn (totaux
// qui capturent), maxTurns (fin forcée), score (id du score, facultatif).
export default {
  type: "rule.sowing",
  defaults: { pits: 6, seeds: 4, captureOn: [2, 3], maxTurns: 300, score: null },
  validateOptions(o) {
    const errors = [];
    if (!Number.isInteger(o.pits) || o.pits < 3 || o.pits > 8) errors.push("pits : entier entre 3 et 8");
    if (!Number.isInteger(o.seeds) || o.seeds < 1 || o.seeds > 8) errors.push("seeds : entier entre 1 et 8");
    return errors;
  },
  setup(ctx) {
    const { pits, seeds } = ctx.options;
    return { board: Array(pits * 2).fill(seeds), stores: Object.fromEntries(ctx.players.map((p) => [p, 0])), last: null, turns: 0, finished: false };
  },
  actions: {
    sow: {
      validate(ctx, { player, payload }) {
        return legal(ctx, player).includes(payload.pit) ? null : "error.sowing.illegal";
      },
      apply(ctx, { player, payload }) {
        const s = ctx.slice;
        const { board, last, taken } = sow(ctx, player, payload.pit);
        s.board = board;
        s.stores[player] += taken;
        if (taken && ctx.options.score) ctx.api(ctx.options.score).add(player, taken);
        s.last = { player, pit: payload.pit, end: last, taken };
        s.turns++;
        ctx.emit("sowing.sown", { player, pit: payload.pit, taken });
        ctx.endTurn();
      },
      enumerate: (ctx, player) => legal(ctx, player).map((pit) => ({ pit })),
    },
  },
  on: {
    // Plus de coup possible, majorité atteinte ou partie trop longue : chacun garde ses graines.
    "turn.start"(ctx, ev) {
      const s = ctx.slice;
      const total = ctx.options.pits * 2 * ctx.options.seeds;
      if (s.finished) return;
      if (legal(ctx, ev.player).length && s.turns < ctx.options.maxTurns && Object.values(s.stores).every((v) => v * 2 <= total)) return;
      ctx.players.forEach((p, side) => {
        const rest = sideOf(ctx, side).reduce((a, i) => a + s.board[i], 0);
        sideOf(ctx, side).forEach((i) => { s.board[i] = 0; });
        s.stores[p] += rest;
        if (rest && ctx.options.score) ctx.api(ctx.options.score).add(p, rest);
      });
      s.finished = true;
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.finished,
    outcome() {
      const stores = ctx.slice.stores;
      const best = Math.max(...Object.values(stores));
      const winners = ctx.players.filter((p) => stores[p] === best);
      return { winners: winners.length > 1 ? [] : winners, draw: winners.length > 1 };
    },
  }),
  view: (ctx) => ({ pits: ctx.options.pits, board: ctx.slice.board, stores: ctx.slice.stores, last: ctx.slice.last, sides: ctx.players }),
  evaluate(ctx, player) {
    const other = ctx.players.find((p) => p !== player);
    const s = ctx.slice;
    const mine = sideOf(ctx, ctx.players.indexOf(player)).reduce((a, i) => a + s.board[i], 0);
    return (s.stores[player] - s.stores[other]) * 4 + mine * 0.25;
  },
};

const sideOf = (ctx, side) => Array.from({ length: ctx.options.pits }, (_, i) => side * ctx.options.pits + i);

function sow(ctx, player, pit) {
  const n = ctx.options.pits * 2;
  const side = ctx.players.indexOf(player);
  const board = ctx.slice.board.slice();
  let seeds = board[pit];
  board[pit] = 0;
  let at = pit;
  while (seeds > 0) {
    at = (at + 1) % n;
    if (at === pit) continue;
    board[at]++;
    seeds--;
  }
  // Prises chez l'adversaire, en remontant tant que le total vaut 2 ou 3.
  const theirs = (i) => Math.floor(i / ctx.options.pits) !== side;
  let taken = 0;
  const captured = board.slice();
  let k = at;
  while (theirs(k) && ctx.options.captureOn.includes(captured[k])) {
    taken += captured[k];
    captured[k] = 0;
    k = (k - 1 + n) % n;
  }
  const otherSide = sideOf(ctx, 1 - side);
  const grandSlam = taken > 0 && otherSide.every((i) => captured[i] === 0);
  if (taken && !grandSlam) return { board: captured, last: at, taken };
  return { board, last: at, taken: 0 };
}

function legal(ctx, player) {
  const side = ctx.players.indexOf(player);
  if (side < 0 || ctx.slice.finished) return [];
  const mine = sideOf(ctx, side).filter((i) => ctx.slice.board[i] > 0);
  const otherSide = sideOf(ctx, 1 - side);
  const starving = otherSide.every((i) => ctx.slice.board[i] === 0);
  if (!starving) return mine;
  // Il faut nourrir l'adversaire : seuls les coups qui lui donnent des graines sont permis.
  return mine.filter((pit) => otherSide.some((i) => sow(ctx, player, pit).board[i] > 0));
}
