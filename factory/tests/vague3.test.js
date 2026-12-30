// Troisième vague : pièces et déplacements (board), prises par encadrement et encerclement,
// tas, semailles, flotte cachée, traits et carrés, glissement, alignements, blocs, tuiles.
// Tests déterministes (graines fixes), sans réseau.
import { test } from "node:test";
import assert from "node:assert/strict";
import { registry, play, autoplay } from "./helpers.js";
import { restore } from "../engine/engine.js";
import { chooseAction } from "../components/ai.js";
import { pushPuzzle, solvePush, fleet, gemGrid, findMatches, findSwaps, tileStacks, tileFree } from "../generators/boards.js";
import { slide } from "../rules/tilt.js";
import { rngApi } from "../engine/rng.js";
import { translatorFor, renderText, describeAction } from "../renderer/text.js";
import { createGame } from "../factory/factory.js";

const rng = (seed = 1) => rngApi({ rng: seed });
const WAVE3 = ["dames", "echecs", "reversi", "go", "nim", "awale", "bataille-navale", "pipopipette", "fusion-tuiles", "pousse-caisses", "gemmes", "blocs", "mahjong-solitaire"];
const sq = (name) => (8 - Number(name[1])) * 8 + (name.charCodeAt(0) - 97); // « e2 » → indice échecs
const move = (from, to, extra = {}) => ({ type: "board.move", player: undefined, payload: { from, to, ...extra } });
const by = (player, action) => ({ ...action, player });

// ── Toutes les parties se terminent, à chaque niveau, avec un résultat exploitable ──
test("les 13 jeux de la vague 3 se terminent à chaque niveau (IA contre IA), avec un état de fin clair", () => {
  for (const id of WAVE3) {
    const config = registry.get(id);
    for (const difficulty of Object.keys(config.difficulty.levels)) {
      if ((id === "echecs" || id === "dames" || id === "reversi" || id === "awale") && difficulty === "difficile") continue; // profondeur élevée : testée à part
      const game = autoplay(registry.create(id, { players: config.players.min === 1 ? 1 : 2, seed: 2, difficulty }), { limit: 2000 });
      assert.equal(game.status, "ended", `${id} ${difficulty}`);
      assert.ok(Array.isArray(game.result.winners) && typeof game.result.draw === "boolean", `${id} résultat`);
    }
  }
});

test("vague 3 : sauvegarde et rejeu redonnent exactement la même partie", () => {
  for (const id of WAVE3) {
    const config = registry.get(id);
    const game = autoplay(registry.create(id, { players: config.players.min === 1 ? 1 : 2, seed: 5, difficulty: "facile" }), { limit: 40 });
    const copy = restore(game.def, game.save());
    assert.equal(copy.hash(), game.hash(), id);
  }
});

test("vague 3 : chaque jeu s'affiche et décrit ses coups dans les cinq langues", () => {
  for (const id of WAVE3) {
    const config = registry.get(id);
    const game = autoplay(registry.create(id, { players: config.players.min === 1 ? 1 : 2, seed: 3, difficulty: "facile" }), { limit: 6 });
    for (const lang of ["fr", "en", "es", "pt", "it"]) {
      const tr = translatorFor(lang);
      const text = renderText(game, "p1", tr);
      assert.doesNotMatch(text, /\b(board|piece|heaps|sowing|fleet|dots|tilt|match|blocks|tiles|flank|surround|side|dir|gem)\.[a-zA-Z]+/, `${id} ${lang}`);
      for (const a of game.legalActions(game.current ?? "p1").slice(0, 20)) assert.doesNotMatch(describeAction(game, a, tr), /action\.unknown|\b[a-z]+\.[a-z]+\.[a-z]+/, `${id} ${a.type} ${lang}`);
    }
  }
});

test("IA profonde (échecs, dames, reversi, awalé difficiles) : un coup en moins de 3 s", () => {
  for (const id of ["echecs", "dames", "reversi", "awale"]) {
    const game = registry.create(id, { players: 2, seed: 1, difficulty: "difficile" });
    autoplay(game, { limit: 4, settings: { strategy: "random" } });
    const start = Date.now();
    const action = chooseAction(game, game.current);
    assert.ok(action && game.dispatch(action).ok, id);
    assert.ok(Date.now() - start < 3000, `${id} : ${Date.now() - start} ms`);
  }
});

// ── Échecs (board : royalCheck, roque, prise en passant, promotion) ──
test("échecs : 20 coups au départ, mat du berger, pat = nulle", () => {
  const game = registry.create("echecs", { players: 2 });
  assert.equal(game.legalActions("p1").length, 20);
  play(game, [by("p1", move(sq("e2"), sq("e4"))), by("p2", move(sq("e7"), sq("e5"))), by("p1", move(sq("d1"), sq("h5"))), by("p2", move(sq("b8"), sq("c6"))), by("p1", move(sq("f1"), sq("c4"))), by("p2", move(sq("g8"), sq("f6"))), by("p1", move(sq("h5"), sq("f7")))]);
  assert.equal(game.status, "ended");
  assert.deepEqual(game.result.winners, ["p1"]);
});

// Partie construite à partir d'une configuration retouchée (position de test).
const createFromConfig = (config, players = 2) => createGame(config, { players, seed: 1, difficulty: "normal" });

test("échecs : roque, prise en passant et choix de la promotion", () => {
  const config = structuredClone(registry.get("echecs"));
  config.components.find((c) => c.id === "board").options.layout = ["....k...", "...P....", "........", "........", ".....p..", "........", "....P...", "R...K..R"];
  const g = createFromConfig(config);
  const legal = g.legalActions("p1").map((a) => a.payload);
  assert.ok(legal.some((p) => p.from === sq("e1") && p.to === sq("g1")), "petit roque");
  assert.ok(legal.some((p) => p.from === sq("e1") && p.to === sq("c1")), "grand roque");
  const promotions = legal.filter((p) => p.from === sq("d7") && p.to === sq("d8"));
  assert.deepEqual(promotions.map((p) => p.promote).sort(), ["bishop", "knight", "queen", "rook"]);
  play(g, [by("p1", move(sq("e1"), sq("g1")))]);
  assert.equal(g.view("p1").modules.board.data.cells[sq("f1")].kind, "rook");
  play(g, [by("p2", move(sq("e8"), sq("d8"))), by("p1", move(sq("e2"), sq("e4")))]);
  const ep = g.legalActions("p2").find((a) => a.payload.from === sq("f4") && a.payload.to === sq("e3"));
  assert.ok(ep, "prise en passant proposée");
  play(g, [ep]);
  assert.equal(g.view("p1").modules.board.data.cells[sq("e4")], null);
});

test("échecs : le pat donne une nulle, roi contre roi aussi", () => {
  const config = structuredClone(registry.get("echecs"));
  config.components.find((c) => c.id === "board").options.layout = ["k.......", "........", ".Q......", "........", "........", "........", "........", "....K..."];
  const g = createFromConfig(config);
  play(g, [by("p1", move(sq("b6"), sq("c7")))]);
  assert.equal(g.status, "ended");
  assert.equal(g.result.draw, true);
  config.components.find((c) => c.id === "board").options.layout = ["k.......", "........", "........", "........", "........", "........", "........", "....K..."];
  assert.equal(createFromConfig(config).status, "ended");
});

// ── Dames (board : prise obligatoire, rafle, dame volante) ──
test("dames : prise obligatoire, rafle en chaîne par la même pièce, dame volante", () => {
  const config = structuredClone(registry.get("dames"));
  const o = config.components.find((c) => c.id === "board").options;
  o.layout = Array.from({ length: 10 }, () => "..........");
  const put = (r, c, ch) => { o.layout[r] = o.layout[r].slice(0, c) + ch + o.layout[r].slice(c + 1); };
  put(7, 2, "w"); put(6, 3, "b"); put(4, 5, "b"); put(9, 0, "w"); put(0, 1, "b");
  const g = createFromConfig(config);
  const moves = g.legalActions("p1");
  assert.ok(moves.every((a) => a.payload.from === 72), "seule la prise est permise");
  play(g, [by("p1", { type: "board.move", payload: { from: 72, to: 54 } })]);
  assert.equal(g.current, "p1", "la rafle continue");
  assert.deepEqual(g.legalActions("p1").map((a) => a.payload), [{ from: 54, to: 36 }]);
  play(g, [by("p1", { type: "board.move", payload: { from: 54, to: 36 } })]);
  assert.equal(g.current, "p2");
  // Dame volante : plusieurs cases d'un coup.
  o.layout = Array.from({ length: 10 }, () => "..........");
  put(9, 0, "K"); put(0, 9, "b");
  o.legend.K = { owner: "p1", kind: "crowned" };
  const k = createFromConfig(config);
  assert.ok(k.legalActions("p1").some((a) => a.payload.to === 45), "la dame traverse le damier");
});

// ── Pousse-caisses (board : poussée, annulation, cible) et générateur ──
test("pousse-caisses : générateur toujours soluble, poussée, annulation et victoire", () => {
  for (let seed = 1; seed <= 6; seed++) {
    const level = pushPuzzle(rng(seed), { rows: 6, cols: 6, crates: 2, pulls: 25, walls: 2, candidates: 4 });
    assert.ok(solvePush(level) > 0, `niveau ${seed} soluble`);
  }
  const config = structuredClone(registry.get("pousse-caisses"));
  const o = config.components.find((c) => c.id === "board").options;
  delete o.generator;
  Object.assign(o, { rows: 3, cols: 6, layout: ["......", ".@$$..", "......"], floor: ["######", "#...x#", "######"], floorLegend: { "#": "wall", x: "target" } });
  const g = createGame(config, { players: 1, seed: 1 });
  assert.equal(g.legalActions("p1").filter((a) => a.type === "board.move").length, 0, "deux caisses d'affilée ne se poussent pas");
  o.layout = ["......", ".@$...", "......"];
  const h = createGame(config, { players: 1, seed: 1 });
  play(h, [{ type: "board.move", player: "p1", payload: { from: 7, to: 8 } }]);
  assert.equal(h.view("p1").modules.board.data.cells[9]?.kind, "crate", "caisse poussée");
  play(h, [{ type: "board.undo", player: "p1", payload: {} }]);
  assert.equal(h.view("p1").modules.board.data.cells[8]?.kind, "crate");
  play(h, [{ type: "board.move", player: "p1", payload: { from: 7, to: 8 } }, { type: "board.move", player: "p1", payload: { from: 8, to: 9 } }]);
  assert.equal(h.status, "ended");
  assert.deepEqual(h.result.winners, ["p1"]);
});

// ── Reversi (rule.flank) ──
test("reversi : 4 coups d'ouverture, retournement, pose qui n'encadre rien refusée", () => {
  const g = registry.create("reversi", { players: 2 });
  assert.equal(g.legalActions("p1").length, 4);
  const bad = g.dispatch({ type: "board.place", player: "p1", payload: { row: 0, col: 0 } });
  assert.equal(bad.error.key, "error.flank.noFlip");
  play(g, [{ type: "board.place", player: "p1", payload: { row: 2, col: 3 } }]);
  const counts = g.view("p1").modules.flank.data.counts;
  assert.deepEqual(counts, { p1: 4, p2: 1 });
  assert.equal(g.view("p1").modules.score.data.scores.p1, 4);
});

// ── Go (rule.surround) ──
test("go : capture, suicide interdit, ko, deux passes et décompte avec komi", () => {
  const g = registry.create("go", { players: 2 });
  const at = (player, row, col) => ({ type: "board.place", player, payload: { row, col } });
  // Pierre blanche en (0,1) entourée par les noirs.
  play(g, [at("p1", 0, 0), at("p2", 0, 1), at("p1", 1, 1), at("p2", 5, 5), at("p1", 0, 2)]);
  assert.equal(g.view("p1").modules.board.data.cells[1], null, "capturée");
  assert.equal(g.view("p1").modules.go.data.captures.p1, 1);
  // Suicide : blanc en (0,1) n'aurait aucune liberté.
  assert.equal(g.dispatch(at("p2", 0, 1)).error.key, "error.surround.suicide");
  // Ko : position classique.
  const k = registry.create("go", { players: 2 });
  play(k, [at("p1", 0, 1), at("p2", 0, 2), at("p1", 1, 0), at("p2", 1, 3), at("p1", 2, 1), at("p2", 2, 2), at("p1", 1, 2), at("p2", 1, 1)]);
  assert.equal(k.view("p1").modules.board.data.cells[1 * 9 + 2], null, "le blanc a pris en (1,1)");
  assert.equal(k.dispatch(at("p1", 1, 2)).error.key, "error.surround.ko");
  play(k, [{ type: "go.pass", player: "p1", payload: {} }, { type: "go.pass", player: "p2", payload: {} }]);
  assert.equal(k.status, "ended");
  const area = k.view("p1").modules.go.data.area;
  assert.equal(area.p2 % 1, 0.5, "komi de 6,5 pour le second joueur");
});

// ── Nim (rule.heaps) ──
test("nim : l'IA sans hasard gagne toujours d'une position gagnante ; misère = le dernier perd", () => {
  for (let seed = 1; seed <= 3; seed++) {
    const g = registry.create("nim", { players: 2, seed, difficulty: "difficile" }); // 2 4 6 7 : le premier joueur gagne
    for (let i = 0; i < 40 && g.status === "playing"; i++) {
      const p = g.current;
      const options = g.legalActions(p);
      g.dispatch(p === "p1" ? chooseAction(g, "p1") : options[(i * 7) % options.length]);
    }
    assert.deepEqual(g.result.winners, ["p1"], `graine ${seed}`);
    assert.equal(g.state.c.heaps.last.player, "p2", "en misère, celui qui prend le dernier perd");
  }
});

// ── Awalé (rule.sowing) ──
test("awalé : semis, prise de 2 ou 3 en remontant, obligation de nourrir", () => {
  const g = registry.create("awale", { players: 2 });
  play(g, [{ type: "sowing.sow", player: "p1", payload: { pit: 5 } }]);
  assert.deepEqual(g.view("p1").modules.sowing.data.board, [4, 4, 4, 4, 4, 0, 5, 5, 5, 5, 4, 4]);
  // Position de prise : on force l'état.
  g.state.c.sowing.board = [0, 0, 0, 0, 0, 2, 1, 2, 4, 4, 4, 4];
  g.state.meta.turn = "p1";
  g.state.c.turns.index = 0;
  play(g, [{ type: "sowing.sow", player: "p1", payload: { pit: 5 } }]);
  assert.equal(g.view("p1").modules.sowing.data.stores.p1, 5, "2 + 3 capturées");
  // Affamer est interdit.
  const s = registry.create("awale", { players: 2 });
  s.state.c.sowing.board = [0, 0, 0, 0, 1, 3, 0, 0, 0, 0, 0, 0];
  assert.deepEqual(s.legalActions("p1").map((a) => a.payload.pit), [5]);
});

// ── Bataille navale (rule.fleet) ──
test("bataille navale : flotte cachée à l'adversaire, placement puis tirs, l'IA ne triche pas", () => {
  const ships = fleet(rng(4), { size: 8, ships: [4, 3, 3, 2, 2] });
  const cells = ships.flatMap((s) => s.cells);
  assert.equal(new Set(cells).size, 14);
  const g = registry.create("bataille-navale", { players: 2 });
  const view = g.view("p2").modules.fleet.data;
  assert.equal(view.secret, true);
  assert.equal(view.target.ships, null, "flotte adverse invisible");
  assert.ok(!JSON.stringify(view).includes(JSON.stringify(g.state.c.fleet.fleets.p1[0].cells)));
  play(g, [{ type: "fleet.shuffle", player: "p1", payload: {} }, { type: "fleet.ready", player: "p1", payload: {} }, { type: "fleet.ready", player: "p2", payload: {} }]);
  const target = g.state.c.fleet.fleets.p2[0].cells[0];
  play(g, [{ type: "fleet.fire", player: "p1", payload: { index: target } }]);
  assert.equal(g.view("p1").modules.fleet.data.target.shots[target], "hit");
  assert.equal(g.dispatch({ type: "fleet.fire", player: "p1", payload: { index: target } }).error.key, "error.NOT_YOUR_TURN");
});

// ── Pipopipette (rule.dots) ──
test("pipopipette : fermer un carré rapporte un point et fait rejouer", () => {
  const g = registry.create("pipopipette", { players: 2, difficulty: "facile" });
  const trace = (player, edge) => ({ type: "dots.trace", player, payload: { edge } });
  // Carré 0 (3 × 3) : haut 0, bas 3, gauche 12, droite 13.
  play(g, [trace("p1", 0), trace("p2", 3), trace("p1", 12), trace("p2", 13)]);
  assert.equal(g.view("p1").modules.score.data.scores.p2, 1);
  assert.equal(g.current, "p2");
});

// ── Fusion de tuiles (rule.tilt) ──
test("fusion de tuiles : glissement et fusion purs, une seule fusion par tuile", () => {
  const { cells, gained, moved } = slide([2, 2, 2, 2, 0, 4, 0, 4, 8, 0, 0, 0, 0, 0, 0, 0], 4, "left");
  assert.deepEqual(cells.slice(0, 8), [4, 4, 0, 0, 8, 0, 0, 0]);
  assert.equal(gained, 16);
  assert.ok(moved);
  assert.equal(slide([2, 4, 8, 16, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 4, "left").moved, false);
});

// ── Gemmes (rule.match) et blocs (rule.blocks) ──
test("gemmes : grille de départ sans alignement mais avec un coup ; échange inutile refusé", () => {
  const cells = gemGrid(rng(8), { rows: 8, cols: 8, kinds: 6 });
  assert.equal(findMatches(cells, 8, 8).size, 0);
  assert.ok(findSwaps(cells, 8, 8).length > 0);
  const g = registry.create("gemmes", { players: 1, seed: 8 });
  const legal = g.legalActions("p1");
  assert.ok(legal.length > 0);
  const before = g.view("p1").modules.match.data.left;
  play(g, [legal[0]]);
  assert.equal(g.view("p1").modules.match.data.left, before - 1);
  assert.ok(g.view("p1").modules.score.data.scores.p1 >= 30);
});

test("blocs : une rangée pleine s'efface et rapporte un bonus", () => {
  const g = registry.create("blocs", { players: 1, seed: 1 });
  g.state.c.blocks.cells = Array(64).fill(null).map((_, i) => (i < 7 ? "dot" : null));
  g.state.c.blocks.tray = ["dot", "dot", "dot"];
  play(g, [{ type: "blocks.place", player: "p1", payload: { slot: 0, row: 0, col: 7 } }]);
  const data = g.view("p1").modules.blocks.data;
  assert.equal(data.cells.filter(Boolean).length, 0);
  assert.equal(data.lines, 1);
  assert.equal(data.points, 11);
});

// ── Solitaire de tuiles (rule.tile-pairs) ──
test("solitaire de tuiles : la disposition générée se vide toujours (recherche exhaustive)", () => {
  for (let seed = 1; seed <= 5; seed++) {
    const stacks = tileStacks(rng(seed), { rows: 3, cols: 4, symbols: 4 });
    assert.ok(solvable(stacks, 4), `graine ${seed}`);
  }
});
function solvable(stacks, cols, seen = new Set()) {
  if (stacks.every((s) => !s.length)) return true;
  const key = stacks.map((s) => s.join(".")).join("|");
  if (seen.has(key)) return false;
  seen.add(key);
  const free = stacks.map((s, i) => i).filter((i) => tileFree(stacks, i, cols));
  for (let x = 0; x < free.length; x++) for (let y = x + 1; y < free.length; y++) {
    const a = free[x], b = free[y];
    if (stacks[a].at(-1) !== stacks[b].at(-1)) continue;
    const next = stacks.map((s) => s.slice());
    next[a].pop(); next[b].pop();
    if (solvable(next, cols, seen)) return true;
  }
  return false;
}

// ── Renderer DOM : un DOM minimal suffit à vérifier le dessin et les sélections en deux temps ──
function fakeDocument() {
  class Node {
    constructor(tag) { this.tagName = tag; this.children = []; this.dataset = {}; this.style = { setProperty() {} }; this.attrs = {}; this.listeners = {}; this.hidden = false; this.disabled = false; this.className = ""; }
    append(...nodes) { for (const n of nodes) if (n !== null && n !== undefined && n !== false) this.children.push(n); }
    replaceChildren(...nodes) { this.children = []; this.append(...nodes); }
    setAttribute(k, v) { this.attrs[k] = v; }
    removeAttribute(k) { delete this.attrs[k]; }
    addEventListener(type, fn) { this.listeners[type] = fn; }
    get classList() {
      const self = this;
      return { toggle(name, on) { const set = new Set(self.className.split(" ").filter(Boolean)); if (on) set.add(name); else set.delete(name); self.className = [...set].join(" "); }, contains: (name) => self.className.split(" ").includes(name) };
    }
    *walk() { yield this; for (const c of this.children) if (c instanceof Node) yield* c.walk(); }
  }
  return { createElement: (tag) => new Node(tag), Node };
}

test("renderer DOM : les 13 jeux se dessinent, et la sélection en deux temps déclenche le bon coup", async () => {
  const doc = fakeDocument();
  globalThis.document = doc;
  try {
    const { renderBoard } = await import("../renderer/dom.js");
    for (const id of WAVE3) {
      const config = registry.get(id);
      const game = registry.create(id, { players: config.players.min === 1 ? 1 : 2, seed: 4, difficulty: "facile" });
      if (id === "bataille-navale") play(game, [{ type: "fleet.ready", player: "p1", payload: {} }, { type: "fleet.ready", player: "p2", payload: {} }]);
      for (const lang of ["fr", "it"]) {
        const acted = [];
        const viewer = game.current ?? "p1";
        const { status, nodes } = renderBoard(game, { tr: translatorFor(lang), viewer, humans: new Set(game.players), onAct: (a) => acted.push(a) });
        assert.ok(status && nodes.length, `${id} dessiné`);
        const all = nodes.flatMap((n) => [...n.walk()]);
        const enabled = all.filter((n) => n.tagName === "button" && !n.disabled && n.onclick);
        assert.ok(enabled.length > 0, `${id} : au moins un bouton actif`);
        // Gemmes : les cases jouables ne sont pas signalées ; on touche les deux pierres d'un échange légal.
        if (id === "gemmes") {
          const swap = game.legalActions(viewer).find((a) => a.type === "match.swap");
          const cells = all.filter((n) => n.tagName === "button" && n.className.includes("gem"));
          cells[swap.payload.a].onclick();
          cells[swap.payload.b].onclick();
        }
        // Clique jusqu'à obtenir une action (au plus deux clics : source puis arrivée).
        let guard = 0;
        while (!acted.length && guard++ < 3) {
          const live = all.filter((n) => n.tagName === "button" && !n.disabled && n.onclick);
          const pick = live.find((n) => n.className.includes("target")) ?? live[0];
          pick.onclick();
        }
        assert.equal(acted.length, 1, `${id} : un coup choisi`);
        assert.ok(game.legalActions(viewer).some((a) => JSON.stringify(a) === JSON.stringify(acted[0])), `${id} : coup légal`);
      }
    }
  } finally {
    delete globalThis.document;
  }
});

// ── Dames : prise majoritaire et pièces prises retirées en fin de rafle ──
test("dames : la rafle qui prend le plus de pièces est obligatoire", () => {
  const config = structuredClone(registry.get("dames"));
  const o = config.components.find((c) => c.id === "board").options;
  o.layout = Array.from({ length: 10 }, () => "..........");
  const put = (r, c, ch) => { o.layout[r] = o.layout[r].slice(0, c) + ch + o.layout[r].slice(c + 1); };
  // Pion blanc en (7,4) : à gauche une prise simple, à droite une rafle de deux pièces.
  put(7, 4, "w"); put(6, 3, "b"); put(6, 5, "b"); put(4, 7, "b"); put(0, 1, "b");
  const g = createFromConfig(config);
  assert.deepEqual(g.legalActions("p1").map((a) => a.payload), [{ from: 74, to: 56 }], "seule la rafle de deux pièces reste");
  play(g, [by("p1", { type: "board.move", payload: { from: 74, to: 56 } })]);
  assert.ok(g.view("p1").modules.board.data.cells[65], "la pièce prise reste pendant la rafle");
  play(g, [by("p1", { type: "board.move", payload: { from: 56, to: 38 } })]);
  const cells = g.view("p1").modules.board.data.cells;
  assert.equal(cells[65], null);
  assert.equal(cells[47], null);
  assert.equal(g.current, "p2");
});

// ── Échecs : triple répétition et matériel insuffisant ──
test("échecs : la triple répétition donne une nulle", () => {
  const g = registry.create("echecs", { players: 2 });
  const cycle = [by("p1", move(sq("g1"), sq("f3"))), by("p2", move(sq("g8"), sq("f6"))), by("p1", move(sq("f3"), sq("g1"))), by("p2", move(sq("f6"), sq("g8")))];
  play(g, [...cycle, ...cycle.slice(0, 3)]);
  assert.equal(g.status, "playing", "deux fois seulement");
  play(g, [cycle[3]]);
  assert.equal(g.status, "ended");
  assert.equal(g.result.draw, true);
});

test("échecs : roi et fou contre roi, roi et cavalier contre roi = nulle", () => {
  const config = structuredClone(registry.get("echecs"));
  const board = config.components.find((c) => c.id === "board").options;
  board.layout = ["k.......", "........", "........", "........", "........", "........", "........", "....KB.."];
  assert.equal(createFromConfig(config).result?.draw, true, "roi et fou");
  board.layout = ["k.......", "........", "........", "........", "........", "........", "........", "....KN.."];
  assert.equal(createFromConfig(config).result?.draw, true, "roi et cavalier");
  board.layout = ["k.......", "........", "........", "........", "........", "........", "........", "....KR.."];
  assert.equal(createFromConfig(config).status, "playing", "roi et tour : la partie continue");
});

test("échecs : un double pas sans prise en passant possible n'empêche pas la répétition", () => {
  const g = registry.create("echecs", { players: 2 });
  play(g, [by("p1", move(sq("e2"), sq("e4")))]);
  const cycle = [by("p2", move(sq("g8"), sq("f6"))), by("p1", move(sq("g1"), sq("f3"))), by("p2", move(sq("f6"), sq("g8"))), by("p1", move(sq("f3"), sq("g1")))];
  play(g, [...cycle, ...cycle]);
  assert.equal(g.status, "ended");
  assert.equal(g.result.draw, true);
});
