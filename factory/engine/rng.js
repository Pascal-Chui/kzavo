// Générateur pseudo-aléatoire reproductible (mulberry32).
// Son état est un simple entier stocké dans l'état de la partie : une même graine
// et une même suite d'actions redonnent toujours la même partie (sauvegarde, rejeu,
// synchronisation multijoueur, tests).

export function seedFrom(value) {
  if (typeof value === "number" && Number.isFinite(value)) return value | 0;
  let h = 2166136261;
  for (const ch of String(value)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h | 0;
}

export function nextFloat(seed) {
  const s = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, s];
}

// Outils aléatoires liés à un objet porteur d'état ({ rng: entier }).
export function rngApi(holder, key = "rng") {
  const float = () => {
    const [value, next] = nextFloat(holder[key]);
    holder[key] = next;
    return value;
  };
  const int = (min, max) => min + Math.floor(float() * (max - min + 1));
  return {
    float,
    int,
    pick: (list) => list[int(0, list.length - 1)],
    shuffle(list) {
      const copy = [...list];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = int(0, i);
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    },
  };
}
