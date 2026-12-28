// Bibliothèque des modules disponibles, indexée par type.
// Ajouter un composant ou une règle = ajouter une ligne ici (ou GameRegistry.registerModule).
import turns from "./turns.js";
import grid from "./grid.js";
import cards from "./cards.js";
import dice from "./dice.js";
import score from "./score.js";
import teams from "./teams.js";
import timer from "./timer.js";
import questions from "./questions.js";
import victory from "./victory.js";
import words from "./words.js";
import entry from "./entry.js";
import track from "./track.js";
import inventory from "./inventory.js";
import shedding from "../rules/shedding.js";
import pushYourLuck from "../rules/push-your-luck.js";
import pairs from "../rules/pairs.js";
import hangman from "../rules/hangman.js";
import mysteryWord from "../rules/mystery-word.js";
import anagram from "../rules/anagram.js";
import wordSearch from "../rules/word-search.js";
import clueRounds from "../rules/clue-rounds.js";
import secretRole from "../rules/secret-role.js";
import higherLower from "../rules/higher-lower.js";
import codeBreaker from "../rules/code-breaker.js";
import minesweeper from "../rules/minesweeper.js";
import sliding from "../rules/sliding.js";

export const builtinComponents = [turns, grid, cards, dice, score, teams, timer, questions, victory, words, entry, track, inventory];
export const builtinRules = [shedding, pushYourLuck, pairs, hangman, mysteryWord, anagram, wordSearch, clueRounds, secretRole, higherLower, codeBreaker, minesweeper, sliding];
export const builtinModules = Object.fromEntries([...builtinComponents, ...builtinRules].map((m) => [m.type, m]));
