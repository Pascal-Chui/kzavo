// Niveaux à étapes (« stages ») : format, fabrique, et chaque niveau des jeux à niveaux
// vérifié jouable (Pousse-caisses rejoué coup par coup, Relier les couleurs à solution unique,
// Nonogramme résolu ligne par ligne, Taquin rejoué par l'IA).
import { test } from "node:test";
import assert from "node:assert/strict";
import { registry, play, autoplay } from "./helpers.js";
import { validateConfig, createGame, resolveConfig } from "../factory/factory.js";
import { flowSolutions, lineSolve, runs } from "../generators/logic.js";
import { neighbours } from "../generators/index.js";
import { chooseAction } from "../components/ai.js";

const STAGED = ["pousse-caisses", "relier-couleurs", "nonogramme", "taquin", "gemmes"];

test("niveaux : chaque jeu à niveaux en a une vraie progression, de facile à expert", () => {
  for (const id of STAGED) {
    const config = registry.get(id);
    assert.ok(config.stages.length >= 15, `${id} : au moins 15 niveaux`);
    const tiers = config.stages.map((s) => s.tier);
    const order = ["facile", "normal", "difficile", "expert"];
    assert.deepEqual([...new Set(tiers)], order, `${id} : paliers dans l'ordre`);
    assert.ok(tiers.every((t, i) => i === 0 || order.indexOf(t) >= order.indexOf(tiers[i - 1])), `${id} : jamais de retour en arrière`);
    const info = registry.list().find((g) => g.id === id);
    assert.deepEqual(info.stages, tiers, `${id} : le registre annonce les niveaux`);
    // Chaque niveau se crée, sans la difficulté.
    config.stages.forEach((_, i) => {
      const g = registry.create(id, { stage: i + 1 });
      assert.equal(g.def.stage, i + 1);
      assert.equal(g.def.difficulty, null);
    });
  }
});

test("niveaux : format validé, niveau inconnu refusé, graine fixe", () => {
  const config = structuredClone(registry.get("taquin"));
  assert.deepEqual(validateConfig(config), []);
  assert.throws(() => resolveConfig(config, { stage: config.stages.length + 1 }), /niveau inconnu/);
  assert.throws(() => resolveConfig(config, { stage: 0 }), /niveau inconnu/);
  // Sans niveau : le jeu garde sa difficulté et son générateur.
  assert.equal(resolveConfig(config, {}).difficulty, "normal");
  const bad = { ...config, stages: [{ rules: { absent: { options: {} } } }, { tier: "Pas bon" }, { seed: -1 }] };
  const errors = validateConfig(bad);
  assert.ok(errors.some((e) => e.includes("rules.absent")));
  assert.ok(errors.some((e) => e.includes("tier")));
  assert.ok(errors.some((e) => e.includes("seed")));
  assert.ok(validateConfig({ ...config, stages: [] }).some((e) => e.startsWith("stages")));
  // Même niveau, même grille, quelle que soit la graine de la partie.
  const a = createGame(config, { stage: 3, seed: 1 }).view("p1").modules.puzzle.data.tiles;
  const b = createGame(config, { stage: 3, seed: 999 }).view("p1").modules.puzzle.data.tiles;
  assert.deepEqual(a, b);
});

// ── Pousse-caisses : solution exacte (poussées) puis rejeu coup par coup dans le jeu ──
function solveSokoban(rows, cols, layout, floor) {
  const wall = [], target = [], start = [];
  let keeper = -1;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c;
    wall[i] = floor[r][c] === "#";
    target[i] = floor[r][c] === "x";
    if (layout[r][c] === "@") keeper = i;
    if (layout[r][c] === "$") start.push(i);
  }
  const walk = (from, boxes) => {
    const prev = new Map([[from, -1]]);
    const queue = [from];
    while (queue.length) {
      const i = queue.shift();
      for (const n of neighbours(i, cols, rows)) if (!prev.has(n) && !wall[n] && !boxes.has(n)) { prev.set(n, i); queue.push(n); }
    }
    return prev;
  };
  const key = (k, boxes) => `${k}|${boxes.join(",")}`;
  const first = { keeper, boxes: [...start].sort((a, b) => a - b), parent: null, push: null };
  const seen = new Set([key(keeper, first.boxes)]);
  let frontier = [first];
  while (frontier.length) {
    const next = [];
    for (const node of frontier) {
      if (node.boxes.every((b) => target[b])) {
        const pushes = [];
        for (let n = node; n.parent; n = n.parent) pushes.unshift(n.push);
        return pushes;
      }
      const set = new Set(node.boxes);
      const reach = walk(node.keeper, set);
      for (const b of node.boxes) for (const d of [1, -1, cols, -cols]) {
        const from = b - d, to = b + d;
        if (!reach.has(from) || wall[to] || set.has(to)) continue;
        if (Math.abs(d) === 1 && (Math.floor(from / cols) !== Math.floor(b / cols) || Math.floor(to / cols) !== Math.floor(b / cols))) continue;
        const boxes = node.boxes.map((x) => (x === b ? to : x)).sort((x, y) => x - y);
        const k = key(b, boxes);
        if (seen.has(k)) continue;
        seen.add(k);
        next.push({ keeper: b, boxes, parent: node, push: { from, box: b, to } });
      }
    }
    frontier = next;
  }
  return null;
}

test("pousse-caisses : chaque niveau se gagne en rejouant la solution exacte dans le jeu", () => {
  const config = registry.get("pousse-caisses");
  let last = 0;
  config.stages.forEach((stage, i) => {
    const { rows, cols, layout, floor } = stage.components.board.options;
    const crates = layout.join("").split("$").length - 1;
    assert.equal(floor.join("").split("x").length - 1, crates, `niveau ${i + 1} : une cible par caisse`);
    assert.equal(layout.join("").split("@").length - 1, 1, `niveau ${i + 1} : un gardien`);
    const pushes = solveSokoban(rows, cols, layout, floor);
    assert.ok(pushes, `niveau ${i + 1} : soluble`);
    assert.ok(pushes.length >= 3, `niveau ${i + 1} : au moins trois poussées`);
    if (stage.tier !== config.stages[i - 1]?.tier) last = 0;
    assert.ok(pushes.length >= last, `niveau ${i + 1} : pas plus court que le précédent du même palier`);
    last = pushes.length;
    // Rejeu : le gardien marche jusqu'à la caisse puis pousse, en vrais coups du jeu.
    const g = registry.create("pousse-caisses", { stage: i + 1 });
    for (const push of pushes) {
      const data = g.view("p1").modules.board.data;
      const at = data.cells.findIndex((p) => p?.kind === "keeper");
      const boxes = new Set(data.cells.map((p, k) => (p?.kind === "crate" ? k : -1)).filter((k) => k >= 0));
      const prev = new Map([[at, -1]]);
      const queue = [at];
      while (queue.length) {
        const k = queue.shift();
        for (const n of neighbours(k, cols, rows)) if (!prev.has(n) && floor[Math.floor(n / cols)][n % cols] !== "#" && !boxes.has(n)) { prev.set(n, k); queue.push(n); }
      }
      const path = [];
      for (let k = push.from; k !== at; k = prev.get(k)) path.unshift(k);
      let here = at;
      for (const k of [...path, push.box]) { play(g, [{ type: "board.move", player: "p1", payload: { from: here, to: k } }]); here = k; }
    }
    assert.equal(g.status, "ended", `niveau ${i + 1} : gagné`);
    assert.deepEqual(g.result.winners, ["p1"]);
  });
});

test("relier-couleurs : chaque niveau a une seule solution, celle qui est gardée", () => {
  registry.get("relier-couleurs").stages.forEach((stage, i) => {
    const { size, puzzle } = stage.rules.flow.options;
    assert.ok(puzzle.ends.length <= 12, `niveau ${i + 1} : douze couleurs au plus`);
    const covered = new Set();
    puzzle.solution.forEach((path, k) => {
      assert.deepEqual([path[0], path.at(-1)].sort(), [...puzzle.ends[k]].sort(), `niveau ${i + 1} : chemin ${k} relie ses points`);
      path.forEach((c, j) => { assert.ok(!covered.has(c)); covered.add(c); if (j) assert.ok(neighbours(path[j - 1], size).includes(c)); });
    });
    assert.equal(covered.size, size * size, `niveau ${i + 1} : la solution remplit la grille`);
    const r = flowSolutions(size, puzzle.ends, { limit: 2, nodes: 300000 });
    assert.ok(r.complete && r.count === 1, `niveau ${i + 1} : solution unique`);
    const g = autoplay(registry.create("relier-couleurs", { stage: i + 1 }));
    assert.equal(g.status, "ended");
  });
});

test("nonogramme : chaque dessin se résout ligne par ligne, et le jeu l'accepte", () => {
  registry.get("nonogramme").stages.forEach((stage, i) => {
    const { picture } = stage.components.puzzle.options.generator;
    const grid = picture.map((row) => [...row].map((ch) => (ch === "#" ? 1 : 0)));
    const rowClues = grid.map(runs), colClues = grid[0].map((_, c) => runs(grid.map((r) => r[c])));
    assert.ok(lineSolve(rowClues, colClues), `niveau ${i + 1} : résoluble sans deviner`);
    const g = registry.create("nonogramme", { stage: i + 1 });
    const data = g.view("p1").modules.puzzle.data;
    assert.deepEqual(data.clues.rowClues, rowClues);
    // On noircit les bonnes cases : partie gagnée.
    grid.flat().forEach((v, cell) => { if (v) play(g, [{ type: "puzzle.set", player: "p1", payload: { cell, value: 1 } }]); });
    assert.equal(g.status, "ended", `niveau ${i + 1} : gagné`);
  });
});

test("taquin : chaque niveau est un mélange soluble que l'IA remet en ordre", () => {
  const stages = registry.get("taquin").stages;
  stages.forEach((_, i) => {
    const g = autoplay(registry.create("taquin", { stage: i + 1 }), { limit: 2000 });
    assert.equal(g.status, "ended", `niveau ${i + 1}`);
  });
  // La grille grandit : 3×3 puis 4×4 puis 5×5.
  const sizes = stages.map((s) => s.rules.puzzle.options.size);
  assert.deepEqual([...new Set(sizes)], [3, 4, 5]);
});

test("gemmes : chaque niveau a son plateau fixe, et l'IA gagne ce plateau", () => {
  registry.get("gemmes").stages.forEach((stage, i) => {
    const { target, moves } = stage.rules.match.options;
    assert.ok(Number.isInteger(stage.seed), `niveau ${i + 1} : graine fixe`);
    assert.ok(target > 0 && moves > 0, `niveau ${i + 1} : objectif et coups`);
    const a = registry.create("gemmes", { stage: i + 1, seed: 1 }).view("p1").modules.match.data.cells;
    const b = registry.create("gemmes", { stage: i + 1, seed: 2 }).view("p1").modules.match.data.cells;
    assert.deepEqual(a, b, `niveau ${i + 1} : même plateau de départ`);
    // Même partie que scripts/stages-gems.mjs : l'IA du jeu joue chaque coup.
    const g = registry.create("gemmes", { stage: i + 1 });
    while (g.status === "playing") play(g, [chooseAction(g, "p1")]);
    assert.deepEqual(g.result.winners, ["p1"], `niveau ${i + 1} : gagnable`);
  });
});
