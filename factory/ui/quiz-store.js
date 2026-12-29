// Quiz créés par le joueur : rangés sur l'appareil (localStorage « kzavo:quizzes ») et
// partagés par lien. Le lien porte le quiz lui-même, compressé, après le « # » : il ne passe
// par aucun serveur et le quiz reste lisible tant que le lien existe.
import { validate } from "../schema/validate.js";
import { quizSchema, quizProblems } from "../schema/quiz.js";

const KEY = "kzavo:quizzes";
const MAX = 30;

export const isQuiz = (value) => Boolean(value) && validate(quizSchema, value).length === 0 && quizProblems(value).length === 0;

export function listQuizzes() {
  try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v.filter((e) => e && typeof e.id === "string" && isQuiz(e.quiz)) : []; } catch { return []; }
}
function writeAll(list) { try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX))); return true; } catch { return false; } }
export function saveQuiz(quiz, id = `q${Date.now().toString(36)}`) {
  const list = listQuizzes().filter((e) => e.id !== id);
  return writeAll([{ id, savedAt: Date.now(), quiz }, ...list]) ? id : null;
}
export const getQuiz = (id) => listQuizzes().find((e) => e.id === id)?.quiz ?? null;
export const deleteQuiz = (id) => writeAll(listQuizzes().filter((e) => e.id !== id));

// base64url d'octets, et compression « deflate-raw » quand le navigateur la propose.
const toB64 = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64 = (text) => Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
async function pipe(bytes, stream) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer()); }

export async function encodeQuiz(quiz) {
  const bytes = new TextEncoder().encode(JSON.stringify(quiz));
  if (typeof CompressionStream === "function") return `z${toB64(await pipe(bytes, new CompressionStream("deflate-raw")))}`;
  return `j${toB64(bytes)}`;
}
export async function decodeQuiz(text) {
  try {
    const bytes = fromB64(text.slice(1));
    const raw = text[0] === "z" ? await pipe(bytes, new DecompressionStream("deflate-raw")) : text[0] === "j" ? bytes : null;
    if (!raw || raw.length > 200000) return null;
    const quiz = JSON.parse(new TextDecoder().decode(raw));
    return isQuiz(quiz) ? quiz : null;
  } catch { return null; }
}

// Lien de partage vers la page de jeu (relatif à `base`, l'adresse de factory/play/).
export async function shareUrl(quiz, base) {
  const url = new URL(base);
  url.search = `?game=quiz-perso&lang=${encodeURIComponent(quiz.lang)}`;
  url.hash = new URLSearchParams({ quiz: await encodeQuiz(quiz) }).toString();
  return url.href;
}

// Quiz demandé par la page de jeu : lien partagé (#quiz=…) ou quiz rangé (?quiz=id).
export async function quizFromLocation(loc = location) {
  const hash = new URLSearchParams(loc.hash.slice(1)).get("quiz");
  if (hash) return decodeQuiz(hash);
  const id = new URLSearchParams(loc.search).get("quiz");
  return id ? getQuiz(id) : null;
}
