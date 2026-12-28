// Propositions de nouvelles briques (kzavo-proposal/1).
//
// Quand une fonctionnalité demandée n'est fournie par aucune brique, la fabrique ne l'invente
// pas : elle rédige une proposition structurée (interface suggérée, jeux concernés, éléments
// de la description), en statut « pending-review ». Aucun code n'est généré ni exécuté.
// Un humain la relit (scripts/proposals.mjs) ; une fois acceptée, un développeur écrit la
// brique, son manifeste et ses tests, et la bibliothèque s'enrichit.
import { FEATURES } from "./features.js";
import { validate } from "../schema/validate.js";

export const PROPOSAL_FORMAT = "kzavo-proposal/1";

// Interfaces suggérées pour les fonctionnalités connues de la feuille de route.
const HINTS = {
  "movement.pieces": { type: "pieces", actions: ["move"], events: ["piece.moved"], options: ["board", "moves"] },
  "capture": { type: "rule.capture", actions: [], events: ["piece.captured"], options: ["pieces", "mode"] },
  "bidding": { type: "bidding", actions: ["bid", "pass"], events: ["bid.placed", "bid.won"], options: ["min", "step", "order"] },
  "tricks": { type: "tricks", actions: ["play"], events: ["trick.won"], options: ["cards", "trump", "follow"] },
  "drawing": { type: "drawing", actions: ["stroke", "clear"], events: ["drawing.done"], options: ["timer", "palette"] },
  "realtime": { type: "buzzer", actions: ["press"], events: ["buzzer.first"], options: ["window"] },
  "media": { type: "media", actions: [], events: ["media.ready"], options: ["bank", "preload"] },
  "trading": { type: "market", actions: ["offer", "accept", "decline"], events: ["trade.done"], options: ["inventory", "rates"] },
  "board.hex": { type: "hexgrid", actions: ["place"], events: ["hex.placed"], options: ["radius"] },
};

export const proposalSchema = {
  type: "object",
  additionalProperties: false,
  required: ["format", "id", "feature", "status", "suggested", "evidence", "createdAt", "source"],
  properties: {
    format: { const: PROPOSAL_FORMAT },
    id: { type: "string", pattern: "^proposal\\.[a-z][A-Za-z0-9.-]*$" },
    feature: { type: "string" },
    status: { enum: ["pending-review", "accepted", "rejected", "implemented"] },
    suggested: {
      type: "object",
      additionalProperties: false,
      required: ["type", "actions", "events", "options"],
      properties: {
        type: { type: "string", pattern: "^(rule\\.)?[a-z][a-z0-9-]*$" },
        actions: { type: "array", items: { type: "string" } },
        events: { type: "array", items: { type: "string" } },
        options: { type: "array", items: { type: "string" } },
      },
    },
    evidence: { type: "array", maxItems: 10, items: { type: "string", maxLength: 80 } },
    games: { type: "array", items: { type: "string" } },
    createdAt: { type: "string" },
    source: { enum: ["builder", "human"] },
    review: {
      type: "object",
      additionalProperties: false,
      properties: { by: { type: "string" }, at: { type: "string" }, decision: { enum: ["accepted", "rejected"] }, note: { type: "string", maxLength: 500 } },
    },
  },
};

// Une proposition par fonctionnalité manquante. `brief.signals` donne les mots de la
// description qui l'ont fait reconnaître (sans le texte complet : il peut être personnel).
export function proposeComponents(missing, brief, { gameId = null, now = new Date() } = {}) {
  return missing.filter((f) => FEATURES[f] && FEATURES[f].group !== "capability").map((feature) => {
    const hint = HINTS[feature] ?? { type: feature.replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, ""), actions: [], events: [], options: [] };
    return {
      format: PROPOSAL_FORMAT,
      id: `proposal.${feature}`,
      feature,
      status: "pending-review",
      suggested: structuredClone(hint),
      evidence: (brief.signals || []).filter((s) => s.feature === feature).map((s) => s.term).slice(0, 10),
      games: gameId ? [gameId] : [],
      createdAt: now.toISOString(),
      source: "builder",
    };
  });
}

export const checkProposal = (p) => validate(proposalSchema, p);

// Décision humaine : la seule façon de faire avancer une proposition.
export function reviewProposal(proposal, { decision, by, note = "", now = new Date() }) {
  if (!["accepted", "rejected"].includes(decision)) throw new Error("decision : accepted ou rejected");
  if (!by || typeof by !== "string") throw new Error("Une relecture doit indiquer qui décide.");
  if (proposal.status !== "pending-review") throw new Error(`Proposition déjà traitée (${proposal.status}).`);
  return { ...structuredClone(proposal), status: decision, review: { by, at: now.toISOString(), decision, note } };
}
