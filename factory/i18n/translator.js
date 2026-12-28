// Traducteur de la factory, indépendant du moteur. Mêmes conventions que i18n.js à la
// racine de KZAVO : clés stables, paramètres {nom}, repli sur le français puis sur la clé.
// Les catalogues ont la même forme que locales/*.js de KZAVO ({ language, dir, strings,
// games }) plus une section `questions`, pour pouvoir être fusionnés plus tard.
export const FALLBACK = "fr";

export function createTranslator(locales, lang = FALLBACK) {
  const code = locales[lang] ? lang : FALLBACK;
  const cat = locales[code];
  const base = locales[FALLBACK];
  const format = (value, params) => String(value).replace(/\{([a-zA-Z0-9_]+)\}/g, (match, name) => (Object.hasOwn(params, name) ? String(params[name]) : match));
  const t = (key, params = {}) => format(cat.strings?.[key] ?? base.strings?.[key] ?? key, params);
  const number = (value) => new Intl.NumberFormat(code).format(value);
  const list = (items) => new Intl.ListFormat(code, { type: "conjunction" }).format(items);
  return {
    lang: code,
    dir: cat.dir || "ltr",
    t,
    number,
    list,
    has: (key) => Object.hasOwn(cat.strings || {}, key),
    game: (id) => cat.games?.[id] ?? base.games?.[id] ?? { name: id, description: "" },
    question: (id) => cat.questions?.[id] ?? base.questions?.[id] ?? { q: id, choices: [] },
    // Erreur renvoyée par le moteur : { code, key, params }.
    error: (error) => t(error.key, error.params),
  };
}
