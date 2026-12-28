// Pilotage « diaporama » au clavier (voir library/components/capability-presenter.json).
//
// Une règle déclare `presenterKeys` : touche → liste ordonnée de verbes d'action. À l'appui,
// la première action légale de la liste est jouée. Une télécommande de présentation envoie
// les mêmes touches (flèches, Page suivante / précédente, « . » ou « b » pour l'écran noir),
// donc elle fonctionne sans réglage.
//
//   presenterKeys: { ArrowRight: ["start", "found", "next"], " ": ["start", "pause", "resume"] }
//
// Les touches tapées dans un champ de saisie, ou quand une boîte de dialogue est ouverte,
// sont ignorées.

const TYPING = new Set(["INPUT", "TEXTAREA", "SELECT"]);

// Normalise une touche : lettres en minuscules, pour que « P » et « p » se valent.
export const keyName = (key) => (key.length === 1 ? key.toLowerCase() : key);

// Choisit l'action à jouer pour une touche (fonction pure, testée sans navigateur).
export function pickAction(keys, legal, key) {
  const verbs = keys?.[keyName(key)];
  if (!verbs) return null;
  for (const verb of verbs) {
    const action = legal.find((a) => a.type.endsWith(`.${verb}`));
    if (action) return action;
  }
  return null;
}

// Un seul écouteur par page. target() renvoie { keys, legal, act } ou null.
export function listenPresenter(doc, target) {
  doc.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (TYPING.has(e.target?.tagName) || doc.querySelector?.("dialog[open]")) return;
    const t = target();
    if (!t) return;
    const action = pickAction(t.keys, t.legal, e.key);
    if (!action) return;
    e.preventDefault();
    // Le bouton qui avait le focus ne doit pas, en plus, recevoir l'appui (double action).
    doc.activeElement?.blur?.();
    t.act(action);
  });
}
