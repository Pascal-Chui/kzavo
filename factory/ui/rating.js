// Étoiles de victoire (1 à 5) : la qualité de la victoire, quel que soit le niveau de difficulté.
// On prend le premier signe que la partie donne, dans cet ordre :
// 1. les erreurs (Pendu, Frise, Groupes de mots, Sudoku et autres grilles) : aucune erreur = 5 ;
// 2. les essais (Mot mystère, Code secret, Plus ou moins) : trouver vite = 5 ;
// 3. l'écart de points avec le meilleur adversaire (jeux à score) : une large avance = 5 ;
// 4. le temps, comparé à la durée habituelle du jeu dans le catalogue : plus vite que prévu = 5 ;
// 5. sinon, 3 étoiles.
const clamp = (n) => Math.max(1, Math.min(5, Math.round(n)));

// Fonctions pures : testables sans navigateur.
export function starsFromErrors(errors, allowed) {
  if (errors <= 0) return 5;
  if (Number.isInteger(allowed) && allowed > 0) return clamp(5 - 4 * (errors / (allowed + 1)) - 0.5);
  return errors === 1 ? 4 : errors <= 3 ? 3 : errors <= 5 ? 2 : 1;
}
// Nombre d'essais avant de trouver : `good` essais ou moins = 5 étoiles, une étoile de moins
// tous les `step` essais de plus.
export const starsFromTries = (tries, good = 2, step = 1.5) => clamp(5 - Math.max(0, tries - good) / step);
export function starsFromMargin(mine, best) {
  if (mine <= 0 && best <= 0) return 3;
  const lead = (mine - best) / Math.max(Math.abs(mine), 1);
  return lead >= 0.5 ? 5 : lead >= 0.3 ? 4 : lead >= 0.12 ? 3 : lead > 0 ? 2 : 1;
}
// Temps en secondes ; time = [min, max] en minutes (catalogue du site).
export function starsFromTime(seconds, time) {
  if (!Array.isArray(time) || !(seconds > 0)) return null;
  const [lo, hi] = time.map((m) => m * 60);
  if (seconds <= lo) return 5;
  if (seconds <= (lo + hi) / 2) return 4;
  if (seconds <= hi) return 3;
  if (seconds <= hi * 1.5) return 2;
  return 1;
}

// Seuils d'essais selon la règle (bonne partie, et un essai de plus coûte combien).
const TRIES = { "rule.mystery-word": [2, 1], "rule.code-breaker": [4, 1.5], "rule.higher-lower": [5, 1.5] };

export function rateWin(view, winner, { seconds, time } = {}) {
  const modules = Object.values(view?.modules ?? {});
  for (const { data } of modules) {
    if (!data || typeof data !== "object") continue;
    const errors = [data.errors, data.mistakes].find((n) => Number.isInteger(n));
    // Grille en mode libre (aucune erreur comptée) : ce signe ne dit rien.
    if (errors !== undefined && !("allowed" in data && data.allowed === null)) return starsFromErrors(errors + (Number.isInteger(data.hintsUsed) ? data.hintsUsed : 0), data.allowed);
  }
  for (const { type, data } of modules) {
    if (Array.isArray(data?.tries)) {
      const [good, step] = TRIES[type] ?? [3, 1.5];
      return starsFromTries(data.tries.length, good, step);
    }
  }
  for (const { data } of modules) {
    const scores = data?.scores;
    if (!scores || typeof scores !== "object" || !(winner in scores)) continue;
    const others = Object.entries(scores).filter(([k]) => k !== winner).map(([, v]) => v);
    if (others.length) return starsFromMargin(scores[winner], Math.max(...others));
  }
  return starsFromTime(seconds, time) ?? 3;
}
