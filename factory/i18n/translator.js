// Traducteur de la factory, indépendant du moteur. Mêmes conventions que i18n.js à la
// racine de KZAVO : clés stables, paramètres {nom}, repli sur le français puis sur la clé.
// Les catalogues ont la même forme que locales/*.js de KZAVO ({ language, dir, strings,
// games }) plus une section `questions`, pour pouvoir être fusionnés plus tard.
//
// Pluriel : une clé qui dépend d'un nombre est déclarée sous ses formes CLDR
// (« mines.count.one », « mines.count.other », éventuellement « .zero », « .two », « .few »,
// « .many ») et appelée sans suffixe avec un paramètre numérique `count` :
// t("mines.count", { count: 1 }). La forme est choisie par Intl.PluralRules dans la langue
// affichée ; à défaut, « .other ». Le nombre est ensuite formaté selon la langue.
export const FALLBACK = "fr";

export function createTranslator(locales, lang = FALLBACK) {
  // Langue connue seulement (« ?lang=constructor » ne doit pas trouver une propriété d'objet).
  const code = typeof lang === "string" && Object.hasOwn(locales, lang) ? lang : FALLBACK;
  const cat = locales[code];
  const base = locales[FALLBACK];
  const numberFormat = new Intl.NumberFormat(code);
  const rules = { [code]: new Intl.PluralRules(code), [FALLBACK]: new Intl.PluralRules(FALLBACK) };
  // Typographie française : espace insécable devant « ? ! : ; » et dans les guillemets, pour que
  // le signe ne parte jamais seul à la ligne (« Égalité / ? »).
  const typo = code === "fr" ? (text) => text.replace(/ ([?!:;»])/g, "\u00a0$1").replace(/« /g, "«\u00a0") : (text) => text;
  const format = (value, params) => typo(String(value)).replace(/\{([a-zA-Z0-9_]+)\}/g, (match, name) => (Object.hasOwn(params, name) ? String(params[name]) : match));
  // Forme plurielle d'une clé dans un catalogue : catégorie exacte, sinon « other ».
  const pluralIn = (strings, rulesCode, key, count) => strings?.[`${key}.${rules[rulesCode].select(count)}`] ?? strings?.[`${key}.other`];
  const plural = (key, count, params = {}) => {
    const value = pluralIn(cat.strings, code, key, count) ?? pluralIn(base.strings, FALLBACK, key, count);
    return value === undefined ? key : format(value, { ...params, count: numberFormat.format(count) });
  };
  const t = (key, params = {}) => {
    const direct = cat.strings?.[key] ?? base.strings?.[key];
    if (direct === undefined && typeof params.count === "number" && Number.isFinite(params.count)) return plural(key, params.count, params);
    return format(direct ?? key, params);
  };
  // Fiche d'un jeu (nom, description, règles) : même typographie, sur chaque texte.
  const typoDeep = (value) => (typeof value === "string" ? typo(value) : Array.isArray(value) ? value.map(typoDeep)
    : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, typoDeep(v)])) : value);
  const number = (value) => numberFormat.format(value);
  const list = (items) => new Intl.ListFormat(code, { type: "conjunction" }).format(items);
  return {
    lang: code,
    dir: cat.dir || "ltr",
    t,
    plural,
    number,
    list,
    has: (key) => Object.hasOwn(cat.strings || {}, key),
    game: (id) => typoDeep(cat.games?.[id] ?? base.games?.[id] ?? { name: id, description: "" }),
    question: (id) => cat.questions?.[id] ?? base.questions?.[id] ?? { q: id, choices: [] },
    // Erreur renvoyée par le moteur : { code, key, params }.
    error: (error) => t(error.key, error.params),
  };
}
