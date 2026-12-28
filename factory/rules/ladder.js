// Règle « quiz à paliers » : des questions de plus en plus difficiles, chacune rapporte plus
// que la précédente. À chaque question, le joueur peut répondre, utiliser un joker ou
// s'arrêter avec ses gains. Une erreur fait retomber au dernier palier atteint.
//
// Contenu : [{ id, choices, answer, level (1 → 3) }] ; textes dans la section `questions`
// des catalogues de traduction.
//
// Options
// - bank    : "$content:paliers" ;
// - steps   : niveau de chaque marche, ex. [1,1,1,1,2,2,2,2,3,3,3,3] ;
// - prizes  : points de chaque marche ;
// - safe    : marches dont les gains sont acquis (indices, à partir de 0) ;
// - jokers  : ["half", "skip"] (moitié des propositions retirée, question changée) ;
// - score   : id du composant score.
export default {
  type: "rule.ladder",
  defaults: { bank: [], steps: [1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3], prizes: [10, 20, 30, 50, 100, 150, 200, 300, 500, 750, 1000, 1500], safe: [3, 7], jokers: ["half", "skip"], score: "score" },
  validateOptions(o) {
    if (o.steps.length !== o.prizes.length) return ["steps et prizes doivent avoir la même longueur"]; // message développeur
    const need = {};
    for (const l of o.steps) need[l] = (need[l] || 0) + 1;
    const short = Object.entries(need).find(([l, n]) => o.bank.filter((q) => q.level === Number(l)).length < n + (o.jokers.includes("skip") ? 1 : 0));
    return short ? [`bank : pas assez de questions de niveau ${short[0]}`] : []; // message développeur
  },
  setup(ctx) {
    const pools = {};
    for (const q of ctx.rng.shuffle(ctx.options.bank)) (pools[q.level] ||= []).push(q);
    const s = { pools, step: 0, current: null, removed: [], jokers: [...ctx.options.jokers], over: false, won: false, stopped: false, prize: 0, last: null };
    draw(ctx, s);
    return s;
  },
  actions: {
    answer: {
      validate: (ctx, { payload: { choice } }) => (ctx.slice.over ? "error.puzzle.over" : Number.isInteger(choice) && choice >= 0 && choice < ctx.slice.current.choices.length && !ctx.slice.removed.includes(choice) ? null : "error.questions.badChoice"),
      apply(ctx, { player, payload: { choice } }) {
        const s = ctx.slice;
        const q = s.current;
        const correct = choice === q.answer;
        s.last = { id: q.id, choices: q.choices, answer: q.answer, choice, correct };
        if (correct) {
          s.step++;
          if (s.step === ctx.options.steps.length) end(ctx, player, ctx.options.prizes.at(-1), { won: true });
          else draw(ctx, s);
        } else {
          const safe = ctx.options.safe.filter((k) => k < s.step);
          end(ctx, player, safe.length ? ctx.options.prizes[Math.max(...safe)] : 0, {});
        }
      },
      enumerate: (ctx) => (ctx.slice.over ? [] : ctx.slice.current.choices.map((_, choice) => ({ choice })).filter((a) => !ctx.slice.removed.includes(a.choice))),
    },
    joker: {
      validate: (ctx, { payload: { kind } }) => (ctx.slice.over ? "error.puzzle.over" : ctx.slice.jokers.includes(kind) ? null : "error.ladder.joker"),
      apply(ctx, { payload: { kind } }) {
        const s = ctx.slice;
        s.jokers = s.jokers.filter((j) => j !== kind);
        if (kind === "half") {
          const wrong = s.current.choices.map((_, i) => i).filter((i) => i !== s.current.answer);
          s.removed = ctx.rng.shuffle(wrong).slice(0, Math.floor(s.current.choices.length / 2));
        } else draw(ctx, s);
      },
      enumerate: (ctx) => (ctx.slice.over ? [] : ctx.slice.jokers.map((kind) => ({ kind }))),
    },
    stop: {
      validate: (ctx) => (ctx.slice.over ? "error.puzzle.over" : null),
      apply: (ctx, { player }) => end(ctx, player, ctx.slice.step ? ctx.options.prizes[ctx.slice.step - 1] : 0, { stopped: true }),
      enumerate: (ctx) => (ctx.slice.over || !ctx.slice.step ? [] : [{}]),
    },
  },
  policies: {
    // IA (tests et démonstration) : connaît la réponse avec une probabilité qui baisse avec le
    // niveau (skill) ; s'arrête quand elle n'est pas sûre, après le premier palier.
    "ai.choose"(ctx, player, actions, settings = {}) {
      const s = ctx.slice;
      const level = ctx.options.steps[s.step];
      const sure = settings.random.float() < (settings.skill ?? 0.8) ** level;
      const answers = actions.filter((a) => a.type.endsWith(".answer"));
      if (sure) return answers.find((a) => a.payload.choice === s.current.answer);
      const stop = actions.find((a) => a.type.endsWith(".stop"));
      if (stop && ctx.options.safe.some((k) => k < s.step)) return stop;
      return settings.random.pick(answers);
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.over,
    outcome: () => (ctx.slice.won || ctx.slice.stopped ? { winners: [...ctx.players] } : { winners: [], draw: false }),
  }),
  view(ctx) {
    const s = ctx.slice;
    return {
      step: s.step,
      steps: ctx.options.steps.length,
      prizes: ctx.options.prizes,
      safe: ctx.options.safe,
      current: s.over ? null : { id: s.current.id, choices: s.current.choices },
      removed: s.removed,
      jokers: s.jokers,
      last: s.last,
      prize: s.prize,
      over: s.over,
      won: s.won,
      stopped: s.stopped,
    };
  },
};

// Question suivante du niveau de la marche ; propositions mélangées.
function draw(ctx, s) {
  const level = ctx.options.steps[s.step];
  const q = s.pools[level].shift();
  const order = ctx.rng.shuffle([...Array(q.choices).keys()]);
  s.current = { id: q.id, choices: order, answer: order.indexOf(q.answer) };
  s.removed = [];
}

function end(ctx, player, prize, flags) {
  const s = ctx.slice;
  Object.assign(s, { over: true, prize, won: false, stopped: false }, flags);
  if (prize && ctx.has(ctx.options.score)) ctx.api(ctx.options.score).add(player, prize);
  ctx.emit("ladder.over", { prize });
}
