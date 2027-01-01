// Contrôles de qualité du dépôt KZAVO (factory/docs/21-chaine-qualite.md).
// Chaque contrôle renvoie une liste de problèmes, chacun avec un message clair et la façon de le corriger.
//
//   node scripts/quality.mjs              lance tous les contrôles (échoue au moindre problème)
//   node scripts/quality.mjs --baseline   réécrit la palette de référence (couleurs et variantes de bouton)
//
// Contrôles : code mort (fichiers, exports, clés de traduction), clés du site absentes, couleurs et
// boutons hors charte, jeux absents du catalogue, codes d'erreur non documentés ou jamais utilisés.
// Le texte en dur, les clés manquantes de la factory, la parité des cinq langues et la fin de chaque
// partie sont vérifiés par npm test (design.test.js, i18n.test.js, games.test.js) et tests/unit.cjs.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const ALLOW_FILE = join(repo, "factory/scripts/quality-allow.json");
const BASELINE_FILE = join(repo, "factory/scripts/quality-baseline.json");
const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Fichiers suivis par Git (le dossier a-faire/ est hors du site).
export function repoFiles(root = repo) {
  let list;
  try {
    list = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], { cwd: root, encoding: "utf8" }).split("\n");
  } catch {
    throw new Error("quality : git est nécessaire pour lister les fichiers du dépôt.");
  }
  return [...new Set(list.filter(Boolean))].filter((f) => !f.startsWith("a-faire/") && existsSync(join(root, f)));
}

const TEXT = /\.(js|mjs|cjs|html|css|json|py|ts|toml|sql|svg|yml|yaml)$/;
const isTest = (f) => f.startsWith("factory/tests/") || f.startsWith("tests/");
const isQuality = (f) => f.startsWith("factory/scripts/quality");
// Commentaires retirés (une mention dans un commentaire ne prouve pas qu'un nom sert).
// Prudent : seulement les blocs /* … */ qui ouvrent une ligne et les // précédés d'un blanc (une
// chaîne comme "tests/*.js" ou une adresse https:// reste intacte).
export const stripComments = (code) => code.replace(/^[ \t]*\/\*[\s\S]*?\*\//gm, " ").replace(/(^|[ \t])\/\/.*$/gm, "$1");
const isLocale = (f) => /^(factory\/)?locales\/[a-z]{2}\.js$/.test(f) || f === "factory/site/catalog.js";
const isDoc = (f) => f.endsWith(".md");

export function loadSources(root = repo) {
  const files = repoFiles(root);
  const text = new Map();
  for (const f of files) if (TEXT.test(f)) text.set(f, readFileSync(join(root, f), "utf8"));
  return { root, files, text };
}

// ── Gabarits dynamiques ────────────────────────────────────────────────────────────────────────
// Une chaîne construite (`gem.${k}`, `die-${n}.svg`, "balloon-" + name) peut produire une clé ou un
// nom de fichier : on la transforme en expression régulière pour ne jamais signaler à tort.
function templates(code) {
  const out = [];
  const inner = [];
  // Gabarits `…${…}…` : on lit chaque gabarit en sautant les ${…} imbriqués.
  for (let i = code.indexOf("`"); i !== -1; i = code.indexOf("`", i + 1)) {
    const parts = [""];
    const alts = [];
    let j = i + 1;
    for (; j < code.length && code[j] !== "`"; j++) {
      if (code[j] === "\\") { parts[parts.length - 1] += code[j + 1] ?? ""; j++; continue; }
      if (code[j] === "$" && code[j + 1] === "{") {
        let depth = 1; j += 2;
        const from = j;
        while (j < code.length && depth) { if (code[j] === "{") depth++; else if (code[j] === "}") depth--; if (depth) j++; }
        const expr = code.slice(from, j);
        inner.push(expr);
        // `${a ? "disc" : "stone"}.${x}` : les chaînes de l'expression sont des valeurs possibles.
        const literals = [...expr.matchAll(/"([\w-]+)"|'([\w-]+)'/g)].map((m) => m[1] ?? m[2]);
        if (literals.length && /\?/.test(expr)) alts.push({ at: parts.length, literals });
        parts.push("");
        continue;
      }
      parts[parts.length - 1] += code[j];
    }
    if (parts.length > 1) {
      out.push(parts);
      for (const { at, literals } of alts) for (const lit of literals) {
        const copy = [...parts];
        copy[at - 1] += lit + copy[at];
        copy.splice(at, 1);
        out.push(copy);
      }
    }
    i = j;
  }
  // Gabarits imbriqués dans une expression : `${tr.t(`studio.stage.${e.stage}`)}`.
  for (const expr of inner) if (expr.includes("`")) out.push(...templates(expr));
  // Concaténations "a." + x (+ ".b").
  for (const m of code.matchAll(/["']([^"'\n]*)["']\s*\+\s*[\w.$?()[\]]+(?:\s*\+\s*["']([^"'\n]*)["'])?/g)) out.push([m[1], m[2] ?? ""]);
  return out;
}
const toRegex = (parts) => new RegExp(`^${parts.map(esc).join("[^\\s]+")}$`);

// ── 1. Code mort ───────────────────────────────────────────────────────────────────────────────
export function deadFiles({ files, text }, allow) {
  // Un fichier cité seulement par un test, par la doc ou par les listes de la chaîne qualité est mort.
  // Les tables d'import générées (npm run versions) citent tous les modules : elles ne prouvent rien.
  const code = [...text].filter(([f]) => !isDoc(f) && !isTest(f) && !isQuality(f) && !f.endsWith(".sql"))
    .map(([f, t]) => [f, /\.(m?js|css)$/.test(f) ? stripComments(t) : f.endsWith(".html") ? t.replace(/<script type="importmap">[\s\S]*?<\/script>/g, "") : t]);
  const dyn = [];
  for (const [f, t] of code) if (/\.(m?js|html|css)$/.test(f)) for (const parts of templates(t)) {
    const last = parts[parts.length - 1];
    if (!/\.(svg|webp|png|json|js|mjs|css|html)$/.test(last)) continue;
    // Chemin construit (`../play/dice/die-${v}.svg`) : comparé à la fin du chemin du fichier.
    // Il faut au moins trois caractères fixes en plus de l'extension (`${id}.js` ne prouve rien).
    const fixed = parts.map((p, k) => (k === 0 ? p.replace(/^(\.\.?\/)+/, "") : p));
    if (fixed.join("").replace(/\.[a-z]+$/, "").replace(/\//g, "").length < 3) continue;
    dyn.push(new RegExp(`(^|/)${fixed.map(esc).join("[^/\\s]+")}$`));
  }
  const problems = [];
  for (const f of files) {
    if (Object.keys(allow.files).some((p) => matchGlob(p, f))) continue;
    const name = basename(f), stem = name.replace(/\.[^.]+$/, "");
    let used = false;
    for (const [g, t] of code) {
      if (g === f) continue;
      // Le nom seul, sans extension, ne compte que dans une donnée JSON (« content »: "capitales").
      if (t.includes(name) || t.includes(`/${stem}"`) || (g.endsWith(".json") && t.includes(`"${stem}"`))) { used = true; break; }
    }
    if (!used) used = dyn.some((re) => re.test(f));
    if (!used) problems.push(`fichier inutilisé : ${f} (aucune page, aucun script ni aucune donnée ne le cite). Supprime-le, ou ajoute-le à quality-allow.json avec la raison.`);
  }
  return problems;
}

function matchGlob(pattern, file) {
  const re = new RegExp(`^${pattern.split("**").map((s) => s.split("*").map(esc).join("[^/]*")).join(".*")}$`);
  return re.test(file);
}

export function deadExports({ text }, allow) {
  const code = [...text].filter(([f]) => /\.(m?js|cjs|html)$/.test(f) && !isLocale(f) && !isQuality(f)).map(([f, t]) => [f, stripComments(t)]);
  const problems = [];
  for (const [f, t] of code) {
    if (!/\.m?js$/.test(f)) continue;
    const names = [...t.matchAll(/^export\s+(?:async\s+)?(?:function\*?|const|let|class)\s+([A-Za-z_$][\w$]*)/gm)].map((m) => m[1]);
    // export { a, b as c } : le nom exporté est celui qui doit servir ailleurs.
    for (const m of t.matchAll(/^export\s*\{([^}]*)\}(?!\s*from)/gm)) for (const part of m[1].split(",")) { const n = part.trim().split(/\s+as\s+/).pop(); if (n) names.push(n); }
    for (const id of names) {
      if (`${f}:${id}` in allow.exports) continue;
      const re = new RegExp(`(?<![\\w$])(?<!(?:^|[^.])\\.)${esc(id)}(?![\\w$])`, "g");
      const own = (t.match(re) || []).length - (t.match(new RegExp(`^export\\s*\\{[^}]*\\b${esc(id)}\\b`, "m")) ? 1 : 0);
      if (own > 1) continue; // utilisé dans son propre fichier
      if (code.some(([g, u]) => g !== f && new RegExp(`(^|[^\\w$])${esc(id)}(?![\\w$])`).test(u))) continue;
      problems.push(`export inutilisé : ${id} dans ${f} (ni importé, ni utilisé dans son fichier). Supprime-le.`);
    }
  }
  return problems;
}

const PLURAL = /\.(zero|one|two|few|many|other)$/;
// Clés de la section « strings » (indentées de quatre espaces), noms des jeux exclus.
export const catalogKeys = (source) => [...(source.split(/^  "strings": \{/m)[1] ?? source).split(/^  \},?$/m)[0].matchAll(/^\s{4}"([^"]+)":/gm)].map((m) => m[1]);

export function deadKeys({ text }, allow) {
  // Une clé citée seulement par un test ou par la chaîne qualité n'est pas utilisée.
  const hay = [...text].filter(([f]) => !isLocale(f) && !isDoc(f) && !isTest(f) && !isQuality(f)).map(([, t]) => t).join("\n");
  const patterns = [];
  for (const [f, t] of text) if (!isLocale(f) && !isTest(f) && !isQuality(f) && /\.(m?js|html)$/.test(f)) {
    for (const parts of templates(t)) {
      const joined = parts.join("");
      if (!parts.some((p) => /[\w]\.$|^\.[\w]/.test(p))) continue; // pas une clé « a.b »
      if (/[\s<>="/:]/.test(joined)) continue;
      patterns.push(toRegex(parts));
    }
  }
  const used = (k) => {
    const base = k.replace(PLURAL, "");
    for (const s of [k, base]) if (hay.includes(`"${s}"`) || hay.includes(`'${s}'`) || hay.includes(`\`${s}\``)) return true;
    const re = patterns.find((p) => p.test(k) || p.test(base));
    if (re) families.set(re.source, (families.get(re.source) ?? 0) + 1);
    return Boolean(re);
  };
  const families = new Map();
  const problems = [];
  const check = (file, prefixer = (k) => k) => {
    for (const k of catalogKeys(text.get(file))) {
      if (k in allow.keys || used(prefixer(k))) continue;
      problems.push(`clé de traduction inutilisée : « ${k} » (${file}). Supprime-la des cinq langues.`);
    }
  };
  check("factory/locales/fr.js", (k) => (k.startsWith("site.") ? `factory.${k.slice(5)}` : k));
  check("locales/fr.js");
  deadKeys.families = families; // familles de clés gardées par un gabarit (--families), à relire à la main
  return problems;
}

// Clés du site utilisées par index.html et app.js mais absentes d'une des cinq langues du site.
export function siteKeys({ text }) {
  const problems = [];
  const langs = ["fr", "en", "es", "pt", "it"];
  const factory = new Set(catalogKeys(text.get("factory/locales/fr.js")).filter((k) => k.startsWith("site.")).map((k) => `factory.${k.slice(5)}`));
  const html = text.get("index.html") ?? "";
  const keys = new Set([...html.matchAll(/data-i18n(?:-[a-z-]+)?="([^"]+)"/g)].map((m) => m[1]));
  for (const m of (text.get("app.js") ?? "").matchAll(/\b(?:t|h|I18n\.t|translateCount)\(\s*"([a-zA-Z][\w-]*(?:\.[\w-]+)+)"/g)) keys.add(m[1]);
  for (const lang of langs) {
    const own = new Set(catalogKeys(text.get(`locales/${lang}.js`) ?? ""));
    for (const k of keys) if (!own.has(k) && !own.has(`${k}.one`) && !factory.has(k) && !k.startsWith("game.")) problems.push(`clé du site absente en ${lang} : « ${k} » (locales/${lang}.js). Ajoute-la dans les cinq langues.`);
  }
  return problems;
}

// Une clé écrite deux fois dans un catalogue : la seconde efface la première sans bruit.
export function duplicateKeys({ text }) {
  const problems = [];
  for (const lang of ["fr", "en", "es", "pt", "it"]) for (const file of [`factory/locales/${lang}.js`, `locales/${lang}.js`]) {
    const source = text.get(file) ?? "";
    // Chaque section du catalogue (strings, games, questions, quizzes) : clés à 4 espaces.
    const sections = [...source.matchAll(/^  "([a-z]+)": \{\n([\s\S]*?)^  \},?$/gm)];
    if (!sections.some(([, name, body]) => name === "strings" && /^ {4}"/m.test(body))) problems.push(`catalogue illisible pour la chaîne qualité : ${file} (section « strings » introuvable ou vide ; garde la mise en forme à 2 et 4 espaces).`);
    for (const [, name, body] of sections) {
      const seen = new Set();
      for (const [, k] of body.matchAll(/^ {4}"([^"]+)":/gm)) {
        if (seen.has(k)) problems.push(`clé de traduction en double : « ${k} » (${file}, section ${name}). La seconde remplace la première ; renomme l'une des deux.`);
        seen.add(k);
      }
    }
  }
  return problems;
}

// ── 2. Charte : couleurs et boutons ────────────────────────────────────────────────────────────
// Tout le code du site est lu, sauf tests, catalogues de textes, outils et documentation.
const STYLED = (f) => /\.(css|html|m?js)$/.test(f) && !isTest(f) && !isLocale(f) && !f.startsWith("factory/scripts/") && !f.startsWith("supabase/") && !f.startsWith("factory/server/")
  || /^factory\/(games|content|library\/components)\/[^/]+\.json$/.test(f);
// Couleurs écrites : #rgb, #rgba, #rrggbb, #rrggbbaa, rgb(), rgba(), hsl(), hsla() (minuscules, sans espaces).
const hexes = (t) => [
  ...[...t.matchAll(/#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![0-9a-zA-Z_-])/g)].map((m) => m[0].toLowerCase()),
  ...[...t.matchAll(/\b(?:rgba?|hsla?)\([^()]*\)/gi)].map((m) => m[0].toLowerCase().replace(/\s+/g, "")),
];
export function palette({ text }) {
  const colors = new Set(), buttons = new Set();
  for (const [f, t] of text) {
    if (!STYLED(f)) continue;
    // Les ancres #id dans le HTML ne sont pas des couleurs : on ne lit que les styles et le code.
    const styles = f.endsWith(".html") ? [...t.matchAll(/<style[^>]*>([\s\S]*?)<\/style>|style="([^"]*)"/g)].map((m) => m[1] ?? m[2]).join("\n") : f.endsWith(".json") ? t : stripComments(t);
    for (const c of hexes(styles)) colors.add(c);
    if (f.endsWith(".json")) continue;
    // Variantes de bouton : .button.x dans un style, ou « button x » dans une liste de classes.
    for (const m of styles.matchAll(/\.button\.([a-zA-Z][\w-]*)/g)) buttons.add(m[1]);
    for (const m of t.matchAll(/(?:class(?:Name)?\s*[=:]\s*|classList\.add\()\s*["'`]button((?:\s+[a-zA-Z][\w-]*)+)/g)) for (const w of m[1].trim().split(/\s+/)) buttons.add(w);
  }
  return { colors: [...colors].sort(), buttons: [...buttons].sort() };
}
export function designRules(sources, baseline) {
  const design = readFileSync(join(sources.root, "DESIGN.md"), "utf8");
  const allowed = new Set([...hexes(design), ...baseline.colors]);
  const { colors, buttons } = palette(sources);
  const problems = [];
  for (const c of colors) if (!allowed.has(c)) {
    const where = [...sources.text].filter(([f, t]) => STYLED(f) && hexes(t).includes(c)).map(([f]) => f).slice(0, 3).join(", ");
    problems.push(`couleur hors charte : ${c} (${where}). Utilise une couleur de DESIGN.md (section 4) ou une variable de styles.css ; une nouvelle couleur demande l'accord du propriétaire.`);
  }
  const okButtons = new Set(["primary", "dark", ...baseline.buttons]);
  for (const b of buttons) if (!okButtons.has(b)) problems.push(`bouton hors charte : « button ${b} » (.button.${b}). N'utilise que .button, .button.primary, .button.dark et .kz-link (AGENTS.md, section 2 bis) ; un nouvel habillage de bouton demande l'accord du propriétaire.`);
  return problems;
}

// ── 3. Jeux : manifeste, catalogue du site, cinq langues ───────────────────────────────────────
export function gameRules({ files, text }, allow) {
  const problems = [];
  const json = (f) => JSON.parse(text.get(f));
  const games = files.filter((f) => /^factory\/games\/[^/]+\.json$/.test(f) && !f.endsWith("manifest.json")).map((f) => basename(f, ".json"));
  const manifest = new Set(json("factory/games/manifest.json").games);
  const site = new Set(json("factory/site/games.json").games.map((g) => g.game));
  for (const id of games) {
    const config = json(`factory/games/${id}.json`);
    if (config.id !== id) problems.push(`jeu ${id} : l'identifiant du fichier (${config.id}) diffère du nom du fichier.`);
    if (!manifest.has(id)) problems.push(`jeu ${id} absent de factory/games/manifest.json : lance npm run versions ou ajoute-le.`);
    if (!site.has(id) && !(id in allow.offCatalog)) problems.push(`jeu ${id} absent du catalogue (factory/site/games.json) : ajoute sa ligne puis npm run site.`);
    if (!(config.components ?? []).some((m) => /^(victory|rule\.|realtime|puzzle|questions)/.test(m.type ?? ""))) problems.push(`jeu ${id} : aucune condition de fin (module victory ou règle rule.*) ; une partie doit finir par un gagnant, une égalité ou un score.`);
    for (const lang of ["fr", "en", "es", "pt", "it"]) {
      const cat = text.get(`factory/locales/${lang}.js`) ?? "";
      if (!new RegExp(`^    "${esc(id)}": \\{\\s*\\n?\\s*"name":`, "m").test(cat)) problems.push(`jeu ${id} : nom absent en ${lang} (section games de factory/locales/${lang}.js).`);
    }
  }
  for (const id of manifest) if (!games.includes(id)) problems.push(`manifest.json cite ${id}, qui n'existe pas dans factory/games/.`);
  for (const id of site) if (!games.includes(id)) problems.push(`site/games.json cite ${id}, qui n'existe pas dans factory/games/.`);
  return problems;
}

// ── 4. Codes d'erreur : utilisés ⇔ documentés ──────────────────────────────────────────────────
const LITERAL = /["'`]([a-z0-9][a-zA-Z0-9._-]{2,79})["'`]/g;
const CALL = /(?:KZAVO_ERRORS\??\.(?:report|info)\??\.?|\bshowLoadError)\(([^,)]*)/g;
// Codes signalés : premier argument de report()/info() et des fonctions de la page de jeu qui les
// appellent (showLoadError), guillemets simples, doubles ou gabarit, choix compris
// (info(host ? "room.closed" : "room.left")). Dans errors.js, les codes émis par report("…") eux-mêmes.
export function usedErrorCodes({ text }, allow = { dynamicErrorCodes: {} }) {
  const codes = new Set();
  const dynamic = [];
  for (const [f, raw] of text) {
    if (!/\.(m?js|html)$/.test(f) || isTest(f) || isLocale(f) || isQuality(f)) continue;
    const t = stripComments(raw);
    if (f === "factory/ui/errors.js") for (const m of t.matchAll(/["'`](js\.[a-z-]+)["'`]/g)) codes.add(m[1]);
    for (const m of t.matchAll(CALL)) {
      const arg = m[1].trim();
      const found = [...arg.matchAll(LITERAL)].map((x) => x[1]);
      found.forEach((c) => codes.add(c));
      if (!found.length && !/^(\(|function|async)/.test(arg) && arg) dynamic.push({ file: f, arg });
    }
    // Table de correspondance de la page de quiz : codes de la passerelle → code affiché et journalisé.
    const map = f === "factory/quiz/quiz.js" ? t.match(/const ERRORS = \{([^}]*)\}/) : null;
    if (map) for (const m of map[1].matchAll(/"([a-z]+\.[A-Za-z]+)"/g)) codes.add(m[1]);
    if (f === "factory/quiz/quiz.js") for (const m of t.matchAll(/\?\?\s*"([a-z]+\.[A-Za-z]+)"/g)) codes.add(m[1]);
  }
  codes.delete("play.building"); // jeu en construction : affiché, jamais journalisé (showLoadError)
  usedErrorCodes.dynamic = dynamic.filter((d) => !(`${d.file}:${d.arg}` in (allow.dynamicErrorCodes ?? {})));
  return codes;
}
export function documentedErrorCodes(doc) {
  const sections = ["Codes", "Événements"].map((title) => doc.split(new RegExp(`^## ${title}`, "m"))[1]?.split(/^## /m)[0] ?? "").join("\n");
  return new Set([...sections.matchAll(/^\| `([^`]+)`/gm)].map((m) => m[1]));
}
export function errorRules(sources, allow = { dynamicErrorCodes: {} }) {
  const doc = readFileSync(join(sources.root, "factory/docs/20-erreurs.md"), "utf8");
  const used = usedErrorCodes(sources, allow), documented = documentedErrorCodes(doc);
  const problems = [];
  for (const d of usedErrorCodes.dynamic) problems.push(`code d'erreur non littéral dans ${d.file} : report(${d.arg}, …). Écris le code en toutes lettres (il doit pouvoir être vérifié), ou ajoute « ${d.file}:${d.arg} » à dynamicErrorCodes de quality-allow.json avec la raison.`);
  for (const c of used) if (!documented.has(c)) problems.push(`code d'erreur non documenté : ${c}. Ajoute-le au tableau « Codes » de factory/docs/20-erreurs.md.`);
  for (const c of documented) if (!used.has(c)) problems.push(`code d'erreur documenté mais jamais utilisé : ${c}. Retire-le de 20-erreurs.md ou signale-le dans le code.`);
  return problems;
}

// ── Lancement ──────────────────────────────────────────────────────────────────────────────────
export function runAll(root = repo, sources = loadSources(root)) {
  const allow = readJson(ALLOW_FILE);
  const baseline = readJson(BASELINE_FILE);
  return [
    ["code mort : fichiers", deadFiles(sources, allow)],
    ["code mort : exports", deadExports(sources, allow)],
    ["code mort : clés de traduction", deadKeys(sources, allow)],
    ["clés du site dans les cinq langues", siteKeys(sources)],
    ["clés de traduction en double", duplicateKeys(sources)],
    ["charte : couleurs et boutons", designRules(sources, baseline)],
    ["jeux : catalogue, fin de partie, noms", gameRules(sources, allow)],
    ["codes d'erreur documentés et utilisés", errorRules(sources, allow)],
  ];
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (process.argv.includes("--baseline")) {
    const p = palette(loadSources());
    writeFileSync(BASELINE_FILE, `${JSON.stringify({ note: "Palette existante, figée : une couleur ou une variante de bouton absente d'ici et de DESIGN.md fait échouer npm run check. Ne pas réécrire sans l'accord du propriétaire (node scripts/quality.mjs --baseline).", ...p }, null, 1)}\n`);
    console.log(`Palette de référence écrite : ${p.colors.length} couleurs, ${p.buttons.length} variantes de bouton.`);
  } else if (process.argv.includes("--families")) {
    const sources = loadSources();
    deadKeys(sources, readJson(ALLOW_FILE));
    console.log("Familles de clés gardées par une chaîne construite (à relire : chaque clé sert-elle encore ?)");
    for (const [re, n] of [...deadKeys.families].sort((a, b) => b[1] - a[1])) console.log(`${String(n).padStart(4)}  ${re}`);
  } else {
    let failed = 0;
    for (const [name, problems] of runAll()) {
      if (!problems.length) { console.log(`ok    ${name}`); continue; }
      failed += problems.length;
      console.log(`ÉCHEC ${name} (${problems.length})`);
      for (const p of problems.slice(0, 40)) console.log(`      - ${p}`);
      if (problems.length > 40) console.log(`      … et ${problems.length - 40} autres`);
    }
    if (failed) { console.error(`\nContrôles de qualité : ${failed} problème(s). Voir factory/docs/21-chaine-qualite.md.`); process.exit(1); }
    console.log("Contrôles de qualité : tout est en ordre.");
  }
}
