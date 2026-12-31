// Copie générée par factory/scripts/build-edge.mjs depuis factory/ : ne pas modifier ici.
// Passerelle IA : traitement d'une requête { task, input } venue du navigateur.
// Partagée par le serveur local (factory/server/dev-server.mjs) et la Supabase Edge Function
// (supabase/functions/ai-gateway), qui ne font que fournir l'authentification, les quotas et
// le client OpenAI.
//
// Ordre des contrôles : service activé → utilisateur authentifié → autorisé → requête valide
// (tâche connue, entrée conforme, texte nettoyé) → quota réservé → appel → sortie validée →
// usage enregistré. Réponse : { status, body } sans jamais de secret ni de texte utilisateur.
import { TASKS } from "./tasks.js";
import { AIError } from "./errors.js";
import { validate } from "../../schema/validate.js";
import { sanitizeText, detectInjection } from "./guard.js";
import { safeLog } from "./redact.js";

const requestSchema = {
  type: "object",
  additionalProperties: false,
  required: ["task", "input"],
  properties: { task: { type: "string", maxLength: 40 }, input: { type: "object" } },
};

const fail = (error) => {
  const e = error instanceof AIError ? error : new AIError("upstream");
  return { status: e.status, body: { ok: false, error: e.toJSON() } };
};

// deps : { enabled, user: { id, allowed, logId? } | null, client, quota?, logger? }
// user.logId : pseudonyme écrit dans les journaux à la place de l'identifiant réel.
// quota (production) : { reserve({ user, task, estimatedCostUsd }) → { ok, reason, requestId },
//                        commit({ requestId, costUsd, inputTokens, outputTokens, status }) }
export async function handleAIRequest(body, { enabled, user, client, quota = null, logger = null } = {}) {
  const started = Date.now();
  let task = null, reservation = null;
  try {
    if (!enabled) throw new AIError("disabled");
    if (!user?.id) throw new AIError("unauthorized");
    if (!user.allowed) throw new AIError("forbidden");
    if (validate(requestSchema, body).length) throw new AIError("invalid_input", "requête");
    task = TASKS[body.task];
    if (!task || !Object.hasOwn(TASKS, body.task)) throw new AIError("invalid_input", "tâche");
    if (validate(task.input, body.input).length) throw new AIError("invalid_input", "entrée");
    const input = structuredClone(body.input);
    let flagged = false;
    if (task.freeText) {
      input[task.freeText] = sanitizeText(input[task.freeText]);
      flagged = detectInjection(input[task.freeText]).flagged;
    }
    const { system, user: prompt } = task.prompt(input);
    if (quota) {
      // Pire cas : tous les modèles que l'orchestrateur pourrait essayer pour cette tâche.
      const estimatedCostUsd = await client.estimateCost({ needs: task.needs, system, user: prompt, schema: task.schema, maxOutputTokens: task.maxOutputTokens });
      reservation = await quota.reserve({ user: user.id, task: body.task, estimatedCostUsd });
      if (!reservation?.ok) throw new AIError(reservation?.reason === "disabled" ? "disabled" : reservation?.reason === "budget" ? "budget_exceeded" : "rate_limited");
    }
    const result = await client.generate({
      task: body.task,
      needs: task.needs,
      system,
      user: prompt,
      schema: task.schema,
      schemaName: task.schemaName,
      maxOutputTokens: task.maxOutputTokens,
      timeoutMs: task.timeoutMs,
      budgetKey: user.id,
      check: task.check,
    });
    if (reservation) await quota.commit({ requestId: reservation.requestId, costUsd: result.costUsd, inputTokens: result.usage.inputTokens, outputTokens: result.usage.outputTokens, status: "ok" });
    safeLog(logger, "ai.request", { task: body.task, status: 200, model: result.model, costUsd: result.costUsd, cached: result.cached, flagged, latencyMs: Date.now() - started, user: user.logId ?? user.id });
    return { status: 200, body: { ok: true, task: body.task, output: result.output, model: result.model, usage: result.usage, costUsd: result.costUsd, cached: result.cached, simulated: result.simulated } };
  } catch (error) {
    if (reservation?.ok) await quota.commit({ requestId: reservation.requestId, costUsd: 0, inputTokens: 0, outputTokens: 0, status: error.code ?? "error" }).catch(() => {});
    const response = fail(error);
    safeLog(logger, "ai.request", { task: body?.task && TASKS[body.task] ? body.task : "?", status: response.status, code: response.body.error.code, latencyMs: Date.now() - started, user: user?.logId ?? user?.id });
    return response;
  }
}

// Réponse simulée par tâche (mode mock) : branchée sur le faux transport du client.
export function taskMockResponder(body) {
  const name = { kzavo_brief: "game.analyze", kzavo_questions: "content.questions", kzavo_quiz: "quiz.create" }[body.text?.format?.name];
  const task = TASKS[name];
  if (!task?.mock) return null;
  // Le prompt contient l'entrée : pour l'analyse, on récupère la description entre balises.
  if (name === "game.analyze") {
    const match = /<user_description>\n([\s\S]*)\n<\/user_description>/.exec(body.input);
    return task.mock({ description: match ? match[1] : "" });
  }
  if (name === "quiz.create") {
    return task.mock({ kind: /Kind: (choices|clues)/.exec(body.input)?.[1] ?? "choices", count: Number(/Number of items: (\d+)/.exec(body.input)?.[1] ?? 3), lang: /Language: ([a-z]{2})/.exec(body.input)?.[1] ?? "fr" });
  }
  const theme = /Theme: ([a-z]+)/.exec(body.input)?.[1] ?? "sciences";
  const count = Number(/Number of questions: (\d+)/.exec(body.input)?.[1] ?? 1);
  return task.mock({ theme, count });
}
