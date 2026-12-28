// Arbres de décision déclaratifs (JSON) et langage de conditions sûr : aucun eval, aucune
// fonction fournie par la donnée. Utilisables pour des IA de PNJ, l'aide de jeu ou la
// difficulté adaptative, et partagés avec la machine à états.
//
// Condition : { var, eq | ne | lt | lte | gt | gte | in } | { all: [...] } | { any: [...] } | { not: {...} }
// Nœud      : { if: condition, then: nœud, else: nœud } | { leaf: valeur }
const OPS = {
  eq: (a, b) => a === b,
  ne: (a, b) => a !== b,
  lt: (a, b) => a < b,
  lte: (a, b) => a <= b,
  gt: (a, b) => a > b,
  gte: (a, b) => a >= b,
  in: (a, b) => Array.isArray(b) && b.includes(a),
};
const MAX_DEPTH = 32;

const read = (data, path) => String(path).split(".").reduce((v, k) => (v !== null && typeof v === "object" && Object.hasOwn(v, k) ? v[k] : undefined), data);

export function test(cond, data, depth = 0) {
  if (depth > MAX_DEPTH) throw new Error("condition trop profonde");
  if (cond.all) return cond.all.every((c) => test(c, data, depth + 1));
  if (cond.any) return cond.any.some((c) => test(c, data, depth + 1));
  if (cond.not) return !test(cond.not, data, depth + 1);
  const op = Object.keys(OPS).find((k) => Object.hasOwn(cond, k));
  if (!op || typeof cond.var !== "string") throw new Error("condition invalide");
  return OPS[op](read(data, cond.var), cond[op]);
}

export function decide(node, data, depth = 0) {
  if (depth > MAX_DEPTH) throw new Error("arbre trop profond");
  if (Object.hasOwn(node, "leaf")) return node.leaf;
  return decide(test(node.if, data) ? node.then : node.else, data, depth + 1);
}

// Difficulté adaptative : à partir des dernières parties d'un joueur contre l'IA, propose le
// niveau suivant. Données : { wins, losses, streak } (streak > 0 = victoires d'affilée).
export const adaptiveDifficultyTree = {
  if: { var: "streak", gte: 2 },
  then: { leaf: "up" },
  else: {
    if: { var: "streak", lte: -2 },
    then: { leaf: "down" },
    else: { if: { all: [{ var: "wins", gte: 5 }, { var: "losses", lte: 1 }] }, then: { leaf: "up" }, else: { leaf: "stay" } },
  },
};

export function nextDifficulty(levels, current, stats, tree = adaptiveDifficultyTree) {
  const i = levels.indexOf(current);
  if (i < 0) return levels[0];
  const move = decide(tree, stats);
  return levels[Math.max(0, Math.min(levels.length - 1, i + (move === "up" ? 1 : move === "down" ? -1 : 0)))];
}
