// Renderer DOM générique : il ne connaît que les types de modules et les actions légales.
// Il prouve que la représentation est indépendante du moteur (comme renderer/text.js).
// Aucun texte n'est écrit ici : tout vient de factory/locales via le traducteur.
import { GameRegistry } from "../factory/registry.js";
import { chooseAction } from "../components/ai.js";
import { el, renderBoard } from "../renderer/dom.js";
globalThis.KZAVO_BOOTED = true; // tous les modules sont chargés (ui/errors.js le vérifie)

const $ = (id) => document.getElementById(id);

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
  game = registry.create($("game").value, { players: Number($("players").value), difficulty: $("difficulty").value || undefined, seed: Date.now() % 1e6, now: Date.now(), lang: tr.lang });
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
  const { status, nodes } = renderBoard(game, { tr, viewer: viewer(), humans, onAct: act });
  $("board").replaceChildren(el("p", { className: "status", textContent: status }), ...nodes);
  scheduleAi();
}

boot();
