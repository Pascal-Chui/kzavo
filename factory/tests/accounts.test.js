// Comptes joueurs : connexion Google (auth.js), points de fin de partie, jeux créés en ligne,
// et règles d'accès en base. Supabase est simulé : aucun appel réseau.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { summarizeResult } from "../factory/result.js";
import { registry, autoplay, play } from "./helpers.js";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const AUTH_SOURCE = read("auth.js");
const SUPABASE_URL = "https://abcdefghijklmnop.supabase.co";
const PUBLISHABLE = "sb_publishable_TESTONLY_0123456789abcdef";

// Charge auth.js dans un faux navigateur. `session` : session renvoyée par getSession().
function loadAuth({ config = {}, session = null, href = "https://pascal-chui.github.io/kzavo/#creer" } = {}) {
  const calls = [];
  let url = new URL(href);
  const store = new Map();
  const table = (name) => {
    const q = {
      insert: (row) => { calls.push(["insert", name, row]); return Promise.resolve({ error: null }); },
      upsert: (row, opts) => { calls.push(["upsert", name, row, opts]); return { select: () => ({ single: () => Promise.resolve({ data: { id: "uuid-1" }, error: null }) }) }; },
      select: (cols) => { calls.push(["select", name, cols]); return Object.assign(Promise.resolve({ data: [], error: null }), { order: () => ({ limit: () => Promise.resolve({ data: [], error: null }) }) }); },
      delete: () => ({ eq: (k, v) => { calls.push(["delete", name, v]); return Promise.resolve({ error: null }); } }),
    };
    return q;
  };
  const supabase = {
    createClient: (u, key, options) => {
      calls.push(["createClient", u, key, options]);
      return {
        auth: {
          onAuthStateChange: () => {},
          getSession: async () => ({ data: { session } }),
          signInWithOAuth: async (args) => { calls.push(["oauth", args]); return { error: null }; },
          signOut: async () => { calls.push(["signOut"]); return { error: null }; },
        },
        from: table,
      };
    },
  };
  const ctx = {
    KZAVO_CONFIG: config,
    supabase,
    console,
    URL,
    Promise,
    location: { get href() { return url.href; }, get origin() { return url.origin; }, get pathname() { return url.pathname; }, get search() { return url.search; }, get hash() { return url.hash; } },
    history: { replaceState: (_s, _t, next) => { url = new URL(next, url); } },
    sessionStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) },
    document: { createElement: () => { throw new Error("aucun script ne doit être chargé ici"); }, head: {} },
  };
  ctx.globalThis = ctx;
  vm.runInNewContext(AUTH_SOURCE, ctx);
  return { auth: ctx.KZAVO_AUTH, ctx, calls, url: () => url.href, store };
}

const SESSION = { access_token: "jwt-de-test", user: { id: "user-1", user_metadata: { full_name: "Alex Martin", avatar_url: "https://lh3.googleusercontent.com/a/photo" } } };

test("sans configuration : connexion désactivée, aucun chargement, aucun envoi", async () => {
  const { auth, calls } = loadAuth();
  assert.equal(auth.configured, false);
  assert.equal(await auth.init(), null);
  await assert.rejects(auth.signInWithGoogle(), (e) => e.code === "notConfigured");
  await assert.rejects(auth.recordResult({ game: "morpion", outcome: "win" }), (e) => e.code === "signedOut");
  assert.deepEqual(calls, []);
  // Une adresse qui n'est pas un projet Supabase en https est refusée.
  assert.equal(loadAuth({ config: { supabaseUrl: "http://abc.supabase.co", publishableKey: PUBLISHABLE } }).auth.configured, false);
  assert.equal(loadAuth({ config: { supabaseUrl: "https://evil.example", publishableKey: PUBLISHABLE } }).auth.configured, false);
});

test("connexion Google : flux PKCE, retour sur la même page, session transmise à la passerelle IA", async () => {
  const { auth, calls, ctx, store } = loadAuth({ config: { supabaseUrl: SUPABASE_URL, publishableKey: PUBLISHABLE } });
  assert.equal(auth.configured, true);
  await auth.init();
  const [, url, key, options] = calls.find((c) => c[0] === "createClient");
  assert.equal(url, SUPABASE_URL);
  assert.equal(key, PUBLISHABLE);
  assert.equal(options.auth.flowType, "pkce");
  assert.equal(auth.user, null);
  await auth.signInWithGoogle();
  const [, args] = calls.find((c) => c[0] === "oauth");
  assert.equal(args.provider, "google");
  assert.equal(args.options.redirectTo, "https://pascal-chui.github.io/kzavo/");
  assert.equal(store.get("kzavo:auth:return"), "#creer", "la route du site est retrouvée au retour");
  assert.equal(ctx.kzavoSession, null);
});

test("retour de Google : session lue, adresse nettoyée, profil sans donnée superflue", async () => {
  const env = loadAuth({ config: { supabaseUrl: SUPABASE_URL, publishableKey: PUBLISHABLE }, session: SESSION, href: "https://pascal-chui.github.io/kzavo/?lang=it&code=abc123" });
  env.store.set("kzavo:auth:return", "#creer");
  const seen = [];
  env.auth.onChange((u) => seen.push(u));
  const user = await env.auth.init();
  assert.deepEqual({ ...user }, { id: "user-1", name: "Alex Martin", avatar: "https://lh3.googleusercontent.com/a/photo" });
  assert.equal(env.ctx.kzavoSession.accessToken, "jwt-de-test");
  assert.equal(env.url(), "https://pascal-chui.github.io/kzavo/?lang=it#creer");
  assert.ok(seen.length >= 1);
  const unsafe = loadAuth({ config: { supabaseUrl: SUPABASE_URL, publishableKey: PUBLISHABLE }, session: { ...SESSION, user: { id: "u", user_metadata: { avatar_url: "javascript:alert(1)" } } } });
  assert.equal((await unsafe.auth.init()).avatar, null);
  await env.auth.signOut();
  assert.equal(env.ctx.kzavoSession, null);
  assert.equal(env.auth.user, null);
});

test("points : seules des valeurs contrôlées partent en base ; jeux créés gardés par brouillon", async () => {
  const { auth, calls } = loadAuth({ config: { supabaseUrl: SUPABASE_URL, publishableKey: PUBLISHABLE }, session: SESSION });
  await auth.init();
  await auth.recordResult({ game: "moisson-etoiles", outcome: "win", score: 12, difficulty: "normal", players: 2, extra: "ignoré", user_id: "quelqu'un d'autre" });
  const [, tableName, row] = calls.find((c) => c[0] === "insert");
  assert.equal(tableName, "game_results");
  assert.deepEqual({ ...row }, { game_id: "moisson-etoiles", outcome: "win", score: 12, difficulty: "normal", players: 2, duration_ms: null });
  await assert.rejects(auth.recordResult({ game: "../../etc", outcome: "win" }), (e) => e.code === "invalid");
  await assert.rejects(auth.recordResult({ game: "morpion", outcome: "jackpot" }), (e) => e.code === "invalid");
  assert.equal(await auth.saveDraft({ config: { id: "brouillon-abc" }, format: "kzavo-draft/1" }), "uuid-1");
  const up = calls.find((c) => c[0] === "upsert");
  assert.equal(up[1], "user_games");
  assert.equal(up[3].onConflict, "owner,draft_key");
});

test("résumé de fin de partie : victoire, défaite, égalité, équipes, partie à plusieurs", () => {
  const morpion = play(registry.create("morpion", { players: 2 }), [
    { type: "board.place", player: "p1", payload: { row: 0, col: 0 } }, { type: "board.place", player: "p2", payload: { row: 1, col: 0 } },
    { type: "board.place", player: "p1", payload: { row: 0, col: 1 } }, { type: "board.place", player: "p2", payload: { row: 1, col: 1 } },
    { type: "board.place", player: "p1", payload: { row: 0, col: 2 } },
  ]);
  assert.deepEqual(summarizeResult(morpion, "p1"), { game: "morpion", outcome: "win", score: null, difficulty: morpion.def.difficulty ?? null, players: 2 });
  assert.equal(summarizeResult(morpion, "p2").outcome, "loss");
  assert.equal(summarizeResult(morpion, "p1", { humans: 2 }).outcome, "end");
  assert.equal(summarizeResult(registry.create("morpion", { players: 2 }), "p1"), null, "partie en cours");
  const moisson = autoplay(registry.create("moisson-etoiles", { players: 2, seed: 2 }));
  const s = summarizeResult(moisson, "p1");
  assert.equal(s.score, moisson.state.c.score.scores.p1);
  const teams = autoplay(registry.create("capitales-equipes", { players: 2, seed: 2 }));
  assert.equal(typeof summarizeResult(teams, "p1").score, "number", "points de l'équipe");
});

test("base : chacun chez soi, rôle non modifiable par l'utilisateur, créateurs admis à l'IA", () => {
  const sql = read("supabase/migrations/20261228000000_accounts.sql").replace(/--.*$/gm, "");
  for (const t of ["profiles", "game_results", "user_games"]) {
    assert.match(sql, new RegExp(`alter table public\\.${t} enable row level security`));
    assert.match(sql, new RegExp(`revoke all on [^;]*public\\.${t}[^;]* from anon`));
  }
  assert.match(sql, /grant update \(display_name, locale\) on public\.profiles to authenticated/);
  assert.doesNotMatch(sql, /grant update[^;]*role/);
  assert.match(sql, /with check \(owner = \(select auth\.uid\(\)\) and status = 'private'\)/);
  assert.match(sql, /with check \(user_id = \(select auth\.uid\(\)\)\)/);
  assert.match(sql, /security_invoker = true/);
  assert.match(sql, /p\.role in \('creator', 'admin'\)/);
  assert.match(sql, />= 120/, "limite de résultats par heure");
  const fn = read("supabase/functions/ai-gateway/index.ts");
  assert.match(fn, /\["creator", "admin"\]\.includes\(profile\?\.role\)/);
});

test("configuration publique : aucune valeur secrète, SDK figé et vérifié", () => {
  const ctx = {};
  ctx.globalThis = ctx;
  vm.runInNewContext(read("config.js"), ctx);
  assert.deepEqual(Object.keys(ctx.KZAVO_CONFIG).sort(), ["aiGatewayUrl", "publishableKey", "realtimeRooms", "supabaseUrl"]);
  assert.equal(typeof ctx.KZAVO_CONFIG.realtimeRooms, "boolean");
  // La passerelle, si elle est donnée, est la fonction ai-gateway du même projet Supabase.
  if (ctx.KZAVO_CONFIG.aiGatewayUrl) assert.equal(ctx.KZAVO_CONFIG.aiGatewayUrl, `${ctx.KZAVO_CONFIG.supabaseUrl}/functions/v1/ai-gateway`);
  for (const value of Object.values(ctx.KZAVO_CONFIG).filter((v) => typeof v === "string")) {
    assert.doesNotMatch(value, /sb_secret|sk-|service_role/);
    // Une ancienne clé JWT doit être celle du rôle « anon », jamais « service_role ».
    if (/^eyJ/.test(value)) assert.equal(JSON.parse(Buffer.from(value.split(".")[1], "base64url")).role, "anon");
  }
  assert.match(AUTH_SOURCE, /supabase-js@\d+\.\d+\.\d+\/dist\/umd\/supabase\.js/);
  assert.match(AUTH_SOURCE, /SDK_INTEGRITY = "sha384-[A-Za-z0-9+/=]{64}"/);
  assert.match(AUTH_SOURCE, /crossOrigin = "anonymous"/);
  for (const page of ["index.html", "factory/play/index.html", "factory/studio/index.html", "factory/quiz/index.html"]) assert.match(read(page), /config\.js[^"]*"[^>]*><\/script>\s*<script src="[./]*auth\.js/, page);
});
