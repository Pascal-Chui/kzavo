// Game Factory : transforme une configuration JSON déclarative en partie jouable.
//
//   config JSON ──validateConfig──▶ ──resolve (difficulté, contenus, options par défaut)──▶
//   définition { id, modules: [{ id, type, impl, options }] } ──▶ new Game(...)
//
// Le format est décrit dans docs/05-format-configuration.md.
// Une configuration ne contient aucun texte affiché : noms, descriptions et contenus sont
// dans factory/locales. Les messages de validation ci-dessous s'adressent aux développeurs,
// pas aux joueurs.
import { builtinModules } from "../components/index.js";
import { Game } from "../engine/engine.js";

export const FORMAT = "kzavo-game/1";
const ID = /^[a-z0-9][a-z0-9-]*$/;
const MODULE_ID = /^[A-Za-z][A-Za-z0-9_-]*$/;
const MODES = ["solo", "local", "online"];

const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

export function deepMerge(base, extra) {
  if (!isObject(base) || !isObject(extra)) return structuredClone(extra === undefined ? base : extra);
  const out = structuredClone(base);
  for (const [k, v] of Object.entries(extra)) out[k] = isObject(v) && isObject(out[k]) ? deepMerge(out[k], v) : structuredClone(v);
  return out;
}

export function validateConfig(config, modules = builtinModules) {
  const errors = [];
  const need = (cond, message) => { if (!cond) errors.push(message); };
  if (!isObject(config)) return ["La configuration doit être un objet JSON."];
  need(config.format === FORMAT, `format doit valoir "${FORMAT}"`);
  need(typeof config.id === "string" && ID.test(config.id), "id : lettres minuscules, chiffres et tirets");
  need(Number.isInteger(config.version) && config.version >= 1, "version : entier ≥ 1");
  need(!("name" in config) && !("description" in config), "name et description ne vont pas dans la configuration : les textes sont dans factory/locales (games.<id>)");
  const p = config.players;
  need(isObject(p) && Number.isInteger(p.min) && Number.isInteger(p.max) && p.min >= 1 && p.max >= p.min, "players : { min, max } entiers avec 1 ≤ min ≤ max");
  if (config.modes !== undefined) need(Array.isArray(config.modes) && config.modes.every((m) => MODES.includes(m)), `modes : valeurs parmi ${MODES.join(", ")}`);

  const entries = [...(config.components || []).map((e) => ["components", e]), ...(config.rules || []).map((e) => ["rules", e])];
  need(Array.isArray(config.components) && config.components.length > 0, "components : au moins un composant");
  const seen = new Set();
  for (const [section, entry] of entries) {
    if (!isObject(entry)) { errors.push(`${section} : chaque entrée doit être un objet`); continue; }
    const label = `${section}.${entry.id ?? "?"}`;
    need(typeof entry.id === "string" && MODULE_ID.test(entry.id), `${label} : id invalide (pas de point ni d'espace)`);
    need(!seen.has(entry.id), `${label} : id en double`);
    seen.add(entry.id);
    const impl = modules[entry.type];
    if (!impl) { errors.push(`${label} : type inconnu « ${entry.type} »`); continue; }
    need((section === "rules") === entry.type.startsWith("rule."), `${label} : les règles spécialisées ont un type « rule.* » et vont dans rules`);
    if (entry.options !== undefined && !isObject(entry.options)) errors.push(`${label} : options doit être un objet`);
  }
  if (!entries.some(([, e]) => e?.type === "victory")) errors.push("un composant victory est requis");
  if (config.difficulty !== undefined) {
    const d = config.difficulty;
    need(isObject(d) && isObject(d.levels) && Object.keys(d.levels).length > 0, "difficulty.levels : au moins un niveau");
    if (isObject(d?.levels) && d.default !== undefined) need(d.default in d.levels, "difficulty.default doit être un des niveaux");
  }
  if (config.stages !== undefined) {
    // Niveaux à étapes (Pousse-caisses, Relier les couleurs…) : liste ordonnée de correctifs,
    // du plus facile au plus dur. Chacun a la même forme qu'un niveau de difficulté, plus
    // `tier` (palier affiché : facile, normal, difficile, expert) et `seed` (graine fixe).
    const list = config.stages;
    need(Array.isArray(list) && list.length > 0 && list.length <= 200, "stages : liste de 1 à 200 niveaux");
    (Array.isArray(list) ? list : []).forEach((st, i) => {
      if (!isObject(st)) { errors.push(`stages[${i}] : objet attendu`); return; }
      if (st.tier !== undefined) need(typeof st.tier === "string" && ID.test(st.tier), `stages[${i}].tier : identifiant attendu`);
      if (st.seed !== undefined) need(Number.isInteger(st.seed) && st.seed >= 0, `stages[${i}].seed : entier ≥ 0`);
      for (const section of ["components", "rules"]) {
        for (const id of Object.keys(st[section] || {})) need(entries.some(([sec, e]) => sec === section && e?.id === id), `stages[${i}] : ${section}.${id} n'existe pas`);
      }
    });
  }
  return errors;
}

// "$content:<id>" charge un contenu du registre. "{lang}" dans l'id choisit la version de la
// langue de la partie (banques de mots : "$content:words-{lang}"), avec repli sur le français.
export const FALLBACK_LANG = "fr";
export const contentKey = (value, lang = FALLBACK_LANG, content = {}) => {
  const raw = value.slice(9);
  if (!raw.includes("{lang}")) return raw;
  const wanted = raw.replaceAll("{lang}", lang);
  return wanted in content ? wanted : raw.replaceAll("{lang}", FALLBACK_LANG);
};

function resolveContent(value, content, lang) {
  if (typeof value === "string" && value.startsWith("$content:")) {
    const key = contentKey(value, lang, content);
    if (!(key in content)) throw new Error(`Contenu introuvable : ${key}`);
    return structuredClone(content[key]);
  }
  if (Array.isArray(value)) return value.map((v) => resolveContent(v, content, lang));
  if (isObject(value)) return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolveContent(v, content, lang)]));
  return value;
}

// Contenus dont un jeu a besoin (pour ne charger que ceux-là dans le navigateur).
export function contentRefs(config, lang = FALLBACK_LANG, available = null) {
  const refs = new Set();
  const walk = (v) => {
    if (typeof v === "string" && v.startsWith("$content:")) {
      const raw = v.slice(9);
      refs.add(raw.includes("{lang}") && available && !available.includes(raw.replaceAll("{lang}", lang)) ? raw.replaceAll("{lang}", FALLBACK_LANG) : raw.replaceAll("{lang}", lang));
    } else if (Array.isArray(v)) v.forEach(walk);
    else if (isObject(v)) Object.values(v).forEach(walk);
  };
  walk([config.components, config.rules || []]);
  return [...refs];
}

// Réglages qu'un joueur peut changer avant la partie (thèmes, mots perso…) : seulement les
// options listées dans « settings » de l'entrée du module.
export function settingsOf(config) {
  return [...(config.components || []), ...(config.rules || [])].filter((e) => Array.isArray(e.settings) && e.settings.length).map((e) => ({ id: e.id, type: e.type, options: [...e.settings] }));
}

// Applique le niveau de difficulté puis résout types, options par défaut et contenus.
// Niveau à étapes n (à partir de 1), ou null si le jeu n'en a pas ou si n n'est pas donné.
export function stageOf(config, stage) {
  if (stage === undefined || stage === null || !Array.isArray(config?.stages)) return null;
  const entry = config.stages[stage - 1];
  if (!Number.isInteger(stage) || !entry) throw new ConfigError(config.id, [`niveau inconnu : ${stage}`]);
  return entry;
}

// Applique un correctif (niveau de difficulté ou niveau à étapes) à une copie de la configuration.
function applyPatch(config, patch, label) {
  const cfg = structuredClone(config);
  if (patch.ai) cfg.ai = deepMerge(cfg.ai || {}, patch.ai);
  for (const section of ["components", "rules"]) {
    for (const [id, override] of Object.entries(patch[section] || {})) {
      const entry = cfg[section]?.find((e) => e.id === id);
      if (!entry) throw new ConfigError(config.id, [`${label} : ${section}.${id} n'existe pas`]);
      entry.options = deepMerge(entry.options || {}, override.options || {});
    }
  }
  return cfg;
}

export function resolveConfig(config, { difficulty, stage, content = {}, modules = builtinModules, lang = FALLBACK_LANG, overrides = {} } = {}) {
  const errors = validateConfig(config, modules);
  if (errors.length) throw new ConfigError(config?.id, errors);
  let cfg = config;
  // Un niveau à étapes remplace la difficulté : il fixe lui-même tous ses réglages.
  const staged = stageOf(config, stage);
  const level = staged ? null : difficulty ?? config.difficulty?.default ?? null;
  if (staged) cfg = applyPatch(config, staged, `niveau ${stage}`);
  else if (level !== null && config.difficulty) {
    const patch = config.difficulty.levels[level];
    if (!patch) throw new ConfigError(config.id, [`niveau de difficulté inconnu : ${level}`]);
    cfg = applyPatch(config, patch, `difficulté ${level}`);
  }
  const moduleErrors = [];
  const allowed = Object.fromEntries(settingsOf(cfg).map((s) => [s.id, s.options]));
  // Options que seule la page de jeu donne (pas de champ dans les réglages), comme la mémoire
  // des mots déjà sortis de Passe-mots : déclarées par la brique dans `pageOptions`.
  for (const entry of [...cfg.components, ...(cfg.rules || [])]) {
    const extra = modules[entry.type]?.pageOptions;
    if (extra?.length) allowed[entry.id] = [...(allowed[entry.id] ?? []), ...extra];
  }
  for (const [id, values] of Object.entries(overrides || {})) {
    const bad = Object.keys(values || {}).filter((k) => !allowed[id]?.includes(k));
    if (bad.length) throw new ConfigError(config.id, [`réglage non autorisé : ${id}.${bad.join(", ")}`]);
  }
  const list = [...cfg.components, ...(cfg.rules || [])].map((entry) => {
    const impl = modules[entry.type];
    const merged = deepMerge(deepMerge(impl.defaults || {}, entry.options || {}), overrides?.[entry.id] || {});
    const options = resolveContent(merged, content, lang);
    for (const e of impl.validateOptions?.(options) || []) moduleErrors.push(`${entry.id} : ${e}`);
    return { id: entry.id, type: entry.type, impl, options };
  });
  if (moduleErrors.length) throw new ConfigError(config.id, moduleErrors);
  return { id: cfg.id, version: cfg.version, difficulty: level, stage: staged ? stage : null, lang, overrides: structuredClone(overrides || {}), ai: cfg.ai || {}, players: cfg.players, modules: list, config: cfg };
}

export function normalizePlayers(players, range) {
  const list = typeof players === "number"
    ? Array.from({ length: players }, (_, i) => ({ id: `p${i + 1}` }))
    : players.map((p) => (typeof p === "string" ? { id: p } : { ...p }));
  // Sans nom fourni, le renderer affiche « player.default » traduit (Joueur 1, Player 1…).
  if (list.length < range.min || list.length > range.max) throw new Error(`Ce jeu se joue de ${range.min} à ${range.max} joueurs (reçu : ${list.length}).`);
  if (new Set(list.map((p) => p.id)).size !== list.length) throw new Error("Deux joueurs ont le même identifiant.");
  return list;
}

export function createGame(config, { players = config.players?.min ?? 1, seed = 1, now = 0, ...options } = {}) {
  const def = resolveConfig(config, options);
  // Un niveau à étapes avec graine fixe se rejoue toujours à l'identique.
  seed = stageOf(config, options.stage)?.seed ?? seed;
  return new Game(def, { players: normalizePlayers(players, def.players), seed, now });
}

export class ConfigError extends Error {
  constructor(id, errors) {
    super(`Configuration « ${id ?? "?"} » invalide :\n- ${errors.join("\n- ")}`);
    this.errors = errors;
  }
}
