// Partie de l'atelier indépendante du DOM (testée sous Node, voir tests/studio.test.js).
import { createRouter, routerAnalyzer } from "../ai/router.js";
import { createDeterministicProvider } from "../ai/providers/deterministic.js";
import { createGatewayProvider } from "../ai/providers/remote.js";
import { deterministicAnalyzer } from "../builder/builder.js";

export { buildGame, checkDraft, updateDraft, previewRegistry, makeDraft } from "../builder/builder.js";

// Analyseurs proposés par l'atelier :
//   local  → analyse déterministe (lexique), gratuite et hors ligne
//   remote → routeur autorisé à escalader vers la passerelle si l'analyse locale hésite
// Sans passerelle active (non configurée, désactivée, plafond atteint), `remote` reste
// l'analyse locale : aucun appel payant n'est possible.
export async function routerAnalyzerFor({ url = null, getToken, fetch: fetchImpl } = {}) {
  const local = { local: deterministicAnalyzer, remote: deterministicAnalyzer };
  if (!url) return { analyzer: local, remoteReady: false };
  const gateway = createGatewayProvider({ url, getToken, ...(fetchImpl ? { fetch: fetchImpl } : {}) });
  const remoteReady = await gateway.available().catch(() => false);
  if (!remoteReady) return { analyzer: local, remoteReady: false };
  const router = createRouter({ providers: [createDeterministicProvider(), gateway], allowRemote: false });
  return { analyzer: { local: deterministicAnalyzer, remote: routerAnalyzer(router, { allowRemote: true }) }, remoteReady: true };
}
