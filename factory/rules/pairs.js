// Règle « paires » (famille du memory). Le joueur retourne deux cartes de la grille :
// identiques, il les gagne et rejoue ; différentes, elles restent visibles jusqu'au
// premier retournement suivant, puis se recachent, et la main passe.
//
// Options : grid, score (ids), matchBy (propriété des cartes comparée).
export default {
  type: "rule.pairs",
  defaults: { grid: "board", score: "score", matchBy: "symbol" },
  setup: () => ({ flipped: [], toHide: [], found: [] }),
  actions: {
    flip: {
      validate(ctx, { payload }) {
        const grid = ctx.api(ctx.options.grid);
        const cell = grid.get(payload.row, payload.col);
        if (!cell || !("card" in cell)) return "Il n'y a pas de carte ici.";
        const index = payload.row * grid.size().cols + payload.col;
        if (cell.faceUp && !ctx.slice.toHide.includes(index)) return "Cette carte est déjà retournée.";
        return null;
      },
      apply(ctx, { player, payload }) {
        const grid = ctx.api(ctx.options.grid);
        const { cols } = grid.size();
        for (const i of ctx.slice.toHide.splice(0)) {
          const cell = grid.cells()[i];
          if (cell) cell.faceUp = false;
        }
        const cell = grid.get(payload.row, payload.col);
        cell.faceUp = true;
        ctx.slice.flipped.push(payload.row * cols + payload.col);
        ctx.emit("pairs.flipped", { player, ...payload, card: cell.card });
        if (ctx.slice.flipped.length < 2) return;

        const [a, b] = ctx.slice.flipped.splice(0).map((i) => ({ i, cell: grid.cells()[i] }));
        const key = ctx.options.matchBy;
        if (a.cell.card[key] === b.cell.card[key]) {
          for (const { i } of [a, b]) grid.cells()[i] = null;
          ctx.slice.found.push({ player, [key]: a.cell.card[key] });
          ctx.api(ctx.options.score).add(player, 1);
          ctx.emit("pairs.matched", { player });
        } else {
          ctx.slice.toHide = [a.i, b.i];
          ctx.emit("pairs.missed", { player });
          ctx.endTurn();
        }
      },
      enumerate(ctx) {
        const { cols } = ctx.api(ctx.options.grid).size();
        return ctx.api(ctx.options.grid).cells().flatMap((cell, i) => (cell && (!cell.faceUp || ctx.slice.toHide.includes(i)) ? [{ row: Math.floor(i / cols), col: i % cols }] : []));
      },
    },
  },
  view: (ctx) => ({ found: ctx.slice.found, pending: ctx.slice.flipped.length }),
};
