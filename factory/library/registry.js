// Registre central des composants (bibliothèque de la Game Factory).
//
// Il connaît chaque brique par son manifeste (library/components/*.json) : ce qu'elle fournit
// (fonctionnalités), ce qu'elle attend (modules, événements), ses paramètres (schéma JSON),
// ses dépendances, ses tests, sa compatibilité et sa licence. La fabrique s'en sert pour :
// - trouver les briques qui couvrent une fonctionnalité (création intelligente de jeux) ;
// - vérifier une configuration en profondeur (options inconnues, liens entre modules) ;
// - refuser une brique incompatible ou non validée.
// Indépendant de l'environnement : navigateur, Node et Deno.
import { builtinModules } from "../components/index.js";
import { validate } from "../schema/validate.js";
import { componentSchema, ENGINE_VERSION } from "../schema/component.js";
import { manifests as builtinManifests } from "./catalog.js";

const parse = (v) => v.split(".").map(Number);
// Plage « ^1.2.0 » (semver) : au moins cette version, sans changer le premier chiffre non
// nul (^1.2.0 → <2.0.0 ; ^0.3.0 → <0.4.0 ; ^0.0.3 → 0.0.3 seulement).
export function satisfies(version, range) {
  const v = parse(version), r = parse(range.replace(/^\^/, ""));
  const atLeast = v[0] !== r[0] ? v[0] > r[0] : v[1] !== r[1] ? v[1] > r[1] : v[2] >= r[2];
  const lock = r[0] > 0 ? 1 : r[1] > 0 ? 2 : 3;
  return atLeast && v.slice(0, lock).every((x, i) => x === r[i]);
}

export class ComponentLibrary {
  constructor(manifests = builtinManifests, { modules = builtinModules } = {}) {
    this.modules = modules;
    this.byType = new Map();
    this.byId = new Map();
    for (const m of manifests) this.register(m);
  }

  // Ajoute une brique. Une brique proposée par la fabrique n'arrive ici qu'après validation
  // humaine (statut « experimental » au plus tant que ses tests ne sont pas écrits).
  register(manifest) {
    const errors = validate(componentSchema, manifest);
    if (errors.length) throw new LibraryError(manifest?.type, errors.map((e) => `${e.path} ${e.keyword} ${JSON.stringify(e.params)}`));
    if (this.byType.has(manifest.type) || this.byId.has(manifest.id)) throw new LibraryError(manifest.type, ["type ou id déjà enregistré"]);
    if (manifest.compatibility.engine !== ENGINE_VERSION) throw new LibraryError(manifest.type, [`moteur incompatible : ${manifest.compatibility.engine}`]);
    if (manifest.kind !== "capability" && !this.modules[manifest.type]) throw new LibraryError(manifest.type, ["aucune implémentation enregistrée pour ce type"]);
    this.byType.set(manifest.type, manifest);
    this.byId.set(manifest.id, manifest);
    return this;
  }

  get(typeOrId) { return this.byType.get(typeOrId) ?? this.byId.get(typeOrId) ?? null; }
  has(typeOrId) { return Boolean(this.get(typeOrId)); }

  list({ kind, feature, status } = {}) {
    return [...this.byType.values()]
      .filter((m) => !kind || m.kind === kind)
      .filter((m) => !feature || m.features.includes(feature))
      .filter((m) => !status || m.status === status);
  }

  // Briques (hors dépréciées) qui fournissent une fonctionnalité, les stables d'abord.
  providers(feature) {
    const rank = { stable: 0, experimental: 1 };
    return this.list({ feature }).filter((m) => m.status !== "deprecated").sort((a, b) => rank[a.status] - rank[b.status]);
  }

  // Pour une liste de fonctionnalités : celles qui sont couvertes (et par quoi) et celles qui manquent.
  coverage(features) {
    const covered = {}, missing = [];
    for (const f of features) {
      const list = this.providers(f).map((m) => m.type);
      if (list.length) covered[f] = list; else missing.push(f);
    }
    return { covered, missing };
  }

  // Dépendances obligatoires, transitives, dans l'ordre où les créer.
  dependenciesOf(type, seen = new Set()) {
    const m = this.get(type);
    if (!m) throw new LibraryError(type, ["brique inconnue"]);
    const out = [];
    for (const d of m.dependencies.filter((x) => !x.optional)) {
      if (seen.has(d.type)) continue;
      seen.add(d.type);
      out.push(...this.dependenciesOf(d.type, seen), d.type);
    }
    return [...new Set(out)];
  }

  // Cohérence globale : chaque dépendance existe dans une version compatible.
  verify() {
    const problems = [];
    for (const m of this.byType.values()) {
      for (const d of m.dependencies) {
        const target = this.get(d.type);
        if (!target) problems.push(`${m.type} : dépendance inconnue ${d.type}`);
        else if (!satisfies(target.version, d.range)) problems.push(`${m.type} : ${d.type} ${target.version} ne satisfait pas ${d.range}`);
      }
      for (const ref of m.inputs.modules) if (!this.get(ref.type)) problems.push(`${m.type} : module attendu inconnu ${ref.type}`);
    }
    return problems;
  }

  // Vérification profonde d'une configuration kzavo-game/1, en plus de validateConfig :
  // options conformes au schéma de chaque brique, liens entre modules corrects, brique non
  // dépréciée, dépendances présentes. Renvoie des problèmes { path, key, params } traduisibles.
  checkConfig(config) {
    const problems = [];
    const entries = [...(config.components || []), ...(config.rules || [])];
    const typeOfId = new Map(entries.map((e) => [e.id, e.type]));
    const types = new Set(entries.map((e) => e.type));
    entries.forEach((entry) => {
      const m = this.get(entry.type);
      const path = `${entry.id}`;
      if (!m) { problems.push({ path, key: "check.unknownType", params: { type: String(entry.type) } }); return; }
      if (m.status === "deprecated") problems.push({ path, key: "check.deprecated", params: { type: entry.type } });
      for (const e of validate(m.params, entry.options || {})) problems.push({ path: `${path}.options${e.path.replaceAll("/", ".")}`, key: `schema.${e.keyword}`, params: e.params });
      const options = { ...(this.modules[entry.type]?.defaults || {}), ...(entry.options || {}) };
      for (const ref of m.inputs.modules) {
        const value = options[ref.option];
        if (value === null || value === undefined || typeof value !== "string") {
          if (ref.required) problems.push({ path: `${path}.options.${ref.option}`, key: "check.missingLink", params: { type: ref.type } });
          continue;
        }
        if (typeOfId.get(value) !== ref.type) problems.push({ path: `${path}.options.${ref.option}`, key: "check.badLink", params: { id: value, type: ref.type } });
      }
      for (const d of m.dependencies.filter((x) => !x.optional)) if (!types.has(d.type)) problems.push({ path, key: "check.missingDependency", params: { type: d.type } });
      if (m.compatibility.requiresTurns && !types.has("turns")) problems.push({ path, key: "check.missingDependency", params: { type: "turns" } });
      const range = m.compatibility.players;
      if (range && (config.players.min < (range.min ?? 1) || config.players.max > (range.max ?? Infinity))) problems.push({ path, key: "check.players", params: { min: range.min ?? 1, max: range.max ?? 32 } });
    });
    return problems;
  }
}

export class LibraryError extends Error {
  constructor(type, errors) {
    super(`Brique « ${type ?? "?"} » refusée :\n- ${errors.join("\n- ")}`);
    this.errors = errors;
  }
}
