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
    "play.handoffNote": "Sa main reste cachée tant que personne n'a touché le bouton.",
    "play.ready": "Afficher ma main",
    "site.playable": "Jouable maintenant : contre l'ordinateur ou à plusieurs sur le même appareil."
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
    }
  }
};
