// Mot de passe (passe-mots) : réglages par défaut, pause, niveaux, équipes et joueurs,
// scores entre les séries, classement final et pilotage au clavier.
// Voir docs/18-ecran-et-mot-de-passe.md.
import { test } from "node:test";
import assert from "node:assert/strict";
import { registry, createWithoutCountdown } from "./helpers.js";
import { translatorFor, renderText } from "../renderer/text.js";
import { playerMark, roman } from "../rules/word-series.js";
import wordSeries from "../rules/word-series.js";
import { pickAction } from "../ui/presenter.js";

const LANGS = ["fr", "en", "es", "pt", "it"];
// Comme la page de jeu : chaque « joueur » est une équipe, nommée « Équipe 1 », « Équipe 2 »…
const TEAMS = [{ id: "p1", nameKey: "series.team.1" }, { id: "p2", nameKey: "series.team.2" }];
// Les tests partent sans le décompte « 3, 2, 1, Go » (testé à part) : le mot apparaît à « Prêts ! ».
const create = (options = {}) => createWithoutCountdown("passe-mots", { players: TEAMS, seed: 3, now: 0, lang: "fr", ...options });
const series = (game, player = game.current) => game.view(player).modules.series.data;
const act = (game, type, at, player = game.current) => {
  const res = game.dispatch({ type, player, at });
  assert.ok(res.ok, `${type} refusé : ${res.error?.key}`);
};

test("réglages par défaut : chrono de 50 s, 5 séries par équipe, 2 équipes, difficulté normale", () => {
  const game = create();
  const data = series(game);
  assert.equal(data.seconds, 50);
  assert.equal(data.totalSeries, 5);
  assert.equal(game.players.length, 2);
  assert.equal(game.def.difficulty, "normal");
  assert.equal(wordSeries.defaults.seconds, 50);
  assert.equal(wordSeries.defaults.series, 5);
  // Le panneau propose équipes, chrono, séries et thèmes.
  const setting = registry.list({ lang: "fr" }).find((g) => g.id === "passe-mots").settings.find((s) => s.id === "series");
  assert.deepEqual(setting.options, ["roster", "seconds", "series", "themes"]);
  assert.equal(wordSeries.settingsSpec.roster.kind, "teams");
  // Libellé clair : « par équipe ».
  assert.match(translatorFor("fr").t("settings.rule.word-series.series"), /par équipe/);
  act(game, "series.start", 0);
  assert.equal(series(game).deadline, 50000);
});

test("pause : le chrono ne bouge pas, le mot est masqué, la reprise rend le temps restant", () => {
  const game = create();
  // Pas de pause avant « Prêts ! » : il n'y a pas de chrono.
  assert.equal(game.dispatch({ type: "pause.pause", player: "p1", at: 0 }).ok, false);
  act(game, "series.start", 0);
  act(game, "pause.pause", 10000);
  let data = series(game);
  assert.equal(data.paused, true);
  assert.equal(data.word, null, "mot masqué pendant la pause");
  assert.equal(data.deadline, null);
  assert.equal(data.left, 40000);
  // Le temps passe… bien au-delà des 50 s : rien n'expire.
  game.tick(200000);
  data = series(game);
  assert.equal(data.phase, "word");
  assert.equal(data.left, 40000, "le chrono ne bouge pas pendant la pause");
  // Ni trouvé ni passé pendant la pause.
  const found = game.dispatch({ type: "series.found", player: "p1", at: 201000 });
  assert.equal(found.ok, false);
  assert.equal(found.error.key, "error.series.paused");
  assert.deepEqual(game.legalActions("p1").map((a) => a.type), ["pause.resume"]);
  // N'importe quelle équipe peut reprendre (contestation réglée).
  act(game, "pause.resume", 210000, "p2");
  data = series(game);
  assert.equal(data.paused, false);
  assert.equal(data.deadline, 250000, "40 s restantes après la reprise");
  assert.ok(data.word?.word);
  game.tick(249000);
  assert.equal(series(game).phase, "word");
  game.tick(250000);
  assert.equal(series(game).phase, "end", "le temps restant s'est écoulé après la reprise");
});

test("pause : le chrono générique (timer) est lui aussi gelé", async () => {
  const { createGame } = await import("../factory/factory.js");
  const game = createGame({
    format: "kzavo-game/1", id: "essai-pause", version: 1, players: { min: 1, max: 1 }, modes: ["solo"],
    components: [{ id: "turns", type: "turns" }, { id: "timer", type: "timer", options: { ms: 10000, startOn: ["game.start"] } }, { id: "pause", type: "pause" }, { id: "score", type: "score" }, { id: "victory", type: "victory", options: { conditions: [{ kind: "scoreAtLeast", score: "score", value: 99 }] } }],
  }, { players: 1, now: 0 });
  assert.equal(game.view("p1").modules.timer.data.deadline, 10000);
  game.dispatch({ type: "pause.pause", player: "p1", at: 2000 });
  game.tick(60000);
  assert.equal(game.view("p1").modules.timer.data.deadline, 10000, "pas d'expiration pendant la pause");
  game.dispatch({ type: "pause.resume", player: "p1", at: 61000 });
  assert.equal(game.view("p1").modules.timer.data.deadline, 69000);
});

test("niveaux : chaque difficulté donne le mélange de mots attendu", () => {
  const expected = {
    facile: ["easy", "easy", "easy", "easy", "medium"],
    normal: ["easy", "easy", "medium", "medium", "hard"],
    moyen: ["easy", "medium", "medium", "medium", "hard"],
    difficile: ["medium", "medium", "hard", "hard", "hard"],
    expert: ["medium", "hard", "hard", "hard", "hard"],
  };
  const info = registry.list({ lang: "fr" }).find((g) => g.id === "passe-mots");
  assert.deepEqual(info.difficulties, Object.keys(expected));
  for (const lang of LANGS) {
    for (const [level, mix] of Object.entries(expected)) {
      const game = create({ difficulty: level, lang });
      act(game, "series.start", 0);
      const words = game.state.c.series.words;
      assert.deepEqual(words.map((w) => w.level), mix, `${lang} ${level}`);
      // Le mot tiré est bien du niveau voulu dans la banque.
      const bank = game.def.modules.find((m) => m.id === "series").options.bank;
      for (const w of words) assert.ok(bank.themes[w.theme][w.level].includes(w.word), `${lang} ${level} ${w.word}`);
      // Chrono inchangé par la difficulté (réglé dans le panneau).
      assert.equal(series(game).seconds, 50);
    }
  }
});

test("niveau expert : les mots difficiles viennent de la fin des listes (les plus rares)", () => {
  for (let seed = 1; seed <= 20; seed++) {
    const game = create({ difficulty: "expert", seed });
    act(game, "series.start", 0);
    const bank = game.def.modules.find((m) => m.id === "series").options.bank;
    for (const w of game.state.c.series.words.filter((x) => x.level === "hard")) {
      const list = bank.themes[w.theme].hard;
      assert.ok(list.indexOf(w.word) >= Math.floor(list.length / 2), `${w.word} pas assez rare`);
    }
  }
});

test("équipes et joueurs : noms saisis, noms par défaut, rotation de celui qui fait deviner", () => {
  // Noms par défaut : chiffres, lettres, chiffres romains, lettres grecques.
  assert.deepEqual([0, 1, 2].map((j) => playerMark(0, j)), ["1", "2", "3"]);
  assert.deepEqual([0, 1, 2, 3, 4].map((j) => playerMark(1, j)), ["A", "B", "C", "D", "E"]);
  assert.deepEqual([0, 1, 2, 3].map((j) => playerMark(2, j)), ["I", "II", "III", "IV"]);
  assert.deepEqual([0, 1, 2].map((j) => playerMark(3, j)), ["α", "β", "γ"]);
  assert.equal(roman(9), "IX");
  const fr = translatorFor("fr");
  assert.equal(fr.t("series.defaultPlayer", { mark: playerMark(1, 0) }), "Joueur A");
  assert.equal(fr.t("series.team.1"), "Équipe 1");

  // Équipes nommées et joueurs saisis (comme le fait la page de jeu).
  const game = createWithoutCountdown("passe-mots", {
    players: [{ id: "p1", name: "Les Lions" }, { id: "p2", nameKey: "series.team.2" }],
    seed: 5, now: 0, lang: "fr",
    overrides: { series: { roster: [["Ana", "Bob"], ["", ""]], seconds: 30, series: 2 } },
  });
  const text = (g) => renderText(g, g.current, fr);
  assert.match(text(game), /Les Lions, prête\u00a0\?/);
  assert.match(text(game), /Fait deviner\u00a0: Ana/);
  const playSeries = (at) => {
    act(game, "series.start", at);
    game.tick(at + 31000);
    act(game, "series.next", at + 32000);
  };
  playSeries(0);
  assert.match(text(game), /Équipe 2, prête\u00a0\?/);
  assert.match(text(game), /Fait deviner\u00a0: Joueur A/, "joueur par défaut de l'équipe 2");
  playSeries(100000);
  // Fin du tour : écran des scores, puis l'équipe 1 avec son deuxième joueur.
  assert.equal(series(game).phase, "scores");
  act(game, "series.next", 140000);
  assert.match(text(game), /Fait deviner\u00a0: Bob/);
  playSeries(200000);
  assert.match(text(game), /Fait deviner\u00a0: Joueur B/);
});

test("scores entre les séries, classement final et fin de partie (gagnant ou égalité)", () => {
  const game = create({ overrides: { series: { series: 2, seconds: 20 } } });
  let at = 0;
  const run = (foundCount) => {
    act(game, "series.start", at += 1000);
    for (let i = 0; i < foundCount; i++) act(game, "series.found", at += 1000);
    if (series(game).phase === "word") game.tick(at += 30000);
    assert.equal(series(game).phase, "end");
    assert.equal(series(game).gained, game.state.c.series.words.reduce((s, w) => s + (w.points ?? 0), 0));
    act(game, "series.next", at += 1000);
  };
  run(5); // équipe 1 : toute la série
  assert.equal(series(game).phase, "ready");
  run(0); // équipe 2 : rien
  assert.equal(series(game).phase, "scores");
  assert.match(renderText(game, game.current, translatorFor("fr")), /Scores après la série 1/);
  act(game, "series.next", at += 1000);
  run(1);
  run(1);
  assert.equal(game.status, "ended");
  assert.deepEqual(game.result.winners, ["p1"]);
  for (const lang of LANGS) {
    const out = renderText(game, "p1", translatorFor(lang));
    assert.ok(!/series\.|\{|\}/.test(out), `${lang} : clé ou paramètre non traduit\n${out}`);
  }
  assert.match(renderText(game, "p1", translatorFor("fr")), /Classement final[\s\S]*1\. Équipe 1/);

  // Égalité : aucune équipe ne trouve de mot.
  const tie = create({ overrides: { series: { series: 1, seconds: 10 } } });
  for (let i = 0; i < 2; i++) {
    act(tie, "series.start", (i + 1) * 100000);
    tie.tick((i + 1) * 100000 + 11000);
    act(tie, "series.next", (i + 1) * 100000 + 12000);
  }
  assert.equal(tie.status, "ended");
  assert.equal(tie.result.draw, true);
});

test("le mot n'est jamais dans la vue avant « Prêts ! »", () => {
  const game = create();
  const view = JSON.stringify(game.view("p1"));
  for (const level of ["easy", "medium", "hard"]) {
    for (const theme of Object.values(game.def.modules.find((m) => m.id === "series").options.bank.themes)) {
      for (const word of theme[level].slice(0, 3)) assert.ok(!view.includes(`"${word}"`), word);
    }
  }
  assert.equal(series(game).word, null);
});

test("pilotage diaporama : flèches, Entrée, Espace, P et télécommande", () => {
  const keys = wordSeries.presenterKeys;
  const game = create();
  const legal = () => game.legalActions(game.current);
  assert.equal(pickAction(keys, legal(), "ArrowRight").type, "series.start");
  assert.equal(pickAction(keys, legal(), " ").type, "series.start");
  assert.equal(pickAction(keys, legal(), "ArrowLeft"), null);
  act(game, "series.start", 0);
  assert.equal(pickAction(keys, legal(), "Enter").type, "series.found");
  assert.equal(pickAction(keys, legal(), "PageDown").type, "series.found");
  assert.equal(pickAction(keys, legal(), "ArrowLeft").type, "series.pass");
  assert.equal(pickAction(keys, legal(), "PageUp").type, "series.pass");
  assert.equal(pickAction(keys, legal(), " ").type, "pause.pause");
  assert.equal(pickAction(keys, legal(), "P").type, "pause.pause");
  assert.equal(pickAction(keys, legal(), ".").type, "pause.pause", "touche « écran noir » d'une télécommande");
  act(game, "pause.pause", 1000);
  assert.equal(pickAction(keys, legal(), " ").type, "pause.resume");
  assert.equal(pickAction(keys, legal(), "ArrowRight").type, "pause.resume");
  assert.equal(pickAction(keys, legal(), "ArrowLeft"), null, "pas de « passer » pendant la pause");
  assert.equal(pickAction(keys, legal(), "x"), null);
});

test("mots passés : visibles à côté du mot, un toucher les remet à l'écran", () => {
  const game = create();
  act(game, "series.start", 0);
  const first = series(game).word.word;
  assert.deepEqual(series(game).passed, [], "aucun mot passé au départ");
  act(game, "series.pass", 1000);
  let data = series(game);
  assert.deepEqual(data.passed.map((w) => w.word), [first], "le mot passé attend à côté");
  const second = data.word.word;
  assert.notEqual(second, first);
  const recall = game.legalActions("p1").find((a) => a.type === "series.recall");
  assert.deepEqual(recall.payload, { index: data.passed[0].index });
  // Le mot passé revient à l'écran, le mot qu'il remplace revient juste après.
  assert.ok(game.dispatch({ ...recall, at: 2000 }).ok);
  data = series(game);
  assert.equal(data.word.word, first);
  assert.deepEqual(data.passed, [], "le mot affiché n'est plus dans la liste");
  act(game, "series.found", 3000);
  assert.equal(series(game).word.word, second);
  // Pendant une pause, ni mot ni liste.
  act(game, "series.pass", 4000);
  act(game, "pause.pause", 5000);
  assert.deepEqual(series(game).passed, []);
  assert.equal(game.dispatch({ type: "series.recall", player: "p1", at: 5000, payload: { index: 0 } }).ok, false);
});

test("décompte « 3, 2, 1, Go » après « Prêts ! » : le chrono ne part qu'ensuite", () => {
  const game = registry.create("passe-mots", { players: TEAMS, seed: 3, now: 0, lang: "fr" });
  assert.equal(wordSeries.defaults.countdown, 3);
  act(game, "series.start", 0);
  const fr = translatorFor("fr");
  const seen = [];
  for (const at of [0, 999, 1000, 2000, 3000, 3999]) {
    game.tick(at);
    const data = series(game);
    assert.equal(data.phase, "count", `${at} ms`);
    assert.equal(data.word, null, "pas de mot pendant le décompte");
    assert.equal(data.deadline, null, "le chrono n'a pas commencé");
    seen.push(data.countdown);
  }
  assert.deepEqual(seen, [3, 3, 2, 1, 0, 0], "3, 2, 1, puis Go");
  assert.match(renderText(game, "p1", fr), /Go\u00a0!|Go !/);
  // Ni trouvé ni passé pendant le décompte.
  assert.equal(game.dispatch({ type: "series.found", player: "p1", at: 3500 }).ok, false);
  game.tick(4000);
  const data = series(game);
  assert.equal(data.phase, "word");
  assert.ok(data.word?.word);
  assert.equal(data.deadline, 54000, "50 s pleines après « Go »");
  for (const lang of LANGS) assert.ok(translatorFor(lang).t("series.go") !== "series.go", lang);
});

test("décompte : la pause (question « Quitter ? ») l'arrête, la reprise le continue", () => {
  const game = registry.create("passe-mots", { players: TEAMS, seed: 3, now: 0, lang: "fr" });
  act(game, "series.start", 0);
  game.tick(1500);
  act(game, "pause.pause", 1500);
  let data = series(game);
  assert.equal(data.paused, true);
  assert.equal(data.left, 50000, "le chrono affiché est encore plein");
  game.tick(60000);
  assert.equal(series(game).phase, "count", "rien ne part pendant la pause");
  act(game, "pause.resume", 60000);
  data = series(game);
  assert.equal(data.countdown, 2, "le décompte reprend où il en était");
  game.tick(62500);
  assert.equal(series(game).phase, "word");
  assert.equal(series(game).deadline, 62500 + 50000);
});
