// Questions et réponses à choix multiples.
//
// Options
// - bank           : liste de questions { id, q, choices, answer, theme? }, ou une référence
//                    "$content:<id>" résolue par la factory.
// - count          : nombre de questions tirées (null = toutes).
// - shuffle, shuffleChoices : ordre aléatoire des questions et des propositions.
// - mode           : "all" (tout le monde répond à chaque question, sans tour) | "turns".
// - points         : points d'une bonne réponse.
// - speedBonus     : points supplémentaires maximum, proportionnels au temps restant.
// - score, timer   : ids des composants score et chronomètre (facultatifs).
export default {
  type: "questions",
  defaults: { bank: [], count: null, shuffle: true, shuffleChoices: true, mode: "all", points: 1, speedBonus: 0, score: "score", timer: null },
  validateOptions(o) {
    if (!Array.isArray(o.bank) || !o.bank.length) return ["bank doit contenir au moins une question"];
    const bad = o.bank.find((q) => !Array.isArray(q.choices) || q.choices.length < 2 || !Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.choices.length);
    if (bad) return [`question mal formée : ${bad.id ?? JSON.stringify(bad.q)}`];
    return ["all", "turns"].includes(o.mode) ? [] : ["mode doit valoir all ou turns"];
  },
  setup(ctx) {
    const o = ctx.options;
    let bank = o.shuffle ? ctx.rng.shuffle(o.bank) : [...o.bank];
    if (o.count) bank = bank.slice(0, o.count);
    const deck = bank.map((item) => {
      const order = o.shuffleChoices ? ctx.rng.shuffle(item.choices.map((_, i) => i)) : item.choices.map((_, i) => i);
      return { id: item.id, q: item.q, theme: item.theme ?? null, choices: order.map((i) => item.choices[i]), answer: order.indexOf(item.answer) };
    });
    return { deck, index: 0, answers: {}, history: [], done: false };
  },
  actions: {
    answer: {
      turn: (ctx) => ctx.options.mode === "turns",
      validate(ctx, { player, payload }) {
        const s = ctx.slice;
        if (s.done) return "Il n'y a plus de question.";
        if (payload.q !== undefined && payload.q !== s.index) return "Cette question est déjà passée.";
        if (player in s.answers) return "Tu as déjà répondu à cette question.";
        const n = s.deck[s.index].choices.length;
        return Number.isInteger(payload.choice) && payload.choice >= 0 && payload.choice < n ? null : "Choix invalide.";
      },
      apply(ctx, { player, payload }) {
        const s = ctx.slice;
        const item = s.deck[s.index];
        const correct = payload.choice === item.answer;
        s.answers[player] = { choice: payload.choice, correct };
        if (correct && ctx.has(ctx.options.score)) {
          const bonus = ctx.options.timer && ctx.has(ctx.options.timer) ? Math.round(ctx.options.speedBonus * ctx.api(ctx.options.timer).fractionLeft()) : 0;
          ctx.api(ctx.options.score).add(player, ctx.options.points + bonus);
        }
        ctx.emit("questions.answered", { player, correct });
        if (ctx.options.mode === "turns") {
          next(ctx);
          ctx.endTurn();
        } else if (ctx.players.every((p) => p in s.answers)) next(ctx);
      },
      enumerate(ctx) {
        const s = ctx.slice;
        return s.done ? [] : s.deck[s.index].choices.map((_, choice) => ({ choice, q: s.index }));
      },
    },
  },
  on: {
    "timer.expired": (ctx) => { if (!ctx.slice.done) next(ctx); },
  },
  api: (ctx) => ({
    done: () => ctx.slice.done,
    index: () => ctx.slice.index,
    total: () => ctx.slice.deck.length,
  }),
  view(ctx, viewer) {
    const s = ctx.slice;
    const item = s.deck[s.index];
    const last = s.history.at(-1) || null;
    return {
      index: s.index,
      total: s.deck.length,
      done: s.done,
      current: s.done ? null : { q: item.q, theme: item.theme, choices: item.choices },
      answered: Object.keys(s.answers),
      mine: s.answers[viewer] ? { choice: s.answers[viewer].choice } : null,
      // La bonne réponse n'est révélée qu'une fois la question passée.
      previous: last && { q: last.q, choices: last.choices, answer: last.answer, results: last.results },
    };
  },
};

function next(ctx) {
  const s = ctx.slice;
  const item = s.deck[s.index];
  s.history.push({ q: item.q, choices: item.choices, answer: item.answer, results: Object.fromEntries(Object.entries(s.answers).map(([p, a]) => [p, a.correct])) });
  s.answers = {};
  s.index++;
  if (s.index >= s.deck.length) {
    s.done = true;
    ctx.emit("questions.exhausted", {});
  } else ctx.emit("questions.next", { index: s.index });
}
