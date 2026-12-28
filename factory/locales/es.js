// Catalogue de traduction de la Game Factory : es.
// Mêmes clés dans les cinq langues ; les paramètres {nom} sont remplacés à l'affichage.
export default {
  "language": "Español",
  "dir": "ltr",
  "strings": {
    "player.default": "Jugador {n}",
    "player.ai": "{player} (IA)",
    "team.A": "Equipo A",
    "team.B": "Equipo B",
    "status.turn": "Turno de {player}",
    "status.round": "Ronda {round}",
    "status.simultaneous": "Todos juegan a la vez",
    "result.draw": "¡Empate!",
    "result.tie": "¡Empate entre {players}!",
    "result.win": "¡Gana {players}!",
    "cards.table": "Descarte: {card} · Mazo: {count}",
    "cards.empty": "vacío",
    "cards.hand": "{player}: {cards}",
    "cards.handEmpty": "(vacía)",
    "cards.count.one": "{count} carta",
    "cards.count.many": "{count} cartas",
    "card.rank.A": "A",
    "card.rank.J": "J",
    "card.rank.Q": "Q",
    "card.rank.K": "K",
    "suit.S": "picas",
    "suit.H": "corazones",
    "suit.D": "diamantes",
    "suit.C": "tréboles",
    "shedding.declared": "Palo pedido: {suit}",
    "dice.values": "Dados: {values}",
    "dice.none": "aún sin lanzar",
    "score.line": "Puntuación: {scores}",
    "score.entry": "{name} {points}",
    "timer.left": "Tiempo: {seconds} s",
    "luck.total": "Total del turno: {total}",
    "luck.bust": "Último 1: {player} lo perdió todo",
    "questions.header": "Pregunta {n}/{total}: {question}",
    "questions.answered": "Han respondido: {players}",
    "questions.done": "Fin del quiz.",
    "questions.previous": "Respuesta anterior: {answer}",
    "theme.sciences": "Ciencias",
    "theme.maths": "Matemáticas",
    "theme.geography": "Geografía",
    "theme.history": "Historia",
    "theme.arts": "Arte",
    "theme.sport": "Deporte",
    "theme.nature": "Naturaleza",
    "theme.music": "Música",
    "theme.languages": "Idiomas",
    "theme.oceania": "Oceanía",
    "theme.africa": "África",
    "theme.europe": "Europa",
    "theme.americas": "Américas",
    "theme.asia": "Asia",
    "action.placeColumn": "Jugar en la columna {col}",
    "action.placeCell": "Jugar en fila {row}, columna {col}",
    "action.play": "Jugar {card}",
    "action.playWild": "Jugar {card} y pedir {suit}",
    "action.draw": "Robar",
    "action.pass": "Pasar",
    "action.roll": "Lanzar el dado",
    "action.hold": "Plantarse",
    "action.flip": "Voltear fila {row}, columna {col}",
    "action.unknown": "Acción {type}",
    "error.NOT_YOUR_TURN": "No es tu turno.",
    "error.GAME_OVER": "La partida ha terminado.",
    "error.UNKNOWN_ACTION": "Acción desconocida: {type}",
    "error.UNKNOWN_PLAYER": "Jugador desconocido: {player}",
    "error.TICK_WITHOUT_TIME": "Una actualización del tiempo debe indicar la hora.",
    "error.grid.noPlace": "No se pueden colocar fichas en este tablero.",
    "error.grid.colOut": "Columna fuera del tablero.",
    "error.grid.rowOut": "Fila fuera del tablero.",
    "error.grid.colFull": "Esta columna está llena.",
    "error.grid.taken": "Esta casilla ya está ocupada.",
    "error.cards.noDraw": "En este juego no se roba.",
    "error.cards.alreadyDrew": "Ya robaste en este turno.",
    "error.cards.drawEmpty": "El mazo está vacío.",
    "error.cards.noPlay": "En este juego no se juegan cartas.",
    "error.cards.notInHand": "Esa carta no está en tu mano.",
    "error.cards.cannotPlay": "Esa carta no se puede jugar.",
    "error.dice.noRolls": "No quedan tiradas en este turno.",
    "error.dice.cannotKeep": "No puedes guardar dados ahora.",
    "error.questions.none": "No quedan preguntas.",
    "error.questions.past": "Esa pregunta ya pasó.",
    "error.questions.answered": "Ya respondiste esta pregunta.",
    "error.questions.badChoice": "Opción no válida.",
    "error.shedding.chooseSuit": "Elige el palo que pides.",
    "error.shedding.mustMatch": "Debe coincidir el palo o el valor.",
    "error.shedding.drawFirst": "Roba una carta primero.",
    "error.luck.rollFirst": "Lanza al menos una vez antes de plantarte.",
    "error.pairs.noCard": "Aquí no hay carta.",
    "error.pairs.faceUp": "Esa carta ya está boca arriba.",
    "difficulty.facile": "Fácil",
    "difficulty.normal": "Normal",
    "difficulty.difficile": "Difícil",
    "difficulty.expert": "Experto",
    "difficulty.imbattable": "Imbatible",
    "ui.title": "Banco de pruebas de la Game Factory",
    "ui.note": "Página de pruebas para desarrolladores, distinta de la interfaz de KZAVO. Todos los juegos se dibujan con el mismo renderizador genérico.",
    "ui.language": "Idioma",
    "ui.game": "Juego",
    "ui.players": "Jugadores",
    "ui.difficulty": "Dificultad",
    "ui.difficultyDefault": "Por defecto",
    "ui.mode": "Modo",
    "ui.modeAi": "Contra la IA",
    "ui.modeLocal": "Todos humanos (mismo dispositivo)",
    "ui.newGame": "Nueva partida",
    "ui.cell": "Fila {row}, columna {col}",
    "ui.hiddenCard": "Carta oculta",
    "ui.emptyCell": "Casilla vacía",
    "ui.gamesAvailable": "Juegos disponibles:",
    "ui.playersRange": "De {min} a {max} jugadores",
    "ui.yourChoice": "Tu elección: ",
    "ui.invalidChoice": "Opción no válida.",
    "ui.interrupted": "Partida interrumpida.",
    "ui.aiMove": "→ {player}: {action}",
    "play.home": "KZAVO, inicio",
    "play.back": "Volver al catálogo",
    "play.settings": "Ajustes de la partida",
    "play.unknown": "Este juego no existe o ya no está disponible.",
    "play.loadError": "No se pudo cargar el juego. Revisa tu conexión y recarga la página.",
    "play.handoff": "Pasa el dispositivo a {player}.",
    "play.handoffNote": "Su mano queda oculta hasta que pulse el botón.",
    "play.ready": "Mostrar mi mano",
    "site.playable": "Ya se puede jugar: contra el ordenador o con amigos en el mismo dispositivo."
  },
  "games": {
    "quiz-eclair": {
      "name": "Quiz relámpago",
      "description": "Diez preguntas de cultura general, quince segundos cada una. Responder rápido da un bonus."
    },
    "alignement-4": {
      "name": "Cuatro en línea",
      "description": "Deja caer tus fichas en las columnas y alinea cuatro antes que tu rival."
    },
    "huit-americain": {
      "name": "Ocho loco",
      "description": "Juega una carta del mismo palo o valor. El 8 cambia el palo. Vacía tu mano primero."
    },
    "cochon": {
      "name": "Cerdito",
      "description": "Lanza el dado y suma puntos, pero un 1 te hace perderlo todo. Plántate a tiempo: gana quien llegue a 100."
    },
    "paires": {
      "name": "Parejas",
      "description": "Voltea dos cartas: si son iguales, te las quedas y vuelves a jugar."
    },
    "morpion": {
      "name": "Tres en raya",
      "description": "Alinea tres símbolos en una cuadrícula de tres por tres."
    },
    "capitales-equipes": {
      "name": "Capitales por equipos",
      "description": "Dos equipos responden por turnos sobre las capitales del mundo. Los puntos son para el equipo."
    },
    "gomoku": {
      "name": "Cinco en línea",
      "description": "En una cuadrícula grande, alinea cinco piedras antes que tu rival."
    }
  },
  "questions": {
    "cg-01": {
      "q": "¿Qué planeta está más cerca del Sol?",
      "choices": [
        "Mercurio",
        "Venus",
        "Marte",
        "La Tierra"
      ]
    },
    "cg-02": {
      "q": "¿Cuántos lados tiene un hexágono?",
      "choices": [
        "5",
        "6",
        "7",
        "8"
      ]
    },
    "cg-03": {
      "q": "¿Cuál es el río más largo de Francia?",
      "choices": [
        "El Loira",
        "El Sena",
        "El Ródano",
        "El Garona"
      ]
    },
    "cg-04": {
      "q": "¿Qué gas absorben las plantas para la fotosíntesis?",
      "choices": [
        "El dióxido de carbono",
        "El oxígeno",
        "El nitrógeno",
        "El helio"
      ]
    },
    "cg-05": {
      "q": "¿En qué año caminaron por primera vez seres humanos sobre la Luna?",
      "choices": [
        "1965",
        "1969",
        "1972",
        "1958"
      ]
    },
    "cg-06": {
      "q": "¿Cuál es la capital de Canadá?",
      "choices": [
        "Toronto",
        "Montreal",
        "Ottawa",
        "Vancouver"
      ]
    },
    "cg-07": {
      "q": "¿Cuántos minutos tiene un día?",
      "choices": [
        "1440",
        "1240",
        "3600",
        "2400"
      ]
    },
    "cg-08": {
      "q": "¿Cuál es el océano más grande?",
      "choices": [
        "Pacífico",
        "Atlántico",
        "Índico",
        "Ártico"
      ]
    },
    "cg-09": {
      "q": "¿Cuál es el símbolo químico del oro?",
      "choices": [
        "Au",
        "Ag",
        "Or",
        "Go"
      ]
    },
    "cg-10": {
      "q": "¿Quién pintó la Mona Lisa?",
      "choices": [
        "Leonardo da Vinci",
        "Miguel Ángel",
        "Rafael",
        "Botticelli"
      ]
    },
    "cg-11": {
      "q": "¿Cuántos jugadores alinea en el campo un equipo de fútbol?",
      "choices": [
        "9",
        "10",
        "11",
        "12"
      ]
    },
    "cg-12": {
      "q": "¿Cuál es el mamífero vivo más grande?",
      "choices": [
        "La ballena azul",
        "El elefante africano",
        "La jirafa",
        "El cachalote"
      ]
    },
    "cg-13": {
      "q": "¿En qué país se encuentra Machu Picchu?",
      "choices": [
        "Perú",
        "México",
        "Bolivia",
        "Chile"
      ]
    },
    "cg-14": {
      "q": "¿Cuál es la raíz cuadrada de 144?",
      "choices": [
        "12",
        "14",
        "11",
        "16"
      ]
    },
    "cg-15": {
      "q": "¿Qué instrumento tiene normalmente 88 teclas?",
      "choices": [
        "El piano",
        "La guitarra",
        "El violín",
        "El arpa"
      ]
    },
    "cg-16": {
      "q": "¿Cuál es el idioma oficial de Brasil?",
      "choices": [
        "El portugués",
        "El español",
        "El inglés",
        "El francés"
      ]
    },
    "cap-01": {
      "q": "¿Capital de Australia?",
      "choices": [
        "Canberra",
        "Sydney",
        "Melbourne",
        "Perth"
      ]
    },
    "cap-02": {
      "q": "¿Capital de Marruecos?",
      "choices": [
        "Rabat",
        "Casablanca",
        "Marrakech",
        "Fez"
      ]
    },
    "cap-03": {
      "q": "¿Capital de Suiza?",
      "choices": [
        "Berna",
        "Zúrich",
        "Ginebra",
        "Basilea"
      ]
    },
    "cap-04": {
      "q": "¿Capital de Brasil?",
      "choices": [
        "Brasilia",
        "Río de Janeiro",
        "São Paulo",
        "Salvador"
      ]
    },
    "cap-05": {
      "q": "¿Capital de Turquía?",
      "choices": [
        "Ankara",
        "Estambul",
        "Esmirna",
        "Antalya"
      ]
    },
    "cap-06": {
      "q": "¿Capital de Nigeria?",
      "choices": [
        "Abuja",
        "Lagos",
        "Kano",
        "Ibadan"
      ]
    },
    "cap-07": {
      "q": "¿Capital de Nueva Zelanda?",
      "choices": [
        "Wellington",
        "Auckland",
        "Christchurch",
        "Queenstown"
      ]
    },
    "cap-08": {
      "q": "¿Capital de Japón?",
      "choices": [
        "Tokio",
        "Osaka",
        "Kioto",
        "Nagoya"
      ]
    },
    "cap-09": {
      "q": "¿Capital de Egipto?",
      "choices": [
        "El Cairo",
        "Alejandría",
        "Luxor",
        "Asuán"
      ]
    },
    "cap-10": {
      "q": "¿Capital de Argentina?",
      "choices": [
        "Buenos Aires",
        "Córdoba",
        "Rosario",
        "Mendoza"
      ]
    }
  }
};
