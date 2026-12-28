// Règle « flotte cachée » (bataille navale) : chaque joueur a une flotte placée au hasard sur
// sa grille, invisible pour l'adversaire. Phase de placement : on peut tirer une autre
// disposition puis se déclarer prêt. Ensuite on tire à tour de rôle sur la grille adverse ;
// le premier qui coule toute la flotte adverse gagne.
//
// Options : size (côté de la grille), ships (longueurs des navires).
// Information cachée : la vue d'un joueur ne montre que sa flotte et ses propres tirs ;
// `secret: true` demande à la page de faire passer l'appareil entre les joueurs.
import { fleet } from "../generators/boards.js";

export default {
  type: "rule.fleet",
  defaults: { size: 8, ships: [4, 3, 3, 2, 2] },
  validateOptions(o) {
    const errors = [];
    if (!Number.isInteger(o.size) || o.size < 5 || o.size > 12) errors.push("size : entier entre 5 et 12");
    if (!Array.isArray(o.ships) || !o.ships.length || o.ships.some((s) => !Number.isInteger(s) || s < 1 || s > o.size)) errors.push("ships : longueurs entre 1 et size");
    return errors;
  },
  setup(ctx) {
    const fleets = Object.fromEntries(ctx.players.map((p) => [p, fleet(ctx.rng, ctx.options)]));
    return { phase: "place", ready: [], fleets, shots: Object.fromEntries(ctx.players.map((p) => [p, {}])), last: null, winner: null };
  },
  actions: {
    shuffle: {
      validate: (ctx, { player }) => (ctx.slice.phase === "place" && !ctx.slice.ready.includes(player) ? null : "error.fleet.notPlacing"),
      apply(ctx, { player }) { ctx.slice.fleets[player] = fleet(ctx.rng, ctx.options); },
      enumerate: (ctx, player) => (ctx.slice.phase === "place" && !ctx.slice.ready.includes(player) ? [{}] : []),
    },
    ready: {
      validate: (ctx, { player }) => (ctx.slice.phase === "place" && !ctx.slice.ready.includes(player) ? null : "error.fleet.notPlacing"),
      apply(ctx, { player }) {
        ctx.slice.ready.push(player);
        if (ctx.slice.ready.length === ctx.players.length) ctx.slice.phase = "fire";
        ctx.endTurn();
      },
      enumerate: (ctx, player) => (ctx.slice.phase === "place" && !ctx.slice.ready.includes(player) ? [{}] : []),
    },
    fire: {
      validate(ctx, { player, payload }) {
        if (ctx.slice.phase !== "fire") return "error.fleet.notFiring";
        const n = ctx.options.size ** 2;
        if (!Number.isInteger(payload.index) || payload.index < 0 || payload.index >= n) return "error.fleet.outside";
        return payload.index in ctx.slice.shots[player] ? "error.fleet.already" : null;
      },
      apply(ctx, { player, payload }) {
        const s = ctx.slice;
        const target = opponent(ctx, player);
        const ship = s.fleets[target].find((sh) => sh.cells.includes(payload.index));
        const shots = s.shots[player];
        let result = "miss";
        if (ship) {
          result = ship.cells.every((c) => c === payload.index || shots[c] !== undefined) ? "sunk" : "hit";
          shots[payload.index] = "hit";
        } else shots[payload.index] = "miss";
        s.last = { player, index: payload.index, result, length: ship?.cells.length ?? 0 };
        ctx.emit("fleet.shot", { player, index: payload.index, result });
        if (s.fleets[target].every((sh) => sh.cells.every((c) => shots[c] === "hit"))) { s.winner = player; s.phase = "over"; }
        ctx.endTurn();
      },
      enumerate(ctx, player) {
        if (ctx.slice.phase !== "fire") return [];
        const shots = ctx.slice.shots[player];
        return Array.from({ length: ctx.options.size ** 2 }, (_, index) => index).filter((i) => !(i in shots)).map((index) => ({ index }));
      },
    },
  },
  policies: {
    // IA honnête : elle ne lit que ses propres résultats de tirs.
    "ai.choose"(ctx, player, actions, settings) {
      if (ctx.slice.phase === "place") return actions.find((a) => a.type.endsWith(".ready"));
      const fires = actions.filter((a) => a.type.endsWith(".fire"));
      if (!fires.length) return undefined;
      if (settings.noise && settings.random.float() < settings.noise) return settings.random.pick(fires);
      const size = ctx.options.size;
      const shots = ctx.slice.shots[player];
      const sunk = sunkCells(ctx, player);
      const open = Object.entries(shots).filter(([i, r]) => r === "hit" && !sunk.has(Number(i))).map(([i]) => Number(i));
      const free = new Set(fires.map((a) => a.payload.index));
      const rc = (i) => [Math.floor(i / size), i % size];
      if (open.length) {
        // Cible : prolonger une ligne de touches, sinon autour d'une touche.
        const candidates = [];
        for (const h of open) {
          const [r, c] = rc(h);
          for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const y = r + dr, x = c + dc;
            if (y < 0 || x < 0 || y >= size || x >= size || !free.has(y * size + x)) continue;
            const back = (r - dr) * size + (c - dc);
            const aligned = r - dr >= 0 && c - dc >= 0 && r - dr < size && c - dc < size && open.includes(back);
            candidates.push({ index: y * size + x, weight: aligned ? 3 : 1 });
          }
        }
        if (candidates.length) {
          const best = Math.max(...candidates.map((c) => c.weight));
          const index = settings.random.pick(candidates.filter((c) => c.weight === best)).index;
          return fires.find((a) => a.payload.index === index);
        }
      }
      // Chasse : une case sur deux (les navires font au moins deux cases).
      const parity = fires.filter((a) => { const [r, c] = rc(a.payload.index); return (r + c) % 2 === 0; });
      return settings.random.pick(parity.length ? parity : fires);
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.winner !== null,
    outcome: () => ({ winners: [ctx.slice.winner] }),
  }),
  view(ctx, viewer) {
    const s = ctx.slice;
    const over = s.phase === "over";
    const other = ctx.players.includes(viewer) ? opponent(ctx, viewer) : ctx.players[1];
    const me = ctx.players.includes(viewer) ? viewer : ctx.players[0];
    const sunk = sunkCells(ctx, me);
    return {
      secret: true,
      phase: s.phase,
      size: ctx.options.size,
      ready: s.ready,
      last: s.last,
      own: { ships: s.fleets[me].map((sh) => sh.cells), hits: s.shots[other] },
      target: { shots: s.shots[me], sunk: [...sunk], ships: over ? s.fleets[other].map((sh) => sh.cells) : null },
      left: Object.fromEntries(ctx.players.map((p) => [p, s.fleets[p].filter((sh) => !sh.cells.every((c) => s.shots[opponent(ctx, p)][c] === "hit")).length])),
    };
  },
};

const opponent = (ctx, player) => ctx.players.find((p) => p !== player);
function sunkCells(ctx, player) {
  const shots = ctx.slice.shots[player];
  const list = new Set();
  for (const ship of ctx.slice.fleets[opponent(ctx, player)]) if (ship.cells.every((c) => shots[c] === "hit")) ship.cells.forEach((c) => list.add(c));
  return list;
}
