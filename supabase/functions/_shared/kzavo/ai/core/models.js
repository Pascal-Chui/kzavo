// Copie générée par factory/scripts/build-edge.mjs depuis factory/ : ne pas modifier ici.
// Orchestrateur de modèles : choisit, pour chaque tâche, le modèle OpenAI le plus adapté.
//
// Les noms de modèles changent souvent ; le code ne les fige pas. Il raisonne en CLASSES :
//
//   fast      rapide et très bon marché   (famille « luna », secours gpt-4.1-mini)
//   balanced  bon rapport qualité / prix  (famille « terra », secours gpt-4.1)
//   complex   génération exigeante        (famille « sol »)
//   flagship  le plus puissant, le plus cher (famille « astra ») : jamais utilisé sauf si
//             KZAVO_AI_MAX_CLASS=flagship l'autorise explicitement.
//
// 1. Découverte : la liste des modèles accessibles avec la clé (GET /v1/models, gratuit) ;
//    pour chaque famille, la version la plus récente (gpt-6.1-terra plutôt que gpt-5.6-terra).
//    Variantes spécialisées (healthcare, pro, audio, realtime…) ignorées. Sans découverte
//    (mode simulé, réseau indisponible), un catalogue par défaut est utilisé.
// 2. Plan : une tâche déclare la classe minimale qui lui suffit et la classe maximale qu'elle
//    peut justifier. On commence par la moins chère suffisante ; si sa réponse est refusée
//    (format invalide, tronquée, modèle indisponible), on monte d'une classe, dans la limite
//    de maxAttempts. Un modèle dont le coût maximal dépasse le budget restant est écarté.
// 3. Prix : chaque modèle retenu doit avoir un tarif connu (famille, ou OPENAI_PRICING qui
//    prime) ; sinon il est écarté : un coût ne peut jamais être ignoré.
import { costOf } from "./budget.js";

export const MODEL_CLASSES = ["fast", "balanced", "complex", "flagship"];

// Tarifs indicatifs en USD par million de jetons [entrée, sortie]. À vérifier sur la grille
// d'OpenAI ; OPENAI_PRICING (par identifiant exact) les remplace.
export const FAMILIES = [
  { family: "luna", class: "fast", pattern: /^gpt-(\d+(?:\.\d+)?)-luna$/, price: [0.1, 0.5], fallbackId: "gpt-6-luna" },
  { family: "terra", class: "balanced", pattern: /^gpt-(\d+(?:\.\d+)?)-terra$/, price: [1, 5], fallbackId: "gpt-6.1-terra" },
  { family: "sol", class: "complex", pattern: /^gpt-(\d+(?:\.\d+)?)-sol$/, price: [2, 10], fallbackId: "gpt-6.2-sol" },
  { family: "astra", class: "flagship", pattern: /^gpt-(\d+(?:\.\d+)?)-astra$/, price: [8, 40], fallbackId: "gpt-6.3-astra" },
  // Secours : anciens modèles stables, essayés après la famille principale de leur classe.
  { family: "gpt-4.1-mini", class: "fast", pattern: /^gpt-4\.1-mini$/, price: [0.4, 1.6], fallbackId: "gpt-4.1-mini", legacy: true },
  { family: "gpt-4.1", class: "balanced", pattern: /^gpt-4\.1$/, price: [2, 8], fallbackId: "gpt-4.1", legacy: true },
];

const rank = (cls) => MODEL_CLASSES.indexOf(cls);
const versionOf = (match) => (match?.[1] ?? "0").split(".").map(Number);
const newer = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] ?? 0) - (b[i] ?? 0); if (d) return d > 0; } return false; };

// Modèle le plus récent de chaque famille parmi les identifiants disponibles.
export function resolveFamilies(ids) {
  const out = {};
  for (const f of FAMILIES) {
    let best = null, bestVersion = null;
    for (const id of ids) {
      const m = f.pattern.exec(id);
      if (m && (!best || newer(versionOf(m), bestVersion))) { best = id; bestVersion = versionOf(m); }
    }
    if (best) out[f.family] = best;
  }
  return out;
}

// pins : { fast?, balanced?, complex?, flagship? } identifiants imposés par la configuration.
// maxClass : classe la plus chère autorisée (par défaut « complex » : jamais le haut de gamme).
export function createModelOrchestrator({ pins = {}, pricing = {}, maxClass = "complex", maxAttempts = 2 } = {}) {
  if (!MODEL_CLASSES.includes(maxClass)) throw new Error(`classe de modèle inconnue : ${maxClass}`);
  let available = null; // null = pas de découverte : catalogue par défaut
  let resolved = Object.fromEntries(FAMILIES.map((f) => [f.family, f.fallbackId]));

  const roster = () => {
    const list = [];
    for (const cls of MODEL_CLASSES) {
      if (pins[cls]) list.push({ id: pins[cls], class: cls, family: "pin", legacy: false });
      for (const f of FAMILIES.filter((x) => x.class === cls)) {
        const id = resolved[f.family];
        if (id && !list.some((e) => e.id === id)) list.push({ id, class: cls, family: f.family, legacy: Boolean(f.legacy) });
      }
    }
    // Principaux d'abord, secours ensuite, à classe égale.
    return list.sort((a, b) => rank(a.class) - rank(b.class) || a.legacy - b.legacy);
  };
  const priceTable = () => {
    const table = {};
    for (const f of FAMILIES) if (resolved[f.family]) table[resolved[f.family]] = f.price;
    return { ...table, ...pricing };
  };

  return {
    maxClass,
    maxAttempts,
    // ids : liste renvoyée par GET /v1/models. Une liste vide ou invalide est ignorée.
    setAvailable(ids) {
      if (!Array.isArray(ids) || !ids.length) return false;
      available = ids.filter((id) => typeof id === "string" && !/(healthcare|-pro|audio|realtime|transcribe|tts|image|search|codex|live)/.test(id));
      const found = resolveFamilies(available);
      resolved = Object.fromEntries(FAMILIES.map((f) => [f.family, found[f.family] ?? null]));
      return true;
    },
    discovered: () => available !== null,
    pricing: priceTable,
    roster: () => roster().filter((e) => rank(e.class) <= rank(maxClass) && priceTable()[e.id]),

    // Ordre d'essai pour une tâche. needs : { minClass, maxClass }.
    // estimate(modelId, pricing) → coût maximal d'un appel ; budgetLeftUsd : reste du jour.
    plan({ minClass = "fast", maxClass: taskMax = "complex" } = {}, { estimate = null, budgetLeftUsd = Infinity } = {}) {
      const top = Math.min(rank(taskMax), rank(maxClass));
      const prices = priceTable();
      const candidates = roster().filter((e) => rank(e.class) >= rank(minClass) && rank(e.class) <= top && prices[e.id]);
      const affordable = candidates.filter((e) => !estimate || estimate(e.id, prices) <= budgetLeftUsd);
      // Un modèle par classe dans le plan principal (le secours d'une classe le devient si sa
      // famille principale manque), puis les autres : l'escalade monte vraiment en capacité.
      const primary = [], backup = [];
      for (const e of affordable) (primary.some((p) => p.class === e.class) ? backup : primary).push(e);
      return [...primary, ...backup].map((e) => e.id);
    },

    // Coût maximal réservé pour une tâche : la somme des essais possibles (pire cas).
    worstCase(needs, estimate) {
      const prices = priceTable();
      return this.plan(needs).slice(0, maxAttempts).reduce((sum, id) => sum + estimate(id, prices), 0);
    },

    costOf: (model, usage) => costOf(model, usage, priceTable()),
  };
}
