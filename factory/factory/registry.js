// Game Registry : catalogue des jeux disponibles, des modules et des contenus.
// Indépendant de l'environnement (navigateur ou Node) : le chargement des fichiers JSON
// se fait à l'extérieur (voir games/load-node.js).
import { builtinModules } from "../components/index.js";
import { validateConfig, createGame, ConfigError, settingsOf, contentRefs } from "./factory.js";
import { locales as builtinLocales } from "../locales/index.js";
import { createTranslator } from "../i18n/translator.js";

export class GameRegistry {
  constructor({ modules = builtinModules, content = {}, locales = builtinLocales } = {}) {
    this.modules = { ...modules };
    this.content = { ...content };
    this.locales = locales;
    this.games = new Map();
  }

  // Extension : un nouveau composant ou une nouvelle règle, sans toucher au moteur.
  registerModule(impl) {
    if (!impl?.type) throw new Error("Un module doit avoir un type.");
    if (this.modules[impl.type]) throw new Error(`Le module ${impl.type} existe déjà.`);
    this.modules[impl.type] = impl;
    return this;
  }

  registerContent(id, data) {
    this.content[id] = data;
    return this;
  }

  register(config) {
    const errors = validateConfig(config, this.modules);
    if (errors.length) throw new ConfigError(config?.id, errors);
    if (this.games.has(config.id)) throw new Error(`Le jeu ${config.id} est déjà enregistré.`);
    const missing = Object.keys(this.locales).filter((lang) => !this.locales[lang].games?.[config.id]?.name);
    if (missing.length) throw new ConfigError(config.id, [`nom manquant dans factory/locales (${missing.join(", ")}) : games.${config.id}`]);
    this.games.set(config.id, config);
    return this;
  }

  has(id) { return this.games.has(id); }
  get(id) {
    const config = this.games.get(id);
    if (!config) throw new Error(`Jeu inconnu : ${id}`);
    return config;
  }

  translator(lang) {
    return createTranslator(this.locales, lang);
  }

  list({ category, players, mode, lang = "fr" } = {}) {
    const tr = this.translator(lang);
    return [...this.games.values()]
      .filter((c) => !category || c.category?.includes(category))
      .filter((c) => !players || (players >= c.players.min && players <= c.players.max))
      .filter((c) => !mode || c.modes?.includes(mode))
      .map((c) => ({
        id: c.id,
        name: tr.game(c.id).name,
        description: tr.game(c.id).description,
        players: c.players,
        modes: c.modes || [],
        category: c.category || [],
        difficulties: Object.keys(c.difficulty?.levels || {}),
        stages: (c.stages || []).map((st) => st.tier ?? null),
        components: c.components.map((e) => e.type),
        rules: (c.rules || []).map((e) => e.type),
        settings: settingsOf(c),
      }));
  }

  // Contenus à charger pour jouer ce jeu dans cette langue.
  contentFor(id, lang) {
    return contentRefs(this.get(id), lang, Object.keys(this.content));
  }

  create(id, options = {}) {
    return createGame(this.get(id), { ...options, modules: this.modules, content: this.content });
  }
}
