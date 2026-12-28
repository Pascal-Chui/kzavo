// Fournisseur navigateur Transformers.js (WebGPU si disponible, sinon WebAssembly).
// Désactivé par défaut : un modèle pèse des dizaines de mégaoctets, à télécharger seulement
// si l'utilisateur l'accepte. Gratuit, et rien ne quitte l'appareil.
//
// Tâche : text.classify { text, labels } → { label, score } (classification « zero-shot »),
// par exemple pour trier des mots proposés par les joueurs avant une partie.
// La bibliothèque est chargée à la demande depuis un CDN, à version figée.
export const TRANSFORMERS_URL = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1";

export function createTransformersProvider({ enabled = false, model = "Xenova/mobilebert-uncased-mnli", loader = () => import(/* @vite-ignore */ TRANSFORMERS_URL) } = {}) {
  let pipe = null;
  const device = () => (typeof navigator !== "undefined" && navigator.gpu ? "webgpu" : "wasm");
  return {
    id: `transformers:${model}`,
    tier: "local",
    supports: (task) => task === "text.classify",
    available: async () => enabled && typeof window !== "undefined" && typeof WebAssembly !== "undefined",
    async run(task, { text, labels }) {
      if (!Array.isArray(labels) || labels.length < 2 || labels.length > 10) throw new Error("text.classify : 2 à 10 étiquettes");
      if (!pipe) {
        const { pipeline } = await loader();
        pipe = await pipeline("zero-shot-classification", model, { device: device() });
      }
      const result = await pipe(String(text).slice(0, 500), labels);
      return { output: { label: result.labels[0], score: result.scores[0] }, confidence: result.scores[0], costUsd: 0 };
    },
  };
}
