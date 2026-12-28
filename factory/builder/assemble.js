// Assemblage déterministe : brief (fonctionnalités + paramètres) → configuration kzavo-game/1.
//
// Deux voies, toujours à partir de briques autorisées et de paramètres bornés :
// 1. Recette générique quand les briques suffisent : parcours (track), grille (grid), quiz.
// 2. Gabarit : un jeu déjà validé du catalogue qui utilise la règle demandée (Pendu, Cochon…),
//    dont on ajuste les paramètres.
// Aucune étape n'exécute de code venu de la description ou d'un modèle : on ne fait que
// choisir des types de briques connus et remplir des options.
//
// Résultat : { config, family, decisions, used, notIntegrated, missing }. Les décisions sont des
// clés de traduction (decision.*) pour expliquer le choix à l'utilisateur, dans sa langue.
import { FEATURES } from "./features.js";
import { ITEM_IDS } from "./brief.js";

// Règle spécialisée → jeu du catalogue qui sert de gabarit.
export const TEMPLATES = {
  "hangman": "pendu",
  "mystery-word": "mot-mystere",
  "anagram": "anagrammes",
  "word-search": "mots-meles",
  "minesweeper": "demineur",
  "sliding": "taquin",
  "code-breaker": "code-secret",
  "higher-lower": "plus-moins",
  "shedding": "huit-americain",
  "clue-rounds": "fais-deviner",
  "hidden-role": "intrus",
  "push-your-luck": "cochon",
  "cards.memory": "paires",
  "questions.clues": "devinettes-indices",
  "questions.generated": "calcul-mental",
};

const LEVELS3 = (easy, normal, hard) => ({ default: "normal", levels: { facile: easy, normal, difficile: hard } });
const clampTo = (value, min, max) => Math.max(min, Math.min(max, value));

function playersFor(brief, fallback, limits = { min: 1, max: 12 }) {
  const p = brief.params.players ?? fallback;
  const min = clampTo(p.min, limits.min, limits.max);
  return { min, max: clampTo(Math.max(p.max, min), min, limits.max) };
}

// ── Recettes ──────────────────────────────────────────────────────────────────

function trackRecipe(brief, d) {
  const f = new Set(brief.features), p = brief.params;
  const loop = f.has("board.loop");
  const wantsItems = f.has("inventory") || f.has("win.items") || p.itemTarget !== null || loop;
  const item = p.item ?? "star";
  const length = p.trackLength ?? (loop ? 20 : 30);
  const diceCount = p.diceCount ?? (f.has("dice.choose") ? 2 : 1);
  const choose = f.has("dice.choose") || diceCount > 1;
  const scale = Math.max(1, Math.round(length / 10));
  const specials = { boost: scale, back: scale };
  if (wantsItems) specials.gain = scale + 1;
  if (wantsItems && loop) specials.lose = scale;
  const components = [
    { id: "turns", type: "turns" },
    { id: "dice", type: "dice", options: { count: diceCount, sides: p.diceSides ?? 6, maxRolls: 1 } },
  ];
  if (loop) components.push({ id: "score", type: "score" });
  if (wantsItems) components.push({ id: "items", type: "inventory", options: { items: [item], ...(loop ? { score: "score", scoreItem: item } : {}) } });
  const effects = wantsItems ? { gain: { item }, ...(specials.lose ? { lose: { item } } : {}) } : {};
  components.push({ id: "track", type: "track", options: { length, loop, dice: "dice", moveBy: choose ? "choose" : "sum", inventory: wantsItems ? "items" : null, specials, effects } });
  const conditions = [];
  if (!loop) conditions.push({ kind: "trackEnd", track: "track" });
  if (wantsItems && (p.itemTarget !== null || (f.has("win.items") && !loop))) conditions.push({ kind: "itemAtLeast", inventory: "items", item, value: p.itemTarget ?? 5 });
  if (loop) conditions.push({ kind: "roundLimit", turns: "turns", rounds: p.rounds ?? 10, result: "highestScore" });
  components.push({ id: "victory", type: "victory", options: { conditions } });
  d.push({ key: "decision.track", params: { length, loop: loop ? 1 : 0 } });
  if (choose) d.push({ key: "decision.diceChoose", params: { count: diceCount } });
  return {
    family: "track",
    used: ["board.track", "board.loop", "board.grid", "dice", "dice.choose", "pawns", "inventory", "score", "random.layout", "win.track", "win.items", "win.rounds", "win.score", "turns"],
    config: { category: ["des", "groupe"], players: playersFor(brief, { min: 2, max: 4 }, { min: 1, max: 6 }), modes: ["solo", "local"], components, ai: { strategy: "mcts", playouts: 24 }, difficulty: LEVELS3({ ai: { strategy: "random" } }, { ai: { strategy: "greedy" } }, {}) },
  };
}

function gridRecipe(brief, d) {
  const f = new Set(brief.features), p = brief.params;
  const gravity = f.has("gravity");
  const line = p.lineLength ?? (gravity ? 4 : 3);
  const rows = p.gridRows ?? (gravity ? 6 : line >= 5 ? 15 : line === 4 ? 6 : 3);
  const cols = p.gridCols ?? (gravity ? 7 : line >= 5 ? 15 : line === 4 ? 7 : 3);
  const cells = rows * cols;
  const depth = cells <= 9 ? 9 : cells <= 49 ? 4 : 2;
  const strategy = cells > 100 ? "greedy" : "minimax";
  d.push({ key: "decision.grid", params: { rows, cols, line } });
  d.push({ key: "decision.ai", params: { strategy } });
  return {
    family: "grid",
    used: ["board.grid", "gravity", "alignment", "pawns", "win.line", "win.boardFull", "turns", "ai.opponent"],
    config: {
      category: ["strategie", "reflexion"],
      players: { min: 2, max: 2 },
      modes: ["solo", "local", "online"],
      components: [
        { id: "turns", type: "turns" },
        { id: "board", type: "grid", options: { rows, cols, gravity: gravity ? "down" : null, lineLength: line } },
        { id: "victory", type: "victory", options: { conditions: [{ kind: "line", grid: "board", length: Math.min(line, Math.max(rows, cols)) }, { kind: "boardFull", grid: "board", result: "draw" }] } },
      ],
      ai: strategy === "minimax" ? { strategy, depth } : { strategy },
      difficulty: LEVELS3({ ai: { strategy: "random" } }, strategy === "minimax" ? { ai: { depth: Math.max(1, Math.min(depth, 2)) } } : {}, {}),
    },
  };
}

function quizRecipe(brief, d) {
  const f = new Set(brief.features), p = brief.params;
  const teams = f.has("teams");
  const ms = (p.timerSeconds ?? 15) * 1000;
  const count = p.questionCount ?? 10;
  const components = [];
  if (teams) {
    components.push({ id: "turns", type: "turns" }, { id: "teams", type: "teams", options: { teams: [{ id: "A" }, { id: "B" }] } }, { id: "score", type: "score", options: { teams: "teams" } });
  } else components.push({ id: "score", type: "score" });
  components.push(
    { id: "timer", type: "timer", options: teams ? { ms, startOn: ["turn.start"], onExpire: "endTurn" } : { ms, startOn: ["game.start", "questions.next"], stopOn: ["questions.exhausted"] } },
    { id: "questions", type: "questions", options: { bank: "$content:culture-generale", count, mode: teams ? "turns" : "all", points: 10, speedBonus: 5, timer: "timer" } },
    { id: "victory", type: "victory", options: { conditions: [{ kind: "exhausted", questions: "questions" }] } },
  );
  d.push({ key: "decision.quiz", params: { count, seconds: ms / 1000 } });
  return {
    family: "quiz",
    used: ["questions.bank", "timer", "score", "teams", "simultaneous", "win.questions", "turns"],
    config: { category: ["culture", "groupe"], players: playersFor(brief, teams ? { min: 2, max: 8 } : { min: 1, max: 8 }, { min: teams ? 2 : 1, max: 8 }), modes: ["solo", "local", "online"], components, ai: { strategy: "skill", accuracy: 0.6 }, difficulty: LEVELS3({ components: { timer: { options: { ms: ms + 10000 } } }, ai: { accuracy: 0.4 } }, {}, { components: { timer: { options: { ms: Math.max(5000, ms - 7000) } } }, ai: { accuracy: 0.85 } }) },
  };
}

// Gabarit : copie d'un jeu validé, paramètres ajustés là où le brief en donne.
function templateRecipe(feature, brief, d, templates) {
  const id = TEMPLATES[feature];
  const base = templates?.(id);
  if (!base) return null;
  const config = structuredClone(base);
  delete config.id;
  delete config.format;
  delete config.version;
  const p = brief.params;
  if (p.players) config.players = { min: clampTo(p.players.min, base.players.min, base.players.max), max: clampTo(p.players.max, base.players.min, base.players.max) };
  const all = [...config.components, ...(config.rules || [])];
  if (p.timerSeconds !== null) for (const e of all.filter((e) => e.type === "timer")) e.options = { ...e.options, ms: p.timerSeconds * 1000 };
  if (p.questionCount !== null) for (const e of all.filter((e) => e.type === "questions")) e.options = { ...e.options, count: p.questionCount };
  if (p.scoreTarget !== null) {
    for (const e of all.filter((e) => e.type === "victory")) for (const c of e.options.conditions) if (c.kind === "scoreAtLeast") c.value = p.scoreTarget;
    for (const e of all.filter((e) => e.type === "rule.push-your-luck")) e.options = { ...e.options, target: p.scoreTarget };
  }
  if (p.diceSides !== null) for (const e of all.filter((e) => e.type === "dice")) e.options = { ...e.options, sides: p.diceSides };
  if (p.diceCount !== null) for (const e of all.filter((e) => e.type === "dice")) e.options = { ...e.options, count: p.diceCount };
  d.push({ key: "decision.template", params: { game: id } });
  const ruleFeatures = all.map((e) => e.type);
  return { family: `template:${id}`, used: [feature, ...ruleFeatures, "score", "timer", "turns", "dice", "words", "entry.keyboard", "teams", "win.score", "win.rule", "win.emptyHand", "win.questions", "cards.deck", "cards.hand", "random.layout", "questions.bank"], config };
}

// Ajouts génériques à une recette : un chrono par tour si demandé.
function addTurnTimer(result, brief, d) {
  const f = new Set(brief.features);
  const c = result.config;
  if (!f.has("timer") || c.components.some((e) => e.type === "timer") || !c.components.some((e) => e.type === "turns")) return;
  const ms = (brief.params.timerSeconds ?? 20) * 1000;
  c.components.splice(c.components.findIndex((e) => e.type === "victory"), 0, { id: "timer", type: "timer", options: { ms, startOn: ["turn.start"], onExpire: "endTurn" } });
  result.used.push("timer");
  d.push({ key: "decision.turnTimer", params: { seconds: ms / 1000 } });
}

const FAMILY_ORDER = ["template", "track", "grid", "quiz"];

export function assemble(brief, { library, templates, id = "brouillon", version = 1 } = {}) {
  const f = new Set(brief.features);
  const decisions = [];
  let result = null;
  for (const family of FAMILY_ORDER) {
    if (result) break;
    if (family === "template") {
      const feature = Object.keys(TEMPLATES).find((k) => f.has(k));
      if (feature) result = templateRecipe(feature, brief, decisions, templates);
    } else if (family === "track" && (f.has("board.track") || f.has("board.loop"))) result = trackRecipe(brief, decisions);
    else if (family === "grid" && (f.has("alignment") || f.has("gravity") || (f.has("board.grid") && f.has("pawns") && !f.has("dice")))) result = gridRecipe(brief, decisions);
    else if (family === "quiz" && f.has("questions.bank")) result = quizRecipe(brief, decisions);
  }
  const coverage = library.coverage([...f]);
  const missing = coverage.missing.filter((x) => FEATURES[x]?.group !== "capability");
  if (!result) {
    decisions.push({ key: "decision.noFamily", params: {} });
    return { config: null, family: null, decisions, used: [], notIntegrated: Object.keys(coverage.covered).filter((x) => FEATURES[x].group !== "capability"), missing };
  }
  addTurnTimer(result, brief, decisions);
  if (result.config.components.some((e) => e.type === "inventory")) {
    const item = result.config.components.find((e) => e.type === "inventory").options.items[0];
    if (!ITEM_IDS.includes(item)) throw new Error(`Objet non autorisé : ${item}`);
  }
  const config = { format: "kzavo-game/1", id, version, ...result.config };
  const used = new Set([...result.used, ...Object.keys(FEATURES).filter((x) => FEATURES[x].group === "capability")]);
  const notIntegrated = Object.keys(coverage.covered).filter((x) => !used.has(x));
  return { config, family: result.family, decisions, used: [...used].filter((x) => f.has(x)).sort(), notIntegrated, missing };
}
