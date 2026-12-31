// Installe (ou retire) le crochet Git pre-push qui lance npm run verify avant chaque envoi.
//   npm run hooks:install      installe le crochet
//   npm run hooks:uninstall    le retire
// Facultatif : un envoi urgent peut passer outre avec git push --no-verify.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync, unlinkSync, chmodSync, mkdirSync } from "node:fs";
import { join, isAbsolute } from "node:path";

const MARK = "# kzavo-verify";
const hooksDir = (() => {
  const dir = execFileSync("git", ["rev-parse", "--git-path", "hooks"], { encoding: "utf8" }).trim();
  return isAbsolute(dir) ? dir : join(process.cwd(), dir);
})();
const hook = join(hooksDir, "pre-push");

if (process.argv.includes("--uninstall")) {
  if (existsSync(hook) && readFileSync(hook, "utf8").includes(MARK)) { unlinkSync(hook); console.log("Crochet pre-push retiré."); }
  else console.log("Aucun crochet KZAVO à retirer.");
  process.exit(0);
}

if (existsSync(hook) && !readFileSync(hook, "utf8").includes(MARK)) {
  console.error(`Un autre crochet pre-push existe déjà (${hook}) : il n'est pas remplacé. Ajoute-y « npm --prefix factory run verify ».`);
  process.exit(1);
}
mkdirSync(hooksDir, { recursive: true });
writeFileSync(hook, `#!/bin/sh
${MARK} : installé par npm run hooks:install (factory/scripts/install-hooks.mjs)
# Lance toute la chaîne de contrôle avant d'envoyer. Pour passer outre : git push --no-verify
root="$(git rev-parse --show-toplevel)"
cd "$root/factory" && npm run --silent verify
`, { mode: 0o755 });
try { chmodSync(hook, 0o755); } catch { /* Windows : Git for Windows lance le crochet sans ce droit */ }
console.log(`Crochet pre-push installé : ${hook}\nChaque git push lancera npm run verify (git push --no-verify pour passer outre).`);
