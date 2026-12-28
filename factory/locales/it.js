// Catalogue de traduction de la Game Factory : it.
// Mêmes clés dans les cinq langues ; les paramètres {nom} sont remplacés à l'affichage.
export default {
  "language": "Italiano",
  "dir": "ltr",
  "strings": {
    "player.default": "Giocatore {n}",
    "player.ai": "{player} (IA)",
    "team.A": "Squadra A",
    "team.B": "Squadra B",
    "status.turn": "Tocca a {player}",
    "status.round": "Turno {round}",
    "status.simultaneous": "Tutti giocano contemporaneamente",
    "result.draw": "Pareggio!",
    "result.tie": "Pareggio tra {players}!",
    "result.win": "Vince {players}!",
    "cards.table": "Scarti: {card} · Mazzo: {count}",
    "cards.empty": "vuoto",
    "cards.hand": "{player}: {cards}",
    "cards.handEmpty": "(vuota)",
    "cards.count.one": "{count} carta",
    "cards.count.many": "{count} carte",
    "card.rank.A": "A",
    "card.rank.J": "J",
    "card.rank.Q": "Q",
    "card.rank.K": "K",
    "suit.S": "picche",
    "suit.H": "cuori",
    "suit.D": "quadri",
    "suit.C": "fiori",
    "shedding.declared": "Seme richiesto: {suit}",
    "dice.values": "Dadi: {values}",
    "dice.none": "non ancora lanciati",
    "score.line": "Punteggio: {scores}",
    "score.entry": "{name} {points}",
    "timer.left": "Tempo: {seconds} s",
    "luck.total": "Totale del turno: {total}",
    "luck.bust": "Ultimo 1: {player} ha perso tutto",
    "questions.header": "Domanda {n}/{total}: {question}",
    "questions.answered": "Hanno risposto: {players}",
    "questions.done": "Quiz finito.",
    "questions.previous": "Risposta precedente: {answer}",
    "theme.sciences": "Scienze",
    "theme.maths": "Matematica",
    "theme.geography": "Geografia",
    "theme.history": "Storia",
    "theme.arts": "Arte",
    "theme.sport": "Sport",
    "theme.nature": "Natura",
    "theme.music": "Musica",
    "theme.languages": "Lingue",
    "theme.oceania": "Oceania",
    "theme.africa": "Africa",
    "theme.europe": "Europa",
    "theme.americas": "Americhe",
    "theme.asia": "Asia",
    "action.placeColumn": "Gioca nella colonna {col}",
    "action.placeCell": "Gioca in riga {row}, colonna {col}",
    "action.play": "Gioca {card}",
    "action.playWild": "Gioca {card} e chiedi {suit}",
    "action.draw": "Pesca",
    "action.pass": "Passa",
    "action.roll": "Lancia il dado",
    "action.hold": "Incassa",
    "action.flip": "Gira riga {row}, colonna {col}",
    "action.unknown": "Azione {type}",
    "error.NOT_YOUR_TURN": "Non è il tuo turno.",
    "error.GAME_OVER": "La partita è finita.",
    "error.UNKNOWN_ACTION": "Azione sconosciuta: {type}",
    "error.UNKNOWN_PLAYER": "Giocatore sconosciuto: {player}",
    "error.TICK_WITHOUT_TIME": "Un aggiornamento del tempo deve indicare l'ora.",
    "error.grid.noPlace": "Non si possono posare pezzi su questo tabellone.",
    "error.grid.colOut": "Colonna fuori dal tabellone.",
    "error.grid.rowOut": "Riga fuori dal tabellone.",
    "error.grid.colFull": "Questa colonna è piena.",
    "error.grid.taken": "Questa casella è già occupata.",
    "error.cards.noDraw": "In questo gioco non si pesca.",
    "error.cards.alreadyDrew": "Hai già pescato in questo turno.",
    "error.cards.drawEmpty": "Il mazzo è vuoto.",
    "error.cards.noPlay": "In questo gioco non si giocano carte.",
    "error.cards.notInHand": "Questa carta non è nella tua mano.",
    "error.cards.cannotPlay": "Questa carta non si può giocare.",
    "error.dice.noRolls": "Non ci sono più lanci in questo turno.",
    "error.dice.cannotKeep": "Non puoi tenere dadi adesso.",
    "error.questions.none": "Non ci sono più domande.",
    "error.questions.past": "Questa domanda è già passata.",
    "error.questions.answered": "Hai già risposto a questa domanda.",
    "error.questions.badChoice": "Scelta non valida.",
    "error.shedding.chooseSuit": "Scegli il seme richiesto.",
    "error.shedding.mustMatch": "Serve lo stesso seme o lo stesso valore.",
    "error.shedding.drawFirst": "Pesca prima una carta.",
    "error.luck.rollFirst": "Lancia almeno una volta prima di incassare.",
    "error.pairs.noCard": "Qui non c'è nessuna carta.",
    "error.pairs.faceUp": "Questa carta è già scoperta.",
    "difficulty.facile": "Facile",
    "difficulty.normal": "Normale",
    "difficulty.difficile": "Difficile",
    "difficulty.expert": "Esperto",
    "difficulty.imbattable": "Imbattibile",
    "ui.title": "Banco di prova della Game Factory",
    "ui.note": "Pagina di prova per sviluppatori, separata dall'interfaccia di KZAVO. Tutti i giochi sono disegnati dallo stesso renderer generico.",
    "ui.language": "Lingua",
    "ui.game": "Gioco",
    "ui.players": "Giocatori",
    "ui.difficulty": "Difficoltà",
    "ui.difficultyDefault": "Predefinita",
    "ui.mode": "Modalità",
    "ui.modeAi": "Contro l'IA",
    "ui.modeLocal": "Tutti umani (stesso dispositivo)",
    "ui.newGame": "Nuova partita",
    "ui.cell": "Riga {row}, colonna {col}",
    "ui.hiddenCard": "Carta coperta",
    "ui.emptyCell": "Casella vuota",
    "ui.gamesAvailable": "Giochi disponibili:",
    "ui.playersRange": "Da {min} a {max} giocatori",
    "ui.yourChoice": "La tua scelta: ",
    "ui.invalidChoice": "Scelta non valida.",
    "ui.interrupted": "Partita interrotta.",
    "ui.aiMove": "→ {player}: {action}",
    "play.home": "KZAVO, home",
    "play.back": "Torna al catalogo",
    "play.settings": "Impostazioni della partita",
    "play.unknown": "Questo gioco non esiste o non è più disponibile.",
    "play.loadError": "Impossibile caricare il gioco. Controlla la connessione e ricarica la pagina.",
    "play.handoff": "Passa il dispositivo a {player}.",
    "play.handoffNote": "La sua mano resta nascosta finché non tocca il pulsante.",
    "play.ready": "Mostra la mia mano",
    "site.playable": "Si può giocare subito: contro il computer o con gli amici sullo stesso dispositivo."
  },
  "games": {
    "quiz-eclair": {
      "name": "Quiz lampo",
      "description": "Dieci domande di cultura generale, quindici secondi ciascuna. Rispondere in fretta dà un bonus."
    },
    "alignement-4": {
      "name": "Quattro in fila",
      "description": "Fai cadere le pedine nelle colonne e allineane quattro prima dell'avversario."
    },
    "huit-americain": {
      "name": "Otto americano",
      "description": "Gioca una carta dello stesso seme o valore. L'8 cambia il seme. Svuota la mano per primo."
    },
    "cochon": {
      "name": "Maialino",
      "description": "Lancia il dado e accumula punti, ma un 1 ti fa perdere tutto. Incassa al momento giusto: vince chi arriva a 100."
    },
    "paires": {
      "name": "Coppie",
      "description": "Gira due carte: se sono uguali, le tieni e giochi ancora."
    },
    "morpion": {
      "name": "Tris",
      "description": "Allinea tre simboli su una griglia tre per tre."
    },
    "capitales-equipes": {
      "name": "Capitali a squadre",
      "description": "Due squadre rispondono a turno sulle capitali del mondo. I punti vanno alla squadra."
    },
    "gomoku": {
      "name": "Cinque in fila",
      "description": "Su una griglia grande, allinea cinque pietre prima dell'avversario."
    }
  },
  "questions": {
    "cg-01": {
      "q": "Quale pianeta è il più vicino al Sole?",
      "choices": [
        "Mercurio",
        "Venere",
        "Marte",
        "La Terra"
      ]
    },
    "cg-02": {
      "q": "Quanti lati ha un esagono?",
      "choices": [
        "5",
        "6",
        "7",
        "8"
      ]
    },
    "cg-03": {
      "q": "Qual è il fiume più lungo della Francia?",
      "choices": [
        "La Loira",
        "La Senna",
        "Il Rodano",
        "La Garonna"
      ]
    },
    "cg-04": {
      "q": "Quale gas assorbono le piante per la fotosintesi?",
      "choices": [
        "L'anidride carbonica",
        "L'ossigeno",
        "L'azoto",
        "L'elio"
      ]
    },
    "cg-05": {
      "q": "In che anno degli esseri umani hanno camminato sulla Luna per la prima volta?",
      "choices": [
        "1965",
        "1969",
        "1972",
        "1958"
      ]
    },
    "cg-06": {
      "q": "Qual è la capitale del Canada?",
      "choices": [
        "Toronto",
        "Montréal",
        "Ottawa",
        "Vancouver"
      ]
    },
    "cg-07": {
      "q": "Quanti minuti ci sono in un giorno?",
      "choices": [
        "1440",
        "1240",
        "3600",
        "2400"
      ]
    },
    "cg-08": {
      "q": "Qual è l'oceano più grande?",
      "choices": [
        "Pacifico",
        "Atlantico",
        "Indiano",
        "Artico"
      ]
    },
    "cg-09": {
      "q": "Qual è il simbolo chimico dell'oro?",
      "choices": [
        "Au",
        "Ag",
        "Or",
        "Go"
      ]
    },
    "cg-10": {
      "q": "Chi ha dipinto la Gioconda?",
      "choices": [
        "Leonardo da Vinci",
        "Michelangelo",
        "Raffaello",
        "Botticelli"
      ]
    },
    "cg-11": {
      "q": "Quanti giocatori schiera in campo una squadra di calcio?",
      "choices": [
        "9",
        "10",
        "11",
        "12"
      ]
    },
    "cg-12": {
      "q": "Qual è il mammifero vivente più grande?",
      "choices": [
        "La balenottera azzurra",
        "L'elefante africano",
        "La giraffa",
        "Il capodoglio"
      ]
    },
    "cg-13": {
      "q": "In quale paese si trova Machu Picchu?",
      "choices": [
        "Perù",
        "Messico",
        "Bolivia",
        "Cile"
      ]
    },
    "cg-14": {
      "q": "Qual è la radice quadrata di 144?",
      "choices": [
        "12",
        "14",
        "11",
        "16"
      ]
    },
    "cg-15": {
      "q": "Quale strumento ha di solito 88 tasti?",
      "choices": [
        "Il pianoforte",
        "La chitarra",
        "Il violino",
        "L'arpa"
      ]
    },
    "cg-16": {
      "q": "Qual è la lingua ufficiale del Brasile?",
      "choices": [
        "Il portoghese",
        "Lo spagnolo",
        "L'inglese",
        "Il francese"
      ]
    },
    "cap-01": {
      "q": "Capitale dell'Australia?",
      "choices": [
        "Canberra",
        "Sydney",
        "Melbourne",
        "Perth"
      ]
    },
    "cap-02": {
      "q": "Capitale del Marocco?",
      "choices": [
        "Rabat",
        "Casablanca",
        "Marrakech",
        "Fès"
      ]
    },
    "cap-03": {
      "q": "Capitale della Svizzera?",
      "choices": [
        "Berna",
        "Zurigo",
        "Ginevra",
        "Basilea"
      ]
    },
    "cap-04": {
      "q": "Capitale del Brasile?",
      "choices": [
        "Brasilia",
        "Rio de Janeiro",
        "San Paolo",
        "Salvador"
      ]
    },
    "cap-05": {
      "q": "Capitale della Turchia?",
      "choices": [
        "Ankara",
        "Istanbul",
        "Smirne",
        "Adalia"
      ]
    },
    "cap-06": {
      "q": "Capitale della Nigeria?",
      "choices": [
        "Abuja",
        "Lagos",
        "Kano",
        "Ibadan"
      ]
    },
    "cap-07": {
      "q": "Capitale della Nuova Zelanda?",
      "choices": [
        "Wellington",
        "Auckland",
        "Christchurch",
        "Queenstown"
      ]
    },
    "cap-08": {
      "q": "Capitale del Giappone?",
      "choices": [
        "Tokyo",
        "Osaka",
        "Kyoto",
        "Nagoya"
      ]
    },
    "cap-09": {
      "q": "Capitale dell'Egitto?",
      "choices": [
        "Il Cairo",
        "Alessandria",
        "Luxor",
        "Assuan"
      ]
    },
    "cap-10": {
      "q": "Capitale dell'Argentina?",
      "choices": [
        "Buenos Aires",
        "Córdoba",
        "Rosario",
        "Mendoza"
      ]
    }
  }
};
