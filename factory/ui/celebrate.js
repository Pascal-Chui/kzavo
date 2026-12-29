// Fête de victoire : une carte « Tu as gagné ! » avec un trophée qui sort en rebondissant et des
// étoiles qui sautent autour, puis des confettis de papier et parfois des ballons.
// - Confettis : de fins morceaux de papier plats (rectangles, bandes, ronds), couleur unie, un
//   peu translucides. Ils ne sont pas dessinés en relief : c'est leur rotation en 3D qui les
//   fait miroiter, comme du vrai papier qui tourne sur lui-même en tombant.
// - Mouvement : chaque confetti est simulé une fois, au départ, avec la physique d'un morceau de
//   papier. Il part groupé avec les autres (le paquet du canon fend l'air), puis l'air le freine
//   fort : il descend ensuite lentement, à sa vitesse limite, en se balançant et en culbutant.
//   La trajectoire calculée devient les images clés d'une animation (Web Animations).
// - Ballons : poussée vers le haut, vitesse limite, balancement et inclinaison qui suit le
//   balancement. Images SVG (play/celebrate/), que les modes sombres ne recolorent pas.
// Purement décoratif : aria-hidden, aucun clic intercepté, retiré à la fin ; rien si
// l'utilisateur limite les animations. Le titre de la carte vient des locales (play.js).
const PAPER = ["#e8434f", "#2f7fd6", "#f2b21b", "#2ca35c", "#8a4fd1", "#f07a2b", "#ef6aa8", "#19a7b8"];
const BALLOONS = ["red", "blue", "green", "yellow", "purple", "orange"];
const ART = (name) => new URL("../play/celebrate/" + name + ".svg", import.meta.url).href;
const DT = 1 / 30, SUB = 20, G = 1600; // pas d'une image clé (s), sous-pas de calcul, pesanteur (px/s²)
let lastVariant = -1;

export function celebrate({ root = document.body, random = Math.random, reduced = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches, variant, title = "" } = {}) {
  if (reduced || !root) return null;
  root.querySelector(".kz-party")?.remove();
  const layer = document.createElement("div");
  layer.className = "kz-party";
  layer.setAttribute("aria-hidden", "true");
  root.append(layer);

  const W = innerWidth, H = innerHeight, small = W < 600;
  const rnd = (a, b) => a + (b - a) * random();
  const pickOne = (list) => list[Math.floor(random() * list.length)];
  const many = (n) => Math.round(small ? n * 0.55 : n);
  let end = 0;
  const run = (node, frames, options) => {
    node.animate(frames, { fill: "both", ...options });
    end = Math.max(end, (options.delay ?? 0) + options.duration);
  };

  // ── Confettis de papier ──
  // Traînée proportionnelle au carré de la vitesse : vitesse limite vt = racine(G / c), de 75 px/s
  // pour une bande à 130 px/s pour un rond. `calm` : le papier part déjà freiné (pluie d'en haut).
  function paper(x0, y0, vx, vy, { delay = 0, calm = false } = {}) {
    const shape = random() < 0.6 ? "rect" : random() < 0.6 ? "strip" : "dot";
    const node = document.createElement("i");
    node.className = "kz-paper " + shape;
    node.style.background = pickOne(PAPER);
    const w = shape === "strip" ? rnd(4, 5) : shape === "dot" ? rnd(7, 9) : rnd(7, 10);
    node.style.width = w + "px";
    node.style.height = (shape === "strip" ? rnd(16, 22) : shape === "dot" ? w : w * rnd(1.4, 1.9)) + "px";
    layer.append(node);
    const vt = shape === "dot" ? 130 : shape === "strip" ? 75 : 95, c = G / (vt * vt);
    const swayAmp = rnd(16, 42), swayFreq = rnd(0.9, 1.9), phase = rnd(0, Math.PI * 2);
    const flip = rnd(1.4, 3.2) * (random() < 0.5 ? -1 : 1), turn = rnd(-200, 200), tilt = rnd(-40, 40);
    let x = x0, y = y0, t = 0;
    const frames = [];
    while (t < 7 && y < H + 40) {
      for (let s = 0; s < SUB; s++) {
        const dt = DT / SUB;
        // Au départ, le paquet fend l'air : la traînée monte en environ 0,7 seconde.
        const ramp = calm ? 1 : Math.min(1, (t / 0.7) ** 3);
        const speed = Math.hypot(vx, vy);
        vx += -ramp * c * speed * vx * dt;
        vy += (G - ramp * c * speed * vy) * dt;
        x += vx * dt;
        y += vy * dt;
        t += dt;
      }
      // Le balancement apparaît quand le papier a freiné : il flotte en descendant.
      const settle = calm ? 1 : Math.min(1, Math.max(0, (t - 0.5) / 0.8));
      const sway = Math.sin(t * swayFreq * Math.PI * 2 + phase) * swayAmp * settle;
      frames.push({
        transform: `translate(${(x + sway).toFixed(1)}px,${y.toFixed(1)}px) rotate(${(tilt + turn * t + sway).toFixed(1)}deg) rotateX(${(t * flip * 160).toFixed(1)}deg) rotateY(${(Math.sin(t * flip * 2) * 50).toFixed(1)}deg)`,
        opacity: t > 5.8 ? Math.max(0, 1 - (t - 5.8) / 1.2) : 1,
      });
    }
    if (frames.length < 2) { node.remove(); return; }
    run(node, frames, { delay, duration: frames.length * DT * 1000, easing: "linear" });
  }
  // Canon à confettis depuis un coin du bas : un jet serré, rapide, qui s'ouvre en gerbe.
  const popper = (side, n, { from = 0 } = {}) => {
    const x0 = side === "left" ? 0 : W, dir = side === "left" ? 1 : -1;
    for (let i = 0; i < many(n); i++) {
      const angle = rnd(45, 82) * Math.PI / 180, speed = Math.sqrt(2 * G * H * rnd(0.35, 0.85)) / Math.sin(angle);
      paper(x0, H * 0.98, dir * Math.cos(angle) * speed, -Math.sin(angle) * speed, { delay: from + rnd(0, 120) });
    }
  };
  // Gerbe au-dessus du trophée.
  const burst = (cx, cy, n, { from = 0 } = {}) => {
    for (let i = 0; i < many(n); i++) {
      const a = rnd(-Math.PI * 0.95, -Math.PI * 0.05), speed = rnd(500, 1100);
      paper(cx, cy, Math.cos(a) * speed, Math.sin(a) * speed, { delay: from + rnd(0, 80) });
    }
  };
  // Pluie douce depuis le haut : le papier tombe déjà à sa vitesse limite.
  const shower = (n, { from = 0, span = 2500 } = {}) => {
    for (let i = 0; i < many(n); i++) paper(rnd(-20, W + 20), rnd(-60, -20), rnd(-30, 30), rnd(40, 100), { delay: from + rnd(0, span), calm: true });
  };

  // ── Ballons ──
  const balloons = (n, { from = 0, span = 1600 } = {}) => {
    for (let i = 0; i < many(n); i++) {
      const img = document.createElement("img");
      img.src = ART("balloon-" + BALLOONS[i % BALLOONS.length]);
      img.alt = "";
      img.className = "kz-party-balloon";
      const size = rnd(small ? 46 : 58, small ? 66 : 90);
      img.style.width = size + "px";
      layer.append(img);
      // Poussée moins poids, freinée par l'air : le ballon accélère, puis monte à vitesse limite.
      const x = ((i + rnd(0.15, 0.85)) / many(n)) * (W - size);
      const lift = rnd(240, 360), drag = rnd(1.6, 2.2), swayAmp = rnd(12, 28), swayFreq = rnd(0.35, 0.6), phase = rnd(0, Math.PI * 2);
      let y = H + 20, v = 0, t = 0;
      const frames = [];
      while (y > -size * 2 && t < 9) {
        v += (lift - drag * v) * DT;
        y -= v * DT;
        t += DT;
        const sway = Math.sin(t * swayFreq * Math.PI * 2 + phase) * swayAmp;
        const lean = Math.cos(t * swayFreq * Math.PI * 2 + phase) * -7;
        frames.push({ transform: `translate(${(x + sway).toFixed(1)}px,${y.toFixed(1)}px) rotate(${lean.toFixed(1)}deg)`, opacity: t < 0.25 ? t / 0.25 : 1 });
      }
      run(img, frames, { delay: from + (i / Math.max(1, many(n))) * span, duration: frames.length * DT * 1000, easing: "linear" });
    }
  };

  // ── Carte de victoire, avec trophée et étoiles qui sautent ──
  const card = () => {
    const box = document.createElement("div");
    box.className = "kz-win-card";
    const cup = document.createElement("img");
    cup.src = ART("trophy");
    cup.alt = "";
    cup.className = "kz-win-trophy";
    const text = document.createElement("p");
    text.className = "kz-win-title";
    text.textContent = title;
    box.append(cup, text);
    layer.append(box);
    // La carte monte d'en bas et se pose avec un rebond amorti, reste, puis s'efface.
    run(box, [
      { transform: "translate(-50%, 60vh) scale(.6)", opacity: 0 },
      { transform: "translate(-50%, -8%) scale(1.04)", opacity: 1, offset: 0.09 },
      { transform: "translate(-50%, 3%) scale(.99)", offset: 0.13 },
      { transform: "translate(-50%, 0) scale(1)", offset: 0.17 },
      { transform: "translate(-50%, 0) scale(1)", opacity: 1, offset: 0.86 },
      { transform: "translate(-50%, -12px) scale(.94)", opacity: 0 },
    ], { duration: 6200, easing: "cubic-bezier(.3,.7,.4,1)" });
    // Le trophée saute deux fois, de moins en moins haut.
    run(cup, [
      { transform: "translateY(0) scale(1)" }, { transform: "translateY(-18%) scale(1.06)", offset: 0.2 },
      { transform: "translateY(0) scale(.97,1.03)", offset: 0.38 }, { transform: "translateY(-8%) scale(1.02)", offset: 0.55 },
      { transform: "translateY(0) scale(1)", offset: 0.72 }, { transform: "translateY(0) scale(1)" },
    ], { delay: 650, duration: 1500, easing: "ease-in-out" });
    // Étoiles qui jaillissent du trophée, retombent et rebondissent une fois.
    const top = Math.min(H * 0.12, 90) + 24;
    const center = { x: W / 2, y: top + (small ? 50 : 62) };
    for (let i = 0; i < 7; i++) {
      const star = document.createElement("img");
      star.src = ART("star");
      star.alt = "";
      star.className = "kz-win-star";
      const size = rnd(16, 28);
      star.style.width = size + "px";
      layer.append(star);
      const dx = (i - 3) * rnd(28, 42), up = rnd(60, 120), spin = rnd(-200, 200);
      const x0 = center.x - size / 2, y0 = center.y - size / 2;
      run(star, [
        { transform: `translate(${x0}px,${y0}px) scale(.3) rotate(0deg)`, opacity: 0 },
        { transform: `translate(${x0 + dx * 0.6}px,${y0 - up}px) scale(1) rotate(${spin * 0.5}deg)`, opacity: 1, offset: 0.3 },
        { transform: `translate(${x0 + dx}px,${y0 - up * 0.2}px) scale(1) rotate(${spin}deg)`, offset: 0.55 },
        { transform: `translate(${x0 + dx * 1.1}px,${y0 - up * 0.45}px) scale(1) rotate(${spin * 1.2}deg)`, offset: 0.7 },
        { transform: `translate(${x0 + dx * 1.2}px,${y0 - up * 0.1}px) scale(.9) rotate(${spin * 1.4}deg)`, opacity: 1, offset: 0.85 },
        { transform: `translate(${x0 + dx * 1.25}px,${y0}px) scale(.6) rotate(${spin * 1.5}deg)`, opacity: 0 },
      ], { delay: 700 + i * 60, duration: 1900, easing: "cubic-bezier(.3,.6,.5,1)" });
    }
    return center;
  };

  // ── Trois mises en scène, jamais deux fois de suite la même ──
  const VARIANTS = [
    () => { const c = card(); popper("left", 90, { from: 250 }); popper("right", 90, { from: 250 }); burst(c.x, c.y, 30, { from: 700 }); }, // canons
    () => { card(); shower(140, { from: 200, span: 3200 }); }, // pluie de papier
    () => { card(); balloons(9, { from: 300, span: 1800 }); popper("left", 60, { from: 500 }); popper("right", 60, { from: 500 }); }, // ballons
  ];
  let pick = Number.isInteger(variant) ? variant % VARIANTS.length : Math.floor(random() * VARIANTS.length);
  if (!Number.isInteger(variant) && pick === lastVariant) pick = (pick + 1 + Math.floor(random() * (VARIANTS.length - 1))) % VARIANTS.length;
  lastVariant = pick;
  VARIANTS[pick]();
  layer.dataset.variant = String(pick);
  setTimeout(() => layer.remove(), end + 300);
  return layer;
}
