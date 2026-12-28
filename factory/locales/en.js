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
    "cards.count.other": "{count} cards",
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
    "mines.count.one": "{count} mine around",
    "mines.count.other": "{count} mines around",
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
    "status.solo": "Your move",
    "track.position": "{player}: square {cell} of {total}",
    "track.laps": "{player}: {laps} lap(s)",
    "track.last": "{player} moves {steps}: square {to}",
    "track.effect.boost": "Boost!",
    "track.effect.back": "Black hole: pulled back.",
    "track.effect.gain": "Bonus collected!",
    "track.effect.lose": "Meteor: items lost.",
    "track.cell": "Square {n}",
    "track.cell.boost": "boost",
    "track.cell.back": "black hole",
    "track.cell.gain": "bonus",
    "track.cell.lose": "meteor",
    "track.cell.start": "start",
    "track.cell.finish": "finish",
    "track.pawns": "pawns: {players}",
    "track.choose": "Pick the die that moves your pawn.",
    "track.legend": "» boost · « black hole · ★ bonus · ☄ meteor",
    "action.move": "Move {steps}",
    "error.track.rollFirst": "Roll the dice first.",
    "error.track.badDie": "That die doesn't exist.",
    "inventory.line": "Supplies: {entries}",
    "inventory.entry": "{player} {count} {item}",
    "inventory.hidden.one": "{player} {count} item",
    "inventory.hidden.other": "{player} {count} items",
    "item.star": "★",
    "item.gem": "◆",
    "item.treasure": "⚱",
    "item.coin": "●",
    "item.name.star": "stars",
    "item.name.gem": "gems",
    "item.name.treasure": "treasures",
    "item.name.coin": "coins",
    "decision.track": "Track of {length} squares (circuit: {loop}).",
    "decision.diceChoose.one": "{count} die: the player moves by it.",
    "decision.diceChoose.other": "{count} dice: the player picks the one to move by.",
    "decision.grid": "{rows} × {cols} grid, {line} in a row.",
    "decision.ai": "Computer opponent: {strategy} strategy.",
    "decision.quiz.one": "{count} question, {seconds} s.",
    "decision.quiz.other": "{count} questions, {seconds} s each.",
    "decision.template": "Rule reused from the validated game “{game}”.",
    "decision.turnTimer": "{seconds} s timer per turn.",
    "decision.noFamily": "No game family recognised: describe the board, dice, questions or rule.",
    "decision.value.loop.0": "no",
    "decision.value.loop.1": "yes",
    "decision.value.strategy.random": "random",
    "decision.value.strategy.greedy": "greedy",
    "decision.value.strategy.minimax": "alpha-beta minimax",
    "decision.value.strategy.mcts": "Monte Carlo",
    "decision.value.strategy.skill": "success rate",
    "decision.value.strategy.rule": "rule-specific",
    "check.unknownType": "Unknown component: {type}.",
    "check.deprecated": "Deprecated component: {type}.",
    "check.missingLink": "A {type} module must be given.",
    "check.badLink": "“{id}” is not a {type} module.",
    "check.missingDependency": "Missing dependency: {type}.",
    "check.players": "This component accepts {min} to {max} players.",
    "check.factory": "Configuration refused: {message}",
    "check.resolve": "Setting not possible: {message}",
    "check.noActions": "Nobody can move at the start ({players} players).",
    "check.neverEnds": "Simulated game not over after {steps} moves ({players} players).",
    "check.crash": "Error during a simulated game: {message}",
    "schema.type": "Expected type: {expected}.",
    "schema.const": "Required value not respected.",
    "schema.enum": "Value not allowed.",
    "schema.minLength": "Too short (minimum {limit}).",
    "schema.maxLength": "Too long (maximum {limit}).",
    "schema.pattern": "Invalid format.",
    "schema.minimum": "Too small (minimum {limit}).",
    "schema.maximum": "Too large (maximum {limit}).",
    "schema.exclusiveMinimum": "Must exceed {limit}.",
    "schema.exclusiveMaximum": "Must stay below {limit}.",
    "schema.multipleOf": "Must be a multiple of {limit}.",
    "schema.minItems": "Not enough items (minimum {limit}).",
    "schema.maxItems": "Too many items (maximum {limit}).",
    "schema.uniqueItems": "Duplicate items.",
    "schema.required": "Missing required field: {property}.",
    "schema.minProperties": "Not enough entries (minimum {limit}).",
    "schema.maxProperties": "Too many entries (maximum {limit}).",
    "schema.additionalProperties": "Field not allowed: {property}.",
    "schema.anyOf": "No accepted shape matches.",
    "schema.oneOf": "Matches several shapes or none.",
    "schema.not": "Forbidden shape.",
    "schema.false": "Forbidden field.",
    "schema.depth": "Structure too deep.",
    "builder.tooShort": "Describe the game in at least {min} characters.",
    "builder.badBrief.one": "The analysis produced an invalid result ({count} problem): it was rejected.",
    "builder.badBrief.other": "The analysis produced an invalid result ({count} problems): it was rejected.",
    "builder.noFamily": "No game can be assembled with the current components.",
    "ai.disabled": "Remote AI generation is turned off.",
    "ai.unauthorized": "This account isn't allowed to use remote AI.",
    "ai.rateLimited": "Too many requests: try again in a minute.",
    "ai.budget": "AI spending cap reached: remote AI is paused.",
    "ai.unavailable": "Remote AI unavailable: the free local analysis was used.",
    "ai.invalid": "AI answer rejected: it didn't match the expected format.",
    "ai.error": "AI service error.",
    "studio.title": "Game creation studio",
    "studio.intro": "Describe a game: the Game Factory recognises its rules, assembles tested components, checks everything by simulating games and lets you try it. The analysis runs on your device, for free.",
    "studio.describe": "Your game idea",
    "studio.describeHint": "Number of players, board or track, dice, questions, how to win…",
    "studio.examples": "Examples",
    "studio.example.track": "A race for 2 to 4 players on a track of 30 squares. Roll two dice and choose which die to use. The first to collect 5 stars or reach the finish line wins.",
    "studio.example.grid": "Two players drop their pieces into a 6 by 7 grid: line up 4 in a row. You can play against the computer.",
    "studio.example.quiz": "A general-knowledge quiz with 8 questions, 20 seconds to answer, for 1 to 6 players.",
    "studio.useRemote": "Also ask the remote AI if the local analysis is unsure (paid, by permission)",
    "studio.remoteUnavailable": "Remote AI isn't set up here: only the free local analysis is used.",
    "studio.build": "Create the game",
    "studio.building": "Creating…",
    "studio.status.ok": "Game valid and playable.",
    "studio.status.issues": "The game has problems to fix.",
    "studio.status.incomplete": "Incomplete game: components are missing.",
    "studio.engine": "Analysis: {engine} · cost: {cost}",
    "studio.engine.deterministic": "local, deterministic",
    "studio.engine.local": "local model",
    "studio.engine.remote": "remote AI",
    "studio.free": "free",
    "studio.features": "Rules and mechanics recognised",
    "studio.components": "Components assembled",
    "studio.decisions": "Factory choices",
    "studio.missing": "Missing features",
    "studio.noMissing": "Nothing is missing: every component already exists.",
    "studio.notIntegrated": "Recognised but not part of this recipe",
    "studio.proposals": "Proposed new components (human review required)",
    "studio.proposalLine": "{feature} → “{type}” component to review",
    "studio.exportProposals": "Export proposals",
    "studio.validation": "Validation",
    "studio.noProblems": "No problems found.",
    "studio.simulation": "{ended} of {runs} simulated games finished.",
    "studio.stage.schema": "Format",
    "studio.stage.factory": "Factory",
    "studio.stage.library": "Components",
    "studio.stage.resolve": "Settings",
    "studio.stage.simulation": "Simulation",
    "studio.stage.assemble": "Assembly",
    "studio.edit": "Edit",
    "studio.name": "Game name",
    "studio.gameDescription": "Short description",
    "studio.translate": "To translate before publishing: {langs}",
    "studio.config": "Configuration (JSON, no text)",
    "studio.apply": "Check changes",
    "studio.invalidJson": "Unreadable JSON: check quotes and commas.",
    "studio.preview": "Try it",
    "studio.previewNote": "You play the first player; the computer plays the others.",
    "studio.saved": "My drafts",
    "studio.save": "Save draft",
    "studio.savedOk": "Draft saved on this device.",
    "studio.export": "Export (JSON)",
    "studio.import": "Import a draft",
    "studio.importError": "This file isn't a valid draft.",
    "studio.load": "Open",
    "studio.delete": "Delete",
    "studio.savedEmpty": "No drafts yet.",
    "studio.savedAt": "{name} · {date}",
    "studio.privacy": "Drafts stay on this device. To publish a game, a developer imports it into the factory after review.",
    "studio.open": "Create a game in the studio",
    "auth.google": "Continue with Google",
    "auth.signedIn": "Signed in with Google",
    "auth.signOut": "Sign out",
    "auth.keepPoints": "Sign in with Google to keep your points and progress.",
    "auth.saved": "Game saved to your account.",
    "auth.saveError": "The game couldn't be saved to your account.",
    "studio.saveAccount": "Save to my account",
    "studio.savedAccount": "Game saved to your account.",
    "studio.accountGames": "In my account",
    "studio.signInToSave": "Sign in with Google to find your games on all your devices.",
    "feature.turns": "Turn-based",
    "feature.simultaneous": "Everyone at once",
    "feature.teams": "Teams",
    "feature.board.grid": "Grid board",
    "feature.board.track": "Track of squares",
    "feature.board.loop": "Looping circuit",
    "feature.gravity": "Falling pieces",
    "feature.alignment": "Line-up",
    "feature.pawns": "Pawns",
    "feature.dice": "Dice",
    "feature.dice.choose": "Choice of die",
    "feature.cards.deck": "Deck of cards",
    "feature.cards.hand": "Hand and discard",
    "feature.cards.memory": "Memory cards",
    "feature.inventory": "Items to collect",
    "feature.score": "Points",
    "feature.timer": "Timer",
    "feature.questions.bank": "Multiple-choice questions",
    "feature.questions.generated": "Generated questions",
    "feature.questions.clues": "Progressive clues",
    "feature.words": "Words",
    "feature.entry.keyboard": "On-screen keyboard",
    "feature.push-your-luck": "Push your luck",
    "feature.hidden-role": "Secret role",
    "feature.hangman": "Hangman",
    "feature.mystery-word": "Mystery word",
    "feature.anagram": "Anagrams",
    "feature.word-search": "Word search",
    "feature.minesweeper": "Minefield",
    "feature.sliding": "Sliding tiles",
    "feature.code-breaker": "Code breaking",
    "feature.higher-lower": "Higher or lower",
    "feature.shedding": "Shedding cards",
    "feature.clue-rounds": "Get others to guess",
    "feature.random.layout": "Randomly generated",
    "feature.movement.pieces": "Moving pieces",
    "feature.capture": "Captures",
    "feature.bidding": "Bidding",
    "feature.tricks": "Tricks",
    "feature.drawing": "Drawing",
    "feature.realtime": "Real time",
    "feature.media": "Images and sounds",
    "feature.trading": "Trading",
    "feature.board.hex": "Hexagonal board",
    "feature.win.line": "Win: line-up",
    "feature.win.boardFull": "End: full board",
    "feature.win.score": "Win: target score",
    "feature.win.track": "Win: first to finish",
    "feature.win.items": "Win: items collected",
    "feature.win.rounds": "End: number of rounds",
    "feature.win.emptyHand": "Win: empty hand",
    "feature.win.questions": "End: questions used up",
    "feature.win.rule": "End set by the rule",
    "feature.players": "Player management",
    "feature.events": "Events",
    "feature.save": "Save and restore",
    "feature.difficulty": "Difficulty levels",
    "feature.ai.opponent": "Computer opponent",
    "feature.generators": "Puzzle generators",
    "lib.turns": "Play order, current player, direction and rounds.",
    "lib.grid": "Rectangular board: place, drop, line up.",
    "lib.cards": "Deck, hidden hands, draw pile and discard.",
    "lib.dice": "Roll dice, reroll while keeping some.",
    "lib.score": "Points per player or per team.",
    "lib.teams": "Splits players into teams.",
    "lib.timer": "Deterministic timer, testable to the millisecond.",
    "lib.questions": "Multiple-choice, generated or clue-based questions.",
    "lib.victory": "Declarative win and loss conditions.",
    "lib.words": "Word draw by theme and language.",
    "lib.entry": "On-screen keyboard: letters, digits, colours.",
    "lib.track": "Pawns on a track or circuit, special squares.",
    "lib.inventory": "Per-player item supplies, linked to the score.",
    "lib.shedding": "Rule: play a card of matching suit or rank.",
    "lib.push-your-luck": "Rule: keep rolling or bank before losing it all.",
    "lib.pairs": "Rule: find matching pairs.",
    "lib.hangman": "Rule: guess a word letter by letter.",
    "lib.mystery-word": "Rule: find a five-letter word.",
    "lib.anagram": "Rule: unscramble letters.",
    "lib.word-search": "Rule: find words hidden in a grid.",
    "lib.clue-rounds": "Rule: get words guessed against the clock.",
    "lib.secret-role": "Rule: a hidden impostor, then a vote.",
    "lib.higher-lower": "Rule: find a secret number.",
    "lib.code-breaker": "Rule: crack a colour code.",
    "lib.minesweeper": "Rule: clear a field without hitting a mine.",
    "lib.sliding": "Rule: slide tiles back into order.",
    "lib.players": "Engine: players, ids and allowed count.",
    "lib.events": "Engine: events broadcast to every component.",
    "lib.save": "Engine: save, replay and fingerprint check.",
    "lib.difficulty": "Engine: levels that patch the configuration.",
    "lib.ai-opponent": "Opponent: random, greedy, alpha-beta minimax, Monte Carlo.",
    "lib.generators": "Seeded generators: sums, sequences, codes, mines, puzzles.",
    "error.board.illegal": "That move is not allowed.",
    "error.board.noUndo": "No move to undo.",
    "board.floor.wall": "wall",
    "board.floor.target": "target",
    "piece.of": "{player}'s {piece}",
    "piece.pawn": "pawn",
    "piece.knight": "knight",
    "piece.bishop": "bishop",
    "piece.rook": "rook",
    "piece.queen": "queen",
    "piece.king": "king",
    "piece.checker": "man",
    "piece.crowned": "king",
    "piece.keeper": "keeper",
    "piece.crate": "crate",
    "board.goal": "Crates on target: {done}/{total}",
    "board.moves": "Moves: {moves}",
    "board.limit": "Limit: {max} moves",
    "board.check": "{player} is in check!",
    "board.chain": "Capture in progress: keep jumping with the same piece.",
    "board.captured.one": "{player} captures {count} piece.",
    "board.captured.other": "{player} captures {count} pieces.",
    "board.move": "{piece}: {from} → {to}",
    "board.promote": "promote to {piece}",
    "board.undo": "Undo last move",
    "dir.up": "Up",
    "dir.down": "Down",
    "dir.left": "Left",
    "dir.right": "Right",
    "side.0": "Black",
    "side.1": "White",
    "flank.count": "{side} ({player}): {count}",
    "flank.passed": "{player} cannot move and passes.",
    "error.flank.noFlip": "Your disc must trap at least one of your opponent's.",
    "surround.captures.one": "{side} ({player}): {count} prisoner",
    "surround.captures.other": "{side} ({player}): {count} prisoners",
    "surround.komi": "Komi: {komi}",
    "surround.passed": "{player} passed.",
    "surround.area": "Final count: {scores}",
    "error.surround.suicide": "That stone would have no liberties: not allowed.",
    "error.surround.ko": "Ko: you cannot recapture right away.",
    "heaps.heap.one": "Pile {n}: {count} match",
    "heaps.heap.other": "Pile {n}: {count} matches",
    "heaps.take.one": "Take {count} match from pile {n}",
    "heaps.take.other": "Take {count} matches from pile {n}",
    "heaps.empty": "empty",
    "heaps.misere": "Whoever takes the last match loses.",
    "heaps.normal": "Whoever takes the last match wins.",
    "heaps.max.one": "At most {count} match per turn",
    "heaps.max.other": "At most {count} matches per turn",
    "heaps.last.one": "{player} took {count} match from pile {n}.",
    "heaps.last.other": "{player} took {count} matches from pile {n}.",
    "error.heaps.noHeap": "That pile does not exist.",
    "error.heaps.badCount": "There are not enough matches in that pile.",
    "error.heaps.tooMany": "You cannot take more than {max}.",
    "sowing.pit.one": "Pit {n}: {count} seed",
    "sowing.pit.other": "Pit {n}: {count} seeds",
    "sowing.store.one": "{player}'s store: {count} seed",
    "sowing.store.other": "{player}'s store: {count} seeds",
    "sowing.sow": "Sow from pit {n}",
    "error.sowing.illegal": "That pit is empty, or this move would leave your opponent without seeds.",
    "fleet.targetTitle": "Enemy waters",
    "fleet.ownTitle": "Your fleet",
    "fleet.sunk": "sunk",
    "fleet.hit": "hit",
    "fleet.miss": "miss",
    "fleet.unknown": "not fired at yet",
    "fleet.shipHit": "ship hit",
    "fleet.ship": "ship",
    "fleet.water": "water",
    "fleet.placeHelp": "Your fleet is placed at random: shuffle it or say you're ready.",
    "fleet.left.one": "{player}: {count} ship afloat",
    "fleet.left.other": "{player}: {count} ships afloat",
    "fleet.result.hit": "{player} hit a ship!",
    "fleet.result.miss": "{player} missed.",
    "fleet.result.sunk": "{player} sank a ship!",
    "fleet.fire": "Fire at {cell}",
    "fleet.shuffle": "Shuffle my fleet",
    "fleet.ready": "I'm ready",
    "error.fleet.notPlacing": "Your fleet is already set.",
    "error.fleet.notFiring": "Firing has not started yet.",
    "error.fleet.outside": "That square is off the grid.",
    "error.fleet.already": "You already fired here.",
    "dots.box": "{player}'s box",
    "dots.edgeH": "Horizontal line, row {row}, column {col}",
    "dots.edgeV": "Vertical line, row {row}, column {col}",
    "dots.count.one": "{player}: {count} box",
    "dots.count.other": "{player}: {count} boxes",
    "dots.again": "{player} closed a box and plays again.",
    "dots.trace": "Draw a line",
    "error.dots.noEdge": "That line does not exist.",
    "error.dots.taken": "That line is already drawn.",
    "tilt.target": "Goal: {target}",
    "tilt.best": "Best tile: {best}",
    "error.tilt.blocked": "Nothing moves that way.",
    "gem.0": "diamond",
    "gem.1": "pearl",
    "gem.2": "triangle",
    "gem.3": "square",
    "gem.4": "star",
    "gem.5": "heart",
    "gem.6": "cross",
    "match.target": "Points: {points} / {target}",
    "match.points": "Points: {points}",
    "match.left.one": "{count} move left",
    "match.left.other": "{count} moves left",
    "match.combo": "Chain reaction ×{combo}!",
    "match.swap": "Swap {a} and {b}",
    "error.match.outside": "Those squares are off the board.",
    "error.match.noLine": "That swap does not line up three gems.",
    "blocks.filled": "filled",
    "blocks.shape.one": "Shape {n}: {count} square",
    "blocks.shape.other": "Shape {n}: {count} squares",
    "blocks.used": "Shape already placed",
    "blocks.lines.one": "{count} line cleared",
    "blocks.lines.other": "{count} lines cleared",
    "blocks.target": "Goal: {target}",
    "blocks.help": "Pick a shape, then the square for its top-left corner.",
    "blocks.place": "Place shape {n} at {cell}",
    "error.blocks.noShape": "That shape is already placed.",
    "error.blocks.noRoom": "The shape does not fit there.",
    "tiles.free": "{symbol}, free, stack of {height}",
    "tiles.blocked": "{symbol}, blocked, stack of {height}",
    "tiles.left.one": "{count} tile left",
    "tiles.left.other": "{count} tiles left",
    "tiles.shuffles.one": "{count} shuffle left",
    "tiles.shuffles.other": "{count} shuffles left",
    "tiles.shuffle": "Shuffle the remaining tiles",
    "tiles.pair": "Remove {a} and {b}",
    "error.tiles.notFree": "Both tiles must be free.",
    "error.tiles.different": "Those tiles do not match.",
    "error.tiles.noShuffle": "No shuffle available right now.",
    "lib.board": "Typed pieces and declarative moves: slide, jump, capture, push, promote, check.",
    "lib.flank": "Rule: flip the discs you trap.",
    "lib.surround": "Rule: surround and capture groups, territory count.",
    "lib.heaps": "Rule: take objects from a pile (Nim and variants).",
    "lib.sowing": "Rule: sow seeds pit to pit and harvest (mancala).",
    "lib.fleet": "Rule: hidden fleet and turn-based shots.",
    "lib.dots": "Rule: draw lines and close boxes.",
    "lib.tilt": "Rule: slide all tiles and merge equal ones.",
    "lib.match": "Rule: swap two gems to line up three, chain reactions.",
    "lib.blocks": "Rule: place shapes and clear full lines.",
    "lib.tile-pairs": "Rule: remove pairs of free tiles from stacks.",
    "feature.tile-pairs": "Pairs of free tiles"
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
    },
    "course-cometes": {
      "name": "Comet Race",
      "description": "Roll two dice and pick the one that moves your comet. Boost squares launch you forward, black holes pull you back. First to the finish or first to four stars wins!"
    },
    "moisson-etoiles": {
      "name": "Star Harvest",
      "description": "Travel around a twenty-square circuit to harvest stars while dodging the meteors that knock some away. Twelve stars, or the best total after ten rounds, wins."
    },
    "dames": {
      "name": "Draughts",
      "description": "Draughts on a 10×10 board: captures are compulsory, jumps chain together and crowned pieces fly along diagonals."
    },
    "echecs": {
      "name": "Chess",
      "description": "Full chess: castling, en passant, promotion, checkmate or stalemate."
    },
    "pousse-caisses": {
      "name": "Crate Pusher",
      "description": "Push every crate onto a target, never pulling one back. Every level is generated and always solvable."
    },
    "reversi": {
      "name": "Reversi",
      "description": "Trap your opponent's discs between yours to flip them. Most discs at the end wins."
    },
    "go": {
      "name": "Go",
      "description": "Place stones to surround territory and capture enemy groups on a 9 × 9 board."
    },
    "nim": {
      "name": "Nim",
      "description": "Take as many matches as you like from a single pile. Whoever takes the last one loses."
    },
    "awale": {
      "name": "Oware",
      "description": "Sow your seeds from pit to pit and harvest your opponent's when you make 2 or 3. Never starve them."
    },
    "bataille-navale": {
      "name": "Sea Battle",
      "description": "Your fleet is hidden, and so is your opponent's. Take turns firing and sink all their ships first."
    },
    "pipopipette": {
      "name": "Dots and Boxes",
      "description": "Draw a line between two dots. Close a box to claim it and play again. Most boxes wins."
    },
    "fusion-tuiles": {
      "name": "Tile Merge",
      "description": "Slide every tile at once: two equal tiles merge. Reach the target tile before you get stuck."
    },
    "gemmes": {
      "name": "Gem Lines",
      "description": "Swap two neighbouring gems to line up three or more. Chain reactions to reach the goal in few moves."
    },
    "blocs": {
      "name": "Block Puzzle",
      "description": "Place the offered shapes on the grid. A full row or column clears. Last as long as you can."
    },
    "mahjong-solitaire": {
      "name": "Tile Solitaire",
      "description": "Remove matching tiles two at a time, as long as both are free. Clear the whole board."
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
