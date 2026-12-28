// Page de jeu du site KZAVO : joue un jeu de la Game Factory, choisi par ?game=<id>.
// Le site y renvoie depuis la fiche d'un jeu (voir factory/site/catalog.js).
// Aucun texte n'est écrit ici : tout vient de factory/locales via le traducteur.
//
// Trois façons de jouer :
// - sur cet appareil, seul contre l'IA ou à plusieurs (mode « local ») ;
// - en salle (jeux en mode « online ») : cet écran est l'hôte, chaque joueur rejoint avec
//   son téléphone par QR code, lien ou code (factory/net/room.js) ;
// - en joueur d'une salle : la page est ouverte avec ?room=<code>.
import { GameRegistry } from "../factory/registry.js";
import { chooseAction } from "../components/ai.js";
import { builtinModules } from "../components/index.js";
import { el, renderBoard } from "../renderer/dom.js";
import { nameOf } from "../renderer/text.js";
import { contentRefs } from "../factory/factory.js";
import { summarizeResult } from "../factory/result.js";
import { encodeQR, qrSvgPath } from "../net/qr.js";
import { createHost, createClient, localTransport, supabaseTransport, makeRoomCode, normalizeCode, guestProfile, saveGuest, keepPending, takePending } from "../net/room.js";

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const gameId = params.get("game");
const registry = new GameRegistry();
const savedLang = () => { try { return localStorage.getItem("kzavo:locale"); } catch { return null; } };
const browserLang = () => (navigator.languages || [navigator.language]).map((code) => String(code || "").slice(0, 2).toLowerCase()).find((code) => registry.locales[code]);
let tr = registry.translator(params.get("lang") || savedLang() || browserLang() || "fr");
let info = null, game = null, humans = new Set(), aiTimer = null, clock = null, revealedFor = null, lastError = null, manifest = null;
// Salle : room = { role: "host" | "client", api, transport }.
let room = null;

function applyStatic() {
  document.documentElement.lang = tr.lang;
  document.documentElement.dir = tr.dir;
  document.querySelectorAll("[data-i18n]").forEach((node) => { node.textContent = tr.t(node.dataset.i18n); });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((node) => node.setAttribute("aria-label", tr.t(node.dataset.i18nAriaLabel)));
  document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => node.setAttribute("placeholder", tr.t(node.dataset.i18nPlaceholder)));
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
    const most = Math.min(info.players.max, room ? info.players.max : 8);
    $("players").replaceChildren(...Array.from({ length: Math.max(0, most - info.players.min + 1) }, (_, i) => info.players.min + i).map((n) => el("option", { value: String(n), textContent: tr.number(n) })));
    $("players").value = players || String(Math.max(info.players.min, Math.min(2, info.players.max)));
    syncThemes();
    buildExtraSettings();
  } else {
    document.title = "KZAVO";
  }
  if (lastError) showLoadError(lastError);
  if (accountKey) $("account-text").textContent = tr.t(accountKey);
  if (room) renderRoom();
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

// Réglages déclarés par une règle (settingsSpec) : thèmes à cocher, nombres (chrono, séries…).
// Les valeurs choisies survivent au changement de langue (sauf les thèmes absents de la banque).
const extraValues = {};
const ruleSettings = () => (info?.settings ?? []).filter((s) => builtinModules[s.type]?.settingsSpec);
function buildExtraSettings() {
  const box = $("extra-settings");
  const list = ruleSettings();
  box.hidden = list.length === 0;
  if (!list.length) return;
  const config = registry.get(info.id);
  const fields = [];
  for (const setting of list) {
    const spec = builtinModules[setting.type].settingsSpec;
    const entry = [...config.components, ...(config.rules || [])].find((e) => e.id === setting.id);
    const values = (extraValues[setting.id] ??= {});
    for (const option of setting.options) {
      const s = spec[option];
      if (!s) continue;
      if (s.kind === "number") {
        const base = entry.options?.[option] ?? builtinModules[setting.type].defaults[option];
        const input = el("input", { type: "number", min: String(s.min), max: String(s.max), step: String(s.step), value: String(values[option] ?? base), inputMode: "numeric" });
        input.onchange = () => {
          const n = Math.round(Number(input.value));
          values[option] = Number.isFinite(n) ? Math.min(s.max, Math.max(s.min, n)) : base;
          input.value = String(values[option]);
          start();
        };
        fields.push(el("label", { className: "kz-number" }, el("span", { textContent: tr.t(`settings.${setting.type}.${option}`) }), input));
      } else if (s.kind === "themes") {
        const ref = contentRefs({ components: [{ ...entry, options: { [s.bank]: entry.options?.[s.bank] } }] }, tr.lang, manifest.content)[0];
        const themes = Object.keys(registry.content[ref]?.themes ?? {});
        const chosen = new Set((values[option] ?? []).filter((t) => themes.includes(t)));
        const group = el("fieldset", { className: "kz-themes" }, el("legend", { textContent: tr.t(`settings.${setting.type}.${option}`) }));
        for (const theme of themes) {
          const box = el("input", { type: "checkbox", value: theme, checked: chosen.has(theme) });
          box.onchange = () => {
            if (box.checked) chosen.add(theme); else chosen.delete(theme);
            values[option] = [...chosen];
            start();
          };
          group.append(el("label", { className: "kz-check" }, box, el("span", { textContent: tr.t(`theme.${theme}`) })));
        }
        group.append(el("small", { textContent: tr.t("play.themesHint") }));
        fields.push(group);
      }
    }
  }
  box.replaceChildren(...fields);
}

// Réglages choisis par les joueurs, limités à ce que le jeu autorise (factory : settings).
function overrides() {
  const out = {};
  const setting = wordSettings();
  if (setting) {
    const words = {};
    if (setting.options.includes("themes") && $("theme").value) words.themes = [$("theme").value];
    if (setting.options.includes("custom") && $("custom").value.trim()) words.custom = $("custom").value;
    if (Object.keys(words).length) out[setting.id] = words;
  }
  for (const s of ruleSettings()) {
    const values = Object.fromEntries(Object.entries(extraValues[s.id] ?? {}).filter(([k, v]) => s.options.includes(k) && !(Array.isArray(v) && !v.length)));
    if (Object.keys(values).length) out[s.id] = values;
  }
  return out;
}

// Noms des joueurs imposés par une règle (équipes de couleur de Passe-mots…).
function playersFor(count) {
  const config = registry.get(info.id);
  const named = [...config.components, ...(config.rules || [])].map((e) => builtinModules[e.type]?.playerNames).find(Boolean);
  return named ? Array.from({ length: count }, (_, i) => ({ id: `p${i + 1}`, nameKey: named[i % named.length] })) : count;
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
    // Un jeu de mots change de banque avec la langue : on recommence une partie (hors salle).
    if (!room && info && game?.def.lang && game.def.lang !== tr.lang && contentRefs(registry.get(info.id), "xx").some((id) => id.includes("xx"))) {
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
  setupFullscreen();
  recordPending();
  const code = normalizeCode(params.get("room"));
  if (code) { joinRoom(code); return; }
  // Un jeu sans mode solo se joue d'abord à plusieurs sur le même appareil.
  $("mode").value = info.modes.includes("solo") ? "ai" : "local";
  $("difficulty-field").hidden = info.difficulties.length === 0;
  $("settings").hidden = false;
  $("game-area").hidden = false;
  $("room-entry").hidden = !info.modes.includes("online");
  $("room-create").onclick = hostRoom;
  $("room-join").onclick = () => { const c = normalizeCode($("room-code").value); if (c) location.search = `?game=${encodeURIComponent(gameId)}&room=${c}&lang=${tr.lang}`; };
  applyStatic();
  $("start").onclick = start;
  ["mode", "players", "difficulty", "theme", "custom"].forEach((id) => { $(id).onchange = start; });
  start();
}

// Jeux en temps réel : la page envoie des tops d'horloge rapprochés et fait jouer l'IA à chaque top.
const realtimeOf = (g) => g?.def.modules.find((m) => m.type === "realtime") ?? null;

function startClock() {
  clearInterval(clock);
  clock = null;
  const rt = realtimeOf(game);
  if (rt) {
    clock = setInterval(() => {
      if (game.status !== "playing") return;
      game.tick(Date.now());
      for (const p of game.players) {
        if (humans.has(p) || game.status !== "playing") continue;
        const action = chooseAction(game, p);
        if (action) game.dispatch({ ...action, at: Date.now() });
      }
      render();
    }, rt.options.tick);
  } else if (game.def.modules.some((m) => m.type === "timer")) {
    clock = setInterval(() => { game.tick(Date.now()); render(); }, 250);
  }
}

function start() {
  if (room) return;
  clearInterval(clock);
  clearTimeout(aiTimer);
  aiTimer = null;
  revealedFor = null;
  lastKey = null;
  $("error").hidden = true;
  const count = Number($("players").value);
  const options = { players: playersFor(count), difficulty: $("difficulty").value || undefined, seed: Date.now() % 1e6, now: Date.now(), lang: tr.lang };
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
  startClock();
  render();
}

// L'humain qui regarde l'écran : en mode local, le joueur courant ou, quand tout le monde
// joue en même temps (quiz), le premier qui n'a pas encore joué ; sinon p1.
const viewer = () => {
  if (room?.role === "client") return room.api.seat ?? game.players[0];
  if (room?.role === "host") return game.players[0];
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
  if (room?.role === "client") { room.api.act(action); return; }
  const res = game.dispatch({ ...action, at: Date.now() });
  if (!res.ok) {
    $("error").textContent = tr.error(res.error);
    $("error").hidden = false;
  } else {
    $("error").hidden = true;
  }
}

function scheduleAi() {
  if (room || realtimeOf(game) || aiTimer || game.status !== "playing") return;
  const pending = (game.current ? [game.current] : game.players).filter((p) => !humans.has(p) && game.legalActions(p).length);
  if (!pending.length) return;
  aiTimer = setTimeout(() => {
    aiTimer = null;
    if (game.status !== "playing") return;
    const action = chooseAction(game, pending[0]);
    if (action) act(action);
  }, game.current ? 500 : 900 + Math.random() * 1500);
}

// Temps restant du chrono : en salle, d'après l'heure estimée de l'hôte.
function timerText(view) {
  const timer = Object.values(view.modules).find((m) => m.type === "timer" && m.data.deadline !== null);
  if (!timer) return null;
  const remaining = room?.role === "client" ? Math.max(0, timer.data.deadline - room.api.hostNow()) : timer.data.remaining;
  return tr.t("timer.left", { seconds: tr.number(Math.ceil(remaining / 1000)) });
}

function render() {
  if (!game) return;
  const me = viewer();
  if (!room && humans.size > 1 && hasSecrets() && game.status === "playing" && game.current && revealedFor !== game.current) {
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
    const text = timerText(view);
    const line = $("board").querySelector(".kz-timer");
    if (text && line && !line.querySelector("[data-until]")) line.textContent = text;
    scheduleAi();
    return;
  }
  lastKey = key;
  const shown = room?.role === "host" ? new Set() : room?.role === "client" ? new Set(room.api.seat ? [room.api.seat] : []) : humans;
  const { status, nodes } = renderBoard(game, { tr, viewer: me, humans: shown, onAct: act });
  const sharedTurn = !room && humans.size > 1 && game.status === "playing" && !game.current && game.legalActions(me).length;
  $("status").textContent = sharedTurn ? tr.t("status.turn", { player: nameOf(game.view(me), me, tr) }) : status;
  $("status").classList.toggle("ended", game.status !== "playing");
  $("board").replaceChildren(...nodes);
  const text = timerText(view);
  const line = $("board").querySelector(".kz-timer");
  if (text && line && !line.querySelector("[data-until]")) line.textContent = text;
  if (game.status === "ended") keepResult();
  scheduleAi();
}

// ── Plein écran (Passe-mots, jeux de vitesse…) ──
function setupFullscreen() {
  const area = $("game-area");
  const button = $("fullscreen");
  if (!area.requestFullscreen) return;
  button.hidden = false;
  button.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : area.requestFullscreen()).catch(() => {});
  document.addEventListener("fullscreenchange", () => area.classList.toggle("kz-immersive", document.fullscreenElement === area));
}

// ── Salle : hôte ──
function transportFor(code) {
  return supabaseTransport(code) ?? localTransport(code);
}

function hostRoom() {
  const code = makeRoomCode();
  const transport = transportFor(code);
  if (!transport) { showLoadError("room.unsupported"); return; }
  clearInterval(clock);
  clearTimeout(aiTimer);
  game = null;
  const api = createHost({
    transport,
    code,
    game: info.id,
    createGame: (setup) => registry.create(setup.game, { players: setup.players, seed: setup.seed, now: setup.now, lang: setup.lang, difficulty: setup.difficulty ?? undefined, overrides: setup.overrides }),
    onChange: () => renderRoom(),
  });
  room = { role: "host", api, transport };
  $("settings").hidden = true;
  $("room-entry").hidden = true;
  $("start").hidden = true;
  $("board").replaceChildren();
  $("status").textContent = "";
  renderRoom();
  // L'hôte rappelle régulièrement l'état de la salle (nouveaux arrivants).
  clock = setInterval(() => {
    if (!api.started) { api.announce(); return; }
    api.tick();
    render();
  }, 250);
}

function joinLink(code) {
  const url = new URL(location.href);
  url.search = `?game=${encodeURIComponent(info.id)}&room=${code}&lang=${tr.lang}`;
  url.hash = "";
  return url.toString();
}

function qrNode(text) {
  const { path, box } = qrSvgPath(encodeQR(text));
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", `0 0 ${box} ${box}`);
  svg.setAttribute("class", "kz-qr");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", tr.t("room.qr"));
  const bg = document.createElementNS(ns, "rect");
  bg.setAttribute("width", String(box));
  bg.setAttribute("height", String(box));
  bg.setAttribute("fill", "#fff");
  const p = document.createElementNS(ns, "path");
  p.setAttribute("d", path);
  p.setAttribute("fill", "#000");
  svg.append(bg, p);
  return svg;
}

function renderRoom() {
  const box = $("room");
  box.hidden = false;
  if (room.role === "host") {
    const api = room.api;
    const list = api.players();
    if (api.started) {
      if (!game) {
        game = api.game;
        lastKey = null;
        game.subscribe(() => render());
      }
      box.replaceChildren(el("p", { className: "kz-note", textContent: tr.t("room.hosting", { code: api.code, count: list.length }) }));
      render();
      return;
    }
    const link = joinLink(api.code);
    const startButton = el("button", { type: "button", className: "button primary", textContent: tr.t("room.start"), disabled: list.length < info.players.min });
    startButton.onclick = () => api.start({ seed: Date.now() % 1e6, lang: tr.lang, difficulty: $("difficulty").value || null, overrides: overrides() });
    box.replaceChildren(
      el("h2", { textContent: tr.t("room.title") }),
      el("div", { className: "kz-room-join" },
        qrNode(link),
        el("div", {},
          el("p", { className: "kz-room-code", textContent: api.code }),
          el("p", { className: "kz-note", textContent: tr.t("room.how") }),
          el("p", { className: "kz-room-link" }, el("a", { href: link, target: "_blank", rel: "noopener", textContent: link })),
          el("p", { className: "kz-note", textContent: tr.t(room.transport.kind === "online" ? "room.online" : "room.localOnly") }))),
      el("p", { className: "kz-line", textContent: tr.t("room.count", { count: list.length, max: tr.number(api.max) }) }),
      el("ul", { className: "kz-room-players" }, list.map((p) => el("li", { textContent: p.name || tr.t("room.guest") }))),
      startButton,
    );
    $("game-area").hidden = false;
    return;
  }
  // Joueur.
  const api = room.api;
  if (!api.game) {
    lastKey = null;
    const lobby = api.lobby;
    box.replaceChildren(
      el("h2", { textContent: tr.t("room.joined", { code: api.code }) }),
      el("p", { className: "kz-line", textContent: lobby ? tr.t("room.waiting", { count: lobby.players.length }) : tr.t("room.connecting") }),
      el("p", { className: "kz-note", textContent: tr.t(room.transport.kind === "online" ? "room.online" : "room.localOnly") }),
    );
    return;
  }
  if (game !== api.game) {
    game = api.game;
    lastKey = null;
    recorded = false;
    game.subscribe(() => render());
  }
  box.replaceChildren(el("p", { className: "kz-note", textContent: api.seat ? tr.t("room.you", { player: nameOf(game.view(api.seat), api.seat, tr) }) : tr.t("room.spectator") }));
  $("game-area").hidden = false;
  render();
}

// ── Salle : joueur ──
function joinRoom(code) {
  const profile = guestProfile();
  const transport = transportFor(code);
  if (!transport) { showLoadError("room.unsupported"); return; }
  $("settings").hidden = true;
  $("room-entry").hidden = true;
  $("start").hidden = true;
  const box = $("room");
  box.hidden = false;
  const name = el("input", { maxLength: 24, autocomplete: "nickname", value: profile.name || tr.t("room.guestName", { n: profile.number }) });
  const go = el("button", { type: "button", className: "button primary", textContent: tr.t("room.enter") });
  box.replaceChildren(el("h2", { textContent: tr.t("room.joinTitle", { code }) }), el("label", { className: "kz-join" }, el("span", { textContent: tr.t("room.yourName") }), name), go);
  go.onclick = async () => {
    profile.name = name.value.trim().slice(0, 24) || tr.t("room.guestName", { n: profile.number });
    saveGuest(profile);
    const api = createClient({
      transport,
      code,
      profile,
      restore: (setup, entries) => {
        const g = registry.create(setup.game, { players: setup.players, seed: setup.seed, now: setup.now, lang: setup.lang, difficulty: setup.difficulty ?? undefined, overrides: setup.overrides });
        for (const e of entries) g.dispatch(e);
        return g;
      },
      onChange: () => renderRoom(),
    });
    room = { role: "client", api, transport };
    // Décompte du chrono à l'heure de l'hôte ; nouvelle annonce si l'hôte n'a pas répondu.
    clock = setInterval(() => { if (!api.lobby && !api.game) api.hello(); if (game) render(); }, 1000);
    renderRoom();
  };
}

// Fin de partie : avec un compte Google, les points sont gardés ; sinon, on propose la connexion
// et les points de la partie sont mis de côté sur l'appareil jusqu'à la connexion.
let recorded = false, accountKey = null;
const auth = globalThis.KZAVO_AUTH;
function showAccount(key, withButton = false) {
  accountKey = key;
  $("account-text").textContent = tr.t(key);
  $("account-signin").hidden = !withButton;
  $("account-note").hidden = false;
}
function keepResult() {
  if (recorded || room?.role === "host") return;
  recorded = true;
  const player = room?.role === "client" ? room.api.seat : "p1";
  if (!player) return;
  const summary = summarizeResult(game, player, { humans: room ? 1 : humans.size });
  if (!auth?.configured) return;
  if (!auth.user) { keepPending(summary); showAccount("auth.keepPoints", true); return; }
  auth.recordResult(summary).then(() => showAccount("auth.saved"), () => showAccount("auth.saveError"));
}
// Points mis de côté avant la connexion : enregistrés dès que le joueur est connecté.
function recordPending() {
  if (!auth?.configured || !auth.onChange) return;
  auth.onChange((user) => {
    if (!user) return;
    const list = takePending();
    if (list.length) Promise.all(list.map((s) => auth.recordResult(s))).then(() => showAccount("auth.saved"), () => showAccount("auth.saveError"));
  });
}
$("account-signin").onclick = () => auth?.signInWithGoogle().catch(() => showAccount("auth.saveError"));

boot();
