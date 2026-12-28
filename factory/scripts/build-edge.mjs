// Copie le code partagé de la passerelle IA vers supabase/functions/_shared/kzavo/, pour la
// Supabase Edge Function (Deno). Les fichiers sont copiés tels quels, avec la même
// arborescence que factory/ : les imports relatifs restent valides. Source unique : factory/.
//
//   node scripts/build-edge.mjs          régénère la copie
//   node scripts/build-edge.mjs --check  échoue si la copie n'est pas à jour
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, relative, resolve, posix } from "node:path";

const factory = join(dirname(fileURLToPath(import.meta.url)), "..");
const target = join(factory, "..", "supabase", "functions", "_shared", "kzavo");
const ROOTS = ["ai/core/gateway.js", "ai/core/openai-client.js", "ai/core/budget.js", "ai/core/cache.js", "ai/core/redact.js"];
const HEADER = "// Copie générée par factory/scripts/build-edge.mjs depuis factory/ : ne pas modifier ici.\n";

// Fichiers atteints par les imports relatifs depuis les racines.
export function closure(roots = ROOTS) {
  const seen = new Set();
  const visit = (rel) => {
    if (seen.has(rel)) return;
    seen.add(rel);
    const source = readFileSync(join(factory, rel), "utf8");
    for (const m of source.matchAll(/^\s*(?:import|export)\s[^"']*?from\s+["'](\.{1,2}\/[^"']+)["']/gm)) {
      const next = relative(factory, resolve(dirname(join(factory, rel)), m[1])).split("\\").join(posix.sep);
      if (next.startsWith("..")) throw new Error(`${rel} importe hors de factory/ : ${m[1]}`);
      visit(next);
    }
  };
  roots.forEach(visit);
  return [...seen].sort();
}

export function expectedFiles() {
  return Object.fromEntries(closure().map((rel) => [rel, HEADER + readFileSync(join(factory, rel), "utf8")]));
}

const listTarget = (dir = target, base = "") => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? listTarget(join(dir, d.name), `${base}${d.name}/`) : [`${base}${d.name}`])) : []);

export function checkEdge() {
  const expected = expectedFiles();
  const problems = [];
  for (const [rel, content] of Object.entries(expected)) {
    const path = join(target, rel);
    if (!existsSync(path) || readFileSync(path, "utf8") !== content) problems.push(`périmé ou absent : ${rel}`);
  }
  for (const rel of listTarget()) if (!expected[rel]) problems.push(`en trop : ${rel}`);
  return problems;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  if (process.argv.includes("--check")) {
    const problems = checkEdge();
    if (problems.length) { console.error(`${problems.join("\n")}\nLancer : npm run edge`); process.exit(1); }
    console.log("Copie Edge Function à jour.");
  } else {
    rmSync(target, { recursive: true, force: true });
    for (const [rel, content] of Object.entries(expectedFiles())) {
      mkdirSync(dirname(join(target, rel)), { recursive: true });
      writeFileSync(join(target, rel), content);
    }
    console.log(`supabase/functions/_shared/kzavo : ${closure().length} fichiers copiés.`);
  }
}
