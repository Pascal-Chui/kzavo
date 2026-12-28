// Copies JSON des schémas versionnés, pour les éditeurs et les outils externes.
// La source reste le JavaScript (schema/*.js, builder/*.js) ; ces fichiers sont générés.
//   node scripts/schemas.mjs          (écrit)
//   node scripts/schemas.mjs --check  (échoue si une copie n'est pas à jour)
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gameSchema } from "../schema/game.js";
import { componentSchema } from "../schema/component.js";
import { briefSchema } from "../builder/brief.js";
import { draftSchema } from "../builder/builder.js";
import { proposalSchema } from "../builder/proposals.js";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "schema");
const BASE = "https://pascal-chui.github.io/kzavo/factory/schema/";
const DRAFT = "https://json-schema.org/draft/2020-12/schema";

const withMeta = (name, schema, defs) => ({ $schema: DRAFT, $id: `${BASE}${name}.schema.json`, ...schema, ...(defs ? { $defs: defs } : {}) });

export function schemaFiles() {
  return {
    "kzavo-game-1": withMeta("kzavo-game-1", gameSchema),
    "kzavo-component-1": withMeta("kzavo-component-1", componentSchema),
    "kzavo-brief-1": withMeta("kzavo-brief-1", briefSchema),
    "kzavo-draft-1": withMeta("kzavo-draft-1", draftSchema, gameSchema.$defs),
    "kzavo-proposal-1": withMeta("kzavo-proposal-1", proposalSchema),
  };
}

export function staleSchemas() {
  return Object.entries(schemaFiles()).filter(([name, schema]) => {
    const path = join(dir, `${name}.schema.json`);
    return !existsSync(path) || readFileSync(path, "utf8") !== `${JSON.stringify(schema, null, 2)}\n`;
  }).map(([name]) => name);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  if (process.argv.includes("--check")) {
    const stale = staleSchemas();
    if (stale.length) { console.error(`Schémas à régénérer (npm run schemas) : ${stale.join(", ")}`); process.exitCode = 1; } else console.log("Schémas à jour.");
  } else {
    for (const [name, schema] of Object.entries(schemaFiles())) writeFileSync(join(dir, `${name}.schema.json`), `${JSON.stringify(schema, null, 2)}\n`);
    console.log(`${Object.keys(schemaFiles()).length} schémas écrits dans schema/.`);
  }
}
