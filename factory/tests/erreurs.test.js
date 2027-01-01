// Journal des erreurs (ui/errors.js) : codes, envoi, vie privée, et chaque code documenté.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = readFileSync(join(root, "ui/errors.js"), "utf8");

function sandbox({ booted = false, search = "?game=gemmes&room=ABCD", path = "/kzavo/factory/play/index.html", config = { supabaseUrl: "https://x.supabase.co", publishableKey: "sb_publishable_test" } } = {}) {
  const store = new Map(), posts = [], listeners = {};
  const ctx = {
    location: { search, pathname: path, origin: "https://pascal-chui.github.io" },
    document: { documentElement: { lang: "fr" }, querySelector: () => ({ getAttribute: () => "./play.js?v=abc123" }), addEventListener: (type, fn) => { listeners[`document:${type}`] = fn; } },
    localStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) },
    matchMedia: () => ({ matches: true }),
    fetch: async (url, init) => { posts.push({ url, init }); return { ok: true }; },
    addEventListener: (type, fn, capture) => { listeners[capture ? `${type}:capture` : type] = fn; },
    KZAVO_CONFIG: config,
    URLSearchParams,
  };
  if (booted) ctx.KZAVO_BOOTED = true;
  ctx.globalThis = ctx;
  vm.runInNewContext(source, ctx);
  return { ctx, posts, listeners };
}

test("erreurs : une erreur est gardée sur l'appareil et envoyée une seule fois, sans données privées", () => {
  const { ctx, posts } = sandbox();
  const entry = ctx.KZAVO_ERRORS.report("quiz.unreachable", "timeout https://pascal-chui.github.io/kzavo/factory/play/index.html?room=ABCD");
  assert.equal(entry.code, "quiz.unreachable");
  assert.equal(entry.page, "/factory/play/index.html");
  assert.equal(entry.game, "gemmes");
  assert.equal(entry.device, "phone");
  assert.equal(entry.version, "abc123");
  assert.ok(!entry.detail.includes("ABCD") && !entry.detail.includes("?"), "adresse réduite à son chemin");
  ctx.KZAVO_ERRORS.report("quiz.unreachable", "timeout https://pascal-chui.github.io/kzavo/factory/play/index.html?room=ABCD");
  assert.equal(posts.length, 1, "une même erreur n'est envoyée qu'une fois");
  assert.equal(posts[0].url, "https://x.supabase.co/rest/v1/error_logs");
  const row = JSON.parse(posts[0].init.body);
  assert.deepEqual(Object.keys(row).sort(), ["code", "detail", "device", "game", "lang", "page", "version"]);
  assert.equal(ctx.KZAVO_ERRORS.list().length, 1);
});

test("erreurs : code mal formé, plafond d'envois, bruit ignoré, sans configuration rien n'est envoyé", () => {
  const { ctx, posts, listeners } = sandbox();
  assert.equal(ctx.KZAVO_ERRORS.report("Pas Bon").code, "js.unknown-code");
  for (let i = 0; i < 30; i++) ctx.KZAVO_ERRORS.report("play.loadError", `essai ${i}`);
  assert.equal(posts.length, 10, "10 envois au plus par page");
  assert.equal(ctx.KZAVO_ERRORS.list().length, 31 > 50 ? 50 : 31);
  const before = ctx.KZAVO_ERRORS.list().length;
  listeners.error({ message: "boom", filename: "chrome-extension://abc/x.js", lineno: 1, colno: 1 });
  listeners.error({ message: "Script error." });
  assert.equal(ctx.KZAVO_ERRORS.list().length, before, "bruit ignoré");
  listeners.error({ message: "x is undefined", filename: "https://pascal-chui.github.io/kzavo/factory/renderer/boards.js?v=1", lineno: 10, colno: 4 });
  listeners.unhandledrejection({ reason: new Error("refus") });
  const codes = ctx.KZAVO_ERRORS.list().map((e) => e.code);
  assert.ok(codes.includes("js.error") && codes.includes("js.promise"));
  const offline = sandbox({ config: {} });
  offline.ctx.KZAVO_ERRORS.report("play.unknown");
  assert.equal(offline.posts.length, 0);
});

test("erreurs : chaque page charge le journal, et chaque code utilisé est documenté", () => {
  for (const page of ["../index.html", "play/index.html", "quiz/index.html", "studio/index.html", "playground/index.html"]) {
    assert.match(readFileSync(join(root, page), "utf8"), /<script src="[^"]*ui\/errors\.js\?v=\w+"><\/script>/, page);
  }
  const doc = readFileSync(join(root, "docs/20-erreurs.md"), "utf8");
  const files = [];
  const walk = (dir) => { for (const f of readdirSync(dir)) { const p = join(dir, f); if (["node_modules", "tests", "research"].includes(f)) continue; if (statSync(p).isDirectory()) walk(p); else if (/\.(m?js)$/.test(f)) files.push(p); } };
  walk(root);
  const codes = new Set(["js.error", "js.promise", "js.unknown-code"]);
  for (const f of files) {
    const text = readFileSync(f, "utf8");
    for (const m of text.matchAll(/KZAVO_ERRORS\?\.report\("([^"]+)"/g)) codes.add(m[1]);
    if (f.endsWith("play.js")) for (const m of text.matchAll(/showLoadError\("([^"]+)"/g)) if (m[1] !== "play.building") codes.add(m[1]);
    const map = f.endsWith("quiz.js") ? text.match(/const ERRORS = \{([^}]*)\}/) : null;
    if (map) for (const m of map[1].matchAll(/"([a-z]+\.[A-Za-z]+)"/g)) codes.add(m[1]);
    if (f.endsWith("quiz.js")) codes.add("quiz.invalid");
  }
  for (const code of codes) assert.ok(doc.includes(`\`${code}\``), `code non documenté : ${code}`);
});

test("événements : gardés sur l'appareil (100 derniers), jamais envoyés, séparés des erreurs", () => {
  const { ctx, posts } = sandbox();
  const e = ctx.KZAVO_ERRORS.info("game.start", "solo normal https://pascal-chui.github.io/kzavo/factory/play/index.html?room=ABCD");
  assert.equal(e.code, "game.start");
  assert.equal(e.game, "gemmes");
  assert.ok(!e.detail.includes("ABCD"), "adresse réduite à son chemin");
  for (let i = 0; i < 120; i++) ctx.KZAVO_ERRORS.info("game.end", "win");
  assert.equal(posts.length, 0, "aucun envoi");
  assert.equal(ctx.KZAVO_ERRORS.events().length, 100);
  assert.equal(ctx.KZAVO_ERRORS.list().length, 0, "les erreurs restent à part");
  ctx.KZAVO_ERRORS.info("Pas Bon");
  assert.equal(ctx.KZAVO_ERRORS.list().at(-1).code, "js.unknown-code", "un code mal formé est une erreur à corriger");
  ctx.KZAVO_ERRORS.clear();
  assert.equal(ctx.KZAVO_ERRORS.events().length, 0);
});

test("journal : la page de jeu signale les débuts et fins de partie et la vie des salles, sans donnée personnelle", () => {
  const play = readFileSync(join(root, "play/play.js"), "utf8");
  for (const code of ["game.start", "game.end", "room.created", "room.joined", "room.closed", "room.left"]) assert.ok(play.includes(`"${code}"`), code);
  for (const m of play.matchAll(/KZAVO_ERRORS\?\.info\(([^;]*)\);/g)) assert.doesNotMatch(m[1], /\b(code|name|user|account|profile)\b/, `détail sans donnée personnelle : ${m[1]}`);
  assert.match(readFileSync(join(root, "net/room.js"), "utf8"), /report\("room\.channel"/);
});

test("erreurs : chaque code documenté est gardé tel quel (minuscules pour la table), jamais « js.unknown-code »", () => {
  const doc = readFileSync(join(root, "docs/20-erreurs.md"), "utf8");
  const codes = [...doc.matchAll(/^\| `([a-zA-Z0-9._-]+)` \|/gm)].map((m) => m[1]).filter((c) => c.includes("."));
  assert.ok(codes.length > 20);
  const CODE = /^[a-z0-9][a-z0-9._-]{2,79}$/; // même règle que la table error_logs
  for (const code of codes) {
    const { ctx } = sandbox();
    const entry = ctx.KZAVO_ERRORS.report(code, "essai");
    assert.equal(entry.code, code.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`), code);
    assert.ok(CODE.test(entry.code), `${code} : accepté par la table`);
    if (code !== "js.unknown-code") assert.notEqual(entry.code, "js.unknown-code", code);
  }
});

test("erreurs : script ou feuille de style manquant, et page dont le module n'a pas démarré", () => {
  const { ctx, listeners } = sandbox();
  listeners["error:capture"]({ target: { tagName: "SCRIPT", src: "https://pascal-chui.github.io/kzavo/factory/renderer/boards.js?v=1" } });
  listeners["error:capture"]({ target: { tagName: "IMG", src: "https://pascal-chui.github.io/kzavo/assets/cards/x.webp" } });
  listeners["error:capture"]({ target: ctx });
  listeners["error:capture"]({ target: { tagName: "SCRIPT", src: "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js" } });
  const list = ctx.KZAVO_ERRORS.list();
  assert.equal(JSON.stringify(list.map((e) => e.code)), JSON.stringify(["js.resource"]), "les images ont leur repli : pas de trace");
  assert.equal(list[0].detail, "factory/renderer/boards.js");
  listeners.load();
  assert.ok(ctx.KZAVO_ERRORS.list().some((e) => e.code === "js.boot"));
  const ok = sandbox({ booted: true });
  ok.listeners.load();
  assert.equal(ok.ctx.KZAVO_ERRORS.list().length, 0, "module démarré : rien");
});

test("erreurs : une erreur d'avant config.js (accueil, scripts différés) est envoyée quand la page a fini de se lire", () => {
  const { ctx, posts, listeners } = sandbox({ config: null });
  ctx.KZAVO_ERRORS.report("js.resource", "app.js");
  assert.equal(posts.length, 0, "pas encore de configuration");
  ctx.KZAVO_CONFIG = { supabaseUrl: "https://x.supabase.co", publishableKey: "sb_publishable_test" };
  listeners["document:DOMContentLoaded"]();
  assert.equal(posts.length, 1);
  assert.equal(JSON.parse(posts[0].init.body).code, "js.resource");
  listeners["document:DOMContentLoaded"]();
  assert.equal(posts.length, 1, "envoyée une seule fois");
});
