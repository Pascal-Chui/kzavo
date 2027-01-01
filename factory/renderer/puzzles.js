// Renderer DOM des jeux de la vague 4 : grilles logiques (sudoku, calcudoku, nonogramme,
// déduction), chemins de couleurs, calculs, groupes de mots, quiz à paliers, frise.
// Même principe que boards.js : il ne lit que la vue et les actions légales, et tout texte
// vient du traducteur. Les choix en cours (case sélectionnée, outil, premier nombre) restent
// dans le DOM : le moteur ne voit que des coups complets.
import { animateCells, animateGroups } from "./letters.js";
import { el } from "./dom.js";
import { valueLabel, cageText, cageOf, clueText, puzzleLine, flowLine, combineLast, groupsFeedback, ladderLine, ladderLast, eventText, yearText, slotText, timelineLast, timelineLine } from "./puzzles-text.js";

// Choix locaux qui survivent au redessin (une partie à la fois par page).
const local = new Map();
const memo = (key, init) => {
  if (!local.has(key)) local.set(key, init());
  return local.get(key);
};

const cellGrid = (cols, ...classes) => {
  const grid = el("div", { className: ["kz-grid", ...classes].join(" ") });
  grid.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
  grid.style.setProperty("--cols", cols);
  return grid;
};
// Bloc redessiné sur place quand un choix local change (case, outil, premier nombre).
// Le bloc neuf garde la taille choisie par fit.js pour l'ancien (largeur des grilles, zoom),
// puis la page réajuste le plateau : un clavier qui apparaît le fait réduire, jamais déborder.
const FIT_TARGETS = ".kz-grid, .kz-dots";
function live(build) {
  let node = null;
  const redraw = () => {
    const fresh = build(redraw);
    if (node) {
      const widths = [...node.querySelectorAll?.(FIT_TARGETS) ?? []].map((g) => g.style.maxWidth);
      [...fresh.querySelectorAll?.(FIT_TARGETS) ?? []].forEach((g, i) => { if (widths[i]) g.style.maxWidth = widths[i]; });
      if (node.style?.zoom) fresh.style.zoom = node.style.zoom;
      node.replaceWith(fresh);
      globalThis.dispatchEvent?.(new Event("resize"));
    }
    node = fresh;
  };
  redraw();
  return node;
}
const cellName = (tr, i, cols) => tr.t("ui.cell", { row: Math.floor(i / cols) + 1, col: (i % cols) + 1 });

export function renderPuzzles(type, id, data, h) {
  const { view, tr, legal, used, button, line, onAct } = h;
  const mine = (verb) => legal.filter((a) => a.type === `${id}.${verb}`);
  const mark = (list) => { for (const a of list) used.add(a); return list; };
  const actor = legal[0]?.player;
  const key = `${view.game}:${id}`;

  if (type === "puzzle") {
    const sets = mark(mine("set"));
    const [hint] = mark(mine("hint"));
    const state = memo(key, () => ({ selected: null, tool: 1 }));
    const shown = data.solution ?? data.values;
    return [live((redraw) => {
    const block = el("section", { className: `kz-block kz-puzzle kind-${data.kind}` });
    const info = puzzleLine(data, tr);
    // Décompte (erreurs, indices) : recopié dans la colonne par la page (placeInfo).
    if (info) block.append(line(info, ["kz-line", "kz-count"].join(" ")));
    const setFor = (cell, value) => sets.find((a) => a.payload.cell === cell && a.payload.value === value);

    if (data.kind === "nonogram") {
      // Indices des colonnes en haut, des lignes à gauche ; un outil « noircir » ou « croix ».
      const grid = cellGrid(data.cols + 1, "kz-nonogram");
      const nonoCells = [];
      grid.append(el("span", { className: "kz-corner" }));
      data.clues.colClues.forEach((clue) => grid.append(el("span", { className: "kz-clue col", textContent: (clue.length ? clue : [0]).join("\n") })));
      for (let r = 0; r < data.rows; r++) {
        grid.append(el("span", { className: "kz-clue row", textContent: (data.clues.rowClues[r].length ? data.clues.rowClues[r] : [0]).join(" ") }));
        for (let c = 0; c < data.cols; c++) {
          const i = r * data.cols + c;
          const v = shown[i];
          const next = v === state.tool ? 0 : state.tool;
          const cell = button(v === 2 ? "×" : "", setFor(i, next), { className: `kz-cell nono v${v}${data.fixed[i] ? " given" : ""}`, ariaLabel: `${cellName(tr, i, data.cols)} : ${valueLabel(data, i, v, tr)}` });
          nonoCells.push(cell);
          grid.append(cell);
        }
      }
      const tools = el("div", { className: "kz-row kz-tools", role: "group", ariaLabel: tr.t("puzzle.tool") }, [1, 2].map((tool) =>
        el("button", { type: "button", className: `kz-tool${state.tool === tool ? " active" : ""}`, textContent: tr.t(tool === 1 ? "puzzle.fill" : "puzzle.cross"), ariaPressed: String(state.tool === tool), disabled: data.over, onclick: () => { state.tool = tool; redraw(); } })));
      animateCells(`${id}:nono`, nonoCells, nonoCells.map((_, i) => String(shown[i])));
      block.append(grid, tools);
    } else {
      // Sudoku, calcudoku, déduction : choisir une case, puis une valeur sur le pavé.
      if (data.kind === "deduction") {
        block.append(line(tr.t("logic.help"), "kz-note"));
        block.append(el("ol", { className: "kz-clues", ariaLabel: tr.t("logic.clues") }, data.clues.list.map((c) => el("li", { textContent: clueText(data, c, tr) }))));
      }
      const deduction = data.kind === "deduction";
      const grid = cellGrid(data.cols + (deduction ? 1 : 0), `kz-fill kind-${data.kind}`);
      const fillCells = [], fillSigns = [];
      if (deduction) {
        grid.append(el("span", { className: "kz-corner" }));
        data.names.categories.forEach((cat) => grid.append(el("span", { className: "kz-clue col", textContent: cat.label })));
      }
      const box = data.clues.box;
      for (let i = 0; i < data.rows * data.cols; i++) {
        const r = Math.floor(i / data.cols), c = i % data.cols;
        if (deduction && c === 0) grid.append(el("span", { className: "kz-clue row", textContent: data.names.people[r] }));
        const classes = ["kz-cell", "fill"];
        if (data.fixed[i]) classes.push("given");
        if (state.selected === i) classes.push("selected");
        if (data.wrong?.cell === i) classes.push("wrong");
        if (data.solution && data.values[i] !== data.solution[i]) classes.push("revealed");
        if (box) {
          if ((c + 1) % box[1] === 0 && c + 1 < data.cols) classes.push("edge-r");
          if ((r + 1) % box[0] === 0 && r + 1 < data.rows) classes.push("edge-b");
        }
        let label = null;
        if (data.kind === "cages") {
          const cage = cageOf(data, i);
          const k = data.clues.cages.indexOf(cage);
          const other = (j) => cageOf(data, j) !== cage;
          if (c + 1 < data.cols && other(i + 1)) classes.push("edge-r");
          if (r + 1 < data.rows && other(i + data.cols)) classes.push("edge-b");
          if (cage.cells[0] === i) label = el("span", { className: "kz-cage", textContent: cageText(cage, tr) });
          classes.push(`cage${k % 6}`);
        }
        const v = shown[i];
        const text = v ? (deduction ? valueLabel(data, i, v, tr) : tr.number(v)) : "";
        const spoken = [cellName(tr, i, data.cols), data.kind === "cages" && tr.t("puzzle.cage", { target: tr.number(cageOf(data, i).target), op: tr.t(`op.${cageOf(data, i).op}`) }), valueLabel(data, i, v, tr), data.fixed[i] && tr.t("puzzle.given")].filter(Boolean).join(" : ");
        const node = el("button", { type: "button", className: classes.join(" "), ariaLabel: spoken, ariaPressed: String(state.selected === i), disabled: data.over || data.fixed[i], onclick: () => { state.selected = i; redraw(); } }, label, el("span", { className: "kz-value", textContent: text }));
        grid.append(node);
        fillCells.push(node);
        fillSigns.push(String(v));
      }
      // Chiffre posé : il apparaît en douceur.
      animateCells(`${id}:fill`, fillCells, fillSigns);
      block.append(grid);
      if (state.selected !== null && !data.fixed[state.selected] && !data.over) {
        const s = state.selected;
        const values = Array.from({ length: data.max }, (_, k) => k + 1);
        const pad = el("div", { className: "kz-row kz-numpad" },
          values.map((v) => button(deduction ? valueLabel(data, s, v, tr) : tr.number(v), setFor(s, v), { className: "kz-key", ariaLabel: tr.t("puzzle.set", { cell: cellName(tr, s, data.cols), value: valueLabel(data, s, v, tr) }) })),
          button(tr.t("puzzle.erase"), setFor(s, 0), { className: "kz-key erase" }));
        block.append(pad);
      } else if (!data.over) block.append(line(tr.t("puzzle.choose"), "kz-instruction"));
    }
    if (hint) block.append(el("div", { className: "kz-row" }, button(tr.t("puzzle.hint"), hint)));
    return block;
    })];
  }

  if (type === "rule.flow") {
    const steps = mark(mine("step"));
    const block = el("section", { className: "kz-block kz-flow" }, line(flowLine(data, tr)));
    const grid = cellGrid(data.size, "kz-flow-grid");
    const ends = new Map(data.ends.flatMap((e, k) => e.map((c) => [c, k])));
    // Dernière vue connue : le glissement du doigt continue pendant les redessins.
    const state = memo(key, () => ({ drag: null }));
    state.data = data;
    const act = (color, cell) => onAct({ type: `${id}.step`, player: actor, payload: { color, cell } });
    const colorAt = (cell) => (ends.has(cell) ? ends.get(cell) : data.cells[cell]);
    // Toucher : un point ou un chemin choisit sa couleur ; une case libre prolonge la couleur active.
    const tap = (cell) => {
      const own = colorAt(cell);
      const color = own >= 0 && own !== undefined ? own : data.active;
      if (color === null || color === undefined) return;
      state.drag = { color, last: cell };
      act(color, cell);
    };
    const allowed = (d, color, cell) => {
      const path = d.paths[color];
      if (path.includes(cell) || d.ends[color].includes(cell)) return true;
      const head = path.at(-1);
      if (head === undefined) return false;
      const dr = Math.abs(Math.floor(head / d.size) - Math.floor(cell / d.size)), dc = Math.abs((head % d.size) - (cell % d.size));
      return dr + dc === 1 && !d.ends.some((e, k) => k !== color && e.includes(cell));
    };
    const move = (e) => {
      if (!state.drag) return;
      const target = document.elementFromPoint?.(e.clientX, e.clientY)?.closest?.("[data-flow-cell]");
      if (!target) return;
      const cell = Number(target.dataset.flowCell);
      if (cell === state.drag.last || !allowed(state.data, state.drag.color, cell)) return;
      state.drag.last = cell;
      act(state.drag.color, cell);
    };
    const stop = () => {
      state.drag = null;
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerup", stop);
    };
    for (let i = 0; i < data.size * data.size; i++) {
      const color = colorAt(i);
      const dot = ends.has(i);
      const spoken = [cellName(tr, i, data.size), dot ? tr.t("flow.dot", { n: color + 1 }) : color >= 0 ? tr.t("flow.color", { n: color + 1 }) : tr.t("ui.emptyCell")].join(" : ");
      const node = el("button", {
        type: "button",
        className: `kz-cell flow${dot ? " dot" : ""}${color >= 0 ? " painted" : ""}${data.active === color && color >= 0 ? " active" : ""}`,
        dataset: { flowCell: String(i), color: String(color ?? -1) },
        ariaLabel: spoken,
        disabled: data.won || !steps.length,
        textContent: dot ? "●" : "",
      });
      node.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        tap(i);
        document.addEventListener("pointermove", move);
        document.addEventListener("pointerup", stop);
      });
      // Clavier (Entrée, Espace) : le clic n'a pas de pointeur (detail = 0).
      node.addEventListener("click", (e) => { if (e.detail === 0) tap(i); });
      grid.append(node);
    }
    block.append(grid);
    if (!data.won) block.append(line(tr.t("flow.help"), "kz-note"));
    return [block];
  }

  if (type === "rule.combine") {
    const combos = mark(mine("combine"));
    const submits = mark(mine("submit"));
    const [undo] = mark(mine("undo"));
    const [pass] = mark(mine("pass"));
    const state = memo(key, () => ({ a: null, op: null }));
    if (state.a !== null && data.tiles[state.a]?.used !== false) Object.assign(state, { a: null, op: null });
    return [live((redraw) => {
    const block = el("section", { className: "kz-block kz-combine" },
      el("p", { className: "kz-target", textContent: tr.t("combine.target", { target: tr.number(data.target) }) }),
      line(tr.t("combine.round", { round: tr.number(data.round), rounds: tr.number(data.rounds) })));
    const tiles = el("div", { className: "kz-row kz-numbers" });
    for (const t of data.tiles.filter((x) => !x.used)) {
      const pick = () => {
        if (state.a === null || state.a === t.id) Object.assign(state, { a: state.a === t.id ? null : t.id, op: null });
        else if (state.op) {
          const action = combos.find((c) => c.payload.a === state.a && c.payload.b === t.id && c.payload.op === state.op);
          Object.assign(state, { a: null, op: null });
          if (action) return onAct(action);
        } else state.a = t.id;
        return redraw();
      };
      tiles.append(el("button", { type: "button", className: `kz-tile${state.a === t.id ? " selected" : ""}${t.from ? " made" : ""}`, textContent: tr.number(t.value), ariaPressed: String(state.a === t.id), disabled: !combos.length && !submits.length, onclick: pick }));
    }
    const ops = el("div", { className: "kz-row kz-ops" }, ["+", "-", "×", "÷"].map((op) =>
      el("button", { type: "button", className: `kz-op${state.op === op ? " selected" : ""}`, textContent: op === "-" ? "−" : op, ariaLabel: tr.t(`op.${op}`), ariaPressed: String(state.op === op), disabled: state.a === null, onclick: () => { state.op = op; redraw(); } })));
    block.append(tiles, ops);
    const row = el("div", { className: "kz-row kz-actions" });
    const chosen = state.a !== null ? submits.find((s) => s.payload.tile === state.a) : data.useAll ? submits[0] : null;
    if (chosen) row.append(button(tr.t("combine.submit", { value: tr.number(data.tiles[chosen.payload.tile].value) }), chosen, { className: "kz-submit" }));
    if (undo) row.append(button(tr.t("combine.undo"), undo));
    if (pass) row.append(button(tr.t("combine.pass"), pass));
    block.append(row);
    block.append(line(tr.t(data.useAll ? "combine.useAll" : "combine.pick"), "kz-note"));
    const last = combineLast(data, view, tr);
    if (last) block.append(line(last, "kz-note"));
    return block;
    })];
  }

  if (type === "rule.groups") {
    const toggles = mark(mine("toggle"));
    const [submit] = mark(mine("submit"));
    const [clear] = mark(mine("clear"));
    const [shuffle] = mark(mine("shuffle"));
    const block = el("section", { className: "kz-block kz-groups" },
      line(`${tr.t("groups.mistakes", { count: tr.number(data.mistakes), max: tr.number(data.allowed) })} · ${groupsFeedback(data, tr)}`));
    const band = (g, k, missed) => el("div", { className: `kz-band level${g.level}${missed ? " missed" : ""}` }, el("strong", { textContent: g.label }), el("span", { textContent: g.words.join(" · ") }));
    const bands = data.found.map((g, k) => band(g, k, false));
    block.append(...bands);
    const grid = cellGrid(4, "kz-words");
    for (const word of data.words) {
      const action = toggles.find((a) => a.payload.word === word);
      grid.append(button(word, action, { className: `kz-word${word.length > 9 ? " long" : ""}${data.selected.includes(word) ? " selected" : ""}`, ariaPressed: String(data.selected.includes(word)) }));
    }
    block.append(grid);
    animateGroups(`${id}:groups`, bands, grid, data.mistakes);
    if (data.missed.length) {
      block.append(line(tr.t("groups.missed")));
      data.missed.forEach((g, k) => block.append(band(g, k, true)));
    }
    block.append(el("div", { className: "kz-row kz-actions" }, button(tr.t("groups.shuffle"), shuffle), button(tr.t("groups.clear"), clear), button(tr.t("groups.submit"), submit, { className: "kz-submit" })));
    return [block];
  }

  if (type === "rule.ladder") {
    const answers = mark(mine("answer"));
    const jokers = mark(mine("joker"));
    const [stop] = mark(mine("stop"));
    // Même présentation que les quiz : carte de question sombre, réponses en tuiles de couleur,
    // jokers centrés dessous ; l'échelle des gains à côté sur ordinateur.
    const main = el("div", { className: "kz-ladder-main" }, line(ladderLine(data, tr)));
    const last = ladderLast(data, tr);
    if (last) main.append(line(last, "kz-note"));
    if (data.current) {
      const q = tr.question(data.current.id);
      main.append(el("div", { className: "kz-quiz-card" }, el("p", { className: "kz-question", textContent: q.q })));
      main.append(el("div", { className: "kz-choices" }, data.current.choices.map((original, i) =>
        data.removed.includes(i) ? el("span", { className: "kz-answer removed", ariaHidden: "true" }) : button(q.choices[original], answers.find((a) => a.payload.choice === i), { className: "kz-answer", dataset: { k: String(i % 4) } }))));
      const row = el("div", { className: "kz-row kz-actions" }, jokers.map((j) => button(tr.t(`ladder.joker.${j.payload.kind}`), j)));
      if (stop) row.append(button(tr.t("ladder.stop", { prize: tr.number(data.prizes[data.step - 1]) }), stop));
      main.append(row);
    }
    const block = el("section", { className: "kz-block kz-quiz kz-ladder" }, main);
    // L'échelle des gains, de la plus haute marche à la plus basse.
    const steps = el("ol", { className: "kz-steps", reversed: true });
    for (let k = data.prizes.length - 1; k >= 0; k--) {
      steps.append(el("li", { className: `${k === data.step && !data.over ? "current" : ""}${k < data.step ? " done" : ""}${data.safe.includes(k) ? " safe" : ""}`, value: k + 1, textContent: `${tr.number(data.prizes[k])}${data.safe.includes(k) ? ` · ${tr.t("ladder.safe")}` : ""}` }));
    }
    block.append(steps);
    return [block];
  }

  if (type === "rule.timeline") {
    const places = mark(mine("place"));
    const block = el("section", { className: "kz-block kz-timeline" }, line(timelineLine(data, tr)));
    const last = timelineLast(data, view, tr);
    if (last) block.append(line(last, "kz-note"));
    // La frise affichée : celle du joueur qui doit placer (ou du spectateur en fin de partie).
    const who = view.current ?? h.viewer ?? Object.keys(data.lines)[0];
    if (data.current) block.append(el("p", { className: "kz-event current", textContent: tr.t("timeline.current", { event: eventText(data.current.id, tr) }) }));
    const line_ = data.lines[who] ?? [];
    const list = el("ol", { className: "kz-line-events", ariaLabel: tr.t("timeline.line", { player: h.name(who) }) });
    const slot = (k) => {
      const action = places.find((a) => a.payload.slot === k);
      return action ? el("li", { className: "kz-line-slot" }, button(tr.t("timeline.place"), action, { className: "kz-place", ariaLabel: slotText(line_, k, tr) })) : null;
    };
    line_.forEach((e, k) => {
      const s = slot(k);
      if (s) list.append(s);
      list.append(el("li", { className: "kz-event" }, el("strong", { textContent: yearText(e.year, tr) }), el("span", { textContent: eventText(e.id, tr) })));
    });
    const end = slot(line_.length);
    if (end) list.append(end);
    block.append(el("p", { className: "kz-line", textContent: tr.t("timeline.line", { player: h.name(who) }) }), list);
    const others = Object.entries(data.lines).filter(([p]) => p !== who);
    if (others.length) block.append(line(others.map(([p, l]) => `${h.name(p)} : ${tr.number(l.length)}`).join(" · "), "kz-note"));
    return [block];
  }
  return null;
}
