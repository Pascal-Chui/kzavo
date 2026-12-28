// Copie générée par factory/scripts/build-edge.mjs depuis factory/ : ne pas modifier ici.
// Validateur JSON Schema minimal, sans dépendance, utilisable dans le navigateur, Node et
// Deno (Supabase Edge Functions). Il couvre le sous-ensemble utilisé par KZAVO :
//   type, enum, const, pattern, minLength, maxLength, minimum, maximum, multipleOf,
//   properties, required, additionalProperties, propertyNames, items, minItems, maxItems,
//   uniqueItems, anyOf, oneOf, allOf, not, $ref (#/$defs/… et #/definitions/…).
//
// Il ne produit aucun texte : chaque problème est { path, keyword, params }, que l'appelant
// traduit (clés « schema.<keyword> » des catalogues) ou affiche tel quel aux développeurs.
// Un schéma ne contient jamais de code : valider une sortie d'IA ne peut rien exécuter.

const typeOf = (v) => (v === null ? "null" : Array.isArray(v) ? "array" : Number.isInteger(v) ? "integer" : typeof v);
const matchesType = (value, type) => {
  const actual = typeOf(value);
  return type === actual || (type === "number" && actual === "integer");
};
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function resolveRef(root, ref) {
  if (!ref.startsWith("#/")) throw new Error(`Référence non prise en charge : ${ref}`);
  let node = root;
  for (const part of ref.slice(2).split("/")) {
    node = node?.[part.replaceAll("~1", "/").replaceAll("~0", "~")];
    if (node === undefined) throw new Error(`Référence introuvable : ${ref}`);
  }
  return node;
}

const MAX_DEPTH = 64;

function check(schema, value, path, root, errors, depth) {
  if (depth > MAX_DEPTH) { errors.push({ path, keyword: "depth", params: {} }); return; }
  if (schema === true || schema === undefined) return;
  if (schema === false) { errors.push({ path, keyword: "false", params: {} }); return; }
  if (schema.$ref) { check(resolveRef(root, schema.$ref), value, path, root, errors, depth + 1); return; }
  const push = (keyword, params = {}) => errors.push({ path, keyword, params });

  if (schema.type !== undefined) {
    const types = Array.isArray(schema.type) ? schema.type : [schema.type];
    if (!types.some((t) => matchesType(value, t))) { push("type", { expected: types.join("|"), actual: typeOf(value) }); return; }
  }
  if (schema.const !== undefined && !equal(schema.const, value)) push("const", { expected: schema.const });
  if (schema.enum && !schema.enum.some((v) => equal(v, value))) push("enum", { allowed: schema.enum });

  if (typeof value === "string") {
    if (schema.minLength !== undefined && [...value].length < schema.minLength) push("minLength", { limit: schema.minLength });
    if (schema.maxLength !== undefined && [...value].length > schema.maxLength) push("maxLength", { limit: schema.maxLength });
    if (schema.pattern !== undefined && !new RegExp(schema.pattern, "u").test(value)) push("pattern", { pattern: schema.pattern });
  }
  if (typeof value === "number") {
    if (schema.minimum !== undefined && value < schema.minimum) push("minimum", { limit: schema.minimum });
    if (schema.maximum !== undefined && value > schema.maximum) push("maximum", { limit: schema.maximum });
    if (schema.exclusiveMinimum !== undefined && value <= schema.exclusiveMinimum) push("exclusiveMinimum", { limit: schema.exclusiveMinimum });
    if (schema.exclusiveMaximum !== undefined && value >= schema.exclusiveMaximum) push("exclusiveMaximum", { limit: schema.exclusiveMaximum });
    if (schema.multipleOf !== undefined && Math.abs(value / schema.multipleOf - Math.round(value / schema.multipleOf)) > 1e-9) push("multipleOf", { limit: schema.multipleOf });
  }
  if (Array.isArray(value)) {
    if (schema.minItems !== undefined && value.length < schema.minItems) push("minItems", { limit: schema.minItems });
    if (schema.maxItems !== undefined && value.length > schema.maxItems) push("maxItems", { limit: schema.maxItems });
    if (schema.uniqueItems && new Set(value.map((v) => JSON.stringify(v))).size !== value.length) push("uniqueItems");
    if (schema.items !== undefined) value.forEach((item, i) => check(schema.items, item, `${path}/${i}`, root, errors, depth + 1));
  }
  if (typeOf(value) === "object") {
    const keys = Object.keys(value);
    for (const key of schema.required || []) if (!Object.hasOwn(value, key)) push("required", { property: key });
    if (schema.minProperties !== undefined && keys.length < schema.minProperties) push("minProperties", { limit: schema.minProperties });
    if (schema.maxProperties !== undefined && keys.length > schema.maxProperties) push("maxProperties", { limit: schema.maxProperties });
    const props = schema.properties || {};
    for (const key of keys) {
      if (schema.propertyNames) check(schema.propertyNames, key, `${path}/${key}`, root, errors, depth + 1);
      if (Object.hasOwn(props, key)) check(props[key], value[key], `${path}/${key}`, root, errors, depth + 1);
      else if (schema.additionalProperties === false) errors.push({ path: `${path}/${key}`, keyword: "additionalProperties", params: { property: key } });
      else if (typeof schema.additionalProperties === "object") check(schema.additionalProperties, value[key], `${path}/${key}`, root, errors, depth + 1);
    }
  }
  if (schema.allOf) for (const sub of schema.allOf) check(sub, value, path, root, errors, depth + 1);
  const passes = (sub) => { const e = []; check(sub, value, path, root, e, depth + 1); return e.length === 0; };
  if (schema.anyOf && !schema.anyOf.some(passes)) push("anyOf");
  if (schema.oneOf && schema.oneOf.filter(passes).length !== 1) push("oneOf");
  if (schema.not && passes(schema.not)) push("not");
}

// Renvoie la liste des problèmes (vide si la valeur est valide).
export function validate(schema, value, { root = schema } = {}) {
  const errors = [];
  check(schema, value, "", root, errors, 0);
  return errors;
}

// Message développeur compact : « /players/min minimum {"limit":1} ».
export const formatErrors = (errors) => errors.map((e) => `${e.path || "/"} ${e.keyword} ${JSON.stringify(e.params)}`);
