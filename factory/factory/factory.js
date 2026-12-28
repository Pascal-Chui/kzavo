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
  return errors;
}

function resolveContent(value, content) {
  if (typeof value === "string" && value.startsWith("$content:")) {
    const key = value.slice(9);
    if (!(key in content)) throw new Error(`Contenu introuvable : ${key}`);
    return structuredClone(content[key]);
  }
  if (Array.isArray(value)) return value.map((v) => resolveContent(v, content));
  if (isObject(value)) return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolveContent(v, content)]));
  return value;
}

// Applique le niveau de difficulté puis résout types, options par défaut et contenus.
export function resolveConfig(config, { difficulty, content = {}, modules = builtinModules } = {}) {
  const errors = validateConfig(config, modules);
  if (errors.length) throw new ConfigError(config?.id, errors);
  let cfg = config;
  const level = difficulty ?? config.difficulty?.default ?? null;
  if (level !== null && config.difficulty) {
    const patch = config.difficulty.levels[level];
    if (!patch) throw new ConfigError(config.id, [`niveau de difficulté inconnu : ${level}`]);
    cfg = structuredClone(config);
    if (patch.ai) cfg.ai = deepMerge(cfg.ai || {}, patch.ai);
    for (const section of ["components", "rules"]) {
      for (const [id, override] of Object.entries(patch[section] || {})) {
        const entry = cfg[section]?.find((e) => e.id === id);
        if (!entry) throw new ConfigError(config.id, [`difficulté ${level} : ${section}.${id} n'existe pas`]);
        entry.options = deepMerge(entry.options || {}, override.options || {});
      }
    }
  }
  const moduleErrors = [];
  const list = [...cfg.components, ...(cfg.rules || [])].map((entry) => {
    const impl = modules[entry.type];
    const options = resolveContent(deepMerge(impl.defaults || {}, entry.options || {}), content);
    for (const e of impl.validateOptions?.(options) || []) moduleErrors.push(`${entry.id} : ${e}`);
    return { id: entry.id, type: entry.type, impl, options };
  });
  if (moduleErrors.length) throw new ConfigError(config.id, moduleErrors);
  return { id: cfg.id, version: cfg.version, difficulty: level, ai: cfg.ai || {}, players: cfg.players, modules: list, config: cfg };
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
  return new Game(def, { players: normalizePlayers(players, def.players), seed, now });
}

export class ConfigError extends Error {
  constructor(id, errors) {
    super(`Configuration « ${id ?? "?"} » invalide :\n- ${errors.join("\n- ")}`);
    this.errors = errors;
  }
}
