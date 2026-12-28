import { test } from "node:test";
import assert from "node:assert/strict";
import { registry, play, autoplay } from "./helpers.js";
import { validateConfig, createGame, resolveConfig } from "../factory/factory.js";
import { GameRegistry } from "../factory/registry.js";
import { readGameConfig, manifest } from "../games/load-node.js";
import { readFileSync } from "node:fs";
import { chooseAction } from "../components/ai.js";

const minimal = () => ({
  format: "kzavo-game/1",
  id: "essai",
  version: 1,
  players: { min: 2, max: 2 },
  components: [
    { id: "turns", type: "turns" },
    { id: "board", type: "grid", options: { rows: 3, cols: 3 } },
    { id: "victory", type: "victory", options: { conditions: [{ kind: "line", grid: "board", length: 3 }] } },
  ],
});

test("toutes les configurations livrées sont valides", () => {
  assert.ok(registry.list().length >= 8);
  for (const { id } of registry.list()) assert.deepEqual(validateConfig(registry.get(id)), [], id);
});

test("une configuration minimale suffit pour créer un jeu", () => {
  const game = createGame(minimal(), { players: 2 });
  assert.equal(game.status, "playing");
  assert.equal(game.legalActions("p1").length, 9);
});

test("les erreurs de configuration sont listées clairement", () => {
  const cfg = minimal();
  cfg.id = "Mauvais Id";
  cfg.components.push({ id: "board", type: "grid" }, { id: "x", type: "inconnu" }, { id: "y", type: "rule.pairs" });
  cfg.components = cfg.components.filter((c) => c.type !== "victory");
  const errors = validateConfig(cfg);
  assert.ok(errors.some((e) => e.startsWith("id")));
  assert.ok(errors.some((e) => e.includes("id en double")));
  assert.ok(errors.some((e) => e.includes("type inconnu")));
  assert.ok(errors.some((e) => e.includes("rule.*")));
  assert.ok(errors.some((e) => e.includes("victory est requis")));
});

test("les options invalides d'un composant sont refusées", () => {
  const cfg = minimal();
  cfg.components[1].options = { rows: 0, cols: 3 };
  assert.throws(() => createGame(cfg, { players: 2 }), /rows doit être/);
});

test("le nombre de joueurs est contrôlé", () => {
  assert.throws(() => registry.create("morpion", { players: 3 }), /de 2 à 2 joueurs/);
  assert.throws(() => registry.create("morpion", { players: [{ id: "a" }, { id: "a" }] }), /même identifiant/);
  const game = registry.create("morpion", { players: [{ id: "alice", name: "Alice" }, "bob"] });
  assert.deepEqual(game.players, ["alice", "bob"]);
});

test("un niveau de difficulté modifie la configuration sans la recopier", () => {
  const facile = resolveConfig(readGameConfig("paires"), { difficulty: "facile", content: registry.content });
  const board = facile.modules.find((m) => m.id === "board").options;
  assert.deepEqual([board.rows, board.cols], [3, 4]);
  const expert = registry.create("paires", { players: 1, difficulty: "expert" });
  assert.equal(expert.view("p1").modules.board.data.cells.length, 36);
  assert.equal(resolveConfig(readGameConfig("alignement-4"), { difficulty: "difficile" }).ai.depth, 5);
  assert.throws(() => registry.create("paires", { players: 1, difficulty: "inexistant" }), /inconnu/);
});

test("les contenus sont injectés par référence", () => {
  const game = registry.create("quiz-eclair", { players: 1 });
  assert.equal(game.view("p1").modules.questions.data.total, 10);
  const cfg = readGameConfig("quiz-eclair");
  assert.throws(() => createGame(cfg, { players: 1 }), /Contenu introuvable/);
});

test("le registre filtre les jeux par catégorie, joueurs et mode", () => {
  const ids = (filter) => registry.list(filter).map((g) => g.id);
  assert.ok(ids({ category: "cartes" }).includes("huit-americain"));
  assert.ok(!ids({ players: 1 }).includes("morpion"));
  assert.ok(ids({ players: 1 }).includes("paires"));
  assert.ok(!ids({ mode: "solo" }).includes("capitales-equipes"));
  assert.equal(registry.list({ lang: "en" }).find((g) => g.id === "cochon").name, "Pig");
});

// Preuve d'extensibilité : un jeu entièrement nouveau (Nim), avec une règle inédite,
// ajouté sans modifier une seule ligne du moteur ni des composants existants.
test("ajouter un jeu avec une nouvelle règle ne demande aucune modification du moteur", () => {
  const nim = {
    type: "rule.nim",
    defaults: { sticks: 7, maxTake: 3 },
    setup: (ctx) => ({ sticks: ctx.options.sticks, lastTaker: null }),
    actions: {
      take: {
        validate: (ctx, { payload }) => (Number.isInteger(payload.n) && payload.n >= 1 && payload.n <= Math.min(ctx.options.maxTake, ctx.slice.sticks) ? null : "error.nim.count"),
        apply(ctx, { player, payload }) {
          ctx.slice.sticks -= payload.n;
          ctx.slice.lastTaker = player;
          if (ctx.slice.sticks === 0) ctx.end({ winners: ctx.players.filter((p) => p !== player) }); // prendre la dernière fait perdre
          ctx.endTurn();
        },
        enumerate: (ctx) => Array.from({ length: Math.min(ctx.options.maxTake, ctx.slice.sticks) }, (_, i) => ({ n: i + 1 })),
      },
    },
  };
  // Le nom du jeu est fourni dans chaque langue, comme pour les jeux livrés.
  const locales = Object.fromEntries(Object.entries(registry.locales).map(([code, cat]) => [code, { ...cat, games: { ...cat.games, nim: { name: "Nim", description: "" } } }]));
  const local = new GameRegistry({ modules: registry.modules, locales }).registerModule(nim);
  local.register({
    format: "kzavo-game/1", id: "nim", version: 1, players: { min: 2, max: 2 },
    components: [
      { id: "turns", type: "turns" },
      { id: "victory", type: "victory", options: { conditions: [{ kind: "roundLimit", rounds: 99, result: "draw" }] } },
    ],
    rules: [{ id: "nim", type: "rule.nim", options: { sticks: 7 } }],
    ai: { strategy: "minimax", depth: 8 },
  });
  const game = local.create("nim", { players: 2 });
  // Avec 7 allumettes, le coup gagnant est d'en laisser 5 (positions perdantes : 1, 5, 9…).
  assert.deepEqual(chooseAction(game, "p1").payload, { n: 2 });
  play(game, [{ type: "nim.take", player: "p1", payload: { n: 2 } }]);
  autoplay(game);
  assert.deepEqual(game.result.winners, ["p1"]);
});

test("le manifeste utilisé par le navigateur liste exactement les fichiers présents", () => {
  const file = JSON.parse(readFileSync(new URL("../games/manifest.json", import.meta.url), "utf8"));
  assert.deepEqual(file, manifest());
});
