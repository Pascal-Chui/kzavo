// KZAVO — passerelle IA (Supabase Edge Function, Deno).
//
// Le site (GitHub Pages, statique) n'a jamais la clé OpenAI : il appelle cette fonction avec
// le jeton de session de l'utilisateur. La fonction vérifie, dans l'ordre :
//   origine autorisée → passerelle activée → utilisateur authentifié (Google) → liste
//   blanche, rôle créateur ou tâche ouverte à tous (ai_settings.open_tasks) → requête valide → quota et plafond réservés en base → appel → sortie validée →
//   usage enregistré.
// Toute la logique est dans ../_shared/kzavo (copie générée de factory/, testée sous Node).
//
// Secrets (supabase secrets set …) : OPENAI_API_KEY, KZAVO_AI_MODE, KZAVO_AI_GATEWAY_ENABLED,
// KZAVO_ALLOWED_ORIGINS, KZAVO_AI_MAX_CLASS, OPENAI_MODEL_FAST|BALANCED|COMPLEX (facultatifs),
// OPENAI_PRICING.
// SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont fournis automatiquement par Supabase.
import { createClient } from "npm:@supabase/supabase-js@2.49.4";
import { handleAIRequest, taskMockResponder } from "../_shared/kzavo/ai/core/gateway.js";
import { createOpenAIClient } from "../_shared/kzavo/ai/core/openai-client.js";
import { createCache } from "../_shared/kzavo/ai/core/cache.js";
import { pseudonym } from "../_shared/kzavo/ai/core/redact.js";

const env = (name: string, fallback = "") => Deno.env.get(name) ?? fallback;
const MAX_BODY = 16 * 1024;
const origins = env("KZAVO_ALLOWED_ORIGINS", "https://pascal-chui.github.io").split(",").map((o) => o.trim()).filter(Boolean);
const mode = ["mock", "live", "off"].includes(env("KZAVO_AI_MODE", "mock")) ? env("KZAVO_AI_MODE", "mock") : "mock";
// Interrupteur général, en plus de ai_settings.enabled en base : les deux doivent être ouverts.
const gatewayEnabled = env("KZAVO_AI_GATEWAY_ENABLED", "false") === "true";
// Tarifs par identifiant exact (complètent ceux de l'orchestrateur) ; classe maximale autorisée.
let pricing = {};
try { pricing = JSON.parse(env("OPENAI_PRICING", "{}")); } catch { /* grille de l'orchestrateur */ }
const maxClass = env("KZAVO_AI_MAX_CLASS", "complex");
// Modèles imposés par classe (vide = choix automatique après découverte des modèles accessibles).
const pins = Object.fromEntries(["fast", "balanced", "complex", "flagship"].map((c) => [c, env(`OPENAI_MODEL_${c.toUpperCase()}`)]).filter(([, v]) => v));

const log = (entry: Record<string, unknown>) => console.log(JSON.stringify(entry));
const admin = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false, autoRefreshToken: false } });
const client = createOpenAIClient({
  apiKey: mode === "live" ? env("OPENAI_API_KEY") || null : null,
  mode,
  pins,
  pricing,
  maxClass: ["fast", "balanced", "complex", "flagship"].includes(maxClass) ? maxClass : "complex",
  budget: null, // les quotas font foi en base (ai_reserve / ai_commit)
  cache: createCache({ maxEntries: 100 }),
  logger: log,
  mockResponder: taskMockResponder,
});

const quota = {
  async reserve({ user, task, estimatedCostUsd }: { user: string; task: string; estimatedCostUsd: number }) {
    const { data, error } = await admin.rpc("ai_reserve", { p_user: user, p_task: task, p_estimated: estimatedCostUsd });
    if (error || !data) return { ok: false, reason: "disabled" };
    return { ok: data.ok === true, reason: data.reason === "quota" ? "rate" : data.reason, requestId: data.request_id };
  },
  async commit({ requestId, costUsd, inputTokens, outputTokens, status }: { requestId: string; costUsd: number; inputTokens: number; outputTokens: number; status: string }) {
    await admin.rpc("ai_commit", { p_request: requestId, p_cost: costUsd, p_input: inputTokens, p_output: outputTokens, p_status: status });
  },
};

async function openTasks(): Promise<string[]> {
  const { data } = await admin.from("ai_settings").select("open_tasks").eq("id", true).maybeSingle();
  return Array.isArray(data?.open_tasks) ? data.open_tasks : [];
}

async function databaseEnabled() {
  const { data } = await admin.from("ai_settings").select("enabled").eq("id", true).maybeSingle();
  return data?.enabled === true;
}

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin") ?? "";
  const allowedOrigin = origins.includes(origin);
  const headers: Record<string, string> = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
  if (allowedOrigin) Object.assign(headers, { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Headers": "authorization, apikey, content-type", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", Vary: "Origin" });
  const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers });

  if (origin && !allowedOrigin) return json(403, { ok: false, error: { code: "forbidden", key: "ai.unauthorized" } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method === "GET") return json(200, { enabled: gatewayEnabled && mode !== "off" && (await databaseEnabled()) });
  if (req.method !== "POST") return json(405, { ok: false });

  const length = Number(req.headers.get("Content-Length") ?? "0");
  if (length > MAX_BODY) return json(413, { ok: false, error: { code: "invalid_input", key: "ai.invalid" } });
  const raw = await req.text();
  if (raw.length > MAX_BODY) return json(413, { ok: false, error: { code: "invalid_input", key: "ai.invalid" } });
  let body = null;
  try { body = JSON.parse(raw); } catch { /* corps illisible : refusé par la passerelle */ }

  // Authentification : un vrai compte (le jeton anonyme du projet ne suffit pas).
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  let user = null;
  if (token) {
    const { data } = await admin.auth.getUser(token);
    if (data?.user && !data.user.is_anonymous) {
      // Autorisé : inscrit sur la liste blanche, ou créateur de jeux (rôle attribué par le service).
      const { data: row } = await admin.from("ai_allowlist").select("user_id").eq("user_id", data.user.id).maybeSingle();
      const { data: profile } = row ? { data: null } : await admin.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
      // Tâches ouvertes à tout compte connecté (ex. quiz.create), avec leur propre quota par jour.
      const open = !row && !["creator", "admin"].includes(profile?.role) && typeof body?.task === "string" && (await openTasks()).includes(body.task);
      user = { id: data.user.id, allowed: Boolean(row) || ["creator", "admin"].includes(profile?.role) || open, logId: await pseudonym(data.user.id) };
    }
  }

  const result = await handleAIRequest(body, { enabled: gatewayEnabled && mode !== "off", user, client, quota, logger: log });
  return json(result.status, result.body);
});
