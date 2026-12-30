// Gemmes : la règle garde chaque étape d'une réaction en chaîne (plateau avant l'explosion,
// pierres qui explosent, plateau après la chute), pour que l'écran les rejoue une à une.
import { test } from "node:test";
import assert from "node:assert/strict";
import { registry, play } from "./helpers.js";
import { chooseAction } from "../components/ai.js";
import { findMatches } from "../generators/boards.js";

test("gemmes : étapes de la réaction en chaîne, dans l'ordre et sans saut", () => {
  let chains = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const g = registry.create("gemmes", { seed });
    while (g.status === "playing") {
      const before = g.view("p1").modules.match.data.cells;
      const action = chooseAction(g, "p1");
      play(g, [action]);
      const data = g.view("p1").modules.match.data;
      const { steps } = data.last;
      const swapped = before.slice();
      [swapped[action.payload.a], swapped[action.payload.b]] = [swapped[action.payload.b], swapped[action.payload.a]];
      assert.ok(steps.length >= 1);
      assert.deepEqual(steps[0].before, swapped, "la première étape part du plateau échangé");
      steps.forEach((step, k) => {
        assert.deepEqual(step.hits, [...findMatches(step.before, data.rows, data.cols)].sort((x, y) => x - y), "explosent : les pierres alignées, rien d'autre");
        if (k) assert.deepEqual(step.before, steps[k - 1].after, "chaque étape part du plateau posé de la précédente");
      });
      assert.equal(steps.length, data.last.combo);
      if (steps.length > 1) chains++;
      // Sans nouveau mélange, le plateau final est celui de la dernière étape.
      if (!data.last.reshuffled) assert.equal(findMatches(steps.at(-1).after, data.rows, data.cols).size, 0);
    }
  }
  assert.ok(chains > 0, "au moins une réaction en chaîne vue");
});

test("gemmes : coups au hasard, jamais de ligne laissée sur un plateau posé", () => {
  for (let seed = 1; seed <= 40; seed++) {
    const g = registry.create("gemmes", { seed, stage: 1 + (seed % 24) });
    let n = 0;
    while (g.status === "playing" && n++ < 60) {
      const legal = g.legalActions("p1");
      play(g, [legal[(seed * 7 + n * 13) % legal.length]]);
      const data = g.view("p1").modules.match.data;
      assert.equal(findMatches(data.cells, data.rows, data.cols).size, 0, `graine ${seed}, coup ${n} : plateau final sans ligne`);
      const last = data.last.steps.at(-1);
      assert.equal(findMatches(last.after, data.rows, data.cols).size, 0, "la dernière étape finit sur un plateau stable");
      assert.ok(data.cells.every((v) => Number.isInteger(v) && v >= 0 && v < 7), "aucune case vide ni inconnue");
    }
  }
});

// Renderer : la réaction en chaîne se joue sur une scène posée sur le plateau ; le vrai
// plateau montre toujours l'état final, et la scène disparaît toujours à la fin.
function fakeDom() {
  class Node {
    constructor(tag) { this.tagName = tag; this.children = []; this.parent = null; this.dataset = {}; this.style = { setProperty() {} }; this.className = ""; this.listeners = {}; }
    append(...nodes) { for (const n of nodes) if (n instanceof Node) { n.parent = this; this.children.push(n); } }
    replaceChildren(...nodes) { this.children = []; this.append(...nodes); }
    remove() { if (this.parent) this.parent.children = this.parent.children.filter((c) => c !== this); this.parent = null; }
    setAttribute() {}
    removeAttribute() {}
    addEventListener(type, fn) { this.listeners[type] = fn; }
    animate() { return { finished: Promise.resolve(), cancel() {} }; }
    get classList() {
      const self = this;
      const list = () => new Set(self.className.split(" ").filter(Boolean));
      return {
        add: (c) => { const s = list(); s.add(c); self.className = [...s].join(" "); },
        remove: (c) => { const s = list(); s.delete(c); self.className = [...s].join(" "); },
        toggle: (c, on) => { const s = list(); if (on) s.add(c); else s.delete(c); self.className = [...s].join(" "); },
        contains: (c) => list().has(c),
      };
    }
    *walk() { yield this; for (const c of this.children) yield* c.walk(); }
  }
  return { createElement: (tag) => new Node(tag) };
}

test("gemmes : la scène d'animation part toujours, le plateau réel reste juste", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  globalThis.document = fakeDom();
  try {
    const { renderBoard } = await import("../renderer/dom.js");
    const { translatorFor } = await import("../renderer/text.js");
    const tr = translatorFor("fr");
    const g = registry.create("gemmes", { seed: 3, stage: 1 });
    const draw = () => renderBoard(g, { tr, viewer: "p1", humans: new Set(["p1"]), onAct: () => {} }).nodes;
    const gridOf = (nodes) => { for (const n of nodes) for (const x of n.walk()) if (x.className.includes("kz-gems")) return x; return null; };
    const settle = async (ms) => { for (let k = 0; k < ms / 50; k++) { t.mock.timers.tick(50); for (let j = 0; j < 5; j++) await Promise.resolve(); } };
    draw();
    for (let move = 0; move < 6 && g.status === "playing"; move++) {
      play(g, [chooseAction(g, "p1")]);
      const grid = gridOf(draw());
      const data = g.view("p1").modules.match.data;
      const stage = grid.children.find((c) => c.className === "kz-gem-stage");
      assert.ok(stage, "la scène est posée");
      assert.ok(grid.classList.contains("kz-replaying"));
      // Cases réelles : l'état final de la règle.
      const real = grid.children.filter((c) => c.className.includes("kz-cell")).map((c) => Number(c.dataset.kind));
      assert.deepEqual(real, data.cells);
      await settle(data.last.steps.length * 2500 + 2000);
      assert.ok(!grid.children.includes(stage), "la scène est retirée à la fin");
      assert.ok(!grid.classList.contains("kz-replaying"), "le vrai plateau réapparaît");
    }
  } finally {
    delete globalThis.document;
  }
});
