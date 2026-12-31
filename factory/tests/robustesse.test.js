// Robustesse : adresses piégées, stockage bloqué, liens de quiz trop gros, geste du Serpent.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createTranslator } from "../i18n/translator.js";
import { loadRegistry } from "../games/load-node.js";
import { guestProfile, saveGuest, keepPending, takePending } from "../net/room.js";
import { decodeQuiz, encodeQuiz } from "../ui/quiz-store.js";

test("langue : « ?lang=constructor », « __proto__ » ou « toString » retombent sur le français", () => {
  const { locales } = loadRegistry();
  for (const lang of ["constructor", "__proto__", "toString", "hasOwnProperty", "", null, undefined, 42]) {
    const tr = createTranslator(locales, lang);
    assert.equal(tr.lang, "fr", String(lang));
    assert.equal(typeof tr.number(1200), "string");
  }
  assert.equal(createTranslator(locales, "it").lang, "it");
});

test("salles : un navigateur qui bloque le stockage n'empêche ni d'entrer en salle ni de finir une partie", () => {
  const had = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", { configurable: true, get() { throw new Error("SecurityError"); } });
  try {
    const profile = guestProfile();
    assert.ok(profile.id.startsWith("g"));
    saveGuest(profile);
    keepPending({ game: "nim", outcome: "win" });
    assert.deepEqual(takePending(), []);
  } finally {
    if (had) Object.defineProperty(globalThis, "localStorage", had); else delete globalThis.localStorage;
  }
});

test("quiz partagé : un lien qui se déplie au-delà de la taille permise est refusé sans tout décompresser", async () => {
  // 5 Mo de « a » compressés tiennent en quelques kilo-octets.
  const big = new TextEncoder().encode("a".repeat(5_000_000));
  const packed = new Uint8Array(await new Response(new Blob([big]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer());
  const b64 = Buffer.from(packed).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  assert.ok(b64.length < 20000);
  assert.equal(await decodeQuiz(`z${b64}`), null);
  // Un vrai quiz passe toujours.
  const quiz = { title: "Essai", kind: "choices", lang: "fr", items: [{ q: "Deux plus deux ?", clues: [], choices: ["3", "4", "5", "6"], answer: 1 }] };
  const link = await encodeQuiz(quiz);
  assert.equal(link[0], "z", "lien compressé");
  assert.deepEqual(await decodeQuiz(link), quiz);
});
