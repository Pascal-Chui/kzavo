// Rythme commun des animations des plateaux (pierres, pièces, cartes, gemmes) : assez lent
// pour qu'on suive chaque coup des yeux, avec des courbes douces, sans départ ni arrêt sec.
export const EASE = "cubic-bezier(.45,.05,.25,1)"; // glissement : démarre et se pose en douceur
export const EASE_OUT = "cubic-bezier(.22,1,.36,1)"; // apparition : arrive vite, se pose lentement
export const EASE_IN = "cubic-bezier(.5,0,.75,.35)"; // disparition, chute
export const MS = {
  slide: 420, // une case ; chaque case de plus ajoute `step`
  swap: 380, // gemmes : deux pierres qui échangent leur place
  step: 45,
  pose: 380, // pierre ou jeton posé
  flip: 230, // demi-retournement (une face se ferme, l'autre s'ouvre)
  vanish: 420, // pièce prise ou alignée : gonfle un peu, puis s'efface
  fall: 380, // chute ; chaque case de plus ajoute `fallStep`
  fallStep: 70,
  refused: 560,
};
// Pièce qui disparaît : elle gonfle légèrement, puis rétrécit en s'effaçant.
export const VANISH = [{ transform: "scale(1)", opacity: 1 }, { transform: "scale(1.12)", opacity: 1, offset: 0.35 }, { transform: "scale(.35)", opacity: 0 }];
