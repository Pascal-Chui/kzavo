// Schéma d'un manifeste de composant de la bibliothèque (kzavo-component/1).
// Un manifeste décrit une brique sans la charger : identité, version, entrées et sorties,
// paramètres (schéma JSON des options), dépendances, tests, compatibilité et licence.
// La bibliothèque (library/registry.js) refuse un manifeste qui ne respecte pas ce schéma,
// et tests/library.test.js vérifie qu'il correspond au code de la brique.
export const COMPONENT_FORMAT = "kzavo-component/1";
export const ENGINE_VERSION = "kzavo-engine/1";

const name = { type: "string", pattern: "^[a-z][A-Za-z0-9.-]{0,63}$" };
const list = (items, max = 64) => ({ type: "array", maxItems: max, uniqueItems: true, items });

export const componentSchema = {
  title: COMPONENT_FORMAT,
  type: "object",
  additionalProperties: false,
  required: ["format", "id", "type", "kind", "version", "status", "summary", "docs", "features", "inputs", "outputs", "params", "dependencies", "tests", "compatibility", "license"],
  properties: {
    format: { const: COMPONENT_FORMAT },
    // Identifiant unique et stable de la brique, indépendant de la langue.
    id: { type: "string", pattern: "^kzavo\\.[a-z][a-z0-9-]*(\\.[a-z][a-z0-9-]*)?$" },
    // Type utilisé dans les configurations (« grid », « rule.pairs ») ou « @capacité » du moteur.
    type: { type: "string", pattern: "^(@|rule\\.)?[a-z][a-z0-9-]*$" },
    kind: { enum: ["component", "rule", "capability"] },
    version: { type: "string", pattern: "^\\d+\\.\\d+\\.\\d+$" },
    status: { enum: ["stable", "experimental", "deprecated"] },
    // Clé de traduction du résumé (catalogues factory/locales) : aucun texte ici.
    summary: { type: "string", pattern: "^lib\\.[a-z0-9.-]+$" },
    docs: { type: "string", maxLength: 200 },
    source: { type: "string", maxLength: 200 },
    features: list({ type: "string", pattern: "^[a-z][A-Za-z0-9.-]*$" }),
    inputs: {
      type: "object",
      additionalProperties: false,
      required: ["events", "modules"],
      properties: {
        // Événements écoutés.
        events: list(name),
        // Options qui désignent un autre module : { option, type, required }.
        modules: list({
          type: "object",
          additionalProperties: false,
          required: ["option", "type", "required"],
          properties: { option: { type: "string" }, type: { type: "string" }, required: { type: "boolean" } },
        }),
      },
    },
    outputs: {
      type: "object",
      additionalProperties: false,
      required: ["actions", "events", "api"],
      properties: {
        actions: list(name),
        events: list(name),
        api: list(name),
        victory: list(name),
        policies: list(name),
      },
    },
    // Schéma JSON des options (sans code) : la fabrique refuse toute option inconnue.
    params: { type: "object" },
    dependencies: list({
      type: "object",
      additionalProperties: false,
      required: ["type", "range"],
      properties: { type: { type: "string" }, range: { type: "string", pattern: "^\\^\\d+\\.\\d+\\.\\d+$" }, optional: { type: "boolean" } },
    }),
    tests: list({ type: "string", pattern: "^tests/[a-z0-9-]+\\.test\\.js$" }, 8),
    compatibility: {
      type: "object",
      additionalProperties: false,
      required: ["engine", "format", "runtimes"],
      properties: {
        engine: { const: ENGINE_VERSION },
        format: { const: "kzavo-game/1" },
        runtimes: list({ enum: ["browser", "node", "deno"] }, 3),
        players: { type: "object", additionalProperties: false, properties: { min: { type: "integer", minimum: 1 }, max: { type: "integer", minimum: 1 } } },
        requiresTurns: { type: "boolean" },
      },
    },
    license: {
      type: "object",
      additionalProperties: false,
      required: ["spdx", "origin"],
      properties: {
        spdx: { type: "string", maxLength: 64 },
        origin: { enum: ["original", "third-party"] },
        notice: { type: "string", maxLength: 300 },
      },
    },
    since: { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$" },
  },
};
