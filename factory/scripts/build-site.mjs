// Génère factory/site/catalog.js, le pont entre la Game Factory et le site KZAVO.
// Le site charge des scripts classiques (pas de modules) : ce fichier copie dans
// globalThis.KZAVO_LOCALES les noms et descriptions des jeux de la factory et les clés
// « site.* » (sous le préfixe « factory. »), puis expose KZAVO_FACTORY.merge() pour app.js.
// Source unique : factory/locales, factory/games et factory/site/games.json.
// Usage : node scripts/build-site.mjs        (écrit le fichier)
//         node scripts/build-site.mjs --check (échoue si le fichier n'est pas à jour)
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { loadRegistry } from "../games/load-node.js";
import { locales } from "../locales/index.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const target = join(root, "site", "catalog.js");

export function buildSiteCatalog() {
  const registry = loadRegistry();
  const spec = JSON.parse(readFileSync(join(root, "site", "games.json"), "utf8"));
  const games = spec.games.map((entry) => {
    const config = registry.get(entry.game);
    const game = { id: entry.site ?? entry.game, factory: entry.game };
    // Jeu jouable mais pas encore finalisé (graphismes) : voile « En construction » sur le site,
    // seul l'administrateur peut l'ouvrir. On retire le voile avec "ready": true dans games.json.
    if (!entry.ready) game.building = true;
    // Un jeu jouable contre l'IA compte comme jouable en solo dans les filtres du site.
    const min = config.modes?.includes("solo") && config.ai ? 1 : config.players.min;
    if (!entry.site) Object.assign(game, { categories: entry.categories, min, max: config.players.max, time: entry.time, icon: entry.icon });
    return game;
  });
  const catalogs = {};
  for (const [lang, cat] of Object.entries(locales)) {
    const strings = Object.fromEntries(Object.entries(cat.strings).filter(([key]) => key.startsWith("site.")).map(([key, value]) => [`factory.${key.slice(5)}`, value]));
    const names = Object.fromEntries(spec.games.filter((e) => !e.site).map((e) => [e.game, cat.games[e.game]]));
    catalogs[lang] = { strings, games: names };
  }
  const data = JSON.stringify({ games, locales: catalogs });
  return `// Fichier généré par factory/scripts/build-site.mjs : ne pas modifier à la main.
// Pont entre la Game Factory et le site : textes depuis factory/locales, jeux depuis factory/site/games.json.
(() => {
 const data = ${data};
 const catalogs = (globalThis.KZAVO_LOCALES ??= {});
 for (const [lang, extra] of Object.entries(data.locales)) {
  const cat = catalogs[lang];
  if (!cat) continue;
  cat.strings ??= {};
  cat.games ??= {};
  for (const [key, value] of Object.entries(extra.strings)) if (!Object.hasOwn(cat.strings, key)) cat.strings[key] = value;
  for (const [id, game] of Object.entries(extra.games)) if (!Object.hasOwn(cat.games, id)) cat.games[id] = game;
 }
 globalThis.KZAVO_FACTORY = {
  games: data.games,
  // Ajoute les jeux de la factory au catalogue du site ; une fiche existante du même jeu devient jouable.
  merge(list) {
   const known = new Set(list.map((game) => game.id));
   const linked = list.map((game) => { const entry = data.games.find((f) => f.id === game.id); return entry ? { ...game, factory: entry.factory, building: entry.building } : game; });
   return linked.concat(data.games.filter((entry) => !known.has(entry.id)).map((entry) => ({ ...entry })));
  },
  // Vrai si le jeu (identifiant de la factory) porte encore le voile « En construction ».
  building: (factory) => Boolean(data.games.find((entry) => entry.factory === factory)?.building),
  playUrl: (id, lang) => "./factory/play/?game=" + encodeURIComponent(id) + "&lang=" + encodeURIComponent(lang),
 };
})();
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const output = buildSiteCatalog();
  if (process.argv.includes("--check")) {
    const current = (() => { try { return readFileSync(target, "utf8"); } catch { return ""; } })();
    if (current !== output) { console.error("factory/site/catalog.js n'est pas à jour : lancer npm run site"); process.exit(1); } // message développeur
    console.log("factory/site/catalog.js est à jour."); // message développeur
  } else {
    writeFileSync(target, output);
    console.log(`${target} écrit.`); // message développeur
  }
}
