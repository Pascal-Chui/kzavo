import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { catalogue } from "../research/catalogue.mjs";
import { components } from "../research/components.mjs";
import { sources } from "../research/sources.mjs";
import { analyse } from "../scripts/build-docs.mjs";
import { builtinModules } from "../components/index.js";

test("le catalogue contient 100 jeux uniques et complets", () => {
  assert.equal(catalogue.length, 100);
  assert.equal(new Set(catalogue.map((g) => g.id)).size, 100);
  for (const g of catalogue) {
    assert.ok(g.joueurs[0] >= 1 && g.joueurs[1] >= g.joueurs[0], g.id);
    assert.ok(g.cx >= 1 && g.cx <= 5, g.id);
    assert.ok(g.dev[0] <= g.dev[1], g.id);
    assert.match(g.modes, /^S?L?E?$/, g.id);
    assert.ok(["libre", "nom", "habillage", "contenu", "reglemente"].includes(g.pi.code), g.id);
    assert.ok(["A", "B", "C"].includes(g.pop.niveau), g.id);
    for (const c of g.comps) assert.ok(components[c], `${g.id} : ${c}`);
    for (const p of g.pop.preuves) assert.ok(sources[p.source], `${g.id} : ${p.source}`);
  }
});

test("chaque composant marqué « v1 » existe vraiment dans le code", () => {
  const types = Object.keys(builtinModules);
  for (const [code, c] of Object.entries(components)) {
    if (c.statut !== "v1") continue;
    const path = c.module.split(" ")[0];
    assert.ok(readFileSync(new URL(`../${path}`, import.meta.url), "utf8").length > 0, `${code} → ${path}`);
  }
  assert.ok(types.includes("grid") && types.includes("cards"));
});

test("les documents générés sont à jour avec le catalogue", () => {
  const json = JSON.parse(readFileSync(new URL("../research/catalogue.json", import.meta.url), "utf8"));
  assert.deepEqual(json.map((g) => g.id), catalogue.map((g) => g.id));
  const { v1Games } = analyse();
  assert.match(readFileSync(new URL("../docs/04-composants-prioritaires.md", import.meta.url), "utf8"), new RegExp(`\\*\\*${v1Games.length} jeux sur 100\\*\\*`));
});
