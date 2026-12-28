// Jouer dans le terminal contre l'IA.
// Usage : npm run play -- <id-du-jeu> [nombre-de-joueurs] [difficulté]
// Le joueur 1 est humain, les autres sont joués par l'IA.
import { createInterface } from "node:readline/promises";
import { loadRegistry } from "../games/load-node.js";
import { chooseAction } from "../components/ai.js";
import { renderText, describeAction } from "../renderer/text.js";

const registry = loadRegistry();
const [id, count, difficulty] = process.argv.slice(2);
if (!id || !registry.has(id)) {
  console.log("Jeux disponibles :\n" + registry.list().map((g) => `  ${g.id.padEnd(20)} ${g.name} (${g.players.min}-${g.players.max} joueurs)`).join("\n"));
  process.exit(id ? 1 : 0);
}
const config = registry.get(id);
const players = Number(count) || Math.max(config.players.min, Math.min(2, config.players.max));
const game = registry.create(id, { players, difficulty, seed: Date.now() % 100000, now: Date.now() });
const rl = createInterface({ input: process.stdin, output: process.stdout });
rl.on("close", () => { if (game.status === "playing") { console.log("\nPartie interrompue."); process.exit(0); } });

while (game.status === "playing") {
  const now = Date.now();
  game.tick(now);
  if (game.status !== "playing") break;
  const actors = game.current ? [game.current] : game.players;
  for (const player of actors) {
    if (game.status !== "playing") break;
    const actions = game.legalActions(player);
    if (!actions.length) continue;
    if (player !== "p1") {
      const action = chooseAction(game, player);
      console.log(`→ ${game.view(player).players.find((p) => p.id === player).name} : ${describeAction(game, action)}`);
      game.dispatch({ ...action, at: Date.now() });
      continue;
    }
    console.log("\n" + renderText(game, "p1") + "\n");
    actions.forEach((a, i) => console.log(`  [${i + 1}] ${describeAction(game, a)}`));
    let choice;
    while (!(choice = actions[Number(await rl.question("Ton choix : ")) - 1])) console.log("Choix invalide.");
    const res = game.dispatch({ ...choice, at: Date.now() });
    if (!res.ok) console.log(res.error.message);
  }
}
console.log("\n" + renderText(game, "p1"));
rl.close();
