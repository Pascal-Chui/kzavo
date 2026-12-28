// Fournisseurs distants (modèles génératifs payants), toujours derrière un serveur :
//
// - createGatewayProvider : pour le navigateur. Appelle la passerelle KZAVO (Supabase Edge
//   Function en production, serveur local en développement). Le navigateur n'envoie que
//   { task, input } et le jeton de session de l'utilisateur ; il ne voit jamais la clé OpenAI.
// - createServerProvider : pour les scripts Node. Appelle la passerelle en mémoire avec le
//   client OpenAI du serveur (mock par défaut).
import { TASKS } from "../core/tasks.js";
import { AIError } from "../core/errors.js";
import { handleAIRequest } from "../core/gateway.js";

export function createGatewayProvider({ url, getToken = async () => null, fetch: fetchImpl = globalThis.fetch, timeoutMs = 45000 } = {}) {
  let health = null;
  return {
    id: "gateway",
    tier: "remote",
    supports: (task) => Object.hasOwn(TASKS, task),
    async available() {
      if (!url) return false;
      if (health !== null) return health;
      try {
        const token = await getToken();
        const res = await fetchImpl(url, { method: "GET", headers: token ? { Authorization: `Bearer ${token}` } : {} });
        health = res.ok && (await res.json()).enabled === true;
      } catch { health = false; }
      return health;
    },
    async run(task, input) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      let res;
      try {
        const token = await getToken();
        res = await fetchImpl(url, { method: "POST", headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify({ task, input }), signal: controller.signal });
      } catch { throw new AIError("unavailable"); } finally { clearTimeout(timer); }
      const body = await res.json().catch(() => null);
      if (!body?.ok) throw new AIError(body?.error?.code ?? "upstream");
      return { output: body.output, confidence: typeof body.output?.confidence === "number" ? body.output.confidence : 0.8, costUsd: body.costUsd ?? 0, usage: body.usage, model: body.model };
    },
  };
}

export function createServerProvider(client, { user = { id: "local", allowed: true }, logger = null } = {}) {
  return {
    id: `openai:${client.mode}`,
    tier: "remote",
    supports: (task) => Object.hasOwn(TASKS, task),
    available: async () => client.configured && client.mode !== "off",
    async run(task, input) {
      const { body } = await handleAIRequest({ task, input }, { enabled: true, user, client, logger });
      if (!body.ok) throw new AIError(body.error.code);
      return { output: body.output, confidence: typeof body.output?.confidence === "number" ? body.output.confidence : 0.8, costUsd: body.costUsd, usage: body.usage, model: body.model };
    },
  };
}
