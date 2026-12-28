// Fabrique intelligente de jeux : description libre → jeu validé et jouable.
//
//   1. analyse         description → brief (analyseur déterministe, ou modèle via le routeur IA)
//   2. fonctionnalités règles et mécaniques reconnues (identifiants stables)
//   3. recherche       briques compatibles dans la bibliothèque (library/registry.js)
//   4. assemblage      recette générique ou gabarit d'un jeu validé (assemble.js)
//   5. configuration   kzavo-game/1, sans texte
//   6. manques         fonctionnalités qu'aucune brique ne fournit
//   7. propositions    nouvelles briques à faire valider par un humain (proposals.js)
//   8. validation      schéma, fabrique, bibliothèque, simulation (validate.js)
//   9. prévisualisation registre temporaire : la partie se joue avec le moteur habituel
//  10. brouillon       kzavo-draft/1 : modifiable, sauvegardable, importable dans games/
//
// Sans modèle génératif, tout le parcours est gratuit et hors ligne.
import { analyzeDescription } from "./analyze.js";
import { checkBrief } from "./brief.js";
import { assemble } from "./assemble.js";
import { validateGame } from "./validate.js";
import { proposeComponents } from "./proposals.js";
import { GameRegistry } from "../factory/registry.js";
import { validate } from "../schema/validate.js";
import { gameSchema } from "../schema/game.js";

export const DRAFT_FORMAT = "kzavo-draft/1";
export const MAX_DESCRIPTION = 2000;
const LANGS = ["fr", "en", "es", "pt", "it"];

// Analyse locale par défaut : gratuite, sans réseau.
export const deterministicAnalyzer = async (text, { lang } = {}) => ({ brief: analyzeDescription(text, { lang }), engine: "deterministic", costUsd: 0 });

// Nettoie une description : caractères de contrôle retirés, longueur bornée.
export function cleanDescription(text) {
  return String(text ?? "").replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim().slice(0, MAX_DESCRIPTION);
}

// Identifiant de brouillon stable pour une description (pas de texte dans l'id).
export function draftId(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return `brouillon-${(h >>> 0).toString(36)}`;
}

// Nom et description provisoires, dans la langue de l'auteur ; les autres langues sont à traduire.
function draftTexts(text, lang) {
  const first = text.split(/(?<=[.!?])\s/)[0];
  const name = first.length <= 48 ? first.replace(/[.!?]$/, "") : `${first.slice(0, 47).replace(/\s+\S*$/, "")}…`;
  const entry = { name, description: text.slice(0, 280) };
  return Object.fromEntries(LANGS.map((l) => [l, { ...entry }]));
}

export async function buildGame(description, { library, templates, analyzer = deterministicAnalyzer, lang, id, content = {}, simulate = true, now = new Date() } = {}) {
  if (!library) throw new Error("buildGame : bibliothèque requise");
  const text = cleanDescription(description);
  if (text.length < 10) return { ok: false, stage: "input", problem: { key: "builder.tooShort", params: { min: 10 } } };

  // 1-2. Analyse (déterministe ou par le routeur IA), toujours revalidée ici.
  const analysis = await analyzer(text, { lang });
  const { signals, ...candidate } = analysis.brief ?? {};
  const { brief, errors } = checkBrief(candidate);
  if (!brief) return { ok: false, stage: "analysis", problem: { key: "builder.badBrief", params: { count: errors.length } }, engine: analysis.engine, missing: [], notIntegrated: [], proposals: [] };
  brief.signals = Array.isArray(signals) ? signals : [];

  // 3-6. Recherche, assemblage, configuration, manques.
  const gameId = id ?? draftId(text);
  const coverage = library.coverage(brief.features);
  const assembled = assemble(brief, { library, templates, id: gameId });

  // 7. Propositions pour ce qui manque (jamais de code).
  const proposals = proposeComponents(assembled.missing, brief, { gameId, now });

  // 8. Validation complète.
  const validation = assembled.config ? validateGame(assembled.config, { library, content, lang: brief.lang, seeds: simulate ? [1, 2, 3] : [] }) : { ok: false, errors: [{ stage: "assemble", path: "", key: "builder.noFamily", params: {} }], warnings: [], simulation: [] };

  const draft = assembled.config ? makeDraft(assembled.config, { texts: draftTexts(text, brief.lang), sourceLang: brief.lang, brief, now }) : null;
  return {
    ok: validation.ok,
    engine: analysis.engine,
    costUsd: analysis.costUsd ?? 0,
    brief,
    coverage,
    family: assembled.family,
    decisions: assembled.decisions,
    used: assembled.used,
    notIntegrated: assembled.notIntegrated,
    missing: assembled.missing,
    proposals,
    validation,
    draft,
  };
}

// ── Brouillons : modifier, sauvegarder, restaurer ─────────────────────────────

export function makeDraft(config, { texts, sourceLang = "fr", brief = null, now = new Date() }) {
  return {
    format: DRAFT_FORMAT,
    config: structuredClone(config),
    texts: structuredClone(texts),
    sourceLang,
    needsTranslation: LANGS.filter((l) => l !== sourceLang),
    brief: brief ? { features: brief.features, params: brief.params, lang: brief.lang } : null,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };
}

const textSchema = { type: "object", additionalProperties: false, required: ["name", "description"], properties: { name: { type: "string", minLength: 1, maxLength: 60 }, description: { type: "string", maxLength: 400 } } };
export const draftSchema = {
  type: "object",
  additionalProperties: false,
  required: ["format", "config", "texts", "sourceLang", "needsTranslation", "createdAt", "updatedAt"],
  properties: {
    format: { const: DRAFT_FORMAT },
    config: gameSchema,
    texts: { type: "object", additionalProperties: false, required: LANGS, properties: Object.fromEntries(LANGS.map((l) => [l, textSchema])) },
    sourceLang: { enum: LANGS },
    needsTranslation: { type: "array", items: { enum: LANGS } },
    brief: { type: ["object", "null"] },
    createdAt: { type: "string" },
    updatedAt: { type: "string" },
  },
};

// Une sauvegarde relue (stockage local, fichier importé) est revalidée avant usage.
export function checkDraft(draft) {
  return validate(draftSchema, draft, { root: { ...draftSchema, $defs: gameSchema.$defs } });
}

export function updateDraft(draft, { config, texts, now = new Date() }) {
  const next = { ...structuredClone(draft), updatedAt: now.toISOString() };
  if (config) next.config = structuredClone(config);
  if (texts) next.texts = { ...next.texts, ...structuredClone(texts) };
  return next;
}

// Registre temporaire pour jouer un brouillon : catalogues du site + textes du brouillon.
export function previewRegistry(draft, { content = {}, locales } = {}) {
  const base = new GameRegistry({ content });
  const merged = Object.fromEntries(Object.entries(locales ?? base.locales).map(([lang, cat]) => [lang, { ...cat, games: { ...cat.games, [draft.config.id]: draft.texts[lang] ?? draft.texts[draft.sourceLang] } }]));
  const registry = new GameRegistry({ content, locales: merged });
  registry.register(draft.config);
  return registry;
}
