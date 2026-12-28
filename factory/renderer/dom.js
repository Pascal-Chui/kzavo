// Renderer DOM générique, partagé par le banc d'essai (playground/) et la page de jeu du
// site (play/). Il ne connaît que les types de modules et les actions légales du moteur.
// Aucun texte n'est écrit ici : tout vient de factory/locales via le traducteur.
import { cardLabel, describeAction, nameOf, statusText, questionText, choiceText, suitText } from "./text.js";

const MARKS = ["X", "O", "△", "□", "◇", "☆"];

export function el(tag, props = {}, ...children) {
  const { dataset, ...rest } = props;
  const node = Object.assign(document.createElement(tag), rest);
  if (dataset) Object.assign(node.dataset, dataset);
  for (const child of children.flat()) if (child !== null && child !== undefined && child !== false) node.append(child);
  return node;
}

// Dessine la partie vue par `viewer`. `humans` : joueurs contrôlés sur cet appareil.
// `onAct(action)` est appelé quand un humain choisit une action légale.
// Renvoie { status, nodes } : la ligne d'état et les blocs du plateau.
export function renderBoard(game, { tr, viewer, humans, onAct }) {
  const view = game.view(viewer);
  const legal = humans.has(viewer) ? game.legalActions(viewer) : [];
  const used = new Set();
  const button = (label, action, extra = {}) => {
    if (action) used.add(action);
    return el("button", { type: "button", textContent: label, disabled: !action, onclick: () => onAct(action), ...extra });
  };
  const find = (pred) => legal.find(pred);
  const name = (id) => nameOf(view, id, tr);
  let status = statusText(view, tr);
  if (view.status === "playing" && view.current && !humans.has(view.current)) status = tr.t("status.turn", { player: tr.t("player.ai", { player: name(view.current) }) });
  const nodes = [];

  for (const [id, { type, data }] of Object.entries(view.modules)) {
    if (type === "grid") {
      const grid = el("div", { className: "kz-grid" });
      grid.style.gridTemplateColumns = `repeat(${data.cols}, minmax(0, 1fr))`;
      grid.style.setProperty("--cols", data.cols);
      data.cells.forEach((cell, i) => {
        const row = Math.floor(i / data.cols), col = i % data.cols;
        const action = find((a) => a.type.startsWith(`${id}.`) && a.payload.col === col && (a.payload.row === undefined || a.payload.row === row))
          || find((a) => a.type.endsWith(".flip") && a.payload.row === row && a.payload.col === col);
        const owner = cell && !cell.hidden && !cell.card ? view.players.findIndex((p) => p.id === cell.owner) : -1;
        const label = cell === null || cell.hidden ? "" : cell.card ? cardLabel(cell.card, tr) : MARKS[owner];
        const spoken = cell?.hidden ? tr.t("ui.hiddenCard") : label || tr.t("ui.emptyCell");
        const state = cell === null ? "empty" : cell.hidden ? "hidden" : cell.card ? "card" : "mark";
        grid.append(button(label, action, { className: `kz-cell ${state}`, dataset: { owner: String(owner) }, ariaLabel: `${tr.t("ui.cell", { row: row + 1, col: col + 1 })} : ${spoken}` }));
      });
      nodes.push(el("section", { className: "kz-block" }, grid));
    } else if (type === "cards" && data.inUse) {
      const hand = Array.isArray(data.hands[viewer]) ? data.hands[viewer] : [];
      const plays = (card) => legal.filter((a) => a.type === `${id}.play` && a.payload.card === card.id);
      nodes.push(el("section", { className: "kz-block" },
        el("p", { textContent: tr.t("cards.table", { card: data.discard.top ? cardLabel(data.discard.top, tr) : tr.t("cards.empty"), count: tr.number(data.draw) }) }),
        el("div", { className: "kz-row kz-hand" }, hand.map((card) => {
          const options = plays(card);
          if (options.length > 1) return el("span", { className: "kz-row" }, options.map((a) => button(describeAction(game, a, tr), a, { className: "kz-card" })));
          return button(cardLabel(card, tr), options[0], { className: `kz-card suit-${card.suit ?? ""}` });
        })),
        el("p", { className: "kz-note", textContent: Object.entries(data.hands).filter(([p]) => p !== viewer).map(([p, n]) => tr.t("cards.hand", { player: name(p), cards: tr.t(n === 1 ? "cards.count.one" : "cards.count.many", { count: tr.number(n) }) })).join(" · ") }),
      ));
    } else if (type === "dice") {
      nodes.push(el("section", { className: "kz-block" }, el("p", { className: "kz-big", textContent: tr.t("dice.values", { values: data.values.join(" ") || tr.t("dice.none") }) })));
    } else if (type === "questions") {
      if (data.done) continue;
      const { id: qid, choices } = data.current;
      nodes.push(el("section", { className: "kz-block" },
        el("p", { className: "kz-question", textContent: tr.t("questions.header", { n: data.index + 1, total: data.total, question: questionText(tr, qid) }) }),
        el("div", { className: "kz-choices" }, choices.map((original, i) => button(choiceText(tr, qid, original), find((a) => a.type === `${id}.answer` && a.payload.choice === i)))),
        data.previous && el("p", { className: "kz-note", textContent: tr.t("questions.previous", { answer: choiceText(tr, data.previous.id, data.previous.choices[data.previous.answer]) }) }),
      ));
    } else if (type === "score") {
      nodes.push(el("p", { className: "kz-line", textContent: tr.t("score.line", { scores: Object.entries(data.scores).map(([k, v]) => tr.t("score.entry", { name: name(k), points: tr.number(v) })).join(" · ") }) }));
    } else if (type === "timer" && data.deadline !== null) {
      nodes.push(el("p", { className: "kz-line kz-timer", textContent: tr.t("timer.left", { seconds: tr.number(Math.ceil(data.remaining / 1000)) }) }));
    } else if (type === "rule.push-your-luck") {
      nodes.push(el("p", { className: "kz-line", textContent: [tr.t("luck.total", { total: tr.number(data.turnTotal) }), data.lastBust && tr.t("luck.bust", { player: name(data.lastBust.player) })].filter(Boolean).join(" · ") }));
    } else if (type === "rule.shedding" && data.declaredSuit) {
      nodes.push(el("p", { className: "kz-line", textContent: tr.t("shedding.declared", { suit: suitText(tr, data.declaredSuit) }) }));
    }
  }
  // Toute action légale non dessinée ci-dessus devient un bouton (piocher, passer, lancer…).
  const rest = legal.filter((a) => !used.has(a));
  if (rest.length) nodes.push(el("div", { className: "kz-row kz-actions" }, rest.map((a) => button(describeAction(game, a, tr), a))));
  return { status, nodes };
}
