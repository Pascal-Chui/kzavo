// Configuration serveur de la couche IA (Node). Lit les variables d'environnement, puis le
// fichier .env.local à la racine du dépôt (ignoré par Git) pour celles qui manquent.
//
// La clé OpenAI n'est jamais affichée, journalisée ni renvoyée : publicSummary() ne dit que
// si elle est présente. Le mode par défaut est « mock » : aucune requête payante tant que
// KZAVO_AI_MODE=live n'est pas demandé explicitement.
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createOpenAIClient } from "../ai/core/openai-client.js";
import { createBudget } from "../ai/core/budget.js";
import { MODEL_CLASSES } from "../ai/core/models.js";
import { createCache } from "../ai/core/cache.js";
import { taskMockResponder } from "../ai/core/gateway.js";

export const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

// Lecture d'un fichier .env : KEY=VALUE, commentaires #, guillemets facultatifs.
export function parseEnvFile(text) {
  const out = {};
  for (const line of text.split(/\r?\n/)) {
    const m = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/.exec(line);
    if (!m || line.trim().startsWith("#")) continue;
    out[m[1]] = m[2].replace(/^(['"])(.*)\1$/, "$2");
  }
  return out;
}

export function loadServerConfig({ env = process.env, envFile = join(repoRoot, ".env.local") } = {}) {
  const file = envFile && existsSync(envFile) ? parseEnvFile(readFileSync(envFile, "utf8")) : {};
  const get = (name, fallback) => (env[name] !== undefined && env[name] !== "" ? env[name] : file[name] !== undefined && file[name] !== "" ? file[name] : fallback);
  const number = (name, fallback) => { const v = Number(get(name, fallback)); return Number.isFinite(v) && v >= 0 ? v : fallback; };
  // Tarifs par identifiant exact : complètent et remplacent ceux de l'orchestrateur.
  let pricing = {};
  try { pricing = JSON.parse(get("OPENAI_PRICING", "{}")); } catch { /* grille de l'orchestrateur */ }
  const maxClass = get("KZAVO_AI_MAX_CLASS", "complex");
  const apiKey = get("OPENAI_API_KEY", null);
  const mode = get("KZAVO_AI_MODE", "mock");
  return {
    mode: ["mock", "live", "off"].includes(mode) ? mode : "mock",
    // Gardée ici pour construire le client ; ne jamais sérialiser cet objet tel quel.
    apiKey,
    hasKey: Boolean(apiKey),
    keySource: env.OPENAI_API_KEY ? "environment" : file.OPENAI_API_KEY ? ".env.local" : null,
    // Modèles imposés par classe (vide = choix automatique de l'orchestrateur).
    pins: Object.fromEntries(MODEL_CLASSES.map((c) => [c, get(`OPENAI_MODEL_${c.toUpperCase()}`, null)]).filter(([, v]) => v)),
    maxClass: MODEL_CLASSES.includes(maxClass) ? maxClass : "complex",
    pricing,
    limits: {
      maxRequestsPerMinute: number("KZAVO_AI_MAX_REQUESTS_PER_MINUTE", 10),
      maxOutputTokens: number("KZAVO_AI_MAX_OUTPUT_TOKENS", 4000),
      dailyBudgetUsd: number("KZAVO_AI_DAILY_BUDGET_USD", 0.5),
    },
    ollama: { url: get("OLLAMA_URL", "http://127.0.0.1:11434"), model: get("OLLAMA_MODEL", "llama3.2") },
  };
}

// Résumé affichable : tout sauf la clé.
export function publicSummary(config) {
  const { apiKey, ...rest } = config;
  return { ...rest, hasKey: Boolean(apiKey) };
}

export function createServerClient(config, { logger = null, fetch } = {}) {
  return createOpenAIClient({
    apiKey: config.mode === "live" ? config.apiKey : null,
    mode: config.mode,
    pins: config.pins,
    pricing: config.pricing,
    maxClass: config.maxClass,
    budget: createBudget(config.limits),
    cache: createCache(),
    maxOutputTokensCap: config.limits.maxOutputTokens,
    logger,
    mockResponder: taskMockResponder,
    ...(fetch ? { fetch } : {}),
  });
}
