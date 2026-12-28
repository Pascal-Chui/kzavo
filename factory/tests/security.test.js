// Sécurité des secrets et des appels payants : la clé OpenAI ne quitte jamais le serveur,
// n'est jamais versionnée ni journalisée, et rien de facturable n'est activé par défaut.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { loadServerConfig, publicSummary, parseEnvFile } from "../server/config.mjs";
import { startDevServer } from "../server/dev-server.mjs";
import { checkEdge } from "../scripts/build-edge.mjs";
import { staleSchemas } from "../scripts/schemas.mjs";

const factory = fileURLToPath(new URL("../", import.meta.url));
const repo = join(factory, "..");
const FAKE_KEY = "sk-proj-TESTONLY000000000000000000000000000000000000";
const SECRET_PATTERNS = [/sk-(?:proj-)?[A-Za-z0-9_-]{32,}/, /sb_secret_[A-Za-z0-9_-]{20,}/, /eyJhbGciOi[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if ([".git", "node_modules", ".temp", ".branches"].includes(name)) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}
const rel = (path) => relative(repo, path).split(sep).join("/");
const textFiles = () => walk(repo).filter((f) => /\.(js|mjs|cjs|ts|json|md|html|css|toml|sql|txt|example|yml|yaml)$|(^|\/)\.env/.test(rel(f)));

test("aucun secret dans les fichiers du dépôt (hors fichiers ignorés par Git)", () => {
  const ignored = new Set(execFileSync("git", ["-C", repo, "ls-files", "--others", "--ignored", "--exclude-standard"], { encoding: "utf8" }).split("\n").filter(Boolean));
  const offenders = [];
  for (const file of textFiles()) {
    if (ignored.has(rel(file)) || rel(file) === "factory/tests/security.test.js" || rel(file) === "factory/tests/ai.test.js") continue;
    const text = readFileSync(file, "utf8");
    for (const p of SECRET_PATTERNS) if (p.test(text)) offenders.push(`${rel(file)} ${p}`);
  }
  assert.deepEqual(offenders, []);
});

test("les fichiers de secrets sont exclus de Git, .env.example est versionné et vide de secret", () => {
  const check = (path) => { try { execFileSync("git", ["-C", repo, "check-ignore", "-q", path]); return true; } catch { return false; } };
  for (const path of [".env", ".env.local", ".env.production", "factory/.env", "supabase/.env", "supabase/functions/.env", "supabase/functions/ai-gateway/.env", "cle.pem", "supabase/.temp/x"]) assert.ok(check(path), `${path} devrait être ignoré`);
  assert.equal(check(".env.example"), false);
  const example = parseEnvFile(readFileSync(join(repo, ".env.example"), "utf8"));
  assert.equal(example.OPENAI_API_KEY ?? "", "");
  assert.equal(example.KZAVO_AI_MODE, "mock");
  for (const [name, value] of Object.entries(example)) if (/_(KEY|SECRET|TOKEN|PASSWORD)$/i.test(name)) assert.equal(value, "", name);
});

test("configuration serveur : la clé est lue mais jamais exposée dans le résumé ni les journaux", () => {
  const config = loadServerConfig({ env: { OPENAI_API_KEY: FAKE_KEY, KZAVO_AI_MODE: "live" }, envFile: null });
  assert.equal(config.hasKey, true);
  assert.equal(config.keySource, "environment");
  const summary = JSON.stringify(publicSummary(config));
  assert.ok(!summary.includes(FAKE_KEY));
  assert.ok(!("apiKey" in publicSummary(config)));
  assert.equal(loadServerConfig({ env: {}, envFile: null }).mode, "mock", "mode test par défaut");
  assert.equal(loadServerConfig({ env: { KZAVO_AI_MODE: "n'importe quoi" }, envFile: null }).mode, "mock");
});

test("le code du navigateur ne lit aucune variable d'environnement et n'importe pas le serveur", () => {
  const browserDirs = ["studio", "play", "playground", "renderer", "builder", "library", "schema", "components", "rules", "engine", "factory", "i18n", "locales", "ai"];
  const offenders = [];
  for (const dir of browserDirs) {
    for (const file of walk(join(factory, dir)).filter((f) => /\.(js|html)$/.test(f))) {
      const text = readFileSync(file, "utf8");
      if (/process\.env|Deno\.env|import\.meta\.env/.test(text)) offenders.push(`${rel(file)} : environnement`);
      if (/from ["'][./]*server\//.test(text) || /from ["']node:/.test(text)) offenders.push(`${rel(file)} : import serveur`);
    }
  }
  assert.deepEqual(offenders, []);
  // L'atelier ne connaît qu'une URL de passerelle : aucune clé, aucun appel direct à OpenAI.
  for (const file of walk(join(factory, "studio"))) assert.doesNotMatch(readFileSync(file, "utf8"), /api\.openai\.com|OPENAI_API_KEY/, rel(file));
});

test("production : passerelle désactivée par défaut, JWT exigé, tables fermées, plafonds en base", () => {
  const fn = readFileSync(join(repo, "supabase/functions/ai-gateway/index.ts"), "utf8");
  assert.match(fn, /env\("KZAVO_AI_GATEWAY_ENABLED", "false"\) === "true"/);
  assert.match(fn, /Deno\.env\.get/);
  assert.doesNotMatch(fn, /Access-Control-Allow-Origin["']?\s*:\s*["']\*/, "pas de CORS ouvert");
  assert.match(readFileSync(join(repo, "supabase/config.toml"), "utf8"), /\[functions\.ai-gateway\][^[]*\nverify_jwt = true/);
  const sql = readFileSync(join(repo, readdirSync(join(repo, "supabase/migrations")).map((f) => `supabase/migrations/${f}`).find((f) => f.includes("ai_gateway"))), "utf8");
  assert.match(sql, /enabled boolean not null default false/);
  for (const table of ["ai_settings", "ai_allowlist", "ai_requests"]) assert.match(sql, new RegExp(`alter table public\\.${table} enable row level security`));
  assert.match(sql, /revoke all on public\.ai_settings, public\.ai_allowlist, public\.ai_requests from anon, authenticated/);
  assert.match(sql, /disabled_reason = 'budget'/, "désactivation automatique au plafond");
  // Journal : aucune colonne pour le texte de l'utilisateur, le prompt ou la réponse.
  const requests = sql.replace(/--.*$/gm, "").match(/create table if not exists public\.ai_requests \(([\s\S]*?)\n\);/)[1];
  const columns = requests.split("\n").map((l) => l.trim().split(" ")[0]).filter(Boolean);
  assert.deepEqual(columns, ["id", "user_id", "task", "status", "estimated_cost_usd", "cost_usd", "input_tokens", "output_tokens", "created_at", "completed_at"]);
});

test("copies générées à jour : code partagé de l'Edge Function et schémas JSON", () => {
  assert.deepEqual(checkEdge(), []);
  assert.deepEqual(staleSchemas(), []);
});

test("serveur de développement : fichiers cachés jamais servis, appels IA seulement en JSON et de même origine", async () => {
  const server = startDevServer({ port: 0, config: loadServerConfig({ env: { KZAVO_AI_MODE: "mock" }, envFile: null }), log: () => {} });
  await new Promise((r) => server.once("listening", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    for (const path of ["/.env", "/.env.local", "/.env.example", "/.git/config", "/factory/../.env", "/%2eenv", "/supabase/.temp/x"]) {
      assert.ok([403, 404].includes((await fetch(base + path)).status), path);
    }
    assert.equal((await fetch(`${base}/factory/studio/`)).status, 200);
    const body = JSON.stringify({ task: "game.analyze", input: { description: "Une course sur un parcours de 20 cases avec un dé." } });
    assert.equal((await fetch(`${base}/api/ai`, { method: "POST", body, headers: { "Content-Type": "text/plain" } })).status, 403, "POST simple refusé");
    assert.equal((await fetch(`${base}/api/ai`, { method: "POST", body, headers: { "Content-Type": "application/json", Origin: "https://evil.example" } })).status, 403, "autre origine refusée");
    const ok = await fetch(`${base}/api/ai`, { method: "POST", body, headers: { "Content-Type": "application/json" } });
    assert.equal(ok.status, 200);
    assert.equal((await ok.json()).simulated, true);
    const health = await (await fetch(`${base}/api/ai`)).text();
    assert.ok(!/apiKey|sk-/.test(health));
  } finally {
    server.close();
  }
});

test("compatibilité avec le site public : l'atelier et la page de jeu pointent vers des fichiers existants", () => {
  for (const page of ["factory/studio/index.html", "factory/play/index.html"]) {
    const html = readFileSync(join(repo, page), "utf8");
    for (const [, href] of html.matchAll(/(?:href|src)="(\.[^"?#]+)/g)) {
      const target = join(repo, page, "..", href);
      assert.ok(existsSync(target), `${page} → ${href}`);
    }
  }
  assert.match(readFileSync(join(repo, "index.html"), "utf8"), /href="\.\/factory\/studio\/" data-i18n="create\.studio"/);
});
