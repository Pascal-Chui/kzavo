// Jeux de mots (Pendu, Mot mystère, Anagrammes, Mots mêlés, Groupes de mots) : animations des
// lettres en relief. Le rendu redessine tout à chaque coup ; on garde ici l'état précédent de
// chaque zone pour animer seulement ce qui vient de changer : lettre tapée, essai révélé,
// lettre trouvée, mot trouvé. Sans `animate` (DOM simulé des tests) ou quand l'utilisateur
// limite les animations, rien ne bouge et le rendu reste synchrone.
import { EASE_OUT, MS } from "./motion.js";

const reducedMotion = () => Boolean(globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
const canAnimate = (node) => node && typeof node.animate === "function" && !reducedMotion();
const memory = new Map();
const POP = [{ transform: "scale(.6)", opacity: 0 }, { transform: "none", opacity: 1 }];
const FLIP_IN = [{ transform: "perspective(400px) rotateX(90deg)" }, { transform: "none" }];
const SHAKE = [{ transform: "none" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(-3px)" }, { transform: "none" }];

// Zone de saisie : la lettre qui vient d'être tapée apparaît en douceur.
export function animateDraft(key, slots, count) {
  const before = memory.get(key);
  memory.set(key, count);
  if (before === undefined || count <= before || !canAnimate(slots[count - 1])) return;
  slots[count - 1].animate(POP, { duration: MS.pose - 120, easing: EASE_OUT });
}

// Mot mystère : le nouvel essai se retourne case par case, comme on découvre une réponse.
export function animateTries(key, rows, count) {
  const before = memory.get(key);
  memory.set(key, count);
  const row = rows[count - 1];
  if (before === undefined || count !== before + 1 || !row || !canAnimate(row)) return;
  [...row.children].forEach((tile, i) => tile.animate(FLIP_IN, { duration: MS.flip * 2, delay: i * 140, easing: EASE_OUT, fill: "backwards" }));
}

// Lettres d'un mot à trouver (Pendu) : chaque lettre trouvée se retourne ; une erreur fait
// trembler le dessin.
export function animateWord(key, letters, pattern, errors, shakeNode) {
  const shown = pattern.map(Boolean);
  const before = memory.get(key);
  memory.set(key, { shown, errors, length: pattern.length });
  if (!before || before.length !== pattern.length || !canAnimate(letters[0])) return;
  let k = 0;
  shown.forEach((on, i) => { if (on && !before.shown[i]) letters[i].animate(FLIP_IN, { duration: MS.flip * 2, delay: k++ * 90, easing: EASE_OUT, fill: "backwards" }); });
  if (errors > before.errors && shakeNode) shakeNode.animate(SHAKE, { duration: MS.refused, easing: "ease-in-out" });
}

// Cases d'une grille qui viennent d'être trouvées (Mots mêlés) : elles se soulèvent l'une
// après l'autre, dans l'ordre du mot.
export function animateFound(key, cells, found) {
  const before = memory.get(key);
  memory.set(key, new Set(found));
  if (!before || !canAnimate(cells[0])) return;
  let k = 0;
  for (const i of found) {
    if (before.has(i) || !cells[i]) continue;
    cells[i].animate([{ transform: "none" }, { transform: "scale(1.18)", offset: 0.45 }, { transform: "none" }], { duration: MS.pose, delay: k++ * 60, easing: "ease-in-out" });
  }
}

// Groupes de mots : un groupe trouvé apparaît ; une proposition fausse fait trembler la grille.
export function animateGroups(key, bands, grid, mistakes) {
  const before = memory.get(key);
  memory.set(key, { found: bands.length, mistakes });
  if (!before || !canAnimate(grid)) return;
  if (bands.length > before.found) bands[bands.length - 1].animate(POP, { duration: MS.pose, easing: EASE_OUT });
  if (mistakes > before.mistakes) grid.animate(SHAKE, { duration: MS.refused, easing: "ease-in-out" });
}

// Anagrammes : le mot suivant arrive lettre par lettre.
export function animateKeys(key, keys, signature) {
  const before = memory.get(key);
  memory.set(key, signature);
  if (before === undefined || before === signature || !canAnimate(keys[0])) return;
  keys.forEach((node, i) => node.animate([{ transform: "translateY(-10px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: MS.pose, delay: i * 50, easing: EASE_OUT, fill: "backwards" }));
}

// Quiz : la nouvelle question arrive de la droite, ses réponses apparaissent l'une après
// l'autre ; la ligne qui donne la bonne réponse précédente rebondit si on avait juste,
// tremble si on s'était trompé.
export function animateQuestion(key, card, answers, note, index, verdict) {
  const before = memory.get(key);
  memory.set(key, index);
  if (before === undefined || before === index || !canAnimate(card)) return;
  card.animate([{ transform: "translateX(28px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: MS.slide, easing: EASE_OUT });
  answers.forEach((node, i) => node.animate(POP, { duration: MS.pose, delay: 120 + i * 70, easing: EASE_OUT, fill: "backwards" }));
  if (note && verdict === true) note.animate([{ transform: "none" }, { transform: "scale(1.06)", offset: 0.4 }, { transform: "none" }], { duration: MS.pose + 100, easing: "ease-in-out" });
  if (note && verdict === false) note.animate(SHAKE, { duration: MS.refused, easing: "ease-in-out" });
}

// Grilles de logique et morpion (Démineur, Sudoku, Calcudoku, Nonogramme, Morpion) : chaque
// case qui vient de changer (chiffre posé, case découverte, marque jouée) apparaît en douceur,
// les unes après les autres, dans l'ordre de la grille.
export function animateCells(key, nodes, signs) {
  const before = memory.get(key);
  memory.set(key, signs);
  if (!before || before.length !== signs.length || !canAnimate(nodes[0])) return;
  const changed = signs.map((s, i) => (s !== before[i] ? i : -1)).filter((i) => i >= 0);
  if (!changed.length || changed.length > 60) return;
  changed.forEach((i, k) => nodes[i].animate(POP, { duration: MS.pose - 80, delay: Math.min(k, 20) * 25, easing: EASE_OUT, fill: "backwards" }));
}

// Trait tracé (Pipopipette) : le nouveau trait se dessine de son début à sa fin.
export function animateStrokes(key, nodes, signs) {
  const before = memory.get(key);
  memory.set(key, signs);
  if (!before || before.length !== signs.length || !canAnimate(nodes[0])) return;
  signs.forEach((s, i) => {
    if (!s || s === before[i]) return;
    const across = nodes[i].classList.contains("h");
    nodes[i].animate([{ transform: across ? "scaleX(0)" : "scaleY(0)" }, { transform: "none" }], { duration: MS.slide, easing: EASE_OUT, fill: "backwards" });
  });
}

// Tas d'allumettes (Nim) : les allumettes prises se soulèvent et s'effacent au bout du tas.
export function animateTaken(key, rows, sizes, makeGhost) {
  const before = memory.get(key);
  memory.set(key, sizes);
  if (!before || before.length !== sizes.length || !canAnimate(rows[0])) return;
  sizes.forEach((size, heap) => {
    const gone = before[heap] - size;
    for (let k = 0; k < gone; k++) {
      const ghost = makeGhost();
      rows[heap].append(ghost);
      ghost.animate([{ transform: "none", opacity: 1 }, { transform: "translateY(-10px) rotate(-8deg)", opacity: 1, offset: 0.35 }, { transform: "translateY(-46px) rotate(-22deg)", opacity: 0 }], { duration: MS.vanish + 120, delay: k * 60, easing: EASE_OUT, fill: "both" }).onfinish = () => ghost.remove();
    }
  });
}
