// Disposition de l'écran, pour tous les jeux : panneau de réglages, ajustement du plateau,
// plein écran sans défilement, confirmation avant de perdre une partie.
// Voir docs/18-ecran-et-mot-de-passe.md.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registry } from "./helpers.js";
import { translatorFor } from "../renderer/text.js";
import { shrinkWidths, growFor } from "../ui/fit.js";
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
  return { createElement: (tag) => new Node(tag), createElementNS: (ns, tag) => new Node(tag), addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], Node };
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
  assert.deepEqual(summarize([seconds, themes, teams], { "s.seconds": 70, "s.themes": ["a", "b"] }, fr), ["Chrono\u00a0: 70", "Thèmes\u00a0: 2 thèmes", "2 équipes"]);
  assert.deepEqual(summarize([themes], { "s.themes": [] }, fr), ["Thèmes\u00a0: Tous les thèmes"]);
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
  assert.match(css, /#shell\.kz-immersive \{[^}]*100dvh[^}]*overflow: hidden/);
  // Ordinateur : colonne de gauche et scène fixe de la hauteur de l'écran.
  assert.match(css, /#shell \{ grid-template-columns: 264px minmax\(0, 1fr\);[^}]*height: calc\(100dvh - 112px\)/);
  assert.match(css, /align-content: safe center/);
  assert.match(css, /body\.kz-is-immersive \{ overflow: hidden; \}/);
  // Une seule colonne : le jeu prend toute la largeur, les fiches s'ouvrent par-dessus.
  assert.doesNotMatch(css, /grid-template-columns: 300px minmax\(0, 1fr\)/);
  const js = read("play/play.js");
  assert.match(js, /\$\("start"\)\.onclick = restart/);
  assert.match(js, /confirmLoss\("quit"\)/);
  assert.match(js, /beforeunload/);
  // Rien ne s'applique avant « Sauvegarder » ; une partie en cours n'est relancée qu'après confirmation.
  assert.match(js, /\$\("apply"\)\.onclick = saveSettings/);
  assert.match(js, /if \(await confirmLoss\("restart"\)\) start\(\);\n  else \$\("settings-pending"\)\.hidden = false;/);
});

test("page de jeu : Comment jouer, Réglages et Salle en icônes qui ouvrent une fiche par-dessus le jeu", () => {
  const html = read("play/index.html");
  const board = html.indexOf('id="board"');
  for (const [button, sheet, icon] of [["open-howto", "howto", "ico-rules"], ["open-settings", "settings", "ico-gear"], ["open-room", "room-entry", "ico-users"]]) {
    const at = html.indexOf(`id="${button}"`);
    assert.ok(at > 0 && at < board, `${button} au-dessus du plateau`);
    assert.match(html, new RegExp(`id="${button}"[^>]*data-i18n-aria-label="[^"]+"[^>]*>\\s*<span class="ico ${icon}" aria-hidden="true">`));
    assert.match(html, new RegExp(`<dialog id="${sheet}"[^>]*class="kz-sheet[^"]*"[\\s\\S]*?class="close-dialog kz-sheet-close" data-sheet-close`));
  }
  // La fiche des réglages se termine par « Sauvegarder » (plus de « Lancer la partie »).
  assert.match(html, /<dialog id="settings"[\s\S]*id="apply" data-i18n="play.save"[\s\S]*?<\/dialog>/);
  const js = read("play/play.js");
  // Fermer sans sauvegarder rend les réglages d'avant.
  assert.match(js, /if \(sheet\.id === "settings" && settingsBefore\) restoreSettings\(settingsBefore\)/);
  for (const icon of ["rules", "gear", "users"]) assert.match(read("../styles.css"), new RegExp(`--i-${icon}:url`));
  // Charte du site (AGENTS.md, 2 bis) : boutons du site, icône plein écran sans cadre, aucune couleur inventée.
  assert.match(html, /class="button dark kz-tool kz-restart" id="start"/);
  assert.match(html, /class="button primary kz-tool kz-quit" id="quit"/);
  assert.match(html, /<button type="button" class="kz-fullscreen" id="fullscreen"/);
  assert.match(html, /class="button dark" data-sheet-close data-i18n="play.cancel"/);
  const css = read("play/play.css");
  assert.doesNotMatch(css, /\.kz-tool\.kz-restart \{[^}]*background/);
  assert.doesNotMatch(css, /\.kz-sheet-head \{[^}]*background/);
  assert.doesNotMatch(css, /\.kz-sheet-btn:hover/);
});

test("pages de jeu sur téléphone : jeu visible dès l'arrivée, Comment jouer affiché, en-tête compact", () => {
  const js = read("play/play.js");
  const css = read("play/play.css");
  // Plus de règle qui cache « Comment jouer » ou sa description.
  assert.doesNotMatch(css, /\.kz-howto \{ display: none; \}/);
  assert.doesNotMatch(css, /\.kz-desc \{ display: none; \}/);
  // Sur téléphone, les fiches montent du bas et prennent toute la largeur.
  assert.match(css, /@media \(max-width: 600px\) \{[\s\S]*\.kz-sheet \{ width: 100%;/);
  // En-tête : sélecteur de langue compact du site (code de langue), retour sur une ligne.
  const html = read("play/index.html");
  assert.match(html, /class="language-control"[\s\S]*id="language-code"[\s\S]*<select id="lang" class="language-select" data-i18n-aria-label="ui.language">/);
  assert.match(js, /\$\("language-code"\)\.textContent = tr\.lang\.toUpperCase\(\)/);
  assert.match(css, /\.kz-back \{ white-space: nowrap;/);
});

test("contre l'ordinateur : « Joueur » et « Ordinateur », mêmes mots que la fiche, dans les 5 langues", async () => {
  const { playerLabel } = await import("../renderer/names.js");
  const view = { players: [{ id: "p1", nameKey: "player.you" }, { id: "p2", nameKey: "player.computerN", nameParams: { n: 2 } }, { id: "p3" }] };
  assert.equal(playerLabel(view, "p1", fr), "Joueur");
  assert.equal(playerLabel(view, "p2", fr), "Ordinateur 2");
  assert.equal(playerLabel(view, "p3", fr), "Joueur 3");
  assert.equal(playerLabel(view, "zz", fr), null);
  for (const lang of ["fr", "en", "es", "pt", "it"]) {
    const tr = translatorFor(lang);
    for (const key of ["player.you", "player.computer", "player.computerN", "ui.opponents", "status.computerTurn", "result.youWin", "result.computerWins"]) {
      assert.ok(tr.has(key), `${lang} : ${key}`);
    }
    // « Contre l'ordinateur » partout, comme la fiche du jeu (site.playable), plus « IA ».
    assert.doesNotMatch(tr.t("ui.modeAi"), /\bIA\b|\bAI\b/, `${lang} : ui.modeAi`);
  }
  // Le nom du rendu texte et DOM passe par le même helper (clé + paramètres).
  const game = registry.create("echecs", { players: [{ id: "p1", nameKey: "player.you" }, { id: "p2", nameKey: "player.computer" }], seed: 1, now: 0, lang: "fr" });
  const { nameOf } = await import("../renderer/text.js");
  assert.equal(nameOf(game.view("p1"), "p2", fr), "Ordinateur");
});

test("Pendu : un dessin qui se complète à chaque erreur, entier à la dernière", async () => {
  const { gallowsShown, GALLOWS_PARTS } = await import("../renderer/dom.js");
  for (const max of [5, 7, 9]) {
    assert.equal(gallowsShown(0, max), 0);
    assert.equal(gallowsShown(max, max), GALLOWS_PARTS.length);
    for (let e = 1; e <= max; e++) assert.ok(gallowsShown(e, max) > gallowsShown(e - 1, max), `${max} : chaque erreur ajoute une partie`);
  }
  globalThis.document = fakeDocument();
  try {
    const { renderBoard } = await import("../renderer/dom.js");
    const game = registry.create("pendu", { players: 1, seed: 3, now: 0, lang: "fr" });
    const { nodes } = renderBoard(game, { tr: fr, viewer: "p1", humans: new Set(["p1"]), onAct: () => {} });
    const root = document.createElement("div");
    root.append(...nodes);
    const svg = [...root.walk()].find((n) => n.tagName === "svg");
    assert.ok(svg, "dessin du pendu");
    assert.equal(svg.attrs["aria-hidden"], "true");
    assert.equal(svg.children.length, GALLOWS_PARTS.length);
  } finally {
    delete globalThis.document;
  }
});

test("Pendu contre l'ordinateur : le clavier reste affiché, touches désactivées, pendant le tour de l'ordinateur", async () => {
  globalThis.document = fakeDocument();
  try {
    const { renderBoard } = await import("../renderer/dom.js");
    const game = registry.create("pendu", { players: 2, seed: 5, now: 0, lang: "fr" });
    for (let i = 0; i < 30 && game.current === "p1"; i++) {
      const key = game.legalActions("p1").find((a) => a.type.endsWith(".key"));
      game.dispatch({ ...key, player: "p1", at: i });
    }
    assert.equal(game.current, "p2", "le tour passe à l'ordinateur");
    const { nodes } = renderBoard(game, { tr: fr, viewer: "p1", humans: new Set(["p1"]), onAct: () => {} });
    const root = document.createElement("div");
    root.append(...nodes);
    const entry = [...root.walk()].find((n) => String(n.className).split(" ").includes("kz-entry"));
    assert.ok(entry, "clavier affiché pendant le tour de l'ordinateur");
    const keys = [...entry.walk()].filter((n) => String(n.className).split(" ").includes("kz-key"));
    assert.ok(keys.length > 20 && keys.every((k) => k.disabled), "touches désactivées");
  } finally {
    delete globalThis.document;
  }
});

test("bouton profil : le lien suit la langue de la page, même fixée après le chargement du script", () => {
  const js = read("ui/profile-link.js");
  assert.match(js, /new MutationObserver\(syncHref\)\.observe\(document\.documentElement, \{ attributes: true, attributeFilter: \["lang"\] \}\)/);
  for (const page of ["play/index.html", "studio/index.html"]) assert.match(read(page), /profile-link\.js\?v=[0-9a-f]{8}"/, "version = empreinte du contenu (npm run versions)");
});

test("disposition : les jeux sans grille grandissent pour remplir la scène, sans excès", () => {
  assert.equal(growFor(300, 600), 2);
  assert.equal(growFor(300, 600, { max: 1.75 }), 1.75);
  assert.equal(growFor(500, 600), 1.2);
  assert.equal(growFor(700, 600), 1); // trop haut : growBoard réduit ensuite, growFor n'agrandit pas
  assert.equal(growFor(0, 600), 1);
  const css = read("play/play.css");
  assert.match(css, /#game-area \.kz-board > \.kz-actions \{ justify-content: center; \}/);
  assert.match(css, /\.kz-fleet\.duel \{ display: grid; grid-template-columns: 1fr 1fr;/);
  assert.match(read("play/play.js"), /growBoard\(board, height/);
});

test("disposition : un chiffre n'est jamais affiché comme un nom de couleur", async () => {
  const { keyLabel } = await import("../renderer/text.js");
  const tr = translatorFor("fr");
  assert.equal(keyLabel({ keys: [{ key: "1" }] }, "1", tr), "1");
  assert.equal(keyLabel({ keys: [{ key: "red" }] }, "red", tr), "Rouge");
});

test("dés : six faces dessinées et un dé vide, affichés en images", () => {
  for (const f of ["1", "2", "3", "4", "5", "6", "blank"]) {
    const svg = read(`play/dice/die-${f}.svg`);
    assert.match(svg, /^<svg /);
    if (f !== "blank") assert.equal((svg.match(/<circle /g) || []).length, Number(f));
  }
  assert.match(read("renderer/dom.js"), /play\/dice\/die-\$\{value \|\| "blank"\}\.svg/);
  assert.match(read("play/play.css"), /\.kz-die \{[^}]*color-scheme: only light/);
});

test("parcours : icônes dessinées, pions ronds à la couleur du joueur, réserves en mots", async () => {
  for (const k of ["boost", "back", "gain", "lose", "start", "finish"]) assert.match(read(`play/track/${k}.svg`), /^<svg /);
  const dom = read("renderer/dom.js");
  assert.match(dom, /play\/track\/\$\{kind\}\.svg/);
  assert.doesNotMatch(dom, /"⚑"|"▶"|TRACK_SYMBOLS/);
  assert.match(read("play/play.css"), /\.kz-pawn \{[^}]*background: var\(--pc\)/);
  const { inventoryLine } = await import("../renderer/text.js");
  const view = { players: [{ id: "p1" }, { id: "p2" }] };
  const line = inventoryLine({ items: ["star"], bags: { p1: { star: 2 }, p2: { star: 0 } } }, view, translatorFor("fr"));
  assert.match(line, /^Étoiles en réserve\u00a0: /);
  assert.doesNotMatch(line, /★/);
});
