// Game Renderer (texte) : représentation indépendante du moteur.
// Il ne lit que la vue d'un joueur (game.view) et dessine chaque module selon son type.
// Aucun texte n'est écrit ici : tout passe par un traducteur (factory/i18n/translator.js).
import { createTranslator } from "../i18n/translator.js";
import { locales } from "../locales/index.js";
import { textRenderers, describeBoardAction, STONES } from "./boards-text.js";
import { puzzleTextRenderers, describePuzzleAction } from "./puzzles-text.js";
import { realtimeTextRenderers, describeRealtimeAction } from "./realtime-text.js";
import { playerLabel } from "./names.js";

const SUIT_SYMBOLS = { S: "♠", H: "♥", D: "♦", C: "♣" };
const MARKS = ["X", "O", "△", "□", "◇", "☆"];

export const translatorFor = (lang) => createTranslator(locales, lang);

export function cardLabel(card, tr) {
  if (card.symbol) return card.symbol;
  const key = `card.rank.${card.rank}`;
  return `${tr.has(key) ? tr.t(key) : card.rank}${SUIT_SYMBOLS[card.suit] ?? ""}`;
}

// Question d'une banque (texte dans les catalogues) ou générée (clé + paramètres, propositions numériques).
export const questionText = (tr, q) => (typeof q === "string" ? tr.question(q).q : q.prompt ? tr.t(q.prompt.key, q.prompt.params) : tr.question(q.id).q);
export function choiceText(tr, q, original) {
  if (typeof q !== "string" && q.labelKeys) return tr.t(q.labelKeys[original]);
  if (typeof q !== "string" && q.labels) return typeof q.labels[original] === "number" ? tr.number(q.labels[original]) : String(q.labels[original]);
  return tr.question(typeof q === "string" ? q : q.id).choices[original] ?? String(original + 1);
}
// Thème d'un mot (theme.<id>) ; un mot proposé par les joueurs n'a pas de thème.
export const themeText = (tr, theme) => tr.t(theme ? `theme.${theme}` : "theme.custom");
// Libellé d'une touche du clavier de saisie (lettre, chiffre, tuile ou couleur).
export function keyLabel(data, key, tr) {
  const k = data.keys.find((x) => x.key === key);
  if (k?.label) return k.label;
  // Un chiffre reste un chiffre (Plus ou moins) : color.0, color.1… nomment autre chose.
  return !/^\d+$/.test(key) && tr.has(`color.${key}`) ? tr.t(`color.${key}`) : key;
}
// Cases spéciales d'un parcours : symbole et nom (track.cell.<kind>).
export const TRACK_SYMBOLS = { boost: "»", back: "«", gain: "★", lose: "☄" };
export function trackLines(data, view, tr) {
  const name = (id) => nameOf(view, id, tr);
  const lines = Object.entries(data.positions).map(([p, cell]) => (data.loop ? `${tr.t("track.position", { player: name(p), cell: tr.number(cell), total: tr.number(data.length - 1) })} · ${tr.t("track.lapCount", { count: data.laps[p] })}` : tr.t("track.position", { player: name(p), cell: tr.number(cell), total: tr.number(data.length - 1) })));
  if (data.last) lines.push([tr.t("track.last", { player: name(data.last.player), steps: tr.number(data.last.steps), to: tr.number(data.last.to) }), data.last.effect && tr.t(`track.effect.${data.last.effect}`)].filter(Boolean).join(" "));
  return lines;
}
export function inventoryLine(data, view, tr) {
  // Un seul type d'objet (étoiles) : le mot une fois, puis le compte de chaque joueur.
  if (data.items.length === 1 && Object.values(data.bags).every((b) => typeof b !== "number")) {
    const item = tr.t(`item.name.${data.items[0]}`);
    const counts = Object.entries(data.bags).map(([p, bag]) => `${nameOf(view, p, tr)} ${tr.number(bag[data.items[0]])}`);
    return tr.t("inventory.lineOf", { item: item.charAt(0).toLocaleUpperCase() + item.slice(1), entries: counts.join(" · ") });
  }
  const entries = Object.entries(data.bags).map(([p, bag]) => (typeof bag === "number" ? tr.t("inventory.hidden", { player: nameOf(view, p, tr), count: bag }) : data.items.map((item) => tr.t("inventory.entry", { player: nameOf(view, p, tr), count: tr.number(bag[item]), item: tr.t(`item.${item}`) })).join(" ")));
  return tr.t("inventory.line", { entries: entries.join(" · ") });
}
export const suitText = (tr, suit) => `${SUIT_SYMBOLS[suit]} ${tr.t(`suit.${suit}`)}`;

// Nom affiché : nom fourni par l'hôte, sinon « Joueur n » traduit ; équipe : team.<id>.
export function nameOf(view, id, tr) {
  return playerLabel(view, id, tr) ?? tr.t(`team.${id}`);
}

export function statusText(view, tr) {
  if (view.status === "ended") {
    const { winners, draw } = view.result;
    if (draw && !winners.length) return tr.t("result.draw");
    if (!winners.length) return tr.t("result.lost");
    return tr.t(draw ? "result.tie" : "result.win", { players: tr.list(winners.map((w) => nameOf(view, w, tr))) });
  }
  if (view.current) return tr.t("status.turn", { player: nameOf(view, view.current, tr) });
  return view.players.length === 1 ? tr.t("status.solo") : tr.t("status.simultaneous");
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
        cells.push(cell === null ? "·" : cell.hidden ? "▒" : cell.card ? cell.card.symbol ?? "?" : (data.style === "stones" ? STONES : MARKS)[players.indexOf(cell.owner)] ?? "?");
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
        : tr.t("cards.count", { count: hand });
      lines.push(tr.t("cards.hand", { player: nameOf(view, p, tr), cards }));
    }
    return lines.join("\n");
  },
  dice: (data, view, viewer, tr) => tr.t("dice.values", { values: data.values.length ? data.values.join(" ") : tr.t("dice.none") }),
  score: (data, view, viewer, tr) => tr.t("score.line", { scores: Object.entries(data.scores).map(([k, v]) => tr.t("score.entry", { name: nameOf(view, k, tr), points: tr.number(v) })).join(" · ") }),
  timer: (data, view, viewer, tr) => (data.deadline === null ? "" : tr.t("timer.left", { seconds: tr.number(Math.ceil(data.remaining / 1000)) })),
  questions(data, view, viewer, tr) {
    if (data.done) return tr.t("questions.done");
    const { choices } = data.current;
    const lines = [tr.t("questions.header", { n: data.index + 1, total: data.total, question: questionText(tr, data.current) })];
    if (data.current.clues) (tr.question(data.current.id).clues || []).slice(0, data.current.clues).forEach((clue, i) => lines.push(tr.t("questions.clue", { n: i + 1, clue })));
    choices.forEach((original, i) => lines.push(`  ${i + 1}. ${choiceText(tr, data.current, original)}`));
    if (data.answered.length) lines.push(tr.t("questions.answered", { players: tr.list(data.answered.map((p) => nameOf(view, p, tr))) }));
    return lines.join("\n");
  },
  "rule.push-your-luck": (data, view, viewer, tr) => [data.lastBust && tr.t("luck.bust", { player: nameOf(view, data.lastBust.player, tr) }), tr.t("luck.total", { total: tr.number(data.turnTotal) })].filter(Boolean).join("\n"),
  "rule.shedding": (data, view, viewer, tr) => (data.declaredSuit ? tr.t("shedding.declared", { suit: suitText(tr, data.declaredSuit) }) : ""),
  entry: (data, view, viewer, tr) => (data.autoSubmit ? "" : tr.t("entry.draft", { value: data.draft.map((k) => keyLabel(data, k, tr)).join(" ") || "-" })),
  "rule.hangman": (data, view, viewer, tr) => [
    data.pattern.length && tr.t("hangman.word", { round: tr.number(data.round), rounds: tr.number(data.rounds), theme: themeText(tr, data.theme) }),
    data.pattern.length && data.pattern.map((l) => l ?? "_").join(" "),
    tr.t("hangman.errors", { errors: tr.number(data.errors), max: tr.number(data.maxErrors) }),
    data.last && (data.last.solved ? tr.t("hangman.solved", { word: data.last.text, player: nameOf(view, data.last.player, tr) }) : tr.t("hangman.failed", { word: data.last.text })),
  ].filter(Boolean).join("\n"),
  "rule.mystery-word": (data, view, viewer, tr) => [
    tr.t("mystery.tries", { n: tr.number(Math.min(data.tries.length + 1, data.maxTries)), max: tr.number(data.maxTries) }),
    ...data.tries.map((t) => t.word.map((l, i) => `${l}${{ correct: "+", present: "?", absent: "-" }[t.marks[i]]}`).join(" ")),
    data.solution && tr.t("mystery.solution", { word: data.solution }),
  ].filter(Boolean).join("\n"),
  "rule.anagram": (data, view, viewer, tr) => [data.active && tr.t("anagram.word", { theme: themeText(tr, data.theme) }), data.last && (data.last.solved ? tr.t("anagram.solved", { word: data.last.text, player: nameOf(view, data.last.player, tr) }) : tr.t("anagram.failed", { word: data.last.text }))].filter(Boolean).join("\n"),
  "rule.word-search": (data, view, viewer, tr) => [
    ...Array.from({ length: data.rows }, (_, r) => data.letters.slice(r * data.cols, (r + 1) * data.cols).join(" ")),
    tr.t("search.words", { found: tr.number(data.words.filter((w) => w.by).length), total: tr.number(data.words.length) }),
    data.words.map((w) => (w.by ? `[${w.text}]` : w.text)).join(", "),
  ].join("\n"),
  "rule.clue-rounds": (data, view, viewer, tr) => [
    data.card ? `${tr.t("clues.theme", { theme: themeText(tr, data.card.theme) })} : ${data.card.text}` : view.current && tr.t(data.holder === "guesser" ? "clues.readyGuesser" : "clues.readyGiver", { player: nameOf(view, view.current, tr) }),
    tr.t("clues.count", { found: tr.number(data.found), skipped: tr.number(data.skipped) }),
    data.card && data.left != null && tr.t("clues.turnLeft", { count: data.left }),
    tr.t("clues.remaining", { count: tr.number(data.remaining) }),
  ].filter(Boolean).join("\n"),
  "rule.secret-role": (data, view, viewer, tr) => {
    if (data.result) return [tr.t("role.wordWas", { word: data.result.word }), tr.t("role.intruderWas", { player: nameOf(view, data.result.intruder, tr) })].join("\n");
    if (data.role) return data.role.intruder ? tr.t("role.intruder", { theme: themeText(tr, data.role.theme) }) : tr.t("role.word", { word: data.role.word });
    return data.phase === "talk" ? tr.t("role.talk") : data.phase === "vote" ? tr.t("role.vote", { player: nameOf(view, viewer, tr) }) : "";
  },
  "rule.higher-lower": (data, view, viewer, tr) => [
    tr.t("number.range", { min: tr.number(data.min), max: tr.number(data.max) }),
    ...data.tries.slice(-5).map((t) => tr.t(`number.${t.hint}`, { player: nameOf(view, t.player, tr), value: tr.number(t.value) })),
    data.secret !== null && tr.t("number.secret", { value: tr.number(data.secret) }),
  ].filter(Boolean).join("\n"),
  "rule.code-breaker": (data, view, viewer, tr) => [
    tr.t("code.tries", { n: tr.number(data.tries.length), max: tr.number(data.maxTries), length: tr.number(data.length) }),
    ...data.tries.map((t) => `${t.code.map((c) => tr.t(`color.${c}`)).join(" ")} → ${tr.t("code.result", { exact: tr.number(t.exact), near: tr.number(t.near) })}`),
  ].join("\n"),
  "rule.minesweeper": (data, view, viewer, tr) => [
    tr.t("mines.left", { mines: tr.number(data.mines), flags: tr.number(data.flags) }),
    ...Array.from({ length: data.rows }, (_, r) => data.cells.slice(r * data.cols, (r + 1) * data.cols).map((c) => (c.open ? (c.count || ".") : c.mine ? "*" : c.flag ? "F" : "#")).join(" ")),
  ].join("\n"),
  track: (data, view, viewer, tr) => [
    data.cells.map((c, i) => (i === 0 ? "▶" : c ? TRACK_SYMBOLS[c.kind] : !data.loop && i === data.length - 1 ? "⚑" : "·")).join(""),
    ...trackLines(data, view, tr),
  ].join("\n"),
  inventory: (data, view, viewer, tr) => inventoryLine(data, view, tr),
  "rule.sliding": (data, view, viewer, tr) => [
    tr.t("sliding.moves", { moves: tr.number(data.moves) }),
    ...Array.from({ length: data.size }, (_, r) => data.tiles.slice(r * data.size, (r + 1) * data.size).map((t) => String(t || "").padStart(2)).join(" ")),
  ].join("\n"),
};

Object.assign(renderers, textRenderers, puzzleTextRenderers, realtimeTextRenderers);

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
  const special = describeBoardAction(view, action, tr) ?? describePuzzleAction(view, action, tr) ?? describeRealtimeAction(view, action, tr);
  if (special) return special;
  switch (verb) {
    case "place": return p.row === undefined ? tr.t("action.placeColumn", { col: p.col + 1 }) : tr.t("action.placeCell", { row: p.row + 1, col: p.col + 1 });
    case "play": {
      const card = cardLabel(data.hands[action.player].find((c) => c.id === p.card), tr);
      return p.suit ? tr.t("action.playWild", { card, suit: suitText(tr, p.suit) }) : tr.t("action.play", { card });
    }
    case "draw": return tr.t("action.draw");
    case "pass": return tr.t("action.pass");
    case "pause": return tr.t("action.pause");
    case "resume": return tr.t("action.resume");
    case "roll": return tr.t("action.roll");
    case "hold": return tr.t("action.hold");
    case "flag": return tr.t("action.flag", { row: p.row + 1, col: p.col + 1 });
    case "flip": return tr.t("action.flip", { row: p.row + 1, col: p.col + 1 });
    case "answer": return choiceText(tr, data.current, data.current.choices[p.choice]);
    case "key": return tr.t("action.key", { key: keyLabel(data, p.key, tr) });
    case "erase": return tr.t("entry.erase");
    case "submit": return tr.t("entry.submit");
    case "tap": return tr.t("action.placeCell", { row: p.row + 1, col: p.col + 1 });
    case "reveal": return tr.t("action.reveal", { row: p.row + 1, col: p.col + 1 });
    case "mode": return tr.t("mines.switch");
    case "move": return view.modules[module]?.type === "track" ? tr.t("action.move", { steps: tr.number(data.pending.values[p.die]) }) : tr.t("sliding.tile", { n: data.tiles[p.index] });
    case "start": return tr.t("clues.start");
    case "found": return tr.t("clues.found");
    case "skip": return tr.t("clues.skip");
    case "seen": return tr.t("role.seen");
    case "vote": return p.target === undefined ? tr.t("role.startVote") : tr.t("action.vote", { player: nameOf(view, p.target, tr) });
    default: return tr.t("action.unknown", { type: action.type });
  }
}
