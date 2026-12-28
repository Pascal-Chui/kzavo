// Briques « parcours » (track) et « inventaire » (inventory), et les deux jeux de démonstration
// qui les partagent : Course des comètes et Moisson d'étoiles.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createGame } from "../factory/factory.js";
import { ComponentLibrary } from "../library/registry.js";
import { chooseAction } from "../components/ai.js";
import { registry, autoplay } from "./helpers.js";
import { renderText, translatorFor } from "../renderer/text.js";

// Un dé à 6 faces truqué n'existe pas : on place les cases spéciales à la main et on lit
// le dé tiré pour savoir où le pion arrive.
const race = (track = {}, extra = []) => ({
  format: "kzavo-game/1",
  id: "test-parcours",
  version: 1,
  players: { min: 2, max: 2 },
  components: [
    { id: "turns", type: "turns" },
    { id: "dice", type: "dice", options: { count: 1, sides: 6, maxRolls: 1 } },
    { id: "bag", type: "inventory", options: { items: ["star", "gem"] } },
    { id: "track", type: "track", options: { length: 12, dice: "dice", inventory: "bag", ...track } },
    { id: "victory", type: "victory", options: { conditions: [{ kind: "trackEnd", track: "track" }, ...extra] } },
  ],
});

// Renvoie les dés tirés : en attente de choix (moveBy choose) ou déjà joués (pas du pion).
const roll = (game) => {
  const res = game.dispatch({ type: "dice.roll", player: game.current });
  assert.ok(res.ok, JSON.stringify(res.error));
  const t = game.state.c.track;
  return t.pending ? t.pending.values : [t.last.steps];
};

test("track : la somme des dés fait avancer, et le tour passe", () => {
  const game = createGame(race(), { players: 2, seed: 4 });
  const [v] = roll(game);
  assert.equal(game.state.c.track.positions.p1, v);
  assert.equal(game.current, "p2");
});

test("track : moveBy choose → le joueur choisit son dé ; dés identiques dédoublonnés ; erreurs traduisibles", () => {
  const config = race({ moveBy: "choose" });
  config.components[1].options.count = 2;
  const game = createGame(config, { players: 2, seed: 9 });
  assert.equal(game.dispatch({ type: "track.move", player: "p1", payload: { die: 0 } }).error.key, "error.track.rollFirst");
  const values = roll(game);
  const moves = game.legalActions("p1").filter((a) => a.type === "track.move");
  assert.equal(moves.length, new Set(values).size);
  assert.equal(game.dispatch({ type: "track.move", player: "p1", payload: { die: 5 } }).error.key, "error.track.badDie");
  assert.ok(game.dispatch({ type: "track.move", player: "p1", payload: { die: 1 } }).ok);
  assert.equal(game.state.c.track.positions.p1, values[1]);
});

test("track : cases boost, back, gain et lose, effets reliés à l'inventaire", () => {
  for (let seed = 1; seed < 40; seed++) {
    const cells = Object.fromEntries([1, 2, 3, 4, 5, 6].map((i) => [i, i % 2 ? { kind: "gain", item: "gem", amount: 2 } : { kind: "back", steps: 1 }]));
    const game = createGame(race({ cells }), { players: 2, seed });
    const [v] = roll(game);
    if (v % 2) {
      assert.equal(game.state.c.track.positions.p1, v);
      assert.equal(game.state.c.bag.bags.p1.gem, 2);
    } else {
      assert.equal(game.state.c.track.positions.p1, v - 1);
      assert.equal(game.state.c.bag.bags.p1.gem, 0);
    }
  }
});

test("track : arrivée et victoire ; circuit avec tours comptés", () => {
  const game = autoplay(createGame(race(), { players: 2, seed: 2 }));
  assert.equal(game.status, "ended");
  assert.equal(game.state.c.track.finished.length, 1);
  assert.deepEqual(game.result.winners, game.state.c.track.finished);
  const loop = createGame(race({ loop: true, length: 6 }, [{ kind: "itemAtLeast", inventory: "bag", item: "star", value: 99 }]), { players: 2, seed: 2 });
  for (let i = 0; i < 6; i++) roll(loop);
  assert.ok(loop.state.c.track.laps.p1 >= 1);
  assert.ok(Object.values(loop.state.c.track.positions).every((p) => p < 6));
});

test("track : options invalides refusées (longueur, mode, cases, objets inconnus)", () => {
  const library = new ComponentLibrary();
  for (const track of [{ length: 2 }, { moveBy: "teleport" }, { cells: { 50: { kind: "boost", steps: 1 } } }, { cells: { 3: { kind: "again" } } }, { specials: { boost: 20 } }]) {
    assert.throws(() => createGame(race(track), { players: 2 }), /track/, JSON.stringify(track));
  }
  // La bibliothèque refuse aussi les options hors schéma, avant toute création.
  assert.ok(library.checkConfig(race({ length: 2 })).some((p) => p.key === "schema.minimum"));
  assert.ok(library.checkConfig(race({ moveBy: "teleport" })).some((p) => p.key === "schema.enum"));
  assert.throws(() => createGame(race({ cells: { 3: { kind: "gain", item: "unicorn", amount: 1 } } }), { players: 2 }), /unicorn/);
});

test("track : même graine, même parcours (cases générées reproductibles)", () => {
  const a = createGame(race({ specials: { boost: 2, back: 2 } }), { players: 2, seed: 77 });
  const b = createGame(race({ specials: { boost: 2, back: 2 } }), { players: 2, seed: 77 });
  assert.deepEqual(a.state.c.track.cells, b.state.c.track.cells);
});

test("inventory : bornes, plafond, report dans le score, inventaire caché", () => {
  const config = {
    format: "kzavo-game/1", id: "test-inventaire", version: 1, players: { min: 2, max: 2 },
    components: [
      { id: "turns", type: "turns" },
      { id: "score", type: "score" },
      { id: "bag", type: "inventory", options: { items: ["coin"], initial: { coin: 1 }, max: 3, hidden: true, score: "score", scoreItem: "coin" } },
      { id: "dice", type: "dice", options: { maxRolls: 1 } },
      { id: "track", type: "track", options: { length: 10, inventory: "bag", cells: { 1: { kind: "lose", item: "coin", amount: 5 }, 2: { kind: "gain", item: "coin", amount: 5 }, 3: { kind: "gain", item: "coin", amount: 5 }, 4: { kind: "gain", item: "coin", amount: 5 }, 5: { kind: "gain", item: "coin", amount: 5 }, 6: { kind: "gain", item: "coin", amount: 5 } } } },
      { id: "victory", type: "victory", options: { conditions: [{ kind: "trackEnd", track: "track" }] } },
    ],
  };
  for (let seed = 1; seed <= 12; seed++) {
    const game = createGame(config, { players: 2, seed });
    const [v] = roll(game);
    const coins = game.state.c.bag.bags.p1.coin;
    assert.equal(coins, v === 1 ? 0 : v <= 6 ? 3 : 1, `dé ${v}`);
    assert.equal(game.state.c.score.scores.p1, coins - 1, "chaque variation reportée dans le score");
    // Caché : l'adversaire ne voit que des totaux.
    assert.equal(typeof game.view("p2").modules.bag.data.bags.p1, "number");
    assert.equal(typeof game.view("p1").modules.bag.data.bags.p1, "object");
  }
  assert.throws(() => createGame({ ...config, components: config.components.map((c) => (c.id === "bag" ? { ...c, options: { ...c.options, scoreItem: "gem" } } : c)) }, { players: 2 }), /scoreItem/);
});

test("jeux de démonstration : composants partagés, parties complètes, IA de chaque niveau", () => {
  const a = registry.get("course-cometes"), b = registry.get("moisson-etoiles");
  const types = (c) => new Set(c.components.map((e) => e.type));
  const shared = [...types(a)].filter((t) => types(b).has(t));
  assert.ok(shared.length >= 4, `briques partagées : ${shared}`);
  for (const t of ["track", "inventory", "dice", "turns", "victory"]) assert.ok(shared.includes(t), t);
  for (const id of ["course-cometes", "moisson-etoiles"]) {
    for (const difficulty of ["facile", "normal", "difficile"]) {
      const game = registry.create(id, { players: 2, seed: 11, difficulty });
      let n = 0;
      while (game.status === "playing" && n++ < 400) {
        const settings = difficulty === "difficile" ? { playouts: 6 } : {};
        assert.ok(game.dispatch(chooseAction(game, game.current, settings)).ok);
      }
      assert.equal(game.status, "ended", `${id} ${difficulty}`);
    }
  }
});

test("jeux de démonstration : rendu texte dans les cinq langues sans clé brute", () => {
  for (const id of ["course-cometes", "moisson-etoiles"]) {
    const game = registry.create(id, { players: 2, seed: 3 });
    roll(game);
    for (const lang of ["fr", "en", "es", "pt", "it"]) {
      const out = renderText(game, "p1", translatorFor(lang));
      assert.doesNotMatch(out, /\b(track|inventory|item|action)\.[a-zA-Z]+/, `${id} ${lang}`);
    }
  }
});
