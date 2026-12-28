// Copie générée par factory/scripts/build-edge.mjs depuis factory/ : ne pas modifier ici.
// Cache mémoire LRU avec durée de vie : une même demande (tâche, modèle, entrée) ne coûte
// qu'une fois. Clé = empreinte de la demande ; aucune donnée en clair n'est gardée comme clé.
export function stableStringify(value) {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  if (value && typeof value === "object") return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${stableStringify(value[k])}`).join(",")}}`;
  return JSON.stringify(value);
}

// FNV-1a sur 2 × 32 bits : rapide, suffisant pour une clé de cache (pas pour la sécurité).
export function fingerprint(value) {
  const text = stableStringify(value);
  let a = 0x811c9dc5, b = 0x01000193 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 16777619);
    b = Math.imul(b ^ c, 2246822519);
  }
  return (a >>> 0).toString(16).padStart(8, "0") + (b >>> 0).toString(16).padStart(8, "0");
}

export function createCache({ maxEntries = 200, ttlMs = 24 * 3600 * 1000, now = () => Date.now() } = {}) {
  const map = new Map();
  let hits = 0, misses = 0;
  return {
    get(key) {
      const entry = map.get(key);
      if (!entry || entry.expires <= now()) { if (entry) map.delete(key); misses++; return undefined; }
      map.delete(key);
      map.set(key, entry); // le plus récent en dernier
      hits++;
      return structuredClone(entry.value);
    },
    set(key, value) {
      map.delete(key);
      map.set(key, { value: structuredClone(value), expires: now() + ttlMs });
      while (map.size > maxEntries) map.delete(map.keys().next().value);
    },
    clear() { map.clear(); },
    stats: () => ({ size: map.size, hits, misses }),
  };
}
