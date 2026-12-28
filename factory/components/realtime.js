// Temps réel (composant RT de la matrice) : le jeu avance avec l'horloge, pas seulement
// avec les coups des joueurs.
//
// Le moteur reste déterministe : le temps n'entre que par le champ `at` des actions et
// par les actions système @tick. Ce composant déclare que la page doit envoyer ces tops
// d'horloge souvent (`tick`, en ms) et faire jouer l'IA à chaque top. Les règles lisent
// ctx.now dans leurs réactions à l'événement « clock ».
//
// L'IA d'un jeu en temps réel ne réfléchit pas : elle attend. Sa règle répond à la
// politique « ai.choose » par `false` tant que son temps de réaction n'est pas écoulé.
// Ce temps dépend seulement du joueur, de l'instant du stimulus et d'un sel : il ne tire
// rien dans le générateur de la partie, et deux appareils obtiennent le même résultat.
//
// Options
// - tick     : intervalle entre deux tops d'horloge envoyés par la page (ms) ;
// - reaction : [min, max] temps de réaction de l'IA (ms) ;
// - miss     : probabilité que l'IA rate un stimulus (0 à 1).
export function hash01(...parts) {
  let h = 2166136261;
  for (const ch of parts.join("|")) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 15;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}

export default {
  type: "realtime",
  defaults: { tick: 100, reaction: [450, 900], miss: 0.1 },
  validateOptions(o) {
    const errors = [];
    if (!Number.isFinite(o.tick) || o.tick < 16) errors.push("tick : au moins 16 ms"); // message développeur
    if (!Array.isArray(o.reaction) || o.reaction.length !== 2 || !(o.reaction[0] >= 0 && o.reaction[1] >= o.reaction[0])) errors.push("reaction : [min, max] avec 0 ≤ min ≤ max"); // message développeur
    if (!(o.miss >= 0 && o.miss <= 1)) errors.push("miss : entre 0 et 1"); // message développeur
    return errors;
  },
  setup: () => ({}),
  api: (ctx) => ({
    tick: () => ctx.options.tick,
    // Délai de réaction de l'IA `player` au stimulus apparu à `since`.
    delay(player, since, salt = "") {
      const [min, max] = ctx.options.reaction;
      return Math.round(min + (max - min) * hash01(player, since, salt, "delay"));
    },
    // L'IA a-t-elle eu le temps de réagir ?
    ready(player, since, salt = "") {
      return ctx.now >= since + this.delay(player, since, salt);
    },
    // L'IA rate-t-elle ce stimulus (tirage fixe pour ce stimulus) ?
    misses(player, since, salt = "") {
      return hash01(player, since, salt, "miss") < ctx.options.miss;
    },
    // Tirage fixe dans [0, 1) pour une décision de l'IA.
    chance: (player, since, salt = "") => hash01(player, since, salt, "chance"),
  }),
  view: (ctx) => ({ tick: ctx.options.tick }),
};
