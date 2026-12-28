// Cartes : création du paquet, mélange, distribution, pioche, défausse, mains.
//
// Options
// - deck             : "standard52" | { suits: [...], ranks: [...] } | { pairsOf: [...symboles] }
//                      | { items: [{...}, ...] }
// - copies           : nombre d'exemplaires du paquet.
// - shuffle          : mélanger à la création.
// - deal             : cartes distribuées à chaque joueur (nombre, ou { "2": 7, "default": 5 }).
// - flipToDiscard    : cartes retournées sur la défausse au départ.
// - reshuffleDiscard : quand la pioche est vide, remélanger la défausse (sauf la carte du dessus).
// - drawAction, playAction : exposer les actions « draw » et « play ».
// - maxDrawsPerTurn  : limite de pioche par tour (null = illimité).
// - endTurnOnPlay    : terminer le tour après avoir joué une carte.
//
// Points d'extension (policies) interrogés auprès des règles :
// - "cards.canPlay"(card, action)  → true | message d'erreur
// - "cards.playVariants"(card)     → liste de payloads possibles (ex. couleur choisie)
const STANDARD = { suits: ["S", "H", "D", "C"], ranks: ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"] };

function buildDeck(spec) {
  if (spec === "standard52") spec = STANDARD;
  if (spec.suits) return spec.suits.flatMap((suit) => spec.ranks.map((rank, i) => ({ suit, rank, value: i + 1 })));
  if (spec.pairsOf) return spec.pairsOf.flatMap((symbol) => [{ symbol }, { symbol }]);
  if (spec.items) return spec.items.map((item) => ({ ...item }));
  throw new Error("Paquet de cartes non reconnu.");
}

export default {
  type: "cards",
  defaults: { deck: "standard52", copies: 1, shuffle: true, deal: 0, flipToDiscard: 0, reshuffleDiscard: true, drawAction: true, playAction: true, maxDrawsPerTurn: null, endTurnOnPlay: false },
  validateOptions(o) {
    try { buildDeck(o.deck); } catch (e) { return [e.message]; }
    return Number.isInteger(o.copies) && o.copies > 0 ? [] : ["copies doit être un entier positif"];
  },
  setup(ctx) {
    const o = ctx.options;
    const base = Array.from({ length: o.copies }, () => buildDeck(o.deck)).flat();
    const cards = {};
    base.forEach((card, i) => (cards[`c${i}`] = { id: `c${i}`, ...card }));
    let draw = Object.keys(cards);
    if (o.shuffle) draw = ctx.rng.shuffle(draw);
    const hands = Object.fromEntries(ctx.players.map((p) => [p, []]));
    const count = typeof o.deal === "number" ? o.deal : o.deal[String(ctx.players.length)] ?? o.deal.default ?? 0;
    for (let i = 0; i < count; i++) for (const p of ctx.players) if (draw.length) hands[p].push(draw.pop());
    const discard = [];
    for (let i = 0; i < o.flipToDiscard && draw.length; i++) discard.push(draw.pop());
    return { cards, draw, discard, hands, drawnThisTurn: 0 };
  },
  actions: {
    draw: {
      validate(ctx) {
        if (!ctx.options.drawAction) return "Pas de pioche dans ce jeu.";
        const max = ctx.options.maxDrawsPerTurn;
        if (max !== null && ctx.slice.drawnThisTurn >= max) return "Tu as déjà pioché ce tour-ci.";
        if (!available(ctx)) return "La pioche est vide.";
        return null;
      },
      apply(ctx, { player }) {
        const id = drawOne(ctx);
        ctx.slice.hands[player].push(id);
        ctx.slice.drawnThisTurn++;
        ctx.emit("cards.drawn", { player, card: id });
      },
      enumerate: () => [{}],
    },
    play: {
      validate(ctx, action) {
        if (!ctx.options.playAction) return "On ne joue pas de carte dans ce jeu.";
        const card = ctx.slice.cards[action.payload.card];
        if (!card || !ctx.slice.hands[action.player].includes(card.id)) return "Cette carte n'est pas dans ta main.";
        const verdict = ctx.policy("cards.canPlay", card, action);
        return verdict === undefined || verdict === true ? null : verdict || "Cette carte ne peut pas être jouée.";
      },
      apply(ctx, action) {
        const hand = ctx.slice.hands[action.player];
        hand.splice(hand.indexOf(action.payload.card), 1);
        ctx.slice.discard.push(action.payload.card);
        ctx.emit("cards.played", { player: action.player, card: ctx.slice.cards[action.payload.card], payload: action.payload });
        if (ctx.options.endTurnOnPlay) ctx.endTurn();
      },
      enumerate(ctx, player) {
        return ctx.slice.hands[player].flatMap((id) => ctx.policy("cards.playVariants", ctx.slice.cards[id]) || [{ card: id }]);
      },
    },
  },
  on: {
    "turn.start": (ctx) => { ctx.slice.drawnThisTurn = 0; },
  },
  api(ctx) {
    const s = () => ctx.slice;
    return {
      card: (id) => s().cards[id],
      hand: (player) => s().hands[player].map((id) => s().cards[id]),
      handSize: (player) => s().hands[player].length,
      top: () => s().cards[s().discard.at(-1)] || null,
      drawCount: () => s().draw.length,
      drawnThisTurn: () => s().drawnThisTurn,
      canDraw: () => available(ctx),
      // Vide la pioche et renvoie les cartes (ex. pour les poser sur une grille).
      takeAll: () => s().draw.splice(0).map((id) => s().cards[id]),
      give(player, count = 1) {
        for (let i = 0; i < count && available(ctx); i++) s().hands[player].push(drawOne(ctx));
      },
    };
  },
  view(ctx, viewer) {
    const { hands, draw, discard, cards, drawnThisTurn } = ctx.slice;
    return {
      inUse: ctx.options.drawAction || ctx.options.playAction,
      draw: draw.length,
      discard: { count: discard.length, top: cards[discard.at(-1)] || null },
      drawnThisTurn,
      hands: Object.fromEntries(Object.entries(hands).map(([p, ids]) => [p, p === viewer ? ids.map((id) => cards[id]) : ids.length])),
    };
  },
};

function available(ctx) {
  const { draw, discard } = ctx.slice;
  return draw.length > 0 || (ctx.options.reshuffleDiscard && discard.length > 1);
}

function drawOne(ctx) {
  const s = ctx.slice;
  if (!s.draw.length) {
    const top = s.discard.pop();
    s.draw = ctx.rng.shuffle(s.discard);
    s.discard = [top];
    ctx.emit("cards.reshuffled", {});
  }
  return s.draw.pop();
}
