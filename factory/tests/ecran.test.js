// Disposition de l'écran, pour tous les jeux : panneau de réglages, ajustement du plateau,
// plein écran sans défilement, confirmation avant de perdre une partie.
// Voir docs/18-ecran-et-mot-de-passe.md.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registry } from "./helpers.js";
import { translatorFor } from "../renderer/text.js";
import { shrinkWidths } from "../ui/fit.js";
import { inProgress } from "../ui/confirm.js";
import { numberValue, teamsValue, summarize, renderField } from "../ui/settings-panel.js";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const manifest = JSON.parse(read("games/manifest.json"));
const fr = translatorFor("fr");

function fakeDocument() {
  class Node {
    constructor(tag) { this.tagName = tag; this.children = []; this.dataset = {}; this.props = {}; const self = this; this.style = { setProperty(k, v) { self.props[k] = String(v); }, getPropertyValue: (k) => self.props[k] ?? "" }; this.attrs = {}; this.listeners = {}; this.hidden = false; this.disabled = false; this.className = ""; this.parent = null; }
    append(...nodes) { for (const n of nodes) if (n !== null && n !== undefined && n !== false) { this.children.push(n); if (n instanceof Node) n.parent = this; } }
    replaceChildren(...nodes) { this.children = []; this.append(...nodes); }
    replaceWith(node) { const at = this.parent.children.indexOf(this); this.parent.children[at] = node; node.parent = this.parent; }
    get firstChild() { return this.children[0] ?? null; }
    get childNodes() { return this.children; }
    querySelector() { return null; }
    querySelectorAll() { return []; }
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
  return { createElement: (tag) => new Node(tag), addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], Node };
}
const el = (tag, props = {}, ...children) => {
  const { dataset, ...rest } = props;
  const node = Object.assign(document.createElement(tag), rest);
  if (dataset) Object.assign(node.dataset, dataset);
  node.append(...children.flat());
  return node;
};

test("plateau ajusté : les grilles rétrécissent juste assez pour tenir en hauteur", () => {
  // Pas de débordement : rien ne change.
  assert.deepEqual(shrinkWidths([{ width: 600, height: 600, cols: 8 }], 0), [600]);
  // 200 px de trop sur une grille de 600 : elle passe aux deux tiers.
  assert.deepEqual(shrinkWidths([{ width: 600, height: 600, cols: 8 }], 200), [400]);
  // Deux grilles : la réduction est partagée, avec un plancher de 18 px par colonne.
  assert.deepEqual(shrinkWidths([{ width: 500, height: 500, cols: 10 }, { width: 300, height: 300, cols: 10 }], 400), [250, 180]);
  assert.deepEqual(shrinkWidths([{ width: 400, height: 400, cols: 10 }], 5000), [180]);
});

test("partie en cours : seulement après un vrai coup, et plus une fois finie", () => {
  const game = registry.create("morpion", { players: 2, seed: 1 });
  assert.equal(inProgress(game), false);
  game.tick(1000);
  assert.equal(inProgress(game), false, "les tops d'horloge ne comptent pas");
  const [action] = game.legalActions(game.current);
  assert.ok(game.dispatch(action).ok);
  assert.equal(inProgress(game), true);
  const done = registry.create("morpion", { players: 2, seed: 1 });
  for (const [row, col] of [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]]) done.dispatch(done.legalActions(done.current).find((x) => x.payload.row === row && x.payload.col === col));
  assert.equal(done.status, "ended");
  assert.equal(inProgress(done), false, "une partie finie se recommence sans confirmation");
  assert.equal(inProgress(null), false);
});

test("panneau de réglages : bornes, équipes par défaut et résumé", () => {
  const seconds = { key: "s.seconds", kind: "number", label: "Chrono", base: 50, min: 10, max: 300 };
  assert.equal(numberValue(seconds, {}), 50);
  assert.equal(numberValue(seconds, { "s.seconds": 900 }), 300);
  assert.equal(numberValue(seconds, { "s.seconds": "abc" }), 50);
  const teams = { key: "s.teams", kind: "teams", base: { count: 2, min: 2, max: 4, perTeam: 2, maxPerTeam: 8 } };
  const v = teamsValue(teams, {});
  assert.deepEqual(v, { count: 2, perTeam: 2, names: ["", ""], players: [["", ""], ["", ""]] });
  const named = teamsValue(teams, { "s.teams": { count: 9, perTeam: 3, names: ["  Les Lions  "], players: [["Ana"]] } });
  assert.equal(named.count, 4);
  assert.equal(named.names[0], "Les Lions");
  assert.deepEqual(named.players[0], ["Ana", "", ""]);
  const themes = { key: "s.themes", kind: "themes", label: "Thèmes", themes: [{ value: "a", label: "A" }, { value: "b", label: "B" }, { value: "c", label: "C" }] };
  assert.deepEqual(summarize([seconds, themes, teams], { "s.seconds": 70, "s.themes": ["a", "b"] }, fr), ["Chrono : 70", "Thèmes : 2 thèmes", "2 équipes"]);
  assert.deepEqual(summarize([themes], { "s.themes": [] }, fr), ["Thèmes : Tous les thèmes"]);
});

test("panneau de réglages : « tout cocher » et « tout décocher » des thèmes", () => {
  globalThis.document = fakeDocument();
  try {
    const values = {};
    let changes = 0;
    const field = { key: "t", kind: "themes", label: "Thèmes", themes: [{ value: "a", label: "A" }, { value: "b", label: "B" }] };
    const node = renderField(field, values, { el, tr: fr, onChange: () => changes++ });
    const buttons = [...node.walk()].filter((n) => n.tagName === "button");
    assert.deepEqual(buttons.map((b) => b.textContent), ["Tout cocher", "Tout décocher"]);
    buttons[0].onclick();
    assert.deepEqual(values.t, ["a", "b"]);
    assert.ok([...node.walk()].filter((n) => n.type === "checkbox").every((b) => b.checked));
    buttons[1].onclick();
    assert.deepEqual(values.t, []);
    assert.equal(changes, 2);
  } finally {
    delete globalThis.document;
  }
});

test("tous les jeux se lancent et se dessinent ; chaque grille annonce ses colonnes (ajustement)", async () => {
  globalThis.document = fakeDocument();
  try {
    const { renderBoard } = await import("../renderer/dom.js");
    for (const id of manifest.games) {
      const config = registry.get(id);
      const players = Math.max(config.players.min, Math.min(2, config.players.max));
      const game = registry.create(id, { players, seed: 7, now: 0, lang: "fr" });
      const { status, nodes } = renderBoard(game, { tr: fr, viewer: game.current ?? "p1", humans: new Set(game.players), onAct: () => {} });
      assert.ok(status && nodes.length, `${id} dessiné`);
      const root = document.createElement("div");
      root.append(...nodes);
      for (const n of root.walk()) {
        if (String(n.className).split(" ").includes("kz-grid")) assert.ok(Number(n.props["--cols"]) > 0, `${id} : grille sans --cols`);
      }
    }
  } finally {
    delete globalThis.document;
  }
});

test("page de jeu : sortie à l'écart du plateau, confirmation, plein écran sans défilement", () => {
  const html = read("play/index.html");
  const bar = html.indexOf('class="kz-statusbar"'), board = html.indexOf('id="board"');
  for (const id of ["start", "fullscreen", "quit"]) {
    const at = html.indexOf(`id="${id}"`);
    assert.ok(at > bar && at < board, `${id} dans la barre du haut, avant le plateau`);
  }
  assert.match(html, /<dialog id="confirm"[\s\S]*data-confirm-ok[\s\S]*<\/dialog>/);
  assert.match(html, /id="apply"/);
  assert.match(html, /id="settings-summary"/);
  const css = read("play/play.css");
  assert.match(css, /#game-area\.kz-immersive \{[^}]*100dvh[^}]*overflow: hidden/);
  assert.match(css, /body\.kz-is-immersive \{ overflow: hidden; \}/);
  assert.match(css, /grid-template-columns: 300px minmax\(0, 1fr\)/);
  const js = read("play/play.js");
  assert.match(js, /\$\("start"\)\.onclick = restart/);
  assert.match(js, /confirmLoss\("quit"\)/);
  assert.match(js, /beforeunload/);
  // Un changement de réglage ne relance plus une partie en cours.
  assert.match(js, /if \(inProgress\(game\)\) \{ \$\("settings-pending"\)\.hidden = false; return; \}/);
});
