// Dictionnaire des composants génériques identifiés en décomposant les 100 jeux.
// statut : "v1" = livré dans factory/ (module indiqué), "prevu" = feuille de route.
// auto   : ajouté automatiquement à un jeu (voir catalogue.mjs).

export const components = {
  T:   { nom: "Gestion des tours", statut: "v1", module: "components/turns.js" },
  R:   { nom: "Manches et phases", statut: "prevu" },
  G:   { nom: "Grille et cases", statut: "v1", module: "components/grid.js" },
  P:   { nom: "Plateau-parcours (graphe de cases)", statut: "prevu" },
  PC:  { nom: "Pièces et propriétaires", statut: "v1", module: "components/board.js", note: "pièces typées (valeur, roi, promotion) dans board ; marques de joueur dans grid" },
  MV:  { nom: "Déplacements déclaratifs", statut: "v1", module: "components/board.js" },
  PL:  { nom: "Placement sur une case", statut: "v1", module: "components/grid.js" },
  PAT: { nom: "Détection d'alignements et de motifs", statut: "v1", module: "components/grid.js" },
  CD:  { nom: "Cartes : paquet, zones, mains", statut: "v1", module: "components/cards.js" },
  SH:  { nom: "Mélange et distribution", statut: "v1", module: "components/cards.js" },
  HID: { nom: "Information cachée (vue par joueur)", statut: "v1", module: "engine/engine.js (view)" },
  DI:  { nom: "Dés", statut: "v1", module: "components/dice.js" },
  TM:  { nom: "Chronomètre", statut: "v1", module: "components/timer.js" },
  SC:  { nom: "Score", statut: "v1", module: "components/score.js" },
  Q:   { nom: "Questions et contenus", statut: "v1", module: "components/questions.js" },
  IN:  { nom: "Saisie et vérification de réponse", statut: "v1", module: "components/entry.js", note: "choix multiple (questions) et clavier à l'écran : lettres, chiffres, couleurs, tuiles (entry, vague 2)" },
  TE:  { nom: "Équipes", statut: "v1", module: "components/teams.js" },
  V:   { nom: "Conditions de victoire", statut: "v1", module: "components/victory.js", auto: true },
  RNG: { nom: "Génération aléatoire reproductible", statut: "v1", module: "engine/rng.js", auto: true },
  SV:  { nom: "Sauvegarde et rejeu", statut: "v1", module: "engine/engine.js (serialize/restore)", auto: true },
  NET: { nom: "Synchronisation multijoueur", statut: "v1", module: "engine/sync.js", auto: true, note: "v1 : fondation déterministe (lockstep) ; vague 5 : salles hôte + téléphones (net/room.js), transport local, transport Supabase prêt mais désactivé ; serveur faisant autorité prévu" },
  DF:  { nom: "Niveaux de difficulté", statut: "v1", module: "factory/factory.js" },
  AI:  { nom: "IA adverse", statut: "v1", module: "components/ai.js" },
  W:   { nom: "Dictionnaire et validation de mots", statut: "v1", module: "components/words.js", note: "vague 2 : banques par thème propres à chaque langue et mots perso des joueurs ; pas encore de dictionnaire complet pour valider n'importe quel mot" },
  VO:  { nom: "Vote", statut: "prevu" },
  RO:  { nom: "Rôles secrets", statut: "prevu" },
  DR:  { nom: "Dessin libre", statut: "prevu" },
  GEN: { nom: "Générateur de grilles et d'énigmes", statut: "v1", module: "generators/index.js (et boards.js, logic.js, numbers.js, decks.js)", note: "vague 2 : calculs, suites, codes, mines, taquin, mots mêlés ; vague 3 : plateaux ; vague 4 : sudoku, calcudoku, nonogramme, chemins, déduction, tirages de nombres ; vague 5 : paquets de cartes, plan projectif, formes" },
  RT:  { nom: "Temps réel et réflexes", statut: "v1", module: "components/realtime.js", note: "vague 5 : tops d'horloge rapprochés, IA à temps de réaction déterministe ; salles en direct (net/room.js) : QR code, lien ou code, jusqu'à 100 joueurs" },
  BID: { nom: "Enchères et mises", statut: "prevu" },
  TR:  { nom: "Plis", statut: "prevu" },
  MLD: { nom: "Combinaisons (suites, brelans…)", statut: "prevu" },
  MED: { nom: "Médias (images, sons)", statut: "prevu" },
};

// Composants ajoutés automatiquement à chaque jeu du catalogue.
export function withAutoComponents(game) {
  const set = new Set(game.comps);
  set.add("V");
  set.add("SV");
  if (["CD", "SH", "DI", "GEN", "Q"].some((c) => set.has(c)) || set.has("AI")) set.add("RNG");
  if (game.modes.includes("E")) set.add("NET");
  if (set.has("CD")) set.add("SH");
  return [...set];
}
