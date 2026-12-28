// Importe un brouillon de l'atelier (kzavo-draft/1) dans la factory, après relecture humaine.
//
//   node scripts/import-draft.mjs <brouillon.draft.json> --id <nouvel-id> [--dry-run]
//
// Étapes : schéma du brouillon → nouvel identifiant stable → validation complète (schéma,
// fabrique, bibliothèque, simulation) → écriture de games/<id>.json, des noms dans les cinq
// catalogues de langue et de games/manifest.json. Le brouillon ne contient que des
// composants autorisés et des paramètres : aucun code n'est importé.
// Les langues encore marquées « à traduire » reçoivent le texte de l'auteur : à relire.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { checkDraft } from "../builder/builder.js";
import { validateGame } from "../builder/validate.js";
import { ComponentLibrary } from "../library/registry.js";
import { loadRegistry, manifest } from "../games/load-node.js";
import { formatErrors } from "../schema/validate.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const ID = /^[a-z][a-z0-9-]{2,40}$/;
const LANGS = ["fr", "en", "es", "pt", "it"];

// Ajoute une entrée en tête de la section "games" d'un catalogue, sans reformater le reste.
export function insertGameTexts(source, id, texts) {
  const lines = source.split("\n");
  const i = lines.findIndex((l) => /^\s*"games": \{\s*$/.test(l));
  if (i < 0) throw new Error("section games introuvable");
  if (lines.some((l) => l.startsWith(`    ${JSON.stringify(id)}: {`))) throw new Error(`${id} existe déjà dans ce catalogue`);
  const entry = [`    ${JSON.stringify(id)}: {`, `      "name": ${JSON.stringify(texts.name)},`, `      "description": ${JSON.stringify(texts.description)}`, "    },"];
  lines.splice(i + 1, 0, ...entry);
  return lines.join("\n");
}

export function prepareImport(draft, id, { registry = loadRegistry(), library = new ComponentLibrary() } = {}) {
  const schemaErrors = checkDraft(draft);
  if (schemaErrors.length) return { ok: false, problems: formatErrors(schemaErrors) };
  if (!ID.test(id ?? "")) return { ok: false, problems: [`identifiant invalide (${ID})`] };
  if (registry.has(id)) return { ok: false, problems: [`le jeu ${id} existe déjà`] };
  const config = { ...structuredClone(draft.config), id };
  const validation = validateGame(config, { library, content: registry.content, lang: draft.sourceLang });
  if (!validation.ok) return { ok: false, problems: validation.errors.map((e) => `${e.stage} ${e.key} ${e.path} ${JSON.stringify(e.params)}`) };
  return { ok: true, config, texts: draft.texts, needsTranslation: draft.needsTranslation, warnings: validation.warnings };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const file = args.find((a) => !a.startsWith("--") && args[args.indexOf(a) - 1] !== "--id");
  const id = args[args.indexOf("--id") + 1];
  try {
    if (!file || !args.includes("--id")) throw new Error("Usage : node scripts/import-draft.mjs <brouillon.json> --id <nouvel-id> [--dry-run]");
    const plan = prepareImport(JSON.parse(readFileSync(file, "utf8")), id);
    if (!plan.ok) throw new Error(`Brouillon refusé :\n  ${plan.problems.join("\n  ")}`);
    for (const w of plan.warnings) console.warn(`attention : ${w.key} ${JSON.stringify(w.params)}`);
    if (args.includes("--dry-run")) {
      console.log(`Brouillon valide : ${id} peut être importé.`);
    } else {
      const target = join(root, "games", `${id}.json`);
      if (existsSync(target)) throw new Error(`${target} existe déjà`);
      writeFileSync(target, `${JSON.stringify(plan.config, null, 2)}\n`);
      for (const lang of LANGS) {
        const path = join(root, "locales", `${lang}.js`);
        writeFileSync(path, insertGameTexts(readFileSync(path, "utf8"), id, plan.texts[lang]));
      }
      writeFileSync(join(root, "games", "manifest.json"), `${JSON.stringify(manifest(), null, 2)}\n`);
      console.log(`Importé : games/${id}.json, noms dans locales/*.js, games/manifest.json.`);
      if (plan.needsTranslation.length) console.log(`À traduire avant publication : ${plan.needsTranslation.join(", ")}.`);
      console.log("Pour l'afficher sur le site : ajouter une ligne dans site/games.json puis npm run site.");
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
