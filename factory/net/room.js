// Salles de jeu en direct : un hôte (qui joue, ou dont l'écran présente un grand quiz) et
// jusqu'à 100 joueurs qui rejoignent avec leur propre téléphone, par QR code, lien ou code.
//
// Principe (même idée qu'engine/sync.js) : le moteur est déterministe, donc l'hôte n'envoie
// que les actions. Chaque appareil rejoue la même partie et dessine sa propre vue.
// - L'hôte fait autorité : il reçoit les actions des joueurs, les date avec son horloge,
//   les applique, puis diffuse les entrées acceptées (par lots, au plus 4 fois par seconde).
// - Les tops d'horloge qui ne changent rien (hors l'heure) ne sont pas diffusés.
// - Un joueur qui arrive en retard, recharge sa page ou perd le fil reçoit une copie
//   complète (« sync ») qu'il rejoue.
//
// Limite assumée : chaque appareil connaît l'état complet (par exemple la bonne réponse
// du quiz). Pour un jeu entre inconnus avec enjeu, il faudrait un serveur faisant autorité.
//
// Rôles : l'hôte crée la salle et lui seul lance la partie. Dans un jeu à peu de joueurs, il
// joue aussi (place p1) ; dans un grand quiz, son écran présente et ne joue pas.
// Comptes : chacun peut jouer sans compte (profil invité). Un compte n'entre qu'une fois :
// `account` est une empreinte du compte (jamais l'identifiant lui-même) ; un même compte
// que l'hôte ou qu'un joueur déjà présent est refusé (« same-account »).
//
// Messages (champ t)
//   joueur → hôte : hello { id, name, account } · act { id, action } · sync? { id }
//   hôte → tous   : lobby { players, max, started } · start { setup, seats } · batch { from, entries }
//                   · sync { setup, entries, seats } · refused { to, reason } · closed {}
export const MAX_PLAYERS = 100;
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const FLUSH_MS = 250;
const RESYNC_MS = 3000;
const GUEST_LOST_MS = 30000; // joueur muet depuis 30 s : parti

export function makeRoomCode(random = Math.random) {
  return Array.from({ length: 5 }, () => CODE_CHARS[Math.floor(random() * CODE_CHARS.length)]).join("");
}
export const normalizeCode = (text) => String(text || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
// Un vrai code : 5 caractères de CODE_CHARS (un code tronqué ou mal tapé est refusé tout de suite).
export const isRoomCode = (code) => new RegExp(`^[${CODE_CHARS}]{5}$`).test(String(code ?? ""));
export const channelName = (code) => `kzavo-room-${normalizeCode(code)}`;

// Hôte. `createGame(setup)` crée la partie (la page fournit la factory) ; setup est un
// objet JSON { game, seed, now, players, lang, difficulty, overrides } renvoyé tel quel aux joueurs.
// `host` : { id, name, account, plays } ; avec `plays`, l'hôte est le premier joueur (p1).
export function createHost({ transport, code, game: gameId, createGame, host = null, max = MAX_PLAYERS, now = () => Date.now(), onChange = () => {} }) {
  const guests = new Map(); // id → { id, name, seat, host, account }
  if (host?.plays) guests.set(host.id, { id: host.id, name: String(host.name || "").slice(0, 24), seat: null, host: true, account: host.account ?? null });
  let game = null, setup = null, sent = [], pending = [], flushTimer = null, closed = false;
  // Partie en cours (1, 2… à chaque revanche) : un joueur resté sur l'ancienne se remet à jour.
  let round = 0;
  // Dernier message de chaque joueur (heure de l'hôte) : un joueur muet trop longtemps est parti.
  const seen = new Map();
  // Revanche : joueurs qui veulent rejouer ; quand tous les joueurs assis l'ont demandé, la partie repart.
  let votes = new Set();
  const seats = () => Object.fromEntries([...guests.values()].filter((g) => g.seat).map((g) => [g.id, g.seat]));
  // Liste publique : l'empreinte du compte n'est pas diffusée, seulement « avec ou sans compte ».
  const players = () => [...guests.values()].map(({ id, name, seat, host: isHost, account, gone }) => ({ id, name, seat: seat ?? null, host: Boolean(isHost), member: Boolean(account), gone: Boolean(gone) }));
  // Un compte déjà présent (l'hôte ou un autre joueur) ne peut pas entrer une seconde fois.
  const taken = (account, id) => Boolean(account) && (account === host?.account || [...guests.values()].some((g) => g.id !== id && g.account === account));
  // L'annonce sert aussi de signe de vie : elle dit quelle partie est en cours et combien de coups
  // ont été envoyés, pour qu'un joueur qui a perdu un message le remarque et se remette à jour.
  const lobby = () => transport.send({ t: "lobby", code, game: gameId, players: players(), max, started: Boolean(game), round, entries: sent.length - pending.length, now: now() });

  function flush() {
    flushTimer = null;
    if (!pending.length) return;
    transport.send({ t: "batch", round, from: sent.length - pending.length, entries: pending, now: now() });
    pending = [];
  }
  function queue(entry) {
    sent.push(entry);
    pending.push(entry);
    if (!flushTimer) flushTimer = setTimeout(flush, FLUSH_MS);
  }

  // Nouvelle partie avec les mêmes joueurs, aux mêmes places, et une nouvelle graine.
  function rematch() {
    if (flushTimer) { clearTimeout(flushTimer); flushTimer = null; }
    votes = new Set();
    setup = { ...setup, seed: (Number(setup.seed) * 7919 + 104729) % 1000003, now: now() };
    game = createGame(setup);
    sent = [];
    pending = [];
    round++;
    transport.send({ t: "start", round, setup, seats: seats(), now: now() });
    onChange(api);
  }
  function vote(id) {
    if (!game || game.status !== "ended" || !guests.get(id)?.seat) return;
    votes.add(id);
    const seated = [...guests.values()].filter((g) => g.seat);
    // Un joueur parti : pas de revanche possible avec les mêmes places.
    if (seated.some((g) => g.gone)) return;
    if (seated.every((g) => votes.has(g.id))) { rematch(); return; }
    transport.send({ t: "votes", votes: [...votes], now: now() });
    onChange(api);
  }

  transport.onMessage((msg) => {
    if (closed || !msg || typeof msg !== "object") return;
    if (typeof msg.id === "string" && guests.has(msg.id)) {
      seen.set(msg.id, now());
      const back = guests.get(msg.id);
      // Un joueur cru parti qui se manifeste de nouveau (réseau revenu) reprend sa place.
      if (back.gone && msg.t !== "bye") { back.gone = false; lobby(); onChange(api); }
    }
    if (msg.t === "ping") return;
    if (msg.t === "again?" && typeof msg.id === "string") { vote(msg.id); return; }
    // Un joueur quitte la salle : avant la partie il libère sa place ; pendant, il est marqué parti.
    if (msg.t === "bye" && typeof msg.id === "string") {
      const known = guests.get(msg.id);
      if (!known || known.host) return;
      if (game && known.seat) known.gone = true;
      else guests.delete(msg.id);
      votes.delete(msg.id);
      lobby();
      onChange(api);
      return;
    }
    if (msg.t === "hello" && typeof msg.id === "string") {
      if (msg.id === host?.id) return;
      const account = typeof msg.account === "string" ? msg.account.slice(0, 64) : null;
      if (taken(account, msg.id)) { transport.send({ t: "refused", to: msg.id, reason: "same-account" }); return; }
      const known = guests.get(msg.id);
      const name = String(msg.name || "").trim().slice(0, 24);
      if (known) { known.name = name || known.name; known.account = account; known.gone = false; }
      else if (!game && guests.size < max) guests.set(msg.id, { id: msg.id, name, seat: null, host: false, account });
      else if (!game) { transport.send({ t: "refused", to: msg.id, reason: "full" }); return; }
      lobby();
      if (game) transport.send({ t: "sync", to: msg.id, round, setup, entries: sent, seats: seats(), now: now() });
      onChange(api);
    } else if (msg.t === "sync?" && game) {
      transport.send({ t: "sync", to: msg.id, round, setup, entries: sent, seats: seats(), now: now() });
    } else if (msg.t === "act" && game && game.status === "playing") {
      const seat = guests.get(msg.id)?.seat;
      const action = msg.action;
      // Un joueur n'agit que pour sa place ; l'heure est celle de l'hôte.
      if (!seat || !action || action.player !== seat || String(action.type).startsWith("@")) return;
      const res = game.dispatch({ type: action.type, player: seat, payload: action.payload ?? {}, at: now() });
      if (res.ok) { queue({ ...game.log.at(-1), hash: game.hash() }); onChange(api); }
    }
  });

  const api = {
    code,
    get game() { return game; },
    get started() { return Boolean(game); },
    // Place de l'hôte quand il joue (sinon null : son écran présente la partie).
    get seat() { return host?.plays ? guests.get(host.id)?.seat ?? null : null; },
    players,
    max,
    // Lance la partie avec les joueurs présents (places p1, p2…).
    start(options) {
      if (game) return game;
      let index = 0;
      for (const g of guests.values()) g.seat = `p${++index}`;
      const list = [...guests.values()].map((g) => ({ id: g.seat, name: g.name || undefined }));
      setup = { game: gameId, seed: options.seed, now: now(), players: list, lang: options.lang, difficulty: options.difficulty ?? null, overrides: options.overrides ?? {} };
      game = createGame(setup);
      sent = [];
      round++;
      transport.send({ t: "start", round, setup, seats: seats(), now: now() });
      lobby();
      onChange(api);
      return game;
    },
    // Coup de l'hôte quand il joue : appliqué ici puis diffusé comme ceux des joueurs.
    act(action) {
      const seat = api.seat;
      if (!game || !seat || game.status !== "playing" || action?.player !== seat) return { ok: false };
      const res = game.dispatch({ type: action.type, player: seat, payload: action.payload ?? {}, at: now() });
      if (res.ok) { queue({ ...game.log.at(-1), hash: game.hash() }); onChange(api); }
      return res;
    },
    // Top d'horloge de l'hôte : diffusé seulement s'il change la partie.
    tick() {
      if (!game || game.status !== "playing") return false;
      const snapshot = () => JSON.stringify([game.state.c, game.state.rng, game.state.meta.status, game.state.meta.turn]);
      const before = snapshot();
      game.tick(now());
      const changed = snapshot() !== before;
      if (changed) { queue({ ...game.log.at(-1), hash: game.hash() }); onChange(api); }
      return changed;
    },
    // Joueurs (identifiants) qui ont demandé à rejouer.
    get votes() { return [...votes]; },
    // Rejouer : l'hôte qui joue vote comme les autres ; l'hôte qui présente relance tout de suite.
    again() {
      if (!game || game.status !== "ended") return;
      if (api.seat) vote(host.id);
      else rematch();
    },
    announce: lobby,
    // Joueurs assis muets depuis `silence` ms (réseau perdu, onglet tué sans « bye ») : marqués
    // partis, comme après « Quitter », pour que la revanche ne les attende pas pour toujours.
    sweep(silence = GUEST_LOST_MS) {
      if (!game) return;
      let changed = false;
      for (const g of guests.values()) {
        if (g.host || !g.seat || g.gone) continue;
        if (!seen.has(g.id)) seen.set(g.id, now());
        if (now() - seen.get(g.id) > silence) { g.gone = true; votes.delete(g.id); changed = true; }
      }
      if (changed) { lobby(); onChange(api); }
    },
    close() {
      if (flushTimer) { clearTimeout(flushTimer); flush(); }
      closed = true;
      transport.send({ t: "closed" });
      transport.close?.();
    },
  };
  return api;
}

// Joueur. `restore(setup, entries)` reconstruit la partie (la page fournit la factory).
// `profile.account` : empreinte du compte connecté, ou absent pour jouer sans compte.
export function createClient({ transport, code, profile, restore, now = () => Date.now(), onChange = () => {} }) {
  let game = null, seat = null, lobbyState = null, applied = 0, offset = 0, closed = false, asked = -Infinity, refused = null, votes = [], hostClosed = false, heard = now(), round = null;
  const hello = () => { if (!refused) transport.send({ t: "hello", id: profile.id, name: profile.name, account: profile.account ?? null }); };
  // Demande de l'état complet ; redemandée après RESYNC_MS si la réponse s'est perdue.
  const resync = () => { if (now() - asked > RESYNC_MS) { asked = now(); transport.send({ t: "sync?", id: profile.id }); } };
  const clock = (hostNow) => { if (typeof hostNow === "number") offset = hostNow - now(); };

  function load(setup, entries, seats) {
    game = restore(setup, []);
    applied = 0;
    seat = seats?.[profile.id] ?? null;
    apply(0, entries);
  }
  function apply(from, entries) {
    if (!game) { resync(); return; } // message « start » perdu : la partie a commencé sans nous
    if (from > applied) { resync(); return; }
    for (let i = applied - from; i < entries.length; i++) {
      const { hash, ...entry } = entries[i];
      const res = game.dispatch(entry);
      if (!res.ok || (hash && game.hash() !== hash)) { resync(); return; }
      applied++;
    }
  }

  transport.onMessage((msg) => {
    if (closed || !msg || typeof msg !== "object") return;
    if (msg.to && msg.to !== profile.id) return;
    clock(msg.now);
    heard = now();
    if (msg.t === "refused") refused = String(msg.reason || "refused");
    else if (msg.t === "lobby") {
      lobbyState = msg;
      // Lancement, revanche ou coup manqué : l'annonce de l'hôte le révèle.
      if (msg.started && (!game || (msg.round !== undefined && msg.round !== round) || (typeof msg.entries === "number" && msg.entries > applied))) resync();
    }
    else if (msg.t === "start") { votes = []; round = msg.round ?? null; load(msg.setup, [], msg.seats); }
    else if (msg.t === "votes" && Array.isArray(msg.votes)) votes = msg.votes.filter((v) => typeof v === "string");
    else if (msg.t === "sync") { asked = -Infinity; round = msg.round ?? null; load(msg.setup, msg.entries, msg.seats); }
    else if (msg.t === "batch") { if (msg.round !== undefined && msg.round !== round) resync(); else apply(msg.from, msg.entries); }
    else if (msg.t === "closed") { closed = true; hostClosed = true; }
    onChange(api);
  });

  const api = {
    code,
    get game() { return game; },
    get seat() { return seat; },
    get lobby() { return lobbyState; },
    get closed() { return closed; },
    // Joueurs (identifiants) qui ont demandé à rejouer.
    get votes() { return votes; },
    again() { if (game?.status === "ended") transport.send({ t: "again?", id: profile.id }); },
    // Raison d'un refus de l'hôte (« same-account »), sinon null.
    get refused() { return refused; },
    // Heure (de cet appareil) du dernier message reçu de l'hôte : l'hôte se signale toutes les
    // quelques secondes, un long silence veut dire qu'il est parti (onglet fermé, réseau).
    get heard() { return heard; },
    // Heure estimée de l'hôte (décomptes affichés).
    hostNow: () => now() + offset,
    hello,
    // Signe de vie pour l'hôte (toutes les quelques secondes pendant la partie).
    ping() { if (!closed && !refused) transport.send({ t: "ping", id: profile.id }); },
    act(action) {
      if (!seat || !game) return false;
      transport.send({ t: "act", id: profile.id, action: { type: action.type, player: seat, payload: action.payload ?? {} } });
      return true;
    },
    // Quitter : l'hôte et les autres joueurs sont prévenus.
    leave() {
      if (!closed && !refused) transport.send({ t: "bye", id: profile.id });
      closed = true;
      transport.close?.();
    },
    // L'hôte a fermé la salle.
    get ended() { return hostClosed; },
  };
  hello();
  return api;
}

// ── Transports ──
// Même navigateur (onglets ou fenêtres) : BroadcastChannel, sans réseau.
export function localTransport(code) {
  if (typeof BroadcastChannel !== "function") return null;
  const channel = new BroadcastChannel(channelName(code));
  const handlers = [];
  channel.onmessage = (e) => handlers.forEach((h) => h(e.data));
  return { kind: "local", send: (msg) => channel.postMessage(msg), onMessage: (h) => handlers.push(h), close: () => channel.close() };
}

// Plusieurs appareils : diffusion temps réel de Supabase (Broadcast, sans table ni
// stockage). Désactivé tant que KZAVO_CONFIG.realtimeRooms n'est pas à true : la page
// retombe alors sur le transport local.
const roomClients = new WeakMap(); // bibliothèque Supabase → client des salles
export function supabaseTransport(code, { sdk = globalThis.supabase, config = globalThis.KZAVO_CONFIG } = {}) {
  if (!config?.realtimeRooms || !config.supabaseUrl || !config.publishableKey || !sdk?.createClient) return null;
  // Un seul client par page : rejoindre une autre salle ne crée pas de nouvelle connexion.
  if (!roomClients.has(sdk)) roomClients.set(sdk, sdk.createClient(config.supabaseUrl, config.publishableKey, { auth: { persistSession: false } }));
  const client = roomClients.get(sdk);
  const handlers = [];
  const queue = [];
  let ready = false;
  const channel = client.channel(channelName(code), { config: { broadcast: { self: false } } });
  channel.on("broadcast", { event: "m" }, ({ payload }) => handlers.forEach((h) => h(payload)));
  channel.subscribe((status, error) => {
    // Canal refusé ou coupé (réseau, quota Realtime) : trace dans le journal (factory/docs/20-erreurs.md).
    if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") globalThis.KZAVO_ERRORS?.report("room.channel", `${status}${error?.message ? ` ${error.message.replaceAll(channelName(code), "salle")}` : ""}`); // jamais le code de la salle
    if (status !== "SUBSCRIBED") return;
    ready = true;
    queue.splice(0).forEach((msg) => channel.send({ type: "broadcast", event: "m", payload: msg }));
  });
  return {
    kind: "online",
    send: (msg) => (ready ? channel.send({ type: "broadcast", event: "m", payload: msg }) : queue.push(msg)),
    onMessage: (h) => handlers.push(h),
    close: () => client.removeChannel(channel),
  };
}

// Tests : plusieurs appareils simulés dans un même processus.
export function memoryNetwork() {
  const peers = new Set();
  return {
    connect() {
      const peer = { handlers: [] };
      peers.add(peer);
      return {
        kind: "memory",
        send: (msg) => { for (const p of peers) if (p !== peer) p.handlers.forEach((h) => h(structuredClone(msg))); },
        onMessage: (h) => peer.handlers.push(h),
        close: () => peers.delete(peer),
      };
    },
  };
}

// Empreinte d'un compte pour la salle : SHA-256 de l'identifiant, tronquée. Elle permet de
// reconnaître un même compte sans jamais diffuser son identifiant. null sans compte.
export async function accountTag(userId, subtle = globalThis.crypto?.subtle) {
  if (!userId || !subtle) return null;
  const bytes = new Uint8Array(await subtle.digest("SHA-256", new TextEncoder().encode(`kzavo-room:${userId}`)));
  return Array.from(bytes.slice(0, 12), (b) => b.toString(16).padStart(2, "0")).join("");
}

// ── Profil invité ──
// Profil temporaire gardé sur l'appareil : un identifiant et un nom. Les points d'une partie
// jouée sans compte sont mis de côté ; après connexion avec Google, la page les enregistre.
const GUEST_KEY = "kzavo:guest";
// Stockage de l'appareil, ou null si le navigateur le bloque (lire localStorage lève alors une erreur).
const deviceStorage = () => { try { return globalThis.localStorage ?? null; } catch { return null; } };
const PENDING_KEY = "kzavo:pending-results";
export function guestProfile(storage = deviceStorage(), random = Math.random) {
  try {
    const saved = JSON.parse(storage?.getItem(GUEST_KEY) || "null");
    if (saved?.id) return saved;
  } catch { /* profil illisible : on en crée un */ }
  const profile = { id: `g${Math.floor(random() * 36 ** 8).toString(36)}`, name: "", number: 1 + Math.floor(random() * 999) };
  try { storage?.setItem(GUEST_KEY, JSON.stringify(profile)); } catch { /* stockage indisponible */ }
  return profile;
}
export function saveGuest(profile, storage = deviceStorage()) {
  try { storage?.setItem(GUEST_KEY, JSON.stringify(profile)); } catch { /* stockage indisponible */ }
}
export function keepPending(summary, storage = deviceStorage()) {
  try {
    const list = JSON.parse(storage?.getItem(PENDING_KEY) || "[]");
    list.push(summary);
    storage?.setItem(PENDING_KEY, JSON.stringify(list.slice(-20)));
  } catch { /* stockage indisponible */ }
}
export function takePending(storage = deviceStorage()) {
  try {
    const list = JSON.parse(storage?.getItem(PENDING_KEY) || "[]");
    storage?.removeItem(PENDING_KEY);
    return Array.isArray(list) ? list : [];
  } catch { return []; }
}
