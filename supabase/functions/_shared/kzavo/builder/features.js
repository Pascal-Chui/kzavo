// Copie générée par factory/scripts/build-edge.mjs depuis factory/ : ne pas modifier ici.
// Vocabulaire des fonctionnalités de jeu : identifiants stables, indépendants de la langue.
// Les manifestes de composants déclarent les fonctionnalités qu'ils fournissent ; l'analyse
// d'une description produit une liste de fonctionnalités ; la fabrique les relie.
// Noms affichés : clés « feature.<id> » des catalogues (factory/locales).
//
// group : mechanic (mécanique), win (condition de fin), capability (service du moteur,
// toujours disponible). Une fonctionnalité qu'aucun composant ne fournit est « manquante » :
// la fabrique propose alors un nouveau composant, soumis à validation humaine.
export const FEATURES = {
  "turns": { group: "mechanic" },
  "simultaneous": { group: "mechanic" },
  "teams": { group: "mechanic" },
  "board.grid": { group: "mechanic" },
  "board.track": { group: "mechanic" },
  "board.loop": { group: "mechanic" },
  "gravity": { group: "mechanic" },
  "alignment": { group: "mechanic" },
  "pawns": { group: "mechanic" },
  "dice": { group: "mechanic" },
  "dice.choose": { group: "mechanic" },
  "cards.deck": { group: "mechanic" },
  "cards.hand": { group: "mechanic" },
  "cards.memory": { group: "mechanic" },
  "inventory": { group: "mechanic" },
  "score": { group: "mechanic" },
  "timer": { group: "mechanic" },
  "questions.bank": { group: "mechanic" },
  "questions.generated": { group: "mechanic" },
  "questions.clues": { group: "mechanic" },
  "words": { group: "mechanic" },
  "entry.keyboard": { group: "mechanic" },
  "push-your-luck": { group: "mechanic" },
  "hidden-role": { group: "mechanic" },
  "hangman": { group: "mechanic" },
  "mystery-word": { group: "mechanic" },
  "anagram": { group: "mechanic" },
  "word-search": { group: "mechanic" },
  "minesweeper": { group: "mechanic" },
  "sliding": { group: "mechanic" },
  "code-breaker": { group: "mechanic" },
  "higher-lower": { group: "mechanic" },
  "shedding": { group: "mechanic" },
  "clue-rounds": { group: "mechanic" },
  "random.layout": { group: "mechanic" },
  // Fonctionnalités reconnues mais qu'aucun composant ne fournit encore (feuille de route).
  "movement.pieces": { group: "mechanic" },
  "capture": { group: "mechanic" },
  "bidding": { group: "mechanic" },
  "tricks": { group: "mechanic" },
  "drawing": { group: "mechanic" },
  "realtime": { group: "mechanic" },
  "media": { group: "mechanic" },
  "trading": { group: "mechanic" },
  "board.hex": { group: "mechanic" },
  // Conditions de fin.
  "win.line": { group: "win" },
  "win.boardFull": { group: "win" },
  "win.score": { group: "win" },
  "win.track": { group: "win" },
  "win.items": { group: "win" },
  "win.rounds": { group: "win" },
  "win.emptyHand": { group: "win" },
  "win.questions": { group: "win" },
  "win.rule": { group: "win" },
  // Services du moteur, fournis à tous les jeux.
  "players": { group: "capability" },
  "events": { group: "capability" },
  "save": { group: "capability" },
  "difficulty": { group: "capability" },
  "ai.opponent": { group: "capability" },
  "generators": { group: "capability" },
};

export const FEATURE_IDS = Object.keys(FEATURES);
export const isFeature = (id) => Object.hasOwn(FEATURES, id);
