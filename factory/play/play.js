// Page de jeu du site KZAVO : joue un jeu de la Game Factory, choisi par ?game=<id>.
// Le site y renvoie depuis la fiche d'un jeu (voir factory/site/catalog.js).
// Aucun texte n'est écrit ici : tout vient de factory/locales via le traducteur.
import { GameRegistry } from "../factory/registry.js";
import { chooseAction } from "../components/ai.js";
import { el, renderBoard } from "../renderer/dom.js";
import { nameOf } from "../renderer/text.js";

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const gameId = params.get("game");
const registry = new GameRegistry();
const savedLang = () => { try { return localStorage.getItem("kzavo:locale"); } catch { return null; } };
const browserLang = () => (navigator.languages || [navigator.language]).map((code) => String(code || "").slice(0, 2).toLowerCase()).find((code) => registry.locales[code]);
let tr = registry.translator(params.get("lang") || savedLang() || browserLang() || "fr");
let info = null, game = null, humans = new Set(), aiTimer = null, clock = null, revealedFor = null, lastError = null;

function applyStatic() {
  document.documentElement.lang = tr.lang;
  document.documentElement.dir = tr.dir;
  document.querySelectorAll("[data-i18n]").forEach((node) => { node.textContent = tr.t(node.dataset.i18n); });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((node) => node.setAttribute("aria-label", tr.t(node.dataset.i18nAriaLabel)));
  const query = `?lang=${encodeURIComponent(tr.lang)}`;
  $("home-link").href = `../../${query}#accueil`;
  $("back-link").href = `../../${query}#jeux`;
  if (info) {
    const { name, description } = tr.game(info.id);
    $("game-title").textContent = name;
    $("game-desc").textContent = description;
    document.title = `${name} — KZAVO`;
    const difficulty = $("difficulty").value;
    $("difficulty").replaceChildren(...info.difficulties.map((d) => el("option", { value: d, textContent: tr.t(`difficulty.${d}`) })));
    $("difficulty").value = difficulty || registry.get(info.id).difficulty?.default || info.difficulties[0] || "";
    const players = $("players").value;
    $("players").replaceChildren(...Array.from({ length: info.players.max - info.players.min + 1 }, (_, i) => info.players.min + i).map((n) => el("option", { value: String(n), textContent: tr.number(n) })));
    $("players").value = players || String(Math.max(info.players.min, Math.min(2, info.players.max)));
  } else {
    document.title = "KZAVO";
  }
  if (lastError) showLoadError(lastError);
}

function showLoadError(key) {
  lastError = key;
  $("load-error").textContent = tr.t(key);
  $("load-error").hidden = false;
}

async function boot() {
  $("lang").replaceChildren(...Object.entries(registry.locales).map(([code, cat]) => el("option", { value: code, lang: code, textContent: cat.language })));
  $("lang").value = tr.lang;
  $("lang").onchange = () => {
    tr = registry.translator($("lang").value);
    try { localStorage.setItem("kzavo:locale", tr.lang); } catch { /* stockage indisponible */ }
    try { const url = new URL(location.href); url.searchParams.set("lang", tr.lang); history.replaceState(null, "", url); } catch { /* adresse inchangée */ }
    applyStatic();
    render();
  };
  applyStatic();
  try {
    const manifest = await (await fetch("../games/manifest.json")).json();
    if (!manifest.games.includes(gameId)) { showLoadError("play.unknown"); return; }
    for (const id of manifest.content) registry.registerContent(id, await (await fetch(`../content/${id}.json`)).json());
    registry.register(await (await fetch(`../games/${gameId}.json`)).json());
  } catch {
    showLoadError("play.loadError");
    return;
  }
  info = registry.list({ lang: tr.lang }).find((g) => g.id === gameId);
  // Un jeu sans mode solo se joue d'abord à plusieurs sur le même appareil.
  $("mode").value = info.modes.includes("solo") ? "ai" : "local";
  $("difficulty-field").hidden = info.difficulties.length === 0;
  $("settings").hidden = false;
  $("game-area").hidden = false;
  applyStatic();
  $("start").onclick = start;
  ["mode", "players", "difficulty"].forEach((id) => { $(id).onchange = start; });
  start();
}

function start() {
  clearInterval(clock);
  clearTimeout(aiTimer);
  aiTimer = null;
  revealedFor = null;
  lastKey = null;
  $("error").hidden = true;
  game = registry.create(info.id, { players: Number($("players").value), difficulty: $("difficulty").value || undefined, seed: Date.now() % 1e6, now: Date.now() });
  humans = new Set($("mode").value === "local" ? game.players : ["p1"]);
  game.subscribe(() => render());
  if (game.def.modules.some((m) => m.type === "timer")) clock = setInterval(() => { game.tick(Date.now()); render(); }, 250);
  render();
}

// L'humain qui regarde l'écran : en mode local, le joueur courant ou, quand tout le monde
// joue en même temps (quiz), le premier qui n'a pas encore joué ; sinon p1.
const viewer = () => {
  if (humans.size < 2) return "p1";
  return game.current ?? game.players.find((p) => game.legalActions(p).length) ?? "p1";
};
// Des mains de cartes secrètes (pas seulement des cartes posées sur un plateau, comme
// aux Paires) : à plusieurs sur un appareil, on passe l'appareil.
const hasSecrets = () => Object.values(game.view(game.players[0]).modules).some(({ type, data }) => type === "cards" && data.inUse);
// Le chrono ne change que le temps restant : on ne redessine pas les boutons pour lui
// (sinon le focus clavier et les appuis en cours seraient perdus toutes les 250 ms).
const boardKey = (view) => JSON.stringify([tr.lang, viewer(), revealedFor, view.status, view.current,
  Object.values(view.modules).map(({ type, data }) => (type === "timer" ? { ...data, remaining: null } : data))]);
let lastKey = null;

function act(action) {
  const res = game.dispatch({ ...action, at: Date.now() });
  if (!res.ok) {
    $("error").textContent = tr.error(res.error);
    $("error").hidden = false;
  } else {
    $("error").hidden = true;
  }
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
  }, game.current ? 500 : 900 + Math.random() * 1500);
}

function render() {
  if (!game) return;
  const me = viewer();
  if (humans.size > 1 && hasSecrets() && game.status === "playing" && game.current && revealedFor !== game.current) {
    lastKey = null;
    const player = nameOf(game.view(me), game.current, tr);
    $("status").textContent = tr.t("play.handoff", { player });
    $("board").replaceChildren(el("section", { className: "kz-block kz-handoff" },
      el("p", { textContent: tr.t("play.handoffNote") }),
      el("button", { type: "button", className: "button dark", textContent: tr.t("play.ready"), onclick: () => { revealedFor = game.current; render(); } }),
    ));
    return;
  }
  const view = game.view(me);
  const key = boardKey(view);
  if (key === lastKey) {
    const timer = Object.values(view.modules).find((m) => m.type === "timer" && m.data.deadline !== null);
    const line = $("board").querySelector(".kz-timer");
    if (timer && line) line.textContent = tr.t("timer.left", { seconds: tr.number(Math.ceil(timer.data.remaining / 1000)) });
    scheduleAi();
    return;
  }
  lastKey = key;
  const { status, nodes } = renderBoard(game, { tr, viewer: me, humans, onAct: act });
  const sharedTurn = humans.size > 1 && game.status === "playing" && !game.current && game.legalActions(me).length;
  $("status").textContent = sharedTurn ? tr.t("status.turn", { player: nameOf(game.view(me), me, tr) }) : status;
  $("status").classList.toggle("ended", game.status !== "playing");
  $("board").replaceChildren(...nodes);
  scheduleAi();
}

boot();
