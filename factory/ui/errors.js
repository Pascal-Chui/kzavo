/* KZAVO — journal des erreurs et des événements (script classique, chargé par toutes les pages).
   Chaque erreur a un code stable (voir factory/docs/20-erreurs.md) :
   - erreurs prévues, signalées par le code : KZAVO_ERRORS.report("quiz.unreachable", "timeout") ;
   - erreurs imprévues du JavaScript : « js.error » et « js.promise », captées ici.
   Chaque erreur est gardée sur cet appareil (50 dernières, KZAVO_ERRORS.list()) et envoyée dans la
   table Supabase public.error_logs (écriture seule, aucune lecture depuis le navigateur).

   Événements d'information (début et fin de partie, salle créée, rejointe, quittée) :
   KZAVO_ERRORS.info("game.start", "solo"). Gardés sur l'appareil seulement (100 derniers,
   KZAVO_ERRORS.events()), jamais envoyés : la table error_logs ne reçoit que des erreurs.

   Vie privée : ni compte, ni adresse, ni texte tapé par le joueur. La page est réduite à son
   chemin (sans paramètres), le détail est coupé à 300 caractères et nettoyé des adresses. */
(() => {
  const KEY = "kzavo.errors";
  const KEEP = 50; // erreurs gardées sur l'appareil
  const EVENTS_KEY = "kzavo.events";
  const KEEP_EVENTS = 100; // événements gardés sur l'appareil
  const SEND_MAX = 10; // envois au plus par page ouverte (une boucle d'erreurs ne noie pas la table)
  const CODE = /^[a-z0-9][a-z0-9._-]{2,79}$/;
  const sentKeys = new Set();
  let sent = 0;

  const params = new URLSearchParams(location.search);
  // Chemin de la page sans le dossier du dépôt sur GitHub Pages (/kzavo) ni les paramètres.
  const page = () => location.pathname.replace(/^\/kzavo(?=\/)/, "").slice(0, 80) || "/";
  const device = () => (globalThis.matchMedia?.("(max-width: 700px)").matches ? "phone" : "desktop");
  // Version : empreinte du module principal de la page (?v=…), sinon celle de app.js.
  const version = () => {
    const src = document.querySelector('script[type="module"][src*="?v="], script[src*="app.js?v="]')?.getAttribute("src") ?? "";
    return (src.split("?v=")[1] ?? "").slice(0, 40);
  };
  // Adresses retirées (elles peuvent porter un code de salle ou un quiz partagé).
  const clean = (text) => String(text ?? "").replace(/https?:\/\/[^\s)]+/g, (url) => url.split(/[?#]/)[0].replace(/^.*\/(factory\/|kzavo\/)/, "$1")).replace(/\s+/g, " ").trim().slice(0, 300);

  function read(key = KEY) {
    try { const list = JSON.parse(localStorage.getItem(key)); return Array.isArray(list) ? list : []; } catch { return []; }
  }
  function keep(entry, key = KEY, max = KEEP) {
    try { localStorage.setItem(key, JSON.stringify([...read(key), entry].slice(-max))); } catch { /* stockage indisponible */ }
  }
  // Erreur survenue avant que config.js soit lu (l'accueil le charge en différé) : mise de côté,
  // puis envoyée dès que la page a fini de se lire.
  const waiting = [];
  function send(entry) {
    const config = globalThis.KZAVO_CONFIG;
    if (sent >= SEND_MAX) return;
    if (!config?.supabaseUrl || !config?.publishableKey) {
      if (document.readyState !== "complete" && waiting.length < SEND_MAX) waiting.push(entry);
      return;
    }
    sent++;
    const { at, ...row } = entry;
    row.version ??= version() || null; // module principal pas encore lu au moment de l'erreur
    globalThis.fetch?.(`${config.supabaseUrl}/rest/v1/error_logs`, {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json", apikey: config.publishableKey, Prefer: "return=minimal" },
      body: JSON.stringify(row),
    }).catch(() => { /* hors ligne : rien de plus, elle reste sur cet appareil */ });
  }

  // Les codes de la documentation suivent les clés de traduction (« play.loadError ») ; la table
  // n'accepte que les minuscules : « play.loadError » est enregistré « play.load-error ».
  const stored = (code) => String(code ?? "").replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
  function report(code, detail = "") {
    code = stored(code);
    if (!CODE.test(code)) code = "js.unknown-code";
    const entry = {
      at: new Date().toISOString(),
      code,
      page: page(),
      game: (params.get("game") || "").slice(0, 60) || null,
      lang: (document.documentElement.lang || "").slice(0, 5) || null,
      detail: clean(detail) || null,
      version: version() || null,
      device: device(),
    };
    // Une même erreur n'est envoyée qu'une fois par page ouverte.
    const key = `${code}|${entry.detail}`;
    if (sentKeys.has(key)) return entry;
    sentKeys.add(key);
    keep(entry);
    send(entry);
    return entry;
  }

  // Événement d'information : même forme qu'une erreur, gardé sur l'appareil, jamais envoyé.
  function info(code, detail = "") {
    code = stored(code);
    if (!CODE.test(code)) return report("js.unknown-code", "info");
    const entry = { at: new Date().toISOString(), code, page: page(), game: (params.get("game") || "").slice(0, 60) || null, lang: (document.documentElement.lang || "").slice(0, 5) || null, detail: clean(detail) || null, device: device() };
    keep(entry, EVENTS_KEY, KEEP_EVENTS);
    return entry;
  }

  // Bruit sans intérêt : extensions du navigateur, scripts d'autres sites, boucle de ResizeObserver.
  const noise = (text, file = "") => /^(chrome|moz|safari)-extension:/.test(file) || /^Script error\.?$/.test(text) || /ResizeObserver loop/.test(text);

  // Script ou feuille de style qui ne se charge pas (réseau, déploiement partiel) : l'événement
  // ne remonte pas jusqu'à la fenêtre, on l'écoute à la capture. Les images ont leur repli.
  globalThis.addEventListener?.("error", (event) => {
    const target = event?.target;
    if (!target || target === globalThis || !/^(SCRIPT|LINK)$/.test(target.tagName ?? "")) return;
    // Seulement les fichiers du site : une bibliothèque externe bloquée (réseau, bloqueur de
    // publicité) a son propre message là où elle sert, et noierait les vraies pannes.
    const url = target.src || target.href || "";
    if (/^https?:/.test(url) && !url.startsWith(location.origin ?? "")) return;
    report("js.resource", clean(url));
  }, true);
  const flush = () => { for (const entry of waiting.splice(0)) send(entry); };
  document.addEventListener?.("DOMContentLoaded", flush);
  globalThis.addEventListener?.("load", flush);
  // Page de la factory dont le module principal n'a pas démarré (un de ses modules manque) : sans
  // cette trace, la page resterait blanche sans rien dans le journal. Le module pose KZAVO_BOOTED.
  globalThis.addEventListener?.("load", () => {
    const entry = document.querySelector('script[type="module"][src]');
    if (entry && !globalThis.KZAVO_BOOTED) report("js.boot", clean(entry.src));
  });
  globalThis.addEventListener?.("error", (event) => {
    if (!event?.message || noise(event.message, event.filename)) return;
    const file = clean(event.filename);
    report("js.error", `${event.message}${file ? ` (${file}:${event.lineno}:${event.colno})` : ""}`);
  });
  globalThis.addEventListener?.("unhandledrejection", (event) => {
    const reason = event?.reason;
    const text = reason?.message ?? String(reason ?? "");
    if (!text || noise(text)) return;
    report("js.promise", text);
  });

  const forget = (key) => { try { localStorage.removeItem(key); } catch { /* rien */ } };
  globalThis.KZAVO_ERRORS = {
    report,
    info,
    list: () => read(KEY),
    events: () => read(EVENTS_KEY),
    clear: () => { forget(KEY); forget(EVENTS_KEY); },
  };
})();
