// Renderer DOM générique, partagé par le banc d'essai (playground/) et la page de jeu du
// site (play/). Il ne connaît que les types de modules et les actions légales du moteur.
// Aucun texte n'est écrit ici : tout vient de factory/locales via le traducteur.
import { renderBoards } from "./boards.js";
import { stoneImage, stoneLook, gobanImage, animateStones } from "./stones.js";
import { animateCells, animateDraft, animateFound, animateKeys, animateQuestion, animateTries, animateWord } from "./letters.js";
// Icônes des jeux de logique et du morpion (mine, drapeau, X, O), en images SVG.
const logicIcon = (name) => el("img", { className: "kz-icon", src: new URL(`../play/logic/${name}.svg`, import.meta.url).href, alt: "", draggable: false });
import { dressCard, cardSpan, noteCards, moveCards } from "./cards.js";
import { renderPuzzles } from "./puzzles.js";
import { renderRealtime } from "./realtime.js";
import { cardLabel, describeAction, nameOf, statusText, questionText, choiceText, suitText, themeText, keyLabel, trackLines, inventoryLine } from "./text.js";

const MARKS = ["X", "O", "△", "□", "◇", "☆"];

// Pendu : potence et personnage dessinés en traits, une partie de plus par erreur.
// Le nombre d'erreurs permises varie (5, 7, 9…) : les parties sont réparties sur ce nombre,
// et tout est dessiné à la dernière erreur.
export const GALLOWS_PARTS = [
  ["line", { x1: 10, y1: 112, x2: 70, y2: 112 }, "frame"],
  ["line", { x1: 28, y1: 112, x2: 28, y2: 10 }, "frame"],
  ["line", { x1: 28, y1: 10, x2: 74, y2: 10 }, "frame"],
  ["line", { x1: 28, y1: 30, x2: 46, y2: 10 }, "frame"],
  ["line", { x1: 74, y1: 10, x2: 74, y2: 24 }, "frame"],
  ["circle", { cx: 74, cy: 33, r: 9 }, "figure"],
  ["line", { x1: 74, y1: 42, x2: 74, y2: 72 }, "figure"],
  ["line", { x1: 74, y1: 50, x2: 61, y2: 62 }, "figure"],
  ["line", { x1: 74, y1: 50, x2: 87, y2: 62 }, "figure"],
  ["line", { x1: 74, y1: 72, x2: 63, y2: 92 }, "figure"],
  ["line", { x1: 74, y1: 72, x2: 85, y2: 92 }, "figure"],
];
export const gallowsShown = (errors, max) => (max > 0 ? Math.min(GALLOWS_PARTS.length, Math.round((Math.max(0, errors) / max) * GALLOWS_PARTS.length)) : 0);
const SVG_NS = "http://www.w3.org/2000/svg";
function gallows(errors, max) {
  const shown = gallowsShown(errors, max);
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 100 120");
  svg.setAttribute("class", `kz-gallows${errors >= max ? " lost" : ""}`);
  svg.setAttribute("aria-hidden", "true");
  GALLOWS_PARTS.forEach(([tag, attrs, kind], i) => {
    const part = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) part.setAttribute(k, String(v));
    part.setAttribute("class", `${kind}${i < shown ? " on" : ""}`);
    svg.append(part);
  });
  return svg;
}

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
// Icône d'une case de parcours (play/track/*.svg) : départ, arrivée, accélération, trou noir…
const trackIcon = (kind) => el("img", { className: "kz-step-icon", src: new URL(`../play/track/${kind}.svg`, import.meta.url).href, alt: "", draggable: false });

// Un dé : face dessinée de 1 à 6, chiffre au-delà (dés à plus de six faces), vide avant le lancer.
function dieFace(value, sides) {
  if (value && (sides > 6 || value > 6)) return el("span", { className: "kz-die number", textContent: String(value) });
  return el("img", { className: "kz-die", src: new URL(`../play/dice/die-${value || "blank"}.svg`, import.meta.url).href, alt: "", draggable: false });
}
// Un nouveau lancer fait rouler les dés une fois (rien si l'utilisateur limite les animations, play.css).
const lastRolls = new Map();
function rollDice(id, faces, values) {
  const key = values.join(",");
  const before = lastRolls.get(id);
  lastRolls.set(id, key);
  if (before === undefined || before === key || !values.length) return;
  for (const f of faces) f.classList.add("rolled");
}

// `remote` (salles) : joueurs tenus par des personnes sur d'autres appareils ; ils ne sont pas
// présentés comme l'ordinateur, et le joueur de cet appareil lit « À toi de jouer ».
export function renderBoard(game, { tr, viewer, humans, onAct, remote = null }) {
  const cardsBefore = noteCards(); // place des cartes avant ce rendu (animations, cards.js)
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
  if (view.status === "playing" && view.current && remote && humans.has(view.current)) status = tr.t("status.solo");
  else if (view.status === "playing" && view.current && !humans.has(view.current) && !remote?.has(view.current)) status = tr.t("status.turn", { player: tr.t("player.ai", { player: name(view.current) }) });
  const nodes = [];
  const controls = [];
  const line = (text, className = "kz-line") => el("p", { className, textContent: text });
  const by = (verb, pred = () => true) => find((a) => a.type.endsWith(`.${verb}`) && pred(a.payload));

  for (const [id, { type, data }] of Object.entries(view.modules)) {
    if (type === "grid") {
      // Pierres noires et blanches : des images (stones.js), sur un plateau propre au jeu.
      const stones = data.style === "stones";
      const look = stones ? stoneLook(view, data) : null;
      const grid = el("div", { className: `kz-grid${stones ? ` kz-stones look-${look}` : ""}` });
      grid.style.gridTemplateColumns = `repeat(${data.cols}, minmax(0, 1fr))`;
      grid.style.setProperty("--cols", data.cols);
      if (look === "goban" || look === "wood") grid.style.backgroundImage = gobanImage(data.rows, data.cols, { edges: look === "wood" });
      const turn = view.players.findIndex((p) => p.id === view.current);
      if (stones && turn >= 0 && legal.length) grid.dataset.turn = String(turn);
      const cells = data.cells.map((cell, i) => {
        const row = Math.floor(i / data.cols), col = i % data.cols;
        const action = find((a) => a.type.startsWith(`${id}.`) && a.payload.col === col && (a.payload.row === undefined || a.payload.row === row))
          || find((a) => a.type.endsWith(".flip") && a.payload.row === row && a.payload.col === col);
        const owner = cell && !cell.hidden && !cell.card ? view.players.findIndex((p) => p.id === cell.owner) : -1;
        // Morpion : X et O dessinés en images ; les marques des joueurs suivants restent en texte.
        const markImage = !stones && cell && !cell.hidden && !cell.card && (owner === 0 || owner === 1);
        const label = cell === null || cell.hidden ? "" : cell.card ? cardLabel(cell.card, tr) : stones || markImage ? "" : MARKS[owner];
        const spoken = cell?.hidden ? tr.t("ui.hiddenCard") : stones && owner >= 0 ? tr.t(`${look === "frame" ? "disc" : "stone"}.${owner}`) : markImage ? MARKS[owner] : label || tr.t("ui.emptyCell");
        const state = cell === null ? "empty" : cell.hidden ? "hidden" : cell.card ? "card" : "mark";
        const node = button(label, action, { className: `kz-cell ${state}`, dataset: { owner: String(owner) }, ariaLabel: `${tr.t("ui.cell", { row: row + 1, col: col + 1 })} : ${spoken}` });
        if (stones && owner >= 0) node.append(stoneImage(owner, look));
        if (markImage) node.append(logicIcon(owner === 0 ? "mark-x" : "mark-o"));
        if (cell && (cell.hidden || cell.card)) dressCard(node, cell.hidden ? { hidden: true } : cell.card, tr, { key: `cell-${i}` });
        grid.append(node);
        return node;
      });
      if (stones) animateStones(`${id}:${data.rows}x${data.cols}`, cells, data, view);
      else if (!data.cells.some((c) => c?.card || c?.hidden)) animateCells(`${id}:${data.rows}x${data.cols}`, cells, data.cells.map((c) => c?.owner ?? ""));
      nodes.push(el("section", { className: "kz-block" }, grid));
    } else if (type === "cards" && data.inUse) {
      const hand = Array.isArray(data.hands[viewer]) ? data.hands[viewer] : [];
      const plays = (card) => legal.filter((a) => a.type === `${id}.play` && a.payload.card === card.id);
      // Table : défausse (carte du dessus) et pioche (dos de carte), puis la main en cartes.
      const tableLine = tr.t("cards.table", { card: data.discard.top ? cardLabel(data.discard.top, tr) : tr.t("cards.empty"), count: tr.number(data.draw) });
      nodes.push(el("section", { className: "kz-block kz-cardtable" },
        el("div", { className: "kz-row kz-center", ariaLabel: tableLine },
          cardSpan(data.discard.top ?? null, tr, { ariaHidden: "true" }, { size: "big" }),
          cardSpan(data.draw ? { down: true } : null, tr, { ariaHidden: "true" }, { size: "big", key: "deck" })),
        el("p", { className: "kz-note", textContent: tableLine }),
        el("div", { className: "kz-row kz-hand" }, hand.map((card) => {
          const options = plays(card);
          if (options.length > 1) return el("span", { className: "kz-row kz-choose" }, cardSpan(card, tr, { ariaHidden: "true" }), options.map((a) => button(describeAction(game, a, tr), a, { className: "kz-choice" })));
          return dressCard(button("", options[0], { ariaLabel: cardLabel(card, tr) }), card, tr);
        })),
        el("p", { className: "kz-note", textContent: Object.entries(data.hands).filter(([p]) => p !== viewer).map(([p, n]) => tr.t("cards.hand", { player: name(p), cards: tr.t("cards.count", { count: n }) })).join(" · ") }),
      ));
    } else if (type === "dice") {
      // Dés dessinés (play/dice/*.svg) ; avant le premier lancer, des dés vides en pointillés.
      const options = game.def.modules.find((m) => m.id === id)?.options ?? {};
      const count = Math.max(options.count ?? 1, data.values.length);
      const caption = tr.t("dice.values", { values: data.values.join(" ") || tr.t("dice.none") });
      const faces = Array.from({ length: count }, (_, i) => dieFace(data.values[i], options.sides ?? 6));
      rollDice(id, faces, data.values);
      nodes.push(el("section", { className: "kz-block kz-dice" },
        el("div", { className: "kz-dice-row", role: "img", ariaLabel: caption }, faces),
        el("p", { className: "kz-note", textContent: caption, ariaHidden: "true" })));
    } else if (type === "questions") {
      if (data.done) continue;
      const { choices } = data.current;
      const clues = data.current.clues ? (tr.question(data.current.id).clues || []).slice(0, data.current.clues) : [];
      // Carte de question, réponses en tuiles de couleur (une couleur par place, jamais la
      // bonne réponse), et la réponse précédente, verte si on avait juste, rouge sinon.
      const card = el("div", { className: "kz-quiz-card" },
        el("p", { className: "kz-question", textContent: tr.t("questions.header", { n: data.index + 1, total: data.total, question: questionText(tr, data.current) }) }),
        clues.map((clue, i) => el("p", { className: "kz-clue", textContent: tr.t("questions.clue", { n: i + 1, clue }) })));
      const answers = choices.map((original, i) => button(choiceText(tr, data.current, original), find((a) => a.type === `${id}.answer` && a.payload.choice === i), { className: "kz-answer", dataset: { k: String(i % 4) } }));
      const verdict = data.previous?.results?.[viewer];
      const note = data.previous && el("p", { className: `kz-note kz-verdict${verdict === true ? " right" : verdict === false ? " wrong" : ""}`, textContent: tr.t("questions.previous", { answer: choiceText(tr, data.previous, data.previous.choices[data.previous.answer]) }) });
      animateQuestion(`${id}:questions`, card, answers, note, data.index, verdict);
      nodes.push(el("section", { className: "kz-block kz-quiz" }, card, el("div", { className: `kz-choices${choices.length === 2 ? " two" : ""}` }, answers), note));
    } else if (type === "score") {
      // Pastilles de score : une par joueur, à sa couleur ; celle du joueur dont c'est le tour est mise en avant.
      const ids = view.players.map((p) => p.id);
      nodes.push(el("ul", { className: "kz-scores", ariaLabel: tr.t("score.title") }, Object.entries(data.scores).map(([k, v]) => el("li", {
        className: `kz-score${view.status === "playing" && view.current === k ? " current" : ""}`,
        dataset: { owner: String(ids.indexOf(k)) },
        ariaLabel: tr.t("score.entry", { name: name(k), points: tr.number(v) }),
      }, el("span", { className: "kz-score-name", textContent: name(k), ariaHidden: "true" }), el("strong", { className: "kz-score-points", textContent: tr.number(v), ariaHidden: "true" })))));
    } else if (type === "timer" && data.deadline !== null) {
      // Chrono bien visible : gros chiffres et barre du temps restant (mise à jour par play.js).
      const timer = el("div", { className: "kz-timer", role: "timer" },
        el("span", { className: "kz-timer-text", textContent: tr.t("timer.left", { seconds: tr.number(Math.ceil(data.remaining / 1000)) }) }),
        el("span", { className: "kz-timer-bar", ariaHidden: "true" }, el("i")));
      timer.style.setProperty("--left", String(Math.max(0, Math.min(1, data.remaining / data.ms))));
      timer.classList.toggle("low", data.remaining <= Math.min(10000, data.ms * 0.25));
      nodes.push(timer);
    } else if (type === "rule.push-your-luck") {
      nodes.push(el("p", { className: "kz-line", textContent: [tr.t("luck.total", { total: tr.number(data.turnTotal) }), data.lastBust && tr.t("luck.bust", { player: name(data.lastBust.player) })].filter(Boolean).join(" · ") }));
    } else if (type === "rule.shedding" && data.declaredSuit) {
      nodes.push(el("p", { className: "kz-line", textContent: tr.t("shedding.declared", { suit: suitText(tr, data.declaredSuit) }) }));
    } else if (type === "entry") {
      // Le clavier reste affiché (touches désactivées) pendant le tour d'un autre joueur, par
      // exemple l'ordinateur : il ne disparaît plus d'un coup pour revenir ensuite.
      const othersTurn = humans.has(viewer) && view.current && view.current !== viewer;
      if (view.status !== "playing" || (!othersTurn && !legal.some((a) => a.type.startsWith(`${id}.`)))) continue;
      const slots = data.length ?? Math.max(data.draft.length, 1);
      const labelOf = (key) => keyLabel(data, key, tr);
      const shown = data.kind === "list" && data.keys.some((k) => k.key.length > 1 && !k.label) ? "colors" : "text";
      const slotNodes = Array.from({ length: data.length ? slots : data.draft.length || 1 }, (_, i) => {
        const key = data.draft[i];
        return el("span", { className: `kz-slot${key ? " filled" : ""}`, dataset: shown === "colors" && key ? { color: key } : {}, textContent: key && shown !== "colors" ? labelOf(key) : "" });
      });
      const draft = el("div", { className: `kz-draft ${shown}`, ariaLabel: tr.t("entry.draft", { value: data.draft.map(labelOf).join(" ") || "-" }) }, slotNodes);
      const keyNodes = data.keys.map((k) => {
        const action = find((a) => a.type === `${id}.key` && a.payload.key === k.key);
        return button(shown === "colors" ? "" : labelOf(k.key), action, { className: `kz-key${k.state ? ` ${k.state}` : ""}`, dataset: shown === "colors" ? { color: k.key } : {}, ariaLabel: tr.t(k.state ? "entry.keyState" : "entry.key", { key: labelOf(k.key), state: k.state ? tr.t(`mark.${k.state}`) : "" }) });
      });
      const digits = data.keys.length === 10 && data.keys.every((k) => /^\d$/.test(k.key));
      const keys = el("div", { className: `kz-keys ${shown}${digits ? " digits" : ""}` }, keyNodes);
      // Lettre tapée qui apparaît, nouvelles lettres (anagramme suivante) qui arrivent.
      if (!data.autoSubmit) animateDraft(`${id}:draft`, slotNodes, data.draft.length);
      animateKeys(`${id}:keys`, keyNodes, data.keys.map((k) => k.key).join("|"));
      const tools = el("div", { className: "kz-row kz-entry-tools" },
        !data.autoSubmit && button(tr.t("entry.erase"), find((a) => a.type === `${id}.erase`)),
        !data.autoSubmit && button(tr.t("entry.submit"), find((a) => a.type === `${id}.submit`), { className: "kz-submit" }));
      for (const a of legal) if (a.type.startsWith(`${id}.`)) used.add(a);
      controls.push(el("section", { className: "kz-block kz-entry" }, !data.autoSubmit && draft, keys, tools));
    } else if (type === "rule.hangman") {
      const block = el("section", { className: "kz-block" });
      if (data.pattern.length) block.append(line(tr.t("hangman.word", { round: tr.number(data.round), rounds: tr.number(data.rounds), theme: themeText(tr, data.theme) })));
      // Le mot : une lettre en relief par case, vide tant qu'elle n'est pas trouvée.
      const letters = data.pattern.map((l) => el("span", { className: `kz-letter${l ? " shown" : ""}`, textContent: l ?? "" }));
      if (data.pattern.length) block.append(el("p", { className: "kz-hangword", role: "img", ariaLabel: data.pattern.map((l) => l ?? "_").join(" ") }, letters));
      // Dessin qui se complète à chaque erreur (le texte des erreurs reste pour le lecteur d'écran).
      const info = el("div", { className: "kz-hang-info" }, line(tr.t("hangman.errors", { errors: tr.number(data.errors), max: tr.number(data.maxErrors) })));
      if (data.missed.length) info.append(line(tr.t("hangman.missed", { letters: data.missed.join(" ") })));
      const hang = el("div", { className: "kz-hang" }, gallows(data.errors, data.maxErrors), info);
      block.append(hang);
      if (data.pattern.length) animateWord(`${id}:${data.round}`, letters, data.pattern, data.errors, hang);
      if (data.last) block.append(line(data.last.solved ? tr.t("hangman.solved", { word: data.last.text, player: name(data.last.player) }) : tr.t("hangman.failed", { word: data.last.text }), "kz-note"));
      nodes.push(block);
    } else if (type === "rule.mystery-word") {
      const rows = Array.from({ length: data.maxTries }, (_, r) => {
        const t = data.tries[r];
        return el("div", { className: "kz-tryrow" }, Array.from({ length: data.length }, (_, i) => el("span", { className: `kz-tile ${t ? t.marks[i] : ""}`, textContent: t ? t.word[i] : "", ariaLabel: t ? `${t.word[i]} : ${tr.t(`mark.${t.marks[i]}`)}` : tr.t("ui.emptyCell") })));
      });
      animateTries(`${id}:tries`, rows, data.tries.length);
      nodes.push(el("section", { className: "kz-block kz-mystery" },
        line(tr.t("mystery.tries", { n: tr.number(Math.min(data.tries.length + 1, data.maxTries)), max: tr.number(data.maxTries) })),
        el("div", { className: "kz-tries" }, rows),
        data.solution && line(tr.t("mystery.solution", { word: data.solution }), "kz-note")));
    } else if (type === "rule.anagram") {
      const block = el("section", { className: "kz-block" });
      if (data.active) block.append(line(tr.t("anagram.word", { theme: themeText(tr, data.theme) })));
      if (data.last) block.append(line(data.last.solved ? tr.t("anagram.solved", { word: data.last.text, player: name(data.last.player) }) : tr.t("anagram.failed", { word: data.last.text }), "kz-note"));
      if (block.childNodes.length) nodes.push(block);
    } else if (type === "rule.word-search") {
      const grid = el("div", { className: "kz-grid kz-letters" });
      grid.style.gridTemplateColumns = `repeat(${data.cols}, minmax(0, 1fr))`;
      grid.style.setProperty("--cols", data.cols);
      const found = new Map();
      data.words.forEach((w) => w.cells?.forEach((c) => found.set(c, view.players.findIndex((p) => p.id === w.by))));
      const letterNodes = data.letters.map((letter, i) => {
        const row = Math.floor(i / data.cols), col = i % data.cols;
        const cls = ["kz-cell", "letter", found.has(i) ? "found" : "", data.anchor === i ? "anchor" : "", data.miss?.includes(i) ? "miss" : ""].filter(Boolean).join(" ");
        const node = button(letter, find((a) => a.type === `${id}.tap` && a.payload.row === row && a.payload.col === col), { className: cls, dataset: found.has(i) ? { owner: String(found.get(i)) } : {}, ariaLabel: `${tr.t("ui.cell", { row: row + 1, col: col + 1 })} : ${letter}` });
        grid.append(node);
        return node;
      });
      // Mot trouvé : ses lettres se soulèvent l'une après l'autre.
      animateFound(`${id}:${data.rows}x${data.cols}`, letterNodes, data.words.flatMap((w) => (w.by ? w.cells ?? [] : [])));
      const done = data.words.filter((w) => w.by).length;
      nodes.push(el("section", { className: "kz-block kz-wordsearch" },
        line(data.anchor === null ? tr.t("search.help") : tr.t("search.anchor"), "kz-help"),
        grid,
        el("div", { className: "kz-wordside" },
          line(tr.t("search.words", { found: tr.number(done), total: tr.number(data.words.length) }), "kz-wordcount"),
          el("ul", { className: "kz-wordlist" }, data.words.map((w) => el("li", { className: w.by ? "done" : "", textContent: w.text }))))));
    } else if (type === "rule.clue-rounds") {
      const block = el("section", { className: "kz-block kz-clues" });
      const who = view.current ? name(view.current) : "";
      if (view.status !== "playing") { /* fin de partie : seul le résumé reste */ } else if (data.phase === "ready") {
        if (data.lastTurn) block.append(line(tr.t("clues.last", { player: name(data.lastTurn.player), found: tr.number(data.lastTurn.found) }), "kz-note"));
        block.append(el("p", { className: "kz-question", textContent: tr.t(data.holder === "guesser" ? "clues.readyGuesser" : "clues.readyGiver", { player: who }) }));
        block.append(button(tr.t("clues.start"), by("start"), { className: "kz-submit kz-wide" }));
      } else if (data.card) {
        block.append(line(tr.t("clues.theme", { theme: themeText(tr, data.card.theme) })));
        block.append(el("p", { className: "kz-card-word", textContent: data.card.text }));
        block.append(el("div", { className: "kz-row kz-clue-buttons" }, button(tr.t("clues.skip"), by("skip")), button(tr.t("clues.found"), by("found"), { className: "kz-submit" })));
        block.append(line(tr.t("clues.count", { found: tr.number(data.found), skipped: tr.number(data.skipped) })));
        if (data.left !== null && data.left !== undefined) block.append(line(tr.t("clues.turnLeft", { count: data.left }), "kz-note"));
      }
      block.append(line(tr.t("clues.remaining", { count: tr.number(data.remaining) }), "kz-note"));
      nodes.push(block);
    } else if (type === "rule.secret-role") {
      const block = el("section", { className: "kz-block kz-role" });
      if (data.result) {
        const caught = view.result?.winners.length > 1 || (view.result?.winners.length === 1 && view.result.winners[0] !== data.result.intruder);
        block.append(el("p", { className: "kz-question", textContent: tr.t(caught ? "role.caught" : "role.escaped", { player: name(data.result.intruder) }) }));
        block.append(line(tr.t("role.wordWas", { word: data.result.word })));
        const count = {};
        Object.values(data.result.votes).forEach((t) => { count[t] = (count[t] || 0) + 1; });
        block.append(line(Object.entries(count).map(([p, n]) => tr.t("role.voteLine", { player: name(p), count: tr.number(n) })).join(" · "), "kz-note"));
      } else if (data.phase === "reveal") {
        if (data.role) {
          block.append(el("p", { className: "kz-question kz-secret", textContent: data.role.intruder ? tr.t("role.intruder", { theme: themeText(tr, data.role.theme) }) : tr.t("role.word", { word: data.role.word }) }));
          if (!data.role.intruder) block.append(line(tr.t("clues.theme", { theme: themeText(tr, data.role.theme) })));
        }
        block.append(button(tr.t("role.seen"), by("seen"), { className: "kz-submit kz-wide" }));
      } else if (data.phase === "talk") {
        block.append(el("p", { className: "kz-question", textContent: tr.t("role.talk") }));
        block.append(button(tr.t("role.startVote"), find((a) => a.type.endsWith(".vote") && a.payload.target === undefined), { className: "kz-submit kz-wide" }));
      } else if (data.phase === "vote") {
        block.append(el("p", { className: "kz-question", textContent: tr.t("role.vote", { player: name(viewer) }) }));
        block.append(el("div", { className: "kz-choices" }, view.players.filter((p) => p.id !== viewer).map((p) => button(name(p.id), by("vote", (pl) => pl.target === p.id)))));
      }
      nodes.push(block);
    } else if (type === "rule.higher-lower") {
      const block = el("section", { className: "kz-block" }, line(tr.t("number.range", { min: tr.number(data.min), max: tr.number(data.max) })));
      if (data.maxTries) block.append(line(tr.t("number.tries", { n: tr.number(data.tries.length), max: tr.number(data.maxTries) })));
      block.append(el("ol", { className: "kz-history", reversed: true }, [...data.tries].reverse().slice(0, 4).map((t) => el("li", { className: t.hint, textContent: tr.t(`number.${t.hint}`, { player: name(t.player), value: tr.number(t.value) }) }))));
      if (data.secret !== null) block.append(line(tr.t("number.secret", { value: tr.number(data.secret) }), "kz-note"));
      nodes.push(block);
    } else if (type === "rule.code-breaker") {
      const rows = data.tries.map((t) => el("div", { className: "kz-coderow" },
        el("span", { className: "kz-code" }, t.code.map((c) => el("span", { className: "kz-peg", dataset: { color: c }, ariaLabel: tr.t(`color.${c}`) }))),
        // Petites billes de résultat : noires = bien placées, blanches = mal placées.
        el("span", { className: "kz-fb", ariaHidden: "true" }, Array.from({ length: data.length }, (_, i) => el("i", { className: i < t.exact ? "exact" : i < t.exact + t.near ? "near" : "none" }))),
        el("span", { className: "kz-feedback", textContent: tr.t("code.result", { exact: tr.number(t.exact), near: tr.number(t.near) }) })));
      nodes.push(el("section", { className: "kz-block" },
        line(tr.t("code.tries", { n: tr.number(data.tries.length), max: tr.number(data.maxTries), length: tr.number(data.length) })),
        el("div", { className: "kz-codes" }, rows),
        data.secret && el("p", { className: "kz-line" }, tr.t("code.secret"), " ", el("span", { className: "kz-code" }, data.secret.map((c) => el("span", { className: "kz-peg", dataset: { color: c }, ariaLabel: tr.t(`color.${c}`) }))))));
    } else if (type === "rule.minesweeper") {
      const grid = el("div", { className: "kz-grid kz-mines" });
      grid.style.gridTemplateColumns = `repeat(${data.cols}, minmax(0, 1fr))`;
      grid.style.setProperty("--cols", data.cols);
      // Mine et drapeau en images (play/logic/), jamais en symboles.
      const mineNodes = data.cells.map((c, i) => {
        const row = Math.floor(i / data.cols), col = i % data.cols;
        const action = find((a) => (a.type === `${id}.reveal` || a.type === `${id}.flag`) && a.payload.row === row && a.payload.col === col);
        const label = c.open ? (c.count ? String(c.count) : "") : "";
        const spoken = c.open ? tr.t("mines.count", { count: c.count }) : c.mine ? tr.t("mines.mine") : c.flag ? tr.t("mines.flag") : tr.t("mines.hidden");
        const node = button(label, action, { className: `kz-cell mine-cell${c.open ? " open" : ""}${c.mine ? " mine" : ""}${c.boom ? " boom" : ""}${c.flag ? " flag" : ""}`, dataset: c.open ? { n: String(c.count) } : {}, ariaLabel: `${tr.t("ui.cell", { row: row + 1, col: col + 1 })} : ${spoken}` });
        if (!c.open && (c.mine || c.flag)) node.append(logicIcon(c.mine ? "mine" : "flag"));
        grid.append(node);
        return node;
      });
      animateCells(`${id}:${data.rows}x${data.cols}`, mineNodes, data.cells.map((c) => (c.open ? `o${c.count}` : c.mine ? "m" : c.flag ? "f" : "")));
      nodes.push(el("section", { className: "kz-block" },
        el("div", { className: "kz-row kz-spread" },
          line(tr.t("mines.left", { mines: tr.number(data.mines), flags: tr.number(data.flags) }), ["kz-line", "kz-count"].join(" ")),
          button(tr.t(data.mode === "flag" ? "mines.modeFlag" : "mines.modeReveal"), by("mode"), { className: `kz-toggle${data.mode === "flag" ? " on" : ""}`, ariaPressed: String(data.mode === "flag") })),
        grid));
    } else if (type === "track") {
      // Parcours : une case par élément, pions des joueurs dessinés dans leur case.
      const path = el("ol", { className: `kz-track${data.loop ? " loop" : ""}`, ariaLabel: tr.t("track.legend") });
      data.cells.forEach((cell, i) => {
        const here = Object.entries(data.positions).filter(([, pos]) => pos === i).map(([p]) => view.players.findIndex((x) => x.id === p));
        const kind = i === 0 ? "start" : !data.loop && i === data.length - 1 ? "finish" : cell?.kind ?? "";
        const spoken = [tr.t("track.cell", { n: i }), kind && tr.t(`track.cell.${kind}`), here.length && tr.t("track.pawns", { players: tr.list(here.map((n) => name(view.players[n].id))) })].filter(Boolean).join(", ");
        path.append(el("li", { className: `kz-step${kind ? ` ${kind}` : ""}`, ariaLabel: spoken },
          kind ? trackIcon(kind) : el("span", { className: "kz-step-mark", ariaHidden: "true", textContent: String(i) }),
          // Pions : un jeton rond à la couleur du joueur (la même que sa pastille de score).
          here.length ? el("span", { className: "kz-pawns", ariaHidden: "true" }, here.map((n) => el("span", { className: "kz-pawn", dataset: { owner: String(n) } }))) : null));
      });
      const waiting = data.pending && humans.has(data.pending.player) && data.pending.player === viewer;
      // Légende : les icônes des cases spéciales présentes sur ce parcours, avec leur nom.
      const kinds = ["boost", "back", "gain", "lose"].filter((k) => data.cells.some((c) => c?.kind === k));
      const legend = el("ul", { className: "kz-track-legend", ariaLabel: tr.t("track.legend") }, kinds.map((k) => el("li", {}, trackIcon(k), el("span", { textContent: tr.t(`track.cell.${k}`) }))));
      nodes.push(el("section", { className: "kz-block" }, path, legend, ...trackLines(data, view, tr).map((t) => line(t)), waiting && line(tr.t("track.choose"), "kz-question")));
    } else if (type === "inventory") {
      nodes.push(line(inventoryLine(data, view, tr)));
    } else if (type === "rule.sliding") {
      const grid = el("div", { className: "kz-grid kz-sliding" });
      grid.style.gridTemplateColumns = `repeat(${data.size}, minmax(0, 1fr))`;
      grid.style.setProperty("--cols", data.size);
      // Tuiles en bois numérotées ; chaque tuile garde son identité (data-card) pour glisser.
      data.tiles.forEach((t, i) => {
        const node = button(t ? String(t) : "", find((a) => a.type === `${id}.move` && a.payload.index === i), { className: `kz-cell tile${t ? "" : " blank"}${t === i + 1 ? " home" : ""}`, ariaLabel: t ? tr.t("sliding.tile", { n: t }) : tr.t("sliding.blank") });
        if (t) node.dataset.card = `tile-${t}`;
        grid.append(node);
      });
      nodes.push(el("section", { className: "kz-block" }, line(tr.t("sliding.moves", { moves: tr.number(data.moves) })), grid));
    } else {
      // Plateaux de la vague 3 (pièces, pierres, tas, trous, flottes, tuiles…) : renderer/boards.js.
      const helpers = { view, viewer, tr, legal, used, button, line, onAct, name, describe: (a) => describeAction(game, a, tr), game, humans };
      // Jeux de la vague 4 (grilles logiques, calculs, mots, quiz, frise) : renderer/puzzles.js.
      // Jeux de la vague 5 (temps réel, cartes de rapidité, séries de mots) : renderer/realtime.js.
      const extra = renderBoards(type, id, data, helpers) ?? renderPuzzles(type, id, data, helpers) ?? renderRealtime(type, id, data, helpers);
      if (extra) nodes.push(...extra);
    }
  }
  nodes.push(...controls);
  // Toute action légale non dessinée ci-dessus devient un bouton (piocher, passer, lancer…).
  const rest = legal.filter((a) => !used.has(a));
  if (rest.length) nodes.push(el("div", { className: "kz-row kz-actions" }, rest.map((a) => button(describeAction(game, a, tr), a))));
  moveCards(cardsBefore);
  return { status, nodes };
}
