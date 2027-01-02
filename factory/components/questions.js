// Questions et réponses à choix multiples.
// Les questions ne contiennent aucun texte : seulement un id, un nombre de propositions
// et l'index de la bonne réponse. Les textes sont dans factory/locales (section
// `questions`, clé = id), ce qui garde la réponse unique quelle que soit la langue.
//
// Options
// - bank           : liste { id, choices (nombre), answer (index), theme? }, ou une référence
//                    "$content:<id>" résolue par la factory.
// - count          : nombre de questions tirées (null = toutes).
// - shuffle, shuffleChoices : ordre aléatoire des questions et des propositions.
// - mode           : "all" (tout le monde répond à chaque question, sans tour) | "turns".
// - points         : points d'une bonne réponse.
// - speedBonus     : points supplémentaires maximum, proportionnels au temps restant.
// - score, timer   : ids des composants score et chronomètre (facultatifs).
// - generator      : { kind, ...paramètres } : questions générées au lieu d'une banque
//                    (calcul mental, suites logiques… voir generators/). L'énoncé est alors
//                    une clé de traduction avec paramètres, les propositions des nombres.
// - labels         : clés de traduction communes à toutes les questions pour les propositions
//                    (ex. ["answer.true", "answer.false"] pour Vrai ou faux) ; le catalogue ne
//                    contient alors que l'énoncé.
// - clueMs         : pour une question à indices (champ `clues` du contenu), un indice de
//                    plus s'affiche toutes les clueMs millisecondes (chrono requis).
// - clueScoring    : question à indices : les points baissent à chaque indice révélé
//                    (tous les points au 1er indice, 1/n au dernier).
// - avoid          : ids des questions des parties précédentes sur cet appareil, rendus par la
//                    page (`recent`) : avec shuffle, elles passent après les autres, les plus
//                    anciennes d'abord, pour ne pas reposer les mêmes tant qu'il en reste.
import { questionGenerators } from "../generators/index.js";

export default {
  type: "questions",
  defaults: { bank: [], count: null, shuffle: true, shuffleChoices: true, mode: "all", points: 1, speedBonus: 0, score: "score", timer: null, generator: null, labels: null, clueMs: 8000, clueScoring: false, avoid: [] },
  // Mémoire des questions déjà posées (mêmes règles que les mots de Passe-mots, voir play.js).
  recent: { option: "avoid", limit: 1500, words: (slice) => (slice.deck ?? []).slice(0, (slice.index ?? 0) + 1).map((q) => q.id) },
  pageOptions: ["avoid"],
  validateOptions(o) {
    if (o.generator) {
      if (!questionGenerators[o.generator.kind]) return [`générateur inconnu : ${o.generator.kind}`]; // message développeur
      return Number.isInteger(o.count) && o.count > 0 ? [] : ["count est requis avec un générateur"]; // message développeur
    }
    if (!Array.isArray(o.bank) || !o.bank.length) return ["bank doit contenir au moins une question"]; // message développeur
    const bad = o.bank.find((q) => typeof q.id !== "string" || !Number.isInteger(q.choices) || q.choices < 2 || !Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.choices);
    if (bad) return [`question mal formée : ${bad.id ?? JSON.stringify(bad)}`]; // message développeur
    if (o.labels && (!Array.isArray(o.labels) || o.bank.some((q) => q.choices !== o.labels.length))) return ["labels : une clé par proposition"]; // message développeur
    if (!Array.isArray(o.avoid) || o.avoid.some((id) => typeof id !== "string")) return ["avoid : liste d'ids de questions"]; // message développeur
    return ["all", "turns"].includes(o.mode) ? [] : ["mode doit valoir all ou turns"];
  },
  setup(ctx) {
    const o = ctx.options;
    if (o.generator) {
      const { kind, ...params } = o.generator;
      const deck = Array.from({ length: o.count }, (_, i) => {
        const g = questionGenerators[kind](ctx.rng, params);
        return { id: `${kind}-${i + 1}`, theme: null, prompt: g.prompt, labels: g.labels, choices: g.labels.map((_, k) => k), answer: g.answer };
      });
      return { deck, index: 0, answers: {}, history: [], done: false };
    }
    let bank = o.shuffle ? ctx.rng.shuffle(o.bank) : [...o.bank];
    if (o.shuffle && o.avoid.length) {
      const seen = new Map(o.avoid.map((id, i) => [id, i]));
      bank = [...bank.filter((q) => !seen.has(q.id)), ...bank.filter((q) => seen.has(q.id)).sort((a, b) => seen.get(a.id) - seen.get(b.id))];
    }
    if (o.count) bank = bank.slice(0, o.count);
    // choices : indices d'origine des propositions, dans l'ordre affiché.
    const deck = bank.map((item) => {
      const original = [...Array(item.choices).keys()];
      const order = o.shuffleChoices ? ctx.rng.shuffle(original) : original;
      return { id: item.id, theme: item.theme ?? null, choices: order, answer: order.indexOf(item.answer), clues: item.clues ?? null, labelKeys: o.labels ?? null };
    });
    return { deck, index: 0, answers: {}, history: [], done: false };
  },
  actions: {
    answer: {
      turn: (ctx) => ctx.options.mode === "turns",
      validate(ctx, { player, payload }) {
        const s = ctx.slice;
        if (s.done) return "error.questions.none";
        if (payload.q !== undefined && payload.q !== s.index) return "error.questions.past";
        if (player in s.answers) return "error.questions.answered";
        const n = s.deck[s.index].choices.length;
        return Number.isInteger(payload.choice) && payload.choice >= 0 && payload.choice < n ? null : "error.questions.badChoice";
      },
      apply(ctx, { player, payload }) {
        const s = ctx.slice;
        const item = s.deck[s.index];
        const correct = payload.choice === item.answer;
        s.answers[player] = { choice: payload.choice, correct };
        if (correct && ctx.has(ctx.options.score)) {
          const bonus = ctx.options.timer && ctx.has(ctx.options.timer) ? Math.round(ctx.options.speedBonus * ctx.api(ctx.options.timer).fractionLeft()) : 0;
          const base = ctx.options.clueScoring && item.clues ? Math.round(ctx.options.points * (item.clues - revealed(ctx, item) + 1) / item.clues) : ctx.options.points;
          ctx.api(ctx.options.score).add(player, base + bonus);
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
  policies: {
    // IA d'une question à indices notée de façon dégressive : elle attend d'avoir assez
    // d'indices (plus tôt si elle est forte), puis répond juste avec la probabilité `accuracy`.
    // Seuil fixe par question et par joueur : l'IA ne change pas d'avis d'un instant à l'autre.
    "ai.choose"(ctx, player, actions, settings = {}) {
      const s = ctx.slice;
      const item = s.done ? null : s.deck[s.index];
      if (!item) return undefined;
      const accuracy = settings.accuracy ?? 0.6;
      const random = settings.random;
      // Question simple : même comportement que la stratégie « skill ».
      if (!ctx.options.clueScoring || !item.clues) {
        if (!random) return undefined;
        return random.float() < accuracy ? actions.find((a) => a.payload.choice === item.answer) ?? undefined : random.pick(actions);
      }
      let h = s.index * 31;
      for (const ch of player) h = (h * 33 + ch.charCodeAt(0)) % 9973;
      const wait = Math.min(item.clues, Math.max(2, Math.round(9 - accuracy * 6)) + (h % 3));
      if (revealed(ctx, item) < wait) return false;
      if (!random || random.float() < accuracy) return actions.find((a) => a.payload.choice === item.answer) ?? undefined;
      return random.pick(actions);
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
      current: s.done ? null : { id: item.id, theme: item.theme, choices: item.choices, prompt: item.prompt ?? null, labels: item.labels ?? null, labelKeys: item.labelKeys ?? null, clues: item.clues ? revealed(ctx, item) : null },
      answered: Object.keys(s.answers),
      mine: s.answers[viewer] ? { choice: s.answers[viewer].choice } : null,
      // La bonne réponse n'est révélée qu'une fois la question passée.
      previous: last && { id: last.id, choices: last.choices, answer: last.answer, results: last.results, labels: last.labels ?? null, labelKeys: last.labelKeys ?? null },
    };
  },
};

// Indices déjà visibles d'une question à indices : un de plus toutes les clueMs.
function revealed(ctx, item) {
  const timer = ctx.options.timer && ctx.has(ctx.options.timer) ? ctx.api(ctx.options.timer) : null;
  if (!timer || !timer.running()) return 1;
  const elapsed = (1 - timer.fractionLeft()) * timer.duration();
  return Math.min(item.clues, 1 + Math.floor(elapsed / ctx.options.clueMs));
}

function next(ctx) {
  const s = ctx.slice;
  const item = s.deck[s.index];
  s.history.push({ id: item.id, choices: item.choices, answer: item.answer, labels: item.labels ?? null, labelKeys: item.labelKeys ?? null, results: Object.fromEntries(Object.entries(s.answers).map(([p, a]) => [p, a.correct])) });
  s.answers = {};
  s.index++;
  if (s.index >= s.deck.length) {
    s.done = true;
    ctx.emit("questions.exhausted", {});
  } else ctx.emit("questions.next", { index: s.index });
}
