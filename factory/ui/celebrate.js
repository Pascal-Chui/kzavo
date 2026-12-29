// Fête de victoire, d'après la vidéo de référence de Pascal (29 déc.) : sur un fond bleu nuit,
// une gerbe de confettis jaillit du centre et remplit l'écran ; quatre ballons (rouge, bleu, or,
// vert) montent et se rangent au milieu ; la pluie de confettis, de serpentins et d'étincelles
// continue ; puis les ballons éclatent l'un après l'autre, de gauche à droite, chacun dans un
// éclair, en projetant des éclats de sa couleur qui retombent.
// - Confettis : petits carrés de papier plats, couleur unie, qui miroitent en tournant en 3D.
// - Mouvement : chaque morceau est simulé une fois, au départ (élan, pesanteur, résistance de
//   l'air au carré de la vitesse, vitesse limite lente, balancement, culbute) ; la trajectoire
//   devient les images clés d'une animation (Web Animations).
// - Ballons et éclair : images SVG (play/celebrate/), que les modes sombres ne recolorent pas.
// Purement décoratif : aria-hidden, aucun clic intercepté, retiré à la fin ; rien si
// l'utilisateur limite les animations. Le titre de victoire reste dans la barre d'état du jeu.
const PAPER = ["#e8434f", "#2f7fd6", "#f2b21b", "#2ca35c", "#8a4fd1", "#f07a2b", "#ef6aa8", "#19a7b8", "#ffffff", "#c9d6ff"];
// Ballons de la vidéo, de gauche à droite, avec la couleur de leurs éclats.
const BALLOONS = [["red", "#d8293b"], ["blue", "#2a6fd8"], ["yellow", "#e9b42a"], ["green", "#2fae4e"]];
const ART = (name) => new URL("../play/celebrate/" + name + ".svg", import.meta.url).href;
const DT = 1 / 30, SUB = 20, G = 1600; // pas d'une image clé (s), sous-pas de calcul, pesanteur (px/s²)
const SVGNS = "http://www.w3.org/2000/svg";

export function celebrate({ root = document.body, random = Math.random, reduced = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches } = {}) {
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
    if (typeof node.animate !== "function") return;
    node.animate(frames, { fill: "forwards", ...options }); // avant son départ, chaque morceau reste caché (opacité 0 dans play.css)
    end = Math.max(end, (options.delay ?? 0) + options.duration);
  };
  const add = (tag, className) => {
    const node = document.createElement(tag);
    node.className = className;
    layer.append(node);
    return node;
  };

  // Fond bleu nuit, comme dans la vidéo : il couvre la page le temps de la fête.
  const back = add("div", "kz-party-back");

  // Morceaux qui volent. Traînée au carré de la vitesse : vitesse limite vt = racine(G / c).
  // `calm` : le morceau part déjà à sa vitesse limite (pluie d'en haut) ; sinon il fend l'air un
  // court instant avant que l'air ne le freine.
  function fly(node, x0, y0, vx, vy, { delay = 0, vt = 95, calm = false, spin = 1, flutter = true, life = 6.5 } = {}) {
    const c = G / (vt * vt), ramp0 = calm ? 1 : 0;
    const swayAmp = flutter ? rnd(14, 38) : rnd(4, 10), swayFreq = rnd(0.8, 1.7), phase = rnd(0, Math.PI * 2);
    const flip = rnd(1.4, 3.2) * (random() < 0.5 ? -1 : 1) * spin, turn = rnd(-220, 220) * spin, tilt = rnd(-40, 40);
    let x = x0, y = y0, t = 0;
    const frames = [];
    while (t < life && y < H + 40) {
      for (let s = 0; s < SUB; s++) {
        const dt = DT / SUB;
        const ramp = Math.max(ramp0, Math.min(1, (t / 0.35) ** 2));
        const speed = Math.hypot(vx, vy);
        vx += -ramp * c * speed * vx * dt;
        vy += (G - ramp * c * speed * vy) * dt;
        x += vx * dt;
        y += vy * dt;
        t += dt;
      }
      const settle = calm ? 1 : Math.min(1, Math.max(0, (t - 0.25) / 0.7));
      const sway = Math.sin(t * swayFreq * Math.PI * 2 + phase) * swayAmp * settle;
      frames.push({
        transform: `translate(${(x + sway).toFixed(1)}px,${y.toFixed(1)}px) rotate(${(tilt + turn * t + sway).toFixed(1)}deg) rotateX(${(t * flip * 160).toFixed(1)}deg) rotateY(${(Math.sin(t * flip * 2) * 50).toFixed(1)}deg)`,
        opacity: t > life - 1.1 ? Math.max(0, (life - t) / 1.1) : 1,
      });
    }
    if (frames.length < 2) { node.remove(); return; }
    run(node, frames, { delay, duration: frames.length * DT * 1000, easing: "linear" });
  }
  // Petit carré de papier (parfois une bande), couleur unie.
  const confetti = (x, y, vx, vy, { color, ...options } = {}) => {
    const node = add("i", "kz-paper");
    node.style.background = color ?? pickOne(PAPER);
    const w = rnd(small ? 5 : 6, small ? 9 : 11);
    node.style.width = w + "px";
    node.style.height = (random() < 0.8 ? w * rnd(0.8, 1.25) : w * 2.2) + "px";
    fly(node, x, y, vx, vy, { vt: rnd(80, 125), ...options });
  };
  // Éclat d'un ballon : morceau irrégulier, plus grand, de la couleur du ballon.
  const SHARDS = ["polygon(0 20%, 60% 0, 100% 45%, 70% 100%, 10% 80%)", "polygon(10% 0, 100% 15%, 80% 100%, 0 70%)", "polygon(0 0, 100% 30%, 55% 100%)", "polygon(20% 0, 100% 10%, 90% 90%, 30% 100%, 0 50%)"];
  const shard = (x, y, vx, vy, color, options = {}) => {
    const node = add("i", "kz-paper");
    node.classList.add("kz-shard");
    node.style.background = color;
    node.style.clipPath = pickOne(SHARDS);
    const w = rnd(small ? 9 : 12, small ? 18 : 26);
    node.style.width = w + "px";
    node.style.height = w * rnd(0.6, 1.1) + "px";
    fly(node, x, y, vx, vy, { vt: rnd(110, 160), ...options });
  };
  // Serpentin : un ruban fin et ondulé qui descend lentement en tournant.
  const ribbon = (x, y, delay) => {
    const svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("class", "kz-ribbon");
    svg.setAttribute("viewBox", "0 0 20 60");
    const h = rnd(small ? 28 : 36, small ? 44 : 60);
    svg.setAttribute("width", String(Math.round(h / 3)));
    svg.setAttribute("height", String(Math.round(h)));
    const path = document.createElementNS(SVGNS, "path");
    path.setAttribute("d", "M10 2C2 8 18 14 10 20S2 32 10 38S18 50 10 58");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", pickOne(PAPER.slice(0, 8)));
    path.setAttribute("stroke-width", "3");
    path.setAttribute("stroke-linecap", "round");
    svg.append(path);
    layer.append(svg);
    fly(svg, x, y, rnd(-20, 20), rnd(30, 70), { delay, vt: rnd(55, 75), calm: true, spin: 0.35, flutter: false, life: 5 });
  };
  // Étincelle : un point lumineux qui scintille puis s'éteint.
  const twinkle = (x, y, delay) => {
    const node = add("i", "kz-spark");
    const s = rnd(3, 6);
    node.style.width = node.style.height = s + "px";
    run(node, [
      { transform: `translate(${x}px,${y}px) scale(0)`, opacity: 0 },
      { transform: `translate(${x}px,${y}px) scale(1.4)`, opacity: 1, offset: 0.2 },
      { transform: `translate(${x}px,${y + 6}px) scale(.8)`, opacity: 0.6, offset: 0.5 },
      { transform: `translate(${x}px,${y + 10}px) scale(1.2)`, opacity: 1, offset: 0.7 },
      { transform: `translate(${x}px,${y + 16}px) scale(0)`, opacity: 0 },
    ], { delay, duration: rnd(900, 1600), easing: "ease-in-out" });
  };
  // Éclair : un halo blanc et doré qui s'ouvre puis s'éteint (départ de la gerbe, ballon qui éclate).
  const flash = (x, y, size, delay) => {
    const img = add("img", "kz-flash");
    img.src = ART("flash");
    img.alt = "";
    img.style.width = img.style.height = size + "px";
    const at = `translate(${(x - size / 2).toFixed(1)}px,${(y - size / 2).toFixed(1)}px)`;
    run(img, [
      { transform: `${at} scale(.15) rotate(0deg)`, opacity: 0 },
      { transform: `${at} scale(1) rotate(25deg)`, opacity: 1, offset: 0.25 },
      { transform: `${at} scale(1.5) rotate(45deg)`, opacity: 0 },
    ], { delay, duration: 520, easing: "cubic-bezier(.2,.7,.4,1)" });
  };

  // 1. La gerbe du centre (0 s) : un éclair, puis les confettis remplissent l'écran.
  const cx = W / 2, cy = H * 0.45;
  flash(cx, cy, small ? 200 : 320, 0);
  for (let i = 0; i < many(240); i++) {
    const a = rnd(0, Math.PI * 2), speed = rnd(600, 2600) * (small ? 0.8 : 1);
    confetti(cx + rnd(-10, 10), cy + rnd(-10, 10), Math.cos(a) * speed, Math.sin(a) * speed - 200, { delay: rnd(0, 90) });
  }

  // 2. La pluie qui continue : confettis, serpentins et étincelles.
  for (let i = 0; i < many(110); i++) confetti(rnd(-20, W + 20), rnd(-80, -15), rnd(-30, 30), rnd(40, 110), { delay: rnd(200, 3200), calm: true, life: 5 });
  for (let i = 0; i < many(20); i++) ribbon(rnd(0, W), rnd(-90, -40), rnd(300, 3000));
  for (let i = 0; i < many(40); i++) twinkle(rnd(0, W), rnd(0, H * 0.85), rnd(300, 4600));

  // 3. Les quatre ballons montent, se rangent au milieu, puis éclatent de gauche à droite.
  const size = small ? Math.min(78, W / 5) : Math.min(170, H * 0.2, W / 8);
  const middle = H * 0.46; // hauteur du centre des ballons une fois rangés
  const rowY = middle - size * 0.55; // le corps du ballon est centré à 55 % de la largeur depuis le haut de l'image
  const gap = small ? W * 0.22 : Math.min(W * 0.16, size * 1.45);
  BALLOONS.forEach(([name, color], i) => {
    const img = add("img", "kz-party-balloon");
    img.src = ART("balloon-" + name);
    img.alt = "";
    img.style.width = size + "px";
    const x = W / 2 + (i - 1.5) * gap - size / 2;
    const start = 350 + i * 110, rise = 1100, pop = 1750 + i * 620, total = pop - start;
    // Montée qui ralentit en arrivant, petit dépassement, puis léger balancement jusqu'à l'éclatement.
    const at = (t) => {
      const u = Math.min(1, t / rise), ease = 1 - (1 - u) ** 3;
      const over = u < 1 ? 0 : Math.sin((t - rise) / 240) * Math.exp(-(t - rise) / 500) * 10;
      const bob = Math.sin(t / 420 + i) * 5 * u;
      return { x: x + Math.sin(t / 600 + i * 2) * 4, y: H + 30 + (rowY - H - 30) * ease - over + bob, r: Math.sin(t / 500 + i) * 4 };
    };
    const frames = [];
    for (let t = 0; t <= total; t += 33) {
      const p = at(t);
      frames.push({ transform: `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${p.r.toFixed(1)}deg) scale(1)`, opacity: 1 });
    }
    // Juste avant d'éclater, le ballon gonfle un peu, puis disparaît dans l'éclair.
    const p = at(total), base = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${p.r.toFixed(1)}deg)`;
    frames.push({ transform: `${base} scale(1.12)`, opacity: 1 }, { transform: `${base} scale(1.3)`, opacity: 0 });
    run(img, frames, { delay: start, duration: total + 100, easing: "linear" });
    // L'éclatement : éclair, éclats de caoutchouc et confettis de la même couleur.
    const bx = p.x + size / 2, by = p.y + size * 0.55;
    flash(bx, by, size * 2.2, pop);
    for (let k = 0; k < many(26); k++) {
      const a = rnd(0, Math.PI * 2), speed = rnd(350, 1200);
      shard(bx + rnd(-size / 4, size / 4), by + rnd(-size / 4, size / 4), Math.cos(a) * speed, Math.sin(a) * speed - 250, color, { delay: pop + rnd(0, 60), life: 4.2 });
    }
    for (let k = 0; k < many(30); k++) {
      const a = rnd(0, Math.PI * 2), speed = rnd(300, 1100);
      confetti(bx, by, Math.cos(a) * speed, Math.sin(a) * speed - 200, { delay: pop + rnd(0, 60), color: random() < 0.6 ? color : pickOne(PAPER), life: 4.2 });
    }
  });

  // Le fond s'efface à la fin, quand presque tout est retombé.
  const total = Math.max(end, 6500) + 200;
  run(back, [{ opacity: 0 }, { opacity: 1, offset: 150 / total }, { opacity: 1, offset: (total - 1000) / total }, { opacity: 0 }], { duration: total, easing: "linear" });
  setTimeout(() => layer.remove(), end + 300);
  return layer;
}
