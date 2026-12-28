// Règle « défausse par correspondance » (famille du Huit américain).
// Une carte se joue si elle partage la couleur ou la valeur de la carte du dessus ;
// une valeur joker (le 8 par défaut) se joue toujours et fait choisir la couleur suivante.
// Après avoir pioché, le joueur peut passer.
//
// Options : cards (id du composant cartes), wildRank, suits.
export default {
  type: "rule.shedding",
  defaults: { cards: "cards", wildRank: "8", suits: ["S", "H", "D", "C"] },
  setup: () => ({ declaredSuit: null }),
  policies: {
    "cards.canPlay"(ctx, card, action) {
      if (card.rank === ctx.options.wildRank) return ctx.options.suits.includes(action.payload.suit) || "Choisis la couleur demandée.";
      const top = ctx.api(ctx.options.cards).top();
      if (!top) return true;
      const suit = ctx.slice.declaredSuit ?? top.suit;
      return card.suit === suit || card.rank === top.rank || "Il faut la même couleur ou la même valeur.";
    },
    "cards.playVariants"(ctx, card) {
      return card.rank === ctx.options.wildRank ? ctx.options.suits.map((suit) => ({ card: card.id, suit })) : undefined;
    },
    // IA simple : jouer plutôt que piocher, garder les jokers pour la fin.
    "ai.choose"(ctx, player, actions) {
      const plays = actions.filter((a) => a.type.endsWith(".play"));
      const cards = ctx.api(ctx.options.cards);
      const normal = plays.filter((a) => cards.card(a.payload.card).rank !== ctx.options.wildRank);
      if (normal.length) return normal[0];
      if (plays.length) {
        const counts = {};
        for (const c of cards.hand(player)) counts[c.suit] = (counts[c.suit] || 0) + 1;
        return plays.sort((a, b) => (counts[b.payload.suit] || 0) - (counts[a.payload.suit] || 0))[0];
      }
      return actions.find((a) => a.type.endsWith(".draw")) || actions[0];
    },
  },
  on: {
    "cards.played"(ctx, ev) {
      ctx.slice.declaredSuit = ev.card.rank === ctx.options.wildRank ? ev.payload.suit : null;
    },
  },
  actions: {
    pass: {
      validate(ctx) {
        const cards = ctx.api(ctx.options.cards);
        return cards.drawnThisTurn() > 0 || !cards.canDraw() ? null : "Pioche d'abord une carte.";
      },
      apply(ctx, { player }) {
        ctx.emit("shedding.passed", { player });
        ctx.endTurn();
      },
      enumerate: () => [{}],
    },
  },
};
