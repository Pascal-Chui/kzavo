// Confirmation avant une action qui ferait perdre la partie en cours (recommencer, quitter,
// changer de réglages). Brique d'interface partagée par les pages de jeu (voir
// library/components/capability-confirm.json).
//
// Utilise un <dialog> de la page s'il existe (texte et boutons traduits par l'appelant) ;
// sinon, la boîte de confirmation du navigateur. Aucun texte n'est écrit ici.

// Une partie est « en cours » quand au moins une action de joueur a été jouée (les tops
// d'horloge @tick ne comptent pas) et qu'elle n'est pas finie.
export function inProgress(game) {
  if (!game || game.status !== "playing") return false;
  return game.log.some((entry) => entry.type !== "@tick");
}

// Pose la question et renvoie une promesse de booléen.
// dialog : élément <dialog> contenant [data-confirm-text], [data-confirm-ok], [data-confirm-cancel].
export function askConfirm(dialog, { text, ok, cancel }) {
  if (!dialog || typeof dialog.showModal !== "function") {
    return Promise.resolve(typeof globalThis.confirm === "function" ? globalThis.confirm(text) : true);
  }
  dialog.querySelector("[data-confirm-text]").textContent = text;
  const yes = dialog.querySelector("[data-confirm-ok]");
  const no = dialog.querySelector("[data-confirm-cancel]");
  yes.textContent = ok;
  no.textContent = cancel;
  return new Promise((resolve) => {
    const done = (value) => {
      yes.onclick = no.onclick = dialog.oncancel = null;
      if (dialog.open) dialog.close();
      resolve(value);
    };
    yes.onclick = () => done(true);
    no.onclick = () => done(false);
    dialog.oncancel = (e) => { e.preventDefault(); done(false); };
    dialog.showModal();
    // Le choix sûr a le focus : un appui de trop sur Entrée ne détruit pas la partie.
    no.focus();
  });
}
