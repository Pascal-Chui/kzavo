// Quatrième vague : grilles logiques (sudoku, calcudoku, nonogramme, déduction), chemins de
// couleurs, calculs, groupes de mots, vrai ou faux, quiz à paliers, frise chronologique.
// Tests déterministes (graines fixes), sans réseau.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registry, play, autoplay } from "./helpers.js";
import { restore } from "../engine/engine.js";
import { rngApi } from "../engine/rng.js";
import { sudoku, sudokuSearch, sudokuOk, cages, cagesSearch, cagesOk, nonogram, nonogramOk, lineSolve, flow, deduction, deductionSolutions } from "../generators/logic.js";
import { countdown, makeTarget, apply } from "../generators/numbers.js";
import { translatorFor, renderText, describeAction } from "../renderer/text.js";

const rng = (seed = 1) => rngApi({ rng: seed });
const LANGS = ["fr", "en", "es", "pt", "it"];
const WAVE4 = ["sudoku", "calcudoku", "nonogramme", "relier-couleurs", "enigmes-logiques", "atteindre-cible", "faire-24", "groupes-mots", "vrai-faux", "quiz-paliers", "frise"];
const content = (name) => JSON.parse(readFileSync(new URL(`../content/${name}.json`, import.meta.url), "utf8"));
const players = (id) => registry.get(id).players.min;

// ── Toutes les parties se terminent, à chaque niveau, seul et à plusieurs ──
test("les 11 jeux de la vague 4 se terminent à chaque niveau (IA), avec un état de fin clair", () => {
  for (const id of WAVE4) {
    const config = registry.get(id);
    for (const difficulty of Object.keys(config.difficulty.levels)) {
      for (const count of [...new Set([config.players.min, Math.min(2, config.players.max)])]) {
        const game = autoplay(registry.create(id, { players: count, seed: 7, difficulty, lang: "es" }), { limit: 4000 });
        assert.equal(game.status, "ended", `${id} ${difficulty} ${count}`);
        assert.ok(Array.isArray(game.result.winners) && typeof game.result.draw === "boolean", `${id} résultat`);
      }
    }
  }
});

test("vague 4 : sauvegarde et rejeu redonnent exactement la même partie", () => {
  for (const id of WAVE4) {
    const game = autoplay(registry.create(id, { players: players(id), seed: 5, difficulty: "facile" }), { limit: 12 });
    assert.equal(restore(game.def, game.save()).hash(), game.hash(), id);
  }
});

test("vague 4 : chaque jeu s'affiche et décrit ses coups dans les cinq langues, sans clé brute", () => {
  for (const id of WAVE4) {
    for (const lang of LANGS) {
      const game = autoplay(registry.create(id, { players: players(id), seed: 3, difficulty: "normal", lang }), { limit: 3 });
      const tr = translatorFor(lang);
      const text = renderText(game, "p1", tr);
      assert.doesNotMatch(text, /\b(puzzle|flow|combine|groups|ladder|timeline|logic|op|answer)\.[a-zA-Z]+/, `${id} ${lang}`);
      for (const a of game.legalActions(game.current ?? "p1").slice(0, 30)) assert.doesNotMatch(describeAction(game, a, tr), /action\.unknown|\b[a-z]+\.[a-z]+\.[a-z]+|undefined/, `${id} ${a.type} ${lang}`);
    }
  }
});

// ── Générateurs ──
test("sudoku : grille complète valide, solution unique, nombre de chiffres donnés respecté (6×6 et 9×9)", () => {
  for (const [box, givens] of [[[2, 3], 18], [[3, 3], 30], [[3, 3], 26]]) {
    for (let seed = 1; seed <= 3; seed++) {
      const p = sudoku(rng(seed), { box, givens });
      assert.ok(sudokuOk(p.solution, p.clues), "solution valide");
      assert.equal(p.givens.filter(Boolean).length, givens);
      assert.ok(p.givens.every((v, i) => !v || v === p.solution[i]), "chiffres donnés cohérents");
      assert.equal(sudokuSearch(p.givens, box).count, 1, "solution unique");
    }
  }
  const bad = sudoku(rng(4), { box: [2, 3], givens: 18 }).solution;
  [bad[0], bad[1]] = [bad[1], bad[0]];
  assert.equal(sudokuOk(bad, { box: [2, 3] }), false, "un échange casse la grille");
});

test("calcudoku : cages qui couvrent la grille, opérations justes, solution unique", () => {
  for (const [size, maxCage] of [[4, 2], [5, 3], [6, 4]]) {
    const p = cages(rng(size), { size, maxCage });
    const covered = p.clues.cages.flatMap((c) => c.cells).sort((a, b) => a - b);
    assert.deepEqual(covered, [...Array(size * size).keys()]);
    assert.ok(cagesOk(p.solution, p.clues));
    assert.equal(cagesSearch(size, p.clues.cages).count, 1, `${size} unique`);
  }
});

test("nonogramme : indices cohérents, résolution ligne par ligne, toute grille qui respecte les indices gagne", () => {
  for (let seed = 1; seed <= 5; seed++) {
    const p = nonogram(rng(seed), { rows: 8, cols: 8 });
    assert.ok(nonogramOk(p.solution, p.clues));
    assert.deepEqual(lineSolve(p.clues.rowClues, p.clues.colClues), p.solution);
    // Une croix (2) compte comme une case blanche.
    assert.ok(nonogramOk(p.solution.map((v) => (v ? 1 : 2)), p.clues));
  }
});

test("relier les couleurs : chemins disjoints, voisins, qui couvrent toute la grille ; extrémités = points", () => {
  for (const size of [5, 6, 7]) {
    const p = flow(rng(size), { size, maxLen: size + 3, minPaths: size - 1 });
    const cells = p.solution.flat();
    assert.equal(new Set(cells).size, size * size, "tout est couvert une fois");
    for (const [k, path] of p.solution.entries()) {
      assert.ok(path.length >= 3);
      assert.deepEqual(p.ends[k], [path[0], path.at(-1)]);
      for (let i = 1; i < path.length; i++) {
        const a = path[i - 1], b = path[i];
        assert.equal(Math.abs(Math.floor(a / size) - Math.floor(b / size)) + Math.abs((a % size) - (b % size)), 1, "cases voisines");
      }
    }
  }
});

test("déduction : indices vrais pour la solution, une seule solution, contenu propre à chaque langue", () => {
  const banks = Object.fromEntries(LANGS.map((l) => [l, content(`logic-${l}`)]));
  for (const lang of LANGS) {
    const c = banks[lang];
    assert.ok(c.names.length >= 4 && c.categories.length >= 3, lang);
    for (const cat of c.categories) for (const item of cat.items) assert.ok(item.label && item.pos && item.neg && item.pos !== item.neg, `${lang} ${cat.id}`);
  }
  // Pas une simple traduction : les prénoms et les villes diffèrent d'une langue à l'autre.
  assert.equal(new Set(LANGS.map((l) => banks[l].names.join())).size, 5);
  for (const [people, categories, direct] of [[3, 2, true], [4, 3, true], [4, 3, false]]) {
    const p = deduction(rng(people * 10 + categories), { people, categories, direct, content: banks.fr });
    assert.equal(deductionSolutions(people, categories, p.clues.list), 1);
    if (!direct) assert.ok(p.clues.list.every((c) => c.t !== "is"), "pas d'indice direct au niveau difficile");
  }
});

test("calculs : la cible du compte est atteignable, Objectif 24 utilise les quatre nombres", () => {
  for (let seed = 1; seed <= 10; seed++) {
    const c = countdown(rng(seed), { big: 1, small: 5 });
    assert.ok(c.target >= 101 && c.target <= 999);
    let pool = [...c.numbers];
    for (const s of c.solution) {
      for (const v of [s.a, s.b]) { const k = pool.indexOf(v); assert.ok(k >= 0, "nombre disponible"); pool.splice(k, 1); }
      assert.equal(apply(s.op, s.a, s.b), s.value);
      pool.push(s.value);
    }
    assert.ok(pool.includes(c.target));
    const t = makeTarget(rng(seed), { count: 4, min: 1, max: 9, target: 24 });
    assert.equal(t.solution.length, 3, "trois calculs pour quatre nombres");
    assert.equal(t.solution.at(-1).value, 24);
  }
});

// ── Grille à remplir : mode strict, indices, score ──
test("grille : une valeur fausse est refusée et comptée, la partie est perdue au-delà ; un indice remplit une case juste", () => {
  const game = registry.create("sudoku", { players: 1, seed: 2, difficulty: "facile" });
  const s = () => game.state.c.puzzle;
  const cell = s().values.indexOf(0);
  const wrong = s().solution[cell] % s().max + 1;
  play(game, [{ type: "puzzle.set", player: "p1", payload: { cell, value: wrong } }]);
  assert.equal(s().values[cell], 0, "valeur fausse non posée");
  assert.equal(s().mistakes, 1);
  const fixed = s().fixed.filter(Boolean).length;
  play(game, [{ type: "puzzle.hint", player: "p1", payload: {} }]);
  assert.equal(s().hintsUsed, 1);
  assert.equal(s().fixed.filter(Boolean).length, fixed + 1, "une case juste de plus, verrouillée");
  assert.ok(s().values.every((v, i) => !s().fixed[i] || v === s().solution[i]));
  for (let k = 0; k < 5; k++) {
    const empty = s().values.indexOf(0);
    if (game.status !== "playing") break;
    play(game, [{ type: "puzzle.set", player: "p1", payload: { cell: empty, value: s().solution[empty] % s().max + 1 } }]);
  }
  assert.equal(game.status, "ended");
  assert.deepEqual(game.result.winners, []);
  assert.ok(game.view("p1").modules.puzzle.data.solution, "la solution est montrée");
});

test("grille : la réussite donne des points, moins 10 % par indice et par erreur", () => {
  const game = registry.create("calcudoku", { players: 1, seed: 4, difficulty: "normal" });
  const s = game.state.c.puzzle;
  const cell = s.values.indexOf(0);
  play(game, [{ type: "puzzle.set", player: "p1", payload: { cell, value: s.solution[cell] % s.max + 1 } }]);
  autoplay(game);
  assert.equal(game.status, "ended");
  assert.deepEqual(game.result.winners, ["p1"]);
  assert.equal(game.view("p1").modules.score.data.scores.p1, 90);
});

test("nonogramme : noircir, poser une croix, effacer ; gagné quand les indices sont respectés", () => {
  const game = registry.create("nonogramme", { players: 1, seed: 1, difficulty: "difficile" });
  const s = () => game.state.c.puzzle;
  const black = s().solution.indexOf(1), white = s().solution.indexOf(0);
  play(game, [
    { type: "puzzle.set", player: "p1", payload: { cell: white, value: 2 } },
    { type: "puzzle.set", player: "p1", payload: { cell: black, value: 1 } },
    { type: "puzzle.set", player: "p1", payload: { cell: black, value: 0 } },
  ]);
  assert.equal(s().values[white], 2);
  assert.equal(s().values[black], 0);
  for (const [i, v] of s().solution.entries()) if (v === 1) play(game, [{ type: "puzzle.set", player: "p1", payload: { cell: i, value: 1 } }]);
  assert.equal(game.status, "ended");
  assert.deepEqual(game.result.winners, ["p1"]);
});

// ── Relier les couleurs ──
test("relier : partir d'un point, avancer case par case, couper un autre chemin, raccourcir, gagner", () => {
  const game = registry.create("relier-couleurs", { players: 1, seed: 3, difficulty: "facile" });
  const s = () => game.state.c.flow;
  const step = (color, cell) => ({ type: "flow.step", player: "p1", payload: { color, cell } });
  const sol = s().solution;
  assert.equal(game.dispatch(step(0, sol[0][1])).error.key, "error.flow.start", "il faut partir d'un point");
  play(game, [step(0, sol[0][0]), step(0, sol[0][1])]);
  assert.deepEqual(s().paths[0], sol[0].slice(0, 2));
  assert.equal(game.dispatch(step(0, sol[1][0])).error.key, "error.flow.otherDot");
  // Le chemin 1 passe par une case, puis le chemin 0 la reprend : le chemin 1 est coupé.
  play(game, sol[1].slice(0, 3).map((c) => step(1, c)));
  const shared = sol[1][1];
  const head = s().paths[0].at(-1);
  const near = (a, b) => Math.abs(Math.floor(a / 5) - Math.floor(b / 5)) + Math.abs((a % 5) - (b % 5)) === 1;
  if (near(head, shared)) {
    play(game, [step(0, shared)]);
    assert.deepEqual(s().paths[1], sol[1].slice(0, 1), "chemin coupé");
  }
  play(game, [step(0, sol[0][0])]);
  assert.deepEqual(s().paths[0], [sol[0][0]], "raccourci jusqu'au point");
  autoplay(game);
  assert.equal(game.status, "ended");
  assert.deepEqual(game.result.winners, ["p1"]);
  assert.equal(game.view("p1").modules.score.data.scores.p1, 60);
});

// ── Calculs ──
test("Chasse au nombre : combiner, annuler, refuser une division non entière, points selon l'écart", () => {
  const game = registry.create("atteindre-cible", { players: 2, seed: 6 });
  const s = () => game.state.c.combine;
  const tiles = s().puzzle.tiles;
  const [a, b] = [0, 1];
  play(game, [{ type: "combine.combine", player: "p1", payload: { a, b, op: "+" } }]);
  assert.equal(s().puzzle.tiles.at(-1).value, tiles[a].value + tiles[b].value);
  play(game, [{ type: "combine.undo", player: "p1", payload: {} }]);
  assert.equal(s().puzzle.tiles.length, 6);
  const odd = s().puzzle.tiles.findIndex((t) => t.value % 2 === 1 && t.value > 1);
  const two = s().puzzle.tiles.findIndex((t) => t.value === 2);
  if (odd >= 0 && two >= 0) assert.equal(game.dispatch({ type: "combine.combine", player: "p1", payload: { a: odd, b: two, op: "÷" } }).error.key, "error.combine.result");
  const target = s().puzzle.target;
  const best = s().puzzle.tiles.reduce((x, t) => (Math.abs(t.value - target) < Math.abs(x.value - target) ? t : x));
  play(game, [{ type: "combine.submit", player: "p1", payload: { tile: best.id } }]);
  const gap = Math.abs(best.value - target);
  const expected = gap === 0 ? 10 : gap <= 5 ? 7 : gap <= 10 ? 5 : 0;
  assert.equal(game.view("p1").modules.score.data.scores.p1, expected);
  assert.equal(game.current, "p2", "au tour suivant");
  assert.notEqual(s().puzzle.target === target && s().puzzle.tiles.map((t) => t.value).join() === tiles.map((t) => t.value).join(), true, "nouveau tirage");
});

test("Objectif 24 : proposer exige un seul nombre ; le chrono propose à la place du joueur", () => {
  const game = registry.create("faire-24", { players: 1, seed: 2 });
  const s = () => game.state.c.combine;
  assert.equal(game.dispatch({ type: "combine.submit", player: "p1", payload: { tile: 0 } }).error.key, "error.combine.useAll");
  for (const st of s().puzzle.solution) {
    const live = s().puzzle.tiles.filter((t) => !t.used);
    const x = live.find((t) => t.value === st.a);
    const y = live.find((t) => t.value === st.b && t.id !== x.id);
    play(game, [{ type: "combine.combine", player: "p1", payload: { a: x.id, b: y.id, op: st.op } }]);
  }
  const last = s().puzzle.tiles.filter((t) => !t.used);
  assert.equal(last.length, 1);
  assert.equal(last[0].value, 24);
  play(game, [{ type: "combine.submit", player: "p1", payload: { tile: last[0].id } }]);
  assert.equal(game.view("p1").modules.score.data.scores.p1, 10);
  // Manche suivante : on laisse filer le temps.
  const before = s().played;
  game.tick(game.state.meta.clock + 200000);
  assert.equal(s().played, before + 1, "le chrono a clos la manche");
});

// ── Groupes de mots ──
test("groupes : banques valides dans chaque langue, erreurs comptées, « à un mot près », victoire et défaite", () => {
  for (const lang of LANGS) {
    const bank = content(`groups-${lang}`);
    assert.ok(bank.length >= 12, lang);
    for (const g of bank) assert.equal(new Set(g.words.map((w) => w.toLowerCase())).size, g.words.length, `${lang} ${g.id} sans doublon`);
    for (const level of [[1, 2], [1, 2, 3], [2, 3]]) {
      const game = registry.create("groupes-mots", { players: 1, seed: level.length, lang, difficulty: level.length === 2 && level[0] === 1 ? "facile" : level.length === 3 ? "normal" : "difficile" });
      const s = game.state.c.groups;
      const shown = s.groups.flatMap((g) => g.words);
      assert.equal(new Set(shown).size, 16, `${lang} seize mots distincts`);
      // Aucun mot affiché n'appartient à un autre groupe choisi (dans la banque complète).
      for (const g of s.groups) for (const other of s.groups) if (g !== other) assert.ok(!bank.find((b) => b.id === other.id).words.some((w) => g.words.includes(w)), `${lang} ambiguïté`);
    }
  }
  const game = registry.create("groupes-mots", { players: 1, seed: 9 });
  const s = () => game.state.c.groups;
  const [g0, g1] = s().groups;
  const pick = (words) => words.map((word) => ({ type: "groups.toggle", player: "p1", payload: { word } }));
  play(game, [...pick([...g0.words.slice(0, 3), g1.words[0]]), { type: "groups.submit", player: "p1", payload: {} }]);
  assert.equal(s().mistakes, 1);
  assert.equal(s().last.near, true);
  play(game, [{ type: "groups.clear", player: "p1", payload: {} }, ...pick(g0.words), { type: "groups.submit", player: "p1", payload: {} }]);
  assert.deepEqual(s().found, [0]);
  for (let k = 0; k < 3 && game.status === "playing"; k++) {
    play(game, [...pick([g1.words[0], s().groups[2].words[0], s().groups[3].words[0], g1.words[1]]), { type: "groups.submit", player: "p1", payload: {} }]);
    if (game.status === "playing") play(game, [{ type: "groups.clear", player: "p1", payload: {} }]);
  }
  assert.equal(game.status, "ended");
  assert.deepEqual(game.result.winners, []);
  assert.equal(game.view("p1").modules.groups.data.missed.length, 3, "les groupes manqués sont montrés");
});

// ── Vrai ou faux ──
test("vrai ou faux : propositions communes traduites, réponses dans l'ordre Vrai puis Faux", () => {
  const game = registry.create("vrai-faux", { players: 1, seed: 1 });
  const q = game.view("p1").modules.questions.data.current;
  assert.deepEqual(q.choices, [0, 1]);
  assert.deepEqual(q.labelKeys, ["answer.true", "answer.false"]);
  for (const lang of LANGS) {
    const text = renderText(game, "p1", translatorFor(lang));
    assert.ok(text.includes(translatorFor(lang).t("answer.true")) && text.includes(translatorFor(lang).t("answer.false")), lang);
  }
});

// ── Quiz à paliers ──
test("paliers : monter, joker moitié, joker question, s'arrêter avec ses gains ou retomber au palier", () => {
  const climb = (game, n) => {
    for (let k = 0; k < n; k++) play(game, [{ type: "ladder.answer", player: "p1", payload: { choice: game.state.c.ladder.current.answer } }]);
  };
  let game = registry.create("quiz-paliers", { players: 1, seed: 3 });
  climb(game, 5);
  const before = game.state.c.ladder.current.id;
  play(game, [{ type: "ladder.joker", player: "p1", payload: { kind: "skip" } }]);
  assert.notEqual(game.state.c.ladder.current.id, before);
  play(game, [{ type: "ladder.joker", player: "p1", payload: { kind: "half" } }]);
  const s = game.state.c.ladder;
  assert.equal(s.removed.length, 2);
  assert.ok(!s.removed.includes(s.current.answer));
  assert.equal(game.dispatch({ type: "ladder.joker", player: "p1", payload: { kind: "half" } }).error.key, "error.ladder.joker");
  const wrong = [0, 1, 2, 3].find((c) => c !== s.current.answer && !s.removed.includes(c));
  play(game, [{ type: "ladder.answer", player: "p1", payload: { choice: wrong } }]);
  assert.equal(game.view("p1").modules.score.data.scores.p1, 50, "retombe au palier de la 4e question");
  game = registry.create("quiz-paliers", { players: 1, seed: 3 });
  climb(game, 6);
  play(game, [{ type: "ladder.stop", player: "p1", payload: {} }]);
  assert.equal(game.view("p1").modules.score.data.scores.p1, 150);
  assert.deepEqual(game.result.winners, ["p1"]);
  game = registry.create("quiz-paliers", { players: 1, seed: 4 });
  climb(game, 12);
  assert.equal(game.view("p1").modules.score.data.scores.p1, 1500);
});

// ── Frise ──
test("frise : bien placé rejoint la frise, mal placé est défaussé ; vies en solo ; premier à l'objectif", () => {
  let game = registry.create("frise", { players: 1, seed: 2, difficulty: "difficile" });
  const s = () => game.state.c.timeline;
  const right = (player) => [...Array(s().lines[player].length + 1).keys()].find((k) => {
    const line = s().lines[player], y = s().current.year;
    return (k === 0 || line[k - 1].year <= y) && (k === line.length || y <= line[k].year);
  });
  const wrong = (player) => [...Array(s().lines[player].length + 1).keys()].find((k) => k !== right(player) && !((k === 0 || s().lines[player][k - 1].year <= s().current.year) && (k === s().lines[player].length || s().current.year <= s().lines[player][k].year)));
  play(game, [{ type: "timeline.place", player: "p1", payload: { slot: right("p1") } }]);
  assert.equal(s().lines.p1.length, 2);
  play(game, [{ type: "timeline.place", player: "p1", payload: { slot: wrong("p1") } }]);
  assert.equal(s().errors, 1);
  play(game, [{ type: "timeline.place", player: "p1", payload: { slot: wrong("p1") } }]);
  assert.equal(game.status, "ended", "une seule vie au niveau difficile");
  assert.deepEqual(game.result.winners, []);
  game = registry.create("frise", { players: 2, seed: 2, difficulty: "facile" });
  while (game.status === "playing") {
    const p = game.current;
    play(game, [{ type: "timeline.place", player: p, payload: { slot: p === "p1" ? right(p) : wrong(p) ?? right(p) } }]);
  }
  assert.deepEqual(game.result.winners, ["p1"]);
  assert.equal(s().lines.p1.length, 5);
});

test("contenus de la vague 4 : chaque question et chaque événement existent dans les cinq langues", () => {
  const ids = [...content("vrai-faux"), ...content("paliers"), ...content("frise")];
  for (const lang of LANGS) {
    const tr = translatorFor(lang);
    for (const { id, choices } of ids) {
      const q = tr.question(id);
      assert.ok(q.q && q.q !== id, `${lang} ${id}`);
      if (id.startsWith("pal-")) assert.equal(q.choices.length, choices, `${lang} ${id} propositions`);
    }
  }
  assert.equal(new Set(content("frise").map((e) => e.year)).size, content("frise").length, "années distinctes");
});

// ── Rendu DOM (faux document) ──
function fakeDocument() {
  class Node {
    constructor(tag) { this.tagName = tag; this.children = []; this.dataset = {}; this.style = { setProperty() {} }; this.attrs = {}; this.listeners = {}; this.hidden = false; this.disabled = false; this.className = ""; this.parent = null; }
    append(...nodes) { for (const n of nodes) if (n !== null && n !== undefined && n !== false) { this.children.push(n); if (n instanceof Node) n.parent = this; } }
    replaceChildren(...nodes) { this.children = []; this.append(...nodes); }
    replaceWith(node) { const at = this.parent.children.indexOf(this); this.parent.children[at] = node; node.parent = this.parent; }
    setAttribute(k, v) { this.attrs[k] = v; }
    removeAttribute(k) { delete this.attrs[k]; }
    addEventListener(type, fn) { this.listeners[type] = fn; }
    removeEventListener() {}
    get classList() {
      const self = this;
      return { toggle(name, on) { const set = new Set(self.className.split(" ").filter(Boolean)); if (on) set.add(name); else set.delete(name); self.className = [...set].join(" "); }, contains: (name) => self.className.split(" ").includes(name) };
    }
    *walk() { yield this; for (const c of this.children) if (c instanceof Node) yield* c.walk(); }
  }
  return { createElement: (tag) => new Node(tag), addEventListener() {}, removeEventListener() {}, Node };
}

test("renderer DOM : les 11 jeux se dessinent et un toucher (ou deux) déclenche un coup légal", async () => {
  globalThis.document = fakeDocument();
  try {
    const { renderBoard } = await import("../renderer/dom.js");
    for (const id of WAVE4) {
      const game = registry.create(id, { players: players(id), seed: 4, difficulty: "facile" });
      for (const lang of ["fr", "pt"]) {
        const acted = [];
        const viewer = game.current ?? "p1";
        const { status, nodes } = renderBoard(game, { tr: translatorFor(lang), viewer, humans: new Set(game.players), onAct: (a) => acted.push(a) });
        assert.ok(status && nodes.length, `${id} dessiné`);
        const root = document.createElement("div");
        root.append(...nodes);
        // Touche un bouton actif (point, case, chiffre…), puis recommence sur le dessin mis à jour.
        const order = ["kz-key", "kz-submit", "dot", "", "kz-choice", "kz-word", "kz-place", "nono"];
        for (let guard = 0; guard < 4 && !acted.length; guard++) {
          const live = [...root.walk()].filter((n) => n.tagName === "button" && !n.disabled && (n.onclick || n.listeners.pointerdown));
          assert.ok(live.length, `${id} : un bouton actif`);
          const rank = (n) => { const k = order.findIndex((c) => (c === "" ? n.className === "" : n.className.split(" ").includes(c))); return k < 0 ? order.length : k; };
          const pick = [...live].sort((a, b) => rank(a) - rank(b))[0];
          if (pick.listeners.pointerdown) pick.listeners.pointerdown({ preventDefault() {} });
          else pick.onclick();
        }
        assert.ok(acted.length >= 1, `${id} : un coup choisi`);
        const res = game.dispatch(acted[0]);
        assert.ok(res.ok, `${id} : coup accepté (${res.error?.key})`);
      }
    }
  } finally {
    delete globalThis.document;
  }
});

test("Objectif 24 : + et × se jouent dans les deux ordres (24 × 2 comme 2 × 24)", () => {
  const game = registry.create("faire-24", { players: 1, seed: 2 });
  const s = () => game.state.c.combine;
  // Un nombre créé par un calcul (id élevé) multiplié par un nombre de départ (id bas).
  play(game, [{ type: "combine.combine", player: "p1", payload: { a: 0, b: 1, op: "+" } }]);
  const made = s().puzzle.tiles.at(-1).id;
  const legal = game.legalActions("p1").filter((a) => a.type === "combine.combine");
  for (const op of ["+", "×"]) {
    assert.ok(legal.some((a) => a.payload.a === made && a.payload.b === 2 && a.payload.op === op), `${op} : nouveau nombre en premier`);
    assert.ok(legal.some((a) => a.payload.a === 2 && a.payload.b === made && a.payload.op === op), `${op} : nouveau nombre en second`);
  }
  const before = s().puzzle.tiles[made].value * s().puzzle.tiles[2].value;
  play(game, [{ type: "combine.combine", player: "p1", payload: { a: made, b: 2, op: "×" } }]);
  assert.equal(s().puzzle.tiles.at(-1).value, before);
});
