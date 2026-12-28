// Propositions de nouvelles briques : la bibliothèque ne s'enrichit qu'après décision humaine.
//
//   node scripts/proposals.mjs list
//   node scripts/proposals.mjs add <fichier.proposals.json>     (export de l'atelier)
//   node scripts/proposals.mjs accept <feature> --by <nom> [--note "…"]
//   node scripts/proposals.mjs reject <feature> --by <nom> [--note "…"]
//
// Une proposition acceptée n'ajoute aucun code : elle sert de cahier des charges. Le
// développeur crée ensuite la brique (`node scripts/library.mjs --new <type>`), ses tests
// et son manifeste ; `library.mjs --check` vérifie que tout concorde.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { checkProposal, reviewProposal } from "../builder/proposals.js";
import { formatErrors } from "../schema/validate.js";

const here = dirname(fileURLToPath(import.meta.url));
export const proposalsDir = join(here, "..", "library", "proposals");
const fileOf = (feature, dir) => join(dir, `${feature}.json`);

export function loadProposals(dir = proposalsDir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")));
}

// Ajoute des propositions validées ; une proposition déjà connue gagne les jeux qui la demandent.
export function addProposals(list, dir = proposalsDir) {
  if (!Array.isArray(list)) throw new Error("Le fichier doit contenir une liste de propositions.");
  mkdirSync(dir, { recursive: true });
  const out = [];
  for (const p of list) {
    const errors = checkProposal(p);
    if (errors.length) throw new Error(`Proposition invalide : ${formatErrors(errors).join("; ")}`);
    if (p.status !== "pending-review") throw new Error(`${p.id} : seules les propositions en attente s'ajoutent.`);
    const file = fileOf(p.feature, dir);
    const current = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
    const next = current ? { ...current, games: [...new Set([...(current.games ?? []), ...(p.games ?? [])])], evidence: [...new Set([...current.evidence, ...p.evidence])].slice(0, 10) } : p;
    writeFileSync(file, `${JSON.stringify(next, null, 2)}\n`);
    out.push(next);
  }
  return out;
}

export function decide(feature, { decision, by, note, dir = proposalsDir, now } = {}) {
  const file = fileOf(feature, dir);
  if (!existsSync(file)) throw new Error(`Aucune proposition pour ${feature}.`);
  const next = reviewProposal(JSON.parse(readFileSync(file, "utf8")), { decision, by, note, now });
  writeFileSync(file, `${JSON.stringify(next, null, 2)}\n`);
  return next;
}

function flag(args, name) {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const [command = "list", target, ...rest] = process.argv.slice(2);
  try {
    if (command === "list") {
      const list = loadProposals();
      if (!list.length) console.log("Aucune proposition.");
      for (const p of list) console.log(`${p.status.padEnd(15)} ${p.feature.padEnd(16)} → ${p.suggested.type}  (jeux : ${(p.games ?? []).join(", ") || "—"})`);
    } else if (command === "add") {
      const added = addProposals(JSON.parse(readFileSync(target, "utf8")));
      console.log(`${added.length} proposition(s) enregistrée(s) dans library/proposals/.`);
    } else if (command === "accept" || command === "reject") {
      const p = decide(target, { decision: command === "accept" ? "accepted" : "rejected", by: flag(rest, "--by"), note: flag(rest, "--note") ?? "" });
      console.log(`${p.feature} : ${p.status} par ${p.review.by}.`);
      if (p.status === "accepted") console.log(`Étape suivante : node scripts/library.mjs --new ${p.suggested.type}`);
    } else {
      throw new Error(`Commande inconnue : ${command}`);
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
