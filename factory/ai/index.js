// Point d'entrée de la couche IA hybride pour le navigateur et Node.
// Par défaut : seulement le fournisseur déterministe (gratuit, hors ligne). Les autres
// s'ajoutent sur demande explicite (Ollama local, Transformers.js, passerelle distante).
import { createRouter, routerAnalyzer } from "./router.js";
import { createDeterministicProvider } from "./providers/deterministic.js";
import { createOllamaProvider } from "./providers/ollama.js";
import { createTransformersProvider } from "./providers/transformers.js";
import { createGatewayProvider } from "./providers/remote.js";

export function createDefaultRouter({ gateway = null, ollama = null, transformers = null, allowRemote = false, logger = null } = {}) {
  const providers = [createDeterministicProvider()];
  if (ollama) providers.push(createOllamaProvider(ollama));
  if (transformers) providers.push(createTransformersProvider(transformers));
  if (gateway?.url) providers.push(createGatewayProvider(gateway));
  return createRouter({ providers, allowRemote, logger });
}

export { createRouter, routerAnalyzer };
