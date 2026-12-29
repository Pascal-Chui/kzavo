// Copie générée par factory/scripts/build-edge.mjs depuis factory/ : ne pas modifier ici.
// Quiz créé par un joueur (avec l'aide de l'IA ou à la main) : une seule langue, celle du
// créateur. Deux formes : questions à 4 propositions, ou énigmes à 10 indices (du plus
// difficile au plus facile) avec 4 propositions. Validé à la sortie de l'IA, à l'ouverture
// d'un lien de partage et avant chaque partie.
export const QUIZ_LANGS = ["fr", "en", "es", "pt", "it"];
export const QUIZ_KINDS = ["choices", "clues"];
export const QUIZ_CLUES = 10;

const text = (min, max) => ({ type: "string", minLength: min, maxLength: max });

export const quizSchema = {
  type: "object",
  additionalProperties: false,
  required: ["title", "kind", "lang", "items"],
  properties: {
    title: text(3, 80),
    kind: { type: "string", enum: QUIZ_KINDS },
    lang: { type: "string", enum: QUIZ_LANGS },
    items: {
      type: "array",
      minItems: 1,
      maxItems: 20,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["q", "clues", "choices", "answer"],
        properties: {
          q: text(3, 300),
          clues: { type: "array", maxItems: QUIZ_CLUES, items: text(2, 200) },
          choices: { type: "array", minItems: 4, maxItems: 4, items: text(1, 90) },
          answer: { type: "integer", minimum: 0, maximum: 3 },
        },
      },
    },
  },
};

// Contrôles que le schéma ne sait pas exprimer : nombre d'indices selon la forme,
// propositions distinctes, réponse jamais écrite dans un indice.
export function quizProblems(quiz) {
  const out = [];
  quiz.items.forEach((item, i) => {
    if (quiz.kind === "clues" && item.clues.length !== QUIZ_CLUES) out.push(`item ${i} : ${QUIZ_CLUES} indices attendus`);
    if (quiz.kind === "choices" && item.clues.length) out.push(`item ${i} : pas d'indices pour une question simple`);
    const norm = item.choices.map((c) => c.trim().toLowerCase());
    if (new Set(norm).size !== 4) out.push(`item ${i} : propositions en double`);
    const answer = norm[item.answer];
    if (answer.length > 3 && item.clues.some((c) => c.toLowerCase().includes(answer))) out.push(`item ${i} : la réponse apparaît dans un indice`);
  });
  return out;
}

// Banque de la brique « questions » pour une partie : textes en ligne (champ `text`),
// identifiants propres au quiz.
export function quizBank(quiz) {
  return quiz.items.map((item, i) => ({ id: `qp-${i + 1}`, choices: 4, answer: item.answer, ...(quiz.kind === "clues" ? { clues: item.clues.length } : {}), text: { q: item.q, clues: item.clues, choices: item.choices } }));
}

// Réglages de partie (surcharges de modules) pour le jeu « quiz-perso ».
export function quizOverrides(quiz) {
  const clues = quiz.kind === "clues";
  return {
    timer: { ms: clues ? 60000 : 25000 },
    questions: { bank: quizBank(quiz), count: quiz.items.length, points: 100, speedBonus: clues ? 0 : 50, clueMs: 6000, clueScoring: clues },
  };
}
