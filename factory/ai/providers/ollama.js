// Fournisseur local Ollama (http://127.0.0.1:11434) : modèles ouverts sur la machine,
// gratuits, sans données envoyées à l'extérieur. Mêmes tâches, mêmes prompts et mêmes schémas
// que le fournisseur distant (ai/core/tasks.js), et même validation des sorties.
import { TASKS } from "../core/tasks.js";
import { validate } from "../../schema/validate.js";
import { unsafeStrings } from "../core/guard.js";
import { AIError } from "../core/errors.js";

export function createOllamaProvider({ url = "http://127.0.0.1:11434", model = "llama3.2", fetch: fetchImpl = globalThis.fetch, timeoutMs = 60000 } = {}) {
  const call = async (path, init, ms) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ms);
    try { return await fetchImpl(`${url}${path}`, { ...init, signal: controller.signal }); } finally { clearTimeout(timer); }
  };
  let known = null;
  return {
    id: `ollama:${model}`,
    tier: "local",
    supports: (task) => Object.hasOwn(TASKS, task),
    async available() {
      if (known !== null) return known;
      try {
        const res = await call("/api/tags", { method: "GET" }, 800);
        const tags = res.ok ? await res.json() : null;
        known = Boolean(tags?.models?.some((m) => m.name === model || m.name.startsWith(`${model}:`)));
      } catch { known = false; }
      return known;
    },
    async run(task, input) {
      const def = TASKS[task];
      if (validate(def.input, input).length) throw new AIError("invalid_input");
      const { system, user } = def.prompt(input);
      let res;
      try {
        res = await call("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model, stream: false, format: def.schema, options: { temperature: 0 }, messages: [{ role: "system", content: system }, { role: "user", content: user }] }) }, timeoutMs);
      } catch { throw new AIError("unavailable"); }
      if (!res.ok) throw new AIError("upstream", `HTTP ${res.status}`);
      let output;
      try { output = JSON.parse((await res.json()).message.content); } catch { throw new AIError("invalid_output"); }
      if (validate(def.schema, output).length || unsafeStrings(output).length || (def.check?.(output) ?? []).length) throw new AIError("invalid_output");
      return { output, confidence: typeof output.confidence === "number" ? output.confidence : 0.6, costUsd: 0 };
    },
  };
}
