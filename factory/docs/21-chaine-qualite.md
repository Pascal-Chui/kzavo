# 21 — Chaîne qualité

Une seule commande vérifie tout le dépôt avant une pull request. La même commande tourne sur GitHub à chaque pull request.

```sh
cd factory
npm run verify
```

Elle s'arrête au premier échec et dit lequel. Aucun réseau, aucun secret, rien n'est publié.

## Ce que lance `npm run verify`

| Étape | Commande | Vérifie |
|---|---|---|
| 1 | `npm test` | moteur, briques, jeux joués jusqu'au bout par l'IA (`games.test.js`), traductions (`i18n.test.js`), texte en dur, emojis et symboles (`design.test.js`), erreurs, sécurité, salles, qualité… |
| 2 | `npm run check` | manifestes des briques = code, copie de l'Edge Function, schémas JSON, `site/catalog.js` et versions des modules à jour, puis **contrôles de qualité** (`scripts/quality.mjs`) |
| 3 | `node tests/unit.cjs` | catalogues du site dans les cinq langues, mêmes clés et paramètres, pluriels |
| 4 | `python tests/static.py` | page d'accueil : langue, repères, identifiants uniques, libellés, ressources locales, mouvement réduit |

Python 3 est nécessaire pour l'étape 4 (`python` sous Windows, `python3` ailleurs).

## Contrôles de qualité (`npm run quality`)

`scripts/quality.mjs` échoue avec un message qui dit quoi corriger.

| Contrôle | Échoue quand | Corriger |
|---|---|---|
| Code mort : fichiers | un fichier suivi par Git n'est cité par aucune page, aucun script ni aucune donnée | le supprimer, ou l'ajouter à `scripts/quality-allow.json` avec la raison |
| Code mort : exports | un `export` n'est ni importé ailleurs ni utilisé dans son fichier | le supprimer |
| Code mort : clés | une clé de `factory/locales/fr.js` ou de `locales/fr.js` n'est utilisée nulle part | la supprimer des cinq langues |
| Clés du site | une clé de `index.html` (`data-i18n…`) ou de `app.js` (`t("…")`) manque dans une des cinq langues du site | l'ajouter dans les cinq langues |
| Clés en double | une clé écrite deux fois dans un catalogue (`factory/locales/*.js`, `locales/*.js`) : la seconde remplace la première sans bruit | renommer l'une des deux |
| Charte | une couleur (`#rgb`, `#rrggbb`, avec transparence, `rgb()`, `hsl()`) absente de DESIGN.md et de la palette de référence, dans tout le code du site (styles, pages, scripts, briques, jeux), ou une variante de bouton nouvelle (`.button.x` dans un style, `class="button x"` ou `className = "button x"`) | utiliser une couleur de DESIGN.md (section 4) et les boutons du site ; une nouvelle couleur demande l'accord du propriétaire |
| Jeux | un jeu de `games/` absent de `manifest.json` ou du catalogue (`site/games.json`), sans condition de fin, ou sans nom dans une langue | ajouter la ligne au catalogue (`npm run site`), le module `victory` ou une règle `rule.*`, le nom dans `locales/` |
| Codes d'erreur | un code signalé (`KZAVO_ERRORS.report` ou `info`, `showLoadError`, guillemets simples, doubles ou gabarit) absent de [20-erreurs.md](20-erreurs.md), un code documenté jamais utilisé, ou un code qui n'est pas écrit en toutes lettres | documenter le code, ou le retirer du tableau ; un code calculé se justifie dans `dynamicErrorCodes` |

`tests/qualite.test.js` vérifie que chaque contrôle repère bien un oubli (fichier, export, clé, couleur, bouton, jeu, code d'erreur ajoutés sur une copie en mémoire).

Ce qui compte comme « utilisé » : une mention dans une page, un script ou une donnée du site. Une mention dans un commentaire, un test, la documentation ou les listes de la chaîne qualité ne compte pas : un fichier ou une clé que seul un test cite est du code mort.

### Chaînes construites

Une clé ou un fichier peut être nommé par une chaîne construite : `` tr.t(`gem.${k}`) ``, `` `../play/dice/die-${v}.svg` ``, `"balloon-" + name`. Le contrôle lit ces gabarits (gabarits imbriqués et choix `a ? "disc" : "stone"` compris) et ne signale jamais ce qu'ils peuvent produire. Revers : une clé `theme.x` reste « utilisée » tant qu'un gabarit `` `theme.${…}` `` existe, même si plus aucun thème `x` n'existe. Ces familles (environ 370 clés) se relisent à la main : `node scripts/quality.mjs --families` les liste avec leur nombre de clés.

### Exceptions

`scripts/quality-allow.json` liste les exceptions, chacune avec sa raison : documentation, tests, migrations Supabase, manifestes des briques lus en bloc, générateurs de niveaux lancés à la main, et `quiz-perso` (jeu ouvert depuis la page Créer un quiz, pas depuis le catalogue). Ajouter une exception demande une raison écrite.

### Palette de référence

`scripts/quality-baseline.json` fige les couleurs et les variantes de bouton existantes (couleurs des joueurs, des pièces et des plateaux comprises, et classes propres comme `kz-copy` posées sur un `.button`). Revers : reprendre le vert d'une pièce pour un nouveau bouton passe le contrôle ; la relecture reste nécessaire. Une couleur qui n'y est pas, ni dans DESIGN.md, fait échouer le contrôle. On ne la réécrit (`node scripts/quality.mjs --baseline`) qu'avec l'accord du propriétaire, après avoir ajouté la couleur à DESIGN.md quand elle sert à l'interface.

## Test de fumée dans un navigateur (`npm run smoke`)

```sh
cd factory
npm run smoke                                # tous les jeux du catalogue, en 1440 puis 390 px (environ 4 min)
npm run smoke -- --game=gemmes --width=390   # un seul jeu, une seule largeur
```

`scripts/smoke.mjs` sert le dépôt sur `127.0.0.1` (petit serveur statique, sans la passerelle IA ni `.env.local`), puis ouvre chaque jeu de `site/games.json` dans Chrome ou Edge sans interface, par le protocole DevTools (aucune dépendance, Node 22). Il échoue si une page :

- lève une exception JavaScript ou écrit une erreur dans la console ;
- inscrit une erreur dans le journal `KZAVO_ERRORS` ;
- affiche un message à la place d'un jeu ouvert à tous, ou ne dessine pas son plateau ;
- défile en largeur.

Il ouvre aussi des adresses piégées (`?lang=constructor`, `?game=__proto__`, jeu inconnu, quiz partagé cassé) et les pages principales avec un navigateur qui bloque le stockage : aucune ne doit lever d'exception ni d'erreur `js.*`, ni rester vide, et chacune doit montrer ce qui est attendu (le plateau, ou le message avec son code : `play.unknown`, `quiz.missing`). Il joue enfin une partie de morpion jusqu'au bout et vérifie qu'elle est enregistrée (`kzavo:progress`, événement `game.end`). Chrome a trois essais pour démarrer. Un jeu « en construction » montre son message : seule l'absence d'erreur compte pour lui. Navigateur : la variable `CHROME`, sinon les emplacements habituels de Chrome, Chromium et Edge. Il ne fait pas partie de `npm run verify`, car il demande un navigateur ; la CI le lance juste après.

## Crochet pre-push (facultatif)

```sh
cd factory
npm run hooks:install     # chaque git push lance npm run verify
npm run hooks:uninstall   # le retirer
```

Un envoi urgent passe outre avec `git push --no-verify`. Le crochet ne remplace pas un crochet pre-push déjà présent.

## GitHub Actions

`.github/workflows/verify.yml` lance `npm run verify`, puis `npm run smoke` (Chrome déjà installé sur Ubuntu), sur chaque pull request et chaque envoi sur `main` (Node 22, Python 3.12, Ubuntu). Gratuit sur un dépôt public. Droits en lecture seule, aucun secret, aucun déploiement : GitHub Pages publie toujours `main` comme avant.

## Bon à savoir

- Les contrôles lisent aussi les fichiers pas encore ajoutés à Git (sauf ceux ignorés par `.gitignore`) : un brouillon oublié dans le dossier fait échouer `npm run verify` en local, alors que la CI ne voit que les fichiers envoyés.
- Le crochet pre-push vérifie le dossier de travail tel qu'il est, pas seulement les commits envoyés.

## Ce que la chaîne ne vérifie pas

- Une partie jouée dans le navigateur jusqu'au bout : `npm test` joue chaque jeu jusqu'à la fin dans Node, `npm run smoke` vérifie l'ouverture des pages et une seule partie complète (morpion).
- L'apparence : une page verte peut être laide. Regarder la page en 1440 et 390 px, en thème clair et sombre (DESIGN.md, section 8), et passer l'audit `tests/disposition.html` pour un jeu modifié.
- La qualité des traductions (seule leur présence est vérifiée).
- Le site en ligne, Supabase et la passerelle IA (aucun appel réseau dans les tests).
