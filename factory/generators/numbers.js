// Générateurs de calcul (vague 4) : tirages de nombres avec une cible atteignable.
// - countdown : six nombres (petits et grands), cible construite par un calcul aléatoire
//               sur ces nombres : elle est donc toujours atteignable exactement ;
// - makeTarget: quatre nombres qu'on peut combiner pour obtenir la cible (24…), vérifié
//               par une recherche exhaustive.
// Une solution est une liste d'étapes { a, op, b, value } (valeurs, pas des positions).

export const OPS = {
  "+": (a, b) => a + b,
  "-": (a, b) => (a > b ? a - b : null),
  "×": (a, b) => a * b,
  "÷": (a, b) => (b > 1 && a % b === 0 ? a / b : null),
};
export const apply = (op, a, b) => OPS[op](a, b);

export function makeTarget(rng, { count = 4, min = 1, max = 9, target = 24, ops = Object.keys(OPS), tries = 300 } = {}) {
  for (let attempt = 0; attempt < tries; attempt++) {
    const numbers = Array.from({ length: count }, () => rng.int(min, max));
    // Il faut utiliser tous les nombres : la solution doit finir sur un seul nombre.
    const solution = solveAll(numbers, target, ops);
    if (solution) return { numbers, target, solution };
  }
  throw new Error("makeTarget : aucun tirage trouvé"); // message développeur
}

// Comme solve, mais en utilisant tous les nombres.
export function solveAll(numbers, target, ops = Object.keys(OPS)) {
  const seen = new Set();
  const step = (list, path) => {
    if (list.length === 1) return list[0] === target ? path : null;
    const key = [...list].sort((a, b) => a - b).join(",");
    if (seen.has(key)) return null;
    seen.add(key);
    for (let i = 0; i < list.length; i++) for (let j = 0; j < list.length; j++) {
      if (i === j) continue;
      for (const op of ops) {
        if ((op === "+" || op === "×") && i > j) continue;
        const value = apply(op, list[i], list[j]);
        if (value === null || value <= 0) continue;
        const found = step([...list.filter((_, k) => k !== i && k !== j), value], [...path, { a: list[i], op, b: list[j], value }]);
        if (found) return found;
      }
    }
    return null;
  };
  return step(numbers, []);
}

export function countdown(rng, { big = 1, small = 5, min = 101, max = 999, ops = Object.keys(OPS), tries = 500 } = {}) {
  const bigs = rng.shuffle([25, 50, 75, 100]).slice(0, big);
  const smalls = rng.shuffle([1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10]).slice(0, small);
  const numbers = rng.shuffle([...bigs, ...smalls]);
  for (let attempt = 0; attempt < tries; attempt++) {
    let list = [...numbers];
    const path = [];
    const steps = rng.int(2, numbers.length - 1);
    for (let k = 0; k < steps; k++) {
      const [i, j] = rng.shuffle([...list.keys()]).slice(0, 2);
      const op = rng.pick(ops);
      const value = apply(op, list[i], list[j]);
      if (value === null || value <= 0) continue;
      path.push({ a: list[i], op, b: list[j], value });
      list = [...list.filter((_, x) => x !== i && x !== j), value];
    }
    const last = path.at(-1)?.value;
    if (last >= min && last <= max && !numbers.includes(last)) return { numbers, target: last, solution: path };
  }
  throw new Error("countdown : aucune cible trouvée"); // message développeur
}
