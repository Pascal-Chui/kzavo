// Copie générée par factory/scripts/build-edge.mjs depuis factory/ : ne pas modifier ici.
// Erreurs de la couche IA : un code stable, un statut HTTP et une clé de traduction.
// Aucun message ne contient de secret ni de donnée de la requête.
export const AI_ERRORS = {
  disabled: { status: 503, key: "ai.disabled" },
  unauthorized: { status: 401, key: "ai.unauthorized" },
  forbidden: { status: 403, key: "ai.unauthorized" },
  rate_limited: { status: 429, key: "ai.rateLimited" },
  budget_exceeded: { status: 429, key: "ai.budget" },
  invalid_input: { status: 400, key: "ai.invalid" },
  invalid_output: { status: 502, key: "ai.invalid" },
  refused: { status: 502, key: "ai.invalid" },
  truncated: { status: 502, key: "ai.invalid" },
  timeout: { status: 504, key: "ai.unavailable" },
  upstream: { status: 502, key: "ai.error" },
  unavailable: { status: 503, key: "ai.unavailable" },
  not_configured: { status: 503, key: "ai.disabled" },
};

export class AIError extends Error {
  constructor(code, detail = "") {
    const info = AI_ERRORS[code] ?? AI_ERRORS.upstream;
    super(`${code}${detail ? ` : ${detail}` : ""}`);
    this.code = AI_ERRORS[code] ? code : "upstream";
    this.status = info.status;
    this.key = info.key;
    // Erreur temporaire : on peut réessayer plus tard ou basculer vers un autre fournisseur.
    this.retryable = ["rate_limited", "timeout", "upstream", "unavailable"].includes(this.code);
  }
  toJSON() { return { code: this.code, key: this.key }; }
}
