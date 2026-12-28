// Règle « speed » (cartes, à deux, en même temps) : chacun a une main de 5 cartes et une
// pioche. Deux piles centrales : on y pose une carte de valeur voisine (une de plus ou de
// moins, l'as touche le roi), sans attendre son tour, puis on complète sa main. Quand
// plus personne ne peut jouer, deux nouvelles cartes de réserve sont retournées au centre.
// Le premier qui a vidé sa main et sa pioche gagne.
//
// Options
// - hand     : taille de la main ; reserve : cartes de chaque réserve ;
// - stallMs  : délai avant de retourner les réserves quand tout le monde est bloqué ;
// - realtime : id du composant temps réel.
import { standardDeck } from "../generators/decks.js";

const near = (a, b) => Math.abs(a - b) === 1 || Math.abs(a - b) === 12;

function refill(ctx, player) {
  const s = ctx.slice;
  while (s.hands[player].length < ctx.options.hand && s.draws[player].length) s.hands[player].push(s.draws[player].shift());
}

function plays(s, player) {
  const out = [];
  for (const card of s.hands[player]) {
    s.center.forEach((pile, i) => { if (near(card.value, pile.at(-1).value)) out.push({ card: card.id, pile: i }); });
  }
  return out;
}

const stuck = (ctx) => ctx.players.every((p) => plays(ctx.slice, p).length === 0);

// Nouvelles cartes au centre : une de chaque réserve ; réserves vides : on reforme les
// réserves avec les piles centrales (sauf la carte du dessus).
function unstick(ctx) {
  const s = ctx.slice;
  if (!s.reserves[0].length && !s.reserves[1].length) {
    const rest = ctx.rng.shuffle(s.center.flatMap((pile) => pile.slice(0, -1)));
    s.center = s.center.map((pile) => pile.slice(-1));
    const half = Math.ceil(rest.length / 2);
    s.reserves = [rest.slice(0, half), rest.slice(half)];
    if (!rest.length) { s.over = true; return; }
  }
  s.center.forEach((pile, i) => {
    const r = s.reserves[i].length ? s.reserves[i] : s.reserves[1 - i];
    if (r.length) pile.push(r.shift());
  });
  s.stalls++;
  s.changedAt = ctx.now;
  s.stuckSince = null;
  ctx.emit("speed.flip", {});
}

export default {
  type: "rule.speed",
  defaults: { hand: 5, reserve: 5, stallMs: 1500, realtime: "realtime" },
  validateOptions: (o) => (Number.isInteger(o.hand) && o.hand >= 3 && o.hand <= 6 ? [] : ["hand : entre 3 et 6"]), // message développeur
  setup(ctx) {
    const o = ctx.options;
    const deck = standardDeck(ctx.rng);
    const reserves = [deck.splice(0, o.reserve), deck.splice(0, o.reserve)];
    const center = [[deck.shift()], [deck.shift()]];
    const half = Math.floor(deck.length / 2);
    const [a, b] = ctx.players;
    const draws = { [a]: deck.slice(0, half), [b]: deck.slice(half) };
    const s = { hands: { [a]: [], [b]: [] }, draws, reserves, center, changedAt: ctx.now, stuckSince: null, stalls: 0, played: { [a]: 0, [b]: 0 }, last: null, over: false };
    ctx.slice = s;
    refill(ctx, a);
    refill(ctx, b);
    return s;
  },
  actions: {
    play: {
      turn: false,
      validate(ctx, { player, payload: { card, pile } }) {
        const s = ctx.slice;
        if (s.over) return "error.puzzle.over";
        const c = s.hands[player]?.find((x) => x.id === card);
        if (!c || !s.center[pile]) return "error.speed.card";
        return near(c.value, s.center[pile].at(-1).value) ? null : "error.speed.notNear";
      },
      apply(ctx, { player, payload: { card, pile } }) {
        const s = ctx.slice;
        const i = s.hands[player].findIndex((x) => x.id === card);
        s.center[pile].push(s.hands[player].splice(i, 1)[0]);
        refill(ctx, player);
        s.played[player]++;
        s.changedAt = ctx.now;
        s.stuckSince = null;
        s.last = { player, pile };
        if (!s.hands[player].length) s.over = true;
      },
      enumerate: (ctx, player) => (ctx.slice.over ? [] : plays(ctx.slice, player)),
    },
  },
  on: {
    clock(ctx) {
      const s = ctx.slice;
      if (s.over) return;
      if (!stuck(ctx)) { s.stuckSince = null; return; }
      if (s.stuckSince === null) s.stuckSince = ctx.now;
      else if (ctx.now >= s.stuckSince + ctx.options.stallMs) unstick(ctx);
    },
  },
  policies: {
    // IA : elle pose une carte jouable après son temps de réaction (compté depuis le dernier
    // changement au centre).
    "ai.choose"(ctx, player, actions) {
      const s = ctx.slice;
      if (!actions.length) return false;
      const rt = ctx.api(ctx.options.realtime);
      return rt.ready(player, s.changedAt, `${s.played[player]}`) ? actions[0] : false;
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.over,
    outcome() {
      const s = ctx.slice;
      const left = ctx.players.map((p) => s.hands[p].length + s.draws[p].length);
      const least = Math.min(...left);
      const winners = ctx.players.filter((p, i) => left[i] === least);
      return { winners, draw: winners.length > 1 };
    },
  }),
  view(ctx) {
    const s = ctx.slice;
    const show = (c) => ({ id: c.id, suit: c.suit, rank: c.rank });
    return {
      hands: Object.fromEntries(ctx.players.map((p) => [p, s.hands[p].map(show)])),
      draws: Object.fromEntries(ctx.players.map((p) => [p, s.draws[p].length])),
      center: s.center.map((pile) => show(pile.at(-1))),
      reserves: s.reserves.map((r) => r.length),
      stuck: s.stuckSince !== null,
      last: s.last,
      over: s.over,
    };
  },
};
