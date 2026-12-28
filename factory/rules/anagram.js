// Règle « anagrammes » : remettre dans l'ordre les lettres mélangées d'un mot, avant la
// fin du chrono. Chaque joueur reçoit un nouveau mot à son tour ; les lettres sont des
// tuiles à toucher (composant entry, une tuile ne sert qu'une fois).
// Points : `points` par mot trouvé, plus un bonus proportionnel au temps restant.
//
// Options : words, entry, score, timer (ids), points, speedBonus.
import { scramble } from "../generators/index.js";

export default {
  type: "rule.anagram",
  defaults: { words: "words", entry: "entry", score: "score", timer: "timer", points: 5, speedBonus: 5 },
  setup: () => ({ word: null, tiles: [], solvedBy: null, history: [], finished: false }),
  on: {
    "turn.start"(ctx) {
      const s = ctx.slice;
      const word = ctx.api(ctx.options.words).draw();
      if (!word) { s.finished = true; s.word = null; s.tiles = []; return; }
      s.word = word;
      s.tiles = scramble(ctx.rng, word.letters);
    },
    "timer.expired"(ctx) {
      const s = ctx.slice;
      if (s.word) s.history.push({ text: s.word.text, player: ctx.current(), solved: false });
      s.word = null;
    },
    "entry.submitted"(ctx, { player, value }) {
      const s = ctx.slice;
      if (!s.word) return;
      const answer = value.map((i) => s.tiles[Number(i)]).join("");
      if (answer === s.word.letters.join("")) {
        const bonus = ctx.has(ctx.options.timer) ? Math.round(ctx.options.speedBonus * ctx.api(ctx.options.timer).fractionLeft()) : 0;
        ctx.api(ctx.options.score).add(player, ctx.options.points + bonus);
        s.history.push({ text: s.word.text, player, solved: true });
        s.word = null;
        ctx.endTurn();
      } else ctx.emit("anagram.wrong", { player });
    },
  },
  actions: {
    pass: {
      validate: (ctx) => (ctx.slice.word ? null : "error.anagram.none"),
      apply(ctx, { player }) {
        const s = ctx.slice;
        s.history.push({ text: s.word.text, player, solved: false });
        s.word = null;
        ctx.endTurn();
      },
      enumerate: () => [{}],
    },
  },
  policies: {
    // Tuiles : une tuile déjà posée dans la réponse ne peut pas resservir.
    "entry.keys"(ctx, player, draft) {
      return ctx.slice.tiles.map((letter, i) => ({ key: String(i), label: letter, disabled: draft.includes(String(i)) }));
    },
    "entry.check": (ctx) => (ctx.slice.word ? null : "error.anagram.none"),
    "ai.choose"(ctx, player, actions, settings = {}) {
      const s = ctx.slice;
      const pass = actions.find((a) => a.type.endsWith(".pass"));
      if (!s.word) return null;
      const draft = ctx.api(ctx.options.entry).draft(player);
      if (draft.length === 0 && settings.random && settings.random.float() > (settings.accuracy ?? 1)) return pass;
      if (draft.length === s.word.letters.length) return actions.find((a) => a.type.endsWith(".submit")) ?? pass;
      const wanted = s.word.letters[draft.length];
      const tile = s.tiles.findIndex((l, i) => l === wanted && !draft.includes(String(i)));
      return actions.find((a) => a.type.endsWith(".key") && a.payload.key === String(tile)) ?? pass;
    },
  },
  api: (ctx) => ({ finished: () => ctx.slice.finished }),
  view: (ctx) => ({
    active: Boolean(ctx.slice.word),
    theme: ctx.slice.word?.theme ?? null,
    size: ctx.slice.tiles.length,
    last: ctx.slice.history.at(-1) ?? null,
  }),
};
