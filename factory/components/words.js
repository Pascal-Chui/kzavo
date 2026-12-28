// Générateur de mots (composant W de la matrice) : une pioche de mots tirée de banques
// par thème, propres à chaque langue, ou des mots proposés par les joueurs eux-mêmes.
//
// Les banques sont des contenus "words-<langue>" (content/words-fr.json…) :
//   { alphabet, frequency, themes: { animals: [...], food: [...] }, five: [...] }
// Ce ne sont pas des traductions mot à mot : chaque langue a sa propre liste, car un jeu
// de lettres dépend de l'orthographe. Le nom affiché d'un thème est la clé theme.<id>.
//
// Options
// - bank      : la banque ("$content:words-{lang}", la langue de la partie est choisie par la factory).
// - source    : "themes" (listes par thème) | "five" (mots de cinq lettres).
// - themes    : thèmes retenus (null = tous). Réglable par le joueur.
// - custom    : mots proposés par les joueurs (remplacent les thèmes s'il y en a assez). Réglable.
// - letters   : true = seulement des mots faits de lettres de l'alphabet (jeux de lettres).
// - minLength, maxLength : bornes de longueur (après normalisation).
// - count     : taille de la pioche (null = tous les mots retenus).
// - minCustom : nombre minimal de mots perso pour qu'ils soient utilisés.
export function normalizeWord(text, alphabet) {
  const out = [];
  for (const ch of String(text).trim().toLocaleUpperCase()) {
    if (alphabet.includes(ch)) { out.push(ch); continue; }
    if (ch === "Œ") { out.push("O", "E"); continue; }
    if (ch === "Æ") { out.push("A", "E"); continue; }
    const base = ch.normalize("NFD").replace(/\p{M}/gu, "");
    out.push(base);
  }
  return out;
}

const isLetters = (letters, alphabet) => letters.length > 0 && letters.every((l) => alphabet.includes(l));

// Mots perso : liste, ou texte séparé par des virgules, points-virgules ou retours à la ligne.
export function parseCustomWords(value) {
  const list = Array.isArray(value) ? value : String(value ?? "").split(/[\n,;]+/);
  const seen = new Set();
  return list.map((w) => String(w).replace(/\s+/g, " ").trim()).filter((w) => w && w.length <= 40 && !seen.has(w.toLocaleLowerCase()) && seen.add(w.toLocaleLowerCase())).slice(0, 200);
}

export function poolOf(options) {
  const bank = options.bank || {};
  const alphabet = [...(bank.alphabet || "ABCDEFGHIJKLMNOPQRSTUVWXYZ")];
  const keep = (letters) => (!options.letters || isLetters(letters, alphabet))
    && (options.minLength == null || letters.length >= options.minLength)
    && (options.maxLength == null || letters.length <= options.maxLength);
  const entry = (text, theme) => ({ text, theme, letters: normalizeWord(text, alphabet) });
  const custom = parseCustomWords(options.custom).map((t) => entry(t, null)).filter((w) => keep(w.letters));
  if (custom.length >= options.minCustom) return { alphabet, words: custom, custom: true };
  const themes = options.source === "five" ? { five: bank.five || [] } : bank.themes || {};
  const chosen = Object.keys(themes).filter((t) => options.source === "five" || !options.themes?.length || options.themes.includes(t));
  const words = chosen.flatMap((t) => themes[t].map((text) => entry(text, options.source === "five" ? null : t))).filter((w) => keep(w.letters));
  return { alphabet, words, custom: false };
}

export default {
  type: "words",
  defaults: { bank: {}, source: "themes", themes: null, custom: [], letters: false, minLength: null, maxLength: null, count: null, minCustom: 3 },
  validateOptions(o) {
    const pool = poolOf(o);
    if (!pool.words.length) return ["aucun mot ne correspond aux options (banque, thèmes, longueur)"]; // message développeur
    return ["themes", "five"].includes(o.source) ? [] : ["source doit valoir themes ou five"]; // message développeur
  },
  setup(ctx) {
    const pool = poolOf(ctx.options);
    let deck = ctx.rng.shuffle(pool.words);
    if (ctx.options.count) deck = deck.slice(0, ctx.options.count);
    return { deck, index: 0, alphabet: pool.alphabet, frequency: [...(ctx.options.bank.frequency || pool.alphabet.join(""))], custom: pool.custom };
  },
  api: (ctx) => ({
    // Mot suivant de la pioche : { text (affiché), letters (normalisé), theme }, ou null.
    draw() {
      const s = ctx.slice;
      if (s.index >= s.deck.length) return null;
      return structuredClone(s.deck[s.index++]);
    },
    // Plusieurs mots d'un coup, avec un filtre facultatif.
    drawMany(count, accept = () => true) {
      const s = ctx.slice;
      const out = [];
      while (out.length < count && s.index < s.deck.length) {
        const w = s.deck[s.index++];
        if (accept(w)) out.push(structuredClone(w));
      }
      return out;
    },
    remaining: () => ctx.slice.deck.length - ctx.slice.index,
    alphabet: () => [...ctx.slice.alphabet],
    frequency: () => [...ctx.slice.frequency],
    // Mots encore dans la pioche (l'IA s'en sert comme dictionnaire, jamais l'affichage).
    candidates: () => ctx.slice.deck.map((w) => w.letters.join("")),
    normalize: (text) => normalizeWord(text, ctx.slice.alphabet),
    custom: () => ctx.slice.custom,
  }),
  // La pioche reste secrète : seuls le nombre de mots restants et l'origine sont visibles.
  view: (ctx) => ({ remaining: ctx.slice.deck.length - ctx.slice.index, custom: ctx.slice.custom }),
};
