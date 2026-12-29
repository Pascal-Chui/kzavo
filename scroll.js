// Barre de défilement discrète du site (règles : DESIGN.md, section « Défilement »).
// La barre du navigateur est masquée : elle décalait la page en apparaissant et longeait la
// barre de navigation. À la place, un indicateur fin, sous l'en-tête, qui ne prend aucune
// place : il apparaît quand on défile ou qu'on approche la souris du bord droit, puis
// s'efface. On peut le faire glisser, ou cliquer au-dessus ou au-dessous pour changer d'écran.
// Sans JavaScript, la barre du navigateur reste visible (classe ajoutée ici seulement).
(() => {
  const doc = document, root = doc.documentElement;
  if (!("ResizeObserver" in window)) return;
  root.classList.add("kz-scroll");
  const bar = doc.createElement("div");
  bar.className = "kz-scrollbar";
  bar.setAttribute("aria-hidden", "true");
  const thumb = doc.createElement("div");
  thumb.className = "kz-scrollbar-thumb";
  bar.append(thumb);
  let hideTimer = 0, drag = null;

  const headerBottom = () => {
    const head = doc.querySelector(".topbar");
    return head ? Math.max(0, head.getBoundingClientRect().bottom) : 0;
  };
  const metrics = () => {
    const view = innerHeight, full = root.scrollHeight;
    const track = Math.max(0, view - headerBottom() - 8);
    const size = Math.max(36, (track * view) / full);
    return { view, full, track, size, max: full - view };
  };
  function update() {
    const m = metrics();
    if (m.max <= 2 || m.track < 60) { bar.hidden = true; return; }
    bar.hidden = false;
    bar.style.top = `${headerBottom() + 4}px`;
    bar.style.height = `${m.track}px`;
    thumb.style.height = `${m.size}px`;
    thumb.style.transform = `translateY(${(Math.min(scrollY, m.max) / m.max) * (m.track - m.size)}px)`;
  }
  function show() {
    bar.classList.add("on");
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => { if (!drag && !bar.matches(":hover")) bar.classList.remove("on"); }, 1000);
  }

  addEventListener("scroll", () => { update(); show(); }, { passive: true });
  addEventListener("resize", update);
  thumb.addEventListener("pointerdown", (e) => {
    drag = { y: e.clientY, from: scrollY };
    thumb.setPointerCapture(e.pointerId);
    bar.classList.add("drag", "on");
    e.preventDefault();
  });
  thumb.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const m = metrics();
    scrollTo(0, drag.from + ((e.clientY - drag.y) * m.max) / Math.max(1, m.track - m.size));
  });
  const stop = () => { drag = null; bar.classList.remove("drag"); show(); };
  thumb.addEventListener("pointerup", stop);
  thumb.addEventListener("pointercancel", stop);
  bar.addEventListener("pointerenter", () => { clearTimeout(hideTimer); bar.classList.add("on"); });
  bar.addEventListener("pointerleave", show);
  bar.addEventListener("pointerdown", (e) => {
    if (e.target !== bar) return;
    const above = e.clientY < thumb.getBoundingClientRect().top;
    scrollBy(0, (above ? -1 : 1) * innerHeight * 0.9);
  });

  const start = () => {
    doc.body.append(bar);
    new ResizeObserver(update).observe(doc.body);
    update();
    // Au chargement, l'indicateur se montre un instant : on sait que la page défile.
    if (!bar.hidden) show();
  };
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", start);
  else start();
})();
