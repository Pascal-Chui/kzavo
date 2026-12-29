/* KZAVO — rôle du joueur connecté (script classique, chargé après config.js et auth.js).
   Sert au voile « En construction » : seul un compte au rôle « admin » ouvre les jeux pas encore
   finalisés. Le rôle est lu dans la table profiles de Supabase ; chaque joueur ne peut lire que
   le sien et ne peut pas le changer (seul le service le peut). Aucune adresse e-mail ici.
   Ce contrôle se fait dans le navigateur : il cache les jeux en chantier, il ne les protège pas. */
(function () {
  var pending = null;
  // Session Supabase enregistrée sur l'appareil (clé « sb-…-auth-token ») : sans elle, pas
  // besoin de charger la connexion pour savoir que le visiteur n'est pas administrateur.
  function storedSession() {
    try {
      for (var i = 0; i < localStorage.length; i++) if (/^sb-.*-auth-token$/.test(localStorage.key(i) || "")) return true;
    } catch (e) { /* stockage indisponible */ }
    return false;
  }
  function check() {
    var auth = globalThis.KZAVO_AUTH, cfg = globalThis.KZAVO_CONFIG;
    if (!auth || !auth.init || !cfg || !cfg.supabaseUrl || !cfg.publishableKey || !storedSession()) return Promise.resolve(false);
    // Réponse en 5 secondes au plus : un réseau lent ne bloque pas la page.
    var late = new Promise(function (resolve) { setTimeout(function () { resolve(false); }, 5000); });
    return Promise.race([late, auth.init().then(function () {
      var s = globalThis.kzavoSession;
      if (!s) return false;
      return fetch(cfg.supabaseUrl + "/rest/v1/profiles?select=role&id=eq." + encodeURIComponent(s.userId), {
        headers: { apikey: cfg.publishableKey, Authorization: "Bearer " + s.accessToken },
      }).then(function (r) { return r.ok ? r.json() : []; }).then(function (rows) { return Boolean(rows && rows[0] && rows[0].role === "admin"); });
    })]).catch(function () { return false; });
  }
  globalThis.KZAVO_ROLE = {
    isAdmin: function () { if (!pending) pending = check(); return pending; },
  };
  // Connexion ou déconnexion : le rôle sera relu à la prochaine demande.
  if (globalThis.KZAVO_AUTH && globalThis.KZAVO_AUTH.onChange) globalThis.KZAVO_AUTH.onChange(function () { pending = null; });
})();
