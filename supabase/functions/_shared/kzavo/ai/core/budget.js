// Copie générée par factory/scripts/build-edge.mjs depuis factory/ : ne pas modifier ici.
// Limites de consommation et suivi des coûts (version mémoire, pour le serveur local et les
// tests ; en production, les mêmes règles sont appliquées par la base Supabase).
//
// - Débit : au plus N requêtes par minute et par clé (utilisateur ou « local »).
// - Jetons : un plafond de jetons de sortie par requête.
// - Budget : une dépense quotidienne maximale (USD), estimée avant l'appel (pire cas) puis
//   corrigée avec l'usage réel. Plafond atteint → l'IA distante se coupe d'elle-même jusqu'au
//   lendemain (disjoncteur), sans intervention.
import { AIError } from "./errors.js";

// Tarifs en USD par million de jetons : { modèle: [entrée, sortie] }. À tenir à jour (.env).
export const DEFAULT_PRICING = { "gpt-4.1-mini": [0.4, 1.6], "gpt-4.1": [2, 8] };

export function costOf(model, { inputTokens = 0, outputTokens = 0 }, pricing = DEFAULT_PRICING) {
  const price = pricing[model];
  // Modèle sans tarif connu : on refuse de deviner (pas de dépense non suivie).
  if (!price) throw new AIError("not_configured", `tarif inconnu pour ${model}`);
  return (inputTokens * price[0] + outputTokens * price[1]) / 1e6;
}

// Estimation prudente (≈ 3 caractères par jeton, sortie au plafond).
export const estimateTokens = (text) => Math.ceil(String(text).length / 3);

const dayOf = (ms) => new Date(ms).toISOString().slice(0, 10);

export function createBudget({ maxRequestsPerMinute = 10, maxOutputTokens = 4000, dailyBudgetUsd = 0.5, now = () => Date.now() } = {}) {
  const windows = new Map(); // clé → horodatages de la dernière minute
  let day = dayOf(now());
  let spent = 0, reserved = 0, requests = 0, tokensIn = 0, tokensOut = 0;
  let tripped = false;
  const roll = () => {
    const today = dayOf(now());
    if (today !== day) { day = today; spent = 0; reserved = 0; requests = 0; tokensIn = 0; tokensOut = 0; tripped = false; }
  };
  return {
    limits: { maxRequestsPerMinute, maxOutputTokens, dailyBudgetUsd },
    // Avant l'appel : refuse si débit, plafond ou budget dépassés ; sinon réserve le pire cas.
    reserve({ key = "local", estimatedCostUsd }) {
      roll();
      if (tripped) throw new AIError("budget_exceeded", "disjoncteur quotidien");
      const t = now();
      const recent = (windows.get(key) || []).filter((x) => t - x < 60000);
      if (recent.length >= maxRequestsPerMinute) throw new AIError("rate_limited");
      if (spent + reserved + estimatedCostUsd > dailyBudgetUsd) {
        if (spent + reserved >= dailyBudgetUsd) tripped = true;
        throw new AIError("budget_exceeded");
      }
      recent.push(t);
      windows.set(key, recent);
      reserved += estimatedCostUsd;
      return { estimatedCostUsd, release: () => { reserved = Math.max(0, reserved - estimatedCostUsd); } };
    },
    // Après l'appel : la réservation est remplacée par le coût réel.
    commit(reservation, { costUsd = 0, inputTokens = 0, outputTokens = 0 } = {}) {
      roll();
      reservation?.release();
      spent += costUsd;
      requests++;
      tokensIn += inputTokens;
      tokensOut += outputTokens;
      if (spent >= dailyBudgetUsd) tripped = true;
    },
    snapshot: () => { roll(); return { day, spentUsd: spent, reservedUsd: reserved, requests, inputTokens: tokensIn, outputTokens: tokensOut, disabled: tripped, limits: { maxRequestsPerMinute, maxOutputTokens, dailyBudgetUsd } }; },
  };
}
