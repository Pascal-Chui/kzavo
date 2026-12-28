// Copie générée par factory/scripts/build-edge.mjs depuis factory/ : ne pas modifier ici.
// Journalisation sans données sensibles.
//
// - redact(text) masque tout ce qui ressemble à une clé ou un jeton (OpenAI, Supabase, JWT,
//   en-têtes Authorization), aux adresses e-mail et aux longues suites hexadécimales.
// - safeLog() n'écrit qu'une liste blanche de champs techniques : jamais le texte d'un joueur,
//   jamais une réponse de modèle, jamais un en-tête.
const PATTERNS = [
  [/\bsk-[A-Za-z0-9_-]{8,}/g, "sk-***"],
  [/\b(?:sb_secret|sb_publishable)_[A-Za-z0-9_-]{8,}/g, "sb_***"],
  [/\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g, "jwt-***"],
  [/\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{8,}/gi, "$1 ***"],
  [/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, "***@***"],
  [/\b[a-f0-9]{32,}\b/gi, "hex-***"],
];

export function redact(value) {
  let text = typeof value === "string" ? value : JSON.stringify(value ?? null);
  for (const [re, by] of PATTERNS) text = text.replace(re, by);
  return text;
}

export const LOG_FIELDS = ["event", "task", "provider", "tier", "model", "status", "code", "inputTokens", "outputTokens", "costUsd", "latencyMs", "cached", "flagged", "user", "attempt", "models"];

// `user` doit déjà être un identifiant pseudonyme (empreinte), jamais une adresse.
export function safeLog(logger, event, fields = {}) {
  if (!logger) return;
  const entry = { event };
  for (const key of LOG_FIELDS) if (key !== "event" && fields[key] !== undefined) entry[key] = typeof fields[key] === "string" ? redact(fields[key]).slice(0, 80) : fields[key];
  logger(entry);
}

// Empreinte courte et non réversible d'un identifiant (pour compter sans identifier).
export async function pseudonym(id, salt = "kzavo") {
  const data = new TextEncoder().encode(`${salt}:${id}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].slice(0, 8).map((b) => b.toString(16).padStart(2, "0")).join("");
}
