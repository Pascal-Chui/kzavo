// Game Renderer (texte) : représentation indépendante du moteur.
// Il ne lit que la vue d'un joueur (game.view) et dessine chaque module selon son type.
// Un renderer DOM ou Canvas suit exactement le même principe (voir docs/03-architecture.md).
const SUITS = { S: "♠", H: "♥", D: "♦", C: "♣" };
const MARKS = ["X", "O", "△", "□", "◇", "☆"];

export const t = (value, lang = "fr") => (typeof value === "string" ? value : value?.[lang] ?? value?.fr ?? "");
export const cardLabel = (card) => (card.symbol ? card.symbol : `${card.rank}${SUITS[card.suit] ?? card.suit ?? ""}`);

const renderers = {
  turns: (data, view) => `Au tour de ${name(view, data.order[data.index])} (manche ${data.round})`,
  grid(data, view) {
    const players = view.players.map((p) => p.id);
    const rows = [];
    for (let r = 0; r < data.rows; r++) {
      const cells = [];
      for (let c = 0; c < data.cols; c++) {
        const cell = data.cells[r * data.cols + c];
        cells.push(cell === null ? "·" : cell.hidden ? "▒" : cell.card ? cardLabel(cell.card) : MARKS[players.indexOf(cell.owner)] ?? "?");
      }
      rows.push(cells.join(" "));
    }
    return [[...Array(data.cols).keys()].join(" "), ...rows].join("\n");
  },
  cards(data, view, viewer) {
    if (!data.inUse) return "";
    const lines = [`Défausse : ${data.discard.top ? cardLabel(data.discard.top) : "vide"} · Pioche : ${data.draw}`];
    for (const [p, hand] of Object.entries(data.hands)) lines.push(`${name(view, p)} : ${Array.isArray(hand) ? hand.map(cardLabel).join(" ") || "(vide)" : `${hand} carte(s)`}`);
    return lines.join("\n");
  },
  dice: (data) => `Dés : ${data.values.length ? data.values.join(" ") : "pas encore lancés"}`,
  score: (data, view) => "Score : " + Object.entries(data.scores).map(([k, v]) => `${name(view, k)} ${v}`).join(" · "),
  timer: (data) => (data.deadline === null ? "" : `Chrono : ${Math.ceil(data.remaining / 1000)} s`),
  questions(data, view, viewer, lang) {
    if (data.done) return "Quiz terminé.";
    const lines = [`Question ${data.index + 1}/${data.total} : ${t(data.current.q, lang)}`];
    data.current.choices.forEach((c, i) => lines.push(`  ${i + 1}. ${t(c, lang)}`));
    if (data.answered.length) lines.push(`Ont répondu : ${data.answered.map((p) => name(view, p)).join(", ")}`);
    return lines.join("\n");
  },
  "rule.push-your-luck": (data, view) => [data.lastBust && `Dernier 1 : ${name(view, data.lastBust.player)} a tout perdu`, `Total du tour : ${data.turnTotal}`].filter(Boolean).join("\n"),
  "rule.shedding": (data) => (data.declaredSuit ? `Couleur demandée : ${SUITS[data.declaredSuit]}` : ""),
};

function name(view, id) {
  return view.players.find((p) => p.id === id)?.name ?? id;
}

export function renderText(game, viewer, lang = "fr") {
  const view = game.view(viewer);
  const parts = [`== ${t(view.name, lang)} ==`];
  for (const { type, data } of Object.values(view.modules)) {
    const out = renderers[type]?.(data, view, viewer, lang);
    if (out) parts.push(out);
  }
  if (view.status === "ended") {
    const { winners, draw } = view.result;
    parts.push(draw && !winners.length ? "Égalité !" : `${draw ? "Égalité entre" : "Victoire de"} ${winners.map((w) => name(view, w)).join(", ")} !`);
  }
  return parts.join("\n\n");
}

export function describeAction(game, action, lang = "fr") {
  const view = game.view(action.player);
  const [module, verb] = action.type.split(".");
  const p = action.payload;
  const data = view.modules[module]?.data;
  switch (verb) {
    case "place": return p.row === undefined ? `Jouer dans la colonne ${p.col}` : `Jouer en ${p.row},${p.col}`;
    case "play": {
      const card = data.hands[action.player].find((c) => c.id === p.card);
      return `Jouer ${cardLabel(card)}${p.suit ? ` et demander ${SUITS[p.suit]}` : ""}`;
    }
    case "draw": return "Piocher";
    case "pass": return "Passer";
    case "roll": return "Lancer le dé";
    case "hold": return "Encaisser";
    case "flip": return `Retourner ${p.row},${p.col}`;
    case "answer": return t(data.current.choices[p.choice], lang);
    default: return action.type;
  }
}
