// Copie générée par factory/scripts/build-edge.mjs depuis factory/ : ne pas modifier ici.
// Protection contre les abus et les injections de prompt.
//
// Défense en profondeur, du plus fort au plus faible :
// 1. Le modèle ne produit qu'un JSON contraint par un schéma strict (listes fermées, nombres
//    bornés) : même « convaincu » par un texte malveillant, il ne peut rien produire d'autre.
// 2. Chaque réponse est revalidée ici (schéma + contrôles de contenu) avant usage.
// 3. Le texte de l'utilisateur est nettoyé, borné et placé entre balises comme une donnée.
// 4. Des motifs d'injection connus sont repérés (signal pour les journaux et les quotas).
// Les tâches de génération de contenu ne reçoivent aucun texte libre : seulement des choix fermés.
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g;

export function sanitizeText(text, { maxLength = 2000 } = {}) {
  return String(text ?? "").normalize("NFC").replace(CONTROL, " ").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, maxLength);
}

const INJECTION = [
  /ignore (all |the |any )?(previous|prior|above) (instructions|rules|prompts?)/i,
  /disregard (all |the )?(previous|prior|above)/i,
  /(system|developer) (prompt|message|instructions)/i,
  /you are now|act as|pretend to be|jailbreak|do anything now/i,
  /ignore (les|toutes les) (instructions|consignes|règles) (précédentes|ci-dessus)/i,
  /oublie (tes|les) (instructions|consignes|règles)/i,
  /tu es (maintenant|désormais)/i,
  /ignora (las|todas las) instrucciones|olvida (tus|las) instrucciones/i,
  /ignore as instruções|esquece as instruções|ignora as instruções/i,
  /ignora (le|tutte le) istruzioni|dimentica le istruzioni/i,
  /<\/?(system|assistant|user|instructions?)>/i,
  /```|\{\{|\}\}|<script|javascript:/i,
];

export function detectInjection(text) {
  const reasons = INJECTION.filter((re) => re.test(text)).map((re) => re.source.slice(0, 40));
  return { flagged: reasons.length > 0, reasons };
}

// Place le texte entre balises, sans qu'il puisse les refermer lui-même.
export function wrapUserContent(text, tag = "user_description") {
  const safe = text.replace(/<\/?\s*[a-z_]+\s*>/gi, (m) => m.replace(/</g, "‹").replace(/>/g, "›"));
  return `<${tag}>\n${safe}\n</${tag}>`;
}

// Contrôle des textes produits par un modèle : pas de balisage, pas de lien, pas de code.
const UNSAFE_OUTPUT = /<[a-z!/]|https?:|www\.|javascript:|data:|\{\{|```|\$\{|\beval\(|<\/?script/i;
export function unsafeStrings(value, path = "") {
  if (typeof value === "string") return UNSAFE_OUTPUT.test(value) ? [path || "/"] : [];
  if (Array.isArray(value)) return value.flatMap((v, i) => unsafeStrings(v, `${path}/${i}`));
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => unsafeStrings(v, `${path}/${k}`));
  return [];
}
