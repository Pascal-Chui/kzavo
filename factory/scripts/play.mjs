// Jouer dans le terminal contre l'IA.
// Usage : npm run play -- <id-du-jeu> [nombre-de-joueurs] [difficulté] [--lang=en]
// Le joueur 1 est humain, les autres sont joués par l'IA. Tous les textes viennent de factory/locales.
import { createInterface } from "node:readline/promises";
import { loadRegistry } from "../games/load-node.js";
import { chooseAction } from "../components/ai.js";
import { renderText, describeAction, nameOf } from "../renderer/text.js";

const args = process.argv.slice(2);
const lang = (args.find((a) => a.startsWith("--lang=")) || "--lang=fr").slice(7);
const [id, count, difficulty] = args.filter((a) => !a.startsWith("--"));
const registry = loadRegistry();
const tr = registry.translator(lang);
if (!id || !registry.has(id)) {
  console.log(tr.t("ui.gamesAvailable") + "\n" + registry.list({ lang }).map((g) => `  ${g.id.padEnd(20)} ${g.name} (${tr.t("ui.playersRange", { min: g.players.min, max: g.players.max })})`).join("\n"));
  process.exit(id ? 1 : 0);
}
const config = registry.get(id);
const players = Number(count) || Math.max(config.players.min, Math.min(2, config.players.max));
const game = registry.create(id, { players, difficulty, seed: Date.now() % 100000, now: Date.now() });
const rl = createInterface({ input: process.stdin, output: process.stdout });
rl.on("close", () => { if (game.status === "playing") { console.log("\n" + tr.t("ui.interrupted")); process.exit(0); } });

while (game.status === "playing") {
  game.tick(Date.now());
  if (game.status !== "playing") break;
  const actors = game.current ? [game.current] : game.players;
  for (const player of actors) {
    if (game.status !== "playing") break;
    const actions = game.legalActions(player);
    if (!actions.length) continue;
    if (player !== "p1") {
      const action = chooseAction(game, player);
      console.log(tr.t("ui.aiMove", { player: nameOf(game.view(player), player, tr), action: describeAction(game, action, tr) }));
      game.dispatch({ ...action, at: Date.now() });
      continue;
    }
    console.log("\n" + renderText(game, "p1", tr) + "\n");
    actions.forEach((a, i) => console.log(`  [${i + 1}] ${describeAction(game, a, tr)}`));
    let choice;
    while (!(choice = actions[Number(await rl.question(tr.t("ui.yourChoice"))) - 1])) console.log(tr.t("ui.invalidChoice"));
    const res = game.dispatch({ ...choice, at: Date.now() });
    if (!res.ok) console.log(tr.error(res.error));
  }
}
console.log("\n" + renderText(game, "p1", tr));
rl.close();
