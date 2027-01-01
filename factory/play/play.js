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
import { pieceSet } from "../renderer/stones.js";
import { contentRefs } from "../factory/factory.js";
import { summarizeResult } from "../factory/result.js";
import { createProgress, playedMs, refusedForGood } from "../core/progress.js";
import { encodeQR, qrSvgPath } from "../net/qr.js";
import { createHost, createClient, localTransport, supabaseTransport, makeRoomCode, normalizeCode, isRoomCode, guestProfile, saveGuest, keepPending, takePending, accountTag, MAX_PLAYERS } from "../net/room.js";
import { askConfirm, inProgress } from "../ui/confirm.js";
import { fitBoard, growBoard, stageHeight, watchResize } from "../ui/fit.js";
import { renderField, summarize, teamsValue } from "../ui/settings-panel.js";
import { listenPresenter } from "../ui/presenter.js";
import { quizOverrides } from "../schema/quiz.js";
import { quizFromLocation } from "../ui/quiz-store.js";
import { celebrate } from "../ui/celebrate.js";
import { rateWin } from "../ui/rating.js";
globalThis.KZAVO_BOOTED = true; // tous les modules sont chargés (ui/errors.js le vérifie)
// Données des jeux : le navigateur demande au serveur si le fichier a changé (cache de GitHub Pages).
const FRESH = { cache: "no-cache" };

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const gameId = params.get("game");
const registry = new GameRegistry();
const savedLang = () => { try { return localStorage.getItem("kzavo:locale"); } catch { return null; } };
const browserLang = () => (navigator.languages || [navigator.language]).map((code) => String(code || "").slice(0, 2).toLowerCase()).find((code) => Object.hasOwn(registry.locales, code));
let tr = registry.translator(params.get("lang") || savedLang() || browserLang() || "fr");
let boardFocus = -1; // case du plateau qui avait le focus clavier (render)
let info = null, game = null, humans = new Set(), aiTimer = null, clock = null, revealedFor = null, lastError = null, manifest = null;
// Salle : room = { role: "host" | "client", api, transport }.
let room = null;

// Le titre garde la même hauteur dans les cinq langues : changer de langue ne fait pas
// bouger le plateau.
function reserveText() {
  if (!info) return;
  for (const [id, field] of [["game-title", "name"]]) {
    const node = $(id);
    node.style.minHeight = "";
    // Sur ordinateur, le plateau est dans sa propre colonne : le titre peut changer de
    // hauteur sans rien déplacer, donc on ne réserve rien (pas de vide sous le titre).
    if (!node.offsetWidth || globalThis.matchMedia?.("(min-width: 960px)").matches) continue;
    const probe = node.cloneNode(false);
    probe.removeAttribute("id");
    Object.assign(probe.style, { position: "absolute", visibility: "hidden", left: "-9999px", top: "0", width: `${node.offsetWidth}px`, minHeight: "0" });
    node.parentNode.append(probe);
    let tallest = 0;
    for (const lang of Object.keys(registry.locales)) {
      probe.textContent = registry.translator(lang).game(info.id)[field];
      tallest = Math.max(tallest, probe.offsetHeight);
    }
    probe.remove();
    node.style.minHeight = `${tallest}px`;
  }
}
addEventListener("resize", () => { clearTimeout(reserveText.timer); reserveText.timer = setTimeout(reserveText, 150); });
document.fonts?.ready.then(() => reserveText());

function applyStatic() {
  document.documentElement.lang = tr.lang;
  document.documentElement.dir = tr.dir;
  $("language-code").textContent = tr.lang.toUpperCase();
  document.querySelectorAll("[data-i18n]").forEach((node) => { node.textContent = tr.t(node.dataset.i18n); });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((node) => node.setAttribute("aria-label", tr.t(node.dataset.i18nAriaLabel)));
  document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => node.setAttribute("placeholder", tr.t(node.dataset.i18nPlaceholder)));
  document.querySelectorAll("[data-i18n-title]").forEach((node) => { node.title = tr.t(node.dataset.i18nTitle); });
  const query = `?lang=${encodeURIComponent(tr.lang)}`;
  $("home-link").href = `../../${query}#accueil`;
  // Dans une salle, le bouton retour ramène à la page du jeu ; sinon, au catalogue.
  const backLabel = $("back-link").querySelector("[data-i18n]");
  if (inRoom()) { $("back-link").href = gameUrl(); backLabel.dataset.i18n = "play.backToGame"; }
  else { $("back-link").href = `../../${query}#jeux`; backLabel.dataset.i18n = "play.back"; }
  backLabel.textContent = tr.t(backLabel.dataset.i18n);
  if (info) {
    const { description, goal, rules } = tr.game(info.id);
    const name = customQuiz?.title ?? tr.game(info.id).name;
    $("game-title").textContent = name;
    $("game-desc").textContent = description;
    // Facultatif, par jeu : « Pour gagner » toujours visible et règles complètes à déplier.
    $("game-goal-box").hidden = !goal;
    $("game-goal").textContent = goal ?? "";
    $("game-rules").hidden = !rules?.length;
    $("game-rules-list").replaceChildren(...(rules ?? []).map((text) => el("li", { textContent: text })));
    document.title = `${name} — KZAVO`;
    reserveText();
    const difficulty = $("difficulty").value;
    $("difficulty").replaceChildren(...info.difficulties.map((d) => el("option", { value: d, textContent: tr.t(`difficulty.${d}`) })));
    $("difficulty").value = difficulty || registry.get(info.id).difficulty?.default || info.difficulties[0] || "";
    syncStages();
    syncPlayers();
    syncThemes();
    buildExtraSettings();
    updateSummary();
  } else {
    document.title = "KZAVO";
  }
  if (lastError) showLoadError(lastError);
  if (accountKey) $("account-text").textContent = tr.t(accountKey);
  if (room) renderRoom();
  syncFullscreenLabel();
}

// Contre l'ordinateur, on compte les adversaires (le joueur n'est pas un « Joueur 1 » parmi
// d'autres) ; à plusieurs sur l'appareil, les joueurs. La valeur reste le nombre total de joueurs.
const vsComputer = () => !room && $("mode").value === "ai";
function syncPlayers() {
  if (!info) return;
  const players = $("players").value;
  const most = Math.min(info.players.max, room ? info.players.max : 8);
  const opponents = vsComputer();
  $("players-label").textContent = tr.t(opponents ? "ui.opponents" : "ui.players");
  $("players").replaceChildren(...Array.from({ length: Math.max(0, most - info.players.min + 1) }, (_, i) => info.players.min + i).map((n) => el("option", { value: String(n), textContent: tr.number(opponents ? n - 1 : n) })));
  $("players").value = players || String(Math.max(info.players.min, Math.min(2, info.players.max)));
}

// Jeux à niveaux (« stages » du JSON : Pousse-caisses, Relier les couleurs…) : liste de
// niveaux du plus facile au plus dur. Les niveaux réussis (meilleures étoiles) sont gardés sur
// l'appareil ; le niveau suivant le plus haut réussi est débloqué, les autres restent fermés.
const stageCount = () => info?.stages?.length ?? 0;
const stageKey = () => `kzavo:stages:${gameId}`;
function stageProgress() {
  try { const v = JSON.parse(localStorage.getItem(stageKey())); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; } catch { return {}; }
}
function saveStage(n, stars) {
  const done = stageProgress();
  done[n] = Math.max(Number(done[n]) || 0, stars);
  try { localStorage.setItem(stageKey(), JSON.stringify(done)); } catch { /* stockage indisponible */ }
}
const unlockedStages = () => Math.min(stageCount(), 1 + Math.max(0, ...Object.keys(stageProgress()).map(Number).filter((n) => n >= 1)));
const currentStage = () => (stageCount() ? Number($("stage").value) || 1 : undefined);
// Niveau proposé à l'arrivée : ?stage= s'il est débloqué, sinon le premier débloqué pas encore réussi.
function firstStage() {
  const open = unlockedStages(), done = stageProgress();
  const asked = Number(params.get("stage"));
  if (Number.isInteger(asked) && asked >= 1 && asked <= open) return asked;
  for (let n = 1; n <= open; n++) if (!done[n]) return n;
  return open;
}
function syncStages() {
  const count = stageCount();
  $("stage-field").hidden = count === 0;
  if (!count) return;
  const done = stageProgress(), open = unlockedStages();
  const current = Number($("stage").value) || firstStage();
  $("stage").replaceChildren(...info.stages.map((tier, i) => {
    const n = i + 1;
    const values = { n: tr.number(n), tier: tier ? tr.t(`difficulty.${tier}`) : "" };
    const key = n > open ? "play.stageLocked" : done[n] ? "play.stageDone" : "play.stageOption";
    return el("option", { value: String(n), disabled: n > open, textContent: tr.t(key, values) });
  }));
  $("stage").value = String(Math.min(current, open));
  syncTier();
}
// Jeu à niveaux : la difficulté découle du niveau choisi. Elle s'affiche à part, sous son
// propre intitulé « Difficulté », pour ne pas confondre le numéro du niveau et sa difficulté.
function syncTier() {
  const tier = stageCount() ? info.stages[currentStage() - 1] : null;
  $("tier-field").hidden = !tier;
  $("tier").textContent = tier ? tr.t(`difficulty.${tier}`) : "";
}
const stageStatus = (text) => (stageCount() && game?.def.stage ? tr.t("play.stageStatus", { n: tr.number(game.def.stage), count: tr.number(stageCount()), status: text }) : text);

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

// Réglages déclarés par une règle (settingsSpec) : thèmes à cocher, nombres (chrono, séries…),
// équipes. Le panneau (ui/settings-panel.js) les dessine ; les valeurs choisies survivent au
// changement de langue (sauf les thèmes absents de la banque).
const extraValues = {};
const ruleSettings = () => (info?.settings ?? []).filter((s) => builtinModules[s.type]?.settingsSpec);
// Briques qui savent se jouer sans chrono (option déclarée par `untimed` : chrono des quiz,
// séries de Passe-mots et de Mime…). Les jeux de vitesse en temps réel n'en ont pas.
const untimedModules = () => {
  const config = info ? registry.get(info.id) : null;
  return [...(config?.components ?? []), ...(config?.rules ?? [])].map((e) => ({ id: e.id, option: builtinModules[e.type]?.untimed?.option })).filter((m) => m.option);
};
const clockOff = () => extraValues.clock === "off" && untimedModules().length > 0;
function extraFields() {
  const config = registry.get(info.id);
  const fields = [];
  // Réglage « Chrono » (activé ou désactivé), commun à tous les jeux chronométrés.
  if (untimedModules().length) {
    fields.push({ key: "clock", kind: "choice", label: tr.t("play.clock"), base: "on", choices: [{ value: "on", label: tr.t("play.clockOn") }, { value: "off", label: tr.t("play.clockOff") }] });
  }
  for (const setting of ruleSettings()) {
    const impl = builtinModules[setting.type];
    const entry = [...config.components, ...(config.rules || [])].find((e) => e.id === setting.id);
    for (const option of setting.options) {
      const s = impl.settingsSpec[option];
      if (!s || (s.clock && clockOff())) continue; // durée du chrono : inutile sans chrono
      const key = `${setting.id}.${option}`;
      const label = tr.t(`settings.${setting.type}.${option}`);
      const base = entry.options?.[option] ?? impl.defaults[option];
      if (s.kind === "number") fields.push({ key, setting, option, kind: "number", label, base, min: s.min, max: s.max, step: s.step });
      else if (s.kind === "themes") {
        const ref = contentRefs({ components: [{ ...entry, options: { [s.bank]: entry.options?.[s.bank] } }] }, tr.lang, manifest.content)[0];
        const themes = Object.keys(registry.content[ref]?.themes ?? {}).map((value) => ({ value, label: tr.t(`theme.${value}`) }));
        fields.push({ key, setting, option, kind: "themes", label, themes });
      } else if (s.kind === "teams") {
        // Équipes : chaque « joueur » du moteur est une équipe (nom), avec ses joueurs (roster).
        const names = impl.playerNames ?? [];
        fields.push({
          key, setting, option, kind: "teams", label,
          base: { count: Math.max(info.players.min, Math.min(2, info.players.max)), min: info.players.min, max: info.players.max, perTeam: s.perTeam ?? 2, maxPerTeam: s.maxPerTeam ?? 8 },
          defaultTeam: (i) => (names[i] ? tr.t(names[i]) : tr.t("player.default", { n: i + 1 })),
          defaultPlayer: (i, j) => tr.t(s.playerKey, { mark: impl.playerMark ? impl.playerMark(i, j) : tr.number(j + 1) }),
        });
      }
    }
  }
  return fields;
}
function buildExtraSettings() {
  shownClock = extraValues.clock ?? "on";
  const box = $("extra-settings");
  const fields = extraFields();
  box.hidden = fields.length === 0;
  box.replaceChildren(...fields.map((field) => renderField(field, extraValues, { el, tr, onChange: settingsChanged })).filter(Boolean));
}

// Résumé des réglages en cours, visible même panneau replié (téléphone, partie en cours).
function updateSummary() {
  if (!info) return;
  // En salle, les réglages de la page (mode, ordinateur) ne s'appliquent pas.
  if (room) { $("settings-summary").textContent = tr.t("room.open"); return; }
  const parts = [];
  const label = (id) => $(id).selectedOptions?.[0]?.textContent ?? "";
  if (!$("mode-field").hidden) parts.push(label("mode"));
  if (!$("players-field").hidden) parts.push(tr.t("play.summaryItem", { label: $("players-label").textContent, value: label("players") }));
  if (!$("difficulty-field").hidden && $("difficulty").value) parts.push(label("difficulty"));
  if (!$("stage-field").hidden) parts.push(tr.t("play.stageSummary", { n: tr.number(currentStage()), count: tr.number(stageCount()) }));
  if (!$("tier-field").hidden) parts.push($("tier").textContent);
  if (!$("theme-field").hidden && $("theme").value) parts.push(label("theme"));
  parts.push(...summarize(extraFields(), extraValues, tr));
  $("settings-summary").textContent = parts.join(" · ");
}

// Fiches par-dessus le jeu (Comment jouer, Réglages, Salle) : boutons-icônes au-dessus du
// plateau, qui ouvrent chacun un <dialog>. Fermer la fiche des réglages sans « Sauvegarder »
// rend les réglages d'avant.
function openSheet(id) {
  const sheet = $(id);
  if (sheet.open) return;
  if (id === "settings") settingsBefore = snapshotSettings();
  sheet.showModal();
  // Le focus va à la fiche elle-même, pas à la croix : aucun anneau ne s'allume à l'ouverture.
  sheet.focus();
}
function closeSheet(sheet) {
  if (sheet.id === "settings" && settingsBefore) restoreSettings(settingsBefore);
  settingsBefore = null;
  if (sheet.open) sheet.close();
}
function setupSheets() {
  for (const sheet of document.querySelectorAll("dialog.kz-sheet")) {
    sheet.querySelectorAll("[data-sheet-close]").forEach((button) => { button.onclick = () => closeSheet(sheet); });
    sheet.addEventListener("cancel", (e) => { e.preventDefault(); closeSheet(sheet); });
    // Un clic sur le voile, hors de la fiche, la ferme aussi.
    sheet.addEventListener("click", (e) => { if (e.target === sheet) closeSheet(sheet); });
  }
  $("open-howto").onclick = () => openSheet("howto");
  $("open-settings").onclick = () => openSheet("settings");
  $("open-room").onclick = () => openSheet("room-entry");
}

// Réglages en cours de modification dans la fiche : copie prise à l'ouverture.
let settingsBefore = null;
const SETTING_IDS = ["mode", "players", "difficulty", "stage", "theme", "custom"];
function snapshotSettings() {
  return { fields: Object.fromEntries(SETTING_IDS.map((id) => [id, $(id).value])), extra: structuredClone(extraValues) };
}
function restoreSettings({ fields, extra }) {
  $("mode").value = fields.mode;
  syncPlayers();
  for (const id of SETTING_IDS) $(id).value = fields[id];
  syncTier();
  for (const key of Object.keys(extraValues)) delete extraValues[key];
  Object.assign(extraValues, structuredClone(extra));
  buildExtraSettings();
  updateSummary();
}

// Un réglage a changé dans la fiche : seul le résumé suit, rien n'est appliqué avant « Sauvegarder ».
let shownClock = null;
function settingsChanged() {
  // Chrono activé ou désactivé : la durée du chrono apparaît ou disparaît de la fiche.
  if ((extraValues.clock ?? "on") !== shownClock) { shownClock = extraValues.clock ?? "on"; buildExtraSettings(); }
  updateSummary();
}

// « Sauvegarder » : la fiche se ferme. Sans partie en cours, une partie commence aussitôt avec
// ces réglages ; sinon on demande avant de recommencer, et si l'on continue, les réglages
// attendent la prochaine « Nouvelle partie » (rien n'est perdu par erreur).
async function saveSettings() {
  settingsBefore = null;
  $("settings").close();
  if (room) return;
  if (!inProgress(game)) { start(); return; }
  if (await confirmLoss("restart")) start();
  else $("settings-pending").hidden = false;
}

// Recommencer ou quitter une partie en cours : on demande confirmation.
let leaving = false;
async function confirmLoss(kind) {
  if (room || !inProgress(game)) return true;
  // Le temps ne compte pas pendant la question : on met la partie en pause, et si le joueur
  // reste, elle reprend là où elle en était (Passe-mots, Course de frappe, chronos…).
  const resume = holdTime();
  const ok = await askConfirm($("confirm"), { text: tr.t(`play.confirm.${kind}`), ok: tr.t(`play.confirm.${kind}Yes`), cancel: tr.t("play.confirm.cancel") });
  if (!ok) resume();
  return ok;
}
// Met la partie en pause le temps d'une question ; renvoie de quoi la reprendre.
function holdTime() {
  if (game?.status !== "playing") return () => {};
  // Jeu chronométré de la page (chrono, temps réel) : la pause de la page.
  if (timed()) {
    if (pauseReason) return () => {};
    pauseGame("pause");
    return () => { if (pauseReason === "pause") resumeGame(); };
  }
  // Jeu qui a sa propre pause (module « pause », comme Passe-mots) : ses actions pause et reprise.
  const paused = (type) => game.legalActions(viewer()).find((a) => a.type.endsWith(`.${type}`) && game.def.modules.some((m) => m.type === "pause" && a.type === `${m.id ?? "pause"}.${type}`));
  const pause = paused("pause");
  if (!pause) return () => {};
  act(pause);
  render();
  return () => { const again = paused("resume"); if (again) { act(again); render(); } };
}
const restart = () => confirmLoss("restart").then((ok) => { if (ok) start(); });
function guardLink(link) {
  link.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    if (inRoom() && link.id === "back-link") { e.preventDefault(); leaveRoom(); return; }
    if (room || !inProgress(game)) return;
    e.preventDefault();
    confirmLoss("quit").then((ok) => { if (ok) leave(link.href); });
  });
}
// Salle ouverte (hôte) ou rejointe (page ouverte avec ?room=…).
const inRoom = () => Boolean(room || normalizeCode(params.get("room")));
// Page du jeu, sans salle, dans la langue choisie.
const gameUrl = () => `?game=${encodeURIComponent(gameId)}&lang=${encodeURIComponent(tr.lang)}${params.get("quiz") ? `&quiz=${encodeURIComponent(params.get("quiz"))}` : ""}${location.hash}`;
// Quitter la salle pour revenir au jeu (confirmation si une salle est ouverte ou rejointe).
// Quitter la salle : on confirme (« Quitter la salle ? »), les autres joueurs sont prévenus,
// puis on revient au jeu seul. Une salle déjà fermée par l'hôte se quitte sans question.
async function leaveRoom() {
  const host = room?.role === "host";
  if (room && !host && room.api.ended) { leave(gameUrl()); return; }
  const ok = await askConfirm($("confirm"), { text: tr.t(host ? "room.confirmClose" : "room.confirmLeave"), ok: tr.t(host ? "room.close" : "room.leave"), cancel: tr.t("room.stay") });
  if (!ok) return;
  try { if (host) room.api.close?.(); else room?.api.leave?.(); } catch { /* salle déjà fermée */ }
  globalThis.KZAVO_ERRORS?.info(host ? "room.closed" : "room.left");
  leave(gameUrl());
}

// Favoris : mêmes données que l'accueil (localStorage « kzavo:favorites », identifiants du site).
const FAV_KEY = "kzavo:favorites";
const siteId = () => globalThis.KZAVO_FACTORY?.games?.find((g) => g.factory === gameId)?.id ?? gameId;
function readFavorites() {
  try { const v = JSON.parse(localStorage.getItem(FAV_KEY)); return Array.isArray(v) ? v : []; } catch { return []; }
}
function syncFavorite() {
  $("favorite").hidden = !globalThis.KZAVO_FACTORY?.games?.some((g) => g.factory === gameId);
  const on = readFavorites().includes(siteId());
  const btn = $("favorite");
  btn.setAttribute("aria-pressed", String(on));
  btn.setAttribute("aria-label", tr.t(on ? "play.favRemove" : "play.favAdd"));
  btn.title = tr.t(on ? "play.favRemove" : "play.favAdd");
}
function toggleFavorite() {
  const id = siteId();
  const list = readFavorites();
  const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
  try { localStorage.setItem(FAV_KEY, JSON.stringify(next)); } catch { /* stockage indisponible */ }
  syncFavorite();
}

function leave(href) {
  leaving = true;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  location.href = href;
}

// Réglages choisis par les joueurs, limités à ce que le jeu autorise (factory : settings).
// Quiz créé par un joueur (jeu « quiz-perso ») : ses textes sont ajoutés aux catalogues
// de toutes les langues sous leurs identifiants propres (qp-1, qp-2…).
let customQuiz = null;
function registerQuizTexts(over) {
  for (const item of over?.questions?.bank ?? []) if (item?.text) for (const cat of Object.values(registry.locales)) (cat.questions ??= {})[item.id] = item.text;
}
// Partie créée à partir des réglages reçus d'un hôte de salle (quiz compris).
function createFromSetup(setup) {
  registerQuizTexts(setup.overrides);
  return registry.create(setup.game, { players: setup.players, seed: setup.seed, now: setup.now, lang: setup.lang, difficulty: setup.difficulty ?? undefined, overrides: setup.overrides });
}

function overrides() {
  const out = {};
  if (customQuiz) Object.assign(out, quizOverrides(customQuiz));
  const setting = wordSettings();
  if (setting) {
    const words = {};
    if (setting.options.includes("themes") && $("theme").value) words.themes = [$("theme").value];
    if (setting.options.includes("custom") && $("custom").value.trim()) words.custom = $("custom").value;
    if (Object.keys(words).length) out[setting.id] = words;
  }
  // Mots déjà sortis lors des parties précédentes (Passe-mots) : à éviter.
  for (const m of recentModules()) {
    const words = recentWords(m);
    if (words.length) out[m.id] = { ...out[m.id], [m.impl.recent.option]: words };
  }
  // Chrono désactivé dans les réglages.
  if (clockOff()) for (const m of untimedModules()) out[m.id] = { ...out[m.id], [m.option]: true };
  const teams = teamsField();
  for (const s of ruleSettings()) {
    const values = {};
    for (const option of s.options) {
      if (teams && teams.setting === s && teams.option === option) { values[option] = teamsValue(teams, extraValues).players; continue; }
      if (builtinModules[s.type]?.settingsSpec?.[option]?.clock && clockOff()) continue;
      const v = extraValues[`${s.id}.${option}`];
      if (v !== undefined && !(Array.isArray(v) && !v.length)) values[option] = v;
    }
    // Fusion : les mots à éviter et le chrono désactivé, posés plus haut, restent.
    if (Object.keys(values).length) out[s.id] = { ...out[s.id], ...values };
  }
  return out;
}

// Mémoire des mots déjà sortis, par jeu et par langue (brique avec `recent`, comme Passe-mots).
const recentModules = () => {
  const config = info ? registry.get(info.id) : null;
  return [...(config?.components ?? []), ...(config?.rules ?? [])].map((e) => ({ id: e.id, impl: builtinModules[e.type] })).filter((m) => m.impl?.recent);
};
const recentKey = (id, lang) => `kzavo:recent:${info.id}:${id}:${lang}`;
function recentWords(m, lang = tr.lang) {
  try { const v = JSON.parse(localStorage.getItem(recentKey(m.id, lang))); return Array.isArray(v) ? v.filter((w) => typeof w === "string") : []; } catch { return []; }
}
// Ajoute les mots de la partie en cours (les plus récents en dernier, liste plafonnée).
function rememberWords(g, lang) {
  for (const m of recentModules()) {
    const now = m.impl.recent.words(g.state.c[m.id] ?? {}) ?? [];
    if (!now.length) continue;
    const seen = new Set(now);
    const kept = [...recentWords(m, lang).filter((w) => !seen.has(w)), ...now].slice(-m.impl.recent.limit);
    try { localStorage.setItem(recentKey(m.id, lang), JSON.stringify(kept)); } catch { /* stockage indisponible */ }
  }
}

// Réglage « équipes » d'une règle (Passe-mots…), s'il existe : il donne le nombre de joueurs.
const teamsField = () => (info ? extraFields().find((f) => f.kind === "teams") ?? null : null);

// Noms des joueurs : équipes nommées dans le panneau, sinon noms imposés par une règle.
function playersFor(count) {
  const teams = teamsField();
  if (teams) {
    const v = teamsValue(teams, extraValues);
    return v.names.map((name, i) => ({ id: `p${i + 1}`, ...(name ? { name } : { nameKey: builtinModules[teams.setting.type].playerNames?.[i] }) }));
  }
  const config = registry.get(info.id);
  const named = [...config.components, ...(config.rules || [])].map((e) => builtinModules[e.type]?.playerNames).find(Boolean);
  if (named) return Array.from({ length: count }, (_, i) => ({ id: `p${i + 1}`, nameKey: named[i % named.length] }));
  // Contre l'ordinateur : « Joueur » (sans numéro) et « Ordinateur » (« Ordinateur 2 »… s'ils sont plusieurs).
  // Un nom plutôt qu'un pronom : il reste juste dans toutes les phrases (« Pion de Joueur », « Player's pawn »).
  if (vsComputer()) return Array.from({ length: count }, (_, i) => ({ id: `p${i + 1}`, ...(i === 0 ? { nameKey: "player.you" } : count > 2 ? { nameKey: "player.computerN", nameParams: { n: i } } : { nameKey: "player.computer" }) }));
  return count;
}

// Charge les contenus du jeu dans la langue voulue (banques de mots par langue).
async function ensureContent(lang) {
  for (const id of contentRefs(registry.get(gameId), lang, manifest.content)) {
    if (!registry.content[id]) registry.registerContent(id, await (await fetch(`../content/${id}.json`, FRESH)).json());
  }
}

// Erreur affichée sur la page de jeu. Elle porte son code (journal des erreurs, docs/20-erreurs.md) ;
// « play.building » n'est pas une erreur (jeu en construction) et n'est pas journalisée.
function showLoadError(key, detail = "") {
  if (key !== "play.building" && lastError !== key) globalThis.KZAVO_ERRORS?.report(key, detail);
  lastError = key;
  $("load-error").textContent = key === "play.building" ? tr.t(key) : `${tr.t(key)} ${tr.t("errors.code", { code: key })}`;
  $("load-error").hidden = false;
  // Rien à jouer (jeu inconnu, quiz introuvable, salle impossible) : la scène montre une carte
  // comme celle de « Prêt à jouer ? », avec le retour au catalogue ; la colonne garde le texte
  // pour les lecteurs d'écran seulement, sans le répéter à l'écran.
  const failed = !game && key !== "play.building";
  $("load-error").classList.toggle("sr-only", failed);
  if (!failed) return;
  $("start").hidden = true; // rien à recommencer
  $("quit").hidden = true; // la carte et l'en-tête ramènent déjà au catalogue
  $("game-area").hidden = false;
  $("board").replaceChildren(el("section", { className: "kz-block kz-gate kz-failed" },
    el("h2", { className: "kz-gate-title", textContent: tr.t("play.errorTitle") }),
    el("p", { className: "kz-gate-text", textContent: tr.t(key) }),
    el("p", { className: "kz-note", textContent: tr.t("errors.code", { code: key }) }),
    el("a", { className: "button dark", href: $("back-link").getAttribute("href"), textContent: tr.t("play.back") })));
  fit();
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
      try { await ensureContent(tr.lang); } catch (error) { showLoadError("play.loadError", `contenu ${tr.lang} : ${error?.message ?? ""}`); return; }
      applyStatic();
      start();
      return;
    }
    applyStatic();
    syncFavorite();
    // En salle : l'écran de la salle est redessiné dans la nouvelle langue.
    if (room) { renderRoom(); return; }
    const pendingCode = normalizeCode(params.get("room"));
    if (pendingCode) { joinRoom(pendingCode); return; }
    render();
  };
  applyStatic();
  try {
    manifest = await (await fetch("../games/manifest.json", FRESH)).json();
    if (!manifest.games.includes(gameId)) { showLoadError("play.unknown"); return; }
    // Jeu en construction : seul l'administrateur peut y jouer (voir ui/role.js).
    if (globalThis.KZAVO_FACTORY?.building?.(gameId) && !(await globalThis.KZAVO_ROLE?.isAdmin?.())) {
      $("load-error").classList.add("kz-building");
      showLoadError("play.building");
      return;
    }
    registry.register(await (await fetch(`../games/${gameId}.json`, FRESH)).json());
    await ensureContent(tr.lang);
  } catch (error) {
    showLoadError("play.loadError", error?.message ?? "");
    return;
  }
  info = registry.list({ lang: tr.lang }).find((g) => g.id === gameId);
  setupFullscreen();
  recordPending();
  // Commandes communes à tous, invités d'une salle compris (branchées avant de rejoindre).
  $("favorite").onclick = toggleFavorite;
  syncFavorite();
  $("quit").onclick = () => room ? leaveRoom() : confirmLoss("quit").then((ok) => { if (ok) leave($("back-link").href); });
  guardLink($("back-link"));
  guardLink($("home-link"));
  guardLink($("profile-link"));
  watchResize(fit);
  const code = normalizeCode(params.get("room"));
  if (code) { joinRoom(code); return; }
  if (gameId === "quiz-perso") {
    customQuiz = await quizFromLocation();
    if (!customQuiz) { showLoadError("quiz.missing"); return; }
    registerQuizTexts(quizOverrides(customQuiz));
    applyStatic();
  }
  // Un jeu sans mode solo se joue d'abord à plusieurs sur le même appareil.
  $("mode").value = info.modes.includes("solo") ? "ai" : "local";
  // Jeu pour un seul joueur (casse-tête) : ni « Contre l'ordinateur » ni « À plusieurs ».
  $("mode-field").hidden = !info.modes.includes("solo") || info.players.max < 2;
  $("players-field").hidden = info.players.min === info.players.max || Boolean(teamsField());
  // Un jeu à niveaux se règle par son niveau : la difficulté n'est pas proposée.
  $("difficulty-field").hidden = info.difficulties.length === 0 || stageCount() > 0;
  $("open-howto").hidden = false;
  $("open-settings").hidden = false;
  $("game-area").hidden = false;
  $("open-room").hidden = !info.modes.includes("online");
  setupSheets();
  $("room-create").onclick = () => hostRoom().catch((error) => roomFailed("host", error));
  $("room-join").onclick = () => { const c = normalizeCode($("room-code").value); if (c) location.search = `?game=${encodeURIComponent(gameId)}&room=${c}&lang=${tr.lang}`; };
  applyStatic();
  $("start").onclick = restart;
  $("pause").onclick = () => (pauseReason === "pause" ? resumeGame() : pauseGame("pause"));
  $("apply").onclick = saveSettings;
  ["players", "difficulty", "theme", "custom"].forEach((id) => { $(id).onchange = settingsChanged; });
  $("stage").onchange = () => { syncTier(); settingsChanged(); };
  $("mode").onchange = () => { syncPlayers(); settingsChanged(); };
  addEventListener("beforeunload", (e) => { if (!leaving && !room && inProgress(game)) e.preventDefault(); });
  // Onglet fermé ou page quittée pendant une salle : les autres sont prévenus comme avec « Quitter ».
  addEventListener("pagehide", () => {
    if (!room) return;
    try { if (room.role === "host") room.api.close?.(); else room.api.leave?.(); } catch { /* salle déjà fermée */ }
  });
  // Retour par le bouton Précédent (page gardée en mémoire) : la salle a été quittée, on recharge.
  addEventListener("pageshow", (e) => { if (e.persisted && room) location.reload(); });
  listenPresenter(document, presenterTarget);
  start();
}

// Horloge de la partie : l'heure réelle moins le temps passé en pause. Les jeux chronométrés
// (chrono ou temps réel, hors salle) démarrent en pause sur l'écran « Prêt ? » : on a le temps
// de lire la règle ; le bouton Pause arrête le chrono et masque le plateau.
let pausedAt = null, pausedTotal = 0, pauseReason = null; // pauseReason : "ready" | "pause" | null
let startedAt = 0; // début de la partie locale (temps de jeu, pauses retirées), pour les étoiles
let hiddenAt = null, hiddenTotal = 0; // onglet caché (heure de la partie) : retiré du temps de jeu
const gameNow = () => (pausedAt ?? Date.now()) - pausedTotal;
globalThis.KZAVO_GAME_NOW = gameNow; // décomptes affichés par les renderers (renderer/realtime.js)
const timed = () => Boolean(!room && game && !game.def.modules.some((m) => m.type === "pause")
  && (realtimeOf(game) || game.def.modules.some((m) => m.type === "timer" && !m.options.off)));
function pauseGame(reason) {
  if (!game || game.status !== "playing") return;
  if (pausedAt === null) pausedAt = Date.now();
  pauseReason = reason;
  clearTimeout(aiTimer);
  aiTimer = null;
  lastKey = null;
  render();
}
function resumeGame() {
  if (pausedAt !== null) { pausedTotal += Date.now() - pausedAt; pausedAt = null; }
  pauseReason = null;
  lastKey = null;
  if (game?.status === "playing") game.tick(gameNow());
  render();
  // Jeu de saisie (Course de frappe) : le champ reprend le focus, sinon les touches sont perdues.
  document.querySelector(".kz-typing-input:not(:disabled)")?.focus({ preventScroll: true });
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden && timed() && !pauseReason) pauseGame("pause");
  if (document.hidden) hiddenAt ??= gameNow();
  else if (hiddenAt !== null) { hiddenTotal += Math.max(0, gameNow() - hiddenAt); hiddenAt = null; }
});

// Jeux en temps réel : la page envoie des tops d'horloge rapprochés et fait jouer l'IA à chaque top.
const realtimeOf = (g) => g?.def.modules.find((m) => m.type === "realtime") ?? null;

function startClock() {
  clearInterval(clock);
  clock = null;
  const rt = realtimeOf(game);
  if (rt) {
    clock = setInterval(() => {
      if (game.status !== "playing" || pauseReason) return;
      game.tick(gameNow());
      for (const p of game.players) {
        if (humans.has(p) || game.status !== "playing") continue;
        const action = chooseAction(game, p);
        if (action) game.dispatch({ ...action, at: gameNow() });
      }
      render();
    }, rt.options.tick);
  } else if (game.def.modules.some((m) => m.type === "timer" || m.impl?.on?.clock)) {
    // Chrono ou règle qui réagit à l'horloge (fin de série de Passe-mots à 0 s…).
    clock = setInterval(() => { if (pauseReason) return; game.tick(gameNow()); render(); }, 250);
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
  pausedAt = null; pausedTotal = 0; pauseReason = null;
  startedAt = gameNow();
  hiddenAt = document.hidden ? startedAt : null; hiddenTotal = 0;
  const options = { players: playersFor(count), difficulty: $("difficulty").value || undefined, stage: currentStage(), seed: Date.now() % 1e6, now: gameNow(), lang: tr.lang };
  try {
    game = registry.create(info.id, { ...options, overrides: overrides() });
  } catch {
    // Réglage impossible (ex. mots perso qui ne conviennent pas à ce jeu) : réglages du jeu.
    game = registry.create(info.id, options);
  }
  humans = new Set($("mode").value === "local" ? game.players : ["p1"]);
  recorded = false;
  celebrated = false;
  $("account-note").hidden = true;
  $("settings-pending").hidden = true;
  updateSummary();
  game.subscribe(() => render());
  if (recentModules().length) {
    // Écrit seulement quand de nouveaux mots sont sortis (pas à chaque top d'horloge).
    const g = game; const lang = options.lang; let last = "";
    g.subscribe(() => { const mark = recentModules().map((m) => m.impl.recent.words(g.state.c[m.id] ?? {})?.length ?? 0).join(); if (mark !== last) { last = mark; rememberWords(g, lang); } });
  }
  startClock();
  globalThis.KZAVO_ERRORS?.info("game.start", [$("mode-field").hidden ? "solo" : $("mode").value, options.difficulty, options.stage && `niveau ${options.stage}`].filter(Boolean).join(" "));
  if (timed()) pauseGame("ready");
  else render();
}

// L'humain qui regarde l'écran : en mode local, le joueur courant ou, quand tout le monde
// joue en même temps (quiz), le premier qui n'a pas encore joué ; sinon p1.
const viewer = () => {
  if (room?.role === "client") return room.api.seat ?? game.players[0];
  if (room?.role === "host") return room.api.seat ?? game.players[0];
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
  if (room?.role === "host") { if (room.api.seat) room.api.act(action); return; }
  if (pauseReason) return;
  const res = game.dispatch({ ...action, at: gameNow() });
  if (!res.ok) {
    $("error").textContent = tr.error(res.error);
    $("error").hidden = false;
  } else {
    $("error").hidden = true;
  }
}

function scheduleAi() {
  if (room || realtimeOf(game) || aiTimer || pauseReason || game.status !== "playing") return;
  const pending = (game.current ? [game.current] : game.players).filter((p) => !humans.has(p) && game.legalActions(p).length);
  if (!pending.length) return;
  aiTimer = setTimeout(() => {
    aiTimer = null;
    if (game.status !== "playing") return;
    const action = chooseAction(game, pending[0]);
    if (action) act(action);
  }, game.current ? 850 : 900 + Math.random() * 1500);
}

// Temps restant du chrono : en salle, d'après l'heure estimée de l'hôte.
function timerText(view) {
  const timer = Object.values(view.modules).find((m) => m.type === "timer" && m.data.deadline !== null);
  if (!timer) return null;
  const remaining = room?.role === "client" ? Math.max(0, timer.data.deadline - room.api.hostNow()) : timer.data.remaining;
  return { text: tr.t("timer.left", { seconds: tr.number(Math.ceil(remaining / 1000)) }), left: Math.max(0, Math.min(1, remaining / timer.data.ms)), low: remaining <= Math.min(10000, timer.data.ms * 0.25) };
}
// Met à jour le chrono affiché (texte, barre, alerte des dernières secondes).
function updateTimer(view) {
  const t = timerText(view);
  const node = $("board").querySelector(".kz-timer");
  if (!t || !node || node.querySelector("[data-until]")) return;
  const label = node.querySelector(".kz-timer-text");
  if (label) {
    label.textContent = t.text;
    node.style.setProperty("--left", String(t.left));
    node.classList.toggle("low", t.low);
  } else node.textContent = t.text;
}

// Écran « Prêt ? » (avant le départ du chrono) ou écran de pause : le plateau est masqué.
function renderGate() {
  const ready = pauseReason === "ready";
  const status = $("status");
  status.textContent = tr.t(ready ? "play.readyStatus" : "play.pausedStatus");
  status.classList.remove("turn", "ended");
  delete status.dataset.owner;
  placeInfo([]);
  $("board").replaceChildren(el("section", { className: "kz-block kz-gate" },
    el("h2", { className: "kz-gate-title", textContent: tr.t(ready ? "play.readyTitle" : "play.pausedTitle") }),
    el("p", { className: "kz-gate-text", textContent: ready ? tr.game(info.id).description : tr.t("play.pausedNote") }),
    el("button", { type: "button", className: "button primary kz-gate-go", textContent: tr.t(ready ? "play.begin" : "play.resume"), onclick: resumeGame })));
  fit();
}
function syncPauseButton() {
  const button = $("pause");
  const show = timed() && game.status === "playing" && pauseReason !== "ready";
  button.hidden = !show;
  button.classList.toggle("paused", pauseReason === "pause");
  $("pause-label").textContent = tr.t(pauseReason === "pause" ? "play.resume" : "play.pause");
}

// Les scores et les lignes de décompte (« Noirs : 2 · Blancs : 2 ») sortent du plateau : dans la
// colonne de gauche sur ordinateur, au-dessus du plateau sur téléphone. Le plateau garde la place.
// Une ligne de décompte faite de parties reliées par « · » (le moteur les joint ainsi) devient,
// dans la colonne, une liste : une ligne par camp, au lieu d'une phrase qui se coupe n'importe où.
function sideLine(node) {
  if (!node.matches("p.kz-line")) return node;
  const parts = node.textContent.split(" · ").filter(Boolean);
  if (parts.length < 2) return node;
  return el("ul", { className: "kz-side-lines" }, parts.map((text) => el("li", { textContent: text })));
}
function placeInfo(nodes) {
  // Un seul joueur (Gemmes, Sudoku…) : sa pastille « Joueur 0 » ne dit rien de plus que la ligne
  // de points du plateau, elle n'est pas affichée.
  for (const node of nodes) if (node?.matches?.("ul.kz-scores") && node.children.length === 1) node.remove();
  const info = nodes.filter((n) => n?.isConnected !== false && n?.matches?.("ul.kz-scores, p.kz-line") && !(n.matches("ul.kz-scores") && n.children.length === 1)).map(sideLine);
  // Décomptes dessinés dans un bloc (Sudoku, Démineur, Gemmes…) : une copie va dans la colonne ;
  // celui du plateau reste masqué (play.css), même quand le bloc se redessine sur place.
  for (const count of nodes.flatMap((n) => (n?.querySelectorAll ? [...n.querySelectorAll(".kz-count")] : []))) info.push(sideLine(el("p", { className: "kz-line", textContent: count.textContent })));
  for (const node of nodes) if (node?.matches?.("p.kz-line") && info.length) node.remove();
  $("side-info").replaceChildren(...info);
  $("side-info").hidden = info.length === 0;
}

function render() {
  if (!game) return;
  syncPauseButton();
  if (pauseReason && game.status === "playing") { renderGate(); return; }
  const me = viewer();
  if (!room && humans.size > 1 && hasSecrets() && game.status === "playing" && game.current && revealedFor !== game.current) {
    lastKey = null;
    const player = nameOf(game.view(me), game.current, tr);
    $("status").textContent = tr.t("play.handoff", { player });
    placeInfo([]);
    $("board").replaceChildren(el("section", { className: "kz-block kz-handoff" },
      el("p", { textContent: tr.t("play.handoffNote") }),
      el("button", { type: "button", className: "button dark", textContent: tr.t("play.ready"), onclick: () => { revealedFor = game.current; render(); } }),
    ));
    return;
  }
  const view = game.view(me);
  const key = boardKey(view);
  if (key === lastKey) {
    updateTimer(view);
    scheduleAi();
    return;
  }
  lastKey = key;
  const shown = room?.role === "host" ? new Set(room.api.seat ? [room.api.seat] : []) : room?.role === "client" ? new Set(room.api.seat ? [room.api.seat] : []) : humans;
  const remote = room ? new Set(game.players.filter((p) => !shown.has(p))) : null;
  const { status, nodes } = renderBoard(game, { tr, viewer: me, humans: shown, onAct: act, remote });
  const sharedTurn = !room && humans.size > 1 && game.status === "playing" && !game.current && game.legalActions(me).length;
  $("status").textContent = stageStatus(sharedTurn ? tr.t("status.turn", { player: nameOf(game.view(me), me, tr) }) : (computerStatus(view) ?? status));
  $("status").classList.toggle("ended", game.status !== "playing");
  // Bannière du tour : la couleur du joueur dont c'est le tour (même couleur que sa pastille de score).
  const turnOf = game.status === "playing" ? (sharedTurn ? me : view.current) : null;
  const turnIndex = turnOf ? view.players.findIndex((p) => p.id === turnOf) : -1;
  $("status").classList.toggle("turn", turnIndex >= 0);
  if (turnIndex >= 0) $("status").dataset.owner = String(turnIndex); else delete $("status").dataset.owner;
  // Jeux à pièces noires et blanches : les pastilles du tour et des scores montrent la pièce.
  const pieces = pieceSet(view);
  if (pieces) document.body.dataset.pieces = pieces; else delete document.body.dataset.pieces;
  // Le plateau est redessiné à chaque coup : la case qui avait le focus clavier le retrouve,
  // dès qu'elle redevient jouable (après le coup de l'ordinateur), sauf si le focus est allé ailleurs.
  const focusables = () => [...$("board").querySelectorAll("button, [tabindex]")];
  if ($("board").contains(document.activeElement)) boardFocus = focusables().indexOf(document.activeElement);
  $("board").replaceChildren(...nodes);
  const lost = !document.activeElement || document.activeElement === document.body;
  if (boardFocus >= 0 && lost) { const next = focusables()[boardFocus]; if (next && !next.disabled) next.focus({ preventScroll: true }); }
  else if (!lost) boardFocus = -1;
  placeInfo(nodes);
  fit();
  updateTimer(view);
  if (game.status === "ended") { celebrateWin(); keepResult(); }
  scheduleAi();
}

// Contre l'ordinateur : phrases à la deuxième personne (« À toi de jouer », « Tu as gagné »)
// plutôt que « Au tour de Joueur ». null : la ligne d'état du rendu convient.
function computerStatus(view) {
  if (room || humans.size !== 1 || !humans.has("p1") || view.players[0]?.nameKey !== "player.you") return null;
  const single = view.players.length === 2;
  if (view.status === "playing") {
    if (view.current === "p1") return tr.t("status.solo");
    if (view.current && single) return tr.t("status.computerTurn");
    return null;
  }
  const { winners = [], draw } = view.result ?? {};
  if (draw || !winners.length) return null;
  if (winners.length === 1 && winners[0] === "p1") return tr.t("result.youWin");
  if (!winners.includes("p1") && single) return tr.t("result.computerWins");
  return null;
}

// ── Pilotage au clavier ou à la télécommande (règles qui déclarent presenterKeys) ──
function presenterTarget() {
  if (!game || room || game.status !== "playing") return null;
  const keys = game.def.modules.map((m) => m.impl?.presenterKeys).find(Boolean);
  if (!keys) return null;
  const me = viewer();
  return { keys, legal: humans.has(me) ? game.legalActions(me) : [], act };
}

// ── Ajustement à l'écran et plein écran (tous les jeux) ──
const immersive = () => $("shell").classList.contains("kz-immersive");
const desktop = () => globalThis.matchMedia?.("(min-width: 960px)").matches;
// La taille du plateau est calculée une fois par partie et par largeur de fenêtre (et par
// hauteur en plein écran), puis gardée : sur téléphone, la barre du navigateur qui apparaît
// au défilement, ou une ligne de texte de plus sous la grille, ne font plus bouger le plateau.
let fitMemo = null;
function fit() {
  const board = $("board");
  if ($("game-area").hidden) return;
  const height = stageHeight(board, { immersive: immersive() });
  const key = [globalThis.innerWidth, immersive(), immersive() ? height : ""].join("|");
  const keep = fitMemo && fitMemo.game === game && fitMemo.key === key ? fitMemo.widths : null;
  const widths = fitBoard(board, height, { shrinkAll: immersive(), widths: keep });
  // Les jeux sans grille grandissent sur ordinateur pour remplir la scène (fit.js).
  const shape = [...board.children].map((c) => c.className).join("|");
  const same = keep && fitMemo.shape === shape;
  // Sur téléphone, rien ne grandit (la largeur limite déjà) mais un plateau trop haut est réduit.
  const zoom = growBoard(board, height, { zoom: same ? fitMemo.zoom : null, max: desktop() ? 1.75 : 1, min: desktop() ? 0.7 : 0.75 });
  fitMemo = { game, key, widths, shape, zoom };
}

// Plein écran : l'API du navigateur quand elle existe, sinon un mode « immersif » qui couvre
// la fenêtre (iPhone). Dans les deux cas, la page ne défile plus : tout tient à l'écran.
function setImmersive(on) {
  $("shell").classList.toggle("kz-immersive", on);
  document.body.classList.toggle("kz-is-immersive", on);
  syncFullscreenLabel();
  fit();
}
function syncFullscreenLabel() {
  // Bouton-icône en haut à droite du plateau : plein écran, puis une croix pour en sortir.
  const label = tr.t(immersive() ? "play.fullscreenExit" : "play.fullscreen");
  const button = $("fullscreen");
  button.setAttribute("aria-label", label);
  button.title = label;
  button.setAttribute("aria-pressed", String(immersive()));
  // L'icône est un SVG dans la page (tracés de styles.css) : contrairement aux icônes masquées,
  // elle reste visible quand le téléphone force un thème sombre.
  button.classList.toggle("is-on", immersive());
}
function setupFullscreen() {
  // Le plein écran prend toute la page de jeu : colonne de gauche et plateau.
  const area = $("shell");
  const button = $("fullscreen");
  button.hidden = false;
  // En plein écran, le bouton est une croix qui en sort, y compris du mode immersif de repli
  // (API refusée) : c'est la seule sortie au doigt, Quitter étant masqué en plein écran.
  button.onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => setImmersive(false));
    else if (immersive()) setImmersive(false);
    else if (!area.requestFullscreen) setImmersive(true);
    else area.requestFullscreen().catch(() => setImmersive(true));
  };
  document.addEventListener("fullscreenchange", () => setImmersive(document.fullscreenElement === area));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && immersive() && !document.fullscreenElement && !$("confirm").open) setImmersive(false);
  });
}

// Dans une salle, les réglages et l'entrée des salles ne servent plus : leurs boutons partent.
function hideSheets() {
  for (const id of ["settings", "room-entry"]) if ($(id).open) $(id).close();
  settingsBefore = null;
  $("open-settings").hidden = true;
  $("open-room").hidden = true;
}

// ── Salle : hôte ──
// En ligne, la bibliothèque Supabase est chargée par auth.js : on l'attend avant d'ouvrir
// le canal, sinon la salle retomberait sur le transport local (même navigateur seulement).
async function transportFor(code) {
  if (!globalThis.KZAVO_CONFIG?.realtimeRooms) return localTransport(code);
  await globalThis.KZAVO_AUTH?.init?.().catch(() => null);
  // Salles en ligne attendues mais bibliothèque Supabase absente (hors ligne, réseau qui la
  // bloque) : le transport local ne relierait que les onglets de ce navigateur, sans le dire.
  const online = supabaseTransport(code);
  if (!online) throw new Error("realtime indisponible");
  return online;
}
const ROOM_WAIT_MS = 12000;
// L'hôte se signale toutes les 2 s avant la partie, toutes les 3 s pendant ; les joueurs toutes les
// 5 s. Sans nouvelles de l'hôte pendant HOST_LOST_MS (page visible), l'invité est prévenu ; si
// l'hôte se manifeste de nouveau (réseau revenu), la partie reprend.
const HOST_LOST_MS = 30000;
let visibleSince = Date.now(); // un téléphone qui revient de veille laisse au réseau le temps de revenir
document.addEventListener("visibilitychange", () => {
  if (document.hidden) return;
  visibleSince = Date.now();
  if (room?.role === "host") room.api.announce();
});

// L'hôte joue dans les jeux à peu de joueurs ; dans un grand quiz, son écran présente.
const hostPlays = () => info.players.max <= 10;
// Profil de cet appareil pour une salle : nom et empreinte du compte connecté (sinon invité).
async function roomProfile() {
  const auth = globalThis.KZAVO_AUTH;
  await auth?.init?.().catch(() => null);
  const user = auth?.user ?? null;
  const guest = guestProfile();
  const account = await accountTag(user?.id).catch(() => null);
  const name = guest.name || user?.name?.split(" ")[0] || tr.t("room.guestName", { n: guest.number });
  return { guest, user, account, name: name.slice(0, 24) };
}

async function hostRoom() {
  const code = makeRoomCode();
  const transport = await transportFor(code);
  if (!transport) { showLoadError("room.unsupported"); return; }
  const me = await roomProfile();
  clearInterval(clock);
  clearTimeout(aiTimer);
  game = null;
  const api = createHost({
    transport,
    code,
    game: info.id,
    createGame: createFromSetup,
    host: { id: `host-${code}`, name: me.name, account: me.account, plays: hostPlays() },
    max: Math.min(info.players.max, MAX_PLAYERS),
    onChange: () => renderRoom(),
  });
  room = { role: "host", api, transport };
  globalThis.KZAVO_ERRORS?.info("room.created", transport.kind);
  applyStatic();
  updateSummary();
  if ($("settings").open) $("settings").close();
  $("open-settings").hidden = true;
  $("start").hidden = true;
  showPreview();
  renderRoom();
  // La fenêtre « Jouer en salle » reste ouverte et montre l'invitation (QR code, code, lien).
  if (!$("room-entry").open) openSheet("room-entry");
  // L'hôte rappelle régulièrement l'état de la salle (nouveaux arrivants).
  let announced = 0;
  clock = setInterval(() => {
    // À l'heure, pas au nombre de tops : un onglet caché ralentit les tops.
    if (Date.now() - announced >= (api.started ? 3000 : 2000)) { announced = Date.now(); api.announce(); }
    if (!api.started) return;
    api.sweep();
    api.tick();
    render();
  }, 250);
}

// En attendant le lancement, la scène garde le plateau du jeu (une partie neuve, qu'on ne
// peut pas toucher) : la salle reste sur la page du jeu, pas sur une page vide.
function showPreview() {
  lastKey = null;
  $("status").textContent = "";
  $("status").classList.remove("turn", "ended");
  placeInfo([]);
  try {
    const count = Math.max(2, info.players.min);
    const preview = createFromSetup({ game: info.id, seed: 1, now: Date.now(), players: Array.from({ length: count }, (_, i) => ({ id: `p${i + 1}` })), lang: tr.lang, overrides: overrides() });
    const { nodes } = renderBoard(preview, { tr, viewer: "p1", humans: new Set(), onAct: () => {}, remote: new Set() });
    $("board").replaceChildren(...nodes.filter((n) => !n?.matches?.("ul.kz-scores, p.kz-line")));
    $("board").inert = true;
    fit();
  } catch { $("board").replaceChildren(); }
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

// Bouton « Copier » : copie le texte et l'annonce un instant (« Copié »).
function copyButton(key, text) {
  const button = el("button", { type: "button", className: "button kz-copy", textContent: tr.t(key) });
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = tr.t("room.copied");
      setTimeout(() => { if (button.isConnected) button.textContent = tr.t(key); }, 1600);
    } catch (error) {
      globalThis.KZAVO_ERRORS?.report("room.copy", error?.message ?? "");
    }
  };
  return button;
}

// Liste des joueurs : l'hôte est marqué, ainsi que « toi » et les joueurs sans compte.
function playerList(list, myId) {
  return el("ul", { className: "kz-room-players" }, list.map((p) => {
    const tags = [p.host && tr.t("room.hostTag"), p.id === myId && tr.t("room.youTag"), !p.member && tr.t("room.noAccount")].filter(Boolean);
    return el("li", { className: p.host ? "host" : "" }, el("strong", { textContent: p.name || tr.t("room.guest") }), tags.length ? el("span", { textContent: tags.join(" · ") }) : null);
  }));
}

const closeRoomButton = () => el("button", { type: "button", className: "button kz-room-leave", textContent: tr.t(room?.role === "host" ? "room.close" : "play.backToGame"), onclick: leaveRoom });
const inviteButton = () => el("button", { type: "button", className: "button", textContent: tr.t("room.invite"), onclick: () => openSheet("room-entry") });

// Salle : une ligne dans la colonne de gauche (code, joueurs, ta place) et, en fin de partie,
// la revanche. « Quitter » devient « Fermer la salle » (hôte) ou « Quitter la salle » (joueur).
function syncQuit() {
  const key = room ? (room.role === "host" ? "room.close" : "room.leave") : "play.quit";
  const label = $("quit").querySelector("span");
  label.dataset.i18n = key;
  label.textContent = tr.t(key);
}
function roomSide(lines, extra = []) {
  const side = $("room-side");
  side.replaceChildren(...lines.map((text) => el("p", { textContent: text })), ...extra);
  side.hidden = false;
}
// Revanche : chacun appuie sur Rejouer ; la partie repart quand tous les joueurs l'ont demandé.
function rematchNodes(api, myId, list) {
  // Joueurs partis : annoncés à tous, et plus de revanche possible.
  const gone = list.filter((p) => p.gone).map((p) => el("p", {}, el("strong", { textContent: tr.t("room.left", { name: p.name || tr.t("room.guest") }) })));
  if (gone.length) return gone;
  if (!game || game.status !== "ended") return [];
  const votes = api.votes ?? [];
  const replay = () => el("button", { type: "button", className: "button dark", textContent: tr.t("win.replay"), onclick: () => api.again() });
  if (votes.includes(myId)) return [el("p", { textContent: tr.t("room.againWait") })];
  const others = votes.map((id) => list.find((p) => p.id === id)?.name || tr.t("room.guest"));
  return [...(others.length ? [el("p", {}, el("strong", { textContent: tr.t("room.wants", { count: others.length, players: others.join(", ") }) }))] : []), replay()];
}

function renderRoom() {
  syncQuit();
  const box = $("room");
  box.hidden = false;
  if (room.role === "host") {
    const api = room.api;
    const list = api.players();
    const myId = `host-${api.code}`;
    $("room-choose").hidden = true;
    $("room-lobby").hidden = false;
    $("open-room").hidden = api.started;
    if (api.started) {
      if (game !== api.game) {
        game = api.game;
        lastKey = null;
        recorded = false;
        celebrated = false;
        document.querySelector(".kz-party")?.remove();
        $("account-note").hidden = true;
        globalThis.KZAVO_ERRORS?.info("game.start", "salle");
        game.subscribe(() => render());
        if ($("room-entry").open) $("room-entry").close();
        $("board").inert = false;
      }
      const you = api.seat ? tr.t("room.you", { player: nameOf(game.view(api.seat), api.seat, tr) }) : tr.t("room.screen");
      roomSide([tr.t("room.hosting", { code: api.code, count: list.length }), you], rematchNodes(api, myId, list));
      box.replaceChildren();
      box.hidden = true;
      $("game-area").hidden = false;
      render();
      return;
    }
    const link = joinLink(api.code);
    // Au moins un invité : avec l'hôte qui joue, deux joueurs (ou le minimum du jeu).
    const enough = list.length >= Math.max(hostPlays() ? 2 : 1, info.players.min);
    const startButton = el("button", { type: "button", className: "button primary", textContent: tr.t("room.start"), disabled: !enough });
    startButton.onclick = () => api.start({ seed: Date.now() % 1e6, lang: tr.lang, difficulty: $("difficulty").value || null, overrides: overrides() });
    $("room-lobby").replaceChildren(
      el("div", { className: "kz-room-join" },
        qrNode(link),
        el("div", { className: "kz-room-codes" },
          el("p", { className: "kz-note", textContent: tr.t("room.how") }),
          el("p", { className: "kz-room-code", textContent: api.code }),
          el("div", { className: "kz-row kz-room-copy" }, copyButton("room.copyCode", api.code), copyButton("room.copyLink", link)),
          el("p", { className: "kz-room-link", textContent: link }))),
      el("p", { className: "kz-line", textContent: tr.t("room.count", { count: list.length, max: tr.number(api.max) }) }),
      playerList(list, myId),
      el("p", { className: "kz-note", textContent: tr.t(enough ? "room.youHost" : "room.needPlayers") }),
      el("p", { className: "kz-note", textContent: tr.t(room.transport.kind === "online" ? "room.online" : "room.localOnly") }),
      el("div", { className: "kz-row kz-room-actions" }, startButton, closeRoomButton()),
    );
    // Sous la fenêtre, sur la page : la salle reste visible même fenêtre fermée.
    roomSide([tr.t("room.waitingHost", { code: api.code, count: list.length })], [inviteButton()]);
    box.replaceChildren();
    box.hidden = true;
    $("game-area").hidden = false;
    return;
  }
  // Joueur.
  const api = room.api;
  if (api.ended || room.lost) {
    if (api.ended) clearInterval(clock); // hôte silencieux : on continue d'écouter, il peut revenir
    const back = el("button", { type: "button", className: "button dark", textContent: tr.t("play.backToGame"), onclick: () => leave(gameUrl()) });
    const why = tr.t(api.ended ? "room.closedByHost" : "room.hostLost");
    if (game) { roomSide([why], [back]); box.replaceChildren(); box.hidden = true; return; }
    box.replaceChildren(el("p", { className: "kz-line", textContent: why }), el("div", { className: "kz-row kz-room-actions" }, back));
    return;
  }
  if (api.refused) {
    // Salle pleine : rien à faire ; même compte que l'hôte ou qu'un joueur : entrer sans compte.
    const full = api.refused === "full";
    box.replaceChildren(
      el("h2", { textContent: tr.t("room.joinTitle", { code: api.code }) }),
      el("p", { className: "kz-line", textContent: tr.t(full ? "room.full" : "room.sameAccount") }),
      el("div", { className: "kz-row kz-room-actions" }, ...[!full && el("button", { type: "button", className: "button primary", textContent: tr.t("room.continueGuest"), onclick: () => joinRoom(api.code, { guestOnly: true, auto: true }) }), closeRoomButton()].filter(Boolean)),
    );
    return;
  }
  if (!api.game) {
    lastKey = null;
    const lobby = api.lobby;
    // replaceChildren écrirait « null » pour un élément absent : on filtre.
    box.replaceChildren(...[
      el("h2", { textContent: tr.t("room.joined", { code: api.code }) }),
      el("p", { className: "kz-line", textContent: lobby ? tr.t("room.waiting", { count: lobby.players.length }) : tr.t(room.silent ? "room.noHost" : "room.connecting") }),
      lobby && playerList(lobby.players, room.profileId),
      lobby && el("p", { className: "kz-note", textContent: tr.t("room.hostStarts") }),
      el("p", { className: "kz-note", textContent: tr.t(room.transport.kind === "online" ? "room.online" : "room.localOnly") }),
      el("div", { className: "kz-row kz-room-actions" }, closeRoomButton()),
    ].filter(Boolean));
    return;
  }
  if (game !== api.game) {
    game = api.game;
    lastKey = null;
    recorded = false;
    celebrated = false;
    document.querySelector(".kz-party")?.remove();
    $("account-note").hidden = true;
    globalThis.KZAVO_ERRORS?.info("game.start", "salle");
    game.subscribe(() => render());
  }
  const list = api.lobby?.players ?? [];
  roomSide([tr.t("room.hosting", { code: api.code, count: list.length || game.players.length }), api.seat ? tr.t("room.you", { player: nameOf(game.view(api.seat), api.seat, tr) }) : tr.t("room.spectator")], api.seat ? rematchNodes(api, room.profileId, list) : []);
  box.replaceChildren();
  box.hidden = true;
  $("game-area").hidden = false;
  render();
}

// ── Salle : joueur ──
// `guestOnly` : entrer sans compte (après un refus « même compte que l'hôte ») ;
// `auto` : sans redemander le nom.
// Salle impossible à ouvrir ou à rejoindre (réseau, bibliothèque Supabase) : message et journal.
function roomFailed(step, error) {
  showLoadError("room.error", `${step} : ${error?.message ?? error ?? ""}`);
}
function joinRoom(code, options) {
  return joinRoomNow(code, options).catch((error) => roomFailed("join", error));
}
async function joinRoomNow(code, { guestOnly = false, auto = false } = {}) {
  try { room?.api.leave?.(); } catch { /* ancienne connexion déjà fermée */ }
  clearInterval(clock);
  // Code tronqué ou mal tapé : on le dit tout de suite, sans attendre un hôte qui n'existe pas.
  if (!isRoomCode(code)) {
    hideSheets();
    $("start").hidden = true;
    $("room").hidden = false;
    $("room").replaceChildren(
      el("h2", { textContent: tr.t("room.joinTitle", { code }) }),
      el("p", { className: "kz-line", textContent: tr.t("room.badCode") }),
      el("div", { className: "kz-row kz-room-actions" }, el("button", { type: "button", className: "button dark", textContent: tr.t("play.backToGame"), onclick: () => leave(gameUrl()) })),
    );
    return;
  }
  const me = await roomProfile();
  const transport = await transportFor(code);
  if (!transport) { showLoadError("room.unsupported"); return; }
  hideSheets();
  $("start").hidden = true;
  const box = $("room");
  box.hidden = false;
  const profile = me.guest;
  const enter = (name) => {
    profile.name = name.trim().slice(0, 24) || tr.t("room.guestName", { n: profile.number });
    saveGuest(profile);
    const account = guestOnly ? null : me.account;
    const api = createClient({
      transport,
      code,
      profile: { id: profile.id, name: profile.name, account },
      restore: (setup, entries) => {
        const g = createFromSetup(setup);
        for (const e of entries) g.dispatch(e);
        return g;
      },
      onChange: () => renderRoom(),
    });
    room = { role: "client", api, transport, profileId: profile.id, silent: false };
    globalThis.KZAVO_ERRORS?.info("room.joined", transport.kind);
    updateSummary();
    // Décompte du chrono à l'heure de l'hôte ; nouvelle annonce si l'hôte n'a pas répondu.
    // Sans réponse après ROOM_WAIT_MS (mauvais code, hôte parti) : on le dit, en continuant d'appeler.
    const asked = Date.now();
    let pinged = 0;
    clock = setInterval(() => {
      if (!api.lobby && !api.game && !api.refused) {
        api.hello();
        if (!room.silent && Date.now() - asked > ROOM_WAIT_MS) {
          room.silent = true;
          globalThis.KZAVO_ERRORS?.report("room.noHost", transport.kind);
          renderRoom();
        }
      }
      if (api.game && Date.now() - pinged >= 5000) { pinged = Date.now(); api.ping(); }
      // L'hôte ne se signale plus (onglet fermé, réseau coupé) : on le dit au lieu d'attendre.
      // Jamais pendant que la page est cachée ni juste après son retour (le réseau se reconnecte).
      const silent = Date.now() - api.heard > HOST_LOST_MS;
      if (api.game && !api.ended && !room.lost && silent && !document.hidden && Date.now() - visibleSince > HOST_LOST_MS) {
        room.lost = true;
        globalThis.KZAVO_ERRORS?.report("room.hostLost", transport.kind);
        renderRoom();
      } else if (room.lost && !silent) {
        room.lost = false;
        renderRoom();
      }
      if (game) render();
    }, 1000);
    renderRoom();
  };
  if (auto) { enter(profile.name || me.name); return; }
  const name = el("input", { maxLength: 24, autocomplete: "nickname", value: profile.name || me.name });
  const go = el("button", { type: "button", className: "button primary", textContent: tr.t("room.enter") });
  const who = me.user && !guestOnly ? tr.t("room.signedAs", { name: me.user.name || tr.t("room.guest") }) : tr.t("room.asGuest");
  box.replaceChildren(
    el("h2", { textContent: tr.t("room.joinTitle", { code }) }),
    el("label", { className: "kz-join" }, el("span", { textContent: tr.t("room.yourName") }), name),
    el("p", { className: "kz-note", textContent: who }),
    el("div", { className: "kz-row kz-room-actions" }, go, closeRoomButton()),
  );
  go.onclick = () => enter(name.value);
}

// Fin de partie : avec un compte Google, les points sont gardés ; sinon, on propose la connexion
// et les points de la partie sont mis de côté sur l'appareil jusqu'à la connexion.
let recorded = false, celebrated = false, accountKey = null;
// Fête de victoire : une fois par partie, quand un joueur de cet appareil gagne (ou, sur
// l'écran de l'hôte d'une salle, quand quelqu'un gagne).
function celebrateWin() {
  if (celebrated) return;
  celebrated = true;
  const { winners = [], draw } = game.view(viewer()).result ?? {};
  const seat = room?.api.seat ?? null;
  const presenting = room?.role === "host" && !seat;
  // Quelqu'un joue sur cet appareil (une place en salle, ou un joueur humain hors salle).
  const playing = room ? Boolean(seat) : humans.size > 0;
  const replayFn = room ? () => room.api.again() : () => $("start").click();
  const quitFn = room ? leaveRoom : () => $("quit").click();
  const plainLabels = { replay: tr.t("win.replay"), quit: tr.t(room ? (room.role === "host" ? "room.close" : "room.leave") : "play.quit"), close: tr.t("win.close") };
  // Égalité, ou partie perdue sans gagnant (mine du Démineur, temps écoulé) : la carte seule,
  // sans fête, avec Rejouer et Quitter.
  if (draw) {
    if (playing || presenting) celebrate({ mood: "draw", title: tr.t("result.draw"), labels: plainLabels, onReplay: replayFn, onQuit: quitFn });
    return;
  }
  if (!winners.length) {
    if (playing) celebrate({ mood: "lost", title: tr.t("result.lost"), labels: plainLabels, onReplay: replayFn, onQuit: quitFn });
    return;
  }
  const mine = presenting ? true : room ? winners.includes(seat) : winners.some((w) => humans.has(w));
  if (!mine) {
    if (playing) celebrate({ mood: "lost", title: tr.t("result.lost"), labels: plainLabels, onReplay: replayFn, onQuit: quitFn });
    return;
  }
  // Carte de victoire : titre du message de fin, étoiles de la qualité de la victoire, Rejouer, Quitter.
  const winner = seat ?? winners.find((w) => humans.has(w)) ?? winners[0];
  const time = globalThis.KZAVO_FACTORY?.games?.find((g) => g.factory === gameId)?.time;
  const stars = rateWin(game.view(viewer()), winner, { seconds: startedAt ? (playedMs({ now: gameNow(), startedAt, hiddenTotal, hiddenAt }) ?? gameNow() - startedAt) / 1000 : undefined, time });
  // Jeu à niveaux : le niveau réussi est gardé, le suivant se débloque et se lance d'un appui.
  const stage = room ? null : game.def.stage;
  // En salle, le gagnant lit « Tu as gagné ! » (son propre nom serait moins clair).
  let title = seat ? tr.t("result.youWin") : $("status").textContent || tr.t("result.youWin"), onNext = null;
  if (stage) {
    saveStage(stage, stars);
    syncStages();
    updateSummary();
    const last = stage >= stageCount();
    title = tr.t(last ? "win.allStages" : "win.stageDone", { n: tr.number(stage) });
    if (!last) onNext = () => { $("stage").value = String(stage + 1); syncTier(); updateSummary(); start(); };
  }
  celebrate({
    title,
    stars,
    onNext,
    labels: { ...plainLabels, next: tr.t("win.nextStage"), stars: tr.t("win.stars", { count: stars }) },
    // En salle, Rejouer propose la revanche aux autres joueurs ; Quitter quitte la salle (avec confirmation).
    onReplay: replayFn,
    onQuit: quitFn,
  });
}
const auth = globalThis.KZAVO_AUTH;
function showAccount(key, withButton = false) {
  accountKey = key;
  $("account-text").textContent = tr.t(key);
  $("account-signin").hidden = !withButton;
  $("account-note").hidden = false;
}
const progress = createProgress();
function keepResult() {
  if (recorded || (room?.role === "host" && !room.api.seat)) return;
  recorded = true;
  const player = room ? room.api.seat : "p1";
  if (!player) return;
  const summary = summarizeResult(game, player, { humans: room ? 1 : humans.size });
  if (!summary) return;
  // Progression de l'appareil (core/progress.js), pour tous les jeux, connecté ou non.
  // Niveau joué (pas celui choisi depuis dans les réglages) ; durée bornée à 24 h comme la table.
  summary.stage = game.def?.stage ?? null;
  summary.durationMs = room ? null : playedMs({ now: gameNow(), startedAt, hiddenTotal, hiddenAt });
  // À plusieurs sur l'appareil, le score de la place 1 n'est pas celui du joueur : pas de record.
  progress.record(!room && humans.size > 1 ? { ...summary, score: null } : summary);
  globalThis.KZAVO_ERRORS?.info("game.end", [summary.outcome, room ? "salle" : null].filter(Boolean).join(" "));
  if (!auth?.configured) return;
  if (!auth.user) { keepPending(summary); showAccount("auth.keepPoints", true); return; }
  // Refus passager (réseau, limite de débit) : les points sont mis de côté pour plus tard.
  auth.recordResult(summary).then(() => showAccount("auth.saved"), (error) => { if (!refusedForGood(error)) keepPending(summary); saveFailed(error); });
}
// Points mis de côté avant la connexion : enregistrés dès que le joueur est connecté.
function recordPending() {
  if (!auth?.configured || !auth.onChange) return;
  auth.onChange((user) => {
    if (!user) return;
    const list = takePending();
    if (!list.length) return;
    // Un résultat refusé pour une raison passagère (réseau, serveur) est remis de côté pour la
    // prochaine connexion ; un résultat que la base refusera toujours (invalide, contrainte) est
    // abandonné après une trace, sinon il reviendrait à chaque connexion.
    Promise.allSettled(list.map((s) => auth.recordResult(s))).then((results) => {
      const failed = results.filter((r) => r.status === "rejected");
      results.forEach((r, i) => { if (r.status === "rejected" && !refusedForGood(r.reason)) keepPending(list[i]); });
      if (failed.length) saveFailed(failed[0].reason); else showAccount("auth.saved");
    });
  });
}
// Points non enregistrés dans le compte (réseau, quota) : message au joueur et trace dans le journal.
function saveFailed(error) {
  globalThis.KZAVO_ERRORS?.report("auth.saveError", error?.message ?? "");
  showAccount("auth.saveError");
}
$("account-signin").onclick = () => auth?.signInWithGoogle().catch((error) => {
  globalThis.KZAVO_ERRORS?.report("auth.signin", error?.message ?? "");
  showAccount("auth.saveError");
});

boot();
