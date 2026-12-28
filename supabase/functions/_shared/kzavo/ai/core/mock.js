// Copie générée par factory/scripts/build-edge.mjs depuis factory/ : ne pas modifier ici.
// Mode de test sans appel réel : un faux transport qui répond comme l'API Responses d'OpenAI.
// Le client suit exactement le même chemin (requête, usage, coût, validation, cache, budget) ;
// seule la requête réseau est remplacée. Aucune clé n'est nécessaire.
//
// `responder(body)` peut fournir la sortie (par tâche) ; sinon une sortie minimale conforme au
// schéma demandé est fabriquée.
const pickType = (t) => (Array.isArray(t) ? t.find((x) => x !== "null") ?? t[0] : t);

export function sampleFromSchema(schema, root = schema) {
  if (schema.$ref) return sampleFromSchema(schema.$ref.slice(2).split("/").reduce((n, k) => n[k], root), root);
  if (schema.const !== undefined) return schema.const;
  if (schema.enum) return schema.enum.find((v) => v !== null) ?? schema.enum[0];
  if (schema.anyOf) return sampleFromSchema(schema.anyOf.find((s) => s.type !== "null") ?? schema.anyOf[0], root);
  switch (pickType(schema.type)) {
    case "object": return Object.fromEntries((schema.required || Object.keys(schema.properties || {})).map((k) => [k, sampleFromSchema(schema.properties[k], root)]));
    case "array": return Array.from({ length: schema.minItems ?? 0 }, () => sampleFromSchema(schema.items, root));
    case "integer": case "number": return schema.minimum ?? 0;
    case "boolean": return false;
    case "null": return null;
    default: return "mock".padEnd(schema.minLength ?? 0, "x");
  }
}

export function mockFetch(responder = null) {
  return async (url, init) => {
    const body = JSON.parse(init.body);
    const schema = body.text?.format?.schema ?? {};
    const output = (await responder?.(body)) ?? sampleFromSchema(schema);
    const text = JSON.stringify(output);
    const payload = {
      id: "resp_mock",
      object: "response",
      status: "completed",
      model: body.model,
      output: [{ type: "message", role: "assistant", content: [{ type: "output_text", text }] }],
      usage: { input_tokens: Math.ceil(((body.instructions || "").length + JSON.stringify(body.input).length) / 4), output_tokens: Math.ceil(text.length / 4) },
    };
    return { ok: true, status: 200, json: async () => payload };
  };
}
