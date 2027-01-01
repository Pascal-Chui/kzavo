// Renderer DOM des plateaux de la vague 3 : pièces et déplacements, pierres, tas, trous,
// flottes, traits, tuiles, gemmes, blocs. Même principe que dom.js : il ne lit que la vue et
// les actions légales ; aucun texte n'est écrit ici (tout vient du traducteur).
//
// Sélection en deux temps (pièce puis case d'arrivée, ou deux tuiles) : gérée dans le DOM,
// sans action du moteur, pour que l'IA et les sauvegardes ne voient que des coups complets.
import { animateCells, animateStrokes, animateTaken } from "./letters.js";
import { EASE, EASE_IN, EASE_OUT, MS, VANISH } from "./motion.js";
import { el } from "./dom.js";
import { IMAGE_PIECES, isPushPiece, pieceImage, animatePieces } from "./stones.js";
import { mahjongArt, tileArtName, blockTint, animateTilt, animateBlocks, animatePairs } from "./tiles.js";

// Awalé : couleurs des graines et places dans un trou (centre de chaque graine, en % du trou ;
// légère rotation pour un tas naturel). Au-delà de 12 graines, seul le nombre change.
const SEED_COLORS = ["red-1", "orange-1", "cream-1", "red-2", "orange-2", "cream-2"];
const SEED_SLOTS = [[38, 38, -20], [62, 38, 15], [38, 62, 10], [62, 62, -25], [50, 22, 80], [78, 50, 5], [50, 78, -70], [22, 50, 30], [50, 50, 45], [30, 25, -40], [70, 75, 60], [72, 26, -10]];
function seedSpots(count) {
  if (count === 1) return [[50, 50, 10]];
  if (count === 2) return [[38, 50, -15], [62, 50, 20]];
  if (count === 3) return [[50, 36, 70], [37, 60, -20], [63, 60, 15]];
  return SEED_SLOTS.slice(0, Math.min(count, SEED_SLOTS.length));
}
import { PIECE_GLYPHS, TILE_GLYPHS, STONES, pieceName, heapsLine, sowingStores, fleetLine, tiltLine, matchLine, blocksLine, tilesLine, flankLine, surroundLine, dotsLine, boardLine } from "./boards-text.js";

// Gemmes : images des pierres (play/gems/) et animations. On retient le nombre de coups
// restants du dernier rendu : s'il a baissé d'un, le coup qui vient d'être joué est rejoué.
const gemSrc = (k) => new URL(`../play/gems/gem-${k}.webp`, import.meta.url).href;
const gemImage = (k) => el("img", { className: "kz-gem", src: gemSrc(k), alt: "", draggable: false });
let gemLeft = null;
const reducedMotion = () => Boolean(globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
const GEM_GAP = 4;
const gemShift = (dx, dy) => `translate(calc(${dx} * (100% + ${GEM_GAP}px)), calc(${dy} * (100% + ${GEM_GAP}px)))`;
// Échange : les deux pierres se croisent franchement (celle qu'on déplace passe devant, un peu
// soulevée) ; échange refusé : elles partent l'une vers l'autre puis reviennent.
// Les deux pierres volent dans un calque au-dessus du plateau : sans lui, le fond de la case
// voisine passe devant la pierre qui y entre, et l'échange ne se voit presque pas.
function gemSlide(grid, nodes, a, b, refused) {
  if (reducedMotion() || typeof grid.animate !== "function") return null;
  const layer = el("div", { className: "kz-gem-layer" });
  grid.append(layer);
  const fly = (i) => {
    const node = nodes[i], img = node.querySelector(".kz-gem");
    const clone = img.cloneNode();
    clone.classList.add("kz-gem-fly");
    Object.assign(clone.style, { left: `${node.offsetLeft}px`, top: `${node.offsetTop}px`, width: `${node.offsetWidth}px`, height: `${node.offsetHeight}px`, padding: `${Math.round(node.offsetWidth * 0.06)}px` });
    img.style.visibility = "hidden";
    return { node, img, clone };
  };
  const A = fly(a), B = fly(b);
  layer.append(B.clone, A.clone); // la pierre déplacée passe devant
  const dx = B.node.offsetLeft - A.node.offsetLeft, dy = B.node.offsetTop - A.node.offsetTop;
  const move = (clone, x, y, lift) => {
    const at = (k, scale = 1) => `translate(${Math.round(x * k)}px, ${Math.round(y * k)}px) scale(${scale})`;
    const frames = refused
      ? [{ transform: at(0) }, { transform: at(0.5, lift), offset: 0.45 }, { transform: at(0.42, lift), offset: 0.55 }, { transform: at(0) }]
      : [{ transform: at(0) }, { transform: at(0.5, lift), offset: 0.5 }, { transform: at(1) }];
    return clone.animate(frames, { duration: refused ? MS.refused : MS.swap, easing: EASE, fill: "forwards" }).finished;
  };
  const done = Promise.all([move(A.clone, dx, dy, 1.18), move(B.clone, -dx, -dy, 0.9)]);
  if (!refused) return done.catch(() => {});
  // Refus : les pierres reprennent leur place, puis tremblent un peu.
  return done.then(() => {
    layer.remove();
    for (const { node, img } of [A, B]) {
      img.style.visibility = "";
      node.animate([{ transform: "none" }, { transform: "translateX(-3px)" }, { transform: "translateX(3px)" }, { transform: "none" }], { duration: 220, easing: "ease-in-out" });
    }
  }, () => {});
}

// Réaction en chaîne rejouée étape par étape, avec les étapes enregistrées par la règle
// (rules/match.js, last.steps) : les pierres alignées explosent, puis les autres tombent et de
// nouvelles arrivent, et seulement quand tout est posé, les nouvelles lignes explosent à leur
// tour. Deux lignes faites d'un seul échange : un éclair bref sur le plateau (coup rare).
// Explosion après une chute (réaction en chaîne) : quelques étincelles.
//
// Sûreté : le vrai plateau montre TOUJOURS l'état final de la règle. L'animation se joue sur
// une scène posée par-dessus (mêmes cases, fond transparent), avec des images neuves à chaque
// étape. À la fin, en cas d'erreur, de nouveau dessin ou après un délai de secours, la scène
// disparaît et le vrai plateau réapparaît : l'écran ne peut pas rester faux.
let gemRun = 0, gemBusy = false, gemHint = null;
// Indice : après un moment sans jouer, deux pierres d'un échange possible se soulèvent un peu.
const HINT_MS = 8000;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
// Groupes de pierres alignées : pierres voisines de même sorte, parmi celles qui explosent.
function gemGroups(cells, hits, cols) {
  const set = new Set(hits), seen = new Set();
  let count = 0;
  for (const h of hits) {
    if (seen.has(h)) continue;
    count++;
    seen.add(h);
    const stack = [h];
    while (stack.length) {
      const i = stack.pop();
      for (const j of [i - 1, i + 1, i - cols, i + cols]) {
        if (!set.has(j) || seen.has(j) || cells[j] !== cells[i]) continue;
        if (Math.abs(j - i) === 1 && Math.floor(j / cols) !== Math.floor(i / cols)) continue;
        seen.add(j);
        stack.push(j);
      }
    }
  }
  return count;
}
function gemSparkle(cell) {
  for (let k = 0; k < 5; k++) {
    const spark = el("span", { className: "kz-spark" });
    cell.append(spark);
    const angle = (k / 5) * 2 * Math.PI + 0.4;
    const to = (d, scale) => `translate(calc(-50% + ${Math.round(Math.cos(angle) * d)}%), calc(-50% + ${Math.round(Math.sin(angle) * d)}%)) scale(${scale})`;
    spark.animate([
      { transform: to(0, 0.3), opacity: 1 },
      { transform: to(260, 1), opacity: 0.9, offset: 0.6 },
      { transform: to(320, 0.2), opacity: 0 },
    ], { duration: 560, easing: EASE_OUT, fill: "forwards" }).finished.then(() => spark.remove(), () => spark.remove());
  }
}
// Durée prévue d'une étape (pour le délai de secours).
const STEP_MS = 520 + MS.vanish + MS.fall + 10 * MS.fallStep + 200;
function gemReplay(grid, data) {
  const token = ++gemRun;
  const { rows, cols } = data;
  const steps = data.last.steps;
  const stage = el("div", { className: "kz-gem-stage" });
  stage.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
  stage.style.gridTemplateRows = `repeat(${rows}, minmax(0, 1fr))`;
  const cells = Array.from({ length: rows * cols }, () => el("span", { className: "kz-gem-slot" }));
  stage.append(...cells);
  // Une image neuve par case et par étape : aucune trace d'une animation précédente.
  const show = (grid2) => cells.map((cell, i) => { const img = gemImage(grid2[i]); cell.replaceChildren(img); return img; });
  let imgs = show(steps[0].before);
  grid.classList.add("kz-replaying");
  grid.append(stage);
  gemBusy = true;
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    clearTimeout(safety);
    stage.remove();
    grid.classList.remove("kz-replaying");
    if (token === gemRun) gemBusy = false;
  };
  const safety = setTimeout(close, (steps.length + (data.last.reshuffled ? 1 : 0)) * STEP_MS + 1500);
  const alive = () => !closed && token === gemRun && grid.isConnected !== false;
  (async () => {
    for (const [k, step] of steps.entries()) {
      if (k) imgs = show(step.before);
      const hit = step.hits.map((i) => imgs[i]);
      if (k === 0 && gemGroups(step.before, step.hits, cols) >= 2) {
        // Coup rare : deux lignes d'un coup. Le plateau s'éclaire et les pierres clignotent.
        grid.animate([{ boxShadow: "0 0 0 0 rgb(255 214 120 / 0)" }, { boxShadow: "0 0 0 4px rgb(255 214 120 / .9), 0 0 28px 6px rgb(255 214 120 / .55)", offset: 0.3 }, { boxShadow: "0 0 0 0 rgb(255 214 120 / 0)" }], { duration: 620, easing: "ease-out" });
        hit.forEach((img) => img.animate([{ filter: "brightness(1)" }, { filter: "brightness(1.8)" }, { filter: "brightness(1)" }, { filter: "brightness(1.8)" }, { filter: "brightness(1)" }], { duration: 520 }));
        await wait(520);
      } else {
        hit.forEach((img) => img.animate([{ filter: "brightness(1)" }, { filter: "brightness(1.6)" }, { filter: "brightness(1)" }], { duration: 200 }));
        await wait(160);
      }
      if (!alive()) return;
      if (k > 0) step.hits.forEach((i) => gemSparkle(cells[i]));
      hit.forEach((img) => img.animate(VANISH, { duration: MS.vanish - 60, easing: EASE_IN, fill: "forwards" }));
      await wait(MS.vanish - 60);
      if (!alive()) return;
      // Chute : chaque pierre restante descend d'autant de cases vides qu'elle a sous elle ;
      // les nouvelles arrivent d'au-dessus du plateau.
      imgs = show(step.after);
      const gone = new Set(step.hits);
      let longest = 0;
      for (let c = 0; c < cols; c++) {
        const kept = [];
        for (let r = rows - 1; r >= 0; r--) if (!gone.has(r * cols + c)) kept.push(r);
        for (let r = rows - 1, n = 0; r >= 0; r--, n++) {
          const from = n < kept.length ? kept[n] : -(n - kept.length + 1);
          const drop = r - from;
          if (drop <= 0) continue;
          const duration = MS.fall + drop * MS.fallStep;
          longest = Math.max(longest, duration);
          imgs[r * cols + c].animate([{ transform: gemShift(0, -drop) }, { transform: "none", offset: 0.8 }, { transform: gemShift(0, -0.07) }, { transform: "none" }], { duration, easing: EASE_IN, fill: "backwards" });
        }
      }
      await wait(longest + 70);
      if (!alive()) return;
    }
    // Plus aucun échange possible : les pierres s'effacent et le nouveau plateau apparaît.
    if (data.last.reshuffled) {
      imgs.forEach((img) => img.animate(VANISH, { duration: MS.vanish, easing: EASE_IN, fill: "forwards" }));
      await wait(MS.vanish);
      if (!alive()) return;
      imgs = show(data.cells);
      imgs.forEach((img) => img.animate([{ transform: "scale(.35)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: MS.pose, easing: EASE_OUT, fill: "backwards" }));
      await wait(MS.pose);
    }
  })().catch((error) => globalThis.KZAVO_ERRORS?.report("gems.replay", error?.message ?? "")).finally(close);
}

// Relie des cases cliquables : `moves` = [{ a, b, action }] (a : départ, b : arrivée).
// Une seule pièce jouable : ses arrivées sont directement cliquables.
// `choiceArt(action)` : image d'une option quand plusieurs coups partagent départ et arrivée
// (promotion aux échecs : on choisit la pièce en image, pas dans une longue phrase).
export function twoStep(nodes, moves, onAct, { choices, tr, describe, choiceArt, choiceName } = {}) {
  let selected = null;
  const sources = new Set(moves.map((m) => m.a));
  const paint = () => {
    for (const [key, node] of nodes) {
      const isSource = sources.has(key);
      const isTarget = selected !== null && moves.some((m) => m.a === selected && m.b === key);
      node.disabled = !(isSource || isTarget);
      node.classList.toggle("selected", key === selected);
      node.classList.toggle("target", isTarget);
      if (isSource) node.setAttribute("aria-pressed", String(key === selected));
      else node.removeAttribute("aria-pressed");
    }
  };
  if (sources.size === 1) selected = [...sources][0];
  for (const [key, node] of nodes) {
    node.onclick = () => {
      if (selected !== null) {
        const options = moves.filter((m) => m.a === selected && m.b === key);
        if (options.length === 1) return onAct(options[0].action);
        if (options.length > 1 && choices) {
          const art = choiceArt && options.every((m) => choiceArt(m.action));
          const head = art ? [el("p", { className: "kz-promote-head", textContent: tr.t("board.promoteChoose") })] : [];
          choices.replaceChildren(...head, ...options.map((m) => (art
            ? el("button", { type: "button", className: "kz-choice kz-choice-piece", ariaLabel: describe(m.action), onclick: () => onAct(m.action) }, choiceArt(m.action), el("span", { textContent: choiceName(m.action) }))
            : el("button", { type: "button", className: "kz-choice", textContent: describe(m.action), onclick: () => onAct(m.action) }))));
          choices.hidden = false;
          return undefined;
        }
      }
      if (sources.has(key)) selected = selected === key && sources.size > 1 ? null : key;
      if (choices) choices.hidden = true;
      paint();
      return undefined;
    };
  }
  paint();
}

const cellGrid = (cols, ...classes) => {
  const grid = el("div", { className: ["kz-grid", ...classes].join(" ") });
  grid.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
  grid.style.setProperty("--cols", cols);
  return grid;
};
const ownerIndex = (view, id) => view.players.findIndex((p) => p.id === id);

// Glissement du doigt sur un plateau : appelle onSwipe("up" | "down" | "left" | "right").
function swipe(node, onSwipe) {
  let start = null;
  node.addEventListener("pointerdown", (e) => { start = [e.clientX, e.clientY]; });
  node.addEventListener("pointerup", (e) => {
    if (!start) return;
    const dx = e.clientX - start[0], dy = e.clientY - start[1];
    start = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return;
    onSwipe(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
  });
}
const ARROWS = { up: "↑", down: "↓", left: "←", right: "→" };
// Bataille navale : impact et éclaboussure en images (play/naval/), jamais en symboles.
const navalIcon = (name) => el("img", { className: "kz-icon", src: new URL(`../play/naval/${name}.svg`, import.meta.url).href, alt: "", draggable: false });

export function renderBoards(type, id, data, h) {
  const { view, tr, legal, used, button, line, onAct, describe } = h;
  const mine = (verb) => legal.filter((a) => a.type === `${id}.${verb}`);
  const mark = (list) => { for (const a of list) used.add(a); return list; };

  if (type === "board") {
    const pictures = data.cells.some((p) => p && IMAGE_PIECES.has(p.kind));
    const warehouse = data.cells.some((p) => p && isPushPiece(p.kind));
    const grid = cellGrid(data.cols, "kz-pieces", ...(warehouse ? ["kz-warehouse"] : pictures ? ["kz-checkers"] : []));
    const nodes = new Map();
    data.cells.forEach((piece, i) => {
      const row = Math.floor(i / data.cols), col = i % data.cols;
      const floor = data.floor[i];
      const owner = piece ? ownerIndex(view, piece.owner) : -1;
      const shade = data.floor.some((f) => f) ? "" : (row + col) % 2 ? " dark" : " light";
      const last = data.last && (data.last.from === i || data.last.to === i) ? " last" : "";
      const check = piece && data.check.includes(piece.owner) && data.royal.includes(piece.kind) ? " check" : "";
      const spoken = [tr.t("ui.cell", { row: row + 1, col: col + 1 }), floor && tr.t(`board.floor.${floor}`), piece ? pieceName(tr, view, piece) : !floor && tr.t("ui.emptyCell")].filter(Boolean).join(" : ");
      // Pions des Dames, pièces d'échecs, déménageur et caisses : images en relief (stones.js).
      const image = piece && IMAGE_PIECES.has(piece.kind);
      const node = el("button", { type: "button", className: `kz-cell piece-cell${shade}${floor ? ` floor-${floor}` : ""}${last}${check}`, dataset: { owner: String(owner), kind: piece?.kind ?? "" }, textContent: piece && !image ? PIECE_GLYPHS[piece.kind] ?? "?" : "", ariaLabel: spoken });
      if (image) node.append(pieceImage(piece, owner));
      grid.append(node);
      nodes.set(i, node);
    });
    if (pictures) animatePieces(`${id}:${data.rows}x${data.cols}`, nodes, data, view);
    const moves = mark(mine("move")).map((action) => ({ a: action.payload.from, b: action.payload.to, action }));
    const choices = el("div", { className: "kz-row kz-promote", hidden: true });
    // Promotion : chaque pièce proposée en image, avec son nom.
    const promoted = (action) => action.payload.promote;
    const choiceArt = (action) => IMAGE_PIECES.has(promoted(action)) && data.cells[action.payload.from]
      ? pieceImage({ kind: promoted(action) }, ownerIndex(view, data.cells[action.payload.from].owner)) : null;
    const choiceName = (action) => tr.t(`piece.${promoted(action)}`);
    if (moves.length) twoStep(nodes, moves, onAct, { choices, tr, describe, choiceArt, choiceName });
    else for (const node of nodes.values()) node.disabled = true;
    const block = el("section", { className: "kz-block" }, grid, choices);
    // Une seule pièce qui bouge (pousse-caisses) : croix directionnelle en plus des cases.
    const sources = new Set(moves.map((m) => m.a));
    if (sources.size === 1 && moves.every((m) => m.action.payload.promote === undefined)) {
      const from = [...sources][0];
      const dir = (to) => (to === from - data.cols ? "up" : to === from + data.cols ? "down" : to === from - 1 ? "left" : to === from + 1 ? "right" : null);
      const pad = el("div", { className: "kz-pad" }, ["up", "left", "right", "down"].map((d) => {
        const m = moves.find((x) => dir(x.b) === d);
        return button(ARROWS[d], m?.action, { className: `kz-arrow ${d}`, ariaLabel: tr.t(`dir.${d}`) });
      }));
      if (data.goal) {
        block.append(pad);
        // Au doigt : glisser sur le plateau (18 px au moins) pousse dans ce sens.
        let start = null;
        grid.addEventListener("pointerdown", (e) => { start = { x: e.clientX, y: e.clientY }; });
        grid.addEventListener("pointerup", (e) => {
          if (!start) return;
          const dx = e.clientX - start.x, dy = e.clientY - start.y;
          start = null;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
          const d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
          const arrow = pad.querySelector(`.kz-arrow.${d}`);
          if (arrow && !arrow.disabled) arrow.click();
        });
      }
    }
    block.append(line(boardLine(data, view, tr)));
    return [block];
  }

  if (type === "rule.flank") return [line(flankLine(data, view, tr))];
  if (type === "rule.surround") return [line(surroundLine(data, view, tr))];

  if (type === "rule.heaps") {
    const takes = mark(mine("take"));
    const block = el("section", { className: "kz-block kz-heaps" });
    const rows = [];
    // Allumette en relief (play/nim/), même aspect dans les deux thèmes.
    const stick = () => el("img", { className: "kz-match", src: new URL("../play/nim/match.svg", import.meta.url).href, alt: "", draggable: false });
    data.heaps.forEach((size, heap) => {
      // Toucher la k-ième allumette retire celle-ci et toutes celles qui la suivent.
      const row = el("div", { className: "kz-heap", ariaLabel: tr.t("heaps.heap", { n: heap + 1, count: size }) });
      for (let k = 0; k < size; k++) {
        const action = takes.find((a) => a.payload.heap === heap && a.payload.count === size - k);
        const node = button("", action, { className: "kz-stick", ariaLabel: tr.t("heaps.take", { count: size - k, n: heap + 1 }) });
        node.append(stick());
        row.append(node);
      }
      if (!size) row.append(el("span", { className: "kz-note", textContent: tr.t("heaps.empty") }));
      rows.push(row);
      block.append(el("div", { className: "kz-heap-row" }, el("span", { className: "kz-heap-label", textContent: tr.number(heap + 1) }), row));
    });
    animateTaken(`${id}:heaps`, rows, [...data.heaps], () => el("span", { className: "kz-stick kz-stick-ghost", ariaHidden: "true" }, stick()));
    block.append(line(heapsLine(data, view, tr), "kz-note"));
    return [block];
  }

  if (type === "rule.sowing") {
    const sows = mark(mine("sow"));
    // Trou creusé dans le bois : les graines y sont dessinées (12 au plus), le nombre reste affiché.
    const pit = (i) => {
      const count = data.board[i];
      const node = button("", sows.find((a) => a.payload.pit === i), { className: `kz-pit${data.last?.end === i ? " last" : ""}`, ariaLabel: tr.t("sowing.pit", { n: (i % data.pits) + 1, count }) });
      node.append(...seedSpots(count).map(([x, y, turn], k) => el("i", { className: `kz-seed ${SEED_COLORS[(i * 5 + k * 7) % SEED_COLORS.length]}`, ariaHidden: "true", style: `left:${x}%;top:${y}%;--turn:${turn}deg` })),
        el("span", { className: "kz-seed-count", ariaHidden: "true", textContent: String(count) }));
      return node;
    };
    const top = el("div", { className: "kz-pits top" }, Array.from({ length: data.pits }, (_, k) => pit(2 * data.pits - 1 - k)));
    const bottom = el("div", { className: "kz-pits" }, Array.from({ length: data.pits }, (_, k) => pit(k)));
    return [el("section", { className: "kz-block kz-sowing" }, line(sowingStores(data, view, tr, 1)), top, bottom, line(sowingStores(data, view, tr, 0)))];
  }

  if (type === "rule.fleet") {
    const block = el("section", { className: `kz-block kz-fleet${data.phase !== "place" ? " duel" : ""}` });
    const fires = mark(mine("fire"));
    const size = data.size;
    if (data.phase !== "place") {
      const target = cellGrid(size, "kz-sea", "target");
      const targetCells = [];
      for (let i = 0; i < size * size; i++) {
        const shot = data.target.shots[i];
        const sunk = data.target.sunk.includes(i);
        const ship = data.target.ships?.some((s) => s.includes(i));
        const node = button("", fires.find((a) => a.payload.index === i), { className: `kz-cell sea${shot ? ` ${shot}` : ""}${sunk ? " sunk" : ""}${ship ? " ship" : ""}`, ariaLabel: `${tr.t("ui.cell", { row: Math.floor(i / size) + 1, col: (i % size) + 1 })} : ${tr.t(shot ? `fleet.${sunk ? "sunk" : shot}` : "fleet.unknown")}` });
        if (shot) node.append(navalIcon(shot === "hit" ? "hit" : "splash"));
        targetCells.push(node);
        target.append(node);
      }
      // Tir : l'éclaboussure ou l'impact apparaît sur la case visée.
      animateCells(`${id}:target`, targetCells, targetCells.map((_, i) => `${data.target.shots[i] ?? ""}${data.target.sunk.includes(i) ? "s" : ""}`));
      // Chaque mer avec son titre : sur ordinateur, les deux mers sont côte à côte (play.css).
      block.append(el("div", { className: "kz-sea-side" }, line(tr.t("fleet.targetTitle")), target));
    }
    const own = cellGrid(size, "kz-sea", "own");
    const ships = new Set(data.own.ships.flat());
    const ownCells = [];
    for (let i = 0; i < size * size; i++) {
      const hit = data.own.hits[i];
      const node = el("span", { className: `kz-cell sea${ships.has(i) ? " ship" : ""}${hit ? ` ${hit}` : ""}`, ariaLabel: `${tr.t("ui.cell", { row: Math.floor(i / size) + 1, col: (i % size) + 1 })} : ${tr.t(ships.has(i) ? (hit ? "fleet.shipHit" : "fleet.ship") : hit ? "fleet.miss" : "fleet.water")}` });
      if (hit) node.append(navalIcon(hit === "hit" ? "hit" : "splash"));
      ownCells.push(node);
      own.append(node);
    }
    animateCells(`${id}:own`, ownCells, ownCells.map((_, i) => data.own.hits[i] ?? ""));
    block.append(el("div", { className: "kz-sea-side" }, line(tr.t("fleet.ownTitle")), own), line(fleetLine(data, view, tr), "kz-note"));
    return [block];
  }

  if (type === "rule.dots") {
    const { rows, cols } = data;
    const draws = mark(mine("trace"));
    const H = (rows + 1) * cols;
    const grid = el("div", { className: "kz-dots" });
    const edgeNodes = [], edgeSigns = [], boxNodes = [], boxSigns = [];
    grid.style.gridTemplateColumns = Array.from({ length: 2 * cols + 1 }, (_, k) => (k % 2 ? "minmax(0, 1fr)" : "14px")).join(" ");
    grid.style.setProperty("--cols", cols);
    for (let y = 0; y <= 2 * rows; y++) {
      for (let x = 0; x <= 2 * cols; x++) {
        if (y % 2 === 0 && x % 2 === 0) { grid.append(el("span", { className: "kz-dot", ariaHidden: "true" })); continue; }
        if (y % 2 === 1 && x % 2 === 1) {
          const box = ((y - 1) / 2) * cols + (x - 1) / 2;
          const owner = data.boxes[box];
          const node = el("span", { className: "kz-box", dataset: { owner: String(owner ? ownerIndex(view, owner) : -1) }, textContent: owner ? String(ownerIndex(view, owner) + 1) : "", ariaLabel: owner ? tr.t("dots.box", { player: h.name(owner) }) : tr.t("ui.emptyCell") });
          grid.append(node);
          boxNodes.push(node);
          boxSigns.push(owner ?? "");
          continue;
        }
        const edge = y % 2 === 0 ? (y / 2) * cols + (x - 1) / 2 : H + ((y - 1) / 2) * (cols + 1) + x / 2;
        const owner = data.edges[edge];
        const node = button("", draws.find((a) => a.payload.edge === edge), { className: `kz-edge ${y % 2 === 0 ? "h" : "v"}${owner ? " on" : ""}${data.last?.edge === edge ? " last" : ""}`, dataset: { owner: String(owner ? ownerIndex(view, owner) : -1) }, ariaLabel: tr.t(y % 2 === 0 ? "dots.edgeH" : "dots.edgeV", { row: Math.floor(y / 2) + 1, col: Math.floor(x / 2) + 1 }) });
        grid.append(node);
        edgeNodes.push(node);
        edgeSigns.push(owner ?? "");
      }
    }
    // Le trait joué se dessine, puis la case fermée apparaît.
    animateStrokes(`${id}:edges`, edgeNodes, edgeSigns);
    animateCells(`${id}:boxes`, boxNodes, boxSigns);
    return [el("section", { className: "kz-block kz-paper-sheet" }, grid, line(dotsLine(data, view, tr), "kz-note"))];
  }

  if (type === "rule.tilt") {
    const slides = mark(mine("slide"));
    const grid = cellGrid(data.size, "kz-tilt");
    // Chaque case est un emplacement ; la tuile en relief est un enfant, qui peut glisser.
    const makeTile = (v) => el("span", { className: "kz-tile2", dataset: { v: String(v) }, textContent: tr.number(v), ariaHidden: "true" });
    const cells = data.cells.map((v) => el("span", { className: "kz-cell slot", ariaLabel: v ? tr.number(v) : tr.t("ui.emptyCell") }, v ? makeTile(v) : null));
    grid.append(...cells);
    animateTilt(`${id}:${data.size}`, cells, data, makeTile);
    swipe(grid, (dir) => { const a = slides.find((x) => x.payload.dir === dir); if (a) onAct(a); });
    const pad = el("div", { className: "kz-pad" }, ["up", "left", "right", "down"].map((d) => button(ARROWS[d], slides.find((a) => a.payload.dir === d), { className: `kz-arrow ${d}`, ariaLabel: tr.t(`dir.${d}`) })));
    return [el("section", { className: "kz-block" }, line(tiltLine(data, view, tr)), grid, pad)];
  }

  if (type === "rule.match") {
    const { rows, cols } = data;
    const grid = cellGrid(cols, "kz-gems");
    const nodes = data.cells.map((k, i) => {
      const node = el("button", { type: "button", className: "kz-cell gem", dataset: { kind: String(k) }, ariaLabel: `${tr.t("ui.cell", { row: Math.floor(i / cols) + 1, col: (i % cols) + 1 })} : ${tr.t(`gem.${k}`)}` }, gemImage(k));
      grid.append(node);
      return node;
    });
    const swaps = mark(mine("swap"));
    const legalSwaps = new Map();
    for (const a of swaps) { legalSwaps.set(`${a.payload.a}-${a.payload.b}`, a); legalSwaps.set(`${a.payload.b}-${a.payload.a}`, a); }
    const before = gemLeft;
    gemLeft = data.left;
    // Nouveau dessin du plateau : une animation en cours s'arrête (le plateau montre l'état réel).
    gemRun++;
    gemBusy = false;
    clearTimeout(gemHint);
    if (before !== null && data.last?.steps?.length && data.left === before - 1 && !reducedMotion() && typeof grid.animate === "function") gemReplay(grid, data);

    let selected = null, busy = false, swiped = false;
    const unhint = () => { clearTimeout(gemHint); nodes.forEach((n) => n.classList.toggle("hint", false)); };
    const hintLater = () => {
      unhint();
      if (!swaps.length || reducedMotion()) return;
      const run = gemRun;
      gemHint = setTimeout(function show() {
        if (run !== gemRun || grid.isConnected === false) return;
        if (busy || gemBusy || selected !== null) { gemHint = setTimeout(show, 1000); return; }
        const { a, b } = swaps[0].payload;
        [a, b].forEach((i) => nodes[i]?.classList.toggle("hint", true));
      }, HINT_MS);
    };
    hintLater();
    const select = (i) => { nodes[selected]?.classList.toggle("selected", false); selected = i; nodes[i]?.classList.toggle("selected", true); };
    const neighbours = (a, b) => (Math.abs(a - b) === 1 && Math.floor(a / cols) === Math.floor(b / cols)) || Math.abs(a - b) === cols;
    const attempt = (a, b) => {
      unhint();
      select(null);
      const action = legalSwaps.get(`${a}-${b}`);
      const play = () => { if (action) onAct(action); else busy = false; };
      // Échange refusé : les deux pierres se croisent puis reviennent à leur place.
      const moving = gemSlide(grid, nodes, a, b, !action);
      busy = true;
      if (moving) moving.then(play); else play();
    };
    nodes.forEach((node, i) => {
      node.disabled = !swaps.length;
      node.onclick = () => {
        if (busy || gemBusy || swiped) { swiped = false; return; }
        hintLater();
        if (selected === null) return select(i);
        if (selected === i) return select(null);
        if (!neighbours(selected, i)) return select(i);
        attempt(selected, i);
      };
    });
    // Glisser une pierre vers sa voisine (téléphone et souris) : l'échange part dès que le
    // doigt a assez bougé, même s'il sort du plateau (capture du pointeur).
    let start = null;
    const swipe = (e) => {
      if (!start) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y, { i } = start;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
      start = null;
      const col = i % cols;
      const j = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? (col < cols - 1 ? i + 1 : -1) : (col > 0 ? i - 1 : -1)) : (dy > 0 ? i + cols : i - cols);
      if (j < 0 || j >= nodes.length) return;
      swiped = true;
      setTimeout(() => { swiped = false; }, 0);
      attempt(i, j);
    };
    grid.addEventListener("pointerdown", (e) => {
      const i = nodes.indexOf(e.target.closest(".gem"));
      start = i >= 0 && swaps.length && !busy && !gemBusy ? { i, x: e.clientX, y: e.clientY } : null;
      if (start) { hintLater(); try { grid.setPointerCapture?.(e.pointerId); } catch {} }
    });
    grid.addEventListener("pointermove", swipe);
    grid.addEventListener("pointerup", (e) => { swipe(e); start = null; });
    grid.addEventListener("pointercancel", () => { start = null; });
    return [el("section", { className: "kz-block" }, line(matchLine(data, view, tr), ["kz-line", "kz-count"].join(" ")), grid)];
  }

  if (type === "rule.blocks") {
    const n = data.size;
    const places = mark(mine("place"));
    const grid = cellGrid(n, "kz-blocks");
    const nodes = new Map();
    const cellNodes = data.cells.map((v, i) => {
      const node = el("button", { type: "button", className: `kz-cell block${v ? " filled" : ""}`, dataset: { shape: v ?? "", tint: blockTint(v) }, ariaLabel: `${tr.t("ui.cell", { row: Math.floor(i / n) + 1, col: (i % n) + 1 })} : ${tr.t(v ? "blocks.filled" : "ui.emptyCell")}` });
      grid.append(node);
      nodes.set(`c${i}`, node);
      return node;
    });
    animateBlocks(`${id}:${n}`, cellNodes, data, (v) => el("span", { className: "kz-block-ghost", dataset: { tint: blockTint(v) } }));
    const tray = el("div", { className: "kz-tray" });
    data.tray.forEach((shape, slot) => {
      const node = el("button", { type: "button", className: "kz-shape", ariaLabel: shape ? tr.t("blocks.shape", { n: slot + 1, count: shape.cells.length }) : tr.t("blocks.used") });
      if (shape) {
        const h = Math.max(...shape.cells.map(([r]) => r)) + 1, w = Math.max(...shape.cells.map(([, c]) => c)) + 1;
        const mini = el("span", { className: "kz-mini", dataset: { tint: blockTint(shape.id) } });
        mini.style.gridTemplateColumns = `repeat(${w}, 1fr)`;
        for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) mini.append(el("span", { className: shape.cells.some(([y, x]) => y === r && x === c) ? "on" : "" }));
        node.append(mini);
      }
      tray.append(node);
      nodes.set(`s${slot}`, node);
    });
    twoStep(nodes, places.map((action) => ({ a: `s${action.payload.slot}`, b: `c${action.payload.row * n + action.payload.col}`, action })), onAct);
    return [el("section", { className: "kz-block" }, line(blocksLine(data, view, tr), ["kz-line", "kz-count"].join(" ")), grid, line(tr.t("blocks.help"), "kz-note"), tray)];
  }

  if (type === "rule.tile-pairs") {
    const grid = cellGrid(data.cols, "kz-tiles");
    const nodes = new Map();
    // Symbole de la tuile : un dessin (tiles.js) ou, au-delà des dessins prévus, le symbole texte.
    const face = (symbol) => mahjongArt(symbol) ?? el("span", { className: "kz-tile-glyph", ariaHidden: "true", textContent: TILE_GLYPHS[symbol % TILE_GLYPHS.length] });
    const list = data.tiles.map((t, i) => {
      const node = el("button", { type: "button", className: `kz-cell tile-stack${t ? ` h${Math.min(t.height, 4)}` : " gone"}${t?.free ? " free" : ""}`, dataset: { symbol: t ? String(t.symbol) : "" }, ariaLabel: `${tr.t("ui.cell", { row: Math.floor(i / data.cols) + 1, col: (i % data.cols) + 1 })} : ${t ? tr.t(t.free ? "tiles.free" : "tiles.blocked", { symbol: tileArtName(t.symbol, tr) ?? TILE_GLYPHS[t.symbol % TILE_GLYPHS.length], height: t.height }) : tr.t("ui.emptyCell")}` });
      if (t) node.append(face(t.symbol));
      if (t && t.height > 1) node.append(el("span", { className: "kz-height", ariaHidden: "true", textContent: String(t.height) }));
      grid.append(node);
      nodes.set(i, node);
      return node;
    });
    animatePairs(`${id}:${data.rows}x${data.cols}`, list, data, (symbol) => el("span", { className: "kz-tile-face" }, face(symbol)));
    const pairs = mark(mine("pair"));
    twoStep(nodes, pairs.flatMap((action) => [{ a: action.payload.a, b: action.payload.b, action }, { a: action.payload.b, b: action.payload.a, action }]), onAct);
    return [el("section", { className: "kz-block" }, line(tilesLine(data, view, tr)), grid)];
  }
  return null;
}

export { STONES };
