// Atelier de création de jeux : description libre → jeu validé, modifiable et jouable.
// Toute la fabrique tourne dans le navigateur, sans réseau payant : l'analyse est locale et
// déterministe. Une passerelle IA distante n'est utilisée que si elle est configurée, active,
// et que l'utilisateur coche la case. La clé OpenAI ne passe jamais par ici.
// Aucun texte n'est écrit ici : tout vient de factory/locales via le traducteur.
import { GameRegistry } from "../factory/registry.js";
import { chooseAction } from "../components/ai.js";
import { el, renderBoard } from "../renderer/dom.js";
import { ComponentLibrary } from "../library/registry.js";
import { buildGame, checkDraft, updateDraft, previewRegistry, routerAnalyzerFor } from "./studio-core.js";
import { validateGame } from "../builder/validate.js";
globalThis.KZAVO_BOOTED = true; // tous les modules sont chargés (ui/errors.js le vérifie)
// Données des jeux : le navigateur demande au serveur si le fichier a changé (cache de GitHub Pages).
const FRESH = { cache: "no-cache" };

const $ = (id) => document.getElementById(id);
const STORE = "kzavo:studio:drafts";
const MAX_SAVED = 20;
const params = new URLSearchParams(location.search);
const base = new GameRegistry();
const library = new ComponentLibrary();
const savedLang = () => { try { return localStorage.getItem("kzavo:locale"); } catch { return null; } };
const browserLang = () => (navigator.languages || [navigator.language]).map((c) => String(c || "").slice(0, 2).toLowerCase()).find((c) => Object.hasOwn(base.locales, c));
let tr = base.translator(params.get("lang") || savedLang() || browserLang() || "fr");

const templates = new Map();
const content = {};
let result = null, draft = null, preview = null, game = null, aiTimer = null, clock = null, analyzer = null, remoteReady = false;

// ── Textes ───────────────────────────────────────────────────────────────────
// Paramètres d'une décision : une valeur qui a un libellé (oui/non, stratégie) est traduite.
const label = (item) => {
  const p = Object.fromEntries(Object.entries(item.params ?? {}).map(([k, v]) => {
    const key = `decision.value.${k}.${v}`;
    if (k === "game") return [k, tr.game(v).name]; // gabarit : nom du jeu dans la langue choisie
    return [k, tr.has(key) || base.locales.fr.strings[key] ? tr.t(key) : typeof v === "number" && k !== "count" ? tr.number(v) : v]; // count : nombre brut, pour le pluriel
  }));
  return tr.t(item.key, p);
};
const featureName = (id) => tr.t(`feature.${id}`);
const li = (text, className) => el("li", { textContent: text, ...(className ? { className } : {}) });

function applyStatic() {
  document.documentElement.lang = tr.lang;
  document.documentElement.dir = tr.dir;
  // Choix de la langue compact (« FR »), comme sur la page de jeu et le quiz.
  $("language-code").textContent = tr.lang.toUpperCase();
  document.querySelectorAll("[data-i18n]").forEach((n) => { n.textContent = tr.t(n.dataset.i18n); });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((n) => n.setAttribute("aria-label", tr.t(n.dataset.i18nAriaLabel)));
  const query = `?lang=${encodeURIComponent(tr.lang)}`;
  $("home-link").href = `../../${query}#accueil`;
  $("back-link").href = `../../${query}#jeux`;
  document.title = `${tr.t("studio.title")} — KZAVO`;
  $("remote-note").hidden = remoteReady;
  if (result) showResult();
  renderSaved();
  renderAccount();
  renderPreview();
}

// ── Compte Google : jeux créés gardés en ligne (revalidés à la lecture) ──────────
const auth = globalThis.KZAVO_AUTH;
let accountDrafts = [];
async function refreshAccount() {
  accountDrafts = auth?.user ? await auth.listDrafts().catch(() => []) : [];
  renderAccount();
}
function renderAccount() {
  const signedIn = Boolean(auth?.user);
  $("save-account").hidden = !signedIn;
  $("account-signin-box").hidden = !auth?.configured || signedIn;
  $("account-box").hidden = !signedIn;
  const valid = accountDrafts.filter((row) => checkDraft(row.draft).length === 0);
  $("account-saved").replaceChildren(...(valid.length ? valid.map((row) => el("li", { className: "st-saved-item" },
    el("span", { textContent: tr.t("studio.savedAt", { name: row.draft.texts[tr.lang]?.name ?? row.draft.texts[row.draft.sourceLang].name, date: new Date(row.updated_at).toLocaleString(tr.lang) }) }),
    el("button", { type: "button", className: "chip", textContent: tr.t("studio.load"), onclick: () => openDraft(row.draft) }),
    el("button", { type: "button", className: "chip", textContent: tr.t("studio.delete"), onclick: () => auth.deleteDraft(row.id).then(refreshAccount, () => {}) }),
  )) : [li(tr.t("studio.savedEmpty"))]));
}
async function saveToAccount() {
  if (!draft || !auth?.user) return;
  draft = updateDraft(draft, { texts: editedTexts() });
  try {
    await auth.saveDraft(draft);
    $("save-note").textContent = tr.t("studio.savedAccount");
    refreshAccount();
  } catch (error) {
    globalThis.KZAVO_ERRORS?.report("auth.saveError", `brouillon : ${error?.message ?? ""}`);
    $("save-note").textContent = tr.t("auth.saveError");
  }
  $("save-note").hidden = false;
}

// ── IA : analyse locale, passerelle distante seulement si configurée et active ──
function gatewayUrl() {
  // En local (npm run dev), toujours le serveur de développement : la passerelle en ligne
  // n'accepte que l'adresse du site publié.
  if (["localhost", "127.0.0.1"].includes(location.hostname)) return "/api/ai";
  return globalThis.KZAVO_CONFIG?.aiGatewayUrl?.trim() || null;
}

async function setupAI() {
  const url = gatewayUrl();
  const built = await routerAnalyzerFor({ url, getToken: async () => window.kzavoSession?.accessToken ?? null });
  analyzer = built.analyzer;
  remoteReady = built.remoteReady;
  $("use-remote").disabled = !remoteReady;
  $("remote-note").hidden = remoteReady;
}

// ── Création ─────────────────────────────────────────────────────────────────
async function build() {
  $("build-error").hidden = true;
  const text = $("description").value;
  $("build").disabled = true;
  $("build").textContent = tr.t("studio.building");
  try {
    const run = analyzer && $("use-remote").checked ? analyzer.remote : analyzer?.local;
    result = await buildGame(text, { library, templates: (id) => templates.get(id), content, lang: tr.lang, ...(run ? { analyzer: run } : {}) });
    if (result.problem && !result.brief) {
      $("build-error").textContent = tr.t(result.problem.key, result.problem.params);
      $("build-error").hidden = false;
      result = null;
      $("result").hidden = true;
      return;
    }
    draft = result.draft;
    showResult();
    startPreview();
  } catch (error) {
    // Une erreur sans clé n'est pas une description mal comprise : c'est une panne (passerelle IA, bogue).
    if (!error?.key) globalThis.KZAVO_ERRORS?.report("studio.buildError", error?.message ?? "");
    $("build-error").textContent = tr.t(error?.key ?? "builder.noFamily");
    $("build-error").hidden = false;
  } finally {
    $("build").disabled = false;
    $("build").textContent = tr.t("studio.build");
  }
}

function showResult() {
  const r = result;
  $("result").hidden = false;
  const status = r.ok ? "studio.status.ok" : r.draft ? "studio.status.issues" : "studio.status.incomplete";
  $("result-status").textContent = tr.t(status);
  $("result-status").classList.toggle("ended", !r.ok);
  const cost = r.costUsd ? `${tr.number(Number(r.costUsd.toFixed(4)))} $` : tr.t("studio.free");
  $("result-engine").textContent = tr.t("studio.engine", { engine: tr.t(`studio.engine.${r.engine ?? "deterministic"}`), cost });
  $("features").replaceChildren(...(r.brief?.features ?? []).map((f) => li(featureName(f))));
  const entries = draft ? [...draft.config.components, ...(draft.config.rules ?? [])] : [];
  $("components").replaceChildren(...entries.map((e) => {
    const m = library.get(e.type);
    return el("li", {}, el("code", { textContent: e.type }), document.createTextNode(` — ${m ? tr.t(m.summary) : ""}`));
  }));
  $("decisions").replaceChildren(...(r.decisions ?? []).map((d) => li(label(d))));
  $("missing").replaceChildren(...(r.missing?.length ? r.missing.map((f) => li(featureName(f), "st-warn")) : [li(tr.t("studio.noMissing"))]));
  $("not-integrated-box").hidden = !r.notIntegrated?.length;
  $("not-integrated").replaceChildren(...(r.notIntegrated ?? []).map((f) => li(featureName(f))));
  $("proposals-box").hidden = !r.proposals?.length;
  $("proposals").replaceChildren(...(r.proposals ?? []).map((p) => li(tr.t("studio.proposalLine", { feature: featureName(p.feature), type: p.suggested.type }))));
  showValidation(r.validation);
  showEditor();
}

function showValidation(v) {
  if (!v) return $("validation").replaceChildren();
  const items = [...v.errors.map((e) => ({ ...e, level: "st-error" })), ...v.warnings.map((e) => ({ ...e, level: "st-warn" }))];
  const runs = v.simulation?.length ?? 0;
  $("validation").replaceChildren(
    ...(items.length ? items.map((e) => li(`${tr.t(`studio.stage.${e.stage}`)} · ${tr.t(e.key, e.params ?? {})}${e.path ? ` (${e.path})` : ""}`, e.level)) : [li(tr.t("studio.noProblems"))]),
    ...(runs ? [li(tr.t("studio.simulation", { ended: tr.number(v.simulation.filter((s) => s.ended).length), runs: tr.number(runs) }))] : []),
  );
}

// ── Édition, sauvegarde ──────────────────────────────────────────────────────
function showEditor() {
  $("editor").hidden = !draft;
  if (!draft) return;
  const texts = draft.texts[draft.sourceLang];
  $("draft-name").value = texts.name;
  $("draft-desc").value = texts.description;
  $("draft-json").value = JSON.stringify(draft.config, null, 2);
  $("translate-note").textContent = draft.needsTranslation.length ? tr.t("studio.translate", { langs: tr.list(draft.needsTranslation.map((l) => base.locales[l].language)) }) : "";
  $("edit-error").hidden = true;
}

// Les textes saisis vont dans la langue de l'auteur, et en attendant dans les autres.
function editedTexts() {
  const entry = { name: $("draft-name").value.trim().slice(0, 60) || draft.texts[draft.sourceLang].name, description: $("draft-desc").value.trim().slice(0, 400) };
  return Object.fromEntries(Object.keys(draft.texts).map((l) => [l, draft.needsTranslation.includes(l) || l === draft.sourceLang ? { ...entry } : draft.texts[l]]));
}

function apply() {
  let config;
  try { config = JSON.parse($("draft-json").value); } catch {
    $("edit-error").textContent = tr.t("studio.invalidJson");
    $("edit-error").hidden = false;
    return;
  }
  // La configuration modifiée repasse par toute la validation : schéma, briques, simulation.
  const next = updateDraft(draft, { config, texts: editedTexts() });
  const validation = validateGame(config, { library, content, lang: draft.sourceLang });
  result = { ...result, ok: validation.ok, validation, draft: validation.ok ? next : result.draft };
  if (validation.ok) draft = next;
  showResult();
  if (!validation.ok) {
    // On garde la saisie de l'utilisateur pour qu'il corrige.
    $("draft-json").value = JSON.stringify(config, null, 2);
    $("edit-error").textContent = tr.t("studio.status.issues");
    $("edit-error").hidden = false;
    return;
  }
  startPreview();
}

function readSaved() {
  try {
    const list = JSON.parse(localStorage.getItem(STORE) || "[]");
    // Une sauvegarde relue est revalidée : une entrée abîmée est ignorée.
    return Array.isArray(list) ? list.filter((d) => checkDraft(d).length === 0) : [];
  } catch { return []; }
}

function writeSaved(list) {
  try { localStorage.setItem(STORE, JSON.stringify(list.slice(0, MAX_SAVED))); return true; } catch { return false; }
}

function save() {
  if (!draft) return;
  draft = updateDraft(draft, { texts: editedTexts() });
  const list = readSaved().filter((d) => d.config.id !== draft.config.id);
  const ok = writeSaved([draft, ...list]);
  $("save-note").textContent = ok ? tr.t("studio.savedOk") : tr.t("play.loadError");
  $("save-note").hidden = false;
  renderSaved();
}

function download(name, data) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  const a = el("a", { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function renderSaved() {
  const list = readSaved();
  $("saved").replaceChildren(...(list.length ? list.map((d) => el("li", { className: "st-saved-item" },
    el("span", { textContent: tr.t("studio.savedAt", { name: d.texts[tr.lang]?.name ?? d.texts[d.sourceLang].name, date: new Date(d.updatedAt).toLocaleString(tr.lang) }) }),
    el("button", { type: "button", className: "chip", textContent: tr.t("studio.load"), onclick: () => openDraft(d) }),
    el("button", { type: "button", className: "chip", textContent: tr.t("studio.delete"), onclick: () => { writeSaved(readSaved().filter((x) => x.config.id !== d.config.id)); renderSaved(); } }),
  )) : [li(tr.t("studio.savedEmpty"))]));
}

function openDraft(d) {
  if (checkDraft(d).length) {
    $("import-error").textContent = tr.t("studio.importError");
    $("import-error").hidden = false;
    return;
  }
  $("import-error").hidden = true;
  draft = structuredClone(d);
  const validation = validateGame(draft.config, { library, content, lang: draft.sourceLang });
  result = { ok: validation.ok, engine: "deterministic", costUsd: 0, brief: draft.brief, decisions: [], missing: [], notIntegrated: [], proposals: [], validation, draft };
  showResult();
  startPreview();
  $("result").scrollIntoView?.({ block: "start" });
}

async function importFile(file) {
  try {
    if (!file || file.size > 200_000) throw new Error("size");
    openDraft(JSON.parse(await file.text()));
  } catch {
    $("import-error").textContent = tr.t("studio.importError");
    $("import-error").hidden = false;
  }
}

// ── Prévisualisation jouable : le moteur habituel, p1 humain, les autres à l'ordinateur ──
function startPreview() {
  clearInterval(clock);
  clearTimeout(aiTimer);
  aiTimer = null;
  game = null;
  $("preview").hidden = true;
  if (!draft || !result?.ok) return;
  try {
    preview = previewRegistry(draft, { content });
    const id = draft.config.id;
    const players = Math.max(draft.config.players.min, Math.min(2, draft.config.players.max));
    game = preview.create(id, { players, seed: Date.now() % 1e6, now: Date.now(), lang: tr.lang });
  } catch {
    return;
  }
  $("preview").hidden = false;
  $("error").hidden = true;
  game.subscribe(() => renderPreview());
  if (game.def.modules.some((m) => m.type === "timer")) clock = setInterval(() => { game.tick(Date.now()); renderPreview(); }, 500);
  renderPreview();
}

function act(action) {
  const res = game.dispatch({ ...action, at: Date.now() });
  $("error").hidden = res.ok;
  if (!res.ok) $("error").textContent = tr.error(res.error);
}

function scheduleAi() {
  if (aiTimer || game.status !== "playing") return;
  const pending = (game.current ? [game.current] : game.players).filter((p) => p !== "p1" && game.legalActions(p).length);
  if (!pending.length) return;
  aiTimer = setTimeout(() => {
    aiTimer = null;
    if (game.status !== "playing") return;
    const action = chooseAction(game, pending[0]);
    if (action) act(action);
  }, 600);
}

function renderPreview() {
  if (!game || !preview) return;
  const ptr = preview.translator(tr.lang);
  const { status, nodes } = renderBoard(game, { tr: ptr, viewer: "p1", humans: new Set(["p1"]), onAct: act });
  $("status").textContent = status;
  $("status").classList.toggle("ended", game.status !== "playing");
  $("board").replaceChildren(...nodes);
  scheduleAi();
}

// ── Démarrage ────────────────────────────────────────────────────────────────
async function loadFactory() {
  const manifest = await (await fetch("../games/manifest.json", FRESH)).json();
  // Gabarits : les jeux validés servent de point de départ (aucun code n'est chargé).
  await Promise.all(manifest.games.map(async (id) => { templates.set(id, await (await fetch(`../games/${id}.json`, FRESH)).json()); }));
  await Promise.all(manifest.content.map(async (id) => { content[id] = await (await fetch(`../content/${id}.json`, FRESH)).json(); }));
}

async function boot() {
  $("lang").replaceChildren(...Object.entries(base.locales).map(([code, cat]) => el("option", { value: code, lang: code, textContent: cat.language })));
  $("lang").value = tr.lang;
  $("lang").onchange = () => {
    tr = base.translator($("lang").value);
    try { localStorage.setItem("kzavo:locale", tr.lang); } catch { /* stockage indisponible */ }
    try { const url = new URL(location.href); url.searchParams.set("lang", tr.lang); history.replaceState(null, "", url); } catch { /* adresse inchangée */ }
    applyStatic();
  };
  document.querySelectorAll("[data-example]").forEach((b) => { b.onclick = () => { $("description").value = tr.t(`studio.example.${b.dataset.example}`); }; });
  $("build").onclick = build;
  $("apply").onclick = apply;
  $("save").onclick = save;
  $("export").onclick = () => draft && download(`${draft.config.id}.draft.json`, updateDraft(draft, { texts: editedTexts() }));
  $("export-proposals").onclick = () => result?.proposals?.length && download(`${draft?.config.id ?? "propositions"}.proposals.json`, result.proposals);
  $("restart").onclick = startPreview;
  $("save-account").onclick = saveToAccount;
  $("account-signin").onclick = () => auth?.signInWithGoogle().catch((error) => globalThis.KZAVO_ERRORS?.report("auth.signin", error?.message ?? ""));
  auth?.onChange(() => refreshAccount());
  auth?.init().then(refreshAccount);
  $("import").onchange = (e) => importFile(e.target.files?.[0]);
  applyStatic();
  try {
    await loadFactory();
  } catch {
    globalThis.KZAVO_ERRORS?.report("studio.loadError");
    $("load-error").textContent = tr.t("play.loadError");
    $("load-error").hidden = false;
    $("build").disabled = true;
    return;
  }
  await setupAI().catch((error) => { analyzer = null; globalThis.KZAVO_ERRORS?.report("studio.aiSetup", error?.message ?? ""); });
}

boot();
