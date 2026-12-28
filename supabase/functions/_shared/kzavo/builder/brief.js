// Copie générée par factory/scripts/build-edge.mjs depuis factory/ : ne pas modifier ici.
// Format du brief d'analyse (kzavo-brief/1) : la seule chose qu'un modèle génératif a le droit
// de produire pour créer un jeu. Il ne contient que des identifiants de fonctionnalités (liste
// fermée) et des nombres bornés : jamais de code, jamais de configuration directe. La fabrique
// construit ensuite la configuration de façon déterministe, à partir des briques autorisées.
//
// Le schéma respecte les contraintes des « structured outputs » stricts d'OpenAI : toutes les
// propriétés sont requises (null pour « non précisé ») et aucune propriété supplémentaire.
import { FEATURE_IDS } from "./features.js";
import { validate } from "../schema/validate.js";

export const BRIEF_FORMAT = "kzavo-brief/1";

// Bornes de chaque paramètre numérique : une valeur hors bornes est ramenée dedans.
export const PARAM_LIMITS = {
  players: [1, 12],
  gridRows: [3, 19],
  gridCols: [3, 19],
  lineLength: [3, 6],
  trackLength: [8, 80],
  diceCount: [1, 5],
  diceSides: [4, 20],
  scoreTarget: [10, 500],
  questionCount: [3, 30],
  timerSeconds: [5, 120],
  rounds: [1, 30],
  itemTarget: [2, 30],
};
export const ITEM_IDS = ["star", "gem", "treasure", "coin"];

export const emptyParams = () => ({
  players: null, gridRows: null, gridCols: null, lineLength: null, trackLength: null, diceCount: null, diceSides: null,
  scoreTarget: null, questionCount: null, timerSeconds: null, rounds: null, item: null, itemTarget: null,
});

const nullableInt = (name) => ({ type: ["integer", "null"], minimum: PARAM_LIMITS[name][0], maximum: PARAM_LIMITS[name][1] });

export const briefSchema = {
  type: "object",
  additionalProperties: false,
  required: ["format", "lang", "features", "params", "confidence"],
  properties: {
    format: { type: "string", enum: [BRIEF_FORMAT] },
    lang: { type: "string", enum: ["fr", "en", "es", "pt", "it"] },
    features: { type: "array", maxItems: 24, items: { type: "string", enum: FEATURE_IDS } },
    params: {
      type: "object",
      additionalProperties: false,
      required: Object.keys(emptyParams()),
      properties: {
        players: {
          anyOf: [
            { type: "null" },
            { type: "object", additionalProperties: false, required: ["min", "max"], properties: { min: { type: "integer", minimum: 1, maximum: 12 }, max: { type: "integer", minimum: 1, maximum: 12 } } },
          ],
        },
        ...Object.fromEntries(["gridRows", "gridCols", "lineLength", "trackLength", "diceCount", "diceSides", "scoreTarget", "questionCount", "timerSeconds", "rounds", "itemTarget"].map((k) => [k, nullableInt(k)])),
        item: { type: ["string", "null"], enum: [...ITEM_IDS, null] },
      },
    },
    confidence: { type: "number", minimum: 0, maximum: 1 },
  },
};

// Valide un brief venu de l'extérieur (modèle distant ou local) et le normalise.
// Renvoie { brief, errors } ; en cas d'erreur, brief vaut null.
export function checkBrief(candidate) {
  const errors = validate(briefSchema, candidate);
  if (errors.length) return { brief: null, errors };
  const brief = structuredClone(candidate);
  brief.features = [...new Set(brief.features)].sort();
  const p = brief.params.players;
  if (p && p.min > p.max) brief.params.players = { min: p.max, max: p.min };
  return { brief: { ...brief, signals: [] }, errors: [] };
}
