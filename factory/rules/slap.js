// Règle « bataille corse » : chacun à son tour pose la carte du dessus de son paquet sur
// la pile commune. Tout le monde peut taper sur la pile quand deux cartes de même valeur
// se suivent (doublé) ou s'encadrent (sandwich) : le premier qui tape la ramasse. Taper
// à tort coûte des cartes, glissées sous la pile.
//
// Une figure lance un défi : le joueur suivant a 1 (valet), 2 (dame), 3 (roi) ou 4 (as)
// essais pour poser une figure à son tour ; sinon l'auteur du défi ramasse la pile.
// Le joueur qui récupère toutes les cartes gagne ; après `maxFlips` cartes posées, celui
// qui en a le plus gagne.
//
// Le tour est géré par la règle (on tape à tout moment, sans attendre son tour).
//
// Options
// - penalty   : cartes données pour une tape à tort ;
// - claimMs   : délai avant que l'auteur d'un défi gagné ramasse (on peut encore taper) ;
// - sandwich  : autoriser le sandwich ; maxFlips : limite de cartes posées ;
// - realtime  : id du composant temps réel.
import { standardDeck, dealRound } from "../generators/decks.js";

const CHALLENGE = { J: 1, Q: 2, K: 3, A: 4 };

function slappable(ctx) {
  const pile = ctx.slice.pile;
  const n = pile.length;
  if (n >= 2 && pile[n - 1].rank === pile[n - 2].rank) return "double";
  if (ctx.options.sandwich && n >= 3 && pile[n - 1].rank === pile[n - 3].rank) return "sandwich";
  return null;
}

const inGame = (s, p) => s.hands[p].length > 0;

// Prochain joueur qui a encore des cartes, après `from`.
function nextFrom(ctx, from) {
  const order = ctx.players;
  const s = ctx.slice;
  for (let k = 1; k <= order.length; k++) {
    const p = order[(order.indexOf(from) + k) % order.length];
    if (inGame(s, p)) return p;
  }
  return from;
}

function take(ctx, player, reason) {
  const s = ctx.slice;
  const cards = s.pile.length;
  s.hands[player].push(...s.pile);
  s.pile = [];
  s.challenge = null;
  s.claim = null;
  s.current = player;
  s.changedAt = ctx.now;
  s.last = { player, cards, reason };
  ctx.emit("slap.taken", { player, cards, reason });
  checkOver(ctx);
}

function checkOver(ctx) {
  const s = ctx.slice;
  const holders = ctx.players.filter((p) => inGame(s, p));
  if (holders.length <= 1 && s.pile.length === 0) s.over = true;
  else if (s.flips >= ctx.options.maxFlips) s.over = true;
  // Plus personne ne peut poser : le dernier à avoir posé ramasse.
  else if (holders.length === 0) take(ctx, s.lastPlayer, "last");
}

export default {
  type: "rule.slap",
  defaults: { penalty: 1, claimMs: 900, sandwich: true, maxFlips: 400, realtime: "realtime" },
  validateOptions: (o) => (Number.isInteger(o.maxFlips) && o.maxFlips > 20 ? [] : ["maxFlips : entier > 20"]), // message développeur
  setup(ctx) {
    const hands = dealRound(standardDeck(ctx.rng), ctx.players);
    return { hands, pile: [], current: ctx.players[0], challenge: null, claim: null, flips: 0, changedAt: ctx.now, last: null, lastPlayer: ctx.players[0], over: false };
  },
  actions: {
    flip: {
      turn: false,
      validate(ctx, { player }) {
        const s = ctx.slice;
        if (s.over) return "error.puzzle.over";
        if (s.claim) return "error.slap.claim";
        return player === s.current ? null : "error.NOT_YOUR_TURN";
      },
      apply(ctx, { player }) {
        const s = ctx.slice;
        const card = s.hands[player].shift();
        s.pile.push(card);
        s.flips++;
        s.lastPlayer = player;
        s.changedAt = ctx.now;
        s.last = null;
        if (CHALLENGE[card.rank]) {
          s.challenge = { by: player, left: CHALLENGE[card.rank] };
          s.current = nextFrom(ctx, player);
        } else if (s.challenge) {
          s.challenge.left--;
          if (s.challenge.left === 0) s.claim = { by: s.challenge.by, at: ctx.now + ctx.options.claimMs };
          else if (!inGame(s, player)) s.current = nextFrom(ctx, player);
        } else {
          s.current = nextFrom(ctx, player);
        }
        checkOver(ctx);
      },
      enumerate: (ctx, player) => (!ctx.slice.over && !ctx.slice.claim && player === ctx.slice.current ? [{}] : []),
    },
    slap: {
      turn: false,
      validate(ctx, { player }) {
        const s = ctx.slice;
        if (s.over) return "error.puzzle.over";
        return s.pile.length ? null : "error.slap.empty";
      },
      apply(ctx, { player }) {
        const s = ctx.slice;
        const kind = slappable(ctx);
        if (kind) { take(ctx, player, kind); return; }
        // Tape à tort : des cartes du joueur passent sous la pile.
        const lost = s.hands[player].splice(0, ctx.options.penalty);
        s.pile.unshift(...lost);
        s.last = { player, penalty: lost.length };
        ctx.emit("slap.missed", { player });
        if (s.current === player && !inGame(s, player)) s.current = nextFrom(ctx, player);
        checkOver(ctx);
      },
      enumerate: (ctx) => (!ctx.slice.over && ctx.slice.pile.length ? [{}] : []),
    },
  },
  on: {
    clock(ctx) {
      const s = ctx.slice;
      if (!s.over && s.claim && ctx.now >= s.claim.at) take(ctx, s.claim.by, "challenge");
    },
  },
  policies: {
    // IA : elle tape quand la pile le permet (après son temps de réaction, en ratant parfois),
    // et pose sa carte quand c'est son tour.
    "ai.choose"(ctx, player, actions) {
      const s = ctx.slice;
      const rt = ctx.api(ctx.options.realtime);
      const find = (verb) => actions.find((a) => a.type.endsWith(`.${verb}`));
      // Une IA qui a raté l'occasion continue de jouer normalement.
      if (slappable(ctx) && !rt.misses(player, s.changedAt, "slap")) {
        return rt.ready(player, s.changedAt, "slap") ? find("slap") ?? false : false;
      }
      const flip = find("flip");
      return flip && ctx.now >= s.changedAt + 350 + rt.delay(player, s.changedAt, "flip") / 2 ? flip : false;
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.over,
    outcome() {
      const s = ctx.slice;
      const counts = ctx.players.map((p) => s.hands[p].length);
      const best = Math.max(...counts);
      const winners = ctx.players.filter((p, i) => counts[i] === best);
      return { winners, draw: winners.length > 1 };
    },
  }),
  view(ctx) {
    const s = ctx.slice;
    const show = (c) => ({ suit: c.suit, rank: c.rank });
    return {
      counts: Object.fromEntries(ctx.players.map((p) => [p, s.hands[p].length])),
      pile: s.pile.slice(-3).map(show),
      size: s.pile.length,
      current: s.current,
      challenge: s.challenge ? { ...s.challenge } : null,
      claim: s.claim ? s.claim.by : null,
      flips: s.flips,
      maxFlips: ctx.options.maxFlips,
      last: s.last,
      over: s.over,
    };
  },
};
