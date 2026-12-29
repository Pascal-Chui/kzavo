// Ajuste la zone de jeu à la place disponible (voir library/components/capability-stage-fit.json).
//
// - stageHeight() : hauteur disponible pour le plateau, d'après la taille réelle de la
//   fenêtre (visualViewport quand il existe : clavier, barres du navigateur mobile).
// - fitBoard() : agrandit les plateaux (grilles) à toute la largeur, puis les réduit juste
//   assez pour que le tout tienne dans cette hauteur, en gardant les cases carrées.
// Le résultat est aussi exposé en CSS : --stage-h (hauteur disponible, en px), utilisée par
// les diapositives, les gros boutons et les cartes rondes.

const FIT_TARGETS = ".kz-grid, .kz-dots";

export function viewportHeight() {
  const vv = globalThis.visualViewport;
  return Math.round(vv?.height || globalThis.innerHeight || 800);
}

// Hauteur disponible pour `board` : en plein écran, sa propre hauteur ; sinon, de son haut
// (position dans la page) jusqu'au bas de la fenêtre, avec un plancher pour les petits écrans.
export function stageHeight(board, { immersive = false, reserve = 16, floor = 0.55 } = {}) {
  const vh = viewportHeight();
  if (immersive) return Math.max(160, Math.floor(board.clientHeight));
  const top = board.getBoundingClientRect().top + (globalThis.scrollY || 0);
  return Math.max(Math.round(vh * floor), Math.floor(vh - top - reserve));
}

// Calcule la largeur maximale de chaque grille. Pur calcul, testé sans navigateur.
// grids : [{ width, height, cols }] mesurés à pleine largeur ; overflow : px en trop.
export function shrinkWidths(grids, overflow, { minCell = 18 } = {}) {
  const total = grids.reduce((sum, g) => sum + g.height, 0);
  if (overflow <= 1 || total <= 0) return grids.map((g) => g.width);
  const scale = Math.max(0.12, (total - overflow) / total);
  return grids.map((g) => Math.max(g.cols * minCell, Math.floor(g.width * scale)));
}

// Réduction uniforme du reste (cartes, claviers, listes) quand les grilles ne suffisent pas :
// seulement en plein écran, où rien ne doit défiler. Plancher : 50 %.
// fixed : hauteur qui ne rétrécit pas (espaces entre les blocs).
export const zoomFor = (content, height, { fixed = 0, floor = 0.5 } = {}) => (content <= height + 1 ? 1 : Math.max(floor, Math.floor(((height - fixed) / Math.max(1, content - fixed)) * 100) / 100));

// widths : largeurs déjà calculées pour cette partie et cette taille de fenêtre. On les
// réapplique telles quelles, pour que le plateau ne grandisse ni ne rétrécisse d'un coup à
// l'autre quand une ligne de texte apparaît ou disparaît sous la grille. Renvoie les largeurs.
export function fitBoard(board, height, { minCell = 18, shrinkAll = false, widths = null } = {}) {
  board.style.setProperty("--stage-h", `${height}px`);
  const grids = [...board.querySelectorAll(FIT_TARGETS)];
  for (const child of board.children) child.style.zoom = "";
  if (widths && widths.length === grids.length) grids.forEach((g, i) => { g.style.maxWidth = widths[i]; });
  else {
    for (const g of grids) g.style.maxWidth = "";
    shrinkGrids(board, grids, height, minCell);
  }
  const result = grids.map((g) => g.style.maxWidth);
  if (!shrinkAll) return result;
  const gap = parseFloat(getComputedStyle(board).rowGap) || 0;
  const fixed = gap * Math.max(0, board.children.length - 1);
  for (let pass = 0; pass < 3; pass++) {
    const zoom = zoomFor(board.scrollHeight, height, { fixed });
    if (zoom === 1) break;
    for (const child of board.children) child.style.zoom = String((Number(child.style.zoom) || 1) * zoom);
  }
  return result;
}

function shrinkGrids(board, grids, height, minCell) {
  if (!grids.length) return;
  // Deux passes : une grille plus étroite peut changer le retour à la ligne du reste.
  for (let pass = 0; pass < 3; pass++) {
    const overflow = board.scrollHeight - height;
    if (overflow <= 1) break;
    const sizes = grids.map((g) => {
      const box = g.getBoundingClientRect();
      return { width: box.width, height: box.height, cols: Number(g.style.getPropertyValue("--cols")) || 1 };
    });
    const widths = shrinkWidths(sizes, overflow, { minCell });
    grids.forEach((g, i) => { g.style.maxWidth = `${widths[i]}px`; });
  }
}

// Recalcule à chaque changement de taille, d'orientation ou de plein écran.
export function watchResize(callback) {
  let frame = 0;
  const run = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(callback);
  };
  globalThis.addEventListener("resize", run);
  globalThis.addEventListener("orientationchange", run);
  globalThis.visualViewport?.addEventListener("resize", run);
  document.addEventListener("fullscreenchange", run);
  return run;
}
