// Copie générée par factory/scripts/build-edge.mjs depuis factory/ : ne pas modifier ici.
// Analyse déterministe d'une description de jeu (aucun appel réseau, aucun coût).
//
//   texte libre (fr, en, es, pt, it) ──▶ brief kzavo-brief/1
//   { lang, features: [...], params: { players, trackLength, … }, confidence, signals }
//
// Le brief ne contient que des identifiants de fonctionnalités et des nombres bornés : c'est
// le même format que celui demandé à un modèle génératif (voir brief.js), si bien qu'une
// analyse locale et une analyse distante sont interchangeables et validées pareil.
import lexicon from "./lexicon.js";
import { FEATURES } from "./features.js";
import { emptyParams, BRIEF_FORMAT, PARAM_LIMITS } from "./brief.js";

export const LANGS = Object.keys(lexicon.numerals);

// Minuscules, sans accents, ponctuation remplacée par des espaces (apostrophes et tirets gardés).
export function normalize(text) {
  return ` ${splitElision(String(text).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[’`´]/g, "'").replace(/[^a-z0-9'\- ]+/g, " ")).replace(/\s+/g, " ").trim()} `;
}

// Élisions (d'enchères, dell'impiccato, l'ordinateur) : le mot qui suit l'apostrophe devient
// un mot à part, reconnu comme les autres. Appliqué au texte et aux termes du lexique.
const splitElision = (s) => s.replace(/'(?=[a-z])/g, "' ");

const has = (text, term) => {
  const t = splitElision(term);
  return text.includes(` ${t.trim()}`) && (t.endsWith(" ") ? text.includes(` ${t}`) : true);
};

export function detectLanguage(text) {
  const norm = normalize(text);
  const words = norm.trim().split(" ");
  let best = "fr", bestScore = -1;
  for (const lang of LANGS) {
    const stop = new Set(lexicon.stopwords[lang]);
    let score = words.filter((w) => stop.has(w)).length;
    for (const terms of Object.values(lexicon.features)) score += (terms[lang] || []).filter((t) => has(norm, t)).length * 2;
    if (score > bestScore) { best = lang; bestScore = score; }
  }
  return best;
}

// Nombres écrits en chiffres ou en lettres, avec leur position dans le texte normalisé.
function numbersIn(norm, lang) {
  const numerals = lexicon.numerals[lang] || {};
  const out = [];
  const re = /(?<= )([0-9]{1,4}|[a-z]+)(?= )/g;
  for (const m of norm.matchAll(re)) {
    const value = /^\d+$/.test(m[1]) ? Number(m[1]) : numerals[m[1]];
    if (value !== undefined) out.push({ value, index: m.index, end: m.index + m[1].length });
  }
  return out;
}

// Premier nombre suivi (à `gap` mots près) d'une unité de la liste.
function numberBefore(norm, nums, units, gap = 2) {
  for (const n of nums) {
    const after = norm.slice(n.end, n.end + 40);
    if (units.some((u) => new RegExp(`^ (?:[a-z']+ ){0,${gap}}?${u.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(after))) return n.value;
  }
  return null;
}

const clamp = (name, value) => {
  if (value === null || value === undefined) return null;
  const [min, max] = PARAM_LIMITS[name];
  return Math.max(min, Math.min(max, Math.round(value)));
};

export function analyzeDescription(text, { lang } = {}) {
  const source = String(text ?? "").slice(0, 4000);
  const language = LANGS.includes(lang) ? lang : detectLanguage(source);
  const norm = normalize(source);
  const signals = [];
  const features = new Set();
  for (const [feature, terms] of Object.entries(lexicon.features)) {
    if (!FEATURES[feature]) continue;
    for (const term of terms[language] || []) {
      if (has(norm, term)) { features.add(feature); signals.push({ feature, term: term.trim() }); break; }
    }
  }

  const nums = numbersIn(norm, language);
  const unit = (name) => lexicon.numbers[name][language] || [];
  const params = emptyParams();

  // Joueurs : « 2 à 4 joueurs », « de 2 a 6 jugadores », « 3 players ».
  const playerUnits = unit("players");
  for (let i = 0; i < nums.length; i++) {
    const between = norm.slice(nums[i].end, nums[i + 1]?.index ?? nums[i].end);
    if (nums[i + 1] && /^ (a|à|to|-|ou|or|o|e|y|fino a|ate|hasta) $/.test(between) && numberBefore(norm, [nums[i + 1]], playerUnits) !== null) {
      params.players = { min: clamp("players", Math.min(nums[i].value, nums[i + 1].value)), max: clamp("players", Math.max(nums[i].value, nums[i + 1].value)) };
      break;
    }
  }
  if (!params.players) {
    const n = numberBefore(norm, nums, playerUnits);
    if (n !== null) params.players = { min: clamp("players", n), max: clamp("players", n) };
  }

  // Grille « 6 sur 7 », « 3x3 », « 15 by 15 ».
  const grid = norm.match(new RegExp(` (\\d{1,2}) ?(?:${lexicon.grid[language].join("|")}) ?(\\d{1,2}) `));
  if (grid) { params.gridRows = clamp("gridRows", Number(grid[1])); params.gridCols = clamp("gridCols", Number(grid[2])); }

  const pick = (name, units, gap) => { params[name] = clamp(name, numberBefore(norm, nums, units, gap)); };
  pick("trackLength", unit("cells"));
  pick("scoreTarget", unit("points"));
  pick("questionCount", unit("questions"));
  pick("timerSeconds", unit("seconds"));
  pick("diceCount", unit("dice"), 0);
  pick("diceSides", unit("sides"));
  pick("rounds", unit("rounds"));
  pick("lineLength", unit("inarow"));
  if (params.lineLength === null && features.has("alignment")) {
    // « aligner 4 pions », « line up five » : le nombre qui suit le verbe.
    const verbs = lexicon.features.alignment[language] || [];
    for (const n of nums) if (verbs.some((v) => norm.slice(Math.max(0, n.index - v.length - 12), n.index).includes(v.trim()))) { params.lineLength = clamp("lineLength", n.value); break; }
  }
  // Objets : « 5 étoiles » → { item: "star", target: 5 }.
  const items = unit("items");
  for (let i = 0; i < items.length; i++) {
    const n = numberBefore(norm, nums, [items[i]]);
    if (n !== null) { params.item = lexicon.itemIds[i]; params.itemTarget = clamp("itemTarget", n); break; }
    if (params.item === null && has(norm, items[i])) params.item = lexicon.itemIds[i];
  }
  if (params.diceCount !== null) features.add("dice");
  if (params.trackLength !== null && !features.has("board.grid")) features.add("board.track");
  if (params.lineLength !== null) features.add("alignment");

  // Confiance : une famille de jeu reconnue compte beaucoup, chaque mécanique un peu.
  const family = ["board.track", "alignment", "questions.bank", "questions.generated", "questions.clues", "hangman", "mystery-word", "anagram", "word-search", "minesweeper", "sliding", "code-breaker", "higher-lower", "shedding", "clue-rounds", "hidden-role", "push-your-luck", "cards.memory"].some((f) => features.has(f));
  const mechanics = [...features].filter((f) => FEATURES[f].group === "mechanic").length;
  const confidence = Math.min(1, (family ? 0.5 : 0) + mechanics * 0.1 + (norm.length > 40 ? 0.1 : 0));
  return { format: BRIEF_FORMAT, lang: language, features: [...features].sort(), params, confidence: Math.round(confidence * 100) / 100, signals };
}
