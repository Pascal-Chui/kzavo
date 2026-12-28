// Génère, à partir de research/*.mjs :
//   research/catalogue.json, docs/01-catalogue.md, docs/02-matrice.md, docs/matrice.csv,
//   docs/04-composants-prioritaires.md
// Usage : node scripts/build-docs.mjs   (ou npm run docs)
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { catalogue } from "../research/catalogue.mjs";
import { components, withAutoComponents } from "../research/components.mjs";
import { sources } from "../research/sources.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = (path, text) => writeFileSync(join(root, path), text);

export const categories = {
  reflexion: "Réflexion et logique", memoire: "Mémoire", strategie: "Stratégie et société",
  cartes: "Cartes", culture: "Culture générale", mots: "Mots", maths: "Mathématiques",
  groupe: "Groupe et ambiance", rapidite: "Rapidité", des: "Dés et hasard",
};
const piLabels = { libre: "Libre", nom: "Nom déposé", habillage: "Habillage protégé", contenu: "Droits sur le contenu", reglemente: "Jeu d'argent : sans argent réel" };
const modeLabel = (m) => [m.includes("S") && "solo", m.includes("L") && "local", m.includes("E") && "en ligne"].filter(Boolean).join(", ");
const mobileLabel = { 3: "Bonne", 2: "Adaptations", 1: "Difficile" };

export function analyse() {
  const games = catalogue.map((g) => ({ ...g, all: withAutoComponents(g) }));
  const codes = Object.keys(components);
  const freq = Object.fromEntries(codes.map((c) => [c, games.filter((g) => g.all.includes(c)).length]));
  for (const g of games) {
    const own = g.comps.filter((c) => !components[c].auto);
    g.reuse = own.length ? own.reduce((s, c) => s + freq[c], 0) / own.length / games.length : 0;
    g.reuseLabel = g.reuse >= 0.3 ? "Élevé" : g.reuse >= 0.18 ? "Moyen" : "Faible";
  }
  const greedyFrom = (start) => {
    // Ordre de construction glouton : à chaque étape, le module qui débloque le plus de jeux.
    // Les codes livrés par un même module (ex. grille + placement + motifs) sont construits ensemble.
    const have = new Set(start);
    const covered = (g) => g.all.every((c) => have.has(c));
    const groups = {};
    for (const c of codes.filter((c) => !have.has(c))) (groups[components[c].module || c] ||= []).push(c);
    const order = [];
    while (have.size < codes.length) {
      let best = null;
      for (const group of Object.values(groups).filter((gr) => !have.has(gr[0]))) {
        let unlocked = 0, partial = 0;
        for (const g of games) {
          if (covered(g) || !group.some((c) => g.all.includes(c))) continue;
          const left = g.all.filter((x) => !have.has(x) && !group.includes(x)).length;
          if (left === 0) unlocked++;
          partial += 1 / (left + 1);
        }
        const score = unlocked * 1000 + partial;
        if (!best || score > best.score) best = { group, unlocked, score };
      }
      best.group.forEach((c) => have.add(c));
      order.push({ codes: best.group, unlocked: best.unlocked, total: games.filter(covered).length });
    }
    return order;
  };
  const base = codes.filter((c) => components[c].auto);
  const order = greedyFrom(base);
  const v1 = new Set(codes.filter((c) => components[c].statut === "v1"));
  const v1Games = games.filter((g) => g.all.every((c) => v1.has(c)));
  const afterV1 = greedyFrom([...v1]);
  return { games, freq, order, base, v1Games, afterV1, codes };
}

function build() {
  const { games, freq, order, base, v1Games, afterV1, codes } = analyse();
  if (games.length !== 100) throw new Error(`Le catalogue doit contenir 100 jeux, il en contient ${games.length}`);
  for (const g of games) for (const c of g.comps) if (!components[c]) throw new Error(`${g.id} : composant inconnu ${c}`);
  for (const g of games) for (const p of g.pop.preuves) if (!sources[p.source]) throw new Error(`${g.id} : source inconnue ${p.source}`);

  out("research/catalogue.json", JSON.stringify(games.map(({ all, reuse, ...g }) => ({ ...g, composants: all, reutilisation: Math.round(reuse * 100) / 100 })), null, 2) + "\n");

  // 01 — catalogue
  let md = `# Catalogue des 100 jeux\n\n> Fichier généré par \`npm run docs\` à partir de \`research/catalogue.mjs\`. Ne pas modifier à la main.\n\n`;
  md += `## Comment lire ce catalogue\n\n`;
  md += `- **Ce n'est pas un classement mesuré.** Aucun outil de volume de recherche (Google Trends, outils SEO) n'était accessible gratuitement depuis cet environnement. La sélection combine des signaux mesurés quand ils existent (ventes, joueurs, sondage) et un jugement qualitatif pour couvrir les douze familles demandées.\n`;
  md += `- **Popularité** : le niveau A, B ou C est une **estimation**. Seules les lignes « Données » sont mesurées, avec leur source.\n`;
  md += `- **Complexité** (1 à 5) et **temps** (jours-développeur, composants communs supposés prêts, contenu non compris) sont des **estimations**.\n`;
  md += `- **Réutilisation** est **calculée** : part moyenne des jeux du catalogue qui partagent chacun de ses composants.\n`;
  md += `- **Propriété intellectuelle** : repère pratique, pas un avis juridique. La règle du projet est de reprendre des mécaniques génériques sous des noms et habillages originaux.\n\n`;
  md += `| Catégorie | Jeux |\n|---|---|\n`;
  for (const [k, v] of Object.entries(categories)) md += `| ${v} | ${games.filter((g) => g.cat === k).length} |\n`;
  for (const [k, v] of Object.entries(categories)) {
    md += `\n## ${v}\n`;
    for (const g of games.filter((x) => x.cat === k)) {
      md += `\n### ${g.nom}\n\n${g.regle}\n\n`;
      md += `- **Joueurs** : ${g.joueurs[0] === g.joueurs[1] ? g.joueurs[0] : `${g.joueurs[0]} à ${g.joueurs[1]}`} · **Modes** : ${modeLabel(g.modes)} · **Mobile** : ${mobileLabel[g.mobile]}\n`;
      md += `- **Complexité** : ${g.cx}/5 (estimation) · **Temps** : ${g.dev[0]} à ${g.dev[1]} j (estimation) · **Réutilisation** : ${g.reuseLabel} (${Math.round(g.reuse * 100)} %)\n`;
      md += `- **Composants** : ${g.all.map((c) => `\`${c}\``).join(" ")}\n`;
      md += `- **Propriété intellectuelle** : ${piLabels[g.pi.code]}${g.pi.note ? ` — ${g.pi.note}` : ""}\n`;
      md += `- **Popularité** : ${g.pop.niveau} (estimation)\n`;
      for (const p of g.pop.preuves) md += `  - Données : ${p.fait} [Source](${sources[p.source].url})\n`;
    }
  }
  md += `\n## Sources\n\n`;
  for (const s of Object.values(sources)) md += `- [${s.title}](${s.url})\n`;
  out("docs/01-catalogue.md", md);

  // 02 — matrice
  const cols = codes;
  let mx = `# Matrice jeux / composants\n\n> Générée par \`npm run docs\`. Version tableur : \`docs/matrice.csv\`.\n\n`;
  mx += `## Légende\n\n| Code | Composant | Statut | Jeux qui l'utilisent |\n|---|---|---|---|\n`;
  for (const c of [...cols].sort((a, b) => freq[b] - freq[a])) mx += `| \`${c}\` | ${components[c].nom} | ${components[c].statut === "v1" ? "Livré (v1)" : "Prévu"} | ${freq[c]} |\n`;
  mx += `\n## Matrice\n\n| Jeu | ${cols.join(" | ")} | Total |\n|---|${cols.map(() => ":-:").join("|")}|:-:|\n`;
  for (const g of games) mx += `| ${g.nom} | ${cols.map((c) => (g.all.includes(c) ? "●" : "")).join(" | ")} | ${g.all.length} |\n`;
  out("docs/02-matrice.md", mx);
  out("docs/matrice.csv", ["jeu," + cols.join(","), ...games.map((g) => `${g.id},${cols.map((c) => (g.all.includes(c) ? 1 : 0)).join(",")}`)].join("\n") + "\n");

  // 04 — priorités
  let pr = `# Composants prioritaires\n\n> Section « Calcul » générée par \`npm run docs\` ; l'interprétation est dans \`docs/07-feuille-de-route.md\`.\n\n`;
  pr += `## Calcul\n\nMéthode : on part des composants présents partout (${base.map((c) => `\`${c}\``).join(", ")}). À chaque étape, on ajoute le composant qui rend jouable le plus grand nombre de jeux supplémentaires (un jeu est « jouable » quand tous ses composants existent ; ses règles spécifiques restent à écrire). Les codes fournis par un même module sont construits ensemble. À égalité, on prend celui qui fait le plus avancer les jeux encore incomplets.\n\n`;
  pr += `| Étape | Composant | Jeux débloqués | Jeux couverts (cumul) |\n|:-:|---|:-:|:-:|\n`;
  order.forEach((o, i) => (pr += `| ${i + 1} | ${o.codes.map((c) => `\`${c}\` ${components[c].nom}`).join(" + ")} | ${o.unlocked} | ${o.total} |\n`));
  pr += `\n## Couverture de la bibliothèque v1\n\nAvec les composants livrés en v1, **${v1Games.length} jeux sur 100** ont tous leurs composants disponibles (règles spécifiques à écrire pour certains) :\n\n`;
  pr += v1Games.map((g) => `- ${g.nom}`).join("\n") + "\n";
  pr += `\n## Ordre conseillé après la v1\n\nMême calcul, en partant des composants déjà livrés :\n\n| Étape | Composant | Jeux débloqués | Jeux couverts (cumul) |\n|:-:|---|:-:|:-:|\n`;
  afterV1.forEach((o, i) => (pr += `| ${i + 1} | ${o.codes.map((c) => `\`${c}\` ${components[c].nom}`).join(" + ")} | ${o.unlocked} | ${o.total} |\n`));
  pr += `\n## Fréquence des composants\n\n| Composant | Jeux |\n|---|:-:|\n`;
  for (const c of [...codes].filter((c) => !components[c].auto).sort((a, b) => freq[b] - freq[a])) pr += `| \`${c}\` ${components[c].nom} | ${freq[c]} |\n`;
  out("docs/04-composants-prioritaires.md", pr);

  console.log(`Docs générées : ${games.length} jeux, ${codes.length} composants, ${v1Games.length} jeux couverts par la v1.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) build();
