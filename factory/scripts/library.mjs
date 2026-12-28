// Bibliothèque de composants : outils de maintenance.
//
//   node scripts/library.mjs              régénère library/catalog.js (pour le navigateur)
//   node scripts/library.mjs --check      échoue si catalog.js n'est pas à jour ou si un manifeste
//                                         ne correspond plus au code (actions, événements, API)
//   node scripts/library.mjs --new <type> crée le squelette du manifeste d'une nouvelle brique,
//                                         en statut « experimental », à relire et compléter
//
// Les manifestes vivent dans library/components/<type>.json : un fichier par brique, relu en
// revue de code. Une brique n'entre dans la bibliothèque qu'après validation humaine.
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { builtinModules } from "../components/index.js";
import { COMPONENT_FORMAT, ENGINE_VERSION } from "../schema/component.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "library", "components");
const target = join(root, "library", "catalog.js");

export const fileFor = (type) => `${type.replace(/^@/, "capability-")}.json`;
export const sourceOf = (type) => (type.startsWith("rule.") ? `rules/${type.slice(5)}.js` : `components/${type}.js`);

// Fonctions de l'API d'un module, sans l'exécuter vraiment : un contexte factice suffit, car
// une API ne fait que créer des fonctions.
export function apiNames(impl) {
  if (!impl.api) return [];
  const fake = new Proxy(function () {}, { get: (_, key) => (key === Symbol.toPrimitive ? () => 0 : fake), apply: () => fake });
  try { return Object.keys(impl.api(fake)).sort(); } catch { return []; }
}

// Événements émis, lus dans le code source (ctx.emit("…")).
export const emittedEvents = (source) => [...new Set([...source.matchAll(/emit\("([a-z][A-Za-z0-9.-]*)"/g)].map((m) => m[1]))].sort();

// Schéma des options déduit des valeurs par défaut (à préciser à la main ensuite).
export function inferParams(defaults = {}, extraKeys = []) {
  const kind = (v) => (v === null ? {} : Array.isArray(v) ? { type: "array" } : Number.isInteger(v) ? { type: "number" } : { type: typeof v });
  const properties = Object.fromEntries(Object.entries(defaults).map(([k, v]) => [k, kind(v)]));
  for (const key of extraKeys) properties[key] ??= {};
  return { type: "object", additionalProperties: false, properties };
}

export function skeleton(type) {
  const impl = builtinModules[type];
  if (!impl) throw new Error(`Module inconnu : ${type} (l'ajouter d'abord à components/index.js)`);
  const source = readFileSync(join(root, sourceOf(type)), "utf8");
  const name = type.replace(/^rule\./, "");
  return {
    format: COMPONENT_FORMAT,
    id: type.startsWith("rule.") ? `kzavo.rule.${name}` : `kzavo.${name}`,
    type,
    kind: type.startsWith("rule.") ? "rule" : "component",
    version: "0.1.0",
    status: "experimental",
    summary: `lib.${name}`,
    docs: "docs/05-format-configuration.md",
    source: sourceOf(type),
    features: [],
    inputs: { events: Object.keys(impl.on || {}).sort(), modules: [] },
    outputs: { actions: Object.keys(impl.actions || {}).sort(), events: emittedEvents(source), api: apiNames(impl), policies: Object.keys(impl.policies || {}).sort() },
    params: inferParams(impl.defaults),
    dependencies: [],
    tests: ["tests/library.test.js"],
    compatibility: { engine: ENGINE_VERSION, format: "kzavo-game/1", runtimes: ["browser", "node", "deno"] },
    license: { spdx: "LicenseRef-KZAVO", origin: "original" },
    since: new Date().toISOString().slice(0, 10),
  };
}

export function loadManifests() {
  return readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")));
}

// Écarts entre un manifeste et le code de sa brique.
export function drift(manifest) {
  if (manifest.kind === "capability") return [];
  const impl = builtinModules[manifest.type];
  if (!impl) return [`${manifest.type} : aucun module de ce type dans components/index.js`];
  const fresh = skeleton(manifest.type);
  const problems = [];
  const same = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
  for (const key of ["actions", "events", "api"]) if (!same(manifest.outputs[key], fresh.outputs[key])) problems.push(`${manifest.type} : outputs.${key} ${JSON.stringify(manifest.outputs[key])} ≠ code ${JSON.stringify(fresh.outputs[key])}`);
  if (!same(manifest.outputs.policies || [], fresh.outputs.policies)) problems.push(`${manifest.type} : outputs.policies ≠ code`);
  if (!same(manifest.inputs.events.filter((e) => Object.hasOwn(impl.on || {}, e)), fresh.inputs.events)) problems.push(`${manifest.type} : inputs.events ne couvre pas impl.on`);
  for (const key of Object.keys(impl.defaults || {})) if (!manifest.params.properties?.[key]) problems.push(`${manifest.type} : option ${key} absente de params`);
  return problems;
}

export function buildCatalog() {
  const manifests = loadManifests();
  return `// Fichier généré par factory/scripts/library.mjs : ne pas modifier à la main.
// Manifestes de la bibliothèque de composants (source : library/components/*.json).
export const manifests = ${JSON.stringify(manifests, null, 1)};
`;
}

const args = process.argv.slice(2);
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (args[0] === "--new") {
    const type = args[1];
    const file = join(dir, fileFor(type));
    if (existsSync(file)) throw new Error(`Le manifeste existe déjà : ${file}`);
    writeFileSync(file, `${JSON.stringify(skeleton(type), null, 2)}\n`);
    console.log(`Squelette créé : library/components/${fileFor(type)} (à compléter puis relire).`);
  } else if (args[0] === "--check") {
    const problems = loadManifests().flatMap(drift);
    if (readFileSync(target, "utf8") !== buildCatalog()) problems.push("library/catalog.js n'est pas à jour : lancer npm run library");
    if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
    console.log("Bibliothèque cohérente avec le code.");
  } else {
    writeFileSync(target, buildCatalog());
    console.log(`library/catalog.js régénéré (${loadManifests().length} manifestes).`);
  }
}
