// Formes des cartes de Duel des formes, dessinées en SVG (couleur de la carte par currentColor).
// Jamais des caractères Unicode : ★ ✦ ♥ s'affichent en emoji ou en symbole décoratif selon l'appareil.
// L'ordre suit SHAPES de symbols.js (rond, triangle, carré, losange, étoile, croix, pentagone,
// cœur, lune, fleur, hexagone, étoile à quatre branches) ; SPECIAL est la carte « duel ».
const SVG_NS = "http://www.w3.org/2000/svg";
export const SHAPE_PARTS = [
  [["circle", { cx: 50, cy: 50, r: 42 }]],
  [["path", { d: "M50 8 L94 88 L6 88Z" }]],
  [["rect", { x: 12, y: 12, width: 76, height: 76, rx: 6 }]],
  [["path", { d: "M50 4 L96 50 L50 96 L4 50Z" }]],
  [["path", { d: "M50.0 4.0 L61.2 34.6 L93.7 35.8 L68.1 55.9 L77.0 87.2 L50.0 69.0 L23.0 87.2 L31.9 55.9 L6.3 35.8 L38.8 34.6Z" }]],
  [["path", { d: "M37 8h26v29h29v26H63v29H37V63H8V37h29Z" }]],
  [["path", { d: "M50.0 4.0 L93.7 35.8 L77.0 87.2 L23.0 87.2 L6.3 35.8Z" }]],
  [["path", { d: "M50 90 C20 68 5 52 5 32 C5 17 17 7 30 7 C40 7 46 13 50 20 C54 13 60 7 70 7 C83 7 95 17 95 32 C95 52 80 68 50 90Z" }]],
  [["path", { d: "M60 6 A44 44 0 1 0 94 70 A36 36 0 1 1 60 6Z" }]],
  [["circle", { cx: 50.0, cy: 25.0, r: 17 }], ["circle", { cx: 71.7, cy: 37.5, r: 17 }], ["circle", { cx: 71.7, cy: 62.5, r: 17 }], ["circle", { cx: 50.0, cy: 75.0, r: 17 }], ["circle", { cx: 28.3, cy: 62.5, r: 17 }], ["circle", { cx: 28.3, cy: 37.5, r: 17 }], ["circle", { cx: 50, cy: 50, r: 18 }]],
  [["path", { d: "M96.0 50.0 L73.0 89.8 L27.0 89.8 L4.0 50.0 L27.0 10.2 L73.0 10.2Z" }]],
  [["path", { d: "M50 4 L61 39 L96 50 L61 61 L50 96 L39 61 L4 50 L39 39Z" }]],
];
const SPECIAL = [["path", { d: "M50.0 3.0 L58.4 29.7 L83.2 16.8 L70.3 41.6 L97.0 50.0 L70.3 58.4 L83.2 83.2 L58.4 70.3 L50.0 97.0 L41.6 70.3 L16.8 83.2 L29.7 58.4 L3.0 50.0 L29.7 41.6 L16.8 16.8 L41.6 29.7Z" }]];

export function shapeSvg(card) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("class", "kz-shape-art");
  svg.setAttribute("aria-hidden", "true");
  for (const [tag, attrs] of card.special ? SPECIAL : SHAPE_PARTS[card.shape] ?? SHAPE_PARTS[0]) {
    const part = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) part.setAttribute(k, String(v));
    part.setAttribute("fill", "currentColor");
    svg.append(part);
  }
  return svg;
}
