// Chargement Node des configurations de games/ et des contenus de content/ dans un registre.
// (Dans un navigateur, faire la même chose avec fetch().)
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { GameRegistry } from "../factory/registry.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
const jsonFiles = (dir) => readdirSync(join(root, dir)).filter((f) => f.endsWith(".json")).sort();

export function loadRegistry(options = {}) {
  const registry = new GameRegistry(options);
  for (const file of jsonFiles("content")) registry.registerContent(file.replace(/\.json$/, ""), readJson(join(root, "content", file)));
  for (const file of jsonFiles("games")) registry.register(readJson(join(root, "games", file)));
  return registry;
}

export const readGameConfig = (id) => readJson(join(root, "games", `${id}.json`));
