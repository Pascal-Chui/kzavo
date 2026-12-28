// Saisie de réponse (composant IN de la matrice) : un clavier à l'écran qui compose une
// réponse touche par touche, puis la valide. Sans clavier du téléphone : tout se joue au
// doigt, et l'IA peut jouer en appuyant sur les mêmes touches.
//
// Le composant ne sait pas ce que veut dire la réponse : à la validation, il émet
// « entry.submitted » { player, value } (value = liste de touches) et une règle réagit.
//
// Points d'extension posés aux règles
// - entry.keys(joueur, brouillon)  → touches [{ key, label?, state?, disabled? }] (sinon les touches de `keys`).
// - entry.check(joueur, valeur)    → clé d'erreur si la réponse est refusée, sinon null.
//
// Options
// - keys       : "letters" (alphabet du composant `words`), "digits", ou liste de touches.
// - words      : id du composant words (pour l'alphabet).
// - length     : longueur exacte (null = libre, jusqu'à maxLength).
// - maxLength  : longueur maximale.
// - autoSubmit : valider dès que la longueur est atteinte (une seule lettre au pendu).
const DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];

function baseKeys(ctx) {
  const k = ctx.options.keys;
  if (Array.isArray(k)) return k.map((key) => ({ key }));
  if (k === "digits") return DIGITS.map((key) => ({ key }));
  return ctx.api(ctx.options.words).alphabet().map((key) => ({ key }));
}

function keysFor(ctx, player) {
  const draft = ctx.slice.drafts[player] || [];
  return ctx.policy("entry.keys", player, [...draft]) ?? baseKeys(ctx);
}

const limit = (o) => o.length ?? o.maxLength ?? 12;

function submit(ctx, player) {
  const value = ctx.slice.drafts[player] || [];
  ctx.slice.drafts[player] = [];
  ctx.emit("entry.submitted", { player, value });
}

export default {
  type: "entry",
  defaults: { keys: "letters", words: "words", length: null, maxLength: null, autoSubmit: false },
  setup: () => ({ drafts: {} }),
  actions: {
    key: {
      validate(ctx, { player, payload }) {
        const key = keysFor(ctx, player).find((k) => k.key === payload.key);
        if (!key) return "error.entry.badKey";
        if (key.disabled) return "error.entry.disabled";
        return (ctx.slice.drafts[player] || []).length >= limit(ctx.options) ? "error.entry.full" : null;
      },
      apply(ctx, { player, payload }) {
        (ctx.slice.drafts[player] ??= []).push(payload.key);
        if (ctx.options.autoSubmit && ctx.slice.drafts[player].length >= limit(ctx.options)) submit(ctx, player);
      },
      enumerate: (ctx, player) => keysFor(ctx, player).filter((k) => !k.disabled).map((k) => ({ key: k.key })),
    },
    erase: {
      validate: (ctx, { player }) => ((ctx.slice.drafts[player] || []).length ? null : "error.entry.empty"),
      apply(ctx, { player }) { ctx.slice.drafts[player].pop(); },
      enumerate: () => [{}],
    },
    submit: {
      validate(ctx, { player }) {
        const draft = ctx.slice.drafts[player] || [];
        if (!draft.length) return "error.entry.empty";
        if (ctx.options.length && draft.length !== ctx.options.length) return { key: "error.entry.length", params: { n: ctx.options.length } };
        return ctx.policy("entry.check", player, [...draft]) ?? null;
      },
      apply: (ctx, { player }) => submit(ctx, player),
      enumerate: (ctx) => (ctx.options.autoSubmit ? [] : [{}]),
    },
  },
  on: {
    // Un nouveau tour repart d'une saisie vide.
    "turn.start": (ctx) => { ctx.slice.drafts = {}; },
  },
  api: (ctx) => ({
    draft: (player) => [...(ctx.slice.drafts[player] || [])],
    clear: (player) => { if (player) ctx.slice.drafts[player] = []; else ctx.slice.drafts = {}; },
  }),
  view(ctx, viewer) {
    const keys = keysFor(ctx, viewer);
    return {
      kind: Array.isArray(ctx.options.keys) ? "list" : ctx.options.keys,
      draft: ctx.slice.drafts[viewer] || [],
      length: ctx.options.length,
      maxLength: limit(ctx.options),
      autoSubmit: ctx.options.autoSubmit,
      keys,
    };
  },
};
