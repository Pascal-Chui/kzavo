// Fête de victoire : dix célébrations différentes, tirées au hasard (jamais deux fois de suite
// la même), d'environ 7 secondes. Ballons, confettis et billes ont la même matière brillante que
// les billes de Code secret : ce sont des images SVG (play/celebrate/, play/marbles/), que les
// modes sombres ne recolorent pas. Purement décoratif : aria-hidden, aucun clic intercepté,
// retiré à la fin ; rien si l'utilisateur limite les animations.
const COLORS = ["red", "blue", "green", "yellow", "purple", "orange"];
const ART = {
  balloon: (c) => new URL("../play/celebrate/balloon-" + c + ".svg", import.meta.url).href,
  confetti: (c) => new URL("../play/celebrate/confetti-" + c + ".svg", import.meta.url).href,
  marble: (c) => new URL("../play/marbles/" + c + ".svg", import.meta.url).href,
};
let lastVariant = -1;

export function celebrate({ root = document.body, random = Math.random, reduced = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches, variant } = {}) {
  if (reduced || !root) return null;
  root.querySelector(".kz-party")?.remove();
  const layer = document.createElement("div");
  layer.className = "kz-party";
  layer.setAttribute("aria-hidden", "true");
  root.append(layer);

  const W = innerWidth, H = innerHeight, small = W < 600;
  const rnd = (a, b) => a + (b - a) * random();
  const color = () => COLORS[Math.floor(random() * COLORS.length)];
  const many = (n) => Math.round(small ? n * 0.6 : n);
  let end = 0;

  // Une pièce suit une liste de positions [x, y, rotation, opacité] ; l'animation finit en fondu.
  function piece(kind, c, size, points, { delay = 0, duration = 3000, easing = "linear" } = {}) {
    const img = document.createElement("img");
    img.src = ART[kind](c);
    img.alt = "";
    img.className = "kz-party-" + kind;
    img.style.width = size + "px";
    layer.append(img);
    const frames = points.map(([x, y, r = 0, o = 1]) => ({ transform: "translate(" + x + "px," + y + "px) rotate(" + r + "deg)", opacity: o }));
    img.animate(frames, { delay, duration, easing, fill: "both" });
    end = Math.max(end, delay + duration);
  }

  // ── Effets de base ──
  const rain = (n, { kind = "confetti", from = 0, span = 3000, slow = 1 } = {}) => {
    for (let i = 0; i < many(n); i++) {
      const x = rnd(0, W), drift = rnd(-0.12, 0.12) * W, spin = rnd(-720, 720);
      const size = kind === "marble" ? rnd(18, 30) : rnd(8, 14);
      piece(kind, color(), size, [[x, -40, 0, 0], [x + drift * 0.3, H * 0.1, spin * 0.1], [x + drift, H + 40, spin, 0.9]],
        { delay: from + rnd(0, span), duration: rnd(2600, 3600) * slow, easing: "cubic-bezier(.3,.2,.6,1)" });
    }
  };
  const balloons = (n, { from = 0, span = 1500, order = false } = {}) => {
    for (let i = 0; i < many(n); i++) {
      const x = order ? ((i + rnd(0.2, 0.8)) / many(n)) * (W - 60) : rnd(0, W - 60), sway = rnd(-0.06, 0.06) * W;
      piece("balloon", COLORS[i % COLORS.length], rnd(small ? 46 : 58, small ? 70 : 96),
        [[x, H + 40, 0, 0], [x + sway, H * 0.55, 5], [x - sway * 0.5, H * 0.1, -4], [x + sway * 0.3, -160, 3, 0]],
        { delay: from + (order ? (i / many(n)) * span : rnd(0, span)), duration: rnd(4200, 5600), easing: "cubic-bezier(.35,.1,.5,1)" });
    }
  };
  // Explosion depuis un point, puis retombée.
  const burst = (cx, cy, n, { from = 0, kind = "confetti", power = 1 } = {}) => {
    for (let i = 0; i < many(n); i++) {
      const a = rnd(0, Math.PI * 2), r = rnd(0.12, 0.3) * Math.min(W, H) * power, spin = rnd(-540, 540);
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      piece(kind, color(), kind === "marble" ? rnd(14, 24) : rnd(8, 14),
        [[cx, cy, 0, 0], [x, y, spin * 0.3], [x + rnd(-30, 30), y + H * 0.45, spin, 0]],
        { delay: from + rnd(0, 120), duration: rnd(2400, 3200), easing: "cubic-bezier(.15,.7,.4,1)" });
    }
  };
  // Canon depuis un coin du bas : jet vers le haut et le centre, puis chute.
  const cannon = (side, n, { from = 0 } = {}) => {
    const x0 = side === "left" ? -10 : W + 10, dir = side === "left" ? 1 : -1;
    for (let i = 0; i < many(n); i++) {
      const reach = rnd(0.25, 0.7) * W, peak = rnd(0.15, 0.55) * H, spin = rnd(-720, 720);
      piece("confetti", color(), rnd(8, 14),
        [[x0, H, 0, 0], [x0 + dir * reach * 0.6, peak, spin * 0.4], [x0 + dir * reach, H + 40, spin, 0.8]],
        { delay: from + rnd(0, 500), duration: rnd(2800, 3600), easing: "cubic-bezier(.2,.6,.5,1)" });
    }
  };
  // Fontaine au centre du bas.
  const fountain = (n, { from = 0, span = 2500, kind = "confetti" } = {}) => {
    for (let i = 0; i < many(n); i++) {
      const x0 = W / 2, dx = rnd(-0.4, 0.4) * W, peak = rnd(0.08, 0.4) * H, spin = rnd(-600, 600);
      piece(kind, color(), kind === "marble" ? rnd(14, 22) : rnd(8, 13),
        [[x0, H + 20, 0, 0], [x0 + dx * 0.55, peak, spin * 0.4], [x0 + dx, H + 40, spin, 0.8]],
        { delay: from + rnd(0, span), duration: rnd(2600, 3400), easing: "cubic-bezier(.2,.6,.5,1)" });
    }
  };
  // Billes qui tombent et rebondissent sur le bas de l'écran.
  const bounce = (n, { from = 0, span = 2500 } = {}) => {
    for (let i = 0; i < many(n); i++) {
      const size = rnd(22, 36), x = rnd(0, W - size), floor = H - size - 6, dx = rnd(-60, 60);
      piece("marble", color(), size,
        [[x, -60, 0, 1], [x + dx * 0.4, floor, 90], [x + dx * 0.6, floor - H * 0.22, 140], [x + dx * 0.8, floor, 200], [x + dx * 0.9, floor - H * 0.07, 230], [x + dx, floor, 260, 0]],
        { delay: from + rnd(0, span), duration: rnd(2600, 3400), easing: "ease-in" });
    }
  };
  const fireworks = (count, { from = 0, kind = "confetti" } = {}) => {
    for (let k = 0; k < count; k++) burst(rnd(0.15, 0.85) * W, rnd(0.15, 0.5) * H, 26, { from: from + k * 650, kind });
  };

  // ── Les dix célébrations ──
  const VARIANTS = [
    () => { balloons(11); rain(90, { span: 3500 }); },                                            // ballons et pluie
    () => { cannon("left", 70); cannon("right", 70); cannon("left", 50, { from: 2200 }); cannon("right", 50, { from: 2200 }); }, // canons
    () => { fireworks(6); },                                                                     // feu d'artifice
    () => { balloons(14, { order: true, span: 2400 }); rain(40, { from: 1200, span: 3000 }); },   // vague de ballons
    () => { rain(160, { span: 4500, slow: 1.35 }); },                                            // averse lente
    () => { cannon("left", 60); cannon("right", 60); balloons(8, { from: 900 }); },               // canons et ballons
    () => { fountain(110, { span: 3500 }); },                                                    // fontaine
    () => { bounce(36, { span: 3200 }); rain(40, { span: 3000 }); },                             // billes qui rebondissent
    () => { burst(W / 2, H * 0.4, 70, { power: 1.6 }); fireworks(4, { from: 1300, kind: "marble" }); }, // grande explosion
    () => { fountain(60, { span: 2500, kind: "marble" }); balloons(10, { from: 600, span: 2000 }); rain(50, { from: 1500, span: 2500 }); }, // tout ensemble
  ];
  let pick = Number.isInteger(variant) ? variant % VARIANTS.length : Math.floor(random() * VARIANTS.length);
  if (!Number.isInteger(variant) && pick === lastVariant) pick = (pick + 1 + Math.floor(random() * (VARIANTS.length - 1))) % VARIANTS.length;
  lastVariant = pick;
  VARIANTS[pick]();
  layer.dataset.variant = String(pick);
  setTimeout(() => layer.remove(), end + 300);
  return layer;
}
