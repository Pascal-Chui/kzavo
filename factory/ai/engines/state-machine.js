// Machine à états déclarative (JSON), sans code exécuté : des états, des transitions sur
// événement, des gardes exprimées dans le langage de conditions sûr de decision-tree.js.
//
//   { initial: "closed", states: { closed: { on: { failure: [{ to: "open", if: {…} }] } }, … } }
//
// Utilisée par le routeur IA comme disjoncteur (un fournisseur qui échoue est mis de côté
// puis réessayé), et réutilisable pour des comportements de PNJ ou des phases de jeu.
import { test } from "./decision-tree.js";

export function createMachine(spec, context = {}) {
  if (!spec?.states?.[spec.initial]) throw new Error("machine : état initial inconnu");
  let state = spec.initial;
  const data = { ...context };
  return {
    get state() { return state; },
    get data() { return { ...data }; },
    // Envoie un événement ; `payload` est fusionné dans les données avant les gardes.
    send(event, payload = {}) {
      Object.assign(data, payload);
      const options = spec.states[state]?.on?.[event];
      const list = Array.isArray(options) ? options : options ? [options] : [];
      for (const t of list) {
        if (t.if && !test(t.if, data)) continue;
        if (!spec.states[t.to]) throw new Error(`machine : état cible inconnu ${t.to}`);
        for (const [k, v] of Object.entries(t.set || {})) data[k] = v;
        state = t.to;
        return true;
      }
      return false;
    },
  };
}

// Disjoncteur standard : trop d'échecs d'affilée → ouvert ; après un délai → demi-ouvert ;
// un succès referme, un échec rouvre.
export const circuitBreakerSpec = (threshold = 3) => ({
  initial: "closed",
  states: {
    closed: { on: { success: { to: "closed", set: { failures: 0 } }, failure: [{ to: "open", if: { var: "failures", gte: threshold } }, { to: "closed" }] } },
    open: { on: { tick: { to: "half-open", if: { var: "elapsedMs", gte: 30000 } } } },
    "half-open": { on: { success: { to: "closed", set: { failures: 0 } }, failure: { to: "open" } } },
  },
});
