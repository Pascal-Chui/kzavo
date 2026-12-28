// Serveur de développement local : sert le site (comme GitHub Pages) et expose la passerelle
// IA sur /api/ai, avec la clé OpenAI lue côté serveur uniquement.
//
//   npm run dev                      → http://127.0.0.1:8787/ (mode mock par défaut)
//   KZAVO_AI_MODE=live npm run dev   → vraies requêtes OpenAI (payant, plafonds de .env.local)
//
// Écoute seulement sur 127.0.0.1 : la passerelle n'est pas joignable depuis le réseau.
// Journal sans données sensibles (ai/core/redact.js).
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, normalize, extname, sep, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadServerConfig, publicSummary, createServerClient, repoRoot } from "./config.mjs";
import { handleAIRequest } from "../ai/core/gateway.js";

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".ico": "image/x-icon" };
const MAX_BODY = 16 * 1024;
const BLOCKED = /(^|[\\/])\.(env|git)|[\\/]supabase[\\/]\.temp/i;

export function startDevServer({ port = Number(process.env.PORT) || 8787, host = "127.0.0.1", config = loadServerConfig(), log = (e) => console.log(JSON.stringify(e)) } = {}) {
  const client = createServerClient(config, { logger: log });
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, `http://${host}`);
    const send = (status, body, type = "application/json; charset=utf-8") => {
      res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
      res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body));
    };
    if (url.pathname === "/api/ai") {
      // Même origine uniquement : pas d'en-tête CORS, donc aucun autre site ne peut l'appeler.
      if (req.method === "GET") return send(200, { enabled: config.mode !== "off", mode: config.mode, budget: client.stats() });
      if (req.method !== "POST") return send(405, { ok: false });
      // Une page d'un autre site peut envoyer un POST « simple » (text/plain) sans demander
      // la permission au navigateur : la réponse lui serait cachée, mais l'appel payant aurait
      // lieu. On exige donc du JSON (ce qui impose une vérification CORS préalable, jamais
      // accordée ici) et, si le navigateur l'indique, la même origine.
      const origin = req.headers.origin;
      if (!/^application\/json\b/i.test(req.headers["content-type"] ?? "") || (origin && origin !== `http://${req.headers.host}`)) return send(403, { ok: false, error: { code: "forbidden", key: "ai.unauthorized" } });
      let size = 0;
      const chunks = [];
      for await (const chunk of req) { size += chunk.length; if (size > MAX_BODY) return send(413, { ok: false, error: { code: "invalid_input", key: "ai.invalid" } }); chunks.push(chunk); }
      let body = null;
      try { body = JSON.parse(Buffer.concat(chunks).toString("utf8")); } catch { /* corps illisible */ }
      const result = await handleAIRequest(body, { enabled: config.mode !== "off", user: { id: "local", allowed: true }, client, logger: log, pricing: config.pricing });
      return send(result.status, result.body);
    }
    // Fichiers statiques du dépôt, sans sortir de la racine ni servir de fichier caché.
    const path = normalize(join(repoRoot, decodeURIComponent(url.pathname)));
    if (!path.startsWith(repoRoot + sep) && path !== repoRoot) return send(403, "", "text/plain");
    if (BLOCKED.test(path.slice(repoRoot.length))) return send(404, "", "text/plain");
    try {
      const file = (await stat(path)).isDirectory() ? join(path, "index.html") : path;
      return send(200, await readFile(file), TYPES[extname(file)] ?? "application/octet-stream");
    } catch {
      return send(404, "", "text/plain");
    }
  });
  server.listen(port, host, () => log({ event: "dev.start", url: `http://${host}:${port}/`, ...publicSummary(config) }));
  return server;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) startDevServer();
