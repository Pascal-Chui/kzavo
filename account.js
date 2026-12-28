/* KZAVO — bloc « compte » de la fenêtre de profil : connexion avec Google, déconnexion.
   Les libellés viennent des catalogues (data-i18n) ; le nom affiché est celui du compte Google. */
(function () {
  "use strict";
  var auth = globalThis.KZAVO_AUTH;
  var $ = function (id) { return document.getElementById(id); };
  if (!auth || !$("account")) return;

  function render(user) {
    $("account-off").hidden = auth.configured;
    $("account-out").hidden = !auth.configured || Boolean(user);
    $("account-in").hidden = !user;
    $("profile-guest").hidden = Boolean(user);
    $("account-name").textContent = user ? (user.name || "") : "";
    $("account-avatar").hidden = !(user && user.avatar);
    if (user && user.avatar) $("account-avatar").src = user.avatar; else $("account-avatar").removeAttribute("src");
  }
  function fail() { $("account-error").hidden = false; }

  $("google-signin").addEventListener("click", function () {
    $("account-error").hidden = true;
    $("google-signin").disabled = true;
    auth.signInWithGoogle().catch(function () { $("google-signin").disabled = false; fail(); });
  });
  $("sign-out").addEventListener("click", function () { auth.signOut().catch(fail); });
  auth.onChange(render);
  render(auth.user);
  auth.init().then(render);
})();
