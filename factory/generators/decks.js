// Paquets de cartes générés (vague 5) : jeu de 52 cartes, cartes à symboles d'un plan
// projectif (deux cartes ont toujours exactement un symbole en commun), cartes formes et
// couleurs. Fonctions pures : tout l'aléatoire passe par le générateur `rng` de la partie.
const SUITS = ["S", "H", "D", "C"];
const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

// 52 cartes { id, suit, rank, value } ; value : 2 … 14 (l'as est fort) si aceHigh, sinon 1 … 13.
export function standardDeck(rng, { aceHigh = false } = {}) {
  const cards = SUITS.flatMap((suit) => RANKS.map((rank, i) => ({ suit, rank, value: aceHigh && i === 0 ? 14 : i + 1 })));
  return rng.shuffle(cards).map((card, i) => ({ id: `c${i}`, ...card }));
}

// Distribue `cards` une par une entre `players` (le reste éventuel va aux premiers).
export function dealRound(cards, players) {
  const hands = Object.fromEntries(players.map((p) => [p, []]));
  cards.forEach((card, i) => hands[players[i % players.length]].push(card));
  return hands;
}

const isPrime = (n) => n >= 2 && Array.from({ length: n - 2 }, (_, i) => i + 2).every((d) => n % d !== 0);

// Plan projectif d'ordre n (n premier) : n² + n + 1 cartes de n + 1 symboles, numérotés
// 0 … n² + n. Deux cartes quelconques partagent exactement un symbole.
export function projectivePlane(n) {
  if (!isPrime(n)) throw new Error("L'ordre du plan projectif doit être un nombre premier."); // message développeur
  const cards = [];
  // Droites y = m·x + b (points (x, y) numérotés x·n + y), plus le point à l'infini de pente m.
  for (let m = 0; m < n; m++) {
    for (let b = 0; b < n; b++) {
      const card = [];
      for (let x = 0; x < n; x++) card.push(x * n + ((m * x + b) % n));
      card.push(n * n + m);
      cards.push(card);
    }
  }
  // Droites verticales x = c, plus le point à l'infini vertical.
  for (let c = 0; c < n; c++) {
    const card = [];
    for (let y = 0; y < n; y++) card.push(c * n + y);
    card.push(n * n + n);
    cards.push(card);
  }
  // Droite à l'infini.
  cards.push(Array.from({ length: n + 1 }, (_, i) => n * n + i));
  return cards;
}

// Cartes à symboles mélangées : { id, symbols: [indices], turns: [angles], sizes: [tailles] }.
// La disposition (angle, taille) est tirée une fois pour toutes, pour que l'affichage soit stable.
export function symbolDeck(rng, order) {
  return rng.shuffle(projectivePlane(order)).map((symbols, i) => ({
    id: `s${i}`,
    symbols: rng.shuffle(symbols),
    turns: symbols.map(() => rng.int(0, 7) * 45),
    sizes: symbols.map(() => rng.int(0, 2)),
  }));
}

export const commonSymbol = (a, b) => a.symbols.find((s) => b.symbols.includes(s));

// Cartes formes × couleurs (copies de chaque), plus des cartes spéciales :
// { id, shape, color } ou { id, special }.
export function shapeDeck(rng, { shapes, colors, copies = 1, specials = {} }) {
  const cards = [];
  for (let k = 0; k < copies; k++) for (let s = 0; s < shapes; s++) for (let c = 0; c < colors; c++) cards.push({ shape: s, color: c });
  for (const [special, count] of Object.entries(specials)) for (let k = 0; k < count; k++) cards.push({ special });
  return rng.shuffle(cards).map((card, i) => ({ id: `t${i}`, ...card }));
}
