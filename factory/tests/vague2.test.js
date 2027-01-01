// Deuxième vague : générateur de mots, saisie, générateurs d'énigmes et 14 jeux sans IA
// générative. Tests déterministes (graines fixes).
import { test } from "node:test";
import assert from "node:assert/strict";
import { registry, play, autoplay } from "./helpers.js";
import { normalizeWord, parseCustomWords } from "../components/words.js";
import { marksFor } from "../rules/mystery-word.js";
import { score as codeScore } from "../rules/code-breaker.js";
import { arith, sequence, slidingPuzzle, minefield, wordSearch } from "../generators/index.js";
import { rngApi } from "../engine/rng.js";
import { translatorFor, renderText } from "../renderer/text.js";

const rng = (seed = 1) => rngApi({ rng: seed });
const key = (player, k) => ({ type: "entry.key", player, payload: { key: k } });
const submit = (player) => ({ type: "entry.submit", player, payload: {} });
const typeWord = (player, letters) => [...letters.map((l) => key(player, l)), submit(player)];

// ── Générateur de mots ─────────────────────────────────────────────────────
test("mots : normalisation par langue (accents retirés, Ñ gardé en espagnol, Œ en deux lettres)", () => {
  const latin = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  assert.deepEqual(normalizeWord("éléphant", latin).join(""), "ELEPHANT");
  assert.deepEqual(normalizeWord("cœur", latin).join(""), "COEUR");
  assert.deepEqual(normalizeWord("Niños", "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ").join(""), "NIÑOS");
  assert.deepEqual(normalizeWord("Niños", latin).join(""), "NINOS");
  assert.deepEqual(parseCustomWords("chat, Chien ;\n chat,  , loup garou"), ["chat", "Chien", "loup garou"]);
});

test("mots : la banque suit la langue de la partie, repli sur le français", () => {
  const word = (lang) => registry.create("pendu", { players: 1, seed: 3, lang }).state.c.words.deck.map((w) => w.text);
  const fr = word("fr"), es = word("es"), de = word("de");
  assert.ok(fr.includes("girafe") && !fr.includes("jirafa"));
  assert.ok(es.includes("jirafa"));
  assert.deepEqual(de, fr);
  assert.deepEqual(registry.contentFor("pendu", "it"), ["words-it"]);
  assert.deepEqual(registry.contentFor("pendu", "de"), ["words-fr"]);
});

test("mots : thèmes et mots perso choisis par les joueurs, et seulement les réglages permis", () => {
  const animals = registry.create("pendu", { players: 1, overrides: { words: { themes: ["animals"] } } });
  assert.ok(animals.state.c.words.deck.every((w) => w.theme === "animals"));
  const custom = registry.create("fais-deviner", { players: 4, overrides: { words: { custom: "Pikachu, la tour de Pise, mon prof de maths" } } });
  assert.deepEqual(custom.state.c.words.deck.map((w) => w.text).sort(), ["la tour de Pise", "mon prof de maths", "Pikachu"].sort());
  assert.equal(custom.view("p1").modules.words.data.custom, true);
  // Trop peu de mots perso : on garde les thèmes.
  assert.equal(registry.create("fais-deviner", { players: 4, overrides: { words: { custom: "un, deux" } } }).state.c.words.custom, false);
  assert.throws(() => registry.create("pendu", { players: 1, overrides: { words: { letters: false } } }), /réglage non autorisé/);
  assert.throws(() => registry.create("pendu", { players: 1, overrides: { hangman: { maxErrors: 99 } } }), /réglage non autorisé/);
  const listed = registry.list().find((g) => g.id === "mot-mystere").settings;
  assert.deepEqual(listed, [{ id: "words", type: "words", options: ["custom"] }]);
});

test("mots : la pioche reste secrète dans la vue des joueurs", () => {
  const game = registry.create("fais-deviner", { players: 4, seed: 9 });
  const text = JSON.stringify(game.view("p1"));
  assert.ok(!game.state.c.words.deck.some((w) => text.includes(`"${w.text}"`)));
});

// ── Saisie ─────────────────────────────────────────────────────────────────
test("saisie : touches, effacement, longueur exacte et validation", () => {
  const game = registry.create("mot-mystere", { players: 1, seed: 1 });
  assert.equal(game.dispatch(submit("p1")).error.key, "error.entry.empty");
  play(game, [key("p1", "A"), key("p1", "B")]);
  assert.deepEqual(game.dispatch(submit("p1")).error, { code: "INVALID", key: "error.entry.length", params: { n: 5 } });
  assert.equal(game.dispatch(key("p1", "1")).error.key, "error.entry.badKey");
  play(game, [{ type: "entry.erase", player: "p1", payload: {} }]);
  assert.deepEqual(game.view("p1").modules.entry.data.draft, ["A"]);
  play(game, ["B", "C", "D", "E"].map((k) => key("p1", k)));
  assert.equal(game.dispatch(key("p1", "F")).error.key, "error.entry.full");
});

// ── Pendu ──────────────────────────────────────────────────────────────────
test("pendu : bonne lettre = points et on rejoue, mauvaise lettre = erreur et la main passe", () => {
  const game = registry.create("pendu", { players: 2, seed: 5 });
  const word = game.state.c.hangman.word.letters;
  const good = word[0];
  const bad = game.state.c.words.alphabet.find((l) => !word.includes(l));
  play(game, [key("p1", good)]);
  assert.equal(game.current, "p1");
  assert.equal(game.state.c.score.scores.p1, word.filter((l) => l === good).length);
  assert.equal(game.dispatch(key("p1", good)).error.key, "error.entry.disabled");
  play(game, [key("p1", bad)]);
  assert.equal(game.current, "p2");
  assert.equal(game.view("p2").modules.hangman.data.errors, 1);
  assert.ok(!JSON.stringify(game.view("p2")).includes(game.state.c.hangman.word.text));
});

test("pendu : en solo, trop d'erreurs font perdre", () => {
  const game = registry.create("pendu", { players: 1, seed: 2, overrides: { words: { custom: "zzz, zzzz, zzzzz" } } });
  const bad = game.state.c.words.alphabet.filter((l) => l !== "Z");
  for (let i = 0; game.status === "playing"; i++) play(game, [key("p1", bad[i % bad.length])]);
  assert.deepEqual(game.result, { winners: [], draw: false, reason: "finished" });
  assert.equal(translatorFor("fr").t("result.lost"), "Perdu\u00a0!");
});

// ── Mot mystère ────────────────────────────────────────────────────────────
test("mot mystère : marques correctes, y compris avec des lettres en double", () => {
  assert.deepEqual(marksFor([..."ALLEE"], [..."BALLE"]), ["present", "present", "correct", "absent", "correct"]);
  assert.deepEqual(marksFor([..."EEEEE"], [..."VERTE"]), ["absent", "correct", "absent", "absent", "correct"]);
});

test("mot mystère : trouver le mot gagne, la solution reste cachée avant la fin", () => {
  const game = registry.create("mot-mystere", { players: 2, seed: 11 });
  const secret = game.state.c.mystery.secret;
  assert.equal(game.view("p1").modules.mystery.data.solution, null);
  const wrong = [...secret].reverse();
  play(game, typeWord("p1", wrong.join("") === secret.join("") ? ["Z", "Z", "Z", "Z", "Z"] : wrong));
  assert.equal(game.current, "p2");
  play(game, typeWord("p2", secret));
  assert.deepEqual(game.result.winners, ["p2"]);
  assert.equal(game.view("p1").modules.mystery.data.solution, game.state.c.mystery.text);
});

test("mot mystère : l'IA ne connaît pas le mot à l'avance, elle déduit", () => {
  let firstTry = 0;
  for (let seed = 1; seed <= 10; seed++) {
    const game = autoplay(registry.create("mot-mystere", { players: 1, seed, difficulty: "difficile" }));
    if (game.state.c.mystery.tries.length === 1) firstTry++;
    if (game.result.winners.length) assert.ok(game.state.c.mystery.tries.length <= 5);
  }
  assert.ok(firstTry <= 2, `${firstTry} parties gagnées dès le premier essai`);
});

// ── Anagrammes ─────────────────────────────────────────────────────────────
test("anagrammes : une tuile ne sert qu'une fois ; le bon mot rapporte points et bonus", () => {
  const game = registry.create("anagrammes", { players: 2, seed: 4, now: 0 });
  const { tiles, word } = game.state.c.anagram;
  assert.notEqual(tiles.join(""), word.letters.join(""));
  play(game, [{ ...key("p1", "0"), at: 0 }]);
  assert.equal(game.dispatch({ ...key("p1", "0"), at: 0 }).error.key, "error.entry.disabled");
  play(game, [{ type: "entry.erase", player: "p1", payload: {}, at: 0 }]);
  const used = new Set();
  const order = word.letters.map((l) => { const i = tiles.findIndex((t, k) => t === l && !used.has(k)); used.add(i); return String(i); });
  play(game, [...order.map((k) => ({ ...key("p1", k), at: 0 })), { ...submit("p1"), at: 0 }]);
  assert.equal(game.state.c.score.scores.p1, 10);
  assert.equal(game.current, "p2");
});

test("anagrammes : le chrono passe la main et révèle le mot", () => {
  const game = registry.create("anagrammes", { players: 2, seed: 4, now: 0 });
  const text = game.state.c.anagram.word.text;
  game.tick(45000);
  assert.equal(game.current, "p2");
  assert.deepEqual(game.view("p2").modules.anagram.data.last, { text, player: "p1", solved: false });
});

// ── Mots mêlés ─────────────────────────────────────────────────────────────
test("mots mêlés : toucher la première puis la dernière lettre (ou l'inverse) trouve le mot", () => {
  const game = registry.create("mots-meles", { players: 2, seed: 6 });
  const { cols } = game.def.modules.find((m) => m.id === "search").options;
  const words = game.state.c.search.words;
  assert.ok(words.length >= 6);
  const at = (i) => ({ row: Math.floor(i / cols), col: i % cols });
  const tap = (player, i) => ({ type: "search.tap", player, payload: at(i) });
  const w = words[0];
  play(game, [tap("p1", w.cells.at(-1)), tap("p1", w.cells[0])]);
  assert.equal(game.state.c.search.words[0].by, "p1");
  assert.equal(game.state.c.score.scores.p1, w.cells.length);
  assert.equal(game.current, "p1");
  const other = words[1];
  play(game, [tap("p1", other.cells[0]), tap("p1", other.cells[0] === 0 ? 1 : 0)]);
  if (!game.state.c.search.words[1].by) assert.equal(game.current, "p2");
});

test("mots mêlés : chaque mot caché se lit bien dans la grille", () => {
  const r = rng(12);
  const words = ["CHAT", "LAPIN", "OURS", "TIGRE"].map((w) => [...w]);
  const { letters, placed } = wordSearch(r, { words, rows: 8, cols: 8, directions: ["h", "v", "d", "r"], alphabet: [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"] });
  assert.equal(placed.length, 4);
  for (const p of placed) assert.equal(p.cells.map((c) => letters[c]).join(""), p.word.join(""));
});

// ── Fais deviner / Qui suis-je ? ───────────────────────────────────────────
test("fais deviner : carte cachée avant « C'est parti », chrono lancé au départ, points à l'équipe", () => {
  const game = registry.create("fais-deviner", { players: 4, seed: 8, now: 0 });
  assert.equal(game.view("p1").modules.clues.data.card, null);
  assert.equal(game.view("p1").modules.timer.data.deadline, null);
  game.tick(100000);
  assert.equal(game.current, "p1", "le chrono ne tourne pas tant que le tour n'a pas commencé");
  play(game, [{ type: "clues.start", player: "p1", payload: {}, at: 100000 }]);
  assert.ok(game.view("p1").modules.clues.data.card.text);
  play(game, [{ type: "clues.found", player: "p1", payload: {}, at: 101000 }, { type: "clues.skip", player: "p1", payload: {}, at: 102000 }, { type: "clues.found", player: "p1", payload: {}, at: 103000 }]);
  assert.deepEqual(game.state.c.score.scores, { A: 2, B: 0 });
  game.tick(160000);
  assert.equal(game.current, "p2");
  assert.deepEqual(game.view("p2").modules.clues.data.lastTurn.found, 2);
  assert.equal(game.view("p2").modules.clues.data.card, null);
});

test("qui suis-je ? : même règle, autre réglage : le point va au joueur qui devine", () => {
  const game = registry.create("qui-suis-je", { players: 3, seed: 8, now: 0 });
  assert.equal(game.view("p1").modules.clues.data.holder, "guesser");
  play(game, [{ type: "clues.start", player: "p1", payload: {}, at: 0 }, { type: "clues.found", player: "p1", payload: {}, at: 1000 }]);
  assert.deepEqual(game.state.c.score.scores, { p1: 1, p2: 0, p3: 0 });
  assert.ok(["characters", "animals", "jobs"].includes(game.state.c.clues.card.theme));
});

// ── L'intrus ───────────────────────────────────────────────────────────────
test("intrus : chacun ne voit que son rôle, l'intrus n'a que le thème, le vote décide", () => {
  const game = registry.create("intrus", { players: 4, seed: 3 });
  const { intruder, word } = game.state.c.role;
  assert.equal(game.view("p2").modules.role.data.role, null, "p2 ne voit rien pendant le tour de p1");
  for (const p of ["p1", "p2", "p3", "p4"]) {
    const role = game.view(p).modules.role.data.role;
    if (p === intruder) assert.deepEqual(role, { intruder: true, theme: word.theme });
    else assert.deepEqual(role, { intruder: false, word: word.text, theme: word.theme });
    assert.ok(game.view(p).modules.role.data.secret);
    play(game, [{ type: "role.seen", player: p, payload: {} }]);
  }
  assert.equal(game.view("p1").modules.role.data.phase, "talk");
  play(game, [{ type: "role.vote", player: "p3", payload: {} }]);
  assert.equal(game.dispatch({ type: "role.vote", player: "p1", payload: { target: "p1" } }).error.key, "error.role.self");
  const someoneElse = ["p1", "p2", "p3", "p4"].find((p) => p !== intruder);
  for (const p of ["p1", "p2", "p3", "p4"]) play(game, [{ type: "role.vote", player: p, payload: { target: p === intruder ? someoneElse : intruder } }]);
  assert.deepEqual(game.result.winners.sort(), ["p1", "p2", "p3", "p4"].filter((p) => p !== intruder));
});

// ── Plus ou moins ──────────────────────────────────────────────────────────
test("plus ou moins : indices, nombre hors limites refusé, l'IA trouve par dichotomie", () => {
  const game = registry.create("plus-moins", { players: 1, seed: 21 });
  const secret = game.state.c.number.secret;
  assert.equal(game.view("p1").modules.number.data.secret, null);
  const guess = secret === 50 ? 51 : 50;
  play(game, typeWord("p1", [...String(guess)]));
  assert.equal(game.state.c.number.tries[0].hint, guess < secret ? "higher" : "lower");
  play(game, [key("p1", "1"), key("p1", "0"), key("p1", "1")]);
  assert.deepEqual(game.dispatch(submit("p1")).error.params, { min: 1, max: 100 });
  for (let seed = 1; seed <= 15; seed++) {
    const g = autoplay(registry.create("plus-moins", { players: 1, seed, difficulty: "difficile" }));
    assert.deepEqual(g.result.winners, ["p1"], `graine ${seed}`);
  }
});

// ── Code secret ────────────────────────────────────────────────────────────
test("code secret : bien placées et mal placées, avec répétitions", () => {
  assert.deepEqual(codeScore(["red", "red", "blue", "green"], ["red", "blue", "red", "yellow"]), { exact: 1, near: 2 });
  assert.deepEqual(codeScore(["blue", "blue", "blue", "blue"], ["red", "blue", "red", "yellow"]), { exact: 1, near: 0 });
  for (let seed = 1; seed <= 8; seed++) {
    const game = autoplay(registry.create("code-secret", { players: 1, seed, difficulty: "normal" }), { settings: { accuracy: 1 } });
    assert.deepEqual(game.result.winners, ["p1"], `graine ${seed}`);
  }
});

// ── Démineur ───────────────────────────────────────────────────────────────
test("démineur : le premier coup n'est jamais une mine, les zéros s'ouvrent en cascade, drapeau protège", () => {
  for (let seed = 1; seed <= 20; seed++) {
    const game = registry.create("demineur", { players: 1, seed });
    play(game, [{ type: "mines.reveal", player: "p1", payload: { row: 4, col: 4 } }]);
    assert.equal(game.status, "playing", `graine ${seed}`);
    assert.ok(game.state.c.mines.open.length >= 1);
    assert.equal(game.view("p1").modules.mines.data.cells[4 * 9 + 4].count, 0);
  }
  const game = registry.create("demineur", { players: 1, seed: 1 });
  play(game, [{ type: "mines.mode", player: "p1", payload: {} }, { type: "mines.flag", player: "p1", payload: { row: 0, col: 0 } }, { type: "mines.mode", player: "p1", payload: {} }]);
  assert.equal(game.dispatch({ type: "mines.reveal", player: "p1", payload: { row: 0, col: 0 } }).error.key, "error.mines.flagged");
  assert.deepEqual(minefield(rng(3), { rows: 5, cols: 5, mines: 16, safe: { row: 2, col: 2 } }).filter((i) => [6, 7, 8, 11, 12, 13, 16, 17, 18].includes(i)), []);
});

// ── Taquin ─────────────────────────────────────────────────────────────────
test("taquin : mélange soluble, seul un voisin de la case vide glisse, l'indice mène à la solution", () => {
  const { tiles } = slidingPuzzle(rng(5), { size: 4, moves: 100 });
  assert.deepEqual([...tiles].sort((a, b) => a - b), [...Array(16).keys()]);
  const game = registry.create("taquin", { players: 1, seed: 5 });
  const blank = game.state.c.puzzle.tiles.indexOf(0);
  const far = [0, 2, 6, 8].find((i) => i !== blank && Math.abs((i % 3) - (blank % 3)) + Math.abs(Math.floor(i / 3) - Math.floor(blank / 3)) > 1);
  assert.equal(game.dispatch({ type: "puzzle.move", player: "p1", payload: { index: far } }).error.key, "error.sliding.notNext");
  // Un coup au hasard puis l'indice : on revient quand même à la solution.
  play(game, [game.legalActions("p1")[0]]);
  autoplay(game);
  assert.deepEqual(game.result.winners, ["p1"]);
});

// ── Questions générées et devinettes à indices ─────────────────────────────
test("générateurs : calcul et suites justes, et reproductibles", () => {
  for (let seed = 1; seed <= 50; seed++) {
    const q = arith(rng(seed), { ops: ["+", "-", "×", "÷"], max: 30 });
    const { a, op, b } = q.prompt.params;
    const expected = { "+": a + b, "-": a - b, "×": a * b, "÷": a / b }[op];
    assert.equal(q.labels[q.answer], expected);
    assert.equal(new Set(q.labels).size, 4);
    assert.ok(Number.isInteger(expected) && expected >= 0);
    const s = sequence(rng(seed));
    assert.equal(s.prompt.params.terms.split(", ").length, 5);
    assert.deepEqual(sequence(rng(seed)), s);
  }
  const game = registry.create("calcul-mental", { players: 1, seed: 9 });
  const view = game.view("p1").modules.questions.data;
  assert.equal(view.total, 10);
  assert.ok(view.current.prompt.key === "gen.arith" && view.current.labels.length === 4);
  assert.match(renderText(game, "p1", translatorFor("it")), /= \?/);
});

test("devinettes à indices : un indice de plus toutes les huit secondes, réponse cachée", () => {
  const game = registry.create("devinettes-indices", { players: 1, seed: 2, now: 0 });
  const clues = () => game.view("p1").modules.questions.data.current.clues;
  assert.equal(clues(), 1);
  game.tick(8000);
  assert.equal(clues(), 2);
  game.tick(16500);
  assert.equal(clues(), 3);
  assert.ok(!JSON.stringify(game.view("p1").modules.questions.data.current).includes("answer"));
  const out = renderText(game, "p1", translatorFor("pt"));
  assert.match(out, /Pista 3/);
});

// ── Ensemble ───────────────────────────────────────────────────────────────
test("les 14 jeux de la vague se jouent jusqu'au bout dans les cinq langues", () => {
  const wave = ["pendu", "mot-mystere", "anagrammes", "mots-meles", "fais-deviner", "qui-suis-je", "intrus", "devinettes-indices", "calcul-mental", "suites-logiques", "plus-moins", "code-secret", "demineur", "taquin"];
  for (const id of wave) {
    const { players, difficulties } = registry.list().find((g) => g.id === id);
    for (const lang of ["fr", "en", "es", "pt", "it"]) {
      for (const difficulty of difficulties) {
        const game = autoplay(registry.create(id, { players: Math.max(players.min, Math.min(2, players.max)), seed: 31, lang, difficulty }));
        assert.equal(game.status, "ended", `${id} ${lang} ${difficulty}`);
      }
    }
  }
});

test("sauvegarde : la langue et les réglages sont enregistrés avec la partie", () => {
  const game = registry.create("pendu", { players: 1, seed: 1, lang: "es", overrides: { words: { themes: ["food"] } } });
  const save = game.save();
  assert.equal(save.lang, "es");
  assert.deepEqual(save.overrides, { words: { themes: ["food"] } });
});
