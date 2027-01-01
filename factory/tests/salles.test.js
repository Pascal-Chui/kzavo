// Salles : l'hôte qui joue, les invités avec ou sans compte, le refus d'un même compte.
import { test } from "node:test";
import assert from "node:assert/strict";
import { registry } from "./helpers.js";
import { createHost, createClient, memoryNetwork, accountTag, isRoomCode, supabaseTransport } from "../net/room.js";
import { webcrypto } from "node:crypto";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const create = (setup) => registry.create(setup.game, { players: setup.players, seed: setup.seed, now: setup.now, lang: setup.lang, difficulty: setup.difficulty ?? undefined, overrides: setup.overrides });
const restore = (setup, entries) => { const g = create(setup); entries.forEach((e) => g.dispatch(e)); return g; };
const flush = () => new Promise((r) => setTimeout(r, 300));

test("salle à deux : l'hôte joue p1, l'invité p2, chacun ne joue que son tour, même partie partout", async () => {
  const net = memoryNetwork();
  const host = createHost({ transport: net.connect(), code: "MORPI", game: "morpion", createGame: create, host: { id: "host-1", name: "Pascal", account: "aaa", plays: true } });
  const guest = createClient({ transport: net.connect(), code: "MORPI", profile: { id: "g1", name: "Ana" }, restore });
  assert.deepEqual(host.players().map((p) => [p.name, p.host, p.member]), [["Pascal", true, true], ["Ana", false, false]]);
  assert.equal(guest.lobby.players[0].host, true, "l'invité voit qui est l'hôte");
  assert.ok(!JSON.stringify(guest.lobby).includes("aaa"), "l'empreinte du compte n'est pas diffusée");
  host.start({ seed: 3, lang: "fr" });
  assert.equal(host.seat, "p1");
  assert.equal(guest.seat, "p2");
  const first = host.game.current;
  assert.equal(first, "p1");
  // L'invité ne peut pas jouer à la place de l'hôte ; l'hôte joue son coup.
  assert.equal(host.act({ type: "grid.place", player: "p2", payload: { index: 0 } }).ok, false);
  const legal = host.game.legalActions("p1")[0];
  assert.equal(host.act(legal).ok, true);
  await flush();
  assert.equal(guest.game.hash(), host.game.hash());
  guest.act(guest.game.legalActions("p2")[0]);
  await flush();
  assert.equal(host.game.log.length, 2);
  assert.equal(guest.game.hash(), host.game.hash());
  // Un message forgé au nom de l'hôte est ignoré.
  net.connect().send({ t: "hello", id: "host-1", name: "Faux" });
  assert.equal(host.players()[0].name, "Pascal");
  host.close();
});

test("salle : un même compte que l'hôte est refusé, puis entre sans compte", async () => {
  const net = memoryNetwork();
  const host = createHost({ transport: net.connect(), code: "SAMEA", game: "dames", createGame: create, host: { id: "host-2", name: "Pascal", account: "acc-1", plays: true } });
  const same = createClient({ transport: net.connect(), code: "SAMEA", profile: { id: "g7", name: "Pascal tel", account: "acc-1" }, restore });
  assert.equal(same.refused, "same-account");
  assert.equal(host.players().length, 1, "le téléphone refusé n'entre pas");
  same.leave();
  const guest = createClient({ transport: net.connect(), code: "SAMEA", profile: { id: "g7", name: "Pascal tel" }, restore });
  assert.equal(guest.refused, null);
  assert.equal(host.players().length, 2);
  // Deux téléphones invités avec le même compte : le second est refusé aussi.
  const other = createClient({ transport: net.connect(), code: "SAMEA", profile: { id: "g8", name: "Bo", account: "acc-2" }, restore });
  const twin = createClient({ transport: net.connect(), code: "SAMEA", profile: { id: "g9", name: "Bo bis", account: "acc-2" }, restore });
  assert.equal(other.refused, null);
  assert.equal(twin.refused, "same-account");
  host.close();
});

test("salle : grand quiz, l'écran de l'hôte présente sans jouer", () => {
  const net = memoryNetwork();
  const host = createHost({ transport: net.connect(), code: "QUIZZ", game: "quiz-direct", createGame: create, host: { id: "host-3", name: "Écran", plays: false } });
  createClient({ transport: net.connect(), code: "QUIZZ", profile: { id: "g1", name: "Ana" }, restore });
  assert.deepEqual(host.players().map((p) => p.name), ["Ana"]);
  host.start({ seed: 1, lang: "fr" });
  assert.equal(host.seat, null);
  host.close();
});

test("salle : empreinte de compte stable, courte, différente selon le compte, nulle sans compte", async () => {
  const a = await accountTag("user-1", webcrypto.subtle);
  assert.match(a, /^[0-9a-f]{24}$/);
  assert.equal(await accountTag("user-1", webcrypto.subtle), a);
  assert.notEqual(await accountTag("user-2", webcrypto.subtle), a);
  assert.equal(await accountTag(null, webcrypto.subtle), null);
  assert.ok(!a.includes("user"));
});

// Chaque jeu jouable en salle (hors grands quiz) va jusqu'au bout entre l'hôte et un invité,
// avec la même partie sur les deux appareils.
test("salle : chaque jeu en ligne se joue jusqu'au bout, hôte et invité, même état à la fin", async () => {
  const { chooseAction } = await import("../components/ai.js");
  const games = registry.list().filter((g) => g.modes.includes("online") && g.players.max <= 10);
  assert.ok(games.length >= 25, `jeux en salle : ${games.length}`);
  for (const info of games) {
    const net = memoryNetwork();
    let clock = 1000;
    const now = () => clock;
    const host = createHost({ transport: net.connect(), code: "TESTS", game: info.id, createGame: create, now, host: { id: "host", name: "Hôte", plays: true } });
    const others = Math.max(1, info.players.min - 1);
    const clients = Array.from({ length: others }, (_, i) => createClient({ transport: net.connect(), code: "TESTS", profile: { id: `g${i}`, name: `J${i}` }, restore, now }));
    host.start({ seed: 11, lang: "fr" });
    const game = host.game;
    const bySeat = Object.fromEntries(clients.map((c) => [c.seat, c]));
    for (let step = 0; step < 4000 && game.status === "playing"; step++) {
      clock += 700;
      host.tick();
      const actors = game.current ? [game.current] : game.players;
      for (const p of actors) {
        if (game.status !== "playing") break;
        const action = chooseAction(game, p, { seed: step + 1 });
        if (!action) continue;
        if (p === host.seat) host.act(action); else bySeat[p].act(action);
      }
    }
    assert.equal(game.status, "ended", `${info.id} : la partie se termine`);
    await flush();
    for (const c of clients) assert.equal(c.game.hash(), game.hash(), `${info.id} : même état chez l'invité`);
    host.close();
  }
});

test("salle : revanche quand tous les joueurs demandent à rejouer", async () => {
  const net = memoryNetwork();
  const host = createHost({ transport: net.connect(), code: "REVAN", game: "nim", createGame: create, host: { id: "h", name: "Hôte", plays: true } });
  const guest = createClient({ transport: net.connect(), code: "REVAN", profile: { id: "g", name: "Invitée" }, restore });
  host.start({ seed: 7, lang: "fr" });
  await flush();
  const first = host.game;
  // Partie jouée jusqu'au bout.
  for (let i = 0; i < 200 && first.status === "playing"; i++) {
    const seat = first.current;
    const [action] = first.legalActions(seat);
    if (seat === host.seat) host.act(action); else guest.act(action);
    await flush();
  }
  assert.equal(first.status, "ended");
  guest.again();
  await flush();
  assert.deepEqual(host.votes, ["g"]);
  assert.deepEqual(guest.votes, ["g"]);
  assert.equal(host.game, first, "une seule demande ne relance pas");
  host.again();
  await flush();
  assert.notEqual(host.game, first);
  assert.equal(host.game.status, "playing");
  assert.equal(guest.game.status, "playing");
  assert.deepEqual(guest.votes, []);
  assert.equal(guest.game.hash(), host.game.hash());
  host.close();
});

test("salle : un joueur qui part est annoncé, l'hôte qui ferme prévient les joueurs", async () => {
  const net = memoryNetwork();
  const host = createHost({ transport: net.connect(), code: "PARTI", game: "atteindre-cible", createGame: create, host: { id: "h", name: "Hôte", plays: true } });
  const early = createClient({ transport: net.connect(), code: "PARTI", profile: { id: "e", name: "Tôt" }, restore });
  assert.equal(host.players().length, 2);
  early.leave();
  assert.equal(host.players().length, 1, "avant la partie, la place est libérée");
  const guest = createClient({ transport: net.connect(), code: "PARTI", profile: { id: "g", name: "Ana" }, restore });
  const other = createClient({ transport: net.connect(), code: "PARTI", profile: { id: "o", name: "Bo" }, restore });
  host.start({ seed: 5, lang: "fr" });
  await flush();
  guest.leave();
  const ana = host.players().find((p) => p.id === "g");
  assert.equal(ana.gone, true, "pendant la partie, le joueur est marqué parti");
  assert.equal(other.lobby.players.find((p) => p.id === "g").gone, true, "les autres joueurs le voient");
  assert.equal(other.ended, false);
  host.close();
  assert.equal(other.ended, true, "l'hôte a fermé la salle");
});

test("salle pleine : le joueur de trop est refusé avec la raison « full », pas laissé à attendre", () => {
  const net = memoryNetwork();
  const host = createHost({ transport: net.connect(), code: "PLEIN", game: "morpion", createGame: create, max: 2, host: { id: "host-9", name: "Ana", plays: true } });
  const first = createClient({ transport: net.connect(), code: "PLEIN", profile: { id: "g1", name: "Bo" }, restore });
  const extra = createClient({ transport: net.connect(), code: "PLEIN", profile: { id: "g2", name: "Cy" }, restore });
  assert.equal(first.refused, null);
  assert.equal(extra.refused, "full");
  host.close();
});

test("page de jeu : un invité sans réponse de l'hôte est prévenu, une salle pleine le dit", () => {
  const play = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "play", "play.js"), "utf8");
  assert.match(play, /report\("room\.noHost"/);
  assert.match(play, /api\.refused === "full"/);
  assert.match(play, /if \(!online\) throw new Error/, "salles en ligne attendues : pas de repli silencieux sur le transport local");
});

// Réseau qui perd certains messages (filtre sur le message envoyé).
function lossy(net, drop) {
  const t = net.connect();
  return { ...t, send: (msg) => { if (!drop(msg)) t.send(msg); } };
}

test("salle : un invité qui a manqué le lancement se remet à jour (lobby « started » ou coup reçu)", async () => {
  const net = memoryNetwork();
  let dropped = 0;
  const host = createHost({ transport: lossy(net, (m) => m.t === "start" && ++dropped), code: "PERTE", game: "morpion", createGame: create, max: 2, host: { id: "host-1", name: "Ana", plays: true } });
  const guest = createClient({ transport: net.connect(), code: "PERTE", profile: { id: "g1", name: "Bo" }, restore });
  host.start({ seed: 1, lang: "fr" });
  assert.equal(dropped, 1, "le lancement est perdu");
  assert.ok(guest.game, "le lobby « started » a déclenché une demande d'état complet");
  assert.equal(guest.seat, "p2");
  host.close();
});

test("salle : une demande d'état perdue est refaite après quelques secondes", () => {
  const net = memoryNetwork();
  let t = 0, lose = true;
  const host = createHost({ transport: net.connect(), code: "SYNCX", game: "morpion", createGame: create, max: 2, host: { id: "host-1", name: "Ana", plays: true } });
  const asks = [];
  const guestT = net.connect();
  const guest = createClient({ transport: { ...guestT, send: (m) => { if (m.t === "sync?") { asks.push(t); if (lose) return; } guestT.send(m); } }, code: "SYNCX", profile: { id: "g1", name: "Bo" }, restore, now: () => t });
  host.start({ seed: 1, lang: "fr" });
  assert.ok(guest.game);
  // Trou dans la suite des coups : demande perdue, puis redemandée passé 3 s.
  guestT.onMessage(() => {});
  const apply = (from) => net.connect().send({ t: "batch", from, entries: [] });
  apply(5);
  apply(6);
  assert.equal(asks.length, 1, "pas de nouvelle demande tout de suite");
  t = 3500; lose = false;
  apply(7);
  assert.equal(asks.length, 2, "redemandée après 3 s");
  host.close();
});

test("salle : code de salle vérifié (5 caractères lisibles), un seul client Supabase par page", () => {
  assert.ok(isRoomCode("AB2CD"));
  for (const bad of ["AB", "ab2cd", "AB0CD", "ABCDEF", "", null]) assert.ok(!isRoomCode(bad), String(bad));
  let created = 0;
  const channel = { on() { return channel; }, subscribe() {}, send() {} };
  const sdk = { createClient: () => { created++; return { channel: () => channel, removeChannel() {} }; } };
  const config = { realtimeRooms: true, supabaseUrl: "https://x.supabase.co", publishableKey: "k" };
  supabaseTransport("AAAAA", { sdk, config });
  supabaseTransport("BBBBB", { sdk, config });
  assert.equal(created, 1);
});

test("page de jeu : onglet fermé = salle quittée, hôte silencieux signalé, signe de vie de l'hôte", () => {
  const play = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "play", "play.js"), "utf8");
  assert.match(play, /addEventListener\("pagehide"/);
  assert.match(play, /report\("room\.hostLost"/);
  assert.match(play, /if \(!isRoomCode\(code\)\)/);
});

test("salle : un coup perdu est rattrapé par l'annonce de l'hôte (partie au tour par tour jamais figée)", async () => {
  const net = memoryNetwork();
  let drop = 0;
  const host = createHost({ transport: lossy(net, (m) => m.t === "batch" && drop++ === 0), code: "COUPS", game: "morpion", createGame: create, max: 2, host: { id: "host-1", name: "Ana", plays: true } });
  const guest = createClient({ transport: net.connect(), code: "COUPS", profile: { id: "g1", name: "Bo" }, restore });
  host.start({ seed: 2, lang: "fr" });
  host.act(host.game.legalActions("p1")[0]);
  await flush();
  assert.equal(guest.game.log.length, 0, "le coup de l'hôte est perdu");
  host.announce(); // signe de vie : 1 coup envoyé
  assert.equal(guest.game.hash(), host.game.hash(), "l'invité s'est remis à jour");
  assert.equal(guest.game.current, "p2", "c'est bien à lui de jouer");
  host.close();
});

test("salle : un invité qui a manqué la revanche quitte l'ancienne partie", async () => {
  const net = memoryNetwork();
  let lose = false;
  const host = createHost({ transport: lossy(net, (m) => lose && m.t === "start"), code: "REVAN", game: "morpion", createGame: create, max: 2, host: { id: "host-1", name: "Ana", plays: true } });
  const guest = createClient({ transport: net.connect(), code: "REVAN", profile: { id: "g1", name: "Bo" }, restore });
  host.start({ seed: 5, lang: "fr" });
  while (host.game.status === "playing") {
    const p = host.game.current;
    if (p === "p1") host.act(host.game.legalActions("p1")[0]); else { guest.act(guest.game.legalActions("p2")[0]); }
    await flush();
  }
  lose = true;
  guest.again();
  host.again();
  assert.equal(host.game.status, "playing", "revanche lancée");
  host.act(host.game.legalActions("p1")[0]);
  await flush();
  assert.equal(guest.game.status, "playing", "l'invité a rejoint la nouvelle partie");
  assert.equal(guest.game.hash(), host.game.hash());
  host.close();
});

test("salle : un joueur muet est marqué parti, puis reprend sa place s'il se manifeste", () => {
  const net = memoryNetwork();
  let t = 0;
  const host = createHost({ transport: net.connect(), code: "MUETS", game: "morpion", createGame: create, max: 2, host: { id: "host-1", name: "Ana", plays: true }, now: () => t });
  const guest = createClient({ transport: net.connect(), code: "MUETS", profile: { id: "g1", name: "Bo" }, restore, now: () => t });
  host.start({ seed: 1, lang: "fr" });
  t = 10000; guest.ping(); host.sweep();
  assert.equal(host.players().find((p) => p.id === "g1").gone, false);
  t = 45000; host.sweep();
  assert.equal(host.players().find((p) => p.id === "g1").gone, true, "30 s sans nouvelles");
  guest.ping();
  assert.equal(host.players().find((p) => p.id === "g1").gone, false, "de retour");
  host.close();
});

test("page de jeu : hôte silencieux jamais déclaré parti page cachée, et la partie reprend s'il revient", () => {
  const play = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "play", "play.js"), "utf8");
  assert.match(play, /!document\.hidden && Date\.now\(\) - visibleSince > HOST_LOST_MS/);
  assert.match(play, /else if \(room\.lost && !silent\) \{\s*room\.lost = false;/);
  assert.match(play, /if \(api\.ended\) clearInterval\(clock\);/, "on continue d'écouter un hôte silencieux");
  assert.match(play, /Date\.now\(\) - announced >= \(api\.started \? 3000 : 2000\)/, "annonce à l'heure, pas au nombre de tops");
});
