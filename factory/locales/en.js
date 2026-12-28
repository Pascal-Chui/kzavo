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
    "play.handoffNote": "Nothing secret is shown until someone taps the button.",
    "play.ready": "It's me, show it",
    "site.playable": "Playable now: against the computer or with friends on the same device.",
    "result.lost": "You lost!",
    "theme.animals": "Animals",
    "theme.food": "Food",
    "theme.home": "Home",
    "theme.jobs": "Jobs",
    "theme.transport": "Transport",
    "theme.characters": "Characters",
    "theme.custom": "Your words",
    "entry.draft": "Your answer: {value}",
    "entry.key": "{key}",
    "entry.keyState": "{key}, {state}",
    "entry.erase": "Delete",
    "entry.submit": "Enter",
    "mark.correct": "right spot",
    "mark.present": "wrong spot",
    "mark.absent": "not in the word",
    "color.red": "Red",
    "color.blue": "Blue",
    "color.green": "Green",
    "color.yellow": "Yellow",
    "color.purple": "Purple",
    "color.orange": "Orange",
    "color.pink": "Pink",
    "color.cyan": "Turquoise",
    "error.entry.badKey": "That key doesn't exist.",
    "error.entry.disabled": "That key is no longer available.",
    "error.entry.full": "Your answer is already complete.",
    "error.entry.empty": "Your answer is empty.",
    "error.entry.length": "Your answer must have {n} items.",
    "error.anagram.none": "There is no word in play.",
    "error.clues.started": "The turn has already started.",
    "error.clues.notStarted": "Tap “Go” first.",
    "error.role.phase": "Not right now.",
    "error.role.self": "You can't vote for yourself.",
    "error.number.range": "Pick a number between {min} and {max}.",
    "error.mines.flagged": "Remove the flag first.",
    "error.mines.open": "That square is already open.",
    "error.sliding.notNext": "Only a tile next to the empty square can slide.",
    "hangman.word": "Word {round}/{rounds} · theme: {theme}",
    "hangman.errors": "Mistakes: {errors}/{max}",
    "hangman.missed": "Missed letters: {letters}",
    "hangman.solved": "It was “{word}”: found by {player}!",
    "hangman.failed": "It was “{word}”.",
    "mystery.tries": "Try {n}/{max}",
    "mystery.solution": "The word was “{word}”.",
    "anagram.word": "Put the letters back in order · theme: {theme}",
    "anagram.solved": "“{word}” found by {player}!",
    "anagram.failed": "It was “{word}”.",
    "search.help": "Tap the first letter of a word, then its last letter.",
    "search.anchor": "Now tap the last letter of the word.",
    "search.words": "Words found: {found}/{total}",
    "clues.readyGiver": "{player} takes the device and gets their team to guess as many words as possible, without saying them.",
    "clues.readyGuesser": "{player} taps “Go”, then holds the device on their forehead, screen facing the others.",
    "clues.start": "Go",
    "clues.found": "Got it",
    "clues.skip": "Skip",
    "clues.count": "Guessed: {found} · skipped: {skipped}",
    "clues.last": "{player}'s turn: {found} guessed.",
    "clues.remaining": "Cards left: {count}",
    "clues.theme": "Theme: {theme}",
    "role.caught": "{player} was the impostor, and got caught!",
    "role.escaped": "{player} was the impostor, and got away with it!",
    "role.wordWas": "The secret word was “{word}”.",
    "role.intruderWas": "The impostor: {player}",
    "role.voteLine": "{player}: {count}",
    "role.intruder": "You're the impostor! Theme: {theme}. Act as if you knew the word.",
    "role.word": "The secret word: {word}",
    "role.seen": "Got it, hide the screen",
    "role.talk": "Take turns saying one word linked to the secret word. Then vote.",
    "role.startVote": "Go to the vote",
    "role.vote": "{player}, who is the impostor?",
    "number.range": "Secret number between {min} and {max}",
    "number.tries": "Tries: {n}/{max}",
    "number.higher": "{player}: {value}, it's higher.",
    "number.lower": "{player}: {value}, it's lower.",
    "number.found": "{player}: {value}, found it!",
    "number.secret": "The secret number was {value}.",
    "code.tries": "Tries: {n}/{max} · {length}-colour code",
    "code.result": "{exact} right spot · {near} wrong spot",
    "code.secret": "The code was:",
    "mines.count": "{count} mines around",
    "mines.mine": "Mine",
    "mines.flag": "Flag",
    "mines.hidden": "Hidden square",
    "mines.left": "Mines: {mines} · flags: {flags}",
    "mines.modeFlag": "Mode: flag",
    "mines.modeReveal": "Mode: dig",
    "mines.switch": "Switch mode",
    "sliding.tile": "Tile {n}",
    "sliding.blank": "Empty square",
    "sliding.moves": "Moves: {moves}",
    "gen.arith": "{a} {op} {b} = ?",
    "gen.sequence": "What number comes next? {terms}, …",
    "questions.clue": "Clue {n}: {clue}",
    "action.key": "Key {key}",
    "action.reveal": "Dig row {row}, column {col}",
    "action.flag": "Flag row {row}, column {col}",
    "action.vote": "Vote for {player}",
    "play.theme": "Theme",
    "play.themeAll": "All themes",
    "play.customWords": "Your own words",
    "play.customHint": "At least 3 words, separated by commas. They replace the themes.",
    "status.solo": "Your move"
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
    },
    "pendu": {
      "name": "Hangman",
      "description": "Guess the word letter by letter before you make seven mistakes. Pick a theme or play with your own words."
    },
    "mot-mystere": {
      "name": "Mystery Word",
      "description": "Find the five-letter word in six tries. Colours show which letters are in the right spot, the wrong spot or not in the word."
    },
    "anagrammes": {
      "name": "Anagrams",
      "description": "Put the jumbled letters back in order before time runs out. The faster you are, the more you score."
    },
    "mots-meles": {
      "name": "Word Search",
      "description": "Find the words hidden in the grid: tap the first letter, then the last one."
    },
    "fais-deviner": {
      "name": "Guess My Word",
      "description": "In teams: get your team to guess as many words as possible in one minute, without ever saying the word. Pick a theme or use your own words."
    },
    "qui-suis-je": {
      "name": "Who Am I?",
      "description": "Hold the device on your forehead: the others give you clues to find the character or thing on the screen."
    },
    "intrus": {
      "name": "The Impostor",
      "description": "Everyone gets the same secret word, except the impostor. Each player gives a clue, then you vote to unmask them."
    },
    "devinettes-indices": {
      "name": "Clue Riddles",
      "description": "A new clue appears every eight seconds: find the answer as early as you can to score more points."
    },
    "calcul-mental": {
      "name": "Mental Math",
      "description": "Always-new sums to solve before time runs out. Times tables join in on hard."
    },
    "suites-logiques": {
      "name": "Number Sequences",
      "description": "Find the number that continues the sequence. Every game is generated, so it's never the same twice."
    },
    "plus-moins": {
      "name": "Higher or Lower",
      "description": "Find the secret number between 1 and 100. After each try, you learn whether it's higher or lower."
    },
    "code-secret": {
      "name": "Secret Code",
      "description": "Crack the four-colour combination. After each try, you learn how many are in the right spot and how many are in the wrong spot."
    },
    "demineur": {
      "name": "Minesweeper",
      "description": "Uncover every square without hitting a mine. Each number tells you how many mines touch that square."
    },
    "taquin": {
      "name": "Sliding Puzzle",
      "description": "Slide the tiles into the empty square to put them back in order."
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
    },
    "dev-01": {
      "q": "Which animal am I?",
      "clues": [
        "I live where it is very cold.",
        "I can't fly, but I swim very well.",
        "My feathers are black and white."
      ],
      "choices": [
        "The penguin",
        "The polar bear",
        "The seal",
        "The seagull"
      ]
    },
    "dev-02": {
      "q": "Which animal am I?",
      "clues": [
        "I have a very long neck.",
        "I eat leaves from the tops of trees.",
        "I live on the African savanna."
      ],
      "choices": [
        "The giraffe",
        "The zebra",
        "The ostrich",
        "The elephant"
      ]
    },
    "dev-03": {
      "q": "What object am I?",
      "clues": [
        "I have hands, but no fingers.",
        "I often hang on the wall.",
        "I tell you the time."
      ],
      "choices": [
        "The clock",
        "The calendar",
        "The compass",
        "The thermometer"
      ]
    },
    "dev-04": {
      "q": "What am I?",
      "clues": [
        "I fall from the sky.",
        "I am white and cold.",
        "You can build a man out of me."
      ],
      "choices": [
        "Snow",
        "Rain",
        "Hail",
        "Fog"
      ]
    },
    "dev-05": {
      "q": "What am I?",
      "clues": [
        "I am a yellow fruit.",
        "I am long and curved.",
        "You peel me before you eat me."
      ],
      "choices": [
        "The banana",
        "The lemon",
        "The pineapple",
        "The mango"
      ]
    },
    "dev-06": {
      "q": "What am I?",
      "clues": [
        "I have wings, but I'm not a bird.",
        "I fly very high in the sky.",
        "You board me at the airport."
      ],
      "choices": [
        "The plane",
        "The helicopter",
        "The rocket",
        "The kite"
      ]
    },
    "dev-07": {
      "q": "What am I?",
      "clues": [
        "I shine in the sky.",
        "I rise in the morning and set in the evening.",
        "I am a star."
      ],
      "choices": [
        "The Sun",
        "The Moon",
        "Mars",
        "A comet"
      ]
    },
    "dev-08": {
      "q": "What object am I?",
      "clues": [
        "I have teeth, but I never eat.",
        "I go through your hair.",
        "I get rid of knots."
      ],
      "choices": [
        "The comb",
        "The toothbrush",
        "The fork",
        "The clothes peg"
      ]
    },
    "dev-09": {
      "q": "Which animal am I?",
      "clues": [
        "I can change colour.",
        "My eyes move separately.",
        "I catch insects with my very long tongue."
      ],
      "choices": [
        "The chameleon",
        "The lizard",
        "The frog",
        "The snake"
      ]
    },
    "dev-10": {
      "q": "Which sport am I?",
      "clues": [
        "I'm played on a court.",
        "You need a racket.",
        "The ball goes over a net."
      ],
      "choices": [
        "Tennis",
        "Golf",
        "Basketball",
        "Volleyball"
      ]
    },
    "dev-11": {
      "q": "What am I?",
      "clues": [
        "I have lots of leaves, but I'm not a book.",
        "I have roots.",
        "Birds build their nests on my branches."
      ],
      "choices": [
        "The tree",
        "The flower",
        "The notebook",
        "The mushroom"
      ]
    },
    "dev-12": {
      "q": "What am I?",
      "clues": [
        "The more I dry, the wetter I get.",
        "You use me after a shower.",
        "I'm often made of cotton."
      ],
      "choices": [
        "The towel",
        "The sponge",
        "The soap",
        "The bath mat"
      ]
    },
    "dev-13": {
      "q": "Which animal am I?",
      "clues": [
        "I am the largest animal in the world.",
        "I live in the ocean.",
        "I breathe air through a hole on top of my head."
      ],
      "choices": [
        "The blue whale",
        "The whale shark",
        "The giant squid",
        "The dolphin"
      ]
    },
    "dev-14": {
      "q": "What am I?",
      "clues": [
        "I am made from milk.",
        "I can have holes.",
        "In cartoons, mice love me."
      ],
      "choices": [
        "Cheese",
        "Butter",
        "Yogurt",
        "Bread"
      ]
    },
    "dev-15": {
      "q": "What am I?",
      "clues": [
        "I appear when it rains while the sun shines.",
        "I have several colours.",
        "I draw a big arch across the sky."
      ],
      "choices": [
        "The rainbow",
        "The cloud",
        "Lightning",
        "The sunset"
      ]
    },
    "dev-16": {
      "q": "What am I?",
      "clues": [
        "I have a head and a tail, but no body.",
        "I am round and flat.",
        "People toss me in the air to decide."
      ],
      "choices": [
        "The coin",
        "The dice",
        "The playing card",
        "The button"
      ]
    }
  }
};
