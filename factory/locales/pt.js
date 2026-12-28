// Catalogue de traduction de la Game Factory : pt.
// Mêmes clés dans les cinq langues ; les paramètres {nom} sont remplacés à l'affichage.
export default {
  "language": "Português",
  "dir": "ltr",
  "strings": {
    "player.default": "Jogador {n}",
    "player.ai": "{player} (IA)",
    "team.A": "Equipe A",
    "team.B": "Equipe B",
    "status.turn": "Vez de {player}",
    "status.round": "Rodada {round}",
    "status.simultaneous": "Todos jogam ao mesmo tempo",
    "result.draw": "Empate!",
    "result.tie": "Empate entre {players}!",
    "result.win": "Vitória de {players}!",
    "cards.table": "Descarte: {card} · Monte: {count}",
    "cards.empty": "vazio",
    "cards.hand": "{player}: {cards}",
    "cards.handEmpty": "(vazia)",
    "cards.count.one": "{count} carta",
    "cards.count.many": "{count} cartas",
    "card.rank.A": "A",
    "card.rank.J": "J",
    "card.rank.Q": "Q",
    "card.rank.K": "K",
    "suit.S": "espadas",
    "suit.H": "copas",
    "suit.D": "ouros",
    "suit.C": "paus",
    "shedding.declared": "Naipe pedido: {suit}",
    "dice.values": "Dados: {values}",
    "dice.none": "ainda não lançados",
    "score.line": "Placar: {scores}",
    "score.entry": "{name} {points}",
    "timer.left": "Tempo: {seconds} s",
    "luck.total": "Total da rodada: {total}",
    "luck.bust": "Último 1: {player} perdeu tudo",
    "questions.header": "Pergunta {n}/{total}: {question}",
    "questions.answered": "Responderam: {players}",
    "questions.done": "Fim do quiz.",
    "questions.previous": "Resposta anterior: {answer}",
    "theme.sciences": "Ciências",
    "theme.maths": "Matemática",
    "theme.geography": "Geografia",
    "theme.history": "História",
    "theme.arts": "Artes",
    "theme.sport": "Esporte",
    "theme.nature": "Natureza",
    "theme.music": "Música",
    "theme.languages": "Idiomas",
    "theme.oceania": "Oceania",
    "theme.africa": "África",
    "theme.europe": "Europa",
    "theme.americas": "Américas",
    "theme.asia": "Ásia",
    "action.placeColumn": "Jogar na coluna {col}",
    "action.placeCell": "Jogar na linha {row}, coluna {col}",
    "action.play": "Jogar {card}",
    "action.playWild": "Jogar {card} e pedir {suit}",
    "action.draw": "Comprar",
    "action.pass": "Passar",
    "action.roll": "Lançar o dado",
    "action.hold": "Guardar",
    "action.flip": "Virar linha {row}, coluna {col}",
    "action.unknown": "Ação {type}",
    "error.NOT_YOUR_TURN": "Não é a sua vez.",
    "error.GAME_OVER": "A partida terminou.",
    "error.UNKNOWN_ACTION": "Ação desconhecida: {type}",
    "error.UNKNOWN_PLAYER": "Jogador desconhecido: {player}",
    "error.TICK_WITHOUT_TIME": "Uma atualização do tempo deve informar a hora.",
    "error.grid.noPlace": "Não é possível colocar peças neste tabuleiro.",
    "error.grid.colOut": "Coluna fora do tabuleiro.",
    "error.grid.rowOut": "Linha fora do tabuleiro.",
    "error.grid.colFull": "Esta coluna está cheia.",
    "error.grid.taken": "Esta casa já está ocupada.",
    "error.cards.noDraw": "Neste jogo não se compra.",
    "error.cards.alreadyDrew": "Você já comprou nesta rodada.",
    "error.cards.drawEmpty": "O monte está vazio.",
    "error.cards.noPlay": "Neste jogo não se jogam cartas.",
    "error.cards.notInHand": "Essa carta não está na sua mão.",
    "error.cards.cannotPlay": "Essa carta não pode ser jogada.",
    "error.dice.noRolls": "Não há mais lançamentos nesta rodada.",
    "error.dice.cannotKeep": "Você não pode guardar dados agora.",
    "error.questions.none": "Não há mais perguntas.",
    "error.questions.past": "Essa pergunta já passou.",
    "error.questions.answered": "Você já respondeu a esta pergunta.",
    "error.questions.badChoice": "Opção inválida.",
    "error.shedding.chooseSuit": "Escolha o naipe pedido.",
    "error.shedding.mustMatch": "Precisa ser do mesmo naipe ou do mesmo valor.",
    "error.shedding.drawFirst": "Compre uma carta primeiro.",
    "error.luck.rollFirst": "Lance pelo menos uma vez antes de guardar.",
    "error.pairs.noCard": "Não há carta aqui.",
    "error.pairs.faceUp": "Essa carta já está virada.",
    "difficulty.facile": "Fácil",
    "difficulty.normal": "Normal",
    "difficulty.difficile": "Difícil",
    "difficulty.expert": "Especialista",
    "difficulty.imbattable": "Imbatível",
    "ui.title": "Bancada de testes da Game Factory",
    "ui.note": "Página de testes para desenvolvedores, separada da interface do KZAVO. Todos os jogos são desenhados pelo mesmo renderizador genérico.",
    "ui.language": "Idioma",
    "ui.game": "Jogo",
    "ui.players": "Jogadores",
    "ui.difficulty": "Dificuldade",
    "ui.difficultyDefault": "Padrão",
    "ui.mode": "Modo",
    "ui.modeAi": "Contra a IA",
    "ui.modeLocal": "Todos humanos (mesmo aparelho)",
    "ui.newGame": "Nova partida",
    "ui.cell": "Linha {row}, coluna {col}",
    "ui.hiddenCard": "Carta oculta",
    "ui.emptyCell": "Casa vazia",
    "ui.gamesAvailable": "Jogos disponíveis:",
    "ui.playersRange": "De {min} a {max} jogadores",
    "ui.yourChoice": "Sua escolha: ",
    "ui.invalidChoice": "Opção inválida.",
    "ui.interrupted": "Partida interrompida.",
    "ui.aiMove": "→ {player}: {action}",
    "play.home": "KZAVO, início",
    "play.back": "Voltar ao catálogo",
    "play.settings": "Configurações da partida",
    "play.unknown": "Este jogo não existe ou não está mais disponível.",
    "play.loadError": "Não foi possível carregar o jogo. Verifique sua conexão e recarregue a página.",
    "play.handoff": "Passe o aparelho para {player}.",
    "play.handoffNote": "A mão fica escondida até a pessoa tocar no botão.",
    "play.ready": "Mostrar minha mão",
    "site.playable": "Já dá para jogar: contra o computador ou com amigos no mesmo aparelho."
  },
  "games": {
    "quiz-eclair": {
      "name": "Quiz relâmpago",
      "description": "Dez perguntas de conhecimentos gerais, quinze segundos cada uma. Responder rápido dá um bônus."
    },
    "alignement-4": {
      "name": "Quatro em linha",
      "description": "Solte suas fichas nas colunas e alinhe quatro antes do adversário."
    },
    "huit-americain": {
      "name": "Oito maluco",
      "description": "Jogue uma carta do mesmo naipe ou valor. O 8 muda o naipe. Esvazie sua mão primeiro."
    },
    "cochon": {
      "name": "Porquinho",
      "description": "Lance o dado e acumule pontos, mas um 1 faz perder tudo. Guarde na hora certa: vence quem chegar a 100."
    },
    "paires": {
      "name": "Pares",
      "description": "Vire duas cartas: se forem iguais, você fica com elas e joga de novo."
    },
    "morpion": {
      "name": "Jogo da velha",
      "description": "Alinhe três símbolos em uma grade de três por três."
    },
    "capitales-equipes": {
      "name": "Capitais em equipes",
      "description": "Duas equipes respondem em turnos sobre as capitais do mundo. Os pontos vão para a equipe."
    },
    "gomoku": {
      "name": "Cinco em linha",
      "description": "Em uma grade grande, alinhe cinco pedras antes do adversário."
    }
  },
  "questions": {
    "cg-01": {
      "q": "Qual planeta é o mais próximo do Sol?",
      "choices": [
        "Mercúrio",
        "Vênus",
        "Marte",
        "A Terra"
      ]
    },
    "cg-02": {
      "q": "Quantos lados tem um hexágono?",
      "choices": [
        "5",
        "6",
        "7",
        "8"
      ]
    },
    "cg-03": {
      "q": "Qual é o rio mais longo da França?",
      "choices": [
        "O Loire",
        "O Sena",
        "O Ródano",
        "O Garona"
      ]
    },
    "cg-04": {
      "q": "Qual gás as plantas absorvem na fotossíntese?",
      "choices": [
        "O dióxido de carbono",
        "O oxigênio",
        "O nitrogênio",
        "O hélio"
      ]
    },
    "cg-05": {
      "q": "Em que ano seres humanos andaram na Lua pela primeira vez?",
      "choices": [
        "1965",
        "1969",
        "1972",
        "1958"
      ]
    },
    "cg-06": {
      "q": "Qual é a capital do Canadá?",
      "choices": [
        "Toronto",
        "Montreal",
        "Ottawa",
        "Vancouver"
      ]
    },
    "cg-07": {
      "q": "Quantos minutos há em um dia?",
      "choices": [
        "1.440",
        "1.240",
        "3.600",
        "2.400"
      ]
    },
    "cg-08": {
      "q": "Qual é o maior oceano?",
      "choices": [
        "Pacífico",
        "Atlântico",
        "Índico",
        "Ártico"
      ]
    },
    "cg-09": {
      "q": "Qual é o símbolo químico do ouro?",
      "choices": [
        "Au",
        "Ag",
        "Or",
        "Go"
      ]
    },
    "cg-10": {
      "q": "Quem pintou a Mona Lisa?",
      "choices": [
        "Leonardo da Vinci",
        "Michelangelo",
        "Rafael",
        "Botticelli"
      ]
    },
    "cg-11": {
      "q": "Quantos jogadores um time de futebol coloca em campo?",
      "choices": [
        "9",
        "10",
        "11",
        "12"
      ]
    },
    "cg-12": {
      "q": "Qual é o maior mamífero vivo?",
      "choices": [
        "A baleia-azul",
        "O elefante-africano",
        "A girafa",
        "O cachalote"
      ]
    },
    "cg-13": {
      "q": "Em que país fica Machu Picchu?",
      "choices": [
        "Peru",
        "México",
        "Bolívia",
        "Chile"
      ]
    },
    "cg-14": {
      "q": "Qual é a raiz quadrada de 144?",
      "choices": [
        "12",
        "14",
        "11",
        "16"
      ]
    },
    "cg-15": {
      "q": "Qual instrumento costuma ter 88 teclas?",
      "choices": [
        "O piano",
        "O violão",
        "O violino",
        "A harpa"
      ]
    },
    "cg-16": {
      "q": "Qual é o idioma oficial do Brasil?",
      "choices": [
        "O português",
        "O espanhol",
        "O inglês",
        "O francês"
      ]
    },
    "cap-01": {
      "q": "Capital da Austrália?",
      "choices": [
        "Canberra",
        "Sydney",
        "Melbourne",
        "Perth"
      ]
    },
    "cap-02": {
      "q": "Capital do Marrocos?",
      "choices": [
        "Rabat",
        "Casablanca",
        "Marrakech",
        "Fez"
      ]
    },
    "cap-03": {
      "q": "Capital da Suíça?",
      "choices": [
        "Berna",
        "Zurique",
        "Genebra",
        "Basileia"
      ]
    },
    "cap-04": {
      "q": "Capital do Brasil?",
      "choices": [
        "Brasília",
        "Rio de Janeiro",
        "São Paulo",
        "Salvador"
      ]
    },
    "cap-05": {
      "q": "Capital da Turquia?",
      "choices": [
        "Ancara",
        "Istambul",
        "Esmirna",
        "Antália"
      ]
    },
    "cap-06": {
      "q": "Capital da Nigéria?",
      "choices": [
        "Abuja",
        "Lagos",
        "Kano",
        "Ibadan"
      ]
    },
    "cap-07": {
      "q": "Capital da Nova Zelândia?",
      "choices": [
        "Wellington",
        "Auckland",
        "Christchurch",
        "Queenstown"
      ]
    },
    "cap-08": {
      "q": "Capital do Japão?",
      "choices": [
        "Tóquio",
        "Osaka",
        "Quioto",
        "Nagoia"
      ]
    },
    "cap-09": {
      "q": "Capital do Egito?",
      "choices": [
        "Cairo",
        "Alexandria",
        "Luxor",
        "Assuã"
      ]
    },
    "cap-10": {
      "q": "Capital da Argentina?",
      "choices": [
        "Buenos Aires",
        "Córdoba",
        "Rosario",
        "Mendoza"
      ]
    }
  }
};
