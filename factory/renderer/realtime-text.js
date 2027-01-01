// Rendu texte et descriptions des jeux de la vague 5 (temps réel, cartes de rapidité,
// séries de mots). Aucun texte en dur : tout passe par le traducteur.
import { DIR_ARROWS } from "./symbols.js";
import { playerLabel } from "./names.js";

// Nom affiché : nom donné par l'hôte, clé de nom (équipes), sinon « Joueur n ».
export function playerName(view, id, tr) {
  return playerLabel(view, id, tr) ?? tr.t("player.default", { n: 0 });
}

const RANKS = { A: "A", J: "J", Q: "Q", K: "K" };
const SUITS = { S: "♠", H: "♥", D: "♦", C: "♣" };
export function cardText(card, tr) {
  if (!card) return tr.t("cards.empty");
  if (card.down) return tr.t("ui.hiddenCard");
  const key = `card.rank.${card.rank}`;
  return `${RANKS[card.rank] && tr.has(key) ? tr.t(key) : card.rank}${SUITS[card.suit] ?? ""}`;
}
export const cardSpoken = (card, tr) => (card?.suit ? tr.t("card.spoken", { rank: cardText({ rank: card.rank }, tr), suit: tr.t(`suit.${card.suit}`) }) : cardText(card, tr));

export const shapeText = (card, tr) => (card.special ? tr.t("totem.everyone") : tr.t("totem.card", { shape: tr.t(`shape.${card.shape}`), color: tr.t(`color.${card.color}`) }));
export const symbolName = (id, tr) => tr.t(`symbol.${id}`);
export const padName = (pad, tr) => tr.t(`pad.${pad}`);

// ── Lignes d'état ──
export function reflexLine(data, tr) {
  return tr.t("reflex.round", { round: tr.number(data.round), rounds: tr.number(data.rounds) });
}
export function reflexResult(view, data, player, tr) {
  const tap = data.last?.taps[player];
  const name = playerName(view, player, tr);
  if (!tap) return tr.t("reflex.none", { player: name });
  if (tap.early) return tr.t("reflex.early", { player: name });
  if (tap.decoy) return tr.t("reflex.fooled", { player: name });
  return tr.t("reflex.time", { player: name, ms: tr.number(tap.ms) });
}

export function snakeLine(view, data, tr) {
  return Object.entries(data.snakes).map(([p, sn]) => tr.t(sn.alive ? "snake.alive" : "snake.dead", { player: playerName(view, p, tr), count: sn.eaten })).join(" · ");
}

export function sequenceLine(view, data, tr) {
  const parts = [tr.t("sequence.length", { count: data.length })];
  if (view.players.length > 1) parts.push(view.players.map((p) => tr.t("sequence.lives", { player: playerName(view, p.id, tr), count: data.lives[p.id] })).join(", "));
  return parts.join(" · ");
}
export function sequenceLast(view, data, tr) {
  const l = data.last;
  if (!l) return null;
  const player = playerName(view, l.player, tr);
  return l.ok ? tr.t("sequence.ok", { player, count: l.length }) : tr.t("sequence.wrong", { player, pad: padName(l.expected, tr) });
}

export function warLine(view, data, tr) {
  return view.players.map((p) => tr.t("war.count", { player: playerName(view, p.id, tr), count: data.counts[p.id] })).join(" · ");
}
export function warLast(view, data, tr) {
  const l = data.last;
  if (!l) return null;
  if (l.tie) return tr.t("war.tie");
  return tr.t("war.won", { player: playerName(view, l.winner, tr), count: l.cards });
}

export function slapLast(view, data, tr) {
  const l = data.last;
  if (!l) return null;
  const player = playerName(view, l.player, tr);
  if (l.penalty !== undefined) return tr.t("slap.penalty", { player, count: l.penalty });
  return tr.t(`slap.taken.${l.reason}`, { player, count: l.cards });
}
export function slapChallenge(view, data, tr) {
  if (data.claim) return tr.t("slap.claim", { player: playerName(view, data.claim, tr) });
  if (data.challenge) return tr.t("slap.challenge", { player: playerName(view, data.current, tr), count: data.challenge.left });
  return null;
}

export function totemLast(view, data, tr) {
  const l = data.last;
  if (!l) return null;
  const player = playerName(view, l.player, tr);
  if (l.kind === "everyone") return tr.t("totem.lastEveryone", { player });
  if (l.kind === "fault") return tr.t("totem.fault", { player });
  return tr.t("totem.won", { player, losers: tr.list(l.losers.map((q) => playerName(view, q, tr))) });
}

export function spotLast(view, data, tr) {
  const l = data.last;
  if (!l) return null;
  const player = playerName(view, l.player, tr);
  return l.ok ? tr.t("spot.found", { player, symbol: symbolName(l.symbol, tr) }) : tr.t("spot.missed", { player });
}

export const seriesHeader = (data, tr, view) => tr.t("series.header", { team: view ? playerName(view, data.team, tr) : "", series: tr.number(data.series), index: tr.number(data.index + 1), count: tr.number(data.count), level: tr.t(`series.level.${data.word.level}`) });
export const seriesResult = (w, tr) => tr.t(`series.result.${w.result}`, { word: w.word, count: w.points });
// Classement des équipes : rangs partagés en cas d'égalité (1, 1, 3…).
export function seriesRanking(view, scores) {
  const list = view.players.map((p) => ({ id: p.id, score: scores[p.id] ?? 0 })).sort((a, b) => b.score - a.score);
  return list.map((r) => ({ ...r, rank: list.findIndex((x) => x.score === r.score) + 1 }));
}

// ── Rendu texte (tests, lecteur d'écran, banc d'essai) ──
export const realtimeTextRenderers = {
  realtime: () => null,
  "rule.reflex"(data, view, viewer, tr) {
    const phase = data.phase === "go" ? tr.t(data.decoy ? "reflex.decoy" : "reflex.go") : tr.t(`reflex.${data.phase}`);
    return [reflexLine(data, tr), phase, ...(data.phase === "pause" && data.last ? view.players.map((p) => reflexResult(view, data, p.id, tr)) : [])].join("\n");
  },
  "rule.snake"(data, view, viewer, tr) {
    const rows = [];
    const marks = new Map();
    Object.values(data.snakes).forEach((sn, i) => sn.body.forEach((c, k) => marks.set(c, k === 0 ? String(i + 1) : "o")));
    data.fruits.forEach((f) => marks.set(f, "*"));
    for (let r = 0; r < data.size; r++) rows.push(Array.from({ length: data.size }, (_, c) => marks.get(r * data.size + c) ?? ".").join(""));
    return [snakeLine(view, data, tr), ...rows].join("\n");
  },
  "rule.sequence"(data, view, viewer, tr) {
    const phase = data.phase === "show" ? tr.t("sequence.watch") : data.phase === "input" ? tr.t("sequence.repeat") : null;
    return [sequenceLine(view, data, tr), data.lit !== null ? tr.t("sequence.lit", { pad: padName(data.lit, tr) }) : phase, sequenceLast(view, data, tr)].filter(Boolean).join("\n");
  },
  "rule.typing"(data, view, viewer, tr) {
    const counts = view.players.map((p) => tr.t("typing.count", { player: playerName(view, p.id, tr), count: data.counts[p.id] ?? 0 })).join(" · ");
    return [data.word ? tr.t("typing.word", { word: data.word }) : tr.t("typing.ready", { seconds: tr.number(data.seconds) }), counts].join("\n");
  },
  "rule.war"(data, view, viewer, tr) {
    const table = view.players.map((p) => `${playerName(view, p.id, tr)} : ${data.table[p.id].map((c) => cardText(c, tr)).join(" ") || "—"}`);
    return [warLine(view, data, tr), ...table, warLast(view, data, tr)].filter(Boolean).join("\n");
  },
  "rule.slap"(data, view, viewer, tr) {
    const counts = view.players.map((p) => tr.t("slap.count", { player: playerName(view, p.id, tr), count: data.counts[p.id] })).join(" · ");
    return [counts, tr.t("slap.pile", { cards: data.pile.map((c) => cardText(c, tr)).join(" ") || tr.t("cards.empty"), count: data.size }), slapChallenge(view, data, tr), slapLast(view, data, tr)].filter(Boolean).join("\n");
  },
  "rule.totem"(data, view, viewer, tr) {
    const rows = view.players.map((p) => tr.t("totem.player", { player: playerName(view, p.id, tr), count: data.hands[p.id], top: data.up[p.id].top ? shapeText(data.up[p.id].top, tr) : tr.t("cards.empty") }));
    return [...rows, data.duel ? tr.t("totem.duel") : null, totemLast(view, data, tr)].filter(Boolean).join("\n");
  },
  "rule.speed"(data, view, viewer, tr) {
    const center = tr.t("speed.center", { a: cardText(data.center[0], tr), b: cardText(data.center[1], tr) });
    const hands = view.players.map((p) => tr.t("speed.hand", { player: playerName(view, p.id, tr), cards: data.hands[p.id].map((c) => cardText(c, tr)).join(" "), count: data.draws[p.id] }));
    return [center, ...hands, data.stuck ? tr.t("speed.stuck") : null].filter(Boolean).join("\n");
  },
  "rule.spot"(data, view, viewer, tr) {
    const card = (c) => c.symbols.map((s) => symbolName(s, tr)).join(", ");
    const mine = data.mine[viewer] ?? data.mine[view.players[0].id];
    return [tr.t("spot.left", { count: data.left }), data.center ? tr.t("spot.center", { symbols: card(data.center) }) : null, mine ? tr.t("spot.mine", { symbols: card(mine) }) : null, spotLast(view, data, tr)].filter(Boolean).join("\n");
  },
  "rule.word-series"(data, view, viewer, tr) {
    const team = (id) => playerName(view, id, tr);
    const scores = view.modules.score?.data.scores ?? {};
    const ranking = () => seriesRanking(view, scores).map((r) => tr.t("series.rank", { rank: tr.number(r.rank), team: team(r.id), count: r.score }));
    if (data.phase === "ready") return [tr.t("series.number", { series: tr.number(data.series), total: tr.number(data.totalSeries) }), tr.t("series.teamReady", { team: team(data.team) }), tr.t("series.giver", { player: data.giver.name || tr.t("series.defaultPlayer", { mark: data.giver.mark }) })].join("\n");
    if (data.phase === "count" && !data.paused) return `${team(data.team)}\n${data.countdown > 0 ? tr.number(data.countdown) : tr.t("series.go")}`;
    if (["count", "word"].includes(data.phase) && data.paused) return `${team(data.team)}\n${tr.t("series.paused")}`;
    if (data.phase === "word") return `${seriesHeader(data, tr, view)}\n${data.word.word}`;
    if (data.phase === "end") return [tr.t("series.end"), ...data.summary.map((w) => seriesResult(w, tr)), tr.t("series.gained", { count: data.gained })].join("\n");
    if (data.phase === "scores") return [tr.t("series.scores", { series: tr.number(data.round) }), ...ranking()].join("\n");
    return [tr.t("series.final"), ...ranking()].join("\n");
  },
};

export function describeRealtimeAction(view, action, tr) {
  const [module, verb] = action.type.split(".");
  const type = view.modules[module]?.type;
  const data = view.modules[module]?.data;
  const p = action.payload;
  switch (type) {
    case "rule.reflex": return tr.t("reflex.tap");
    case "rule.snake": return tr.t("snake.turn", { dir: tr.t(`dir.${p.dir}`), arrow: DIR_ARROWS[p.dir] });
    case "rule.sequence": return padName(p.pad, tr);
    case "rule.typing": return verb === "type" ? tr.t("typing.typed", { word: p.text }) : tr.t(`typing.${verb}`);
    case "rule.war": return tr.t("war.flip");
    case "rule.slap": return tr.t(`slap.${verb}`);
    case "rule.totem": return tr.t(`totem.${verb}`);
    case "rule.speed": {
      const card = data.hands[action.player]?.find((c) => c.id === p.card);
      return tr.t("speed.play", { card: cardText(card, tr), pile: tr.number(p.pile + 1) });
    }
    case "rule.spot": {
      const card = data.mine[action.player];
      const i = card ? card.index.indexOf(p.symbol) : -1;
      return i >= 0 ? symbolName(card.symbols[i], tr) : tr.t("spot.tap");
    }
    case "rule.word-series": {
      if (verb === "recall") return tr.t("series.recall", { word: data.passed?.find((w) => w.index === p.index)?.word ?? "" });
      if (verb === "fix") { const w = data.summary?.find((x) => x.index === p.index); return tr.t(w?.result === "found" ? "series.fixCancel" : "series.fixCount", { word: w?.word ?? "" }); }
      return tr.t(`series.${verb}`);
    }
    default: return null;
  }
}
