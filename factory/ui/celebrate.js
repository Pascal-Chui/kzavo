// Fête de victoire, d'après la vidéo de référence de Pascal (29 déc.), avec la carte de victoire
// au centre de l'écran.
// - Fond bleu nuit ; une gerbe de confettis part du centre dans un éclair ; quatre ballons (rouge,
//   bleu, or, vert) montent au-dessus de la carte, puis éclatent de gauche à droite en projetant
//   des éclats de leur couleur ; confettis, serpentins et étincelles retombent.
// - Carte au centre : trophée, titre, étoiles (1 à 5, qualité de la victoire, voir rating.js) qui
//   apparaissent une à une, boutons Rejouer et Quitter. La carte reste ouverte : seule la croix
//   rouge (ou Échap) la ferme et laisse le joueur sur le plateau, avec les boutons de la page.
// Fluidité : tous les morceaux sont dessinés dans un seul <canvas>, image par image
// (requestAnimationFrame), au lieu de centaines d'éléments animés ; le fond et la carte
// n'animent que l'opacité et la transformation. Moins de morceaux sur téléphone.
// Si l'utilisateur limite les animations : la carte seule, sans mouvement.
const PAPER = ["#e8434f", "#2f7fd6", "#f2b21b", "#2ca35c", "#8a4fd1", "#f07a2b", "#ef6aa8", "#19a7b8", "#ffffff", "#c9d6ff"];
const BALLOONS = [["red", "#d8293b"], ["blue", "#2a6fd8"], ["yellow", "#e9b42a"], ["green", "#2fae4e"]];
const SHARDS = [[[-0.5, -0.3], [0.1, -0.5], [0.5, -0.05], [0.2, 0.5], [-0.4, 0.3]], [[-0.4, -0.5], [0.5, -0.35], [0.3, 0.5], [-0.5, 0.2]], [[-0.5, -0.5], [0.5, -0.2], [0.05, 0.5]]];
const ART = (name) => new URL("../play/celebrate/" + name + ".svg", import.meta.url).href;
const G = 1600; // pesanteur (px/s²)

// Teinte plus sombre pour le revers d'un confetti (il miroite en tournant).
const darker = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.round(v * 0.62).toString(16).padStart(2, "0");
  return "#" + f(n >> 16) + f((n >> 8) & 255) + f(n & 255);
};
const image = (name) => { const img = new Image(); img.src = ART(name); return img; };
// Une image SVG est redessinée à chaque appel de drawImage dans certains navigateurs : on la
// rastérise une seule fois, à la taille voulue, dans un petit canvas réutilisé à chaque image.
function bitmap(img, w, h, scale) {
  if (img.kzBitmap) return img.kzBitmap;
  if (!img.complete || !img.naturalWidth) return null;
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w * scale));
  c.height = Math.max(1, Math.round(h * scale));
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  img.kzBitmap = c;
  return c;
}

export function celebrate({ root = document.body, random = Math.random, reduced = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches, title = "", stars = 0, labels = {}, onNext, onReplay, onQuit, mood = "win" } = {}) {
  // `mood` : "win" (fête complète), "lost" ou "draw" (la carte seule, sans trophée, ballons ni confettis).
  const party = mood === "win";
  if (!root) return null;
  root.querySelector(".kz-party")?.remove();
  const layer = document.createElement("div");
  layer.className = "kz-party";
  if (!party) layer.classList.add("quiet");
  root.append(layer);
  const can = (node) => typeof node.animate === "function" && !reduced;
  const W = innerWidth, H = innerHeight, small = W < 600;
  const rnd = (a, b) => a + (b - a) * random();
  const pickOne = (list) => list[Math.floor(random() * list.length)];

  // Fond : bleu nuit pendant la fête, puis plus léger tant que la carte reste ouverte.
  const back = document.createElement("div");
  back.className = "kz-party-back";
  back.setAttribute("aria-hidden", "true");
  layer.append(back);

  // ── Carte de victoire ──
  const card = document.createElement("div");
  card.className = "kz-win-card";
  card.setAttribute("role", "dialog");
  card.setAttribute("aria-modal", "true");
  card.setAttribute("aria-labelledby", "kz-win-title");
  const cup = document.createElement("img");
  cup.className = "kz-win-trophy";
  cup.src = ART("trophy");
  cup.alt = "";
  const head = document.createElement("h2");
  head.className = "kz-win-title";
  head.id = "kz-win-title";
  head.textContent = title;
  const row = document.createElement("p");
  row.className = "kz-win-stars";
  const count = Math.max(1, Math.min(5, Math.round(stars) || 1));
  if (labels.stars) row.setAttribute("aria-label", labels.stars);
  row.setAttribute("role", "img");
  const starNodes = [];
  for (let i = 0; i < 5; i++) {
    const s = document.createElement("img");
    s.src = ART(i < count ? "star" : "star-empty");
    s.alt = "";
    s.className = i < count ? "on" : "";
    row.append(s);
    starNodes.push(s);
  }
  let running = true; // la boucle de dessin s'arrête quand la carte se ferme
  const actions = document.createElement("div");
  actions.className = "kz-win-actions";
  const close = () => {
    removeEventListener("keydown", onKey);
    running = false;
    layer.remove();
  };
  const action = (label, className, then) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = className;
    b.textContent = label;
    b.onclick = () => { close(); then?.(); };
    actions.append(b);
    return b;
  };
  // Jeu à niveaux : « Niveau suivant » passe devant (pleine largeur), Rejouer et Quitter dessous.
  const next = onNext ? action(labels.next ?? "", "button", onNext) : null;
  next?.classList.add("primary");
  if (next) actions.classList.add("triple");
  // Sans `onReplay` (partie en salle), seul Quitter est proposé.
  const replay = onReplay ? action(labels.replay ?? "", "button", onReplay) : null;
  // Boutons du site seulement (DESIGN.md) : une seule action rouge, Rejouer en sombre sous
  // « Niveau suivant », Quitter en sombre à côté de Rejouer.
  replay?.classList.add(next ? "dark" : "primary");
  const quit = action(labels.quit ?? "", "button", onQuit);
  quit.classList.add(replay ? "dark" : "primary");
  if (!replay) actions.classList.add("single");
  // Croix rouge : ferme la carte et reste sur le plateau.
  const shut = document.createElement("button");
  shut.type = "button";
  shut.className = "kz-win-close";
  if (labels.close) { shut.setAttribute("aria-label", labels.close); shut.title = labels.close; }
  // Pictogramme « fermer » commun du site (styles.css, DESIGN.md §5).
  const cross = document.createElement("span");
  cross.classList.add("ico", "ico-close");
  cross.setAttribute("aria-hidden", "true");
  shut.append(cross);
  shut.onclick = () => close();
  card.append(...(party ? [shut, cup, head, row, actions] : [shut, head, actions]));
  layer.append(card);
  const onKey = (e) => { if (e.key === "Escape") close(); };
  addEventListener("keydown", onKey);
  (next ?? replay ?? quit).focus({ preventScroll: true });

  if (!can(card) || !party) {
    if (!party && can(card)) {
      back.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, fill: "forwards" });
      card.animate([{ opacity: 0, transform: "translate(-50%, -50%) translateY(16px)" }, { opacity: 1, transform: "translate(-50%, -50%)" }], { duration: 250, delay: 150, easing: "ease-out", fill: "both" });
      return layer;
    }
    back.style.opacity = party ? "0.6" : "1";
    for (const s of [back, card, cup, ...starNodes]) s.style.opacity = "1";
    return layer;
  }
  // Entrée de la carte, rebond du trophée, étoiles une à une.
  back.animate([{ opacity: 0 }, { opacity: 1, offset: 0.03 }, { opacity: 1, offset: 0.75 }, { opacity: 0.6 }], { duration: 8000, fill: "forwards" });
  card.animate([{ opacity: 0, transform: "translate(-50%, -50%) translateY(40px) scale(.85)" }, { opacity: 1, transform: "translate(-50%, -50%) translateY(-6px) scale(1.02)", offset: 0.7 }, { opacity: 1, transform: "translate(-50%, -50%)" }], { duration: 650, delay: 450, easing: "cubic-bezier(.22,1,.36,1)", fill: "both" });
  cup.animate([{ transform: "translateY(0) scale(1)" }, { transform: "translateY(-14px) scale(1.06)", offset: 0.3 }, { transform: "translateY(0) scale(.97)", offset: 0.55 }, { transform: "translateY(-6px) scale(1.02)", offset: 0.75 }, { transform: "translateY(0) scale(1)" }], { duration: 900, delay: 900, easing: "ease-in-out" });
  starNodes.forEach((s, i) => s.animate([{ opacity: 0, transform: "scale(.2) rotate(-40deg)" }, { opacity: 1, transform: "scale(1.35) rotate(8deg)", offset: 0.6 }, { opacity: 1, transform: "scale(1) rotate(0)" }], { duration: 420, delay: 1100 + i * 230, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }));

  // ── Morceaux, dessinés dans un seul canvas ──
  const canvas = document.createElement("canvas");
  canvas.className = "kz-party-canvas";
  canvas.setAttribute("aria-hidden", "true");
  const ctx = canvas.getContext?.("2d");
  if (!ctx) return layer;
  const dpr = Math.min(globalThis.devicePixelRatio || 1, 1.5);
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  layer.insertBefore(canvas, card);
  const many = (n) => Math.round(small ? n * 0.5 : n);
  const pieces = [];
  const sparks = [];
  const flashes = [];
  const flashImg = image("flash");

  // Un morceau qui vole : élan, pesanteur, traînée de l'air au carré de la vitesse (vitesse
  // limite vt), balancement et culbute. `calm` : il tombe déjà à sa vitesse limite.
  const add = (kind, x, y, vx, vy, { delay = 0, color = pickOne(PAPER), vt = rnd(80, 125), calm = false, life = 6, size } = {}) => {
    const w = size ?? rnd(small ? 5 : 6, small ? 9 : 11);
    pieces.push({
      kind, x, y, vx, vy, delay: delay / 1000, life, t: 0, c: G / (vt * vt), calm, color, back: darker(color),
      w, h: kind === "paper" ? (random() < 0.8 ? w * rnd(0.8, 1.25) : w * 2.2) : kind === "shard" ? w * rnd(0.6, 1.1) : w,
      rot: rnd(0, Math.PI * 2), spin: rnd(-4, 4) * (kind === "ribbon" ? 0.3 : 1), flip: rnd(0, Math.PI * 2), flipSpeed: rnd(5, 11) * (random() < 0.5 ? -1 : 1) * (kind === "ribbon" ? 0.3 : 1),
      sway: kind === "ribbon" ? rnd(4, 10) : rnd(14, 34), swayFreq: rnd(0.8, 1.7) * Math.PI * 2, phase: rnd(0, Math.PI * 2), shape: pickOne(SHARDS),
    });
  };
  const flash = (x, y, size, delay) => flashes.push({ x, y, size, delay: delay / 1000, t: 0 });

  // 1. La gerbe du centre (0 s).
  const cx = W / 2, cy = H * 0.45;
  flash(cx, cy, small ? 220 : 340, 0);
  for (let i = 0; i < many(220); i++) {
    const a = rnd(0, Math.PI * 2), speed = rnd(600, 2500) * (small ? 0.8 : 1);
    add("paper", cx + rnd(-10, 10), cy + rnd(-10, 10), Math.cos(a) * speed, Math.sin(a) * speed - 200, { delay: rnd(0, 90) });
  }
  // 2. La pluie qui continue : confettis, serpentins, étincelles.
  for (let i = 0; i < many(110); i++) add("paper", rnd(-20, W + 20), rnd(-80, -15), rnd(-30, 30), rnd(40, 110), { delay: rnd(200, 3400), calm: true, life: 5.5 });
  for (let i = 0; i < many(22); i++) add("ribbon", rnd(0, W), rnd(-90, -40), rnd(-20, 20), rnd(30, 70), { delay: rnd(300, 3000), vt: rnd(55, 75), calm: true, life: 5.5, size: rnd(small ? 28 : 36, small ? 44 : 60), color: pickOne(PAPER.slice(0, 8)) });
  for (let i = 0; i < many(40); i++) sparks.push({ x: rnd(0, W), y: rnd(0, H * 0.85), delay: rnd(0.3, 4.6), dur: rnd(0.9, 1.6), r: rnd(1.5, 3), t: 0 });

  // 3. Les ballons, au-dessus de la carte, éclatent de gauche à droite.
  const top = card.getBoundingClientRect().top || H * 0.3;
  let size = Math.min(small ? 78 : 130, W / (small ? 5 : 8), (top - 12) * 0.6);
  const room = size >= 34;
  if (!room) size = small ? 60 : 90;
  const tall = size * 100 / 60;
  const rowY = room ? Math.max(6, (top - tall) / 2) : H * 0.46 - size * 0.55;
  const gap = small ? W * 0.22 : Math.min(W * 0.16, size * 1.5);
  const balloons = BALLOONS.map(([name, color], i) => ({ img: image("balloon-" + name), color, i, x: W / 2 + (i - 1.5) * gap - size / 2, start: 0.35 + i * 0.11, pop: 1.9 + i * 0.6, popped: false }));
  const balloonAt = (b, t) => {
    const u = Math.min(1, t / 1.1), ease = 1 - (1 - u) ** 3, s = t * 1000;
    const over = u < 1 ? 0 : Math.sin((s - 1100) / 240) * Math.exp(-(s - 1100) / 500) * 10;
    return { x: b.x + Math.sin(s / 600 + b.i * 2) * 4, y: H + 30 + (rowY - H - 30) * ease - over + Math.sin(s / 420 + b.i) * 5 * u, r: Math.sin(s / 500 + b.i) * 0.07 };
  };

  // ── Boucle de dessin ──
  let last = performance.now(), clock = 0;
  const step = (now) => {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += dt;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = 0;

    for (const s of sparks) {
      const t = clock - s.delay;
      if (t < 0 || t > s.dur) { if (t < 0) alive++; continue; }
      alive++;
      const k = Math.sin((t / s.dur) * Math.PI);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = k * 0.35;
      ctx.fillStyle = "#ffd66e";
      ctx.beginPath(); ctx.arc(s.x, s.y + t * 10, s.r * 3, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = k;
      ctx.fillStyle = "#fff6c8";
      ctx.beginPath(); ctx.arc(s.x, s.y + t * 10, s.r, 0, Math.PI * 2); ctx.fill();
    }

    for (const b of balloons) {
      const t = clock - b.start;
      if (b.popped || t < 0) { if (!b.popped) alive++; continue; }
      alive++;
      const p = balloonAt(b, t);
      if (clock >= b.pop) {
        // L'éclatement : éclair, éclats de caoutchouc et confettis de la même couleur.
        b.popped = true;
        const bx = p.x + size / 2, by = p.y + size * 0.55;
        flash(bx, by, size * 2.3, clock * 1000);
        for (let k = 0; k < many(28); k++) {
          const a = rnd(0, Math.PI * 2), speed = rnd(350, 1200);
          add("shard", bx + rnd(-size / 4, size / 4), by + rnd(-size / 4, size / 4), Math.cos(a) * speed, Math.sin(a) * speed - 250, { delay: clock * 1000, color: b.color, vt: rnd(110, 160), life: 4, size: rnd(small ? 9 : 12, small ? 18 : 24) });
        }
        for (let k = 0; k < many(30); k++) {
          const a = rnd(0, Math.PI * 2), speed = rnd(300, 1100);
          add("paper", bx, by, Math.cos(a) * speed, Math.sin(a) * speed - 200, { delay: clock * 1000, color: random() < 0.6 ? b.color : pickOne(PAPER), life: 4 });
        }
        continue;
      }
      const art = bitmap(b.img, size, tall, dpr * 1.15);
      if (!art) continue;
      const grow = clock > b.pop - 0.12 ? 1 + (0.12 - (b.pop - clock)) : 1; // il gonfle juste avant d'éclater
      const c = Math.cos(p.r) * grow, s = Math.sin(p.r) * grow;
      ctx.globalAlpha = 1;
      ctx.setTransform(c * dpr, s * dpr, -s * dpr, c * dpr, (p.x + size / 2) * dpr, (p.y + size * 0.55) * dpr);
      ctx.drawImage(art, -size / 2, -size * 0.55, size, tall);
    }

    for (const p of pieces) {
      if (p.dead) continue;
      const local = clock - p.delay;
      if (local < 0) { alive++; continue; }
      // Physique en 4 petits pas par image, pour rester stable même quand une image tarde.
      for (let i = 0; i < 4; i++) {
        const h = dt / 4;
        p.t += h;
        const ramp = p.calm ? 1 : Math.min(1, (p.t / 0.35) ** 2);
        const speed = Math.hypot(p.vx, p.vy);
        p.vx += -ramp * p.c * speed * p.vx * h;
        p.vy += (G - ramp * p.c * speed * p.vy) * h;
        p.x += p.vx * h;
        p.y += p.vy * h;
      }
      if (p.t > p.life || p.y > H + 60) { p.dead = true; continue; }
      alive++;
      p.rot += p.spin * dt;
      p.flip += p.flipSpeed * dt;
      const settle = p.calm ? 1 : Math.min(1, Math.max(0, (p.t - 0.25) / 0.7));
      const x = p.x + Math.sin(p.t * p.swayFreq + p.phase) * p.sway * settle;
      const fy = Math.cos(p.flip); // culbute : la hauteur apparente change, le revers est plus sombre
      const c = Math.cos(p.rot), s = Math.sin(p.rot);
      ctx.globalAlpha = p.t > p.life - 1 ? Math.max(0, p.life - p.t) : 1;
      ctx.setTransform(c * dpr, s * dpr, -s * fy * dpr, c * fy * dpr, x * dpr, p.y * dpr);
      if (p.kind === "paper") {
        ctx.fillStyle = fy >= 0 ? p.color : p.back;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      } else if (p.kind === "shard") {
        ctx.fillStyle = fy >= 0 ? p.color : p.back;
        ctx.beginPath();
        p.shape.forEach(([a, b], i) => (i ? ctx.lineTo(a * p.w, b * p.h) : ctx.moveTo(a * p.w, b * p.h)));
        ctx.closePath();
        ctx.fill();
      } else {
        // Serpentin : un ruban ondulé.
        const L = p.w;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(0, -L / 2);
        ctx.bezierCurveTo(-L / 6, -L / 4, L / 6, -L / 8, 0, 0);
        ctx.bezierCurveTo(-L / 6, L / 8, L / 6, L / 4, 0, L / 2);
        ctx.stroke();
      }
    }

    const flashArt = bitmap(flashImg, 256, 256, 1);
    if (flashArt) {
      ctx.globalCompositeOperation = "lighter";
      for (const f of flashes) {
        const t = clock - f.delay, d = 0.52;
        if (t < 0 || t > d) { if (t < 0) alive++; continue; }
        alive++;
        const u = t / d, scale = u < 0.25 ? 0.15 + (u / 0.25) * 0.85 : 1 + (u - 0.25) / 0.75 * 0.5;
        ctx.globalAlpha = u < 0.25 ? u / 0.25 : 1 - (u - 0.25) / 0.75;
        const r = u * 0.8, c = Math.cos(r) * scale * dpr, s = Math.sin(r) * scale * dpr;
        ctx.setTransform(c, s, -s, c, f.x * dpr, f.y * dpr);
        ctx.drawImage(flashArt, -f.size / 2, -f.size / 2, f.size, f.size);
      }
      ctx.globalCompositeOperation = "source-over";
    }
    ctx.globalAlpha = 1;
    if (alive || clock < 2.5) requestAnimationFrame(step);
    else canvas.remove();
  };
  requestAnimationFrame((t) => { last = t; step(t); });
  return layer;
}
