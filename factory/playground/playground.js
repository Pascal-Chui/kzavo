// Renderer DOM générique : il ne connaît que les types de modules et les actions légales.
// Il prouve que la représentation est indépendante du moteur (comme renderer/text.js).
import { GameRegistry } from "../factory/registry.js";
import { chooseAction } from "../components/ai.js";
import { t, cardLabel, describeAction } from "../renderer/text.js";

const $ = (id) => document.getElementById(id);
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  for (const child of children.flat()) if (child !== null && child !== undefined && child !== false) node.append(child);
  return node;
}
const MARKS = ["X", "O", "△", "□", "◇", "☆"];
const SUITS = { S: "♠", H: "♥", D: "♦", C: "♣" };

const registry = new GameRegistry();
let game = null, humans = new Set(), aiTimer = null, clock = null;

async function boot() {
  const manifest = await (await fetch("../games/manifest.json")).json();
  for (const id of manifest.content) registry.registerContent(id, await (await fetch(`../content/${id}.json`)).json());
  for (const id of manifest.games) registry.register(await (await fetch(`../games/${id}.json`)).json());
  for (const g of registry.list()) $("game").append(el("option", { value: g.id, textContent: g.name }));
  $("game").onchange = syncForm;
  $("start").onclick = start;
  syncForm();
  start();
}

function syncForm() {
  const info = registry.list().find((g) => g.id === $("game").value);
  $("players").min = info.players.min;
  $("players").max = info.players.max;
  $("players").value = Math.max(info.players.min, Math.min(2, info.players.max));
  $("difficulty").replaceChildren(el("option", { value: "", textContent: "par défaut" }), ...info.difficulties.map((d) => el("option", { value: d, textContent: d })));
}

function start() {
  clearInterval(clock);
  clearTimeout(aiTimer);
  aiTimer = null;
  game = registry.create($("game").value, { players: Number($("players").value), difficulty: $("difficulty").value || undefined, seed: Date.now() % 1e6, now: Date.now() });
  humans = new Set($("mode").value === "local" ? game.players : ["p1"]);
  game.subscribe(() => render());
  if (game.def.modules.some((m) => m.type === "timer")) clock = setInterval(() => { game.tick(Date.now()); render(); }, 250);
  render();
}

// L'humain qui regarde l'écran : le joueur courant en mode local, sinon p1.
const viewer = () => (humans.size > 1 && game.current ? game.current : "p1");
const name = (view, id) => view.players.find((p) => p.id === id)?.name ?? id;

function act(action) {
  const res = game.dispatch({ ...action, at: Date.now() });
  if (!res.ok) alert(res.error.message);
}

function scheduleAi() {
  if (aiTimer || game.status !== "playing") return;
  const pending = (game.current ? [game.current] : game.players).filter((p) => !humans.has(p) && game.legalActions(p).length);
  if (!pending.length) return;
  aiTimer = setTimeout(() => {
    aiTimer = null;
    if (game.status !== "playing") return;
    const player = pending[0];
    const action = chooseAction(game, player);
    if (action) act(action);
  }, game.current ? 450 : 900 + Math.random() * 1500);
}

function render() {
  const me = viewer();
  const view = game.view(me);
  const legal = humans.has(me) ? game.legalActions(me) : [];
  const used = new Set();
  const button = (label, action, extra = {}) => {
    if (action) used.add(action);
    return el("button", { textContent: label, disabled: !action, onclick: () => act(action), ...extra });
  };
  const find = (pred) => legal.find(pred);
  const sections = [];

  const status = view.status === "ended"
    ? (view.result.draw && !view.result.winners.length ? "Égalité !" : `${view.result.draw ? "Égalité entre" : "Victoire de"} ${view.result.winners.map((w) => name(view, w)).join(", ")} !`)
    : view.current ? `Au tour de ${name(view, view.current)}${humans.has(view.current) ? "" : " (IA)"}` : "Tout le monde joue en même temps";
  sections.push(el("p", { className: "status", textContent: status }));

  for (const [id, { type, data }] of Object.entries(view.modules)) {
    if (type === "grid") {
      const grid = el("div", { className: "grid" });
      grid.style.gridTemplateColumns = `repeat(${data.cols}, minmax(0, 1fr))`;
      data.cells.forEach((cell, i) => {
        const row = Math.floor(i / data.cols), col = i % data.cols;
        const action = find((a) => a.type.startsWith(`${id}.`) && a.payload.col === col && (a.payload.row === undefined || a.payload.row === row))
          || find((a) => a.type.endsWith(".flip") && a.payload.row === row && a.payload.col === col);
        const label = cell === null ? "" : cell.hidden ? "" : cell.card ? cardLabel(cell.card) : MARKS[view.players.findIndex((p) => p.id === cell.owner)];
        grid.append(button(label, action, { className: cell?.hidden ? "hidden" : "", ariaLabel: `Case ${row + 1}, ${col + 1}` }));
      });
      sections.push(el("section", {}, grid));
    } else if (type === "cards" && data.inUse) {
      const hand = Array.isArray(data.hands[me]) ? data.hands[me] : [];
      const plays = (card) => legal.filter((a) => a.type === `${id}.play` && a.payload.card === card.id);
      sections.push(el("section", {},
        el("p", { textContent: `Défausse : ${data.discard.top ? cardLabel(data.discard.top) : "vide"} · Pioche : ${data.draw}` }),
        el("div", { className: "row" }, hand.map((card) => {
          const options = plays(card);
          if (options.length > 1) return el("span", { className: "row" }, options.map((a) => button(`${cardLabel(card)} → ${SUITS[a.payload.suit]}`, a)));
          return button(cardLabel(card), options[0]);
        })),
        el("p", { className: "note", textContent: Object.entries(data.hands).filter(([p]) => p !== me).map(([p, n]) => `${name(view, p)} : ${n} carte(s)`).join(" · ") }),
      ));
    } else if (type === "dice") {
      sections.push(el("section", {}, el("p", { textContent: `Dés : ${data.values.join(" ") || "—"}` })));
    } else if (type === "questions") {
      if (data.done) continue;
      sections.push(el("section", {},
        el("p", { textContent: `Question ${data.index + 1}/${data.total} : ${t(data.current.q)}` }),
        el("div", { className: "row" }, data.current.choices.map((c, i) => button(t(c), find((a) => a.type === `${id}.answer` && a.payload.choice === i)))),
        data.previous && el("p", { className: "note", textContent: `Réponse précédente : ${t(data.previous.choices[data.previous.answer])}` }),
      ));
    } else if (type === "score") {
      sections.push(el("p", { textContent: "Score : " + Object.entries(data.scores).map(([k, v]) => `${name(view, k)} ${v}`).join(" · ") }));
    } else if (type === "timer" && data.deadline !== null) {
      sections.push(el("p", { textContent: `Chrono : ${Math.ceil(data.remaining / 1000)} s` }));
    } else if (type === "rule.push-your-luck") {
      sections.push(el("p", { textContent: `Total du tour : ${data.turnTotal}${data.lastBust ? ` · dernier 1 : ${name(view, data.lastBust.player)}` : ""}` }));
    }
  }
  // Toute action légale non dessinée ci-dessus devient un bouton (piocher, passer, lancer…).
  const rest = legal.filter((a) => !used.has(a));
  if (rest.length) sections.push(el("div", { className: "row" }, rest.map((a) => button(describeAction(game, a), a))));
  $("board").replaceChildren(...sections);
  scheduleAi();
}

boot();
