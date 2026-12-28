// Règle « serpent » : chaque joueur dirige un serpent qui avance seul, case par case, au
// rythme de l'horloge. Manger un fruit le fait grandir et rapporte des points ; heurter un
// mur, un autre serpent ou soi-même l'élimine.
//
// Seul : la partie s'arrête quand le serpent meurt (le score compte). À plusieurs : le
// dernier serpent en vie gagne ; s'ils meurent ensemble, le meilleur score départage.
// Il faut le composant « realtime ».
//
// Options
// - size    : côté du terrain carré ;
// - speed   : durée d'un pas au départ (ms) ; minSpeed : durée minimale ; speedUp : gain par fruit ;
// - walls   : "solid" (les bords tuent) | "wrap" (on ressort de l'autre côté) ;
// - fruits  : nombre de fruits sur le terrain ;
// - points  : points par fruit ; length : longueur de départ ;
// - score, realtime : ids des composants.
const DIRS = { N: [-1, 0], E: [0, 1], S: [1, 0], W: [0, -1] };
const OPPOSITE = { N: "S", S: "N", E: "W", W: "E" };
const CATCH_UP = 6;

// Départs : un serpent par bord, tête vers le centre.
function starts(size, count, length) {
  const mid = Math.floor(size / 2), q = Math.max(1, Math.floor(size / 4));
  // Quatre départs en tourniquet (aucun ne fonce vers un autre) ; à deux, face à face décalés.
  const far = size - 1 - q;
  const all = [
    { head: [q, q + length - 1], dir: "E", step: [0, -1] },
    { head: [far, far - (length - 1)], dir: "W", step: [0, 1] },
    { head: [far - (length - 1), q], dir: "N", step: [1, 0] },
    { head: [q + length - 1, far], dir: "S", step: [-1, 0] },
  ];
  if (count === 2) { all[0].head = [mid - 2, q + length - 1]; all[1].head = [mid + 2, far - (length - 1)]; }
  return all.slice(0, count).map(({ head, dir, step }) => ({
    body: Array.from({ length }, (_, i) => (head[0] + step[0] * i) * size + head[1] + step[1] * i),
    dir,
  }));
}

function occupied(s) {
  const set = new Set();
  for (const snake of Object.values(s.snakes)) if (snake.alive) snake.body.forEach((c) => set.add(c));
  return set;
}

function placeFruit(ctx) {
  const s = ctx.slice;
  const busy = occupied(s);
  s.fruits.forEach((f) => busy.add(f));
  const free = [];
  for (let i = 0; i < s.size * s.size; i++) if (!busy.has(i)) free.push(i);
  if (free.length) s.fruits.push(ctx.rng.pick(free));
}

// Case suivante dans une direction, ou null contre un mur plein.
function nextCell(size, walls, cell, dir) {
  let r = Math.floor(cell / size) + DIRS[dir][0];
  let c = (cell % size) + DIRS[dir][1];
  if (walls === "wrap") { r = (r + size) % size; c = (c + size) % size; }
  else if (r < 0 || c < 0 || r >= size || c >= size) return null;
  return r * size + c;
}

function advance(ctx) {
  const s = ctx.slice;
  const o = ctx.options;
  const alive = Object.entries(s.snakes).filter(([, sn]) => sn.alive);
  const heads = {};
  for (const [p, sn] of alive) {
    if (sn.queue.length) sn.dir = sn.queue.shift();
    heads[p] = nextCell(s.size, o.walls, sn.body[0], sn.dir);
  }
  // Les queues avancent aussi (sauf celles qui grandissent) : on les retire avant le test.
  const blocked = new Set();
  for (const [p, sn] of alive) sn.body.forEach((c, i) => { if (i < sn.body.length - 1 || sn.grow > 0) blocked.add(c); });
  const dead = new Set();
  for (const [p] of alive) {
    const h = heads[p];
    if (h === null || blocked.has(h)) dead.add(p);
    else if (alive.some(([q]) => q !== p && heads[q] === h)) dead.add(p);
  }
  for (const [p, sn] of alive) {
    if (dead.has(p)) {
      sn.alive = false;
      sn.diedAt = s.steps;
      ctx.emit("snake.died", { player: p });
      continue;
    }
    sn.body.unshift(heads[p]);
    if (sn.grow > 0) sn.grow--;
    else sn.body.pop();
    const f = s.fruits.indexOf(heads[p]);
    if (f >= 0) {
      s.fruits.splice(f, 1);
      sn.grow++;
      sn.eaten++;
      if (ctx.has(o.score)) ctx.api(o.score).add(p, o.points);
      s.speed = Math.max(o.minSpeed, s.speed - o.speedUp);
      placeFruit(ctx);
    }
  }
  s.steps++;
  const left = Object.values(s.snakes).filter((sn) => sn.alive).length;
  if (left === 0 || (ctx.players.length > 1 && left <= 1)) s.over = true;
}

// Cases libres atteignables depuis `from` (pour éviter les impasses).
function space(s, walls, from, busy, limit = 60) {
  const seen = new Set([from]);
  const queue = [from];
  while (queue.length && seen.size < limit) {
    const cell = queue.shift();
    for (const d of Object.keys(DIRS)) {
      const n = nextCell(s.size, walls, cell, d);
      if (n !== null && !busy.has(n) && !seen.has(n)) { seen.add(n); queue.push(n); }
    }
  }
  return seen.size;
}

// Distance au fruit le plus proche par un chemin libre (largeur d'abord).
function fruitDistance(s, walls, from, busy) {
  const fruits = new Set(s.fruits);
  const dist = new Map([[from, 0]]);
  const queue = [from];
  while (queue.length) {
    const cell = queue.shift();
    if (fruits.has(cell)) return dist.get(cell);
    for (const d of Object.keys(DIRS)) {
      const n = nextCell(s.size, walls, cell, d);
      if (n !== null && !busy.has(n) && !dist.has(n)) { dist.set(n, dist.get(cell) + 1); queue.push(n); }
    }
  }
  return Infinity;
}

export default {
  type: "rule.snake",
  defaults: { size: 15, speed: 220, minSpeed: 90, speedUp: 6, walls: "solid", fruits: 1, points: 1, length: 3, score: "score", realtime: "realtime" },
  validateOptions(o) {
    const errors = [];
    if (!Number.isInteger(o.size) || o.size < 8 || o.size > 30) errors.push("size : entre 8 et 30"); // message développeur
    if (!["solid", "wrap"].includes(o.walls)) errors.push("walls : solid ou wrap"); // message développeur
    if (!(o.speed >= o.minSpeed && o.minSpeed >= 40)) errors.push("speed ≥ minSpeed ≥ 40"); // message développeur
    return errors;
  },
  setup(ctx) {
    const o = ctx.options;
    const placed = starts(o.size, ctx.players.length, o.length);
    const snakes = Object.fromEntries(ctx.players.map((p, i) => [p, { ...placed[i], queue: [], alive: true, grow: 0, eaten: 0, diedAt: null }]));
    const s = { size: o.size, snakes, fruits: [], speed: o.speed, next: ctx.now + 1000, steps: 0, over: false };
    ctx.slice = s;
    for (let i = 0; i < o.fruits; i++) placeFruit(ctx);
    return s;
  },
  actions: {
    turn: {
      turn: false,
      validate(ctx, { player, payload: { dir } }) {
        const sn = ctx.slice.snakes[player];
        if (ctx.slice.over || !sn?.alive) return "error.snake.dead";
        if (!DIRS[dir]) return "error.snake.dir";
        const last = sn.queue.at(-1) ?? sn.dir;
        if (sn.queue.length >= 2) return "error.snake.busy";
        return dir === last || dir === OPPOSITE[last] ? "error.snake.dir" : null;
      },
      apply(ctx, { player, payload: { dir } }) {
        ctx.slice.snakes[player].queue.push(dir);
      },
      enumerate(ctx, player) {
        const sn = ctx.slice.snakes[player];
        if (ctx.slice.over || !sn?.alive || sn.queue.length >= 2) return [];
        const last = sn.queue.at(-1) ?? sn.dir;
        return Object.keys(DIRS).filter((d) => d !== last && d !== OPPOSITE[last]).map((dir) => ({ dir }));
      },
    },
  },
  on: {
    clock(ctx) {
      const s = ctx.slice;
      if (s.over) return;
      // Onglet en arrière-plan : on ne rattrape que quelques pas.
      if (ctx.now - s.next > CATCH_UP * s.speed) s.next = ctx.now - CATCH_UP * s.speed;
      while (!s.over && ctx.now >= s.next) {
        advance(ctx);
        s.next += s.speed;
      }
    },
  },
  policies: {
    // IA : à chaque pas, elle vise le fruit le plus proche par un chemin libre en évitant
    // les impasses ; une IA moins habile (skill) se contente parfois d'éviter l'obstacle.
    "ai.choose"(ctx, player, actions, settings = {}) {
      const s = ctx.slice;
      const sn = s.snakes[player];
      if (!sn?.alive || sn.queue.length) return false;
      const busy = occupied(s);
      const tail = sn.grow > 0 ? null : sn.body.at(-1);
      if (tail !== null) busy.delete(tail);
      const options = Object.keys(DIRS).filter((d) => d !== OPPOSITE[sn.dir]).map((dir) => {
        const cell = nextCell(s.size, ctx.options.walls, sn.body[0], dir);
        if (cell === null || busy.has(cell)) return { dir, value: -1e9 };
        const room = space(s, ctx.options.walls, cell, busy, sn.body.length + 8);
        const trapped = room < sn.body.length + 2 ? -1e6 + room : 0;
        // Éviter les cases où une autre tête peut arriver au même pas (choc frontal).
        const clash = Object.entries(s.snakes).some(([q, o]) => q !== player && o.alive && Object.keys(DIRS).some((d) => nextCell(s.size, ctx.options.walls, o.body[0], d) === cell)) ? -1000 : 0;
        return { dir, value: trapped + clash - fruitDistance(s, ctx.options.walls, cell, busy), room };
      });
      const smart = ctx.has(ctx.options.realtime) ? ctx.api(ctx.options.realtime).chance(player, s.steps, "snake") < (settings.skill ?? 0.8) : true;
      const straight = options.find((x) => x.dir === sn.dir);
      let best = options.reduce((a, b) => (b.value > a.value ? b : a));
      if (!smart && straight && straight.value > -1e6) best = straight;
      if (best.dir === sn.dir) return false;
      return actions.find((a) => a.type.endsWith(".turn") && a.payload.dir === best.dir) ?? false;
    },
  },
  api: (ctx) => ({
    finished: () => ctx.slice.over,
    outcome() {
      const s = ctx.slice;
      if (ctx.players.length === 1) return undefined;
      const alive = ctx.players.filter((p) => s.snakes[p].alive);
      if (alive.length === 1) return { winners: alive };
      return undefined;
    },
  }),
  view(ctx) {
    const s = ctx.slice;
    return {
      size: s.size,
      fruits: [...s.fruits],
      snakes: Object.fromEntries(Object.entries(s.snakes).map(([p, sn]) => [p, { body: [...sn.body], dir: sn.queue.at(-1) ?? sn.dir, alive: sn.alive, eaten: sn.eaten }])),
      steps: s.steps,
      waiting: s.steps === 0,
      over: s.over,
    };
  },
};
