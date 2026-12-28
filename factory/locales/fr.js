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
    "cards.count.many": "{count} cartes",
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
    "mines.count": "{count} mines autour",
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
    "status.solo": "À toi de jouer"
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
