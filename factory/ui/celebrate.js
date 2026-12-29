// Fête de victoire : ballons qui montent et confettis qui tombent, dans la même matière
// brillante que les billes de Code secret. Les pièces sont des images SVG (play/celebrate/),
// que les modes sombres des navigateurs ne recolorent pas. Purement décoratif : aria-hidden,
// aucun clic intercepté, retiré après l'animation ; rien si l'utilisateur limite les animations.
const COLORS = ["red", "blue", "green", "yellow", "purple", "orange"];
const BASE = new URL("../play/celebrate/", import.meta.url);
const DURATION = 4200;

const pick = (list, random) => list[Math.floor(random() * list.length)];
const between = (a, b, random) => a + (b - a) * random();

export function celebrate({ root = document.body, random = Math.random, reduced = matchMedia?.("(prefers-reduced-motion: reduce)").matches } = {}) {
  if (reduced || !root) return null;
  root.querySelector(".kz-party")?.remove();
  const layer = document.createElement("div");
  layer.className = "kz-party";
  layer.setAttribute("aria-hidden", "true");
  const small = innerWidth < 600;
  const piece = (kind, color, styles) => {
    const img = document.createElement("img");
    img.src = new URL(kind + "-" + color + ".svg", BASE).href;
    img.alt = "";
    img.className = "kz-party-" + kind;
    for (const [k, v] of Object.entries(styles)) img.style.setProperty(k, v);
    layer.append(img);
  };
  const balloons = small ? 7 : 11;
  for (let i = 0; i < balloons; i++) {
    // Répartis sur toute la largeur, avec un léger décalage au hasard.
    piece("balloon", COLORS[i % COLORS.length], {
      "--x": Math.min(92, ((i + between(.1, .9, random)) / balloons) * 94).toFixed(1) + "vw",
      "--sway": between(-6, 6, random).toFixed(1) + "vw",
      "--size": between(small ? 48 : 60, small ? 68 : 92, random).toFixed(0) + "px",
      "--delay": between(0, 900, random).toFixed(0) + "ms",
      "--dur": between(2600, 3400, random).toFixed(0) + "ms",
    });
  }
  for (let i = 0; i < (small ? 44 : 80); i++) {
    piece("confetti", pick(COLORS, random), {
      "--x": between(0, 100, random).toFixed(1) + "vw",
      "--drift": between(-12, 12, random).toFixed(1) + "vw",
      "--spin": between(-720, 720, random).toFixed(0) + "deg",
      "--size": between(8, 14, random).toFixed(0) + "px",
      "--delay": between(0, 1200, random).toFixed(0) + "ms",
      "--dur": between(2200, 3200, random).toFixed(0) + "ms",
    });
  }
  root.append(layer);
  setTimeout(() => layer.remove(), DURATION + 400);
  return layer;
}
