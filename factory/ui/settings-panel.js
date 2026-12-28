// Panneau de réglages d'une partie (voir library/components/capability-settings-panel.json).
//
// Construit les champs à partir de descriptions simples, sans connaître le jeu :
//   { key, kind: "number", label, base, min, max, step }
//   { key, kind: "choice", label, base, choices: [{ value, label }] }
//   { key, kind: "themes", label, themes: [{ value, label }] }          (cases à cocher + tout / rien)
//   { key, kind: "teams",  label, base: { count, min, max, perTeam }, defaultTeam(i), defaultPlayer(team, j) }
// Les valeurs choisies vivent dans `values` (objet partagé, clé → valeur) : elles survivent
// au changement de langue. `onChange()` est appelé après chaque modification.
// summarize() donne le résumé « libellé : valeur » montré pendant la partie.
// Aucun texte n'est écrit ici : libellés et mots viennent du traducteur `tr`.

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

export function numberValue(field, values) {
  const n = Math.round(Number(values[field.key] ?? field.base));
  return Number.isFinite(n) ? clamp(n, field.min, field.max) : field.base;
}

// Équipes : nombre, noms et joueurs (facultatifs). Valeur : { count, perTeam, names: [], players: [[]] }.
export function teamsValue(field, values) {
  const v = values[field.key] ?? {};
  const count = clamp(Math.round(Number(v.count ?? field.base.count)) || field.base.count, field.base.min, field.base.max);
  const perTeam = clamp(Math.round(Number(v.perTeam ?? field.base.perTeam)) || field.base.perTeam, 1, field.base.maxPerTeam ?? 8);
  const names = Array.from({ length: count }, (_, i) => String(v.names?.[i] ?? "").trim().slice(0, 24));
  const players = Array.from({ length: count }, (_, i) => Array.from({ length: perTeam }, (_, j) => String(v.players?.[i]?.[j] ?? "").trim().slice(0, 24)));
  return { count, perTeam, names, players };
}

export function renderField(field, values, { el, tr, onChange }) {
  if (field.kind === "number") {
    const input = el("input", { type: "number", min: String(field.min), max: String(field.max), step: String(field.step ?? 1), value: String(numberValue(field, values)), inputMode: "numeric" });
    input.onchange = () => {
      values[field.key] = numberValue(field, { [field.key]: input.value });
      input.value = String(values[field.key]);
      onChange();
    };
    return el("label", { className: "kz-number" }, el("span", { textContent: field.label }), input);
  }
  if (field.kind === "choice") {
    const select = el("select", {}, field.choices.map((c) => el("option", { value: c.value, textContent: c.label })));
    select.value = values[field.key] ?? field.base;
    select.onchange = () => { values[field.key] = select.value; onChange(); };
    return el("label", {}, el("span", { textContent: field.label }), select);
  }
  if (field.kind === "themes") {
    const known = field.themes.map((t) => t.value);
    const chosen = new Set((values[field.key] ?? []).filter((t) => known.includes(t)));
    const boxes = [];
    const save = () => { values[field.key] = known.filter((t) => chosen.has(t)); onChange(); };
    const group = el("fieldset", { className: "kz-themes" }, el("legend", { textContent: field.label }));
    const setAll = (on) => {
      chosen.clear();
      if (on) known.forEach((t) => chosen.add(t));
      boxes.forEach((b) => { b.checked = on; });
      save();
    };
    group.append(el("div", { className: "kz-themes-all" },
      el("button", { type: "button", className: "kz-link", textContent: tr.t("play.themesAll"), onclick: () => setAll(true) }),
      el("button", { type: "button", className: "kz-link", textContent: tr.t("play.themesNone"), onclick: () => setAll(false) })));
    for (const theme of field.themes) {
      const box = el("input", { type: "checkbox", value: theme.value, checked: chosen.has(theme.value) });
      box.onchange = () => { if (box.checked) chosen.add(theme.value); else chosen.delete(theme.value); save(); };
      boxes.push(box);
      group.append(el("label", { className: "kz-check" }, box, el("span", { textContent: theme.label })));
    }
    group.append(el("small", { textContent: tr.t("play.themesHint") }));
    return group;
  }
  if (field.kind === "teams") return renderTeams(field, values, { el, tr, onChange });
  return null;
}

function renderTeams(field, values, { el, tr, onChange }) {
  const box = el("fieldset", { className: "kz-teams" }, el("legend", { textContent: field.label }));
  const draw = () => {
    const v = teamsValue(field, values);
    values[field.key] = v;
    const count = el("select", {}, Array.from({ length: field.base.max - field.base.min + 1 }, (_, i) => field.base.min + i).map((n) => el("option", { value: String(n), textContent: tr.number(n) })));
    count.value = String(v.count);
    count.onchange = () => { values[field.key] = { ...v, count: Number(count.value) }; draw(); onChange(); };
    const per = el("select", {}, Array.from({ length: (field.base.maxPerTeam ?? 8) }, (_, i) => i + 1).map((n) => el("option", { value: String(n), textContent: tr.number(n) })));
    per.value = String(v.perTeam);
    per.onchange = () => { values[field.key] = { ...v, perTeam: Number(per.value) }; draw(); onChange(); };
    const teams = v.names.map((name, i) => {
      const nameInput = el("input", { value: name, maxLength: 24, placeholder: field.defaultTeam(i), autocomplete: "off", ariaLabel: tr.t("play.teamName", { n: tr.number(i + 1) }) });
      const title = el("span", { textContent: v.names[i] || field.defaultTeam(i) });
      nameInput.onchange = () => { v.names[i] = nameInput.value.trim().slice(0, 24); title.textContent = v.names[i] || field.defaultTeam(i); onChange(); };
      const players = v.players[i].map((p, j) => {
        const input = el("input", { value: p, maxLength: 24, placeholder: field.defaultPlayer(i, j), autocomplete: "off", ariaLabel: tr.t("play.playerName", { team: v.names[i] || field.defaultTeam(i), n: tr.number(j + 1) }) });
        input.onchange = () => { v.players[i][j] = input.value.trim().slice(0, 24); onChange(); };
        return input;
      });
      return el("details", { className: `kz-team team-${i}` },
        el("summary", {}, el("span", { className: "kz-team-dot", ariaHidden: "true" }), title),
        el("label", {}, el("span", { textContent: tr.t("play.teamNameLabel") }), nameInput),
        el("div", { className: "kz-team-players" }, el("span", { textContent: tr.t("play.playersOptional") }), players));
    });
    box.replaceChildren(box.firstChild,
      el("div", { className: "kz-team-counts" },
        el("label", {}, el("span", { textContent: tr.t("play.teamCount") }), count),
        el("label", {}, el("span", { textContent: tr.t("play.perTeam") }), per)),
      ...teams);
  };
  draw();
  return box;
}

// Résumé des réglages : liste de « libellé : valeur ».
export function summarize(fields, values, tr) {
  return fields.map((field) => {
    if (field.kind === "number") return tr.t("play.summaryItem", { label: field.label, value: tr.number(numberValue(field, values)) });
    if (field.kind === "choice") {
      const value = values[field.key] ?? field.base;
      return tr.t("play.summaryItem", { label: field.label, value: field.choices.find((c) => c.value === value)?.label ?? value });
    }
    if (field.kind === "themes") {
      const n = (values[field.key] ?? []).filter((t) => field.themes.some((x) => x.value === t)).length;
      return tr.t("play.summaryItem", { label: field.label, value: n && n < field.themes.length ? tr.t("play.themesCount", { count: n }) : tr.t("play.themeAll") });
    }
    if (field.kind === "teams") return tr.t("play.teamsCount", { count: teamsValue(field, values).count });
    return null;
  }).filter(Boolean);
}
