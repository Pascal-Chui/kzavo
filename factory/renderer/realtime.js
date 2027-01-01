// Renderer DOM des jeux de la vague 5 : réflexes, serpent, séquence, frappe, cartes de
// rapidité (bataille, bataille corse, totem, cartes éclair, symbole commun) et séries de
// mots en équipe. Il ne lit que la vue et les actions légales ; tout texte vient du traducteur.
//
// À plusieurs sur un même appareil, ces jeux se jouent en même temps : chaque joueur
// humain a ses propres boutons (helpers.humans), réagissant dès l'appui (pointerdown).
import { el } from "./dom.js";
import { dressCard, cardSpan } from "./cards.js";
import { SYMBOL_ART, DIR_ARROWS } from "./symbols.js";
import { shapeSvg } from "./shapes.js";
import {
  playerName, cardSpoken, shapeText, symbolName, padName,
  reflexLine, reflexResult, snakeLine, sequenceLine, sequenceLast, warLast, slapLast, slapChallenge,
  totemLast, spotLast, seriesHeader, seriesResult, seriesRanking,
} from "./realtime-text.js";
import { fold } from "../rules/typing.js";

const local = new Map();
const memo = (key, init) => {
  if (!local.has(key)) local.set(key, init());
  return local.get(key);
};

// Décomptes affichés : un seul minuteur met à jour tous les éléments [data-until] (heure de
// la partie, en ms), sans redessiner le plateau (la saisie et le focus restent en place).
// L'heure de la partie vient de la page (play.js : gameNow(), qui retire les pauses et l'écran
// « Prêt à jouer ? ») ; sans elle, l'heure du système.
let ticking = false;
const clock = () => globalThis.KZAVO_GAME_NOW?.() ?? Date.now();
function countdown(until, tr, { className = "kz-countdown", low = 5 } = {}) {
  const node = el("span", { className, dataset: { until: String(until), low: String(low) }, textContent: tr.number(Math.max(0, Math.ceil((until - clock()) / 1000))) });
  if (!ticking && typeof setInterval === "function" && typeof document !== "undefined" && document.querySelectorAll) {
    ticking = true;
    setInterval(() => {
      for (const n of document.querySelectorAll("[data-until]")) {
        const left = Math.max(0, Math.ceil((Number(n.dataset.until) - clock()) / 1000));
        if (n.textContent !== String(left)) n.textContent = String(left);
        n.classList.toggle("low", left <= Number(n.dataset.low || 5));
      }
    }, 200);
  }
  return node;
}

// Bouton qui réagit dès l'appui (les jeux de vitesse) ; le clavier (Entrée, Espace) passe par click.
function tapButton(label, action, onAct, props = {}) {
  return el("button", {
    type: "button",
    textContent: label,
    disabled: !action,
    onpointerdown: (e) => { if (!action) return; e.preventDefault(); onAct(action); },
    onclick: (e) => { if (action && e.detail === 0) onAct(action); },
    ...props,
  });
}

// Touches du clavier (flèches, ZQSD/WASD) pour le serpent : un seul écouteur par page.
let keyTarget = null;
// Serpent : le terrain est redessiné à chaque pas, donc le geste du doigt est suivi sur la page
// (et non sur la grille, remplacée en cours de geste). Le serpent tourne dès que le doigt a
// assez bougé ; un même geste peut enchaîner deux virages.
const snakeSwipe = { start: null, turn: null };
globalThis.document?.addEventListener?.("pointermove", (e) => {
  const { start, turn } = snakeSwipe;
  if (!start || !turn) return;
  const dx = e.clientX - start[0], dy = e.clientY - start[1];
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
  snakeSwipe.start = [e.clientX, e.clientY];
  turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "E" : "W") : (dy > 0 ? "S" : "N"));
});
for (const type of ["pointerup", "pointercancel"]) globalThis.document?.addEventListener?.(type, () => { snakeSwipe.start = null; });
const KEYS = { ArrowUp: [0, "N"], ArrowRight: [0, "E"], ArrowDown: [0, "S"], ArrowLeft: [0, "W"], KeyW: [1, "N"], KeyD: [1, "E"], KeyS: [1, "S"], KeyA: [1, "W"] };
function listenKeys() {
  if (local.has("keys") || typeof document === "undefined" || !document.addEventListener) return;
  local.set("keys", true);
  document.addEventListener("keydown", (e) => {
    const k = KEYS[e.code];
    if (!k || !keyTarget) return;
    const action = keyTarget(k[0], k[1]);
    if (action) { e.preventDefault(); keyTarget.onAct(action); }
  });
}

const of = (list, verb) => list.find((a) => a.type.endsWith(`.${verb}`));
const TYPES = new Set(["rule.reflex", "rule.snake", "rule.sequence", "rule.typing", "rule.war", "rule.slap", "rule.totem", "rule.speed", "rule.spot", "rule.word-series"]);

export function renderRealtime(type, id, data, h) {
  const { view, viewer, tr, legal, used, button, line, onAct, game, humans } = h;
  if (type === "realtime") return [];
  if (!TYPES.has(type)) return undefined;
  // Actions de chaque humain de l'appareil (celles du joueur affiché sont marquées dessinées).
  const people = humans ? [...humans].filter((p) => view.players.some((q) => q.id === p)) : [];
  const actionsOf = (p) => (p === viewer ? legal : game ? game.legalActions(p) : []).filter((a) => a.type.startsWith(`${id}.`));
  for (const a of legal) if (a.type.startsWith(`${id}.`)) used.add(a);
  const name = (p) => playerName(view, p, tr);

  if (type === "rule.reflex") {
    const phase = data.phase === "go" && data.decoy ? "decoy" : data.phase;
    const label = phase === "go" ? tr.t("reflex.go") : phase === "decoy" ? tr.t("reflex.decoy") : tr.t(`reflex.${phase}`);
    const pads = el("div", { className: `kz-rpads count-${Math.max(1, people.length)}` });
    for (const p of people.length ? people : [viewer]) {
      const action = of(actionsOf(p), "tap");
      const tap = data.taps[p];
      const state = tap ? (tap.ok ? "done" : "fault") : phase;
      pads.append(tapButton(people.length > 1 ? `${name(p)} · ${label}` : label, action, onAct, { className: `kz-rpad ${state}`, ariaLabel: `${name(p)} : ${label}` }));
    }
    const results = data.phase === "pause" && data.last ? view.players.map((p) => line(reflexResult(view, data, p.id, tr))) : [];
    const best = Object.entries(data.best).map(([p, ms]) => tr.t("reflex.best", { player: name(p), ms: tr.number(ms) }));
    return [el("section", { className: "kz-block kz-reflex" }, line(reflexLine(data, tr)), pads, ...results, best.length ? line(best.join(" · "), "kz-note") : null)];
  }

  if (type === "rule.snake") {
    const grid = el("div", { className: "kz-grid kz-snake" });
    grid.style.gridTemplateColumns = `repeat(${data.size}, minmax(0, 1fr))`;
    grid.style.setProperty("--cols", data.size);
    const cells = Array.from({ length: data.size * data.size }, () => "");
    data.fruits.forEach((f) => (cells[f] = "fruit"));
    Object.values(data.snakes).forEach((sn, i) => sn.body.forEach((c, k) => (cells[c] = `snake s${i}${k === 0 ? " head" : ""}${sn.alive ? "" : " dead"}`)));
    cells.forEach((c) => grid.append(el("span", { className: `kz-cell ${c}` })));
    grid.setAttribute?.("role", "img");
    grid.setAttribute?.("aria-label", snakeLine(view, data, tr));
    // Glisser le doigt sur le terrain dirige le serpent du premier joueur de l'appareil.
    const first = people[0] ?? viewer;
    snakeSwipe.turn = (dir) => { const action = actionsOf(first).find((a) => a.payload.dir === dir); if (action) onAct(action); };
    grid.onpointerdown = (e) => { snakeSwipe.start = [e.clientX, e.clientY]; };
    const pads = (people.length ? people : []).map((p, i) => {
      const list = actionsOf(p);
      const pad = el("div", { className: `kz-dpad s${view.players.findIndex((q) => q.id === p)}` }, el("span", { className: "kz-dpad-name", textContent: name(p) }));
      // Flèches dessinées (icône du site, tournée), jamais un caractère.
      for (const dir of ["N", "W", "E", "S"]) {
        const b = tapButton("", list.find((a) => a.payload.dir === dir), onAct, { className: `kz-dir ${dir}`, ariaLabel: tr.t("snake.turn", { dir: tr.t(`dir.${dir}`), arrow: "" }).trim() });
        b.append(el("span", { className: `ico ico-arrow-${dir === "E" ? "right" : "left"} kz-dir-ico`, ariaHidden: "true" }));
        pad.append(b);
      }
      return pad;
    });
    keyTarget = Object.assign((index, dir) => {
      const p = people[index];
      return p ? actionsOf(p).find((a) => a.payload.dir === dir) : null;
    }, { onAct });
    listenKeys();
    return [el("section", { className: "kz-block kz-snake-block" }, line(snakeLine(view, data, tr), "kz-line kz-snake-status"), data.waiting ? line(tr.t("snake.ready"), "kz-question") : null, grid, el("div", { className: "kz-row kz-dpads" }, pads), line(tr.t("snake.help"), "kz-note"))];
  }

  if (type === "rule.sequence") {
    const pads = el("div", { className: `kz-simon pads-${data.pads}` });
    for (let pad = 0; pad < data.pads; pad++) {
      const action = legal.find((a) => a.type === `${id}.press` && a.payload.pad === pad);
      pads.append(tapButton("", action, onAct, { className: `kz-tone p${pad}${data.lit === pad ? " lit" : ""}`, ariaLabel: padName(pad, tr) }));
    }
    const phase = data.phase === "show" ? tr.t("sequence.watch") : data.phase === "input" ? tr.t(view.current && !humans?.has(view.current) ? "sequence.aiRepeat" : "sequence.repeat", { count: tr.number(data.length - data.progress) }) : null;
    return [el("section", { className: "kz-block kz-sequence" }, line(sequenceLine(view, data, tr)), phase ? line(phase, "kz-question") : null, pads, data.lit !== null ? el("p", { className: "kz-sr", textContent: padName(data.lit, tr) }) : null, line(sequenceLast(view, data, tr) ?? "", "kz-note"))];
  }

  if (type === "rule.typing") {
    const counts = line(view.players.map((p) => tr.t("typing.count", { player: name(p.id), count: data.counts[p.id] ?? 0 })).join(" · "));
    const mine = humans?.has(view.current);
    if (data.phase !== "run") {
      const go = of(legal, "go");
      return [el("section", { className: "kz-block kz-typing" }, counts, line(tr.t("typing.ready", { seconds: tr.number(data.seconds) }), "kz-question"), go ? button(tr.t("typing.go"), go, { className: "button dark" }) : null, data.last ? line(tr.t("typing.last", { player: name(data.last.player), count: data.last.words })) : null)];
    }
    // Champ de saisie gardé d'un dessin à l'autre : le clavier du téléphone reste ouvert.
    const input = memo(`${view.game}:${id}:input`, () => el("input", { type: "text", className: "kz-typing-input", autocomplete: "off", autocapitalize: "none", spellcheck: false }));
    const wasFocused = typeof document !== "undefined" && document.activeElement === input;
    input.setAttribute?.("aria-label", tr.t("typing.input"));
    input.disabled = !mine;
    input.oninput = () => {
      const action = of(legal, "type");
      if (action && fold(input.value) === fold(data.word)) { input.value = ""; onAct({ ...action, payload: { text: data.word } }); }
    };
    if (!mine) input.value = "";
    const skip = of(legal, "skip");
    if (mine && (wasFocused || !local.get("typing-focused"))) {
      local.set("typing-focused", true);
      queueMicrotask(() => input.focus?.());
    }
    return [el("section", { className: "kz-block kz-typing" }, counts,
      el("p", { className: "kz-line kz-timer" }, tr.t("typing.left"), " ", countdown(data.endsAt, tr)),
      el("p", { className: "kz-typed", lang: tr.lang, textContent: data.word }),
      mine ? input : line(tr.t("typing.aiTyping", { player: name(view.current) }), "kz-note"),
      skip ? button(tr.t("typing.skip"), skip) : null)];
  }

  if (type === "rule.war") {
    const sides = view.players.map((p) => {
      const action = of(actionsOf(p.id), "flip");
      const cards = data.table[p.id];
      return el("div", { className: "kz-side" },
        el("p", { className: "kz-line", textContent: tr.t("war.count", { player: name(p.id), count: data.counts[p.id] }) }),
        el("div", { className: "kz-row kz-table" }, cards.length ? cards.map((c, i) => cardSpan(c, tr, { ariaLabel: cardSpoken(c, tr) }, { key: `war-${p.id}-${i}`, size: "big" })) : cardSpan(null, tr, { ariaLabel: tr.t("cards.empty") }, { size: "big" })),
        humans?.has(p.id) ? tapButton(tr.t("war.flip"), action, onAct, { className: "button dark kz-big" }) : null);
    });
    return [el("section", { className: "kz-block kz-war" }, data.war ? line(tr.t("war.battle"), "kz-question") : null, el("div", { className: "kz-sides" }, sides), line(warLast(view, data, tr) ?? tr.t("war.rounds", { count: tr.number(data.rounds), max: tr.number(data.maxRounds) }), "kz-note"))];
  }

  if (type === "rule.slap") {
    const pile = el("div", { className: "kz-pile" }, data.pile.length ? data.pile.map((c, i) => cardSpan(c, tr, { className: i === data.pile.length - 1 ? "top" : "", ariaLabel: cardSpoken(c, tr) }, { size: "big" })) : cardSpan(null, tr, { ariaLabel: tr.t("cards.empty") }, { size: "big" }));
    const counts = line(view.players.map((p) => tr.t("slap.count", { player: name(p.id), count: data.counts[p.id] }) + (data.current === p.id ? ` · ${tr.t("slap.active")}` : "")).join(" · "));
    const controls = el("div", { className: `kz-rpads count-${Math.max(1, people.length)}` }, people.map((p) => el("div", { className: "kz-seat" },
      el("span", { className: "kz-seat-name", textContent: name(p) }),
      tapButton(tr.t("slap.slap"), of(actionsOf(p), "slap"), onAct, { className: "kz-rpad go" }),
      data.current === p ? tapButton(tr.t("slap.flip"), of(actionsOf(p), "flip"), onAct, { className: "button dark" }) : null)));
    return [el("section", { className: "kz-block kz-slap" }, counts, line(tr.t("slap.size", { count: data.size }), "kz-note"), pile, line(slapChallenge(view, data, tr) ?? tr.t("slap.turn", { player: name(data.current) }), "kz-question"), controls, line(slapLast(view, data, tr) ?? "", "kz-note"))];
  }

  if (type === "rule.totem") {
    const seats = el("div", { className: "kz-totem-seats" }, view.players.map((p) => {
      const top = data.up[p.id].top;
      return el("div", { className: `kz-seat${data.current === p.id ? " current" : ""}` },
        el("span", { className: "kz-seat-name", textContent: `${name(p.id)} · ${tr.t("totem.left", { count: data.hands[p.id] + data.up[p.id].count })}` }),
        el("span", { className: `kz-shape${top ? ` c${top.color ?? "x"}` : " empty"}`, role: "img", ariaLabel: top ? shapeText(top, tr) : tr.t("cards.empty") }, top ? shapeSvg(top) : null));
    }));
    const controls = el("div", { className: `kz-rpads count-${Math.max(1, people.length)}` }, people.map((p) => el("div", { className: "kz-seat" },
      el("span", { className: "kz-seat-name", textContent: name(p) }),
      tapButton(tr.t("totem.grab"), of(actionsOf(p), "grab"), onAct, { className: "kz-rpad go" }),
      data.current === p ? tapButton(tr.t("totem.flip"), of(actionsOf(p), "flip"), onAct, { className: "button dark" }) : null)));
    return [el("section", { className: "kz-block kz-totem" }, line(data.duel ? tr.t("totem.duel") : tr.t("totem.turn", { player: name(data.current) }), "kz-question"), seats, el("p", { className: "kz-line kz-totem-center", textContent: tr.t("totem.center", { count: data.center }) }), controls, line(totemLast(view, data, tr) ?? "", "kz-note"))];
  }

  if (type === "rule.speed") {
    const center = el("div", { className: "kz-row kz-center" }, data.center.map((c, i) => cardSpan(c, tr, { ariaLabel: tr.t("speed.pile", { n: tr.number(i + 1), card: cardSpoken(c, tr) }) }, { size: "big" })));
    const hand = (p) => {
      const list = actionsOf(p);
      return el("div", { className: `kz-side${people.length > 1 && p === people[1] ? " kz-flip" : ""}` },
        el("p", { className: "kz-line", textContent: tr.t("speed.draw", { player: name(p), count: data.draws[p] }) }),
        el("div", { className: "kz-row kz-hand" }, data.hands[p].map((c) => {
          const action = list.find((a) => a.payload.card === c.id);
          return dressCard(tapButton("", action, onAct, { ariaLabel: cardSpoken(c, tr) }), c, tr);
        })));
    };
    const others = view.players.map((p) => p.id).filter((p) => !people.includes(p));
    const top = people.length > 1 ? hand(people[1]) : others.length ? line(tr.t("speed.rival", { player: name(others[0]), count: data.hands[others[0]].length + data.draws[others[0]] })) : null;
    return [el("section", { className: "kz-block kz-speed" }, top, center, line(data.stuck ? tr.t("speed.stuck") : tr.t("speed.reserves", { count: data.reserves[0] + data.reserves[1] }), "kz-note"), people.length ? hand(people[0]) : null)];
  }

  if (type === "rule.spot") {
    const card = (c, p) => {
      const list = p ? actionsOf(p) : [];
      return el("div", { className: `kz-spot-card${p ? "" : " center"}${p && data.locked[p] ? " locked" : ""}` }, c.symbols.map((s, i) => {
        const art = SYMBOL_ART[s] ?? s;
        const props = { className: `kz-symbol size-${c.sizes[i]}`, ariaLabel: symbolName(s, tr) };
        const node = p ? tapButton(art, list.find((a) => a.payload.symbol === c.index[i]), onAct, props) : el("span", { ...props, textContent: art, role: "img" });
        node.style.transform = `rotate(${c.turns[i]}deg)`;
        return node;
      }));
    };
    const seats = people.map((p) => el("div", { className: "kz-seat" }, el("span", { className: "kz-seat-name", textContent: tr.t("spot.score", { player: name(p), count: data.won[p] }) }), data.mine[p] ? card(data.mine[p], p) : null));
    const others = view.players.map((p) => p.id).filter((p) => !people.includes(p)).map((p) => tr.t("spot.score", { player: name(p), count: data.won[p] }));
    return [el("section", { className: "kz-block kz-spot" }, line(tr.t("spot.left", { count: data.left }), "kz-note"), data.center ? card(data.center, null) : null, others.length ? line(others.join(" · ")) : null, el("div", { className: `kz-spot-seats count-${people.length}` }, seats), line(spotLast(view, data, tr) ?? tr.t("spot.help"), "kz-note"))];
  }

  if (type === "rule.word-series") {
    const scores = view.modules.score?.data.scores ?? {};
    const team = (id) => playerName(view, id, tr);
    const ranking = seriesRanking(view, scores);
    const board = line(view.players.map((p) => tr.t("series.score", { team: team(p.id), count: scores[p.id] ?? 0 })).join(" · "), ["kz-note", "kz-slide-scores"].join(" "));
    const keys = (key) => line(tr.t(key), "kz-slide-keys");
    const pauseAction = of(legal, "pause") ?? of(legal, "resume");
    const rankList = () => el("ol", { className: "kz-slide-ranking" }, ranking.map((r) => el("li", { className: r.rank === 1 ? "first" : "" }, tr.t("series.rank", { rank: tr.number(r.rank), team: team(r.id), count: r.score }))));
    if (data.phase === "ready") {
      const giver = data.giver.name || tr.t("series.defaultPlayer", { mark: data.giver.mark });
      return [el("section", { className: "kz-block kz-slide ready", dataset: { owner: String(data.owner) } },
        el("p", { className: "kz-slide-head", textContent: tr.t("series.number", { series: tr.number(data.series), total: tr.number(data.totalSeries) }) }),
        el("h2", { className: "kz-slide-team", textContent: tr.t("series.teamReady", { team: team(data.team) }) }),
        el("p", { className: "kz-slide-giver", textContent: tr.t("series.giver", { player: giver }) }),
        line(tr.t(data.rulesKey ?? "series.rules"), ["kz-note", "kz-slide-rules"].join(" ")),
        button(tr.t("series.start"), of(legal, "start"), { className: "button dark kz-big kz-go" }),
        keys("series.keysReady"), board)];
    }
    if (data.phase === "count" && !data.paused) {
      // « 3, 2, 1, Go » : un seul grand chiffre, annoncé au lecteur d'écran.
      return [el("section", { className: "kz-block kz-slide count", dataset: { owner: String(data.owner) } },
        el("p", { className: "kz-slide-head", textContent: `${team(data.team)} · ${tr.t("series.number", { series: tr.number(data.series), total: tr.number(data.totalSeries) })}` }),
        el("p", { className: "kz-slide-count", role: "status", textContent: data.countdown > 0 ? tr.number(data.countdown) : tr.t("series.go") }))];
    }
    if (["count", "word"].includes(data.phase) && data.paused) {
      return [el("section", { className: "kz-block kz-slide word paused", dataset: { owner: String(data.owner) } },
        el("p", { className: "kz-slide-head", textContent: `${team(data.team)} · ${tr.t("series.number", { series: tr.number(data.series), total: tr.number(data.totalSeries) })}` }),
        el("h2", { className: "kz-slide-word", textContent: tr.t("series.paused") }),
        data.untimed ? null : el("p", { className: "kz-slide-clock" }, el("span", { className: "kz-countdown big", textContent: tr.number(Math.ceil((data.left ?? 0) / 1000)) })),
        line(tr.t("series.pausedNote"), "kz-note"),
        el("div", { className: "kz-row kz-slide-actions" },
          button(tr.t("series.resume"), pauseAction?.type.endsWith(".resume") ? pauseAction : null, { className: "button kz-big ok kz-resume" })),
        keys("series.keysPaused"))];
    }
    if (data.phase === "word") {
      // Mots passés, à gauche sur grand écran, sous les boutons sur téléphone : en toucher un
      // le remet à l'écran. La place est toujours réservée, pour que rien ne bouge.
      const recalls = legal.filter((a) => a.type.endsWith(".recall"));
      const passed = el("aside", { className: "kz-slide-passed", ariaLabel: tr.t("series.passedTitle") },
        el("p", { className: "kz-slide-passed-title", textContent: tr.t("series.passedTitle") }),
        data.passed.length
          ? el("div", { className: "kz-slide-passed-list" }, data.passed.map((w) => button(w.word, recalls.find((a) => a.payload.index === w.index), { className: "kz-recall", lang: tr.lang, ariaLabel: tr.t("series.recall", { word: w.word }) })))
          : el("p", { className: "kz-slide-passed-none", textContent: tr.t("series.passedNone") }));
      // Longueur du mot : la taille du mot s'y adapte pour tenir sur une ligne.
      const word = el("p", { className: "kz-slide-word", lang: tr.lang, textContent: data.word.word });
      word.style?.setProperty?.("--len", String(Math.max(5, [...data.word.word].length)));
      // Sans chrono, un mot passé ne revient pas : pas de liste des mots passés.
      return [el("section", { className: "kz-block kz-slide word", dataset: { owner: String(data.owner) } },
        data.untimed ? null : passed,
        el("div", { className: "kz-slide-main" },
          el("p", { className: "kz-slide-head", textContent: seriesHeader(data, tr, view) }),
          data.word.img ? el("img", { className: "kz-mime-img", src: `mime/${data.word.img}.webp`, alt: "", width: 640, height: 640, decoding: "async" }) : null,
          word,
          // Sans chrono (réglage de la page), pas de décompte.
          data.deadline === null ? null : el("p", { className: "kz-slide-clock" }, countdown(data.deadline, tr, { className: "kz-countdown big", low: 10 })),
          el("div", { className: "kz-row kz-slide-actions" },
            button(tr.t("series.pass"), of(legal, "pass"), { className: "button kz-big kz-pass" }),
            button(tr.t("series.pause"), pauseAction?.type.endsWith(".pause") ? pauseAction : null, { className: "button kz-big kz-pause" }),
            button(tr.t("series.found"), of(legal, "found"), { className: "button kz-big ok kz-found" })),
          keys("series.keysWord")))];
    }
    if (data.phase === "end") {
      return [el("section", { className: "kz-block kz-slide end" },
        el("h2", { textContent: tr.t("series.end") }),
        el("p", { className: "kz-slide-team", dataset: { owner: String(data.owner) }, textContent: team(data.team) }),
        // Chaque mot se touche pour corriger le bilan : un mot trouvé s'annule (croix), un mot
        // annulé, passé ou pas trouvé à temps se compte (coche).
        el("ul", { className: "kz-slide-summary" }, data.summary.map((w) => {
          const undo = w.result === "found";
          const fix = button("", legal.find((a) => a.type.endsWith(".fix") && a.payload.index === w.index), { className: `kz-fix ${w.result}`, ariaLabel: tr.t(undo ? "series.fixCancel" : "series.fixCount", { word: w.word }) });
          fix.append(el("span", { className: "kz-fix-text", textContent: seriesResult(w, tr) }), el("span", { className: `ico ${undo ? "ico-close" : "ico-check"}`, ariaHidden: "true" }));
          return el("li", {}, fix);
        })),
        line(tr.t("series.fixHelp"), "kz-slide-keys"),
        el("p", { className: "kz-slide-gained", textContent: tr.t("series.gained", { count: data.gained }) }),
        button(tr.t("series.continue"), of(legal, "next"), { className: "button kz-big next" }),
        keys("series.keysNext"))];
    }
    if (data.phase === "scores") {
      return [el("section", { className: "kz-block kz-slide scores" },
        el("h2", { textContent: tr.t("series.scores", { series: tr.number(data.round) }) }),
        rankList(),
        el("p", { className: "kz-slide-next", textContent: tr.t("series.nextUp", { team: team(data.nextTeam) }) }),
        button(tr.t("series.continue"), of(legal, "next"), { className: "button kz-big next" }),
        keys("series.keysNext"))];
    }
    const top = ranking.filter((r) => r.rank === 1);
    return [el("section", { className: "kz-block kz-slide final" },
      el("h2", { textContent: tr.t("series.final") }),
      el("p", { className: "kz-slide-winner", textContent: top.length > 1 ? tr.t("series.tie") : tr.t("series.winner", { team: team(top[0].id) }) }),
      rankList())];
  }
  return undefined;
}
