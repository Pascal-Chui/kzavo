// Règle « course de frappe » : à son tour, le joueur a un temps limité pour taper le plus
// de mots possible, un par un. Chaque mot juste rapporte autant de points que de lettres.
// Les accents et les majuscules sont facultatifs. On peut passer un mot trop difficile.
//
// Il faut les composants « turns » et « realtime ». La banque de mots dépend de la langue
// (thèmes du composant words) : les mots ont du sens dans chaque langue.
//
// Options
// - bank    : banque { themes: { id: [mots] } } ;
// - minLen, maxLen : longueur des mots tirés ;
// - ms      : durée d'un tour (ms) ; rounds : tours par joueur ;
// - score, realtime : ids des composants.
export const fold = (text) => String(text).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

function pool(o) {
  const all = Object.values(o.bank?.themes ?? {}).flat();
  return [...new Set(all.filter((w) => !/[\s-]/.test(w) && [...w].length >= o.minLen && [...w].length <= o.maxLen))];
}

function nextWord(ctx) {
  const s = ctx.slice;
  const list = pool(ctx.options);
  let word = ctx.rng.pick(list);
  if (list.length > 1 && word === s.word) word = ctx.rng.pick(list);
  s.word = word;
  s.shownAt = ctx.now;
}

export default {
  type: "rule.typing",
  defaults: { bank: null, minLen: 3, maxLen: 9, ms: 30000, rounds: 1, score: "score", realtime: "realtime", turns: "turns" },
  validateOptions(o) {
    const errors = [];
    if (pool(o).length < 10) errors.push("bank : au moins 10 mots utilisables"); // message développeur
    if (!(o.ms >= 5000)) errors.push("ms : au moins 5000"); // message développeur
    if (!Number.isInteger(o.rounds) || o.rounds < 1) errors.push("rounds : entier ≥ 1"); // message développeur
    return errors;
  },
  setup: () => ({ phase: "ready", word: null, shownAt: 0, endsAt: 0, played: 0, typed: {}, last: null, over: false, readyAt: 0 }),
  actions: {
    go: {
      validate: (ctx) => (ctx.slice.phase === "ready" && !ctx.slice.over ? null : "error.typing.notNow"),
      apply(ctx) {
        const s = ctx.slice;
        s.phase = "run";
        s.endsAt = ctx.now + ctx.options.ms;
        nextWord(ctx);
      },
      enumerate: (ctx) => (ctx.slice.phase === "ready" && !ctx.slice.over ? [{}] : []),
    },
    type: {
      validate(ctx, { payload: { text } }) {
        const s = ctx.slice;
        if (s.phase !== "run") return "error.typing.notNow";
        return fold(text) === fold(s.word) ? null : "error.typing.wrong";
      },
      apply(ctx, { player }) {
        const s = ctx.slice;
        const points = [...s.word].length;
        if (ctx.has(ctx.options.score)) ctx.api(ctx.options.score).add(player, points);
        (s.typed[player] ??= []).push(s.word);
        ctx.emit("typing.word", { player, points });
        nextWord(ctx);
      },
      // Pour l'IA et les tests : la seule réponse juste est le mot affiché.
      enumerate: (ctx) => (ctx.slice.phase === "run" ? [{ text: ctx.slice.word }] : []),
    },
    skip: {
      validate: (ctx) => (ctx.slice.phase === "run" ? null : "error.typing.notNow"),
      apply: (ctx) => nextWord(ctx),
      enumerate: (ctx) => (ctx.slice.phase === "run" ? [{}] : []),
    },
  },
  on: {
    "turn.start"(ctx) {
      const s = ctx.slice;
      if (s.over) return;
      s.phase = "ready";
      s.word = null;
      s.readyAt = ctx.now;
    },
    clock(ctx) {
      const s = ctx.slice;
      if (s.phase !== "run" || ctx.now < s.endsAt) return;
      const player = ctx.api(ctx.options.turns).current();
      s.last = { player, words: (s.typed[player] ?? []).length };
      s.played++;
      s.phase = "done";
      if (s.played >= ctx.options.rounds * ctx.players.length) s.over = true;
      ctx.endTurn();
    },
  },
  policies: {
    // IA : elle tape à une vitesse fixe (cpm : caractères par minute) et passe parfois un mot.
    "ai.choose"(ctx, player, actions, settings = {}) {
      const s = ctx.slice;
      const rt = ctx.api(ctx.options.realtime);
      const find = (verb) => actions.find((a) => a.type.endsWith(`.${verb}`));
      if (s.phase === "ready") return rt.ready(player, s.readyAt, "go") ? find("go") ?? false : false;
      if (s.phase !== "run") return false;
      const msPerChar = 60000 / (settings.cpm ?? 150);
      if (ctx.now < s.shownAt + 400 + [...s.word].length * msPerChar) return false;
      return rt.chance(player, s.shownAt, s.word) < (settings.accuracy ?? 0.9) ? find("type") : find("skip");
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.over,
  }),
  view(ctx) {
    const s = ctx.slice;
    return {
      phase: s.over ? "over" : s.phase,
      word: s.word,
      // Fin du tour en temps de la partie : le décompte s'affiche sans redessiner la saisie.
      endsAt: s.phase === "run" ? s.endsAt : null,
      seconds: Math.round(ctx.options.ms / 1000),
      counts: Object.fromEntries(Object.entries(s.typed).map(([p, list]) => [p, list.length])),
      last: s.last,
    };
  },
};
