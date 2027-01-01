// Test de fumée dans un vrai navigateur (factory/docs/21-chaine-qualite.md) :
//   npm run smoke                 (depuis factory/ ; ordinateur 1440 px puis téléphone 390 px)
//   npm run smoke -- --game=gemmes --width=390
//
// Sert le dépôt sur 127.0.0.1 (petit serveur statique, sans la passerelle IA ni .env.local), ouvre
// chaque jeu du catalogue dans Chrome ou Edge sans interface, par le protocole DevTools, et échoue si
// une page lève une exception, écrit une erreur dans la console, inscrit une erreur dans le journal
// KZAVO_ERRORS, ne dessine pas son plateau ou défile en largeur. Aucun réseau extérieur, aucune
// dépendance : Node 22 (WebSocket intégré) et un navigateur déjà installé.
// Navigateur : variable CHROME, sinon les emplacements habituels de Chrome, Chromium et Edge.
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const repo = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split("=")[1];
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".ico": "image/x-icon", ".woff2": "font/woff2" };
const BLOCKED = /(^|[\\/])\.(env|git)|[\\/]supabase[\\/]/i;
const SETTLE_MS = 1800;
// Navigateur qui bloque les données du site : lire localStorage lève une erreur. Le journal ne
// pouvant plus rien garder, les erreurs signalées par les pages sont relevées au passage.
const BLOCKED_STORAGE = `Object.defineProperty(window, "localStorage", { get() { throw new DOMException("bloqué", "SecurityError"); } });
let journal;
Object.defineProperty(window, "KZAVO_ERRORS", { configurable: true, get: () => journal, set(value) {
  const report = value.report;
  window.KZAVO_PROBE_ERRORS = [];
  value.report = (code, detail) => { const entry = report(code, detail); window.KZAVO_PROBE_ERRORS.push(entry); return entry; };
  journal = value;
} });`;

function findBrowser() {
  const list = [
    process.env.CHROME,
    "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  ];
  return list.find((p) => p && existsSync(p)) ?? null;
}

// Serveur statique minimal : seulement les fichiers du dépôt, jamais .env, .git ni supabase/.
function serve() {
  const server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const file = normalize(join(repo, path.endsWith("/") ? `${path}index.html` : path));
    if (!file.startsWith(repo + sep) || BLOCKED.test(file)) { res.writeHead(404); res.end(); return; }
    try {
      const body = await readFile(file);
      res.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream", "Cache-Control": "no-store" });
      res.end(body);
    } catch { res.writeHead(404); res.end(); }
  });
  return new Promise((done) => server.listen(0, "127.0.0.1", () => done(server)));
}

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

// Le démarrage de Chrome est parfois lent sur les machines de GitHub : trois essais.
async function openBrowser(path, tries = 3) {
  for (let i = 1; ; i++) {
    try { return await launchBrowser(path); } catch (error) {
      if (i >= tries) throw error;
      console.error(`… ${error.message} (essai ${i} sur ${tries}), nouvel essai`);
    }
  }
}
async function launchBrowser(path) {
  const profile = mkdtempSync(join(tmpdir(), "kzavo-smoke-"));
  const proc = spawn(path, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--disable-gpu", "--no-sandbox", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  // Le navigateur écrit l'adresse DevTools sur sa sortie d'erreur.
  const wsUrl = await new Promise((done, fail) => {
    let text = "";
    const timer = setTimeout(() => { proc.kill(); fail(new Error("le navigateur n'a pas démarré")); }, 45000);
    proc.stderr.on("data", (chunk) => {
      text += chunk;
      const m = text.match(/DevTools listening on (ws:\/\/\S+)/);
      if (m) { clearTimeout(timer); done(m[1]); }
    });
    proc.on("exit", () => fail(new Error("le navigateur s'est arrêté")));
  });
  const port = new URL(wsUrl).port;
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
  await new Promise((done) => ws.addEventListener("open", done, { once: true }));
  let id = 0;
  const pending = new Map();
  const events = [];
  ws.addEventListener("message", (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) {
      const { done, fail } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) fail(new Error(msg.error.message)); else done(msg.result);
    } else if (msg.method === "Runtime.exceptionThrown") {
      const d = msg.params.exceptionDetails;
      events.push(`exception : ${d.exception?.description?.split("\n")[0] ?? d.text}`);
    } else if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
      events.push(`console : ${msg.params.args.map((a) => a.value ?? a.description).join(" ").slice(0, 200)}`);
    } else if (msg.method === "Log.entryAdded" && msg.params.entry.level === "error" && !/favicon/.test(msg.params.entry.url ?? "") && !/beforeunload/.test(msg.params.entry.text) && !/\/api\/ai$/.test(msg.params.entry.url ?? "")) {
      // (« /api/ai » : l'atelier cherche la passerelle IA locale, absente d'un hébergement statique.)
      // (« beforeunload » : la page précédente, partie en cours, demandait confirmation avant de partir.)
      events.push(`navigateur : ${msg.params.entry.text} ${msg.params.entry.url ?? ""}`.trim());
    }
  });
  const send = (method, params = {}) => new Promise((done, fail) => { const n = ++id; pending.set(n, { done, fail }); ws.send(JSON.stringify({ id: n, method, params })); });
  await send("Runtime.enable"); await send("Page.enable"); await send("Log.enable");
  const evaluate = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true })).result.value;
  return {
    events, send, evaluate,
    close() { try { ws.close(); } catch {} proc.kill(); setTimeout(() => { try { rmSync(profile, { recursive: true, force: true }); } catch {} }, 500); },
  };
}

// Jeux à ouvrir : ceux du catalogue (site/games.json). Un jeu « en construction » montre son
// message au lieu du plateau : seule l'absence d'erreur compte pour lui.
const catalog = JSON.parse(readFileSync(join(repo, "factory", "site", "games.json"), "utf8")).games;
const only = arg("game");
const games = catalog.filter((g) => !only || g.game === only);
const widths = arg("width") ? [Number(arg("width"))] : [1440, 390];

const PROBE = `JSON.stringify({
  errors: (globalThis.KZAVO_PROBE_ERRORS ?? globalThis.KZAVO_ERRORS?.list?.() ?? []).map((e) => e.code + (e.detail ? " " + String(e.detail).slice(0, 120) : "")),
  building: !document.getElementById("load-error")?.hidden,
  board: Boolean(document.querySelector(".kz-board *")),
  shown: document.getElementById("load-error")?.hidden === false ? document.getElementById("load-error").innerText : "",
  text: document.body.innerText.trim().length,
  scrollX: document.documentElement.scrollWidth > innerWidth + 1,
})`;

const browserPath = findBrowser();
if (!browserPath) {
  console.error("✗ Aucun navigateur Chrome, Chromium ou Edge trouvé. Installe-en un ou indique son chemin dans la variable CHROME.");
  process.exit(1);
}
const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await openBrowser(browserPath);
const failures = [];
const started = Date.now();
try {
  for (const width of widths) {
    await browser.send("Emulation.setDeviceMetricsOverride", { width, height: width < 600 ? 844 : 900, deviceScaleFactor: 1, mobile: width < 600 });
    for (const { game, ready } of games) {
      browser.events.length = 0;
      await browser.send("Page.navigate", { url: `${base}/factory/play/?game=${encodeURIComponent(game)}&lang=fr` });
      await wait(SETTLE_MS);
      const probe = JSON.parse(await browser.evaluate(PROBE));
      const problems = [...browser.events, ...probe.errors.map((e) => `journal : ${e}`)];
      if (probe.building && ready) problems.push("message de chargement ou d'erreur affiché à la place du jeu");
      if (!probe.building && !probe.board) problems.push("plateau absent");
      if (probe.scrollX) problems.push("défilement horizontal");
      if (problems.length) failures.push({ game, width, problems });
      await browser.evaluate("try { globalThis.KZAVO_ERRORS?.clear?.(); localStorage.clear(); } catch {} true");
    }
  }
  // Adresses piégées et navigateur qui bloque le stockage : la page ne doit jamais planter (une
  // erreur prévue, comme « jeu inconnu », est permise ; une exception ou js.* ne l'est pas).
  if (!only) {
    await browser.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    // Attendu : le plateau (« board »), ou le message d'erreur avec ce code ; au moins, une page non vide.
    const tricky = [
      ["factory/play/?game=morpion&lang=constructor", "board"], ["factory/play/?game=morpion&lang=__proto__", "board"], ["factory/play/?game=__proto__", "play.unknown"],
      ["factory/play/?game=inconnu", "play.unknown"], ["factory/play/?game=quiz-perso#quiz=zAAAA", "quiz.missing"], ["factory/quiz/?lang=constructor"], ["factory/studio/?lang=toString"],
    ];
    const run = async (path, label, expect) => {
      browser.events.length = 0;
      await browser.send("Page.navigate", { url: `${base}/${path}` });
      await wait(SETTLE_MS);
      const probe = JSON.parse(await browser.evaluate(PROBE));
      const problems = [...browser.events, ...probe.errors.filter((e) => e.startsWith("js.")).map((e) => `journal : ${e}`)];
      if (probe.text < 40) problems.push("page vide");
      if (expect === "board" && !probe.board) problems.push("plateau absent");
      if (expect && expect !== "board" && !probe.shown.includes(expect)) problems.push(`message « ${expect} » absent (affiché : « ${probe.shown.slice(0, 80)} »)`);
      if (problems.length) failures.push({ game: `${label} ${path}`, width: 1440, problems });
    };
    for (const [path, expect] of tricky) await run(path, "adresse", expect);
    // Une partie jouée jusqu'au bout : la fin est enregistrée (progression et journal des événements).
    {
      browser.events.length = 0;
      await browser.send("Page.navigate", { url: `${base}/factory/play/?game=morpion&lang=fr` });
      await wait(SETTLE_MS);
      await browser.evaluate("localStorage.removeItem('kzavo:progress'); true");
      for (let i = 0; i < 9; i++) {
        const left = await browser.evaluate("(() => { const free = [...document.querySelectorAll('.kz-board button:not(:disabled)')]; free[0]?.click(); return free.length; })()");
        if (!left) break;
        await wait(900); // réponse de l'ordinateur
      }
      const end = JSON.parse(await browser.evaluate("JSON.stringify({ played: JSON.parse(localStorage.getItem('kzavo:progress') ?? 'null')?.games?.morpion?.played ?? 0, events: (globalThis.KZAVO_ERRORS?.events?.() ?? []).map((e) => e.code) })"));
      const problems = [...browser.events];
      if (end.played !== 1) problems.push(`progression : ${end.played} partie enregistrée au lieu de 1`);
      if (!end.events.includes("game.end")) problems.push("événement game.end absent du journal");
      if (problems.length) failures.push({ game: "partie complète morpion", width: 1440, problems });
    }
    const blocked = await browser.send("Page.addScriptToEvaluateOnNewDocument", { source: BLOCKED_STORAGE });
    for (const path of ["factory/play/?game=morpion", "factory/play/?game=gemmes", "factory/play/?game=morpion&room=ABCDE", "factory/quiz/", "factory/studio/", "index.html"]) await run(path, "stockage bloqué");
    await browser.send("Page.removeScriptToEvaluateOnNewDocument", { identifier: blocked.identifier });
  }
} finally {
  browser.close();
  server.close();
}
const seconds = ((Date.now() - started) / 1000).toFixed(0);
if (failures.length) {
  for (const f of failures) console.error(`✗ ${f.game} (${f.width} px)\n  - ${f.problems.join("\n  - ")}`);
  console.error(`\n${failures.length} page(s) en échec sur ${games.length * widths.length} (${seconds} s).`);
  process.exit(1);
}
console.log(`✓ ${games.length} jeux ouverts en ${widths.join(" et ")} px, sans erreur (${seconds} s).`);
