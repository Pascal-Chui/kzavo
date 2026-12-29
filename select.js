// Listes déroulantes du site, toutes au même style (règles : DESIGN.md, « Listes déroulantes »).
// Chaque <select> reste dans la page (valeur, formulaires, événements « change ») mais est
// masqué : un bouton au style du site l'affiche, et un menu au style du site s'ouvre en dessous.
// Sur écran tactile, le sélecteur natif du téléphone est gardé (plus pratique au doigt).
// Le code qui écrit select.value ou remplace les options n'a rien à changer.
(() => {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const doc = document;
  const proto = HTMLSelectElement.prototype;
  const valueDesc = Object.getOwnPropertyDescriptor(proto, "value");
  const indexDesc = Object.getOwnPropertyDescriptor(proto, "selectedIndex");
  let current = null; // menu ouvert : { select, button, list, active }
  let uid = 0;

  const nameOf = (select) => {
    if (select.getAttribute("aria-label")) return select.getAttribute("aria-label");
    const label = select.labels?.[0];
    if (!label) return "";
    return [...label.childNodes].filter((n) => !n.contains?.(select) && !(n.nodeType === 1 && n.classList.contains("kz-select")))
      .map((n) => n.textContent).join(" ").replace(/\s+/g, " ").trim();
  };

  function enhance(select) {
    if (select.dataset.kzSelect || select.multiple || select.size > 1 || select.closest("[data-native-select]")) return;
    select.dataset.kzSelect = "1";
    const wrap = doc.createElement("span");
    wrap.className = "kz-select";
    const button = doc.createElement("button");
    button.type = "button";
    button.className = "kz-select-btn";
    button.setAttribute("aria-haspopup", "listbox");
    button.setAttribute("aria-expanded", "false");
    const text = doc.createElement("span");
    text.className = "kz-select-text";
    const chevron = doc.createElement("span");
    chevron.className = "ico ico-chevron-down kz-select-chevron";
    chevron.setAttribute("aria-hidden", "true");
    button.append(text, chevron);
    select.parentNode.insertBefore(wrap, select);
    wrap.append(button, select);
    select.classList.add("kz-select-native");
    select.tabIndex = -1;
    select.setAttribute("aria-hidden", "true");

    const sync = () => {
      const option = select.selectedOptions[0];
      text.textContent = option?.textContent ?? "";
      if (option?.lang) text.lang = option.lang; else text.removeAttribute("lang");
      button.disabled = select.disabled;
      const name = nameOf(select);
      button.setAttribute("aria-label", name ? `${name} : ${text.textContent}` : text.textContent);
    };
    select.kzSync = sync;
    Object.defineProperty(select, "value", { configurable: true, get() { return valueDesc.get.call(this); }, set(v) { valueDesc.set.call(this, v); sync(); } });
    Object.defineProperty(select, "selectedIndex", { configurable: true, get() { return indexDesc.get.call(this); }, set(v) { indexDesc.set.call(this, v); sync(); } });
    new MutationObserver(sync).observe(select, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["disabled", "aria-label"] });
    select.addEventListener("change", sync);
    // Un clic sur l'intitulé ouvre la liste au lieu de viser le sélecteur masqué.
    for (const label of select.labels ?? []) {
      label.addEventListener("click", (e) => { if (!wrap.contains(e.target)) { e.preventDefault(); button.focus(); } });
    }
    button.addEventListener("click", () => (current?.select === select ? close(true) : open(select, button)));
    button.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); open(select, button); }
    });
    sync();
    // Les textes traduits arrivent parfois après : relire l'intitulé un peu plus tard.
    requestAnimationFrame(sync);
  }

  function place() {
    if (!current) return;
    const { button, list } = current;
    const r = button.getBoundingClientRect();
    list.style.minWidth = `${Math.max(r.width, 180)}px`;
    const below = innerHeight - r.bottom - 12, above = r.top - 12;
    const height = Math.min(list.scrollHeight, 320);
    const up = below < Math.min(height, 200) && above > below;
    list.style.maxHeight = `${Math.max(120, Math.min(320, up ? above : below))}px`;
    list.style.top = up ? "" : `${r.bottom + 6}px`;
    list.style.bottom = up ? `${innerHeight - r.top + 6}px` : "";
    const left = Math.min(r.left, innerWidth - list.offsetWidth - 8);
    list.style.left = `${Math.max(8, left)}px`;
  }

  function setActive(index) {
    if (!current) return;
    const items = [...current.list.children];
    items.forEach((li) => li.classList.toggle("active", Number(li.dataset.index) === index));
    const item = items.find((li) => Number(li.dataset.index) === index);
    if (item) {
      current.active = index;
      current.list.setAttribute("aria-activedescendant", item.id);
      item.scrollIntoView({ block: "nearest" });
    }
  }

  function open(select, button) {
    close(false);
    const list = doc.createElement("ul");
    list.className = "kz-select-list";
    list.id = `kz-select-${++uid}`;
    list.setAttribute("role", "listbox");
    list.tabIndex = -1;
    const name = nameOf(select);
    if (name) list.setAttribute("aria-label", name);
    [...select.options].forEach((option, i) => {
      if (option.hidden) return;
      const li = doc.createElement("li");
      li.id = `${list.id}-${i}`;
      li.setAttribute("role", "option");
      li.dataset.index = String(i);
      li.textContent = option.textContent;
      if (option.lang) li.lang = option.lang;
      li.setAttribute("aria-selected", String(i === select.selectedIndex));
      if (option.disabled) li.setAttribute("aria-disabled", "true");
      list.append(li);
    });
    // Le menu prend la police de la zone d'où il s'ouvre.
    list.style.fontFamily = getComputedStyle(button).fontFamily;
    // Dans une boîte de dialogue ou en plein écran, le menu doit s'ouvrir dans la même couche.
    const host = button.closest("dialog[open]") ?? (doc.fullscreenElement?.contains(button) ? doc.fullscreenElement : doc.body);
    host.append(list);
    current = { select, button, list, active: select.selectedIndex };
    button.setAttribute("aria-expanded", "true");
    button.setAttribute("aria-controls", list.id);
    place();
    setActive(select.selectedIndex);
    list.focus({ preventScroll: true });
    list.addEventListener("pointermove", (e) => {
      const li = e.target.closest("li");
      if (li && li.getAttribute("aria-disabled") !== "true") setActive(Number(li.dataset.index));
    });
    list.addEventListener("click", (e) => {
      const li = e.target.closest("li");
      if (li && li.getAttribute("aria-disabled") !== "true") choose(Number(li.dataset.index));
    });
    list.addEventListener("keydown", onKey);
  }

  function choose(index) {
    if (!current) return;
    const { select } = current;
    if (index !== select.selectedIndex) {
      indexDesc.set.call(select, index);
      select.kzSync?.();
      select.dispatchEvent(new Event("input", { bubbles: true }));
      select.dispatchEvent(new Event("change", { bubbles: true }));
    }
    close(true);
  }

  function close(focusButton) {
    if (!current) return;
    const { button, list } = current;
    current = null;
    list.remove();
    button.setAttribute("aria-expanded", "false");
    button.removeAttribute("aria-controls");
    if (focusButton && button.isConnected) button.focus({ preventScroll: true });
  }

  function onKey(e) {
    if (!current) return;
    const enabled = [...current.list.children].filter((li) => li.getAttribute("aria-disabled") !== "true").map((li) => Number(li.dataset.index));
    const at = enabled.indexOf(current.active);
    const go = (k) => { e.preventDefault(); setActive(enabled[Math.max(0, Math.min(enabled.length - 1, k))]); };
    if (e.key === "ArrowDown") go(at + 1);
    else if (e.key === "ArrowUp") go(at - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(enabled.length - 1);
    else if (e.key === "PageDown") go(at + 8);
    else if (e.key === "PageUp") go(at - 8);
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(current.active); }
    else if (e.key === "Escape") { e.preventDefault(); close(true); }
    else if (e.key === "Tab") close(false);
    else if (e.key.length === 1 && /\S/.test(e.key)) {
      const letter = e.key.toLocaleLowerCase();
      const items = [...current.list.children];
      const start = items.findIndex((li) => Number(li.dataset.index) === current.active);
      for (let k = 1; k <= items.length; k++) {
        const li = items[(start + k) % items.length];
        if (li.getAttribute("aria-disabled") !== "true" && li.textContent.trim().toLocaleLowerCase().startsWith(letter)) { setActive(Number(li.dataset.index)); break; }
      }
    }
  }

  doc.addEventListener("pointerdown", (e) => {
    if (current && !current.list.contains(e.target) && !current.button.contains(e.target)) close(false);
  }, true);
  addEventListener("resize", place);
  addEventListener("scroll", (e) => { if (current && !current.list.contains(e.target)) place(); }, true);

  const scan = (root) => {
    if (root.nodeType !== 1) return;
    if (root.tagName === "SELECT") enhance(root);
    else root.querySelectorAll?.("select").forEach(enhance);
  };
  const start = () => {
    doc.documentElement.classList.add("kz-selects");
    scan(doc.body);
    new MutationObserver((records) => { for (const r of records) r.addedNodes.forEach(scan); }).observe(doc.body, { childList: true, subtree: true });
  };
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", start);
  else start();
})();
