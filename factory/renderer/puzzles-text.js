// Rendu texte et descriptions des jeux de la vague 4 : grilles logiques, chemins de couleurs,
// calculs, groupes de mots, quiz à paliers, frise. Aucun texte en dur : tout passe par le
// traducteur (les contenus de déduction et de groupes sont écrits dans chaque langue).
const nameOf = (view, id, tr) => {
  const index = view.players.findIndex((p) => p.id === id);
  const player = view.players[index];
  return player?.name || tr.t("player.default", { n: index + 1 });
};
const cellName = (tr, i, cols) => tr.t("ui.cell", { row: Math.floor(i / cols) + 1, col: (i % cols) + 1 });

// ── Grilles logiques ──
export function valueLabel(data, cell, value, tr) {
  if (data.kind === "nonogram") return tr.t(value === 1 ? "puzzle.filled" : value === 2 ? "puzzle.crossed" : "puzzle.empty");
  if (!value) return tr.t("puzzle.empty");
  if (data.kind === "deduction") return data.names.categories[cell % data.cols].items[value - 1].label;
  return tr.number(value);
}
export const cageText = (cage, tr) => (cage.op === "=" ? tr.number(cage.target) : `${tr.number(cage.target)} ${cage.op}`);
export const cageOf = (data, cell) => data.clues.cages.find((c) => c.cells.includes(cell));

// Indice de déduction : « Léa boit du thé. », « La personne qui a un chat ne boit pas de café. »
export function clueText(data, clue, tr) {
  const item = (c, i) => data.names.categories[c].items[i];
  if (clue.t === "is" || clue.t === "not") return tr.t("logic.person", { person: data.names.people[clue.p], what: item(clue.c, clue.i)[clue.t === "is" ? "pos" : "neg"] });
  return tr.t("logic.link", { a: item(clue.c, clue.i).pos, b: item(clue.d, clue.j)[clue.t === "same" ? "pos" : "neg"] });
}

export function puzzleLine(data, tr) {
  const parts = [];
  if (data.allowed !== null && data.allowed !== undefined) parts.push(tr.t("puzzle.mistakes", { count: tr.number(data.mistakes), max: tr.number(data.allowed) }));
  if (data.hintsLeft || data.hintsUsed) parts.push(tr.t("puzzle.hints", { count: data.hintsLeft }));
  if (data.won) parts.push(tr.t("puzzle.won"));
  if (data.lost) parts.push(tr.t("puzzle.lost"));
  return parts.join(" · ");
}

function puzzleText(data, view, viewer, tr) {
  const lines = [puzzleLine(data, tr)].filter(Boolean);
  const shown = data.solution ?? data.values;
  if (data.kind === "nonogram") {
    data.clues.rowClues.forEach((clue, r) => lines.push(`${tr.t("puzzle.rowClue", { n: r + 1, clue: clue.join(" ") || "0" })}   ${shown.slice(r * data.cols, (r + 1) * data.cols).map((v) => (v === 1 ? "■" : v === 2 ? "×" : "·")).join("")}`));
    data.clues.colClues.forEach((clue, c) => lines.push(tr.t("puzzle.colClue", { n: c + 1, clue: clue.join(" ") || "0" })));
    return lines.join("\n");
  }
  if (data.kind === "deduction") {
    lines.push(`${tr.t("logic.clues")} :`, ...data.clues.list.map((c, k) => `  ${k + 1}. ${clueText(data, c, tr)}`));
    data.names.people.forEach((person, r) => lines.push(`${person} : ${data.names.categories.map((cat, c) => `${cat.label} = ${valueLabel(data, r * data.cols + c, shown[r * data.cols + c], tr)}`).join(", ")}`));
    return lines.join("\n");
  }
  if (data.kind === "cages") lines.push(...data.clues.cages.map((cage) => `${tr.t("puzzle.cage", { target: tr.number(cage.target), op: tr.t(`op.${cage.op}`) })} : ${cage.cells.map((i) => cellName(tr, i, data.cols)).join(", ")}`));
  for (let r = 0; r < data.rows; r++) lines.push(shown.slice(r * data.cols, (r + 1) * data.cols).map((v) => (v ? String(v) : ".")).join(" "));
  return lines.join("\n");
}

// ── Relier les couleurs ──
export const flowLine = (data, tr) => [tr.t("flow.linked", { linked: tr.number(data.linked), total: tr.number(data.ends.length) }), tr.t("flow.filled", { filled: tr.number(data.filled), total: tr.number(data.size * data.size) }), data.won ? tr.t("flow.won") : ""].filter(Boolean).join(" · ");
const COLOR_LETTERS = "ABCDEFGHIJKLMNOP";
function flowText(data, view, viewer, tr) {
  const ends = new Map(data.ends.flatMap((e, k) => e.map((c) => [c, k])));
  const rows = [];
  for (let r = 0; r < data.size; r++) rows.push(Array.from({ length: data.size }, (_, c) => {
    const i = r * data.size + c;
    if (ends.has(i)) return COLOR_LETTERS[ends.get(i)];
    return data.cells[i] >= 0 ? COLOR_LETTERS[data.cells[i]].toLowerCase() : ".";
  }).join(" "));
  return [flowLine(data, tr), ...rows].join("\n");
}

// ── Combiner des nombres ──
export const stepsText = (steps, tr) => steps.map((s) => `${tr.number(s.a)} ${s.op} ${tr.number(s.b)} = ${tr.number(s.value)}`).join(" ; ");
export function combineLast(data, view, tr) {
  const last = data.last;
  if (!last) return "";
  const who = nameOf(view, last.player, tr);
  const head = last.value === null ? tr.t("combine.passed", { player: who, target: tr.number(last.target) }) : tr.t("combine.last", { player: who, value: tr.number(last.value), target: tr.number(last.target), count: last.points });
  return `${head} · ${tr.t("combine.solution", { steps: stepsText(last.solution, tr) })}`;
}
function combineText(data, view, viewer, tr) {
  return [
    `${tr.t("combine.target", { target: tr.number(data.target) })} · ${tr.t("combine.round", { round: tr.number(data.round), rounds: tr.number(data.rounds) })}`,
    data.tiles.filter((t) => !t.used).map((t) => tr.number(t.value)).join("  "),
    data.useAll ? tr.t("combine.useAll") : "",
    combineLast(data, view, tr),
  ].filter(Boolean).join("\n");
}

// ── Groupes de mots ──
export function groupsFeedback(data, tr) {
  if (data.over) return tr.t(data.missed.length ? "groups.lost" : "groups.won");
  if (data.last?.found !== undefined) return tr.t("groups.found", { label: data.found.at(-1)?.label ?? "" });
  if (data.last?.wrong) return tr.t(data.last.near ? "groups.near" : "groups.wrong");
  return tr.t("groups.help");
}
function groupsText(data, view, viewer, tr) {
  return [
    `${tr.t("groups.mistakes", { count: tr.number(data.mistakes), max: tr.number(data.allowed) })} · ${groupsFeedback(data, tr)}`,
    ...data.found.map((g) => `✔ ${g.label} : ${g.words.join(", ")}`),
    data.words.map((w) => (data.selected.includes(w) ? `[${w}]` : w)).join(" · "),
    ...(data.missed.length ? [`${tr.t("groups.missed")} :`, ...data.missed.map((g) => `  ${g.label} : ${g.words.join(", ")}`)] : []),
  ].filter(Boolean).join("\n");
}

// ── Quiz à paliers ──
export function ladderLine(data, tr) {
  if (data.over) return tr.t("ladder.end", { prize: tr.number(data.prize) });
  const banked = data.safe.filter((k) => k < data.step).map((k) => data.prizes[k]).at(-1) ?? 0;
  return `${tr.t("ladder.step", { step: tr.number(data.step + 1), steps: tr.number(data.steps), prize: tr.number(data.prizes[data.step]) })} · ${tr.t("ladder.banked", { prize: tr.number(banked) })}`;
}
export function ladderLast(data, tr) {
  if (!data.last) return "";
  const q = tr.question(data.last.id);
  return data.last.correct ? tr.t("ladder.right") : tr.t("ladder.wrong", { answer: q.choices[data.last.choices[data.last.answer]] });
}
function ladderText(data, view, viewer, tr) {
  const lines = [ladderLine(data, tr), ladderLast(data, tr)];
  if (data.current) {
    const q = tr.question(data.current.id);
    lines.push(q.q, ...data.current.choices.map((original, i) => (data.removed.includes(i) ? "" : `  ${i + 1}. ${q.choices[original]}`)));
  }
  return lines.filter(Boolean).join("\n");
}

// ── Frise ──
export const yearText = (year, tr) => (year < 0 ? tr.t("timeline.bc", { year: tr.number(-year) }) : String(year));
export const eventText = (id, tr) => tr.question(id).q;
export function slotText(line, slot, tr) {
  if (!line.length) return tr.t("timeline.place");
  if (slot === 0) return tr.t("timeline.first", { event: `${eventText(line[0].id, tr)} (${yearText(line[0].year, tr)})` });
  if (slot === line.length) return tr.t("timeline.last", { event: `${eventText(line.at(-1).id, tr)} (${yearText(line.at(-1).year, tr)})` });
  return tr.t("timeline.between", { a: yearText(line[slot - 1].year, tr), b: yearText(line[slot].year, tr) });
}
export function timelineLast(data, view, tr) {
  const last = data.last;
  if (!last) return "";
  return `${nameOf(view, last.player, tr)} · ${tr.t(last.correct ? "timeline.right" : "timeline.wrong", { event: eventText(last.id, tr), year: yearText(last.year, tr) })}`;
}
export const timelineLine = (data, tr) => [tr.t("timeline.goal", { goal: tr.number(data.goal) }), data.lives !== null ? tr.t("timeline.lives", { errors: tr.number(data.errors), lives: tr.number(data.lives) }) : "", tr.t("timeline.left", { count: data.left })].filter(Boolean).join(" · ");
function timelineText(data, view, viewer, tr) {
  const lines = [timelineLine(data, tr), timelineLast(data, view, tr)];
  if (data.current) lines.push(tr.t("timeline.current", { event: eventText(data.current.id, tr) }));
  for (const [player, line] of Object.entries(data.lines)) {
    lines.push(`${tr.t("timeline.line", { player: nameOf(view, player, tr) })} :`, ...line.map((e) => `  ${yearText(e.year, tr)} · ${eventText(e.id, tr)}`));
  }
  return lines.filter(Boolean).join("\n");
}

export const puzzleTextRenderers = {
  puzzle: puzzleText,
  "rule.flow": flowText,
  "rule.combine": combineText,
  "rule.groups": groupsText,
  "rule.ladder": ladderText,
  "rule.timeline": timelineText,
};

// Description d'un coup des jeux de la vague 4 (null si le verbe n'est pas d'ici).
export function describePuzzleAction(view, action, tr) {
  const [module, verb] = action.type.split(".");
  const type = view.modules[module]?.type;
  const data = view.modules[module]?.data;
  const p = action.payload;
  if (type === "puzzle") return verb === "hint" ? tr.t("puzzle.hint") : tr.t("puzzle.set", { cell: cellName(tr, p.cell, data.cols), value: valueLabel(data, p.cell, p.value, tr) });
  if (type === "rule.flow") return tr.t("flow.step", { color: tr.t("flow.color", { n: p.color + 1 }), cell: cellName(tr, p.cell, data.size) });
  if (type === "rule.combine") {
    if (verb === "combine") return tr.t("combine.calc", { a: tr.number(data.tiles[p.a].value), op: p.op, b: tr.number(data.tiles[p.b].value) });
    if (verb === "submit") return tr.t("combine.submit", { value: tr.number(data.tiles[p.tile].value) });
    return tr.t(`combine.${verb}`);
  }
  if (type === "rule.groups") return verb === "toggle" ? tr.t("groups.toggle", { word: p.word }) : tr.t(`groups.${verb}`);
  if (type === "rule.ladder") {
    if (verb === "answer") return tr.question(data.current.id).choices[data.current.choices[p.choice]];
    if (verb === "joker") return tr.t(`ladder.joker.${p.kind}`);
    return tr.t("ladder.stop", { prize: tr.number(data.step ? data.prizes[data.step - 1] : 0) });
  }
  if (type === "rule.timeline") return slotText(data.lines[action.player ?? view.current], p.slot, tr);
  return null;
}
