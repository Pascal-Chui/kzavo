// Catalogue de traduction de la Game Factory : fr.
// Mêmes clés dans les cinq langues ; les paramètres {nom} sont remplacés à l'affichage.
export default {
  "language": "Français",
  "dir": "ltr",
  "strings": {
    "player.default": "Joueur {n}",
    "player.ai": "{player} (IA)",
    "team.A": "Équipe A",
    "team.B": "Équipe B",
    "status.turn": "Au tour de {player}",
    "status.round": "Manche {round}",
    "status.simultaneous": "Tout le monde joue en même temps",
    "result.draw": "Égalité !",
    "result.tie": "Égalité entre {players} !",
    "result.win": "Victoire de {players} !",
    "cards.table": "Défausse : {card} · Pioche : {count}",
    "cards.empty": "vide",
    "cards.hand": "{player} : {cards}",
    "cards.handEmpty": "(vide)",
    "cards.count.one": "{count} carte",
    "cards.count.other": "{count} cartes",
    "card.rank.A": "A",
    "card.rank.J": "V",
    "card.rank.Q": "D",
    "card.rank.K": "R",
    "suit.S": "pique",
    "suit.H": "cœur",
    "suit.D": "carreau",
    "suit.C": "trèfle",
    "shedding.declared": "Couleur demandée : {suit}",
    "dice.values": "Dés : {values}",
    "dice.none": "pas encore lancés",
    "score.line": "Score : {scores}",
    "score.entry": "{name} {points}",
    "timer.left": "Chrono : {seconds} s",
    "luck.total": "Total du tour : {total}",
    "luck.bust": "Dernier 1 : {player} a tout perdu",
    "questions.header": "Question {n}/{total} : {question}",
    "questions.answered": "Ont répondu : {players}",
    "questions.done": "Quiz terminé.",
    "questions.previous": "Réponse précédente : {answer}",
    "theme.sciences": "Sciences",
    "theme.maths": "Maths",
    "theme.geography": "Géographie",
    "theme.history": "Histoire",
    "theme.arts": "Arts",
    "theme.sport": "Sport",
    "theme.nature": "Nature",
    "theme.music": "Musique",
    "theme.languages": "Langues",
    "theme.oceania": "Océanie",
    "theme.africa": "Afrique",
    "theme.europe": "Europe",
    "theme.americas": "Amériques",
    "theme.asia": "Asie",
    "action.placeColumn": "Jouer dans la colonne {col}",
    "action.placeCell": "Jouer en ligne {row}, colonne {col}",
    "action.play": "Jouer {card}",
    "action.playWild": "Jouer {card} et demander {suit}",
    "action.draw": "Piocher",
    "action.pass": "Passer",
    "action.roll": "Lancer le dé",
    "action.hold": "Encaisser",
    "action.flip": "Retourner ligne {row}, colonne {col}",
    "action.unknown": "Action {type}",
    "error.NOT_YOUR_TURN": "Ce n'est pas ton tour.",
    "error.GAME_OVER": "La partie est terminée.",
    "error.UNKNOWN_ACTION": "Action inconnue : {type}",
    "error.UNKNOWN_PLAYER": "Joueur inconnu : {player}",
    "error.TICK_WITHOUT_TIME": "Une mise à jour du chrono doit préciser l'heure.",
    "error.grid.noPlace": "On ne pose rien sur ce plateau.",
    "error.grid.colOut": "Colonne hors du plateau.",
    "error.grid.rowOut": "Ligne hors du plateau.",
    "error.grid.colFull": "Cette colonne est pleine.",
    "error.grid.taken": "Cette case est déjà occupée.",
    "error.cards.noDraw": "Pas de pioche dans ce jeu.",
    "error.cards.alreadyDrew": "Tu as déjà pioché ce tour-ci.",
    "error.cards.drawEmpty": "La pioche est vide.",
    "error.cards.noPlay": "On ne joue pas de carte dans ce jeu.",
    "error.cards.notInHand": "Cette carte n'est pas dans ta main.",
    "error.cards.cannotPlay": "Cette carte ne peut pas être jouée.",
    "error.dice.noRolls": "Plus de lancer disponible ce tour-ci.",
    "error.dice.cannotKeep": "Impossible de garder des dés maintenant.",
    "error.questions.none": "Il n'y a plus de question.",
    "error.questions.past": "Cette question est déjà passée.",
    "error.questions.answered": "Tu as déjà répondu à cette question.",
    "error.questions.badChoice": "Choix invalide.",
    "error.shedding.chooseSuit": "Choisis la couleur demandée.",
    "error.shedding.mustMatch": "Il faut la même couleur ou la même valeur.",
    "error.shedding.drawFirst": "Pioche d'abord une carte.",
    "error.luck.rollFirst": "Lance au moins une fois avant d'encaisser.",
    "error.pairs.noCard": "Il n'y a pas de carte ici.",
    "error.pairs.faceUp": "Cette carte est déjà retournée.",
    "difficulty.facile": "Facile",
    "difficulty.normal": "Normal",
    "difficulty.difficile": "Difficile",
    "difficulty.expert": "Expert",
    "difficulty.imbattable": "Imbattable",
    "ui.title": "Banc d'essai de la Game Factory",
    "ui.note": "Page de test pour développeurs, distincte de l'interface KZAVO. Tous les jeux sont dessinés par le même renderer générique.",
    "ui.language": "Langue",
    "ui.game": "Jeu",
    "ui.players": "Joueurs",
    "ui.difficulty": "Difficulté",
    "ui.difficultyDefault": "Par défaut",
    "ui.mode": "Mode",
    "ui.modeAi": "Contre l'IA",
    "ui.modeLocal": "Tous humains (même appareil)",
    "ui.newGame": "Nouvelle partie",
    "ui.cell": "Ligne {row}, colonne {col}",
    "ui.hiddenCard": "Carte cachée",
    "ui.emptyCell": "Case vide",
    "ui.gamesAvailable": "Jeux disponibles :",
    "ui.playersRange": "{min} à {max} joueurs",
    "ui.yourChoice": "Ton choix : ",
    "ui.invalidChoice": "Choix invalide.",
    "ui.interrupted": "Partie interrompue.",
    "ui.aiMove": "→ {player} : {action}",
    "play.home": "KZAVO, accueil",
    "play.back": "Retour au catalogue",
    "play.settings": "Réglages de la partie",
    "play.unknown": "Ce jeu n'existe pas ou n'est plus disponible.",
    "play.loadError": "Impossible de charger le jeu. Vérifie ta connexion puis recharge la page.",
    "play.handoff": "Passe l'appareil à {player}.",
    "play.handoffNote": "Rien de secret n'est affiché tant que personne n'a touché le bouton.",
    "play.ready": "C'est moi, afficher",
    "site.playable": "Jouable maintenant : contre l'ordinateur ou à plusieurs sur le même appareil.",
    "result.lost": "Perdu !",
    "theme.animals": "Animaux",
    "theme.food": "Nourriture",
    "theme.home": "Maison",
    "theme.jobs": "Métiers",
    "theme.transport": "Transports",
    "theme.characters": "Personnages",
    "theme.custom": "Tes mots",
    "entry.draft": "Ta réponse : {value}",
    "entry.key": "{key}",
    "entry.keyState": "{key}, {state}",
    "entry.erase": "Effacer",
    "entry.submit": "Valider",
    "mark.correct": "bien placée",
    "mark.present": "mal placée",
    "mark.absent": "absente",
    "color.red": "Rouge",
    "color.blue": "Bleu",
    "color.green": "Vert",
    "color.yellow": "Jaune",
    "color.purple": "Violet",
    "color.orange": "Orange",
    "color.pink": "Rose",
    "color.cyan": "Turquoise",
    "error.entry.badKey": "Cette touche n'existe pas.",
    "error.entry.disabled": "Cette touche n'est plus disponible.",
    "error.entry.full": "Ta réponse est déjà complète.",
    "error.entry.empty": "Ta réponse est vide.",
    "error.entry.length": "Ta réponse doit compter {n} éléments.",
    "error.anagram.none": "Il n'y a pas de mot en cours.",
    "error.clues.started": "Le tour a déjà commencé.",
    "error.clues.notStarted": "Touche d'abord « C'est parti ».",
    "error.role.phase": "Ce n'est pas le moment.",
    "error.role.self": "Tu ne peux pas voter contre toi.",
    "error.number.range": "Choisis un nombre entre {min} et {max}.",
    "error.mines.flagged": "Retire d'abord le drapeau.",
    "error.mines.open": "Cette case est déjà découverte.",
    "error.sliding.notNext": "Seule une tuile voisine de la case vide peut glisser.",
    "hangman.word": "Mot {round}/{rounds} · thème : {theme}",
    "hangman.errors": "Erreurs : {errors}/{max}",
    "hangman.missed": "Lettres absentes : {letters}",
    "hangman.solved": "C'était « {word} » : trouvé par {player} !",
    "hangman.failed": "C'était « {word} ».",
    "mystery.tries": "Essai {n}/{max}",
    "mystery.solution": "Le mot était « {word} ».",
    "anagram.word": "Remets les lettres dans l'ordre · thème : {theme}",
    "anagram.solved": "« {word} » trouvé par {player} !",
    "anagram.failed": "C'était « {word} ».",
    "search.help": "Touche la première lettre d'un mot, puis sa dernière lettre.",
    "search.anchor": "Touche maintenant la dernière lettre du mot.",
    "search.words": "Mots trouvés : {found}/{total}",
    "clues.readyGiver": "{player} prend l'appareil et fait deviner un maximum de mots à son équipe, sans les dire.",
    "clues.readyGuesser": "{player} touche « C'est parti », puis pose l'appareil sur son front, écran vers les autres.",
    "clues.start": "C'est parti",
    "clues.found": "Trouvé",
    "clues.skip": "Passer",
    "clues.count": "Trouvés : {found} · passés : {skipped}",
    "clues.last": "Tour de {player} : {found} trouvés.",
    "clues.remaining": "Cartes restantes : {count}",
    "clues.theme": "Thème : {theme}",
    "role.caught": "{player} était l'intrus, et a été démasqué !",
    "role.escaped": "{player} était l'intrus, et n'a pas été démasqué !",
    "role.wordWas": "Le mot secret était « {word} ».",
    "role.intruderWas": "L'intrus : {player}",
    "role.voteLine": "{player} : {count}",
    "role.intruder": "Tu es l'intrus ! Thème : {theme}. Fais comme si tu connaissais le mot.",
    "role.word": "Le mot secret : {word}",
    "role.seen": "J'ai vu, cacher l'écran",
    "role.talk": "Chacun à son tour dit un seul mot en lien avec le mot secret. Ensuite, votez.",
    "role.startVote": "Passer au vote",
    "role.vote": "{player}, qui est l'intrus ?",
    "number.range": "Nombre secret entre {min} et {max}",
    "number.tries": "Essais : {n}/{max}",
    "number.higher": "{player} : {value}, c'est plus grand.",
    "number.lower": "{player} : {value}, c'est plus petit.",
    "number.found": "{player} : {value}, trouvé !",
    "number.secret": "Le nombre secret était {value}.",
    "code.tries": "Essais : {n}/{max} · code de {length} couleurs",
    "code.result": "{exact} bien placées · {near} mal placées",
    "code.secret": "Le code était :",
    "mines.count.one": "{count} mine autour",
    "mines.count.other": "{count} mines autour",
    "mines.mine": "Mine",
    "mines.flag": "Drapeau",
    "mines.hidden": "Case cachée",
    "mines.left": "Mines : {mines} · drapeaux : {flags}",
    "mines.modeFlag": "Mode : drapeau",
    "mines.modeReveal": "Mode : découvrir",
    "mines.switch": "Changer de mode",
    "sliding.tile": "Tuile {n}",
    "sliding.blank": "Case vide",
    "sliding.moves": "Coups : {moves}",
    "gen.arith": "{a} {op} {b} = ?",
    "gen.sequence": "Quel nombre vient ensuite ? {terms}, …",
    "questions.clue": "Indice {n} : {clue}",
    "action.key": "Touche {key}",
    "action.reveal": "Découvrir ligne {row}, colonne {col}",
    "action.flag": "Drapeau ligne {row}, colonne {col}",
    "action.vote": "Voter contre {player}",
    "play.theme": "Thème",
    "play.themeAll": "Tous les thèmes",
    "play.customWords": "Tes propres mots",
    "play.customHint": "Au moins 3 mots, séparés par des virgules. Ils remplacent les thèmes.",
    "status.solo": "À toi de jouer",
    "track.position": "{player} : case {cell} sur {total}",
    "track.laps": "{player} : {laps} tour(s) de circuit",
    "track.last": "{player} avance de {steps} : case {to}",
    "track.effect.boost": "Accélération !",
    "track.effect.back": "Trou noir : retour en arrière.",
    "track.effect.gain": "Bonus récolté !",
    "track.effect.lose": "Météore : objets perdus.",
    "track.cell": "Case {n}",
    "track.cell.boost": "accélération",
    "track.cell.back": "trou noir",
    "track.cell.gain": "bonus",
    "track.cell.lose": "météore",
    "track.cell.start": "départ",
    "track.cell.finish": "arrivée",
    "track.pawns": "pions : {players}",
    "track.choose": "Choisis le dé qui fait avancer ton pion.",
    "track.legend": "» accélération · « trou noir · ★ bonus · ☄ météore",
    "action.move": "Avancer de {steps}",
    "error.track.rollFirst": "Lance d'abord les dés.",
    "error.track.badDie": "Ce dé n'existe pas.",
    "inventory.line": "Réserves : {entries}",
    "inventory.entry": "{player} {count} {item}",
    "inventory.hidden.one": "{player} {count} objet",
    "inventory.hidden.other": "{player} {count} objets",
    "item.star": "★",
    "item.gem": "◆",
    "item.treasure": "⚱",
    "item.coin": "●",
    "item.name.star": "étoiles",
    "item.name.gem": "gemmes",
    "item.name.treasure": "trésors",
    "item.name.coin": "pièces",
    "decision.track": "Parcours de {length} cases (circuit : {loop}).",
    "decision.diceChoose.one": "{count} dé : le joueur l'utilise pour avancer.",
    "decision.diceChoose.other": "{count} dés : le joueur choisit celui qui fait avancer.",
    "decision.grid": "Grille de {rows} × {cols}, alignement de {line}.",
    "decision.ai": "Adversaire ordinateur : stratégie {strategy}.",
    "decision.quiz.one": "{count} question, {seconds} s.",
    "decision.quiz.other": "{count} questions, {seconds} s chacune.",
    "decision.template": "Règle reprise du jeu validé « {game} ».",
    "decision.turnTimer": "Chrono de {seconds} s par tour.",
    "decision.noFamily": "Aucune famille de jeu reconnue : précise le plateau, les dés, les questions ou la règle.",
    "decision.value.loop.0": "non",
    "decision.value.loop.1": "oui",
    "decision.value.strategy.random": "au hasard",
    "decision.value.strategy.greedy": "gloutonne",
    "decision.value.strategy.minimax": "minimax alpha-bêta",
    "decision.value.strategy.mcts": "Monte-Carlo",
    "decision.value.strategy.skill": "taux de réussite",
    "decision.value.strategy.rule": "propre à la règle",
    "check.unknownType": "Brique inconnue : {type}.",
    "check.deprecated": "Brique dépréciée : {type}.",
    "check.missingLink": "Il faut indiquer un module {type}.",
    "check.badLink": "« {id} » n'est pas un module {type}.",
    "check.missingDependency": "Dépendance manquante : {type}.",
    "check.players": "Cette brique accepte de {min} à {max} joueurs.",
    "check.factory": "Configuration refusée : {message}",
    "check.resolve": "Réglage impossible : {message}",
    "check.noActions": "Personne ne peut jouer au début de la partie ({players} joueurs).",
    "check.neverEnds": "Partie simulée non terminée après {steps} coups ({players} joueurs).",
    "check.crash": "Erreur pendant une partie simulée : {message}",
    "schema.type": "Type attendu : {expected}.",
    "schema.const": "Valeur imposée non respectée.",
    "schema.enum": "Valeur non autorisée.",
    "schema.minLength": "Trop court (minimum {limit}).",
    "schema.maxLength": "Trop long (maximum {limit}).",
    "schema.pattern": "Format non valide.",
    "schema.minimum": "Trop petit (minimum {limit}).",
    "schema.maximum": "Trop grand (maximum {limit}).",
    "schema.exclusiveMinimum": "Doit dépasser {limit}.",
    "schema.exclusiveMaximum": "Doit rester sous {limit}.",
    "schema.multipleOf": "Doit être un multiple de {limit}.",
    "schema.minItems": "Pas assez d'éléments (minimum {limit}).",
    "schema.maxItems": "Trop d'éléments (maximum {limit}).",
    "schema.uniqueItems": "Éléments en double.",
    "schema.required": "Champ obligatoire manquant : {property}.",
    "schema.minProperties": "Pas assez d'entrées (minimum {limit}).",
    "schema.maxProperties": "Trop d'entrées (maximum {limit}).",
    "schema.additionalProperties": "Champ non autorisé : {property}.",
    "schema.anyOf": "Aucune forme acceptée ne correspond.",
    "schema.oneOf": "Correspond à plusieurs formes ou à aucune.",
    "schema.not": "Forme interdite.",
    "schema.false": "Champ interdit.",
    "schema.depth": "Structure trop profonde.",
    "builder.tooShort": "Décris le jeu en au moins {min} caractères.",
    "builder.badBrief.one": "L'analyse a produit un résultat invalide ({count} problème) : il a été refusé.",
    "builder.badBrief.other": "L'analyse a produit un résultat invalide ({count} problèmes) : il a été refusé.",
    "builder.noFamily": "Impossible d'assembler un jeu avec les briques actuelles.",
    "ai.disabled": "La génération par IA distante est désactivée.",
    "ai.unauthorized": "Accès à l'IA distante non autorisé pour ce compte.",
    "ai.rateLimited": "Trop de demandes : réessaie dans une minute.",
    "ai.budget": "Plafond de dépense IA atteint : l'IA distante est suspendue.",
    "ai.unavailable": "IA distante indisponible : l'analyse locale gratuite a été utilisée.",
    "ai.invalid": "Réponse de l'IA refusée : elle ne respectait pas le format attendu.",
    "ai.error": "Erreur du service d'IA.",
    "studio.title": "Atelier de création de jeux",
    "studio.intro": "Décris un jeu : la Game Factory reconnaît ses règles, assemble des briques déjà testées, vérifie le tout en simulant des parties et te le fait essayer. L'analyse se fait sur ton appareil, gratuitement.",
    "studio.describe": "Ton idée de jeu",
    "studio.describeHint": "Nombre de joueurs, plateau ou parcours, dés, questions, comment on gagne…",
    "studio.examples": "Exemples",
    "studio.example.track": "Une course pour 2 à 4 joueurs sur un parcours de 30 cases. On lance deux dés et on choisit le dé pour avancer. Le premier qui collecte 5 étoiles ou qui franchit la ligne d'arrivée gagne.",
    "studio.example.grid": "Deux joueurs laissent tomber leurs pions dans une grille de 6 sur 7 : il faut en aligner 4. On peut jouer contre l'ordinateur.",
    "studio.example.quiz": "Un quiz de culture générale de 8 questions, 20 secondes pour répondre, de 1 à 6 joueurs.",
    "studio.useRemote": "Demander aussi à l'IA distante si l'analyse locale hésite (payant, sur autorisation)",
    "studio.remoteUnavailable": "IA distante non configurée ici : seule l'analyse locale gratuite est utilisée.",
    "studio.build": "Créer le jeu",
    "studio.building": "Création en cours…",
    "studio.status.ok": "Jeu valide et jouable.",
    "studio.status.issues": "Le jeu a des problèmes à corriger.",
    "studio.status.incomplete": "Jeu incomplet : des briques manquent.",
    "studio.engine": "Analyse : {engine} · coût : {cost}",
    "studio.engine.deterministic": "locale, déterministe",
    "studio.engine.local": "modèle local",
    "studio.engine.remote": "IA distante",
    "studio.free": "gratuit",
    "studio.features": "Règles et mécaniques reconnues",
    "studio.components": "Briques assemblées",
    "studio.decisions": "Choix de la fabrique",
    "studio.missing": "Fonctionnalités manquantes",
    "studio.noMissing": "Rien ne manque : toutes les briques existent déjà.",
    "studio.notIntegrated": "Reconnu mais pas intégré à cette recette",
    "studio.proposals": "Nouvelles briques proposées (validation humaine requise)",
    "studio.proposalLine": "{feature} → brique « {type} » à valider",
    "studio.exportProposals": "Exporter les propositions",
    "studio.validation": "Validation",
    "studio.noProblems": "Aucun problème détecté.",
    "studio.simulation": "{ended} parties simulées terminées sur {runs}.",
    "studio.stage.schema": "Format",
    "studio.stage.factory": "Fabrique",
    "studio.stage.library": "Briques",
    "studio.stage.resolve": "Réglages",
    "studio.stage.simulation": "Simulation",
    "studio.stage.assemble": "Assemblage",
    "studio.edit": "Modifier",
    "studio.name": "Nom du jeu",
    "studio.gameDescription": "Description courte",
    "studio.translate": "À traduire avant publication : {langs}",
    "studio.config": "Configuration (JSON, sans texte)",
    "studio.apply": "Valider les modifications",
    "studio.invalidJson": "JSON illisible : vérifie les guillemets et les virgules.",
    "studio.preview": "Essayer",
    "studio.previewNote": "Tu joues le premier joueur, l'ordinateur joue les autres.",
    "studio.saved": "Mes brouillons",
    "studio.save": "Enregistrer le brouillon",
    "studio.savedOk": "Brouillon enregistré sur cet appareil.",
    "studio.export": "Exporter (JSON)",
    "studio.import": "Importer un brouillon",
    "studio.importError": "Ce fichier n'est pas un brouillon valide.",
    "studio.load": "Ouvrir",
    "studio.delete": "Supprimer",
    "studio.savedEmpty": "Aucun brouillon pour l'instant.",
    "studio.savedAt": "{name} · {date}",
    "studio.privacy": "Les brouillons restent sur cet appareil. Pour publier un jeu, un développeur l'importe dans la factory après relecture.",
    "studio.open": "Créer un jeu avec l'atelier",
    "auth.google": "Continuer avec Google",
    "auth.signedIn": "Connecté avec Google",
    "auth.signOut": "Se déconnecter",
    "auth.keepPoints": "Connecte-toi avec Google pour garder tes points et ta progression.",
    "auth.saved": "Partie enregistrée dans ton compte.",
    "auth.saveError": "La partie n'a pas pu être enregistrée dans ton compte.",
    "studio.saveAccount": "Enregistrer dans mon compte",
    "studio.savedAccount": "Jeu enregistré dans ton compte.",
    "studio.accountGames": "Dans mon compte",
    "studio.signInToSave": "Connecte-toi avec Google pour retrouver tes jeux sur tous tes appareils.",
    "feature.turns": "Tour par tour",
    "feature.simultaneous": "Tout le monde en même temps",
    "feature.teams": "Équipes",
    "feature.board.grid": "Plateau en grille",
    "feature.board.track": "Parcours de cases",
    "feature.board.loop": "Circuit en boucle",
    "feature.gravity": "Pions qui tombent",
    "feature.alignment": "Alignement",
    "feature.pawns": "Pions",
    "feature.dice": "Dés",
    "feature.dice.choose": "Choix du dé",
    "feature.cards.deck": "Paquet de cartes",
    "feature.cards.hand": "Main et défausse",
    "feature.cards.memory": "Cartes à retrouver",
    "feature.inventory": "Objets à collecter",
    "feature.score": "Points",
    "feature.timer": "Chrono",
    "feature.questions.bank": "Questions à choix",
    "feature.questions.generated": "Questions générées",
    "feature.questions.clues": "Indices progressifs",
    "feature.words": "Mots",
    "feature.entry.keyboard": "Clavier à l'écran",
    "feature.push-your-luck": "Stop ou encore",
    "feature.hidden-role": "Rôle secret",
    "feature.hangman": "Pendu",
    "feature.mystery-word": "Mot mystère",
    "feature.anagram": "Anagrammes",
    "feature.word-search": "Mots mêlés",
    "feature.minesweeper": "Champ de mines",
    "feature.sliding": "Tuiles à glisser",
    "feature.code-breaker": "Code à deviner",
    "feature.higher-lower": "Plus ou moins",
    "feature.shedding": "Vider sa main",
    "feature.clue-rounds": "Faire deviner",
    "feature.random.layout": "Partie générée au hasard",
    "feature.movement.pieces": "Déplacement de pièces",
    "feature.capture": "Captures",
    "feature.bidding": "Enchères",
    "feature.tricks": "Plis",
    "feature.drawing": "Dessin",
    "feature.realtime": "Temps réel",
    "feature.media": "Images et sons",
    "feature.trading": "Échanges",
    "feature.board.hex": "Plateau hexagonal",
    "feature.win.line": "Victoire : alignement",
    "feature.win.boardFull": "Fin : plateau plein",
    "feature.win.score": "Victoire : score à atteindre",
    "feature.win.track": "Victoire : premier arrivé",
    "feature.win.items": "Victoire : objets collectés",
    "feature.win.rounds": "Fin : nombre de manches",
    "feature.win.emptyHand": "Victoire : main vide",
    "feature.win.questions": "Fin : questions épuisées",
    "feature.win.rule": "Fin décidée par la règle",
    "feature.players": "Gestion des joueurs",
    "feature.events": "Événements",
    "feature.save": "Sauvegarde et reprise",
    "feature.difficulty": "Niveaux de difficulté",
    "feature.ai.opponent": "Adversaire ordinateur",
    "feature.generators": "Générateurs d'énigmes",
    "lib.turns": "Ordre de jeu, joueur courant, sens et manches.",
    "lib.grid": "Plateau rectangulaire : poser, faire tomber, aligner.",
    "lib.cards": "Paquet, mains cachées, pioche et défausse.",
    "lib.dice": "Lancer des dés, relancer en gardant certains.",
    "lib.score": "Points par joueur ou par équipe.",
    "lib.teams": "Répartition des joueurs en équipes.",
    "lib.timer": "Chronomètre déterministe, testable à la milliseconde.",
    "lib.questions": "Questions à choix, générées ou à indices.",
    "lib.victory": "Conditions de victoire et de défaite déclaratives.",
    "lib.words": "Pioche de mots par thème et par langue.",
    "lib.entry": "Clavier à l'écran : lettres, chiffres, couleurs.",
    "lib.track": "Pions sur un parcours ou un circuit, cases spéciales.",
    "lib.inventory": "Réserves d'objets par joueur, liées au score.",
    "lib.shedding": "Règle : poser une carte de même couleur ou valeur.",
    "lib.push-your-luck": "Règle : cumuler ou encaisser avant de tout perdre.",
    "lib.pairs": "Règle : retrouver les paires de cartes.",
    "lib.hangman": "Règle : deviner un mot lettre par lettre.",
    "lib.mystery-word": "Règle : trouver un mot de cinq lettres.",
    "lib.anagram": "Règle : remettre des lettres dans l'ordre.",
    "lib.word-search": "Règle : retrouver des mots cachés dans une grille.",
    "lib.clue-rounds": "Règle : faire deviner des mots en temps limité.",
    "lib.secret-role": "Règle : un intrus caché, puis un vote.",
    "lib.higher-lower": "Règle : trouver un nombre secret.",
    "lib.code-breaker": "Règle : déchiffrer un code de couleurs.",
    "lib.minesweeper": "Règle : découvrir un champ sans toucher de mine.",
    "lib.sliding": "Règle : remettre des tuiles dans l'ordre.",
    "lib.players": "Moteur : joueurs, identifiants et nombre autorisé.",
    "lib.events": "Moteur : événements diffusés à toutes les briques.",
    "lib.save": "Moteur : sauvegarde, rejeu et vérification d'empreinte.",
    "lib.difficulty": "Moteur : niveaux qui retouchent la configuration.",
    "lib.ai-opponent": "Adversaire : hasard, glouton, minimax alpha-bêta, Monte-Carlo.",
    "lib.generators": "Générateurs à graine : calculs, suites, codes, mines, taquins."
  },
  "games": {
    "quiz-eclair": {
      "name": "Quiz éclair",
      "description": "Dix questions de culture générale, quinze secondes chacune. Répondre vite rapporte un bonus."
    },
    "alignement-4": {
      "name": "Alignement 4",
      "description": "Laisse tomber tes jetons dans les colonnes et aligne-en quatre avant ton adversaire."
    },
    "huit-americain": {
      "name": "Huit américain",
      "description": "Pose une carte de même couleur ou de même valeur. Le 8 change la couleur. Vide ta main le premier."
    },
    "cochon": {
      "name": "Cochon",
      "description": "Lance le dé et cumule les points, mais un 1 fait tout perdre. Encaisse au bon moment : premier à 100."
    },
    "paires": {
      "name": "Paires",
      "description": "Retourne deux cartes : si elles sont identiques, tu les gagnes et tu rejoues."
    },
    "morpion": {
      "name": "Morpion",
      "description": "Aligne trois symboles sur une grille de trois cases sur trois."
    },
    "capitales-equipes": {
      "name": "Capitales en équipes",
      "description": "Deux équipes répondent à tour de rôle sur les capitales du monde. Les points vont à l'équipe."
    },
    "gomoku": {
      "name": "Cinq en ligne",
      "description": "Sur une grande grille, aligne cinq pierres avant ton adversaire."
    },
    "pendu": {
      "name": "Pendu",
      "description": "Devine le mot lettre par lettre avant de faire sept erreurs. Choisis un thème ou joue avec tes propres mots."
    },
    "mot-mystere": {
      "name": "Mot mystère",
      "description": "Trouve le mot de cinq lettres en six essais. Les couleurs indiquent les lettres bien placées, mal placées ou absentes."
    },
    "anagrammes": {
      "name": "Anagrammes",
      "description": "Remets les lettres mélangées dans l'ordre avant la fin du chrono. Plus tu es rapide, plus tu marques."
    },
    "mots-meles": {
      "name": "Mots mêlés",
      "description": "Retrouve les mots cachés dans la grille : touche la première lettre, puis la dernière."
    },
    "fais-deviner": {
      "name": "Fais deviner",
      "description": "En équipes : fais deviner un maximum de mots à ton équipe en une minute, sans jamais dire le mot. Thème au choix ou tes propres mots."
    },
    "qui-suis-je": {
      "name": "Qui suis-je ?",
      "description": "Pose l'appareil sur ton front : les autres te donnent des indices pour trouver le personnage ou l'objet affiché."
    },
    "intrus": {
      "name": "L'intrus",
      "description": "Tout le monde reçoit le même mot secret, sauf l'intrus. Chacun donne un indice, puis on vote pour le démasquer."
    },
    "devinettes-indices": {
      "name": "Devinettes en indices",
      "description": "Un nouvel indice apparaît toutes les huit secondes : trouve la réponse le plus tôt possible pour marquer plus de points."
    },
    "calcul-mental": {
      "name": "Calcul mental",
      "description": "Des calculs toujours nouveaux à résoudre avant la fin du chrono. Les tables de multiplication arrivent en difficile."
    },
    "suites-logiques": {
      "name": "Suites logiques",
      "description": "Trouve le nombre qui continue la suite. Chaque partie est générée : jamais deux fois les mêmes."
    },
    "plus-moins": {
      "name": "Plus ou moins",
      "description": "Trouve le nombre secret entre 1 et 100. À chaque essai, tu sais si c'est plus grand ou plus petit."
    },
    "code-secret": {
      "name": "Code secret",
      "description": "Retrouve la combinaison de quatre couleurs. Après chaque essai, tu sais combien sont bien placées et combien sont mal placées."
    },
    "demineur": {
      "name": "Démineur",
      "description": "Découvre toutes les cases sans toucher de mine. Chaque chiffre indique combien de mines touchent la case."
    },
    "taquin": {
      "name": "Taquin",
      "description": "Fais glisser les tuiles dans la case vide pour les remettre dans l'ordre."
    },
    "course-cometes": {
      "name": "Course des comètes",
      "description": "Lance deux dés et choisis celui qui fait avancer ta comète. Les cases d'accélération te propulsent, les trous noirs te renvoient en arrière. Premier à l'arrivée ou premier à quatre étoiles !"
    },
    "moisson-etoiles": {
      "name": "Moisson d'étoiles",
      "description": "Fais le tour d'un circuit de vingt cases pour récolter des étoiles, en évitant les météores qui t'en font perdre. Douze étoiles ou le meilleur total après dix tours."
    }
  },
  "questions": {
    "cg-01": {
      "q": "Quelle planète est la plus proche du Soleil ?",
      "choices": [
        "Mercure",
        "Vénus",
        "Mars",
        "La Terre"
      ]
    },
    "cg-02": {
      "q": "Combien de côtés a un hexagone ?",
      "choices": [
        "5",
        "6",
        "7",
        "8"
      ]
    },
    "cg-03": {
      "q": "Quel est le plus long fleuve de France ?",
      "choices": [
        "La Loire",
        "La Seine",
        "Le Rhône",
        "La Garonne"
      ]
    },
    "cg-04": {
      "q": "Quel gaz les plantes absorbent-elles pour la photosynthèse ?",
      "choices": [
        "Le dioxyde de carbone",
        "L'oxygène",
        "L'azote",
        "L'hélium"
      ]
    },
    "cg-05": {
      "q": "En quelle année des humains ont-ils marché sur la Lune pour la première fois ?",
      "choices": [
        "1965",
        "1969",
        "1972",
        "1958"
      ]
    },
    "cg-06": {
      "q": "Quelle est la capitale du Canada ?",
      "choices": [
        "Toronto",
        "Montréal",
        "Ottawa",
        "Vancouver"
      ]
    },
    "cg-07": {
      "q": "Combien de minutes y a-t-il dans une journée ?",
      "choices": [
        "1 440",
        "1 240",
        "3 600",
        "2 400"
      ]
    },
    "cg-08": {
      "q": "Quel est le plus grand océan ?",
      "choices": [
        "Pacifique",
        "Atlantique",
        "Indien",
        "Arctique"
      ]
    },
    "cg-09": {
      "q": "Quel est le symbole chimique de l'or ?",
      "choices": [
        "Au",
        "Ag",
        "Or",
        "Go"
      ]
    },
    "cg-10": {
      "q": "Qui a peint La Joconde ?",
      "choices": [
        "Léonard de Vinci",
        "Michel-Ange",
        "Raphaël",
        "Botticelli"
      ]
    },
    "cg-11": {
      "q": "Combien de joueurs une équipe de soccer aligne-t-elle sur le terrain ?",
      "choices": [
        "9",
        "10",
        "11",
        "12"
      ]
    },
    "cg-12": {
      "q": "Quel est le plus grand mammifère vivant ?",
      "choices": [
        "La baleine bleue",
        "L'éléphant d'Afrique",
        "La girafe",
        "Le cachalot"
      ]
    },
    "cg-13": {
      "q": "Dans quel pays se trouve le Machu Picchu ?",
      "choices": [
        "Pérou",
        "Mexique",
        "Bolivie",
        "Chili"
      ]
    },
    "cg-14": {
      "q": "Quelle est la racine carrée de 144 ?",
      "choices": [
        "12",
        "14",
        "11",
        "16"
      ]
    },
    "cg-15": {
      "q": "Quel instrument a habituellement 88 touches ?",
      "choices": [
        "Le piano",
        "La guitare",
        "Le violon",
        "La harpe"
      ]
    },
    "cg-16": {
      "q": "Quelle est la langue officielle du Brésil ?",
      "choices": [
        "Le portugais",
        "L'espagnol",
        "L'anglais",
        "Le français"
      ]
    },
    "cap-01": {
      "q": "Capitale de l'Australie ?",
      "choices": [
        "Canberra",
        "Sydney",
        "Melbourne",
        "Perth"
      ]
    },
    "cap-02": {
      "q": "Capitale du Maroc ?",
      "choices": [
        "Rabat",
        "Casablanca",
        "Marrakech",
        "Fès"
      ]
    },
    "cap-03": {
      "q": "Capitale de la Suisse ?",
      "choices": [
        "Berne",
        "Zurich",
        "Genève",
        "Bâle"
      ]
    },
    "cap-04": {
      "q": "Capitale du Brésil ?",
      "choices": [
        "Brasília",
        "Rio de Janeiro",
        "São Paulo",
        "Salvador"
      ]
    },
    "cap-05": {
      "q": "Capitale de la Turquie ?",
      "choices": [
        "Ankara",
        "Istanbul",
        "Izmir",
        "Antalya"
      ]
    },
    "cap-06": {
      "q": "Capitale du Nigeria ?",
      "choices": [
        "Abuja",
        "Lagos",
        "Kano",
        "Ibadan"
      ]
    },
    "cap-07": {
      "q": "Capitale de la Nouvelle-Zélande ?",
      "choices": [
        "Wellington",
        "Auckland",
        "Christchurch",
        "Queenstown"
      ]
    },
    "cap-08": {
      "q": "Capitale du Japon ?",
      "choices": [
        "Tokyo",
        "Osaka",
        "Kyoto",
        "Nagoya"
      ]
    },
    "cap-09": {
      "q": "Capitale de l'Égypte ?",
      "choices": [
        "Le Caire",
        "Alexandrie",
        "Louxor",
        "Assouan"
      ]
    },
    "cap-10": {
      "q": "Capitale de l'Argentine ?",
      "choices": [
        "Buenos Aires",
        "Córdoba",
        "Rosario",
        "Mendoza"
      ]
    },
    "dev-01": {
      "q": "Quel animal suis-je ?",
      "clues": [
        "Je vis là où il fait très froid.",
        "Je ne sais pas voler, mais je nage très bien.",
        "Mon plumage est noir et blanc."
      ],
      "choices": [
        "Le manchot",
        "L'ours polaire",
        "Le phoque",
        "La mouette"
      ]
    },
    "dev-02": {
      "q": "Quel animal suis-je ?",
      "clues": [
        "J'ai un très long cou.",
        "Je mange les feuilles en haut des arbres.",
        "Je vis dans la savane africaine."
      ],
      "choices": [
        "La girafe",
        "Le zèbre",
        "L'autruche",
        "L'éléphant"
      ]
    },
    "dev-03": {
      "q": "Quel objet suis-je ?",
      "clues": [
        "J'ai des aiguilles, mais je ne couds pas.",
        "On m'accroche souvent au mur.",
        "Je te donne l'heure."
      ],
      "choices": [
        "L'horloge",
        "Le calendrier",
        "La boussole",
        "Le thermomètre"
      ]
    },
    "dev-04": {
      "q": "Que suis-je ?",
      "clues": [
        "Je tombe du ciel.",
        "Je suis blanche et froide.",
        "On peut faire un bonhomme avec moi."
      ],
      "choices": [
        "La neige",
        "La pluie",
        "La grêle",
        "Le brouillard"
      ]
    },
    "dev-05": {
      "q": "Que suis-je ?",
      "clues": [
        "Je suis un fruit jaune.",
        "Je suis long et courbé.",
        "Il faut m'éplucher avant de me manger."
      ],
      "choices": [
        "La banane",
        "Le citron",
        "L'ananas",
        "La mangue"
      ]
    },
    "dev-06": {
      "q": "Que suis-je ?",
      "clues": [
        "J'ai des ailes, mais je ne suis pas un oiseau.",
        "Je vole très haut dans le ciel.",
        "On me prend à l'aéroport."
      ],
      "choices": [
        "L'avion",
        "L'hélicoptère",
        "La fusée",
        "Le cerf-volant"
      ]
    },
    "dev-07": {
      "q": "Que suis-je ?",
      "clues": [
        "Je brille dans le ciel.",
        "Je me lève le matin et je me couche le soir.",
        "Je suis une étoile."
      ],
      "choices": [
        "Le Soleil",
        "La Lune",
        "Mars",
        "Une comète"
      ]
    },
    "dev-08": {
      "q": "Quel objet suis-je ?",
      "clues": [
        "J'ai des dents, mais je ne mange pas.",
        "Je passe dans les cheveux.",
        "Je démêle les nœuds."
      ],
      "choices": [
        "Le peigne",
        "La brosse à dents",
        "La fourchette",
        "La pince à linge"
      ]
    },
    "dev-09": {
      "q": "Quel animal suis-je ?",
      "clues": [
        "Je peux changer de couleur.",
        "Mes yeux bougent chacun de leur côté.",
        "J'attrape les insectes avec ma très longue langue."
      ],
      "choices": [
        "Le caméléon",
        "Le lézard",
        "La grenouille",
        "Le serpent"
      ]
    },
    "dev-10": {
      "q": "Quel sport suis-je ?",
      "clues": [
        "On me joue sur un court.",
        "Il faut une raquette.",
        "La balle passe au-dessus d'un filet."
      ],
      "choices": [
        "Le tennis",
        "Le golf",
        "Le basketball",
        "Le volleyball"
      ]
    },
    "dev-11": {
      "q": "Que suis-je ?",
      "clues": [
        "J'ai beaucoup de feuilles, mais je ne suis pas un livre.",
        "J'ai des racines.",
        "Les oiseaux font leur nid sur mes branches."
      ],
      "choices": [
        "L'arbre",
        "La fleur",
        "Le cahier",
        "Le champignon"
      ]
    },
    "dev-12": {
      "q": "Que suis-je ?",
      "clues": [
        "Plus je sèche, plus je suis mouillée.",
        "On m'utilise après la douche.",
        "Je suis souvent en coton."
      ],
      "choices": [
        "La serviette",
        "L'éponge",
        "Le savon",
        "Le tapis de bain"
      ]
    },
    "dev-13": {
      "q": "Quel animal suis-je ?",
      "clues": [
        "Je suis le plus grand animal du monde.",
        "Je vis dans l'océan.",
        "Je respire de l'air par un trou sur ma tête."
      ],
      "choices": [
        "La baleine bleue",
        "Le requin-baleine",
        "Le calmar géant",
        "Le dauphin"
      ]
    },
    "dev-14": {
      "q": "Que suis-je ?",
      "clues": [
        "On me fabrique avec du lait.",
        "Je peux avoir des trous.",
        "Dans les dessins animés, les souris m'adorent."
      ],
      "choices": [
        "Le fromage",
        "Le beurre",
        "Le yaourt",
        "Le pain"
      ]
    },
    "dev-15": {
      "q": "Que suis-je ?",
      "clues": [
        "J'apparais quand il pleut et qu'il y a du soleil.",
        "J'ai plusieurs couleurs.",
        "Je dessine un grand arc dans le ciel."
      ],
      "choices": [
        "L'arc-en-ciel",
        "Le nuage",
        "L'éclair",
        "Le coucher de soleil"
      ]
    },
    "dev-16": {
      "q": "Que suis-je ?",
      "clues": [
        "J'ai un côté pile et un côté face.",
        "Je suis ronde et plate.",
        "On me lance en l'air pour décider."
      ],
      "choices": [
        "La pièce de monnaie",
        "Le dé",
        "La carte à jouer",
        "Le bouton"
      ]
    }
  }
};
