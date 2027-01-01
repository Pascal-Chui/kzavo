// Banques de mots de « Mot de passe » (passe-mots) : 23 thèmes communs aux
// cinq langues, au moins 40 mots par niveau, sans doublon dans un thème, et
// jamais de mot composé (Mot de passe se joue avec un seul mot).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { locales } from "../locales/index.js";

const LANGS = ["fr", "en", "es", "pt", "it"];
const THEMES = ["home", "food", "jobs", "animals", "sport", "transport", "places", "world", "nature", "body", "school", "cinema", "music", "party", "sciences", "emotions", "clothes", "toys", "family", "holidays", "fantasy", "tech", "objects"];
const LEVELS = ["easy", "medium", "hard"];
const bank = (lang) => JSON.parse(readFileSync(new URL(`../content/passe-mots-${lang}.json`, import.meta.url), "utf8"));

test("passe-mots : 23 thèmes communs, 40 mots par niveau au moins, dans les 5 langues", () => {
  for (const lang of LANGS) {
    const { themes } = bank(lang);
    const ids = Object.keys(themes).filter((id) => id !== "classic");
    assert.deepEqual(ids.sort(), [...THEMES].sort(), `${lang} : thèmes`);
    for (const id of THEMES) {
      for (const level of LEVELS) {
        const words = themes[id][level];
        assert.ok(Array.isArray(words) && words.length >= 40, `${lang} ${id}.${level} : ${words?.length}`);
        for (const w of words) assert.ok(typeof w === "string" && w.trim() === w && w.length > 0, `${lang} ${id}.${level} : « ${w} »`);
      }
    }
  }
});

test("passe-mots : aucun mot composé (ni espace, ni trait d'union, ni apostrophe), dans aucun thème", () => {
  for (const lang of LANGS) {
    for (const [id, levels] of Object.entries(bank(lang).themes)) {
      const compound = LEVELS.flatMap((l) => levels[l] ?? []).filter((w) => /[\s\-'’‐‑–]/u.test(w));
      assert.deepEqual(compound, [], `${lang} ${id}`);
    }
  }
});

test("passe-mots : aucun doublon à l'intérieur d'un thème (casse ignorée)", () => {
  for (const lang of LANGS) {
    for (const [id, levels] of Object.entries(bank(lang).themes)) {
      const all = LEVELS.flatMap((l) => levels[l] ?? []).map((w) => w.toLocaleLowerCase(lang));
      const dupes = all.filter((w, i) => all.indexOf(w) !== i);
      assert.deepEqual(dupes, [], `${lang} ${id}`);
    }
  }
});

test("passe-mots : chaque thème a un nom traduit dans les 5 langues", () => {
  for (const lang of LANGS) {
    for (const id of Object.keys(bank(lang).themes)) {
      for (const ui of LANGS) assert.ok(locales[ui].strings[`theme.${id}`], `${ui} theme.${id} (banque ${lang})`);
    }
  }
});

test("passe-mots : les banques sont propres à chaque langue, pas des copies", () => {
  for (const id of THEMES) {
    for (let i = 0; i < LANGS.length; i++) {
      for (let j = i + 1; j < LANGS.length; j++) {
        const a = new Set(bank(LANGS[i]).themes[id].easy.map((w) => w.toLowerCase()));
        const b = bank(LANGS[j]).themes[id].easy.map((w) => w.toLowerCase());
        const same = b.filter((w) => a.has(w)).length;
        assert.ok(same < b.length / 2, `${id} : ${LANGS[i]} et ${LANGS[j]} trop proches (${same})`);
      }
    }
  }
});
