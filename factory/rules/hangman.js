// Règle « pendu » : deviner un mot lettre par lettre avant d'épuiser ses erreurs.
// Le mot vient du générateur de mots (composant words), la lettre du clavier (entry).
//
// À plusieurs, chacun propose une lettre à son tour : une bonne lettre rapporte un point
// par occurrence et l'on rejoue ; une mauvaise lettre compte une erreur et passe la main.
// Trouver la dernière lettre rapporte `bonus`. La partie enchaîne `rounds` mots.
// En solo, on gagne si l'on trouve la majorité des mots.
//
// Options : words, entry, score (ids), maxErrors, rounds, bonus.
export default {
  type: "rule.hangman",
  defaults: { words: "words", entry: "entry", score: "score", maxErrors: 7, rounds: 1, bonus: 3 },
  setup(ctx) {
    const s = { round: 0, word: null, guessed: [], errors: 0, solved: 0, history: [], finished: false };
    nextWord(ctx, s);
    return s;
  },
  policies: {
    "entry.keys"(ctx) {
      const s = ctx.slice;
      return ctx.api(ctx.options.words).alphabet().map((key) => ({
        key,
        disabled: !s.word || s.guessed.includes(key),
        state: s.word && s.guessed.includes(key) ? (s.word.letters.includes(key) ? "correct" : "absent") : null,
      }));
    },
    // IA : les lettres les plus fréquentes de la langue d'abord ; en mode « skill », une
    // part de hasard (accuracy).
    "ai.choose"(ctx, player, actions, settings = {}) {
      const keys = actions.filter((a) => a.type.endsWith(".key"));
      if (!keys.length) return null;
      if (settings.random && settings.random.float() > (settings.accuracy ?? 1)) return settings.random.pick(keys);
      for (const letter of ctx.api(ctx.options.words).frequency()) {
        const action = keys.find((a) => a.payload.key === letter);
        if (action) return action;
      }
      return keys[0];
    },
  },
  on: {
    "entry.submitted"(ctx, { player, value }) {
      const s = ctx.slice;
      const letter = value[0];
      if (s.finished || !letter) return;
      s.guessed.push(letter);
      const hits = s.word.letters.filter((l) => l === letter).length;
      if (hits) {
        ctx.api(ctx.options.score).add(player, hits);
        if (s.word.letters.every((l) => s.guessed.includes(l))) {
          ctx.api(ctx.options.score).add(player, ctx.options.bonus);
          s.solved++;
          endWord(ctx, s, true, player);
        }
      } else {
        s.errors++;
        if (s.errors >= ctx.options.maxErrors) endWord(ctx, s, false, null);
        else ctx.endTurn();
      }
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.finished,
    outcome() {
      if (ctx.players.length > 1) return null;
      return ctx.slice.solved * 2 > ctx.slice.round ? { winners: [ctx.players[0]] } : { winners: [], draw: false };
    },
  }),
  view(ctx) {
    const s = ctx.slice;
    const w = s.word;
    return {
      round: s.round,
      rounds: ctx.options.rounds,
      theme: w?.theme ?? null,
      // Le mot reste caché : seules les lettres trouvées sont visibles.
      pattern: w ? w.letters.map((l) => (s.guessed.includes(l) ? l : null)) : [],
      errors: s.errors,
      maxErrors: ctx.options.maxErrors,
      missed: s.guessed.filter((l) => w && !w.letters.includes(l)),
      last: s.history.at(-1) ?? null,
    };
  },
};

function nextWord(ctx, s) {
  const word = s.round < ctx.options.rounds ? ctx.api(ctx.options.words).draw() : null;
  if (!word) { s.finished = true; s.word = null; return; }
  s.round++;
  Object.assign(s, { word, guessed: [], errors: 0 });
}

function endWord(ctx, s, solved, player) {
  s.history.push({ text: s.word.text, solved, player });
  ctx.emit("hangman.word", { solved, player });
  nextWord(ctx, s);
  if (!s.finished) ctx.endTurn();
}
