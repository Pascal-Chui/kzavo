// Cartes à jouer communes (Bataille, Huit américain, Speed, Bataille corse, Paires) : une face
// blanche avec la valeur et l'enseigne en images SVG (play/cards/), un dos en image, et les
// symboles des Paires dessinés en couleur. Jamais de caractère ♠ ♥ ou ☀ comme image : certains
// téléphones les affichent en emoji. Aucun texte en dur : la valeur vient du traducteur.
//
// Animations (Web Animations API) : avant chaque rendu on note la place de chaque carte
// affichée ([data-card]) ; après le rendu, une carte qui a changé de place glisse depuis
// l'ancienne, une carte qui se retourne pivote, et une carte nouvelle se retourne en arrivant.
// Sans `animate` ni `requestAnimationFrame` (DOM simulé des tests), ou quand l'utilisateur
// limite les animations, rien ne bouge.
import { EASE, EASE_OUT } from "./motion.js";
import { el } from "./dom.js";

const asset = (name) => new URL(`../play/cards/${name}.svg`, import.meta.url).href;
const SYMBOLS = {
  "★": "star", "☾": "moon", "☀": "sun", "☁": "cloud", "✦": "sparkle", "❄": "snow", "♥": "heart", "♣": "club", "♦": "diamond",
  "♠": "spade", "♪": "note", "☂": "umbrella", "✿": "flower", "✚": "cross", "☘": "shamrock", "♞": "horse", "✈": "plane", "✧": "twinkle",
};
const img = (className, name) => el("img", { className, src: asset(name), alt: "", draggable: false });

// Valeur affichée dans le coin (A, V, D, R… selon la langue ; 2 à 10 tels quels).
function rankText(card, tr) {
  const key = `card.rank.${card.rank}`;
  return /^[AJQK]$/.test(card.rank) && tr.has(key) ? tr.t(key) : String(card.rank);
}

// Identité d'une carte pour les animations : son id, ou sa valeur et son enseigne.
export const cardKey = (card) => card?.id ?? (card?.suit ? `${card.suit}${card.rank}` : card?.symbol ? `sym-${card.symbol}` : null);

// Remplit `node` (bouton ou span) avec la carte : face, dos (down) ou emplacement vide.
export function dressCard(node, card, tr, { key = cardKey(card), size = "" } = {}) {
  const add = (...names) => { node.className = [node.className, ...names].filter(Boolean).join(" "); };
  add("kz-pc", size);
  node.textContent = "";
  if (!card) { add("empty"); return node; }
  if (key) node.dataset.card = key;
  if (card.down || card.hidden) {
    add("down");
    node.dataset.face = "down";
    return node;
  }
  node.dataset.face = "up";
  if (card.suit) {
    add(`suit-${card.suit}`);
    node.append(
      el("span", { className: "kz-pc-corner", ariaHidden: "true" }, el("span", { className: "kz-pc-rank", textContent: rankText(card, tr) }), img("kz-pc-mini", `suit-${card.suit}`)),
      img("kz-pc-pip", `suit-${card.suit}`),
    );
  } else if (card.symbol) {
    const name = SYMBOLS[card.symbol];
    node.append(name ? img("kz-pc-symbol", `sym-${name}`) : el("span", { className: "kz-pc-sym", ariaHidden: "true", textContent: card.symbol }));
  }
  return node;
}
export const cardSpan = (card, tr, props = {}, opts = {}) => dressCard(el("span", props), card, tr, opts);

const reducedMotion = () => Boolean(globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
const canAnimate = () => typeof document !== "undefined" && typeof document.querySelectorAll === "function"
  && typeof globalThis.requestAnimationFrame === "function" && typeof Element !== "undefined" && typeof Element.prototype.animate === "function" && !reducedMotion();

// Place de chaque carte affichée, avant le rendu.
export function noteCards() {
  if (!canAnimate()) return null;
  const seen = new Map();
  for (const node of document.querySelectorAll(".kz-board [data-card]")) {
    const r = node.getBoundingClientRect();
    if (r.width) seen.set(node.dataset.card, { x: r.left, y: r.top, w: r.width, face: node.dataset.face });
  }
  return seen;
}

const FLIP = [{ transform: "perspective(600px) rotateY(90deg)" }, { transform: "none" }];
// Après le rendu : glissement, retournement ou arrivée de chaque carte.
export function moveCards(before) {
  if (!before) return;
  globalThis.requestAnimationFrame(() => {
    const placed = new Set();
    let k = 0;
    for (const node of document.querySelectorAll(".kz-board [data-card]")) {
      const key = node.dataset.card;
      if (placed.has(key)) continue;
      placed.add(key);
      const r = node.getBoundingClientRect();
      if (!r.width) continue;
      const old = before.get(key);
      if (old && (Math.abs(old.x - r.left) > 2 || Math.abs(old.y - r.top) > 2)) {
        const s = old.w / r.width;
        node.animate([{ transform: `translate(${old.x - r.left}px, ${old.y - r.top}px) scale(${s})`, zIndex: 5 }, { transform: "none", zIndex: 5 }], { duration: 480, easing: EASE });
        if (old.face !== node.dataset.face) node.animate(FLIP, { duration: 320, delay: 220, easing: EASE_OUT, fill: "backwards" });
      } else if (old && old.face !== node.dataset.face) {
        node.animate(FLIP, { duration: 360, easing: EASE_OUT });
      } else if (!old && before.size) {
        // Carte nouvelle : elle se retourne en arrivant (les suivantes avec un léger décalage).
        node.animate([{ transform: "translateY(-14px) perspective(600px) rotateY(90deg)", opacity: 0.4 }, { transform: "none", opacity: 1 }], { duration: 420, delay: Math.min(k++, 6) * 70, easing: EASE_OUT, fill: "backwards" });
      }
    }
  });
}
