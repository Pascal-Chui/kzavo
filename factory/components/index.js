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
import shedding from "../rules/shedding.js";
import pushYourLuck from "../rules/push-your-luck.js";
import pairs from "../rules/pairs.js";

export const builtinComponents = [turns, grid, cards, dice, score, teams, timer, questions, victory];
export const builtinRules = [shedding, pushYourLuck, pairs];
export const builtinModules = Object.fromEntries([...builtinComponents, ...builtinRules].map((m) => [m.type, m]));
