// Game Renderer (texte) : représentation indépendante du moteur.
// Il ne lit que la vue d'un joueur (game.view) et dessine chaque module selon son type.
// Aucun texte n'est écrit ici : tout passe par un traducteur (factory/i18n/translator.js).
import { createTranslator } from "../i18n/translator.js";
import { locales } from "../locales/index.js";

const SUIT_SYMBOLS = { S: "♠", H: "♥", D: "♦", C: "♣" };
const MARKS = ["X", "O", "△", "□", "◇", "☆"];

export const translatorFor = (lang) => createTranslator(locales, lang);

export function cardLabel(card, tr) {
  if (card.symbol) return card.symbol;
  const key = `card.rank.${card.rank}`;
  return `${tr.has(key) ? tr.t(key) : card.rank}${SUIT_SYMBOLS[card.suit] ?? ""}`;
}

export const questionText = (tr, id) => tr.question(id).q;
export const choiceText = (tr, id, original) => tr.question(id).choices[original] ?? String(original + 1);
export const suitText = (tr, suit) => `${SUIT_SYMBOLS[suit]} ${tr.t(`suit.${suit}`)}`;

// Nom affiché : nom fourni par l'hôte, sinon « Joueur n » traduit ; équipe : team.<id>.
export function nameOf(view, id, tr) {
  const index = view.players.findIndex((p) => p.id === id);
  if (index >= 0) return view.players[index].name || tr.t("player.default", { n: index + 1 });
  return tr.t(`team.${id}`);
}

export function statusText(view, tr) {
  if (view.status === "ended") {
    const { winners, draw } = view.result;
    if (draw && !winners.length) return tr.t("result.draw");
    return tr.t(draw ? "result.tie" : "result.win", { players: tr.list(winners.map((w) => nameOf(view, w, tr))) });
  }
  return view.current ? tr.t("status.turn", { player: nameOf(view, view.current, tr) }) : tr.t("status.simultaneous");
}

const renderers = {
  turns: (data, view, viewer, tr) => tr.t("status.round", { round: tr.number(data.round) }),
  grid(data, view) {
    const players = view.players.map((p) => p.id);
    const rows = [];
    for (let r = 0; r < data.rows; r++) {
      const cells = [];
      for (let c = 0; c < data.cols; c++) {
        const cell = data.cells[r * data.cols + c];
        cells.push(cell === null ? "·" : cell.hidden ? "▒" : cell.card ? cell.card.symbol ?? "?" : MARKS[players.indexOf(cell.owner)] ?? "?");
      }
      rows.push(`${String(r + 1).padStart(2)} ${cells.join(" ")}`);
    }
    return [`   ${[...Array(data.cols).keys()].map((c) => (c + 1) % 10).join(" ")}`, ...rows].join("\n");
  },
  cards(data, view, viewer, tr) {
    if (!data.inUse) return "";
    const lines = [tr.t("cards.table", { card: data.discard.top ? cardLabel(data.discard.top, tr) : tr.t("cards.empty"), count: tr.number(data.draw) })];
    for (const [p, hand] of Object.entries(data.hands)) {
      const cards = Array.isArray(hand)
        ? hand.map((c) => cardLabel(c, tr)).join(" ") || tr.t("cards.handEmpty")
        : tr.t(hand === 1 ? "cards.count.one" : "cards.count.many", { count: tr.number(hand) });
      lines.push(tr.t("cards.hand", { player: nameOf(view, p, tr), cards }));
    }
    return lines.join("\n");
  },
  dice: (data, view, viewer, tr) => tr.t("dice.values", { values: data.values.length ? data.values.join(" ") : tr.t("dice.none") }),
  score: (data, view, viewer, tr) => tr.t("score.line", { scores: Object.entries(data.scores).map(([k, v]) => tr.t("score.entry", { name: nameOf(view, k, tr), points: tr.number(v) })).join(" · ") }),
  timer: (data, view, viewer, tr) => (data.deadline === null ? "" : tr.t("timer.left", { seconds: tr.number(Math.ceil(data.remaining / 1000)) })),
  questions(data, view, viewer, tr) {
    if (data.done) return tr.t("questions.done");
    const { id, choices } = data.current;
    const lines = [tr.t("questions.header", { n: data.index + 1, total: data.total, question: questionText(tr, id) })];
    choices.forEach((original, i) => lines.push(`  ${i + 1}. ${choiceText(tr, id, original)}`));
    if (data.answered.length) lines.push(tr.t("questions.answered", { players: tr.list(data.answered.map((p) => nameOf(view, p, tr))) }));
    return lines.join("\n");
  },
  "rule.push-your-luck": (data, view, viewer, tr) => [data.lastBust && tr.t("luck.bust", { player: nameOf(view, data.lastBust.player, tr) }), tr.t("luck.total", { total: tr.number(data.turnTotal) })].filter(Boolean).join("\n"),
  "rule.shedding": (data, view, viewer, tr) => (data.declaredSuit ? tr.t("shedding.declared", { suit: suitText(tr, data.declaredSuit) }) : ""),
};

export function renderText(game, viewer, tr = translatorFor("fr")) {
  const view = game.view(viewer);
  const parts = [`== ${tr.game(view.game).name} ==`, statusText(view, tr)];
  for (const { type, data } of Object.values(view.modules)) {
    const out = renderers[type]?.(data, view, viewer, tr);
    if (out) parts.push(out);
  }
  return parts.join("\n\n");
}

export function describeAction(game, action, tr = translatorFor("fr")) {
  const view = game.view(action.player);
  const [module, verb] = action.type.split(".");
  const p = action.payload;
  const data = view.modules[module]?.data;
  switch (verb) {
    case "place": return p.row === undefined ? tr.t("action.placeColumn", { col: p.col + 1 }) : tr.t("action.placeCell", { row: p.row + 1, col: p.col + 1 });
    case "play": {
      const card = cardLabel(data.hands[action.player].find((c) => c.id === p.card), tr);
      return p.suit ? tr.t("action.playWild", { card, suit: suitText(tr, p.suit) }) : tr.t("action.play", { card });
    }
    case "draw": return tr.t("action.draw");
    case "pass": return tr.t("action.pass");
    case "roll": return tr.t("action.roll");
    case "hold": return tr.t("action.hold");
    case "flip": return tr.t("action.flip", { row: p.row + 1, col: p.col + 1 });
    case "answer": return choiceText(tr, data.current.id, data.current.choices[p.choice]);
    default: return tr.t("action.unknown", { type: action.type });
  }
}
