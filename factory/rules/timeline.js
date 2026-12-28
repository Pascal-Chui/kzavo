// Règle « frise chronologique » : chaque joueur a sa frise, commencée avec un événement daté.
// À son tour, il reçoit un événement sans date et choisit où le placer. Bien placé, l'événement
// rejoint sa frise ; mal placé, il est défaussé et sa date révélée.
// Le premier à `goal` événements gagne. Seul, on a droit à `lives` erreurs au plus.
//
// Contenu : [{ id, year }] ; textes dans la section `questions` des catalogues (clé `q`).
// Options : bank ("$content:frise"), goal, lives (null = sans limite), score.
// Les vies ne comptent que pour un joueur seul (à plusieurs, la pioche fixe la fin).
const lives = (ctx) => (ctx.players.length === 1 ? ctx.options.lives : null);
const fits = (line, slot, year) => (slot === 0 || line[slot - 1].year <= year) && (slot === line.length || year <= line[slot].year);

export default {
  type: "rule.timeline",
  defaults: { bank: [], goal: 6, lives: null, score: "score" },
  validateOptions: (o) => (Array.isArray(o.bank) && o.bank.length >= 12 && o.bank.every((e) => typeof e.id === "string" && Number.isInteger(e.year)) ? [] : ["bank : au moins 12 événements { id, year }"]), // message développeur
  setup(ctx) {
    const deck = ctx.rng.shuffle(ctx.options.bank).map(({ id, year }) => ({ id, year }));
    const lines = Object.fromEntries(ctx.players.map((p) => [p, [deck.shift()]]));
    return { deck, lines, current: deck.shift(), errors: 0, last: null, winner: null, over: false };
  },
  actions: {
    place: {
      validate(ctx, { player, payload: { slot } }) {
        if (ctx.slice.over) return "error.puzzle.over";
        return Number.isInteger(slot) && slot >= 0 && slot <= ctx.slice.lines[player].length ? null : "error.timeline.slot";
      },
      apply(ctx, { player, payload: { slot } }) {
        const s = ctx.slice;
        const line = s.lines[player];
        const card = s.current;
        const correct = fits(line, slot, card.year);
        s.last = { player, id: card.id, year: card.year, correct };
        if (correct) {
          line.splice(slot, 0, card);
          if (ctx.has(ctx.options.score)) ctx.api(ctx.options.score).add(player, 1);
        } else s.errors++;
        ctx.emit("timeline.placed", { player, correct });
        if (line.length >= ctx.options.goal) { s.winner = player; s.over = true; }
        else if (lives(ctx) !== null && s.errors > lives(ctx)) s.over = true;
        else if (!s.deck.length) s.over = true;
        else s.current = s.deck.shift();
        ctx.endTurn();
      },
      enumerate: (ctx, player) => (ctx.slice.over ? [] : [...Array(ctx.slice.lines[player].length + 1).keys()].map((slot) => ({ slot }))),
    },
  },
  policies: {
    // IA : connaît la date avec une probabilité `skill`, sinon place l'événement une case à côté.
    "ai.choose"(ctx, player, actions, settings = {}) {
      const s = ctx.slice;
      const line = s.lines[player];
      const right = actions.filter((a) => fits(line, a.payload.slot, s.current.year));
      if (right.length && settings.random.float() < (settings.skill ?? 0.6)) return settings.random.pick(right);
      return settings.random.pick(actions);
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.over,
    outcome() {
      const s = ctx.slice;
      if (s.winner) return { winners: [s.winner] };
      // Pioche vide ou plus de vies : la plus longue frise l'emporte (en solo, défaite).
      if (ctx.players.length === 1) return { winners: [], draw: false };
      const best = Math.max(...ctx.players.map((p) => s.lines[p].length));
      const top = ctx.players.filter((p) => s.lines[p].length === best);
      return { winners: top, draw: top.length > 1 };
    },
  }),
  view(ctx) {
    const s = ctx.slice;
    return {
      lines: s.lines,
      current: s.over ? null : { id: s.current.id },
      last: s.last,
      goal: ctx.options.goal,
      lives: lives(ctx),
      errors: s.errors,
      left: s.deck.length,
      winner: s.winner,
      over: s.over,
    };
  },
};
