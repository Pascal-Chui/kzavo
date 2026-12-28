// Diagnostic de la couche IA, sans rien dépenser et sans afficher de secret.
//
//   npm run ai:check              configuration, présence de la clé (jamais sa valeur),
//                                 modèles choisis par l'orchestrateur (liste des modèles : gratuit),
//                                 fournisseurs disponibles, test complet en mode simulé
//   npm run ai:check -- --live    en plus : UN appel réel minuscule à OpenAI (payant, quelques
//                                 dixièmes de centime), seulement si KZAVO_AI_MODE=live
import { loadServerConfig, publicSummary, createServerClient } from "../server/config.mjs";
import { createRouter } from "../ai/router.js";
import { createDeterministicProvider } from "../ai/providers/deterministic.js";
import { createOllamaProvider } from "../ai/providers/ollama.js";
import { createServerProvider } from "../ai/providers/remote.js";
import { TASKS } from "../ai/core/tasks.js";

const config = loadServerConfig();
const summary = publicSummary(config);
console.log("Mode IA :", summary.mode);
console.log("OPENAI_API_KEY :", summary.hasKey ? `présente (${summary.keySource})` : "absente");
console.log("Classe maximale :", summary.maxClass, "| modèles imposés :", JSON.stringify(summary.pins));

// Orchestrateur : découverte des modèles accessibles (gratuit) si la clé est là, sinon catalogue.
const orchestrated = createServerClient({ ...config, mode: config.hasKey ? "live" : "mock" });
const found = await orchestrated.discover();
console.log(found ? "Modèles accessibles (découverts) :" : "Modèles (catalogue par défaut) :", orchestrated.roster().map((e) => `${e.class}=${e.id}`).join(" "));
for (const [name, task] of Object.entries(TASKS)) console.log(`  ${name} → essais : ${orchestrated.orchestrator.plan(task.needs).slice(0, orchestrated.orchestrator.maxAttempts).join(" puis ")}`);
console.log("Plafonds :", JSON.stringify(summary.limits));

const ollama = createOllamaProvider(config.ollama);
console.log("Ollama local :", (await ollama.available()) ? `disponible (${config.ollama.model})` : "absent");

// Test du parcours complet sans réseau : routeur → passerelle → client simulé.
const mock = createServerClient({ ...config, mode: "mock" });
const router = createRouter({ providers: [createDeterministicProvider(), createServerProvider(mock)] });
const det = await router.run("game.analyze", { description: "Deux joueurs alignent quatre pions dans une grille de 6 sur 7." });
const sim = await router.run("game.analyze", { description: "Un jeu de soirée amusant entre amis." }, { allowRemote: true });
console.log("Test simulé : déterministe →", det.tier, "| escalade →", sim.attempts.map((a) => `${a.tier}:${a.outcome}`).join(", "));

if (process.argv.includes("--live")) {
  if (config.mode !== "live" || !config.hasKey) {
    console.log("Appel réel ignoré : il faut KZAVO_AI_MODE=live et une clé.");
  } else {
    const client = createServerClient(config);
    const provider = createServerProvider(client);
    try {
      const r = await provider.run("game.analyze", { description: "Two players take turns dropping discs into a 6 by 7 grid; four in a row wins." });
      console.log("Appel réel : OK, fonctionnalités", r.output.features.join(", "), "| coût", r.costUsd.toFixed(6), "USD");
    } catch (error) {
      console.log("Appel réel : échec", error.code ?? "erreur");
    }
  }
}
