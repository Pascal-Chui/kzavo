// Créer un quiz avec l'IA : demande tapée ou dictée → quiz vérifié, rangé sur l'appareil,
// jouable et partageable par lien. L'IA n'est appelée que par la passerelle KZAVO (serveur
// local en développement, Supabase Edge Function en ligne) : la clé OpenAI ne passe jamais par
// le navigateur. Jouer un quiz ne coûte rien. Aucun texte n'est écrit ici : tout vient de
// factory/locales via le traducteur.
import { GameRegistry } from "../factory/registry.js";
import { el } from "../renderer/dom.js";
import { createGatewayProvider } from "../ai/providers/remote.js";
import { isQuiz, listQuizzes, saveQuiz, deleteQuiz, shareUrl } from "../ui/quiz-store.js";
import { askConfirm } from "../ui/confirm.js";
globalThis.KZAVO_BOOTED = true; // tous les modules sont chargés (ui/errors.js le vérifie)

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const registry = new GameRegistry();
const savedLang = () => { try { return localStorage.getItem("kzavo:locale"); } catch { return null; } };
const browserLang = () => (navigator.languages || [navigator.language]).map((c) => String(c || "").slice(0, 2).toLowerCase()).find((c) => Object.hasOwn(registry.locales, c));
let tr = registry.translator(params.get("lang") || savedLang() || browserLang() || "fr");
let quiz = null, savedId = null, busy = false;

const auth = globalThis.KZAVO_AUTH;
const PLAY = new URL("../play/", location.href).href;

// Passerelle : configurée dans config.js (en ligne), sinon serveur local de développement.
function gatewayUrl() {
  // En local (npm run dev), toujours le serveur de développement : la passerelle en ligne
  // n'accepte que l'adresse du site publié.
  if (["localhost", "127.0.0.1"].includes(location.hostname)) return "/api/ai";
  return globalThis.KZAVO_CONFIG?.aiGatewayUrl?.trim() || null;
}
const online = () => Boolean(gatewayUrl()) && gatewayUrl() !== "/api/ai";
const gateway = createGatewayProvider({ url: gatewayUrl(), getToken: async () => globalThis.kzavoSession?.accessToken ?? null, timeoutMs: 140000 }); // la passerelle s'arrête d'elle-même avant 125 s

const show = (id, key, params) => { const n = $(id); n.hidden = !key; if (key) n.textContent = tr.t(key, params); };

function applyStatic() {
  $("language-code").textContent = tr.lang.toUpperCase();
  document.documentElement.lang = tr.lang;
  document.documentElement.dir = tr.dir;
  document.querySelectorAll("[data-i18n]").forEach((n) => { n.textContent = tr.t(n.dataset.i18n); });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((n) => n.setAttribute("aria-label", tr.t(n.dataset.i18nAriaLabel)));
  const query = `?lang=${encodeURIComponent(tr.lang)}`;
  $("home-link").href = `../../${query}#accueil`;
  $("back-link").href = `../../${query}#jeux`;
  document.title = `${tr.t("quiz.title")} — KZAVO`;
  syncMic();
  renderAccess();
  renderResult();
  renderSaved();
}

// ── Accès : la création en ligne demande un compte (quota par personne) ──
function renderAccess() {
  const url = gatewayUrl();
  $("offline").hidden = Boolean(url);
  const needsAccount = online() && auth?.configured && !auth.user;
  $("signin-box").hidden = !needsAccount;
  $("create").disabled = busy || !url || needsAccount;
}
$("signin").onclick = () => auth?.signInWithGoogle().catch((error) => { globalThis.KZAVO_ERRORS?.report("auth.signin", error?.message ?? ""); show("error", "quiz.unreachable"); });

// ── Dictée (reconnaissance vocale du navigateur, gratuite) ──
const Speech = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
const SPEECH_LANG = { fr: "fr-FR", en: "en-US", es: "es-ES", pt: "pt-BR", it: "it-IT" };
let recognizer = null, listening = false, before = "";
function syncMic() {
  $("mic").hidden = !Speech;
  $("mic").setAttribute("aria-pressed", String(listening));
  $("mic-label").textContent = tr.t(listening ? "quiz.stopDictate" : "quiz.dictate");
}
function startDictation() {
  recognizer = new Speech();
  recognizer.lang = SPEECH_LANG[tr.lang] ?? "fr-FR";
  recognizer.continuous = true;
  recognizer.interimResults = true;
  before = $("request").value.trim();
  recognizer.onresult = (e) => {
    const heard = Array.from(e.results, (r) => r[0].transcript).join(" ").trim();
    $("request").value = [before, heard].filter(Boolean).join(" ").slice(0, 1500);
  };
  recognizer.onerror = () => show("mic-status", "quiz.micError");
  recognizer.onend = () => { listening = false; syncMic(); if (!$("mic-status").textContent || $("mic-status").textContent === tr.t("quiz.dictating")) show("mic-status", null); };
  recognizer.start();
  listening = true;
  show("mic-status", "quiz.dictating");
  syncMic();
}
$("mic").onclick = () => {
  if (listening) { recognizer?.stop(); return; }
  try { startDictation(); } catch { show("mic-status", "quiz.micError"); }
};

// ── Création ──
const ERRORS = { disabled: "quiz.offline", not_configured: "quiz.offline", unauthorized: "quiz.forbidden", forbidden: "quiz.forbidden", rate_limited: "ai.rateLimited", budget_exceeded: "quiz.budget", unavailable: "quiz.unreachable", timeout: "quiz.unreachable" };
$("create").onclick = async () => {
  const request = $("request").value.trim();
  show("error", null);
  if (request.length < 10) { show("error", "quiz.tooShort"); $("request").focus(); return; }
  if (listening) recognizer?.stop();
  busy = true;
  renderAccess();
  show("status", "quiz.creating");
  try {
    const kind = $("kind").value;
    const { output } = await gateway.run("quiz.create", { request, kind, count: Number($("count").value), lang: tr.lang, difficulty: $("difficulty").value });
    const made = { ...output, kind, lang: tr.lang };
    if (!isQuiz(made)) throw Object.assign(new Error("invalid"), { code: "invalid_output" });
    quiz = made;
    savedId = saveQuiz(quiz);
    renderResult();
    renderSaved();
    $("result").scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    // Le code de l'erreur est montré au joueur et journalisé (jamais le texte de sa demande).
    const key = ERRORS[error.code] ?? "quiz.invalid";
    const code = error.code ? `${key} · ${error.code}` : key;
    globalThis.KZAVO_ERRORS?.report(key, error.code ?? "");
    show("error", key);
    $("error").textContent += ` ${tr.t("errors.code", { code })}`;
  } finally {
    busy = false;
    show("status", null);
    renderAccess();
  }
};

// ── Aperçu et actions ──
function renderResult() {
  $("result").hidden = !quiz;
  if (!quiz) return;
  $("result-title").textContent = quiz.title;
  $("items").replaceChildren(...quiz.items.map((item) => el("li", {},
    el("p", { className: "qm-q", textContent: item.q }),
    item.clues.length ? el("ol", { className: "qm-clues" }, item.clues.map((c) => el("li", { textContent: c }))) : null,
    el("ul", { className: "qm-choices", ariaLabel: tr.t("quiz.choices") }, item.choices.map((c, i) => el("li", { className: i === item.answer ? "ok" : "", textContent: i === item.answer ? tr.t("quiz.answer", { answer: c }) : c }))),
  )));
  $("play").href = `${PLAY}?game=quiz-perso&lang=${encodeURIComponent(quiz.lang)}&quiz=${encodeURIComponent(savedId ?? "")}`;
}
$("save").onclick = () => {
  if (!quiz) return;
  savedId = saveQuiz(quiz, savedId ?? undefined);
  show("result-status", savedId ? "quiz.saved" : "quiz.saveError");
  renderSaved();
};
async function copyLink(target) {
  const url = await shareUrl(target, PLAY);
  try { await navigator.clipboard.writeText(url); show("result-status", "quiz.copied"); }
  catch { window.prompt(tr.t("quiz.share"), url); }
}
$("share").onclick = () => quiz && copyLink(quiz);

// ── Mes quiz (rangés sur cet appareil) ──
function renderSaved() {
  const list = listQuizzes();
  $("saved-empty").hidden = list.length > 0;
  $("saved").replaceChildren(...list.map((entry) => el("li", {},
    el("span", {}, el("span", { className: "qm-saved-name", textContent: entry.quiz.title }), " ", el("span", { className: "kz-note", textContent: tr.t("quiz.items", { count: entry.quiz.items.length }) })),
    el("span", { className: "kz-row" },
      el("a", { className: "button primary", href: `${PLAY}?game=quiz-perso&lang=${encodeURIComponent(entry.quiz.lang)}&quiz=${encodeURIComponent(entry.id)}`, textContent: tr.t("quiz.play") }),
      el("button", { type: "button", className: "button", textContent: tr.t("quiz.open"), onclick: () => { quiz = entry.quiz; savedId = entry.id; renderResult(); $("result").scrollIntoView({ behavior: "smooth" }); } }),
      el("button", { type: "button", className: "button", textContent: tr.t("quiz.share"), onclick: () => copyLink(entry.quiz) }),
      el("button", { type: "button", className: "button", textContent: tr.t("quiz.delete"), onclick: async () => {
        const ok = await askConfirm($("confirm"), { text: tr.t("quiz.confirmDelete", { title: entry.quiz.title }), ok: tr.t("quiz.delete"), cancel: tr.t("play.confirm.cancel") });
        if (!ok) return;
        deleteQuiz(entry.id);
        if (savedId === entry.id) { quiz = null; savedId = null; renderResult(); }
        renderSaved();
      } })),
  )));
}

// ── Langue ──
$("lang").replaceChildren(...Object.entries(registry.locales).map(([code, cat]) => el("option", { value: code, lang: code, textContent: cat.language })));
$("lang").value = tr.lang;
$("lang").onchange = () => {
  tr = registry.translator($("lang").value);
  try { localStorage.setItem("kzavo:locale", tr.lang); } catch { /* stockage indisponible */ }
  try { const url = new URL(location.href); url.searchParams.set("lang", tr.lang); history.replaceState(null, "", url); } catch { /* adresse inchangée */ }
  applyStatic();
};
auth?.onChange?.(() => renderAccess());
auth?.init?.().then(() => renderAccess(), () => {});
applyStatic();
