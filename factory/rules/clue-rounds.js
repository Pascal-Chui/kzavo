// Règle « manches d'indices » : un joueur fait deviner un maximum de mots avant la fin
// du chrono. Les mots viennent du générateur de mots ; on les dit à voix haute, l'écran
// ne sert qu'à montrer la carte et à compter.
//
// Une même règle donne plusieurs jeux, selon le JSON :
// - « Fais deviner » : le joueur du tour voit le mot et le fait deviner à son équipe.
// - « Qui suis-je ? » : le joueur du tour pose l'appareil sur son front, écran vers les
//   autres, qui lui donnent des indices.
// Chaque tour commence par un écran d'attente (passer l'appareil) : le chrono ne part
// qu'au toucher de « C'est parti », et la carte n'apparaît qu'à ce moment.
//
// Options : words, score, timer (ids), skipPenalty (points perdus en passant), holder
//           ("giver" : celui qui tient l'appareil fait deviner ; "guesser" : il devine),
//           perTurn (cartes par tour quand la partie se joue sans chrono, réglage « Chrono »).
export default {
  type: "rule.clue-rounds",
  defaults: { words: "words", score: "score", timer: "timer", skipPenalty: 0, holder: "giver", perTurn: 5 },
  validateOptions: (o) => (Number.isInteger(o.perTurn) && o.perTurn >= 1 && o.perTurn <= 50 ? [] : ["perTurn : entre 1 et 50"]), // message développeur
  setup: () => ({ phase: "ready", card: null, found: 0, skipped: 0, lastTurn: null, finished: false }),
  on: {
    "turn.start"(ctx) {
      Object.assign(ctx.slice, { phase: "ready", card: null, found: 0, skipped: 0 });
    },
    "turn.end"(ctx, { player }) {
      const s = ctx.slice;
      if (s.phase === "playing") s.lastTurn = { player, found: s.found, skipped: s.skipped, missed: s.card?.text ?? null };
      s.phase = "ready";
      s.card = null;
    },
  },
  actions: {
    start: {
      validate: (ctx) => (ctx.slice.phase === "ready" ? null : "error.clues.started"),
      apply(ctx, { player }) {
        const s = ctx.slice;
        s.phase = "playing";
        draw(ctx);
        ctx.emit("clues.started", { player });
      },
      enumerate: (ctx) => (ctx.slice.phase === "ready" ? [{}] : []),
    },
    found: {
      validate: (ctx) => (ctx.slice.phase === "playing" && ctx.slice.card ? null : "error.clues.notStarted"),
      apply(ctx, { player }) {
        ctx.slice.found++;
        ctx.api(ctx.options.score).add(player, 1);
        next(ctx);
      },
      enumerate: (ctx) => (ctx.slice.phase === "playing" && ctx.slice.card ? [{}] : []),
    },
    skip: {
      validate: (ctx) => (ctx.slice.phase === "playing" && ctx.slice.card ? null : "error.clues.notStarted"),
      apply(ctx, { player }) {
        ctx.slice.skipped++;
        if (ctx.options.skipPenalty) ctx.api(ctx.options.score).add(player, -ctx.options.skipPenalty);
        next(ctx);
      },
      enumerate: (ctx) => (ctx.slice.phase === "playing" && ctx.slice.card ? [{}] : []),
    },
  },
  api: (ctx) => ({ finished: () => ctx.slice.finished }),
  view: (ctx) => ({
    phase: ctx.slice.phase,
    holder: ctx.options.holder,
    // La carte n'est visible que pendant le tour, sur l'appareil du joueur courant.
    card: ctx.slice.phase === "playing" && ctx.slice.card ? { text: ctx.slice.card.text, theme: ctx.slice.card.theme } : null,
    found: ctx.slice.found,
    skipped: ctx.slice.skipped,
    remaining: ctx.api(ctx.options.words).remaining(),
    // Sans chrono : cartes restantes dans ce tour.
    left: untimed(ctx) ? Math.max(0, ctx.options.perTurn - ctx.slice.found - ctx.slice.skipped) : null,
    lastTurn: ctx.slice.lastTurn,
  }),
};

// Partie sans chrono (réglage de la page) : le tour s'arrête après `perTurn` cartes.
const untimed = (ctx) => ctx.has(ctx.options.timer) && ctx.api(ctx.options.timer).off();
function next(ctx) {
  const s = ctx.slice;
  if (untimed(ctx) && s.found + s.skipped >= ctx.options.perTurn) {
    s.card = null;
    ctx.endTurn();
    return;
  }
  draw(ctx);
}

function draw(ctx) {
  const s = ctx.slice;
  s.card = ctx.api(ctx.options.words).draw();
  if (!s.card) {
    s.finished = true;
    s.phase = "ready";
  }
}
