// Règle « bataille » : chaque joueur retourne la carte du dessus de son paquet ; la plus
// forte remporte les cartes posées. En cas d'égalité, c'est la bataille : chacun pose
// des cartes face cachée puis retourne une nouvelle carte. Celui qui n'a plus de carte
// perd ; après `maxRounds` plis, le joueur qui a le plus de cartes gagne.
//
// Les joueurs retournent leur carte en même temps (temps réel : l'IA prend son temps).
//
// Options
// - hidden    : cartes posées face cachée pendant une bataille ;
// - maxRounds : nombre maximal de plis ;
// - score, realtime : ids des composants (le score compte les plis gagnés).
import { standardDeck, dealRound } from "../generators/decks.js";

function resolve(ctx) {
  const s = ctx.slice;
  const [a, b] = ctx.players;
  const ta = s.table[a].at(-1), tb = s.table[b].at(-1);
  s.flipped = {};
  s.changedAt = ctx.now;
  if (ta.value === tb.value) {
    // Bataille : cartes face cachée (autant que possible), puis on retourne à nouveau.
    s.war = true;
    for (const p of ctx.players) {
      for (let k = 0; k < ctx.options.hidden && s.piles[p].length > 1; k++) s.table[p].push({ ...s.piles[p].shift(), down: true });
    }
    s.last = { tie: true };
    ctx.emit("war.tie", {});
    if (ctx.players.some((p) => s.piles[p].length === 0)) end(ctx);
    return;
  }
  const winner = ta.value > tb.value ? a : b;
  const won = [...s.table[winner], ...s.table[winner === a ? b : a]].map(({ down, ...card }) => card);
  s.piles[winner].push(...won);
  s.last = { winner, cards: won.length, tie: false, faces: { [a]: ta, [b]: tb } };
  s.table = { [a]: [], [b]: [] };
  s.war = false;
  s.rounds++;
  if (ctx.has(ctx.options.score)) ctx.api(ctx.options.score).add(winner, 1);
  ctx.emit("war.won", { player: winner, cards: won.length });
  if (ctx.players.some((p) => s.piles[p].length === 0) || s.rounds >= ctx.options.maxRounds) end(ctx);
}

function end(ctx) {
  ctx.slice.over = true;
}

const count = (s, p) => s.piles[p].length + s.table[p].length;

export default {
  type: "rule.war",
  defaults: { hidden: 1, maxRounds: 120, score: "score", realtime: "realtime" },
  validateOptions: (o) => (Number.isInteger(o.maxRounds) && o.maxRounds > 0 ? [] : ["maxRounds : entier positif"]), // message développeur
  setup(ctx) {
    const piles = dealRound(standardDeck(ctx.rng, { aceHigh: true }), ctx.players);
    return { piles, table: Object.fromEntries(ctx.players.map((p) => [p, []])), flipped: {}, war: false, rounds: 0, last: null, changedAt: ctx.now, over: false };
  },
  actions: {
    flip: {
      turn: false,
      validate(ctx, { player }) {
        const s = ctx.slice;
        if (s.over) return "error.puzzle.over";
        if (s.flipped[player]) return "error.war.wait";
        return s.piles[player].length ? null : "error.war.empty";
      },
      apply(ctx, { player }) {
        const s = ctx.slice;
        s.table[player].push(s.piles[player].shift());
        s.flipped[player] = true;
        if (ctx.players.every((p) => s.flipped[p])) resolve(ctx);
      },
      enumerate: (ctx, player) => (!ctx.slice.over && !ctx.slice.flipped[player] && ctx.slice.piles[player].length ? [{}] : []),
    },
  },
  policies: {
    "ai.choose"(ctx, player, actions) {
      const flip = actions.find((a) => a.type.endsWith(".flip"));
      return flip && ctx.api(ctx.options.realtime).ready(player, ctx.slice.changedAt, "war") ? flip : false;
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.over,
    outcome() {
      const s = ctx.slice;
      const [a, b] = ctx.players;
      const ca = count(s, a), cb = count(s, b);
      if (ca === cb) return { winners: [], draw: true };
      return { winners: [ca > cb ? a : b] };
    },
  }),
  view(ctx) {
    const s = ctx.slice;
    return {
      counts: Object.fromEntries(ctx.players.map((p) => [p, count(s, p)])),
      piles: Object.fromEntries(ctx.players.map((p) => [p, s.piles[p].length])),
      table: Object.fromEntries(ctx.players.map((p) => [p, s.table[p].map((c) => (c.down ? { down: true } : { suit: c.suit, rank: c.rank }))])),
      flipped: { ...s.flipped },
      war: s.war,
      rounds: s.rounds,
      maxRounds: ctx.options.maxRounds,
      last: s.last ? { ...s.last, faces: s.last.faces ? Object.fromEntries(Object.entries(s.last.faces).map(([p, c]) => [p, { suit: c.suit, rank: c.rank }])) : null } : null,
    };
  },
};
