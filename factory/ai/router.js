// Routeur IA hybride, indépendant des fournisseurs.
//
// Un fournisseur implémente une interface commune :
//   { id, tier: "deterministic" | "local" | "remote", supports(task), available(), run(task, input) }
// et renvoie { output, confidence?, costUsd? }. Les jeux et la fabrique ne parlent qu'au
// routeur : changer de fournisseur (OpenAI, Ollama, autre) ne touche à aucun jeu.
//
// Choix du moteur, du moins cher au plus cher :
//   1. déterministe (algorithmes : minimax, Monte-Carlo, analyse par lexique…) — gratuit
//   2. local (Ollama, Transformers.js dans le navigateur) — gratuit, si présent
//   3. distant (OpenAI via la passerelle) — payant, seulement si `allowRemote`
// On passe au niveau suivant seulement si le précédent est indisponible, échoue, ou rend un
// résultat moins sûr que `minConfidence`. Un modèle payant n'est donc jamais appelé quand un
// algorithme suffit (plafond de dépense par session : maxSessionCostUsd). Chaque fournisseur a un disjoncteur (machine à états) : après plusieurs
// échecs, il est mis de côté un moment au lieu d'être réessayé à chaque demande.
import { createMachine, circuitBreakerSpec } from "./engines/state-machine.js";
import { AIError } from "./core/errors.js";
import { safeLog } from "./core/redact.js";

export const TIERS = ["deterministic", "local", "remote"];
export const DEFAULT_MIN_CONFIDENCE = { "game.analyze": 0.6 };

export function createRouter({ providers = [], allowLocal = true, allowRemote = false, minConfidence = DEFAULT_MIN_CONFIDENCE, maxSessionCostUsd = 1, logger = null, now = () => Date.now() } = {}) {
  for (const p of providers) if (!TIERS.includes(p.tier) || typeof p.run !== "function") throw new Error(`fournisseur invalide : ${p.id}`);
  const ordered = [...providers].sort((a, b) => TIERS.indexOf(a.tier) - TIERS.indexOf(b.tier));
  const breakers = new Map(ordered.map((p) => [p.id, { machine: createMachine(circuitBreakerSpec(3), { failures: 0, elapsedMs: 0 }), failures: 0, openedAt: 0 }]));
  let spentUsd = 0;

  const usable = (p) => {
    const b = breakers.get(p.id);
    if (b.machine.state === "open") b.machine.send("tick", { elapsedMs: now() - b.openedAt });
    return b.machine.state !== "open";
  };
  const success = (p) => { const b = breakers.get(p.id); b.failures = 0; b.machine.send("success"); };
  const failure = (p) => {
    const b = breakers.get(p.id);
    b.failures++;
    const before = b.machine.state;
    b.machine.send("failure", { failures: b.failures });
    if (b.machine.state === "open" && before !== "open") b.openedAt = now();
  };

  return {
    providers: ordered.map((p) => ({ id: p.id, tier: p.tier })),
    spentUsd: () => spentUsd,
    breaker: (id) => breakers.get(id)?.machine.state ?? null,

    async run(task, input, options = {}) {
      const remoteOk = options.allowRemote ?? allowRemote;
      const localOk = options.allowLocal ?? allowLocal;
      const threshold = options.minConfidence ?? minConfidence[task] ?? 0;
      const attempts = [];
      let best = null;
      for (const p of ordered) {
        if (!p.supports(task)) continue;
        const skip = (outcome) => attempts.push({ provider: p.id, tier: p.tier, outcome });
        if (p.tier === "remote" && !remoteOk) { skip("not-allowed"); continue; }
        if (p.tier === "local" && !localOk) { skip("not-allowed"); continue; }
        if (p.tier === "remote" && spentUsd >= maxSessionCostUsd) { skip("budget"); continue; }
        if (!usable(p)) { skip("circuit-open"); continue; }
        if (!(await p.available())) { skip("unavailable"); continue; }
        try {
          const result = await p.run(task, input);
          success(p);
          spentUsd += result.costUsd ?? 0;
          const confidence = result.confidence ?? 1;
          const entry = { ...result, confidence, provider: p.id, tier: p.tier };
          attempts.push({ provider: p.id, tier: p.tier, outcome: confidence >= threshold ? "ok" : "low-confidence" });
          safeLog(logger, "ai.route", { task, provider: p.id, tier: p.tier, costUsd: result.costUsd ?? 0 });
          if (!best || confidence > best.confidence) best = entry;
          if (confidence >= threshold) return { ...entry, attempts };
        } catch (error) {
          failure(p);
          attempts.push({ provider: p.id, tier: p.tier, outcome: "error", code: error.code ?? "error" });
          safeLog(logger, "ai.route", { task, provider: p.id, tier: p.tier, code: error.code ?? "error" });
        }
      }
      if (best) return { ...best, attempts };
      const error = new AIError("unavailable", `aucun fournisseur pour ${task}`);
      error.attempts = attempts;
      throw error;
    },
  };
}

// Analyseur pour la fabrique de jeux : le routeur choisit entre lexique local et modèles.
export function routerAnalyzer(router, { allowRemote = false } = {}) {
  return async (description, { lang } = {}) => {
    const result = await router.run("game.analyze", { description, ...(lang ? { lang } : {}) }, { allowRemote });
    return { brief: result.output, engine: result.tier, costUsd: result.costUsd ?? 0, attempts: result.attempts };
  };
}
