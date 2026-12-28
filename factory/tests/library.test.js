// Registre central des briques : manifestes complets, cohérents avec le code, et contrôle
// profond des configurations de jeux.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { ComponentLibrary, satisfies, LibraryError } from "../library/registry.js";
import { manifests } from "../library/catalog.js";
import { builtinModules } from "../components/index.js";
import { validate } from "../schema/validate.js";
import { componentSchema } from "../schema/component.js";
import { isFeature } from "../builder/features.js";
import { drift, buildCatalog, loadManifests, skeleton } from "../scripts/library.mjs";
import { registry } from "./helpers.js";

const root = new URL("../", import.meta.url);
const library = new ComponentLibrary();
const REQUIRED = ["id", "version", "inputs", "outputs", "params", "docs", "dependencies", "tests", "compatibility", "license"];

test("chaque brique a un manifeste complet et valide (id, version, entrées/sorties, paramètres, docs, dépendances, tests, compatibilité, licence)", () => {
  assert.ok(manifests.length >= 30);
  for (const m of manifests) {
    assert.deepEqual(validate(componentSchema, m), [], m.type);
    for (const key of REQUIRED) assert.ok(key in m, `${m.type} : ${key}`);
    assert.match(m.id, /^kzavo\./);
    assert.ok(m.tests.length, `${m.type} : au moins un fichier de tests`);
    for (const file of m.tests) assert.ok(existsSync(new URL(file, root)), `${m.type} : ${file}`);
    for (const doc of [m.docs].flat()) assert.ok(existsSync(new URL(doc.split("#")[0], root)), `${m.type} : ${doc}`);
    for (const f of m.features) assert.ok(isFeature(f), `${m.type} : fonctionnalité inconnue ${f}`);
    assert.ok(m.license.spdx && m.license.origin, m.type);
  }
  assert.equal(new Set(manifests.map((m) => m.id)).size, manifests.length, "identifiants uniques");
});

test("chaque module du moteur est couvert par un manifeste, et chaque manifeste concorde avec le code", () => {
  for (const type of Object.keys(builtinModules)) assert.ok(library.get(type), `pas de manifeste pour ${type}`);
  assert.deepEqual(manifests.flatMap(drift), []);
  assert.deepEqual(library.verify(), []);
});

test("le catalogue généré est à jour avec library/components/*.json", () => {
  assert.equal(readFileSync(new URL("library/catalog.js", root), "utf8"), buildCatalog());
  assert.equal(loadManifests().length, readdirSync(new URL("library/components/", root)).filter((f) => f.endsWith(".json")).length);
});

test("les briques demandées par la mission existent (plateaux, cartes, dés, pions, inventaires, joueurs, tours, chronos, scores, victoire, questions, IA, difficulté, sauvegarde, événements)", () => {
  for (const feature of ["board.grid", "board.track", "cards.deck", "dice", "inventory", "players", "turns", "timer", "score", "win.score", "questions.bank", "ai.opponent", "difficulty", "save", "events"]) {
    assert.ok(library.providers(feature).length, feature);
  }
});

test("versions et dépendances : plages semver ^x.y.z", () => {
  assert.equal(satisfies("1.2.3", "^1.0.0"), true);
  assert.equal(satisfies("2.0.0", "^1.0.0"), false);
  assert.equal(satisfies("0.3.1", "^0.3.0"), true);
  assert.equal(satisfies("0.4.0", "^0.3.0"), false);
  assert.equal(satisfies("1.1.0", "^1.2.0"), false);
  assert.equal(satisfies("0.0.4", "^0.0.3"), false);
  for (const m of manifests) for (const d of m.dependencies) assert.ok(satisfies(library.get(d.type).version, d.range), `${m.type} → ${d.type}`);
});

test("le registre refuse les manifestes invalides, en double ou sans implémentation", () => {
  const base = structuredClone(library.get("dice"));
  assert.throws(() => new ComponentLibrary([...manifests, base]), LibraryError);
  assert.throws(() => new ComponentLibrary([{ ...base, version: "1" }]), LibraryError);
  assert.throws(() => new ComponentLibrary([{ ...base, type: "fantome", id: "kzavo.fantome" }]), LibraryError);
  assert.throws(() => new ComponentLibrary([{ ...base, compatibility: { ...base.compatibility, engine: "kzavo-engine/9" } }]), LibraryError);
  const capability = new ComponentLibrary([...manifests]);
  assert.ok(capability.list({ kind: "capability" }).length >= 6);
});

test("tous les jeux existants passent le contrôle profond de la bibliothèque", () => {
  for (const { id } of registry.list()) assert.deepEqual(library.checkConfig(registry.get(id)), [], id);
});

test("configurations invalides : type inconnu, option hors schéma, lien cassé, dépendance absente", () => {
  const good = structuredClone(registry.get("course-cometes"));
  const keys = (config) => library.checkConfig(config).map((p) => p.key);
  const withTrack = (options) => ({ ...good, components: good.components.map((c) => (c.type === "track" ? { ...c, options: { ...c.options, ...options } } : c)) });
  assert.ok(keys({ ...good, components: [...good.components, { id: "x", type: "teleporteur" }] }).includes("check.unknownType"));
  assert.ok(keys(withTrack({ length: 1000 })).includes("schema.maximum"));
  assert.ok(keys(withTrack({ dice: "stars" })).includes("check.badLink"));
  assert.ok(keys(withTrack({ unknownOption: 1 })).some((k) => k.startsWith("schema.")));
  assert.ok(keys({ ...good, components: good.components.filter((c) => c.type !== "turns") }).includes("check.missingDependency"));
});

test("squelette d'une nouvelle brique : manifeste valide à compléter", () => {
  const s = skeleton("track");
  assert.deepEqual(validate(componentSchema, s), []);
});
