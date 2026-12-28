// Règle « symbole commun » : chaque joueur a une carte devant lui, et une carte est
// retournée au centre. Deux cartes ont toujours exactement un symbole en commun (plan
// projectif, generators/decks.js). Le premier qui touche le symbole commun à sa carte et
// à celle du centre gagne la carte du centre, qui devient sa nouvelle carte. Un mauvais
// symbole bloque le joueur un court instant. Quand la pioche est vide, le plus de cartes gagne.
//
// Options
// - order    : ordre du plan (2, 3, 5 ou 7) : cartes de order + 1 symboles ;
// - cards    : nombre de cartes jouées au centre (null = tout le paquet) ;
// - lockMs   : blocage après une erreur (ms) ;
// - symbols  : liste des symboles affichés (identifiants, un par symbole du plan) ;
// - score, realtime : ids des composants (le score compte les cartes gagnées).
import { symbolDeck, commonSymbol } from "../generators/decks.js";

const size = (n) => n * n + n + 1;

function reveal(ctx) {
  const s = ctx.slice;
  s.center = s.deck.shift() ?? null;
  s.tries = {};
  s.changedAt = ctx.now;
  if (!s.center) s.over = true;
}

export default {
  type: "rule.spot",
  defaults: { order: 7, cards: null, lockMs: 1200, symbols: [], score: "score", realtime: "realtime" },
  validateOptions(o) {
    if (![2, 3, 5, 7].includes(o.order)) return ["order : 2, 3, 5 ou 7"]; // message développeur
    if (!Array.isArray(o.symbols) || o.symbols.length < size(o.order)) return [`symbols : au moins ${size(o.order)} symboles`]; // message développeur
    return [];
  },
  setup(ctx) {
    const deck = symbolDeck(ctx.rng, ctx.options.order);
    const mine = Object.fromEntries(ctx.players.map((p) => [p, deck.shift()]));
    const limit = ctx.options.cards ?? deck.length;
    const s = { mine, deck: deck.slice(0, limit), center: null, won: Object.fromEntries(ctx.players.map((p) => [p, 0])), locks: {}, tries: {}, changedAt: ctx.now, last: null, total: Math.min(limit, deck.length), over: false };
    ctx.slice = s;
    reveal(ctx);
    return s;
  },
  actions: {
    spot: {
      turn: false,
      validate(ctx, { player, payload: { symbol } }) {
        const s = ctx.slice;
        if (s.over) return "error.puzzle.over";
        if ((s.locks[player] ?? 0) > ctx.now) return "error.spot.locked";
        return s.mine[player].symbols.includes(symbol) || s.center.symbols.includes(symbol) ? null : "error.spot.symbol";
      },
      apply(ctx, { player, payload: { symbol } }) {
        const s = ctx.slice;
        if (commonSymbol(s.mine[player], s.center) !== symbol) {
          s.locks[player] = ctx.now + ctx.options.lockMs;
          s.tries[player] = (s.tries[player] ?? 0) + 1;
          s.last = { player, ok: false };
          ctx.emit("spot.missed", { player });
          return;
        }
        s.won[player]++;
        if (ctx.has(ctx.options.score)) ctx.api(ctx.options.score).add(player, 1);
        s.mine[player] = s.center;
        s.last = { player, ok: true, symbol };
        ctx.emit("spot.found", { player, symbol });
        reveal(ctx);
      },
      // Pour l'IA et les tests : le symbole juste et les autres symboles de la carte du joueur.
      enumerate(ctx, player) {
        const s = ctx.slice;
        if (s.over || (s.locks[player] ?? 0) > ctx.now) return [];
        return s.mine[player].symbols.map((symbol) => ({ symbol }));
      },
    },
  },
  policies: {
    // IA : elle trouve le symbole après son temps de réaction, se trompe parfois (et reste
    // alors bloquée comme un joueur humain).
    "ai.choose"(ctx, player, actions) {
      const s = ctx.slice;
      if (!actions.length || !s.center) return false;
      const rt = ctx.api(ctx.options.realtime);
      // Chaque nouvel essai (après une erreur) a son propre tirage.
      const salt = `${s.center.id}:${s.tries[player] ?? 0}`;
      const since = Math.max(s.changedAt, s.locks[player] ?? 0);
      if (!rt.ready(player, since, salt)) return false;
      const right = commonSymbol(s.mine[player], s.center);
      const wrong = rt.misses(player, since, salt);
      return actions.find((a) => (wrong ? a.payload.symbol !== right : a.payload.symbol === right)) ?? false;
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.over,
  }),
  view(ctx, viewer) {
    const s = ctx.slice;
    // symbols : identifiants affichés ; index : numéros attendus par l'action « spot ».
    const card = (c) => (c ? { id: c.id, symbols: c.symbols.map((i) => ctx.options.symbols[i]), index: [...c.symbols], turns: [...c.turns], sizes: [...c.sizes] } : null);
    return {
      center: card(s.center),
      mine: Object.fromEntries(ctx.players.map((p) => [p, card(s.mine[p])])),
      won: { ...s.won },
      locked: Object.fromEntries(ctx.players.map((p) => [p, (s.locks[p] ?? 0) > ctx.now])),
      left: s.deck.length,
      total: s.total,
      last: s.last ? { ...s.last, symbol: s.last.symbol === undefined ? undefined : ctx.options.symbols[s.last.symbol] } : null,
    };
  },
};
