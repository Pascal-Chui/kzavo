// Règle « attrape-totem » : chacun à son tour retourne une carte sur sa pile visible.
// Quand deux piles visibles montrent la même forme (couleurs différentes ou non), leurs
// propriétaires se ruent sur le totem : le premier qui l'attrape donne sa pile visible
// à son adversaire, qui reprend aussi la sienne. Attraper à tort fait ramasser toutes
// les piles visibles. Une carte « tous » met tout le monde en course : le premier qui
// attrape glisse sa pile visible sous le totem.
//
// Le premier joueur qui n'a plus aucune carte gagne ; après `maxFlips` cartes, celui qui
// en a le moins gagne.
//
// Options
// - shapes, colors, copies : composition du paquet ; everyone : cartes « tous » ;
// - duelMs : durée pendant laquelle un duel bloque les cartes ;
// - maxFlips ; realtime : id du composant temps réel.
import { shapeDeck, dealRound } from "../generators/decks.js";

const top = (s, p) => s.up[p].at(-1) ?? null;
const total = (s, p) => s.hands[p].length + s.up[p].length;

// Adversaires dont la carte visible a la même forme que celle de `player`.
function rivals(ctx, player) {
  const s = ctx.slice;
  const mine = top(s, player);
  if (!mine || mine.special) return [];
  return ctx.players.filter((q) => q !== player && top(s, q) && !top(s, q).special && top(s, q).shape === mine.shape);
}

const everyone = (ctx) => ctx.players.some((p) => top(ctx.slice, p)?.special === "everyone");
const duel = (ctx) => everyone(ctx) || ctx.players.some((p) => rivals(ctx, p).length > 0);
// Un duel bloque les cartes un moment ; si personne n'attrape le totem, le jeu reprend.
const blocking = (ctx) => duel(ctx) && ctx.now < ctx.slice.changedAt + ctx.options.duelMs;

function nextFrom(ctx, from) {
  const s = ctx.slice;
  for (let k = 1; k <= ctx.players.length; k++) {
    const p = ctx.players[(ctx.players.indexOf(from) + k) % ctx.players.length];
    if (s.hands[p].length) return p;
  }
  return from;
}

function collect(s, p, cards) {
  s.hands[p].push(...cards);
}

function checkOver(ctx) {
  const s = ctx.slice;
  if (ctx.players.some((p) => total(s, p) === 0) || s.flips >= ctx.options.maxFlips) s.over = true;
  // Plus personne n'a de carte à retourner : chacun reprend sa pile visible.
  else if (ctx.players.every((p) => s.hands[p].length === 0)) {
    for (const p of ctx.players) collect(s, p, s.up[p].splice(0));
  }
}

export default {
  type: "rule.totem",
  defaults: { shapes: 8, colors: 4, copies: 2, everyone: 4, maxFlips: 500, duelMs: 3500, realtime: "realtime" },
  validateOptions(o) {
    if (!Number.isInteger(o.shapes) || o.shapes < 3 || o.shapes > 12) return ["shapes : entre 3 et 12"]; // message développeur
    if (!Number.isInteger(o.colors) || o.colors < 1 || o.colors > 6) return ["colors : entre 1 et 6"]; // message développeur
    return [];
  },
  setup(ctx) {
    const o = ctx.options;
    const deck = shapeDeck(ctx.rng, { shapes: o.shapes, colors: o.colors, copies: o.copies, specials: { everyone: o.everyone } });
    const hands = dealRound(deck, ctx.players);
    return { hands, up: Object.fromEntries(ctx.players.map((p) => [p, []])), center: [], current: ctx.players[0], flips: 0, changedAt: ctx.now, last: null, over: false };
  },
  actions: {
    flip: {
      turn: false,
      validate(ctx, { player }) {
        const s = ctx.slice;
        if (s.over) return "error.puzzle.over";
        if (blocking(ctx)) return "error.totem.duel";
        return player === s.current ? null : "error.NOT_YOUR_TURN";
      },
      apply(ctx, { player }) {
        const s = ctx.slice;
        s.up[player].push(s.hands[player].shift());
        s.flips++;
        s.changedAt = ctx.now;
        s.last = null;
        s.current = nextFrom(ctx, player);
        checkOver(ctx);
      },
      enumerate: (ctx, player) => (!ctx.slice.over && !blocking(ctx) && player === ctx.slice.current ? [{}] : []),
    },
    grab: {
      turn: false,
      validate: (ctx) => (ctx.slice.over ? "error.puzzle.over" : null),
      apply(ctx, { player }) {
        const s = ctx.slice;
        const foes = rivals(ctx, player);
        s.changedAt = ctx.now;
        if (everyone(ctx)) {
          // Carte « tous » : le plus rapide se débarrasse de sa pile visible sous le totem.
          const holder = ctx.players.find((p) => top(s, p)?.special === "everyone");
          s.center.push(...s.up[player].splice(0));
          if (holder !== player) s.center.push(...s.up[holder].splice(0));
          s.last = { player, kind: "everyone" };
          s.current = player;
        } else if (foes.length) {
          const mine = s.up[player].splice(0);
          foes.forEach((q, i) => collect(s, q, [...s.up[q].splice(0), ...(i === 0 ? mine : [])]));
          // Les cartes sous le totem vont aussi au perdant.
          collect(s, foes[0], s.center.splice(0));
          s.last = { player, kind: "won", losers: foes };
          s.current = s.hands[foes[0]].length ? foes[0] : nextFrom(ctx, foes[0]);
        } else {
          // Faute : le joueur ramasse toutes les piles visibles et le centre.
          for (const p of ctx.players) collect(s, player, s.up[p].splice(0));
          collect(s, player, s.center.splice(0));
          s.last = { player, kind: "fault" };
          s.current = player;
        }
        ctx.emit("totem.grabbed", { player, kind: s.last.kind });
        checkOver(ctx);
      },
      enumerate: (ctx) => (ctx.slice.over ? [] : [{}]),
    },
  },
  policies: {
    // IA : elle attrape le totem quand elle est en duel (ou sur une carte « tous »), après
    // son temps de réaction et en ratant parfois ; sinon elle retourne sa carte à son tour.
    "ai.choose"(ctx, player, actions) {
      const s = ctx.slice;
      const rt = ctx.api(ctx.options.realtime);
      const find = (verb) => actions.find((a) => a.type.endsWith(`.${verb}`));
      // Une IA qui a raté le duel continue de jouer normalement.
      if ((everyone(ctx) || rivals(ctx, player).length) && !rt.misses(player, s.changedAt, "grab")) {
        return rt.ready(player, s.changedAt, "grab") ? find("grab") ?? false : false;
      }
      const flip = find("flip");
      return flip && ctx.now >= s.changedAt + 400 + rt.delay(player, s.changedAt, "flip") / 2 ? flip : false;
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.over,
    outcome() {
      const s = ctx.slice;
      const counts = ctx.players.map((p) => total(s, p));
      const least = Math.min(...counts);
      const winners = ctx.players.filter((p, i) => counts[i] === least);
      return { winners, draw: winners.length > 1 };
    },
  }),
  view(ctx) {
    const s = ctx.slice;
    return {
      hands: Object.fromEntries(ctx.players.map((p) => [p, s.hands[p].length])),
      up: Object.fromEntries(ctx.players.map((p) => [p, { count: s.up[p].length, top: top(s, p) ? { ...top(s, p) } : null }])),
      center: s.center.length,
      current: s.current,
      duel: duel(ctx),
      blocking: blocking(ctx),
      flips: s.flips,
      maxFlips: ctx.options.maxFlips,
      last: s.last,
      over: s.over,
    };
  },
};
