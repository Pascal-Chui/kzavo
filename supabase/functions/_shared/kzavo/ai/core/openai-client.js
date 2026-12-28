// Copie générée par factory/scripts/build-edge.mjs depuis factory/ : ne pas modifier ici.
// Client OpenAI centralisé, côté serveur uniquement (serveur local Node ou Supabase Edge
// Function). Le navigateur n'y a jamais accès : il passe par la passerelle (gateway.js).
//
// - Modèles configurables par niveau (« default », « complex »).
// - Réponses structurées : API Responses avec text.format json_schema strict, puis
//   revalidation locale du JSON (schéma + contenu sûr). Une réponse non conforme est refusée.
// - Erreurs : codes stables (errors.js), nouvelles tentatives limitées sur 429/5xx/délai.
// - Limites : jetons de sortie plafonnés, débit et budget quotidien (budget.js).
// - Coûts : calculés depuis l'usage réel et la grille tarifaire configurée.
// - Cache : une demande identique ne coûte qu'une fois.
// - Modes : « mock » (défaut, aucune requête réelle), « live » (réseau, clé requise), « off ».
//
// La clé API n'est lue qu'à la construction, gardée dans une fermeture, jamais journalisée,
// jamais renvoyée, jamais incluse dans un message d'erreur (même pas celui d'OpenAI, qui peut
// en citer un morceau).
import { AIError } from "./errors.js";
import { costOf, estimateTokens, DEFAULT_PRICING } from "./budget.js";
import { createCache, fingerprint } from "./cache.js";
import { validate } from "../../schema/validate.js";
import { unsafeStrings } from "./guard.js";
import { safeLog } from "./redact.js";
import { mockFetch } from "./mock.js";

export const DEFAULT_MODELS = { default: "gpt-4.1-mini", complex: "gpt-4.1" };
const RETRY_STATUS = new Set([408, 409, 429, 500, 502, 503, 504]);

export function createOpenAIClient({
  apiKey = null,
  mode = "mock",
  fetch: fetchImpl = globalThis.fetch,
  baseUrl = "https://api.openai.com/v1",
  models = DEFAULT_MODELS,
  pricing = DEFAULT_PRICING,
  budget = null,
  cache = createCache(),
  timeoutMs = 30000,
  retries = 2,
  maxOutputTokensCap = 4000,
  logger = null,
  mockResponder = null,
  sleep = (ms) => new Promise((r) => setTimeout(r, ms)),
} = {}) {
  if (!["mock", "live", "off"].includes(mode)) throw new Error(`mode IA inconnu : ${mode}`);
  const live = mode === "live";
  const transport = live ? fetchImpl : mockFetch(mockResponder);
  const key = apiKey; // jamais exposée hors de cette fermeture
  const stats = { calls: 0, cached: 0, failures: 0, costUsd: 0, inputTokens: 0, outputTokens: 0 };

  async function post(body) {
    let lastError = null;
    for (let attempt = 0; attempt <= retries; attempt++) {
      if (attempt) await sleep(Math.min(8000, 500 * 2 ** (attempt - 1)));
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const res = await transport(`${baseUrl}/responses`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${live ? key : "mock"}` },
          body: JSON.stringify(body),
          signal: controller.signal,
        });
        if (res.ok) return await res.json();
        // Le corps d'erreur d'OpenAI n'est pas relu : il peut citer une partie de la clé.
        lastError = res.status === 401 || res.status === 403 ? new AIError("not_configured", `HTTP ${res.status}`) : new AIError(res.status === 429 ? "rate_limited" : "upstream", `HTTP ${res.status}`);
        if (!RETRY_STATUS.has(res.status)) break;
      } catch (error) {
        lastError = error?.name === "AbortError" ? new AIError("timeout") : new AIError("unavailable", "réseau");
      } finally {
        clearTimeout(timer);
      }
      safeLog(logger, "ai.retry", { attempt: attempt + 1, code: lastError.code });
    }
    throw lastError;
  }

  function readOutput(data) {
    if (data.status === "incomplete") throw new AIError("truncated", data.incomplete_details?.reason ?? "");
    const parts = (data.output || []).flatMap((o) => o.content || []);
    if (parts.some((c) => c.type === "refusal")) throw new AIError("refused");
    const text = typeof data.output_text === "string" ? data.output_text : parts.filter((c) => c.type === "output_text").map((c) => c.text).join("");
    try { return JSON.parse(text); } catch { throw new AIError("invalid_output", "JSON illisible"); }
  }

  return {
    mode,
    configured: mode === "mock" || (live && Boolean(key)),
    models: { ...models },
    stats: () => ({ ...stats, cache: cache?.stats?.() ?? null }),

    // Génère un JSON conforme à `schema`. `budgetKey` identifie l'appelant pour les quotas.
    async generate({ task, tier = "default", system, user, schema, schemaName, maxOutputTokens = 800, budgetKey = "local", cacheable = true, check = null }) {
      if (mode === "off") throw new AIError("disabled");
      if (live && !key) throw new AIError("not_configured", "OPENAI_API_KEY absente");
      const model = models[tier] ?? models.default;
      const maxTokens = Math.min(maxOutputTokens, maxOutputTokensCap, budget?.limits?.maxOutputTokens ?? Infinity);
      const cacheKey = cacheable && cache ? fingerprint({ task, model, system, user, schemaName, mode }) : null;
      const hit = cacheKey ? cache.get(cacheKey) : undefined;
      if (hit) {
        stats.cached++;
        safeLog(logger, "ai.cache", { task, model, cached: true });
        return { ...hit, cached: true, costUsd: 0 };
      }
      const estimate = costOf(model, { inputTokens: estimateTokens(system + user + JSON.stringify(schema)), outputTokens: maxTokens }, pricing);
      const reservation = budget?.reserve({ key: budgetKey, estimatedCostUsd: estimate });
      const started = Date.now();
      let usage = { inputTokens: 0, outputTokens: 0 }, costUsd = 0;
      try {
        const data = await post({
          model,
          instructions: system,
          input: user,
          max_output_tokens: maxTokens,
          store: false,
          text: { format: { type: "json_schema", name: schemaName, schema, strict: true } },
        });
        usage = { inputTokens: data.usage?.input_tokens ?? 0, outputTokens: data.usage?.output_tokens ?? 0 };
        costUsd = costOf(model, usage, pricing);
        const output = readOutput(data);
        const problems = validate(schema, output);
        if (problems.length) throw new AIError("invalid_output", `${problems.length} écart(s) au schéma`);
        if (unsafeStrings(output).length) throw new AIError("invalid_output", "contenu non sûr");
        const extra = check?.(output) ?? [];
        if (extra.length) throw new AIError("invalid_output", extra.join(", ").slice(0, 120));
        stats.calls++;
        const result = { output, model, usage, costUsd, simulated: !live };
        if (cacheKey) cache.set(cacheKey, result);
        return { ...result, cached: false };
      } catch (error) {
        stats.failures++;
        throw error instanceof AIError ? error : new AIError("upstream");
      } finally {
        // L'usage réel est compté même si la réponse est refusée : elle a été facturée.
        budget?.commit(reservation, { costUsd, ...usage });
        stats.costUsd += costUsd;
        stats.inputTokens += usage.inputTokens;
        stats.outputTokens += usage.outputTokens;
        safeLog(logger, "ai.call", { task, model, latencyMs: Date.now() - started, costUsd: Math.round(costUsd * 1e6) / 1e6, inputTokens: usage.inputTokens, outputTokens: usage.outputTokens });
      }
    },
  };
}
