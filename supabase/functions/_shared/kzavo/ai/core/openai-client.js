// Copie générée par factory/scripts/build-edge.mjs depuis factory/ : ne pas modifier ici.
// Client OpenAI centralisé, côté serveur uniquement (serveur local Node ou Supabase Edge
// Function). Le navigateur n'y a jamais accès : il passe par la passerelle (gateway.js).
//
// - Modèles choisis par l'orchestrateur (models.js) selon le besoin de chaque tâche : le moins
//   cher qui suffit, escalade vers une classe supérieure si la réponse est refusée.
// - Réponses structurées : API Responses avec text.format json_schema strict, puis
//   revalidation locale du JSON (schéma + contenu sûr). Une réponse non conforme est refusée.
// - Erreurs : codes stables (errors.js), nouvelles tentatives limitées sur 429/5xx/délai.
// - Limites : jetons de sortie plafonnés, débit et budget quotidien (budget.js).
// - Coûts : calculés depuis l'usage réel et la grille tarifaire de chaque modèle.
// - Cache : une demande identique ne coûte qu'une fois.
// - Modes : « mock » (défaut, aucune requête réelle), « live » (réseau, clé requise), « off ».
//
// La clé API n'est lue qu'à la construction, gardée dans une fermeture, jamais journalisée,
// jamais renvoyée, jamais incluse dans un message d'erreur (même pas celui d'OpenAI, qui peut
// en citer un morceau).
import { AIError } from "./errors.js";
import { estimateTokens } from "./budget.js";
import { createCache, fingerprint } from "./cache.js";
import { createModelOrchestrator } from "./models.js";
import { validate } from "../../schema/validate.js";
import { unsafeStrings } from "./guard.js";
import { safeLog } from "./redact.js";
import { mockFetch } from "./mock.js";

const RETRY_STATUS = new Set([408, 409, 429, 500, 502, 503, 504]);
// Échecs qui justifient d'essayer le modèle suivant du plan (classe supérieure ou secours).
const ESCALATE = new Set(["invalid_output", "truncated", "unavailable", "upstream", "timeout", "rate_limited"]);

export function createOpenAIClient({
  apiKey = null,
  mode = "mock",
  fetch: fetchImpl = globalThis.fetch,
  baseUrl = "https://api.openai.com/v1",
  pins = {},
  pricing = {},
  maxClass = "complex",
  orchestrator = createModelOrchestrator({ pins, pricing, maxClass }),
  budget = null,
  cache = createCache(),
  timeoutMs = 30000,
  // Temps total accordé à une génération (essais et modèles de secours compris) : il reste sous
  // la limite d'une Edge Function (150 s) et sous le délai d'attente de la page.
  deadlineMs = 120000,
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
  const stats = { calls: 0, cached: 0, failures: 0, escalations: 0, costUsd: 0, inputTokens: 0, outputTokens: 0, byModel: {} };
  let discovery = null;

  // `limitMs` : délai d'un appel (propre à la tâche) ; `deadline` : heure limite de la génération.
  async function post(body, { limitMs = timeoutMs, deadline = Infinity } = {}) {
    let lastError = null;
    for (let attempt = 0; attempt <= retries; attempt++) {
      if (attempt) await sleep(Math.min(8000, 500 * 2 ** (attempt - 1)));
      const wait = Math.min(limitMs, deadline - Date.now());
      if (wait < 5000) { lastError ??= new AIError("timeout"); break; }
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), wait);
      try {
        const res = await transport(`${baseUrl}/responses`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${live ? key : "mock"}` },
          body: JSON.stringify(body),
          signal: controller.signal,
        });
        if (res.ok) return await res.json();
        // Le corps d'erreur d'OpenAI n'est pas relu : il peut citer une partie de la clé.
        lastError = res.status === 401 || res.status === 403 ? new AIError("not_configured", `HTTP ${res.status}`)
          : res.status === 404 ? new AIError("unavailable", "modèle inconnu")
          : new AIError(res.status === 429 ? "rate_limited" : "upstream", `HTTP ${res.status}`);
        if (!RETRY_STATUS.has(res.status)) break;
      } catch (error) {
        lastError = error?.name === "AbortError" ? new AIError("timeout") : new AIError("unavailable", "réseau");
        // Un appel trop long ne se relance pas : il serait aussi long, et déjà facturé.
        if (lastError.code === "timeout") { clearTimeout(timer); break; }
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

  // Liste des modèles accessibles avec la clé (gratuit), une seule fois. En cas d'échec, le
  // catalogue par défaut de l'orchestrateur reste utilisé.
  async function discover() {
    if (!live || !key) return false;
    discovery ??= (async () => {
      try {
        const res = await fetchImpl(`${baseUrl}/models`, { headers: { Authorization: `Bearer ${key}` } });
        if (!res.ok) return false;
        const ok = orchestrator.setAvailable(((await res.json())?.data ?? []).map((m) => m?.id));
        safeLog(logger, "ai.models", { status: ok ? 200 : 204, models: orchestrator.roster().map((e) => `${e.class}:${e.id}`).join(" ") });
        return ok;
      } catch { return false; }
    })();
    return discovery;
  }

  const budgetLeft = () => {
    if (!budget?.snapshot) return Infinity;
    const s = budget.snapshot();
    return Math.max(0, s.limits.dailyBudgetUsd - s.spentUsd - s.reservedUsd);
  };
  const estimator = ({ system, user, schema, maxTokens }) => (id, prices) => {
    if (!prices[id]) throw new AIError("not_configured", "modèle sans tarif");
    const [inPrice, outPrice] = prices[id];
    return (estimateTokens(system + user + JSON.stringify(schema)) * inPrice + maxTokens * outPrice) / 1e6;
  };

  return {
    mode,
    configured: mode === "mock" || (live && Boolean(key)),
    orchestrator,
    discover,
    roster: () => orchestrator.roster(),
    stats: () => ({ ...stats, byModel: { ...stats.byModel }, cache: cache?.stats?.() ?? null }),

    // Coût maximal à réserver pour une tâche (tous les essais possibles, pire cas).
    async estimateCost({ needs = {}, system, user, schema, maxOutputTokens = 800 }) {
      await discover();
      const maxTokens = Math.min(maxOutputTokens, maxOutputTokensCap, budget?.limits?.maxOutputTokens ?? Infinity);
      return orchestrator.worstCase(needs, estimator({ system, user, schema, maxTokens }));
    },

    // Génère un JSON conforme à `schema`. `needs` ({ minClass, maxClass }) guide le choix du
    // modèle ; `model` l'impose. `budgetKey` identifie l'appelant pour les quotas.
    async generate({ task, needs = {}, model = null, system, user, schema, schemaName, maxOutputTokens = 800, budgetKey = "local", cacheable = true, check = null, timeoutMs: limitMs = timeoutMs }) {
      if (mode === "off") throw new AIError("disabled");
      const deadline = Date.now() + deadlineMs;
      if (live && !key) throw new AIError("not_configured", "OPENAI_API_KEY absente");
      await discover();
      const maxTokens = Math.min(maxOutputTokens, maxOutputTokensCap, budget?.limits?.maxOutputTokens ?? Infinity);
      const estimate = estimator({ system, user, schema, maxTokens });
      const left = budgetLeft();
      const plan = model ? [model] : orchestrator.plan(needs, { estimate, budgetLeftUsd: left });
      if (!plan.length) throw Number.isFinite(left) ? new AIError("budget_exceeded", "aucun modèle dans le budget") : new AIError("not_configured", "aucun modèle tarifé");

      const cacheKey = cacheable && cache ? fingerprint({ task, system, user, schemaName, mode, needs }) : null;
      const hit = cacheKey ? cache.get(cacheKey) : undefined;
      if (hit) {
        stats.cached++;
        safeLog(logger, "ai.cache", { task, model: hit.model, cached: true });
        return { ...hit, cached: true, costUsd: 0 };
      }

      let lastError = null;
      const attempts = plan.slice(0, model ? 1 : orchestrator.maxAttempts);
      for (const [i, id] of attempts.entries()) {
        try {
          const result = await attempt(id, { task, system, user, schema, schemaName, maxTokens, budgetKey, check, estimate, limitMs, deadline });
          if (i) stats.escalations++;
          if (cacheKey) cache.set(cacheKey, result);
          return { ...result, cached: false, attempts: i + 1 };
        } catch (error) {
          lastError = error;
          // Modèle de secours seulement s'il reste assez de temps pour qu'il ait une chance de finir.
          if (!ESCALATE.has(error.code) || i === attempts.length - 1 || deadline - Date.now() < Math.min(limitMs, 30000)) break;
          safeLog(logger, "ai.escalate", { task, model: id, code: error.code });
        }
      }
      throw lastError;
    },
  };

  async function attempt(model, { task, system, user, schema, schemaName, maxTokens, budgetKey, check, estimate, limitMs, deadline }) {
    const reservation = budget?.reserve({ key: budgetKey, estimatedCostUsd: estimate(model, orchestrator.pricing()) });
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
      }, { limitMs, deadline });
      usage = { inputTokens: data.usage?.input_tokens ?? 0, outputTokens: data.usage?.output_tokens ?? 0 };
      costUsd = orchestrator.costOf(model, usage);
      const output = readOutput(data);
      const problems = validate(schema, output);
      if (problems.length) throw new AIError("invalid_output", `${problems.length} écart(s) au schéma`);
      if (unsafeStrings(output).length) throw new AIError("invalid_output", "contenu non sûr");
      const extra = check?.(output) ?? [];
      if (extra.length) throw new AIError("invalid_output", extra.join(", ").slice(0, 120));
      stats.calls++;
      stats.byModel[model] = (stats.byModel[model] ?? 0) + 1;
      return { output, model, usage, costUsd, simulated: !live };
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
  }
}
