// Renderer DOM générique : il ne connaît que les types de modules et les actions légales.
// Il prouve que la représentation est indépendante du moteur (comme renderer/text.js).
// Aucun texte n'est écrit ici : tout vient de factory/locales via le traducteur.
import { GameRegistry } from "../factory/registry.js";
import { chooseAction } from "../components/ai.js";
import { cardLabel, describeAction, nameOf, statusText, questionText, choiceText, suitText } from "../renderer/text.js";

const $ = (id) => document.getElementById(id);
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  for (const child of children.flat()) if (child !== null && child !== undefined && child !== false) node.append(child);
  return node;
}
const MARKS = ["X", "O", "△", "□", "◇", "☆"];

const registry = new GameRegistry();
const savedLang = () => { try { return localStorage.getItem("kzavo:locale"); } catch { return null; } };
let tr = registry.translator(new URLSearchParams(location.search).get("lang") || savedLang() || navigator.language?.slice(0, 2) || "fr");
let game = null, humans = new Set(), aiTimer = null, clock = null;

function applyStatic() {
  document.documentElement.lang = tr.lang;
  document.documentElement.dir = tr.dir;
  document.title = `KZAVO — ${tr.t("ui.title")}`;
  document.querySelectorAll("[data-i18n]").forEach((node) => { node.textContent = tr.t(node.dataset.i18n); });
  const current = $("game").value;
  $("game").replaceChildren(...registry.list({ lang: tr.lang }).map((g) => el("option", { value: g.id, textContent: g.name })));
  if (current) $("game").value = current;
}

async function boot() {
  const manifest = await (await fetch("../games/manifest.json")).json();
  for (const id of manifest.content) registry.registerContent(id, await (await fetch(`../content/${id}.json`)).json());
  for (const id of manifest.games) registry.register(await (await fetch(`../games/${id}.json`)).json());
  $("lang").replaceChildren(...Object.entries(registry.locales).map(([code, cat]) => el("option", { value: code, textContent: cat.language })));
  $("lang").value = tr.lang;
  $("lang").onchange = () => {
    tr = registry.translator($("lang").value);
    try { localStorage.setItem("kzavo:locale", tr.lang); } catch { /* stockage indisponible */ }
    const difficulty = $("difficulty").value;
    applyStatic();
    syncForm({ keepPlayers: true, difficulty });
    render();
  };
  applyStatic();
  $("game").onchange = () => syncForm();
  $("start").onclick = start;
  syncForm();
  start();
}

function syncForm({ keepPlayers = false, difficulty = "" } = {}) {
  const info = registry.list({ lang: tr.lang }).find((g) => g.id === $("game").value);
  $("players").min = info.players.min;
  $("players").max = info.players.max;
  if (!keepPlayers) $("players").value = Math.max(info.players.min, Math.min(2, info.players.max));
  $("difficulty").replaceChildren(
    el("option", { value: "", textContent: tr.t("ui.difficultyDefault") }),
    ...info.difficulties.map((d) => el("option", { value: d, textContent: tr.t(`difficulty.${d}`) })),
  );
  $("difficulty").value = difficulty;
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

function act(action) {
  const res = game.dispatch({ ...action, at: Date.now() });
  if (!res.ok) alert(tr.error(res.error));
}

function scheduleAi() {
  if (aiTimer || game.status !== "playing") return;
  const pending = (game.current ? [game.current] : game.players).filter((p) => !humans.has(p) && game.legalActions(p).length);
  if (!pending.length) return;
  aiTimer = setTimeout(() => {
    aiTimer = null;
    if (game.status !== "playing") return;
    const action = chooseAction(game, pending[0]);
    if (action) act(action);
  }, game.current ? 450 : 900 + Math.random() * 1500);
}

function render() {
  if (!game) return;
  const me = viewer();
  const view = game.view(me);
  const legal = humans.has(me) ? game.legalActions(me) : [];
  const used = new Set();
  const button = (label, action, extra = {}) => {
    if (action) used.add(action);
    return el("button", { textContent: label, disabled: !action, onclick: () => act(action), ...extra });
  };
  const find = (pred) => legal.find(pred);
  const name = (id) => nameOf(view, id, tr);
  let status = statusText(view, tr);
  if (view.status === "playing" && view.current && !humans.has(view.current)) status = tr.t("status.turn", { player: tr.t("player.ai", { player: name(view.current) }) });
  const sections = [el("p", { className: "status", textContent: status })];

  for (const [id, { type, data }] of Object.entries(view.modules)) {
    if (type === "grid") {
      const grid = el("div", { className: "grid" });
      grid.style.gridTemplateColumns = `repeat(${data.cols}, minmax(0, 1fr))`;
      data.cells.forEach((cell, i) => {
        const row = Math.floor(i / data.cols), col = i % data.cols;
        const action = find((a) => a.type.startsWith(`${id}.`) && a.payload.col === col && (a.payload.row === undefined || a.payload.row === row))
          || find((a) => a.type.endsWith(".flip") && a.payload.row === row && a.payload.col === col);
        const label = cell === null ? "" : cell.hidden ? "" : cell.card ? cardLabel(cell.card, tr) : MARKS[view.players.findIndex((p) => p.id === cell.owner)];
        const spoken = cell?.hidden ? tr.t("ui.hiddenCard") : label || tr.t("ui.emptyCell");
        grid.append(button(label, action, { className: cell?.hidden ? "hidden" : "", ariaLabel: `${tr.t("ui.cell", { row: row + 1, col: col + 1 })} : ${spoken}` }));
      });
      sections.push(el("section", {}, grid));
    } else if (type === "cards" && data.inUse) {
      const hand = Array.isArray(data.hands[me]) ? data.hands[me] : [];
      const plays = (card) => legal.filter((a) => a.type === `${id}.play` && a.payload.card === card.id);
      sections.push(el("section", {},
        el("p", { textContent: tr.t("cards.table", { card: data.discard.top ? cardLabel(data.discard.top, tr) : tr.t("cards.empty"), count: tr.number(data.draw) }) }),
        el("div", { className: "row" }, hand.map((card) => {
          const options = plays(card);
          if (options.length > 1) return el("span", { className: "row" }, options.map((a) => button(describeAction(game, a, tr), a)));
          return button(cardLabel(card, tr), options[0]);
        })),
        el("p", { className: "note", textContent: Object.entries(data.hands).filter(([p]) => p !== me).map(([p, n]) => tr.t("cards.hand", { player: name(p), cards: tr.t(n === 1 ? "cards.count.one" : "cards.count.many", { count: tr.number(n) }) })).join(" · ") }),
      ));
    } else if (type === "dice") {
      sections.push(el("section", {}, el("p", { textContent: tr.t("dice.values", { values: data.values.join(" ") || tr.t("dice.none") }) })));
    } else if (type === "questions") {
      if (data.done) continue;
      const { id: qid, choices } = data.current;
      sections.push(el("section", {},
        el("p", { textContent: tr.t("questions.header", { n: data.index + 1, total: data.total, question: questionText(tr, qid) }) }),
        el("div", { className: "row" }, choices.map((original, i) => button(choiceText(tr, qid, original), find((a) => a.type === `${id}.answer` && a.payload.choice === i)))),
        data.previous && el("p", { className: "note", textContent: tr.t("questions.previous", { answer: choiceText(tr, data.previous.id, data.previous.choices[data.previous.answer]) }) }),
      ));
    } else if (type === "score") {
      sections.push(el("p", { textContent: tr.t("score.line", { scores: Object.entries(data.scores).map(([k, v]) => tr.t("score.entry", { name: name(k), points: tr.number(v) })).join(" · ") }) }));
    } else if (type === "timer" && data.deadline !== null) {
      sections.push(el("p", { textContent: tr.t("timer.left", { seconds: tr.number(Math.ceil(data.remaining / 1000)) }) }));
    } else if (type === "rule.push-your-luck") {
      sections.push(el("p", { textContent: [tr.t("luck.total", { total: tr.number(data.turnTotal) }), data.lastBust && tr.t("luck.bust", { player: name(data.lastBust.player) })].filter(Boolean).join(" · ") }));
    } else if (type === "rule.shedding" && data.declaredSuit) {
      sections.push(el("p", { textContent: tr.t("shedding.declared", { suit: suitText(tr, data.declaredSuit) }) }));
    }
  }
  // Toute action légale non dessinée ci-dessus devient un bouton (piocher, passer, lancer…).
  const rest = legal.filter((a) => !used.has(a));
  if (rest.length) sections.push(el("div", { className: "row" }, rest.map((a) => button(describeAction(game, a, tr), a))));
  $("board").replaceChildren(...sections);
  scheduleAi();
}

boot();
