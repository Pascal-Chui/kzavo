// Chaîne de contrôle complète de KZAVO, en une commande (factory/docs/21-chaine-qualite.md) :
//   npm run verify          (depuis factory/)
// Lance dans l'ordre les tests de la factory, les contrôles de cohérence et de qualité, puis les tests
// du site. S'arrête au premier échec et dit lequel. Aucun réseau, aucun secret, rien n'est publié.
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const factory = join(dirname(fileURLToPath(import.meta.url)), "..");
const repo = join(factory, "..");
// npm sans passer par un shell : son script JavaScript (npm_execpath, fourni par « npm run ») lancé par
// Node lui-même. Hors de npm run, on retombe sur la commande npm.
const npmCli = process.env.npm_execpath && /\.c?js$/.test(process.env.npm_execpath) ? process.env.npm_execpath : null;
const npm = npmCli ? process.execPath : process.platform === "win32" ? "npm.cmd" : "npm";
const npmArgs = (args) => (npmCli ? [npmCli, ...args] : args);

// Python : « python3 » sous Linux et macOS, « python » sous Windows (python3 y est souvent un raccourci vide).
function findPython() {
  for (const cmd of process.platform === "win32" ? ["python", "py", "python3"] : ["python3", "python"]) {
    const r = spawnSync(cmd, ["--version"], { encoding: "utf8" });
    if (r.status === 0 && /Python 3/.test(`${r.stdout}${r.stderr}`)) return cmd;
  }
  return null;
}

const python = findPython();
const steps = [
  ["Tests de la factory (npm test)", npm, npmArgs(["test"]), factory],
  ["Cohérence et qualité (npm run check)", npm, npmArgs(["run", "check"]), factory],
  ["Tests du site (tests/unit.cjs)", process.execPath, ["tests/unit.cjs"], repo],
  ["Contrôles statiques du site (tests/static.py)", python, ["tests/static.py"], repo],
];

const started = Date.now();
for (const [name, cmd, args, cwd] of steps) {
  console.log(`\n▶ ${name}`);
  if (!cmd) { console.error(`✗ ${name} : Python 3 est introuvable. Installe-le (python.org) puis relance npm run verify.`); process.exit(1); }
  const t0 = Date.now();
  // Seul « npm.cmd » (Windows, hors npm run) demande un shell.
  const r = spawnSync(cmd, args, { cwd, stdio: "inherit", shell: cmd === "npm.cmd" });
  if (r.status !== 0) {
    console.error(`\n✗ Échec : ${name}. Corrige le problème ci-dessus, puis relance npm run verify.`);
    process.exit(r.status || 1);
  }
  console.log(`✓ ${name} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
}
console.log(`\n✓ Tout est au vert (${((Date.now() - started) / 1000).toFixed(0)} s).`);
