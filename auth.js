/* KZAVO — connexion avec Google (Supabase Auth) et données du compte joueur.
   Script classique partagé par le site, la page de jeu et l'atelier. Aucun texte d'interface
   ici : les pages affichent leurs propres libellés traduits.

   - Désactivé tant que config.js ne donne pas l'adresse Supabase et la clé publique : rien
     n'est chargé, aucun appel réseau.
   - Connexion par Google uniquement (OAuth, flux PKCE : le retour passe par ?code=…, sans
     toucher au #fragment qui sert aux routes du site).
   - Le SDK Supabase est chargé à la demande depuis le CDN, version figée, intégrité vérifiée.
   - Le jeton de session n'est donné qu'à la passerelle IA de KZAVO (window.kzavoSession) et
     au SDK ; il n'est jamais écrit dans un journal.
   - Données : profil, résultats de parties (points), jeux créés dans l'atelier. Chaque
     utilisateur ne voit et n'écrit que ses propres lignes (RLS, supabase/migrations). */
(function () {
  "use strict";
  var SDK_URL = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js";
  var SDK_INTEGRITY = "sha384-rwykjmWNwVxboyFmvK9OXN0wj9hnMHA2aAHtits54DuACyCq0M2PrSNxhRb+hvXT";
  var RETURN_KEY = "kzavo:auth:return";
  var GAME_ID = /^[a-z][a-z0-9-]{1,40}$/;
  var OUTCOMES = ["win", "loss", "draw", "end"];

  var cfg = globalThis.KZAVO_CONFIG || {};
  var configured = typeof cfg.supabaseUrl === "string" && /^https:\/\/[a-z0-9-]+\.supabase\.(co|in)$/.test(cfg.supabaseUrl.replace(/\/$/, "")) && typeof cfg.publishableKey === "string" && cfg.publishableKey.length > 20;
  var client = null, session = null, loading = null;
  var listeners = [];

  function loadSdk() {
    if (globalThis.supabase && globalThis.supabase.createClient) return Promise.resolve(globalThis.supabase);
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = SDK_URL;
      s.integrity = SDK_INTEGRITY;
      s.crossOrigin = "anonymous";
      s.referrerPolicy = "no-referrer";
      s.onload = function () { resolve(globalThis.supabase); };
      s.onerror = function () { reject(new Error("sdk")); };
      document.head.appendChild(s);
    });
  }

  function profileOf(s) {
    if (!s || !s.user) return null;
    var meta = s.user.user_metadata || {};
    return { id: s.user.id, name: String(meta.full_name || meta.name || "").slice(0, 60) || null, avatar: typeof meta.avatar_url === "string" && /^https:\/\//.test(meta.avatar_url) ? meta.avatar_url : null };
  }

  function setSession(s) {
    session = s || null;
    globalThis.kzavoSession = session ? { accessToken: session.access_token, userId: session.user.id } : null;
    var user = profileOf(session);
    listeners.slice().forEach(function (cb) { try { cb(user); } catch (e) { /* écouteur fautif ignoré */ } });
  }

  // Après le retour de Google : retirer ?code=… de l'adresse et revenir à la page de départ.
  function cleanUrl() {
    try {
      var url = new URL(location.href);
      if (!url.searchParams.has("code") && !url.searchParams.has("error")) return;
      url.searchParams.delete("code");
      url.searchParams.delete("error");
      url.searchParams.delete("error_description");
      var back = sessionStorage.getItem(RETURN_KEY);
      sessionStorage.removeItem(RETURN_KEY);
      history.replaceState(null, "", url.pathname + url.search + (back && back.charAt(0) === "#" ? back : url.hash));
    } catch (e) { /* adresse inchangée */ }
  }

  function init() {
    if (!configured) return Promise.resolve(null);
    if (!loading) {
      loading = loadSdk().then(function (sdk) {
        client = sdk.createClient(cfg.supabaseUrl, cfg.publishableKey, { auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
        client.auth.onAuthStateChange(function (_event, s) { setSession(s); });
        return client.auth.getSession();
      }).then(function (res) {
        setSession(res && res.data ? res.data.session : null);
        cleanUrl();
        return profileOf(session);
      }).catch(function () { loading = null; return null; });
    }
    return loading;
  }

  function requireSession() {
    if (!client || !session) return Promise.reject(Object.assign(new Error("signedOut"), { code: "signedOut" }));
    return Promise.resolve();
  }

  var api = {
    get configured() { return configured; },
    get user() { return profileOf(session); },
    init: init,
    onChange: function (cb) { listeners.push(cb); return function () { listeners = listeners.filter(function (x) { return x !== cb; }); }; },

    signInWithGoogle: function () {
      if (!configured) return Promise.reject(Object.assign(new Error("notConfigured"), { code: "notConfigured" }));
      return init().then(function () {
        if (!client) throw Object.assign(new Error("unavailable"), { code: "unavailable" });
        try { sessionStorage.setItem(RETURN_KEY, location.hash || ""); } catch (e) { /* retour à l'accueil */ }
        return client.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname + location.search, queryParams: { prompt: "select_account" } } });
      }).then(function (res) { if (res && res.error) throw res.error; });
    },

    signOut: function () {
      if (!client) return Promise.resolve();
      return client.auth.signOut().then(function () { setSession(null); });
    },

    // ── Points et progression ──
    // result : { game, outcome: win|loss|draw|end, score?, difficulty?, players?, durationMs? }
    // Contrôle local des valeurs ; la base revérifie tout (contraintes et RLS).
    recordResult: function (result) {
      return requireSession().then(function () {
        var r = result || {};
        if (!GAME_ID.test(String(r.game)) || OUTCOMES.indexOf(r.outcome) < 0) throw Object.assign(new Error("invalid"), { code: "invalid" });
        var row = { game_id: r.game, outcome: r.outcome, score: Number.isInteger(r.score) ? r.score : null, difficulty: typeof r.difficulty === "string" ? r.difficulty.slice(0, 20) : null, players: Number.isInteger(r.players) ? r.players : null, duration_ms: Number.isInteger(r.durationMs) ? r.durationMs : null };
        return client.from("game_results").insert(row);
      }).then(function (res) { if (res.error) throw res.error; return true; });
    },
    stats: function () {
      return requireSession().then(function () { return client.from("player_stats").select("*"); }).then(function (res) { if (res.error) throw res.error; return res.data; });
    },

    // ── Jeux créés dans l'atelier (brouillons kzavo-draft/1, revalidés à la lecture) ──
    saveDraft: function (draft) {
      return requireSession().then(function () {
        var row = { draft_key: String(draft.config.id).slice(0, 60), draft: draft };
        return client.from("user_games").upsert(row, { onConflict: "owner,draft_key" }).select("id").single();
      }).then(function (res) { if (res.error) throw res.error; return res.data.id; });
    },
    listDrafts: function () {
      return requireSession().then(function () { return client.from("user_games").select("id,draft,updated_at").order("updated_at", { ascending: false }).limit(50); }).then(function (res) { if (res.error) throw res.error; return res.data; });
    },
    deleteDraft: function (id) {
      return requireSession().then(function () { return client.from("user_games").delete().eq("id", id); }).then(function (res) { if (res.error) throw res.error; return true; });
    }
  };

  globalThis.KZAVO_AUTH = api;
  if (configured) init();
})();
