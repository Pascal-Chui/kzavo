// Règle « mot mystère » : trouver un mot de N lettres en un nombre d'essais limité.
// Après chaque essai, chaque lettre est marquée : bien placée, présente ailleurs, absente.
// À deux, les joueurs proposent chacun leur tour sur le même mot : le premier qui trouve gagne.
//
// Options : words, entry (ids), maxTries.
export function marksFor(guess, secret) {
  const marks = guess.map((l, i) => (l === secret[i] ? "correct" : null));
  const left = {};
  secret.forEach((l, i) => { if (marks[i] !== "correct") left[l] = (left[l] || 0) + 1; });
  return marks.map((m, i) => {
    if (m) return m;
    if (left[guess[i]] > 0) { left[guess[i]]--; return "present"; }
    return "absent";
  });
}

const RANK = { correct: 3, present: 2, absent: 1 };

export default {
  type: "rule.mystery-word",
  defaults: { words: "words", entry: "entry", maxTries: 6 },
  setup(ctx) {
    const word = ctx.api(ctx.options.words).draw();
    return { secret: word.letters, text: word.text, tries: [], finished: false, winner: null };
  },
  policies: {
    "entry.keys"(ctx) {
      const best = {};
      for (const t of ctx.slice.tries) t.word.forEach((l, i) => { if (!best[l] || RANK[t.marks[i]] > RANK[best[l]]) best[l] = t.marks[i]; });
      return ctx.api(ctx.options.words).alphabet().map((key) => ({ key, state: best[key] ?? null }));
    },
    // IA : propose un mot de sa liste compatible avec tous les indices déjà obtenus.
    "ai.choose"(ctx, player, actions, settings = {}) {
      const s = ctx.slice;
      const draft = ctx.api(ctx.options.entry).draft(player);
      const submit = actions.find((a) => a.type.endsWith(".submit"));
      if (draft.length === s.secret.length) return submit ?? null;
      // Dictionnaire trié : l'ordre de la pioche (qui contient le mot secret) ne doit rien révéler.
      const pool = ctx.api(ctx.options.words).candidates().filter((w) => w.length === s.secret.length && w.startsWith(draft.join(""))).sort();
      const careless = settings.random && settings.random.float() > (settings.accuracy ?? 1);
      const options = careless ? pool : pool.filter((w) => fitsAll(s.tries, w));
      const list = options.length ? options : pool;
      const target = list[(s.tries.length * 13 + 5) % Math.max(1, list.length)];
      if (!target) return actions.find((a) => a.type.endsWith(".erase")) ?? actions[0];
      return actions.find((a) => a.type.endsWith(".key") && a.payload.key === target[draft.length]) ?? actions[0];
    },
  },
  on: {
    "entry.submitted"(ctx, { player, value }) {
      const s = ctx.slice;
      if (s.finished) return;
      const marks = marksFor(value, s.secret);
      s.tries.push({ player, word: value, marks });
      if (marks.every((m) => m === "correct")) {
        s.finished = true;
        s.winner = player;
      } else if (s.tries.length >= ctx.options.maxTries) s.finished = true;
      else ctx.endTurn();
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.finished,
    outcome: () => (ctx.slice.winner ? { winners: [ctx.slice.winner] } : ctx.players.length > 1 ? { winners: [], draw: true } : { winners: [], draw: false }),
  }),
  view: (ctx) => ({
    length: ctx.slice.secret.length,
    maxTries: ctx.options.maxTries,
    tries: ctx.slice.tries,
    // La solution n'est montrée qu'à la fin.
    solution: ctx.slice.finished ? ctx.slice.text : null,
  }),
};

function fitsAll(tries, word) {
  return tries.every((t) => marksFor(t.word, [...word]).every((m, i) => m === t.marks[i]));
}
