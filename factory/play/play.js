// Page de jeu du site KZAVO : joue un jeu de la Game Factory, choisi par ?game=<id>.
// Le site y renvoie depuis la fiche d'un jeu (voir factory/site/catalog.js).
// Aucun texte n'est écrit ici : tout vient de factory/locales via le traducteur.
import { GameRegistry } from "../factory/registry.js";
import { chooseAction } from "../components/ai.js";
import { el, renderBoard } from "../renderer/dom.js";
import { nameOf } from "../renderer/text.js";
import { contentRefs } from "../factory/factory.js";
import { summarizeResult } from "../factory/result.js";

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const gameId = params.get("game");
const registry = new GameRegistry();
const savedLang = () => { try { return localStorage.getItem("kzavo:locale"); } catch { return null; } };
const browserLang = () => (navigator.languages || [navigator.language]).map((code) => String(code || "").slice(0, 2).toLowerCase()).find((code) => registry.locales[code]);
let tr = registry.translator(params.get("lang") || savedLang() || browserLang() || "fr");
let info = null, game = null, humans = new Set(), aiTimer = null, clock = null, revealedFor = null, lastError = null, manifest = null;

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
    syncThemes();
  } else {
    document.title = "KZAVO";
  }
  if (lastError) showLoadError(lastError);
  if (accountKey) $("account-text").textContent = tr.t(accountKey);
}

// Réglages « thème » et « tes propres mots » des jeux qui utilisent le générateur de mots.
const wordSettings = () => info?.settings.find((s) => s.type === "words") ?? null;

function syncThemes() {
  const setting = wordSettings();
  $("theme-field").hidden = !setting?.options.includes("themes");
  $("custom-field").hidden = !setting?.options.includes("custom");
  if ($("theme-field").hidden) return;
  const entry = registry.get(info.id).components.find((c) => c.id === setting.id);
  const bank = registry.content[contentRefs({ components: [entry] }, tr.lang, manifest.content)[0]];
  const ids = entry.options?.themes ?? Object.keys(bank?.themes ?? {});
  const current = $("theme").value;
  $("theme").replaceChildren(
    el("option", { value: "", textContent: tr.t(entry.options?.themes ? "ui.difficultyDefault" : "play.themeAll") }),
    ...Object.keys(bank?.themes ?? {}).map((id) => el("option", { value: id, textContent: tr.t(`theme.${id}`) })),
  );
  $("theme").value = ids.includes(current) || Object.hasOwn(bank?.themes ?? {}, current) ? current : "";
}

// Réglages choisis par les joueurs, limités à ce que le jeu autorise (factory : settings).
function overrides() {
  const setting = wordSettings();
  if (!setting) return {};
  const out = {};
  if (setting.options.includes("themes") && $("theme").value) out.themes = [$("theme").value];
  if (setting.options.includes("custom") && $("custom").value.trim()) out.custom = $("custom").value;
  return Object.keys(out).length ? { [setting.id]: out } : {};
}

// Charge les contenus du jeu dans la langue voulue (banques de mots par langue).
async function ensureContent(lang) {
  for (const id of contentRefs(registry.get(gameId), lang, manifest.content)) {
    if (!registry.content[id]) registry.registerContent(id, await (await fetch(`../content/${id}.json`)).json());
  }
}

function showLoadError(key) {
  lastError = key;
  $("load-error").textContent = tr.t(key);
  $("load-error").hidden = false;
}

async function boot() {
  $("lang").replaceChildren(...Object.entries(registry.locales).map(([code, cat]) => el("option", { value: code, lang: code, textContent: cat.language })));
  $("lang").value = tr.lang;
  $("lang").onchange = async () => {
    tr = registry.translator($("lang").value);
    try { localStorage.setItem("kzavo:locale", tr.lang); } catch { /* stockage indisponible */ }
    try { const url = new URL(location.href); url.searchParams.set("lang", tr.lang); history.replaceState(null, "", url); } catch { /* adresse inchangée */ }
    // Un jeu de mots change de banque avec la langue : on recommence une partie.
    if (info && game?.def.lang && game.def.lang !== tr.lang && contentRefs(registry.get(info.id), "xx").some((id) => id.includes("xx"))) {
      try { await ensureContent(tr.lang); } catch { showLoadError("play.loadError"); return; }
      applyStatic();
      start();
      return;
    }
    applyStatic();
    render();
  };
  applyStatic();
  try {
    manifest = await (await fetch("../games/manifest.json")).json();
    if (!manifest.games.includes(gameId)) { showLoadError("play.unknown"); return; }
    registry.register(await (await fetch(`../games/${gameId}.json`)).json());
    await ensureContent(tr.lang);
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
  ["mode", "players", "difficulty", "theme", "custom"].forEach((id) => { $(id).onchange = start; });
  start();
}

function start() {
  clearInterval(clock);
  clearTimeout(aiTimer);
  aiTimer = null;
  revealedFor = null;
  lastKey = null;
  $("error").hidden = true;
  const options = { players: Number($("players").value), difficulty: $("difficulty").value || undefined, seed: Date.now() % 1e6, now: Date.now(), lang: tr.lang };
  try {
    game = registry.create(info.id, { ...options, overrides: overrides() });
  } catch {
    // Réglage impossible (ex. mots perso qui ne conviennent pas à ce jeu) : réglages du jeu.
    game = registry.create(info.id, options);
  }
  humans = new Set($("mode").value === "local" ? game.players : ["p1"]);
  recorded = false;
  $("account-note").hidden = true;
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
// aux Paires) ou un écran secret annoncé par une règle (rôle, vote) : à plusieurs sur un
// appareil, on passe l'appareil.
const hasSecrets = () => Object.values(game.view(game.players[0]).modules).some(({ type, data }) => (type === "cards" && data.inUse) || data?.secret === true);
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
  if (game.status === "ended") keepResult();
  scheduleAi();
}

// Fin de partie : avec un compte Google, les points sont gardés ; sinon, on propose la connexion.
let recorded = false, accountKey = null;
const auth = globalThis.KZAVO_AUTH;
function showAccount(key, withButton = false) {
  accountKey = key;
  $("account-text").textContent = tr.t(key);
  $("account-signin").hidden = !withButton;
  $("account-note").hidden = false;
}
function keepResult() {
  if (recorded || !auth?.configured) return;
  recorded = true;
  const summary = summarizeResult(game, "p1", { humans: humans.size });
  if (!auth.user) { showAccount("auth.keepPoints", true); return; }
  auth.recordResult(summary).then(() => showAccount("auth.saved"), () => showAccount("auth.saveError"));
}
$("account-signin").onclick = () => auth?.signInWithGoogle().catch(() => showAccount("auth.saveError"));

boot();
