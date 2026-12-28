// Règle « code secret » : retrouver une combinaison de couleurs. Après chaque essai :
// nombre de couleurs bien placées et nombre de couleurs présentes mais mal placées.
// À deux, les joueurs proposent chacun leur tour sur le même code : le premier qui
// trouve gagne. Le code vient du générateur (secretCode), la saisie du clavier de couleurs.
//
// Options : entry (id), colors (identifiants, nom affiché : color.<id>), length,
//           repeats (couleurs répétées possibles), maxTries.
import { secretCode } from "../generators/index.js";

export function score(guess, secret) {
  let exact = 0;
  const a = {}, b = {};
  guess.forEach((g, i) => {
    if (g === secret[i]) exact++;
    else { a[g] = (a[g] || 0) + 1; b[secret[i]] = (b[secret[i]] || 0) + 1; }
  });
  const near = Object.keys(a).reduce((n, k) => n + Math.min(a[k], b[k] || 0), 0);
  return { exact, near };
}

function allCodes(colors, length) {
  let list = [[]];
  for (let i = 0; i < length; i++) list = list.flatMap((code) => colors.map((c) => [...code, c]));
  return list;
}

export default {
  type: "rule.code-breaker",
  defaults: { entry: "entry", colors: ["red", "blue", "green", "yellow", "purple", "orange"], length: 4, repeats: true, maxTries: 10 },
  validateOptions: (o) => (o.repeats || o.colors.length >= o.length ? [] : ["pas assez de couleurs pour un code sans répétition"]), // message développeur
  setup: (ctx) => ({ secret: secretCode(ctx.rng, ctx.options), tries: [], finished: false, winner: null }),
  policies: {
    "entry.keys": (ctx) => ctx.options.colors.map((key) => ({ key })),
    // IA : choisit un code compatible avec toutes les réponses déjà obtenues.
    "ai.choose"(ctx, player, actions, settings = {}) {
      const s = ctx.slice;
      const draft = ctx.api(ctx.options.entry).draft(player);
      if (draft.length === ctx.options.length) return actions.find((a) => a.type.endsWith(".submit"));
      const careless = ((s.tries.length + 1) * 0.618034) % 1 > (settings.accuracy ?? 1);
      const fits = (code) => s.tries.every((t) => { const r = score(t.code, code); return r.exact === t.exact && r.near === t.near; });
      const pool = allCodes(ctx.options.colors, ctx.options.length).filter((c) => (ctx.options.repeats || new Set(c).size === c.length) && draft.every((d, i) => c[i] === d));
      const options = careless ? pool : pool.filter(fits);
      const target = (options.length ? options : pool)[(s.tries.length * 37) % Math.max(1, (options.length ? options : pool).length)];
      if (!target) return actions.find((a) => a.type.endsWith(".erase")) ?? actions[0];
      return actions.find((a) => a.type.endsWith(".key") && a.payload.key === target[draft.length]) ?? actions[0];
    },
  },
  on: {
    "entry.submitted"(ctx, { player, value }) {
      const s = ctx.slice;
      if (s.finished) return;
      const result = score(value, s.secret);
      s.tries.push({ player, code: value, ...result });
      if (result.exact === ctx.options.length) { s.finished = true; s.winner = player; }
      else if (s.tries.length >= ctx.options.maxTries) s.finished = true;
      else ctx.endTurn();
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.finished,
    outcome: () => (ctx.slice.winner ? { winners: [ctx.slice.winner] } : ctx.players.length > 1 ? { winners: [], draw: true } : { winners: [], draw: false }),
  }),
  view: (ctx) => ({
    length: ctx.options.length,
    maxTries: ctx.options.maxTries,
    tries: ctx.slice.tries,
    secret: ctx.slice.finished ? ctx.slice.secret : null,
  }),
};
