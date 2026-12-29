// Bouton profil des pages de jeu et de l'atelier : ouvre « Ton espace » sur l'accueil,
// dans la langue choisie ; affiche la photo du compte Google quand le joueur est connecté.
(function () {
  "use strict";
  var link = document.getElementById("profile-link");
  if (!link) return;
  var img = link.querySelector(".kz-profile-avatar");
  var icon = link.querySelector(".kz-profile-icon");
  function syncHref() {
    var lang = document.getElementById("lang");
    var code = lang && lang.value ? lang.value : (document.documentElement.lang || "fr");
    link.href = "../../?lang=" + encodeURIComponent(code) + "#profil";
  }
  function showUser(user) {
    var avatar = user && user.avatar;
    img.hidden = !avatar;
    icon.hidden = Boolean(avatar);
    if (avatar) img.src = avatar; else img.removeAttribute("src");
  }
  syncHref();
  document.addEventListener("change", function (e) { if (e.target && e.target.id === "lang") syncHref(); });
  link.addEventListener("pointerdown", syncHref);
  // La page fixe sa langue après ce script (liste des langues remplie, langue enregistrée ou
  // de l'adresse) : on suit l'attribut lang de la page pour que le lien garde la bonne langue.
  if (typeof MutationObserver === "function") new MutationObserver(syncHref).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  link.addEventListener("focus", syncHref);
  var auth = globalThis.KZAVO_AUTH;
  if (auth && auth.configured) {
    showUser(auth.user);
    if (auth.onChange) auth.onChange(showUser);
    if (auth.init) auth.init().then(function () { showUser(auth.user); }, function () { /* hors ligne : icône simple */ });
  }
})();
