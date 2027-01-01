// Versions des modules JavaScript du navigateur, pour déjouer le cache de GitHub Pages.
// Les pages de la factory chargent play.js, quiz.js ou studio.js, qui importent des dizaines
// de modules sans numéro de version : un téléphone pouvait garder un ancien module avec un
// nouveau CSS. Ce script calcule une empreinte du contenu de chaque module et écrit dans
// chaque page une table d'import (`importmap`) qui ajoute `?v=empreinte` à chaque import,
// ainsi que la version du module d'entrée. Un module modifié change d'adresse ; les autres
// restent en cache.
//
// Les CSS et scripts classiques de factory/ chargés par ces pages reçoivent aussi l'empreinte
// de leur contenu (?v=…). Ceux de la racine du site restent numérotés à la main.
//
// npm run versions          écrit les tables
// npm run versions -- --check   échoue si une page n'est pas à jour (lancé par npm run check)
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, dirname, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SKIP = new Set(["node_modules", "tests", "scripts", "server", "docs", "research"]);
const PAGES = ["play/index.html", "quiz/index.html", "studio/index.html", "playground/index.html"];
const START = "<!-- kz-versions:start (npm run versions) -->";
const END = "<!-- kz-versions:end -->";

function modules(dir = root, out = []) {
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) { if (!SKIP.has(name)) modules(path, out); }
    else if (name.endsWith(".js")) out.push(path);
  }
  return out;
}
const hash = (path) => createHash("sha1").update(readFileSync(path)).digest("hex").slice(0, 8);
const rel = (from, to) => { const r = relative(from, to).split(sep).join("/"); return r.startsWith(".") ? r : `./${r}`; };

export function render(page) {
  const file = join(root, page), dir = dirname(file);
  let html = readFileSync(file, "utf8");
  const imports = {};
  for (const path of modules()) { const r = rel(dir, path); imports[r] = `${r}?v=${hash(path)}`; }
  const block = `${START}\n<script type="importmap">${JSON.stringify({ imports })}</script>\n${END}`;
  const at = html.indexOf(START);
  if (at >= 0) html = html.slice(0, at) + block + html.slice(html.indexOf(END) + END.length);
  else html = html.replace(/(\n[ \t]*)<script type="module"/, (m, space) => `${space}${block}${m}`);
  // Module d'entrée : sa version suit aussi son contenu.
  html = html.replace(/<script type="module" src="([^"?]+)(\?v=[^"]*)?"><\/script>/g, (m, src) => `<script type="module" src="${src}?v=${hash(join(dir, src))}"></script>`);
  // Feuilles de style et scripts classiques de la factory (play.css, ui/errors.js…) : même
  // empreinte, plus de numéro à augmenter à la main. Les fichiers de la racine du site
  // (styles.css, config.js, auth.js…) gardent leur numéro écrit à la main.
  html = html.replace(/(<(?:link|script)\b[^>]*\b(?:href|src)=")([^"?:]+\.(?:css|js))\?v=[^"]*(")/g, (m, head, src, tail) => {
    if (/type="module"/.test(m)) return m;
    const path = join(dir, src);
    if (!path.startsWith(root + sep)) return m;
    return `${head}${src}?v=${hash(path)}${tail}`;
  });
  return { file, html };
}

// Page d'accueil (racine du site) : seulement le ?v= des fichiers de factory/ qu'elle charge
// (ui/errors.js, site/catalog.js, ui/role.js) ; le reste de la page n'est pas touché.
export function renderHome() {
  const file = join(root, "..", "index.html");
  const html = readFileSync(file, "utf8").replace(/(<(?:link|script)\b[^>]*\b(?:href|src)=")(\.?\/?factory\/[^"?:]+\.(?:css|js))\?v=[^"]*(")/g, (m, head, src, tail) => (/type="module"/.test(m) ? m : `${head}${src}?v=${hash(join(root, "..", src))}${tail}`));
  return { file, html };
}

const check = process.argv.includes("--check");
let stale = 0;
for (const { file, html, page } of [...PAGES.map((page) => ({ page, ...render(page) })), { page: "../index.html", ...renderHome() }]) {
  if (readFileSync(file, "utf8") === html) continue;
  if (check) { stale++; console.error(`${page} : versions des modules à mettre à jour (npm run versions).`); }
  else { writeFileSync(file, html); console.log(`${page} : versions écrites.`); }
}
if (check && stale) process.exit(1);
if (check) console.log("Versions des modules à jour.");
