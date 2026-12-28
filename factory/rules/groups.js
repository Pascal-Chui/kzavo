// Règle « groupes de mots » : seize mots cachent quatre groupes de quatre. Le joueur
// sélectionne quatre mots et valide ; un groupe juste est révélé, une erreur est comptée.
// La partie est perdue au-delà de `mistakes` erreurs.
//
// Contenu (par langue) : [{ id, label, level (1 facile → 3 difficile), words: [≥ 4 mots] }].
// Les groupes et les mots sont écrits pour chaque langue (jeux de mots compris), pas traduits.
//
// Options : bank ("$content:groups-{lang}"), groups (4), size (4), levels (niveaux tirés),
// mistakes (4), points (par erreur évitée), score.
export default {
  type: "rule.groups",
  defaults: { bank: [], groups: 4, size: 4, levels: [1, 2, 3], mistakes: 4, points: 25, score: "score" },
  validateOptions(o) {
    if (!Array.isArray(o.bank) || o.bank.length < o.groups) return ["bank : pas assez de groupes"]; // message développeur
    return o.bank.every((g) => Array.isArray(g.words) && g.words.length >= o.size) ? [] : ["bank : groupe trop petit"]; // message développeur
  },
  setup(ctx) {
    const { bank, groups, size, levels } = ctx.options;
    const norm = (w) => w.toLocaleLowerCase();
    for (let attempt = 0; attempt < 200; attempt++) {
      const pool = ctx.rng.shuffle(bank.filter((g) => levels.includes(g.level)));
      const chosen = [];
      const used = new Set();
      for (const g of pool) {
        if (chosen.length === groups) break;
        // Un mot affiché ne doit appartenir qu'à un seul des groupes choisis.
        if (g.words.some((w) => used.has(norm(w)))) continue;
        const words = ctx.rng.shuffle(g.words).slice(0, size);
        if (chosen.some((c) => bank.find((b) => b.id === c.id).words.some((w) => words.map(norm).includes(norm(w))))) continue;
        words.forEach((w) => used.add(norm(w)));
        chosen.push({ id: g.id, label: g.label, level: g.level, words });
      }
      if (chosen.length === groups) {
        chosen.sort((a, b) => a.level - b.level);
        const words = ctx.rng.shuffle(chosen.flatMap((g) => g.words));
        return { groups: chosen, words, selected: [], found: [], mistakes: 0, near: false, last: null, over: false };
      }
    }
    throw new Error("groups : banque insuffisante"); // message développeur
  },
  actions: {
    toggle: {
      validate(ctx, { payload: { word } }) {
        const s = ctx.slice;
        if (s.over) return "error.puzzle.over";
        if (!s.words.includes(word) || s.found.some((k) => s.groups[k].words.includes(word))) return "error.groups.word";
        return s.selected.length >= ctx.options.size && !s.selected.includes(word) ? "error.groups.full" : null;
      },
      apply(ctx, { payload: { word } }) {
        const s = ctx.slice;
        const at = s.selected.indexOf(word);
        if (at >= 0) s.selected.splice(at, 1); else s.selected.push(word);
      },
      enumerate: (ctx) => (ctx.slice.over ? [] : remaining(ctx.slice).filter((w) => ctx.slice.selected.includes(w) || ctx.slice.selected.length < ctx.options.size).map((word) => ({ word }))),
    },
    submit: {
      validate: (ctx) => (ctx.slice.over ? "error.puzzle.over" : ctx.slice.selected.length === ctx.options.size ? null : "error.groups.count"),
      apply(ctx, { player }) {
        const s = ctx.slice;
        const hits = s.groups.map((g) => g.words.filter((w) => s.selected.includes(w)).length);
        const k = hits.indexOf(ctx.options.size);
        if (k >= 0) {
          s.found.push(k);
          s.last = { found: k };
          s.selected = [];
          ctx.emit("groups.found", { group: k });
          if (s.found.length === s.groups.length) {
            s.over = true;
            if (ctx.has(ctx.options.score)) ctx.api(ctx.options.score).add(player, ctx.options.points * (ctx.options.mistakes - s.mistakes + 1));
          }
        } else {
          s.mistakes++;
          // « À un mot près » : trois des quatre mots vont ensemble.
          s.last = { wrong: true, near: Math.max(...hits) === ctx.options.size - 1 };
          if (s.mistakes >= ctx.options.mistakes) s.over = true;
        }
      },
      enumerate: (ctx) => (!ctx.slice.over && ctx.slice.selected.length === ctx.options.size ? [{}] : []),
    },
    clear: {
      apply: (ctx) => { ctx.slice.selected = []; },
      enumerate: (ctx) => (!ctx.slice.over && ctx.slice.selected.length ? [{}] : []),
    },
    shuffle: {
      apply: (ctx) => { ctx.slice.words = ctx.rng.shuffle(ctx.slice.words); },
      enumerate: (ctx) => (ctx.slice.over ? [] : [{}]),
    },
  },
  policies: {
    // IA (tests et démonstration) : connaît les groupes ; `noise` = part de choix au hasard.
    "ai.choose"(ctx, player, actions, settings = {}) {
      const s = ctx.slice;
      const find = (type, test = () => true) => actions.find((a) => a.type.endsWith(`.${type}`) && test(a.payload));
      if (s.selected.length === ctx.options.size) return find("submit");
      if (settings.noise && settings.random?.float() < settings.noise) return settings.random.pick(actions.filter((a) => a.type.endsWith(".toggle")));
      const target = s.groups.findIndex((g, k) => !s.found.includes(k));
      const wanted = s.groups[target].words;
      const wrong = s.selected.find((w) => !wanted.includes(w));
      if (wrong) return find("toggle", (p) => p.word === wrong);
      return find("toggle", (p) => wanted.includes(p.word) && !s.selected.includes(p.word));
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.over,
    outcome: () => (ctx.slice.found.length === ctx.slice.groups.length ? { winners: [...ctx.players] } : { winners: [], draw: false }),
  }),
  view(ctx) {
    const s = ctx.slice;
    return {
      words: remaining(s),
      selected: s.selected,
      found: s.found.map((k) => s.groups[k]),
      // Les groupes non trouvés ne sont montrés qu'à la fin.
      missed: s.over ? s.groups.filter((_, k) => !s.found.includes(k)) : [],
      mistakes: s.mistakes,
      allowed: ctx.options.mistakes,
      size: ctx.options.size,
      last: s.last,
      over: s.over,
    };
  },
};

const remaining = (s) => s.words.filter((w) => !s.found.some((k) => s.groups[k].words.includes(w)));
