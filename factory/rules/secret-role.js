// Règle « rôle secret » (famille de l'intrus) : tous les joueurs reçoivent le même mot
// secret, sauf l'intrus qui ne connaît que le thème. Chacun à son tour donne un indice à
// voix haute ; puis tout le monde vote pour démasquer l'intrus.
//
// Phases : reveal (chacun regarde son rôle, l'appareil passe de main en main)
//          → talk (on parle, hors écran) → vote (vote secret, chacun son tour) → fin.
// Résultat : si l'intrus a strictement le plus de voix, les autres gagnent ; sinon
// l'intrus gagne.
//
// Options : words (id).
export default {
  type: "rule.secret-role",
  defaults: { words: "words" },
  setup(ctx) {
    const word = ctx.api(ctx.options.words).draw();
    return { phase: "reveal", seen: [], word: { text: word.text, theme: word.theme }, intruder: ctx.rng.pick(ctx.players), votes: {}, finished: false };
  },
  actions: {
    seen: {
      validate: (ctx) => (ctx.slice.phase === "reveal" ? null : "error.role.phase"),
      apply(ctx, { player }) {
        const s = ctx.slice;
        s.seen.push(player);
        if (s.seen.length === ctx.players.length) s.phase = "talk";
        ctx.endTurn();
      },
      enumerate: (ctx) => (ctx.slice.phase === "reveal" ? [{}] : []),
    },
    vote: {
      turn: (ctx) => ctx.slice.phase !== "talk",
      validate(ctx, { player, payload }) {
        const s = ctx.slice;
        if (s.phase === "talk" && payload.target === undefined) return null; // « passer au vote »
        if (s.phase !== "vote") return "error.role.phase";
        if (!ctx.players.includes(payload.target)) return "error.UNKNOWN_PLAYER";
        return payload.target === player ? "error.role.self" : null;
      },
      apply(ctx, { player, payload }) {
        const s = ctx.slice;
        if (s.phase === "talk") { s.phase = "vote"; return; }
        s.votes[player] = payload.target;
        if (Object.keys(s.votes).length === ctx.players.length) s.finished = true;
        else ctx.endTurn();
      },
      enumerate(ctx, player) {
        const s = ctx.slice;
        if (s.phase === "talk") return [{}];
        return s.phase === "vote" ? ctx.players.filter((p) => p !== player).map((target) => ({ target })) : [];
      },
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.finished,
    outcome() {
      const { votes, intruder } = ctx.slice;
      const count = {};
      for (const target of Object.values(votes)) count[target] = (count[target] || 0) + 1;
      const best = Math.max(...Object.values(count));
      const caught = count[intruder] === best && Object.values(count).filter((n) => n === best).length === 1;
      return caught ? { winners: ctx.players.filter((p) => p !== intruder) } : { winners: [intruder] };
    },
  }),
  view(ctx, viewer) {
    const s = ctx.slice;
    const mine = s.phase === "reveal" && viewer === ctx.current();
    return {
      phase: s.phase,
      // Écran secret : à plusieurs sur un appareil, on le passe de main en main.
      secret: s.phase === "reveal" || s.phase === "vote",
      role: mine ? (viewer === s.intruder ? { intruder: true, theme: s.word.theme } : { intruder: false, word: s.word.text, theme: s.word.theme }) : null,
      voted: Object.keys(s.votes),
      result: s.finished ? { intruder: s.intruder, word: s.word.text, votes: s.votes } : null,
    };
  },
};
