// Catalogue de traduction de la Game Factory : en.
// Mêmes clés dans les cinq langues ; les paramètres {nom} sont remplacés à l'affichage.
export default {
  "language": "English",
  "dir": "ltr",
  "strings": {
    "player.default": "Player {n}",
    "player.ai": "{player} (AI)",
    "team.A": "Team A",
    "team.B": "Team B",
    "status.turn": "{player}'s turn",
    "status.round": "Round {round}",
    "status.simultaneous": "Everyone plays at the same time",
    "result.draw": "It's a draw!",
    "result.tie": "Tie between {players}!",
    "result.win": "{players} wins!",
    "cards.table": "Discard: {card} · Draw pile: {count}",
    "cards.empty": "empty",
    "cards.hand": "{player}: {cards}",
    "cards.handEmpty": "(empty)",
    "cards.count.one": "{count} card",
    "cards.count.many": "{count} cards",
    "card.rank.A": "A",
    "card.rank.J": "J",
    "card.rank.Q": "Q",
    "card.rank.K": "K",
    "suit.S": "spades",
    "suit.H": "hearts",
    "suit.D": "diamonds",
    "suit.C": "clubs",
    "shedding.declared": "Suit called: {suit}",
    "dice.values": "Dice: {values}",
    "dice.none": "not rolled yet",
    "score.line": "Score: {scores}",
    "score.entry": "{name} {points}",
    "timer.left": "Timer: {seconds} s",
    "luck.total": "Turn total: {total}",
    "luck.bust": "Last 1: {player} lost everything",
    "questions.header": "Question {n}/{total}: {question}",
    "questions.answered": "Answered: {players}",
    "questions.done": "Quiz over.",
    "questions.previous": "Previous answer: {answer}",
    "theme.sciences": "Science",
    "theme.maths": "Maths",
    "theme.geography": "Geography",
    "theme.history": "History",
    "theme.arts": "Arts",
    "theme.sport": "Sport",
    "theme.nature": "Nature",
    "theme.music": "Music",
    "theme.languages": "Languages",
    "theme.oceania": "Oceania",
    "theme.africa": "Africa",
    "theme.europe": "Europe",
    "theme.americas": "Americas",
    "theme.asia": "Asia",
    "action.placeColumn": "Play in column {col}",
    "action.placeCell": "Play at row {row}, column {col}",
    "action.play": "Play {card}",
    "action.playWild": "Play {card} and call {suit}",
    "action.draw": "Draw",
    "action.pass": "Pass",
    "action.roll": "Roll the die",
    "action.hold": "Bank",
    "action.flip": "Flip row {row}, column {col}",
    "action.unknown": "Action {type}",
    "error.NOT_YOUR_TURN": "It's not your turn.",
    "error.GAME_OVER": "The game is over.",
    "error.UNKNOWN_ACTION": "Unknown action: {type}",
    "error.UNKNOWN_PLAYER": "Unknown player: {player}",
    "error.TICK_WITHOUT_TIME": "A timer update must include a time.",
    "error.grid.noPlace": "You can't place pieces on this board.",
    "error.grid.colOut": "Column outside the board.",
    "error.grid.rowOut": "Row outside the board.",
    "error.grid.colFull": "This column is full.",
    "error.grid.taken": "This square is already taken.",
    "error.cards.noDraw": "There is no drawing in this game.",
    "error.cards.alreadyDrew": "You already drew this turn.",
    "error.cards.drawEmpty": "The draw pile is empty.",
    "error.cards.noPlay": "Cards aren't played in this game.",
    "error.cards.notInHand": "That card isn't in your hand.",
    "error.cards.cannotPlay": "That card can't be played.",
    "error.dice.noRolls": "No rolls left this turn.",
    "error.dice.cannotKeep": "You can't keep dice now.",
    "error.questions.none": "There are no questions left.",
    "error.questions.past": "That question is over.",
    "error.questions.answered": "You already answered this question.",
    "error.questions.badChoice": "Invalid choice.",
    "error.shedding.chooseSuit": "Choose the suit to call.",
    "error.shedding.mustMatch": "It must match the suit or the rank.",
    "error.shedding.drawFirst": "Draw a card first.",
    "error.luck.rollFirst": "Roll at least once before banking.",
    "error.pairs.noCard": "There's no card here.",
    "error.pairs.faceUp": "That card is already face up.",
    "difficulty.facile": "Easy",
    "difficulty.normal": "Normal",
    "difficulty.difficile": "Hard",
    "difficulty.expert": "Expert",
    "difficulty.imbattable": "Unbeatable",
    "ui.title": "Game Factory test bench",
    "ui.note": "Developer test page, separate from the KZAVO interface. Every game is drawn by the same generic renderer.",
    "ui.language": "Language",
    "ui.game": "Game",
    "ui.players": "Players",
    "ui.difficulty": "Difficulty",
    "ui.difficultyDefault": "Default",
    "ui.mode": "Mode",
    "ui.modeAi": "Against the AI",
    "ui.modeLocal": "All human (same device)",
    "ui.newGame": "New game",
    "ui.cell": "Row {row}, column {col}",
    "ui.hiddenCard": "Hidden card",
    "ui.emptyCell": "Empty square",
    "ui.gamesAvailable": "Available games:",
    "ui.playersRange": "{min} to {max} players",
    "ui.yourChoice": "Your choice: ",
    "ui.invalidChoice": "Invalid choice.",
    "ui.interrupted": "Game interrupted.",
    "ui.aiMove": "→ {player}: {action}",
    "play.home": "KZAVO, home",
    "play.back": "Back to the catalogue",
    "play.settings": "Game settings",
    "play.unknown": "This game doesn't exist or is no longer available.",
    "play.loadError": "The game couldn't load. Check your connection and reload the page.",
    "play.handoff": "Pass the device to {player}.",
    "play.handoffNote": "Their hand stays hidden until they tap the button.",
    "play.ready": "Show my hand",
    "site.playable": "Playable now: against the computer or with friends on the same device."
  },
  "games": {
    "quiz-eclair": {
      "name": "Lightning quiz",
      "description": "Ten general-knowledge questions, fifteen seconds each. Fast answers earn a bonus."
    },
    "alignement-4": {
      "name": "Four in a row",
      "description": "Drop your tokens into the columns and line up four before your opponent."
    },
    "huit-americain": {
      "name": "Crazy eights",
      "description": "Play a card of the same suit or rank. Eights change the suit. Empty your hand first."
    },
    "cochon": {
      "name": "Pig",
      "description": "Roll and pile up points, but a 1 wipes your turn. Bank at the right moment: first to 100 wins."
    },
    "paires": {
      "name": "Pairs",
      "description": "Flip two cards: if they match, keep them and play again."
    },
    "morpion": {
      "name": "Tic-tac-toe",
      "description": "Get three in a row on a three-by-three grid."
    },
    "capitales-equipes": {
      "name": "Capitals team quiz",
      "description": "Two teams take turns answering questions about world capitals. Points go to the team."
    },
    "gomoku": {
      "name": "Five in a row",
      "description": "On a large grid, line up five stones before your opponent."
    }
  },
  "questions": {
    "cg-01": {
      "q": "Which planet is closest to the Sun?",
      "choices": [
        "Mercury",
        "Venus",
        "Mars",
        "Earth"
      ]
    },
    "cg-02": {
      "q": "How many sides does a hexagon have?",
      "choices": [
        "5",
        "6",
        "7",
        "8"
      ]
    },
    "cg-03": {
      "q": "What is the longest river in France?",
      "choices": [
        "The Loire",
        "The Seine",
        "The Rhône",
        "The Garonne"
      ]
    },
    "cg-04": {
      "q": "Which gas do plants absorb for photosynthesis?",
      "choices": [
        "Carbon dioxide",
        "Oxygen",
        "Nitrogen",
        "Helium"
      ]
    },
    "cg-05": {
      "q": "In which year did humans first walk on the Moon?",
      "choices": [
        "1965",
        "1969",
        "1972",
        "1958"
      ]
    },
    "cg-06": {
      "q": "What is the capital of Canada?",
      "choices": [
        "Toronto",
        "Montreal",
        "Ottawa",
        "Vancouver"
      ]
    },
    "cg-07": {
      "q": "How many minutes are there in a day?",
      "choices": [
        "1,440",
        "1,240",
        "3,600",
        "2,400"
      ]
    },
    "cg-08": {
      "q": "Which is the largest ocean?",
      "choices": [
        "Pacific",
        "Atlantic",
        "Indian",
        "Arctic"
      ]
    },
    "cg-09": {
      "q": "What is the chemical symbol for gold?",
      "choices": [
        "Au",
        "Ag",
        "Or",
        "Go"
      ]
    },
    "cg-10": {
      "q": "Who painted the Mona Lisa?",
      "choices": [
        "Leonardo da Vinci",
        "Michelangelo",
        "Raphael",
        "Botticelli"
      ]
    },
    "cg-11": {
      "q": "How many players does a soccer team field?",
      "choices": [
        "9",
        "10",
        "11",
        "12"
      ]
    },
    "cg-12": {
      "q": "What is the largest living mammal?",
      "choices": [
        "The blue whale",
        "The African elephant",
        "The giraffe",
        "The sperm whale"
      ]
    },
    "cg-13": {
      "q": "In which country is Machu Picchu?",
      "choices": [
        "Peru",
        "Mexico",
        "Bolivia",
        "Chile"
      ]
    },
    "cg-14": {
      "q": "What is the square root of 144?",
      "choices": [
        "12",
        "14",
        "11",
        "16"
      ]
    },
    "cg-15": {
      "q": "Which instrument usually has 88 keys?",
      "choices": [
        "The piano",
        "The guitar",
        "The violin",
        "The harp"
      ]
    },
    "cg-16": {
      "q": "What is the official language of Brazil?",
      "choices": [
        "Portuguese",
        "Spanish",
        "English",
        "French"
      ]
    },
    "cap-01": {
      "q": "Capital of Australia?",
      "choices": [
        "Canberra",
        "Sydney",
        "Melbourne",
        "Perth"
      ]
    },
    "cap-02": {
      "q": "Capital of Morocco?",
      "choices": [
        "Rabat",
        "Casablanca",
        "Marrakesh",
        "Fez"
      ]
    },
    "cap-03": {
      "q": "Capital of Switzerland?",
      "choices": [
        "Bern",
        "Zurich",
        "Geneva",
        "Basel"
      ]
    },
    "cap-04": {
      "q": "Capital of Brazil?",
      "choices": [
        "Brasília",
        "Rio de Janeiro",
        "São Paulo",
        "Salvador"
      ]
    },
    "cap-05": {
      "q": "Capital of Turkey?",
      "choices": [
        "Ankara",
        "Istanbul",
        "Izmir",
        "Antalya"
      ]
    },
    "cap-06": {
      "q": "Capital of Nigeria?",
      "choices": [
        "Abuja",
        "Lagos",
        "Kano",
        "Ibadan"
      ]
    },
    "cap-07": {
      "q": "Capital of New Zealand?",
      "choices": [
        "Wellington",
        "Auckland",
        "Christchurch",
        "Queenstown"
      ]
    },
    "cap-08": {
      "q": "Capital of Japan?",
      "choices": [
        "Tokyo",
        "Osaka",
        "Kyoto",
        "Nagoya"
      ]
    },
    "cap-09": {
      "q": "Capital of Egypt?",
      "choices": [
        "Cairo",
        "Alexandria",
        "Luxor",
        "Aswan"
      ]
    },
    "cap-10": {
      "q": "Capital of Argentina?",
      "choices": [
        "Buenos Aires",
        "Córdoba",
        "Rosario",
        "Mendoza"
      ]
    }
  }
};
