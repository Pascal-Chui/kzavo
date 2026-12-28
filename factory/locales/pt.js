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
    "cards.count.other": "{count} cartas",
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
    "play.handoffNote": "Nada secreto aparece até alguém tocar no botão.",
    "play.ready": "Sou eu, mostrar",
    "site.playable": "Já dá para jogar: contra o computador ou com amigos no mesmo aparelho.",
    "result.lost": "Você perdeu!",
    "theme.animals": "Animais",
    "theme.food": "Comida",
    "theme.home": "Casa",
    "theme.jobs": "Profissões",
    "theme.transport": "Transportes",
    "theme.characters": "Personagens",
    "theme.custom": "Suas palavras",
    "entry.draft": "Sua resposta: {value}",
    "entry.key": "{key}",
    "entry.keyState": "{key}, {state}",
    "entry.erase": "Apagar",
    "entry.submit": "Confirmar",
    "mark.correct": "no lugar certo",
    "mark.present": "no lugar errado",
    "mark.absent": "não está",
    "color.red": "Vermelho",
    "color.blue": "Azul",
    "color.green": "Verde",
    "color.yellow": "Amarelo",
    "color.purple": "Roxo",
    "color.orange": "Laranja",
    "color.pink": "Rosa",
    "color.cyan": "Turquesa",
    "error.entry.badKey": "Essa tecla não existe.",
    "error.entry.disabled": "Essa tecla não está mais disponível.",
    "error.entry.full": "Sua resposta já está completa.",
    "error.entry.empty": "Sua resposta está vazia.",
    "error.entry.length": "Sua resposta deve ter {n} elementos.",
    "error.anagram.none": "Não há nenhuma palavra em jogo.",
    "error.clues.started": "A rodada já começou.",
    "error.clues.notStarted": "Toque primeiro em “Valendo!”.",
    "error.role.phase": "Não é o momento.",
    "error.role.self": "Você não pode votar em si mesmo.",
    "error.number.range": "Escolha um número entre {min} e {max}.",
    "error.mines.flagged": "Tire a bandeira primeiro.",
    "error.mines.open": "Essa casa já está aberta.",
    "error.sliding.notNext": "Só uma peça ao lado da casa vazia pode deslizar.",
    "hangman.word": "Palavra {round}/{rounds} · tema: {theme}",
    "hangman.errors": "Erros: {errors}/{max}",
    "hangman.missed": "Letras que não estão: {letters}",
    "hangman.solved": "Era “{word}”: {player} acertou!",
    "hangman.failed": "Era “{word}”.",
    "mystery.tries": "Tentativa {n}/{max}",
    "mystery.solution": "A palavra era “{word}”.",
    "anagram.word": "Coloque as letras em ordem · tema: {theme}",
    "anagram.solved": "{player} achou “{word}”!",
    "anagram.failed": "Era “{word}”.",
    "search.help": "Toque na primeira letra de uma palavra e depois na última.",
    "search.anchor": "Agora toque na última letra da palavra.",
    "search.words": "Palavras encontradas: {found}/{total}",
    "clues.readyGiver": "{player} pega o aparelho e faz sua equipe adivinhar o máximo de palavras, sem dizê-las.",
    "clues.readyGuesser": "{player} toca em “Valendo!” e depois coloca o aparelho na testa, com a tela virada para os outros.",
    "clues.start": "Valendo!",
    "clues.found": "Acertou",
    "clues.skip": "Pular",
    "clues.count": "Acertos: {found} · pulos: {skipped}",
    "clues.last": "Vez de {player}: {found} acertos.",
    "clues.remaining": "Cartas restantes: {count}",
    "clues.theme": "Tema: {theme}",
    "role.caught": "{player} era o intruso e foi descoberto!",
    "role.escaped": "{player} era o intruso e escapou!",
    "role.wordWas": "A palavra secreta era “{word}”.",
    "role.intruderWas": "O intruso: {player}",
    "role.voteLine": "{player}: {count}",
    "role.intruder": "Você é o intruso! Tema: {theme}. Finja que conhece a palavra.",
    "role.word": "A palavra secreta: {word}",
    "role.seen": "Já vi, esconder a tela",
    "role.talk": "Cada um, na sua vez, diz uma única palavra ligada à palavra secreta. Depois, votem.",
    "role.startVote": "Ir para a votação",
    "role.vote": "{player}, quem é o intruso?",
    "number.range": "Número secreto entre {min} e {max}",
    "number.tries": "Tentativas: {n}/{max}",
    "number.higher": "{player}: {value}, é maior.",
    "number.lower": "{player}: {value}, é menor.",
    "number.found": "{player}: {value}, acertou!",
    "number.secret": "O número secreto era {value}.",
    "code.tries": "Tentativas: {n}/{max} · código de {length} cores",
    "code.result": "{exact} no lugar certo · {near} no lugar errado",
    "code.secret": "O código era:",
    "mines.count.one": "{count} mina em volta",
    "mines.count.other": "{count} minas em volta",
    "mines.mine": "Mina",
    "mines.flag": "Bandeira",
    "mines.hidden": "Casa escondida",
    "mines.left": "Minas: {mines} · bandeiras: {flags}",
    "mines.modeFlag": "Modo: bandeira",
    "mines.modeReveal": "Modo: abrir",
    "mines.switch": "Mudar de modo",
    "sliding.tile": "Peça {n}",
    "sliding.blank": "Casa vazia",
    "sliding.moves": "Jogadas: {moves}",
    "gen.arith": "{a} {op} {b} = ?",
    "gen.sequence": "Qual número vem depois? {terms}, …",
    "questions.clue": "Pista {n}: {clue}",
    "action.key": "Tecla {key}",
    "action.reveal": "Abrir linha {row}, coluna {col}",
    "action.flag": "Bandeira na linha {row}, coluna {col}",
    "action.vote": "Votar em {player}",
    "play.theme": "Tema",
    "play.themeAll": "Todos os temas",
    "play.customWords": "Suas próprias palavras",
    "play.customHint": "Pelo menos 3 palavras, separadas por vírgulas. Elas substituem os temas.",
    "status.solo": "Sua vez",
    "track.position": "{player}: casa {cell} de {total}",
    "track.laps": "{player}: {laps} volta(s)",
    "track.last": "{player} avança {steps}: casa {to}",
    "track.effect.boost": "Impulso!",
    "track.effect.back": "Buraco negro: recuas.",
    "track.effect.gain": "Bónus recolhido!",
    "track.effect.lose": "Meteoro: objetos perdidos.",
    "track.cell": "Casa {n}",
    "track.cell.boost": "impulso",
    "track.cell.back": "buraco negro",
    "track.cell.gain": "bónus",
    "track.cell.lose": "meteoro",
    "track.cell.start": "partida",
    "track.cell.finish": "chegada",
    "track.pawns": "peões: {players}",
    "track.choose": "Escolhe o dado que faz avançar o teu peão.",
    "track.legend": "» impulso · « buraco negro · ★ bónus · ☄ meteoro",
    "action.move": "Avançar {steps}",
    "error.track.rollFirst": "Lança primeiro os dados.",
    "error.track.badDie": "Esse dado não existe.",
    "inventory.line": "Reservas: {entries}",
    "inventory.entry": "{player} {count} {item}",
    "inventory.hidden.one": "{player} {count} objeto",
    "inventory.hidden.other": "{player} {count} objetos",
    "item.star": "★",
    "item.gem": "◆",
    "item.treasure": "⚱",
    "item.coin": "●",
    "item.name.star": "estrelas",
    "item.name.gem": "gemas",
    "item.name.treasure": "tesouros",
    "item.name.coin": "moedas",
    "decision.track": "Percurso de {length} casas (circuito: {loop}).",
    "decision.diceChoose.one": "{count} dado: o jogador avança com ele.",
    "decision.diceChoose.other": "{count} dados: o jogador escolhe com qual avançar.",
    "decision.grid": "Grelha de {rows} × {cols}, {line} em linha.",
    "decision.ai": "Adversário computador: estratégia {strategy}.",
    "decision.quiz.one": "{count} pergunta, {seconds} s.",
    "decision.quiz.other": "{count} perguntas, {seconds} s cada.",
    "decision.template": "Regra reutilizada do jogo validado «{game}».",
    "decision.turnTimer": "Cronómetro de {seconds} s por turno.",
    "decision.noFamily": "Nenhuma família de jogo reconhecida: indica o tabuleiro, os dados, as perguntas ou a regra.",
    "decision.value.loop.0": "não",
    "decision.value.loop.1": "sim",
    "decision.value.strategy.random": "ao acaso",
    "decision.value.strategy.greedy": "gulosa",
    "decision.value.strategy.minimax": "minimax alfa-beta",
    "decision.value.strategy.mcts": "Monte Carlo",
    "decision.value.strategy.skill": "taxa de acerto",
    "decision.value.strategy.rule": "própria da regra",
    "check.unknownType": "Componente desconhecido: {type}.",
    "check.deprecated": "Componente obsoleto: {type}.",
    "check.missingLink": "É preciso indicar um módulo {type}.",
    "check.badLink": "«{id}» não é um módulo {type}.",
    "check.missingDependency": "Dependência em falta: {type}.",
    "check.players": "Este componente aceita de {min} a {max} jogadores.",
    "check.factory": "Configuração recusada: {message}",
    "check.resolve": "Ajuste impossível: {message}",
    "check.noActions": "Ninguém pode jogar no início ({players} jogadores).",
    "check.neverEnds": "Jogo simulado por terminar após {steps} jogadas ({players} jogadores).",
    "check.crash": "Erro durante um jogo simulado: {message}",
    "schema.type": "Tipo esperado: {expected}.",
    "schema.const": "Valor obrigatório não respeitado.",
    "schema.enum": "Valor não permitido.",
    "schema.minLength": "Demasiado curto (mínimo {limit}).",
    "schema.maxLength": "Demasiado longo (máximo {limit}).",
    "schema.pattern": "Formato inválido.",
    "schema.minimum": "Demasiado pequeno (mínimo {limit}).",
    "schema.maximum": "Demasiado grande (máximo {limit}).",
    "schema.exclusiveMinimum": "Deve exceder {limit}.",
    "schema.exclusiveMaximum": "Deve ficar abaixo de {limit}.",
    "schema.multipleOf": "Deve ser múltiplo de {limit}.",
    "schema.minItems": "Elementos insuficientes (mínimo {limit}).",
    "schema.maxItems": "Demasiados elementos (máximo {limit}).",
    "schema.uniqueItems": "Elementos duplicados.",
    "schema.required": "Falta um campo obrigatório: {property}.",
    "schema.minProperties": "Entradas insuficientes (mínimo {limit}).",
    "schema.maxProperties": "Demasiadas entradas (máximo {limit}).",
    "schema.additionalProperties": "Campo não permitido: {property}.",
    "schema.anyOf": "Nenhuma forma aceite corresponde.",
    "schema.oneOf": "Corresponde a várias formas ou a nenhuma.",
    "schema.not": "Forma proibida.",
    "schema.false": "Campo proibido.",
    "schema.depth": "Estrutura demasiado profunda.",
    "builder.tooShort": "Descreve o jogo em pelo menos {min} caracteres.",
    "builder.badBrief.one": "A análise produziu um resultado inválido ({count} problema): foi recusado.",
    "builder.badBrief.other": "A análise produziu um resultado inválido ({count} problemas): foi recusado.",
    "builder.noFamily": "Não é possível montar um jogo com os componentes atuais.",
    "ai.disabled": "A geração por IA remota está desativada.",
    "ai.unauthorized": "Esta conta não tem acesso à IA remota.",
    "ai.rateLimited": "Demasiados pedidos: tenta daqui a um minuto.",
    "ai.budget": "Limite de gastos de IA atingido: a IA remota está suspensa.",
    "ai.unavailable": "IA remota indisponível: foi usada a análise local gratuita.",
    "ai.invalid": "Resposta da IA recusada: não respeitava o formato esperado.",
    "ai.error": "Erro do serviço de IA.",
    "studio.title": "Oficina de criação de jogos",
    "studio.intro": "Descreve um jogo: a Game Factory reconhece as regras, monta componentes já testados, verifica tudo simulando partidas e deixa-te experimentá-lo. A análise é feita no teu dispositivo, de graça.",
    "studio.describe": "A tua ideia de jogo",
    "studio.describeHint": "Número de jogadores, tabuleiro ou percurso, dados, perguntas, como se ganha…",
    "studio.examples": "Exemplos",
    "studio.example.track": "Uma corrida para 2 a 4 jogadores num percurso de 30 casas. Lançam-se dois dados e escolhe-se um para avançar. Vence o primeiro a juntar 5 estrelas ou a chegar à meta.",
    "studio.example.grid": "Dois jogadores deixam cair as peças numa grelha de 6 por 7: é preciso alinhar 4 em linha. Pode-se jogar contra o computador.",
    "studio.example.quiz": "Um quiz de cultura geral com 8 perguntas, 20 segundos para responder, de 1 a 6 jogadores.",
    "studio.useRemote": "Perguntar também à IA remota se a análise local hesitar (pago, com autorização)",
    "studio.remoteUnavailable": "IA remota não configurada aqui: só é usada a análise local gratuita.",
    "studio.build": "Criar o jogo",
    "studio.building": "A criar…",
    "studio.status.ok": "Jogo válido e jogável.",
    "studio.status.issues": "O jogo tem problemas a corrigir.",
    "studio.status.incomplete": "Jogo incompleto: faltam componentes.",
    "studio.engine": "Análise: {engine} · custo: {cost}",
    "studio.engine.deterministic": "local, determinista",
    "studio.engine.local": "modelo local",
    "studio.engine.remote": "IA remota",
    "studio.free": "grátis",
    "studio.features": "Regras e mecânicas reconhecidas",
    "studio.components": "Componentes montados",
    "studio.decisions": "Escolhas da fábrica",
    "studio.missing": "Funcionalidades em falta",
    "studio.noMissing": "Não falta nada: todos os componentes já existem.",
    "studio.notIntegrated": "Reconhecido mas não integrado nesta receita",
    "studio.proposals": "Novos componentes propostos (revisão humana necessária)",
    "studio.proposalLine": "{feature} → componente «{type}» a rever",
    "studio.exportProposals": "Exportar propostas",
    "studio.validation": "Validação",
    "studio.noProblems": "Nenhum problema detetado.",
    "studio.simulation": "{ended} de {runs} jogos simulados terminados.",
    "studio.stage.schema": "Formato",
    "studio.stage.factory": "Fábrica",
    "studio.stage.library": "Componentes",
    "studio.stage.resolve": "Ajustes",
    "studio.stage.simulation": "Simulação",
    "studio.stage.assemble": "Montagem",
    "studio.edit": "Editar",
    "studio.name": "Nome do jogo",
    "studio.gameDescription": "Descrição curta",
    "studio.translate": "A traduzir antes de publicar: {langs}",
    "studio.config": "Configuração (JSON, sem texto)",
    "studio.apply": "Validar as alterações",
    "studio.invalidJson": "JSON ilegível: verifica as aspas e as vírgulas.",
    "studio.preview": "Experimentar",
    "studio.previewNote": "Jogas como primeiro jogador; o computador joga com os outros.",
    "studio.saved": "Os meus rascunhos",
    "studio.save": "Guardar rascunho",
    "studio.savedOk": "Rascunho guardado neste dispositivo.",
    "studio.export": "Exportar (JSON)",
    "studio.import": "Importar um rascunho",
    "studio.importError": "Este ficheiro não é um rascunho válido.",
    "studio.load": "Abrir",
    "studio.delete": "Eliminar",
    "studio.savedEmpty": "Ainda não há rascunhos.",
    "studio.savedAt": "{name} · {date}",
    "studio.privacy": "Os rascunhos ficam neste dispositivo. Para publicar um jogo, um programador importa-o na factory depois de o rever.",
    "studio.open": "Criar um jogo na oficina",
    "auth.google": "Continuar com o Google",
    "auth.signedIn": "Conectado com o Google",
    "auth.signOut": "Sair",
    "auth.keepPoints": "Entre com o Google para guardar seus pontos e seu progresso.",
    "auth.saved": "Partida salva na sua conta.",
    "auth.saveError": "Não foi possível salvar a partida na sua conta.",
    "studio.saveAccount": "Salvar na minha conta",
    "studio.savedAccount": "Jogo salvo na sua conta.",
    "studio.accountGames": "Na minha conta",
    "studio.signInToSave": "Entre com o Google para encontrar seus jogos em todos os seus dispositivos.",
    "feature.turns": "Por turnos",
    "feature.simultaneous": "Todos ao mesmo tempo",
    "feature.teams": "Equipas",
    "feature.board.grid": "Tabuleiro em grelha",
    "feature.board.track": "Percurso de casas",
    "feature.board.loop": "Circuito fechado",
    "feature.gravity": "Peças que caem",
    "feature.alignment": "Alinhamento",
    "feature.pawns": "Peões",
    "feature.dice": "Dados",
    "feature.dice.choose": "Escolha do dado",
    "feature.cards.deck": "Baralho",
    "feature.cards.hand": "Mão e descarte",
    "feature.cards.memory": "Cartas de memória",
    "feature.inventory": "Objetos para recolher",
    "feature.score": "Pontos",
    "feature.timer": "Cronómetro",
    "feature.questions.bank": "Perguntas de escolha múltipla",
    "feature.questions.generated": "Perguntas geradas",
    "feature.questions.clues": "Pistas progressivas",
    "feature.words": "Palavras",
    "feature.entry.keyboard": "Teclado no ecrã",
    "feature.push-your-luck": "Arriscar ou parar",
    "feature.hidden-role": "Papel secreto",
    "feature.hangman": "Forca",
    "feature.mystery-word": "Palavra mistério",
    "feature.anagram": "Anagramas",
    "feature.word-search": "Caça-palavras",
    "feature.minesweeper": "Campo minado",
    "feature.sliding": "Peças deslizantes",
    "feature.code-breaker": "Decifrar um código",
    "feature.higher-lower": "Maior ou menor",
    "feature.shedding": "Esvaziar a mão",
    "feature.clue-rounds": "Fazer adivinhar",
    "feature.random.layout": "Jogo gerado ao acaso",
    "feature.movement.pieces": "Mover peças",
    "feature.capture": "Capturas",
    "feature.bidding": "Leilões",
    "feature.tricks": "Vazas",
    "feature.drawing": "Desenho",
    "feature.realtime": "Tempo real",
    "feature.media": "Imagens e sons",
    "feature.trading": "Trocas",
    "feature.board.hex": "Tabuleiro hexagonal",
    "feature.win.line": "Vitória: alinhamento",
    "feature.win.boardFull": "Fim: tabuleiro cheio",
    "feature.win.score": "Vitória: pontuação a atingir",
    "feature.win.track": "Vitória: primeiro a chegar",
    "feature.win.items": "Vitória: objetos recolhidos",
    "feature.win.rounds": "Fim: número de rondas",
    "feature.win.emptyHand": "Vitória: mão vazia",
    "feature.win.questions": "Fim: perguntas esgotadas",
    "feature.win.rule": "Fim decidido pela regra",
    "feature.players": "Gestão de jogadores",
    "feature.events": "Eventos",
    "feature.save": "Guardar e retomar",
    "feature.difficulty": "Níveis de dificuldade",
    "feature.ai.opponent": "Adversário computador",
    "feature.generators": "Geradores de enigmas",
    "lib.turns": "Ordem de jogo, jogador atual, sentido e rondas.",
    "lib.grid": "Tabuleiro retangular: colocar, deixar cair, alinhar.",
    "lib.cards": "Baralho, mãos escondidas, monte e descarte.",
    "lib.dice": "Lançar dados e relançar guardando alguns.",
    "lib.score": "Pontos por jogador ou por equipa.",
    "lib.teams": "Divide os jogadores em equipas.",
    "lib.timer": "Cronómetro determinista, testável ao milissegundo.",
    "lib.questions": "Perguntas de escolha múltipla, geradas ou com pistas.",
    "lib.victory": "Condições de vitória e derrota declarativas.",
    "lib.words": "Reserva de palavras por tema e idioma.",
    "lib.entry": "Teclado no ecrã: letras, algarismos, cores.",
    "lib.track": "Peões num percurso ou circuito, casas especiais.",
    "lib.inventory": "Reservas de objetos por jogador, ligadas à pontuação.",
    "lib.shedding": "Regra: jogar uma carta do mesmo naipe ou valor.",
    "lib.push-your-luck": "Regra: continuar ou guardar antes de perder tudo.",
    "lib.pairs": "Regra: encontrar os pares.",
    "lib.hangman": "Regra: adivinhar uma palavra letra a letra.",
    "lib.mystery-word": "Regra: encontrar uma palavra de cinco letras.",
    "lib.anagram": "Regra: ordenar letras baralhadas.",
    "lib.word-search": "Regra: encontrar palavras escondidas numa grelha.",
    "lib.clue-rounds": "Regra: fazer adivinhar palavras contra o relógio.",
    "lib.secret-role": "Regra: um impostor escondido e depois uma votação.",
    "lib.higher-lower": "Regra: encontrar um número secreto.",
    "lib.code-breaker": "Regra: decifrar um código de cores.",
    "lib.minesweeper": "Regra: limpar um campo sem tocar numa mina.",
    "lib.sliding": "Regra: ordenar peças deslizantes.",
    "lib.players": "Motor: jogadores, identificadores e número permitido.",
    "lib.events": "Motor: eventos difundidos a todos os componentes.",
    "lib.save": "Motor: gravação, repetição e verificação de impressão.",
    "lib.difficulty": "Motor: níveis que ajustam a configuração.",
    "lib.ai-opponent": "Adversário: acaso, guloso, minimax alfa-beta, Monte Carlo.",
    "lib.generators": "Geradores com semente: contas, sequências, códigos, minas, puzzles.",
    "error.board.illegal": "Essa jogada não é permitida.",
    "error.board.noUndo": "Não há jogada para anular.",
    "board.floor.wall": "parede",
    "board.floor.target": "alvo",
    "piece.of": "{piece} de {player}",
    "piece.pawn": "peão",
    "piece.knight": "cavalo",
    "piece.bishop": "bispo",
    "piece.rook": "torre",
    "piece.queen": "dama",
    "piece.king": "rei",
    "piece.checker": "pedra",
    "piece.crowned": "dama",
    "piece.keeper": "guarda",
    "piece.crate": "caixa",
    "board.goal": "Caixas no alvo: {done}/{total}",
    "board.moves": "Jogadas: {moves}",
    "board.limit": "Limite: {max} jogadas",
    "board.check": "{player} está em xeque!",
    "board.chain": "Captura em curso: continua a saltar com a mesma peça.",
    "board.captured.one": "{player} captura {count} peça.",
    "board.captured.other": "{player} captura {count} peças.",
    "board.move": "{piece}: {from} → {to}",
    "board.promote": "promover a {piece}",
    "board.undo": "Anular a última jogada",
    "dir.up": "Para cima",
    "dir.down": "Para baixo",
    "dir.left": "Para a esquerda",
    "dir.right": "Para a direita",
    "side.0": "Pretas",
    "side.1": "Brancas",
    "flank.count": "{side} ({player}): {count}",
    "flank.passed": "{player} não pode jogar e passa a vez.",
    "error.flank.noFlip": "A tua peça tem de cercar pelo menos uma peça adversária.",
    "surround.captures.one": "{side} ({player}): {count} prisioneira",
    "surround.captures.other": "{side} ({player}): {count} prisioneiras",
    "surround.komi": "Komi: {komi}",
    "surround.passed": "{player} passou.",
    "surround.area": "Contagem: {scores}",
    "error.surround.suicide": "Essa pedra não teria liberdades: não é permitido.",
    "error.surround.ko": "Ko: não podes recapturar logo a seguir.",
    "heaps.heap.one": "Monte {n}: {count} fósforo",
    "heaps.heap.other": "Monte {n}: {count} fósforos",
    "heaps.take.one": "Tirar {count} fósforo do monte {n}",
    "heaps.take.other": "Tirar {count} fósforos do monte {n}",
    "heaps.empty": "vazio",
    "heaps.misere": "Quem tirar o último fósforo perde.",
    "heaps.normal": "Quem tirar o último fósforo ganha.",
    "heaps.max.one": "No máximo {count} fósforo por jogada",
    "heaps.max.other": "No máximo {count} fósforos por jogada",
    "heaps.last.one": "{player} tirou {count} fósforo do monte {n}.",
    "heaps.last.other": "{player} tirou {count} fósforos do monte {n}.",
    "error.heaps.noHeap": "Esse monte não existe.",
    "error.heaps.badCount": "Não há fósforos suficientes nesse monte.",
    "error.heaps.tooMany": "Não podes tirar mais de {max}.",
    "sowing.pit.one": "Casa {n}: {count} semente",
    "sowing.pit.other": "Casa {n}: {count} sementes",
    "sowing.store.one": "Celeiro de {player}: {count} semente",
    "sowing.store.other": "Celeiro de {player}: {count} sementes",
    "sowing.sow": "Semear a partir da casa {n}",
    "error.sowing.illegal": "Essa casa está vazia, ou a jogada deixaria o adversário sem sementes.",
    "fleet.targetTitle": "Águas inimigas",
    "fleet.ownTitle": "A tua frota",
    "fleet.sunk": "afundado",
    "fleet.hit": "atingido",
    "fleet.miss": "água",
    "fleet.unknown": "ainda sem disparo",
    "fleet.shipHit": "navio atingido",
    "fleet.ship": "navio",
    "fleet.water": "água",
    "fleet.placeHelp": "A tua frota foi colocada ao acaso: muda a disposição ou diz que estás pronto.",
    "fleet.left.one": "{player}: {count} navio à tona",
    "fleet.left.other": "{player}: {count} navios à tona",
    "fleet.result.hit": "{player} atingiu um navio!",
    "fleet.result.miss": "{player} acertou na água.",
    "fleet.result.sunk": "{player} afundou um navio!",
    "fleet.fire": "Disparar para {cell}",
    "fleet.shuffle": "Outra disposição",
    "fleet.ready": "Estou pronto",
    "error.fleet.notPlacing": "A tua frota já está pronta.",
    "error.fleet.notFiring": "Os disparos ainda não começaram.",
    "error.fleet.outside": "Essa casa está fora da grelha.",
    "error.fleet.already": "Já disparaste aqui.",
    "dots.box": "Quadrado de {player}",
    "dots.edgeH": "Linha horizontal, linha {row}, coluna {col}",
    "dots.edgeV": "Linha vertical, linha {row}, coluna {col}",
    "dots.count.one": "{player}: {count} quadrado",
    "dots.count.other": "{player}: {count} quadrados",
    "dots.again": "{player} fechou um quadrado e volta a jogar.",
    "dots.trace": "Traçar uma linha",
    "error.dots.noEdge": "Essa linha não existe.",
    "error.dots.taken": "Essa linha já foi traçada.",
    "tilt.target": "Objetivo: {target}",
    "tilt.best": "Melhor peça: {best}",
    "error.tilt.blocked": "Nada se mexe nessa direção.",
    "gem.0": "losango",
    "gem.1": "pérola",
    "gem.2": "triângulo",
    "gem.3": "quadrado",
    "gem.4": "estrela",
    "gem.5": "coração",
    "gem.6": "cruz",
    "match.target": "Pontos: {points} / {target}",
    "match.points": "Pontos: {points}",
    "match.left.one": "Resta {count} jogada",
    "match.left.other": "Restam {count} jogadas",
    "match.combo": "Reação em cadeia ×{combo}!",
    "match.swap": "Trocar {a} e {b}",
    "error.match.outside": "Essas casas estão fora do tabuleiro.",
    "error.match.noLine": "Essa troca não alinha três gemas.",
    "blocks.filled": "ocupada",
    "blocks.shape.one": "Forma {n}: {count} casa",
    "blocks.shape.other": "Forma {n}: {count} casas",
    "blocks.used": "Forma já colocada",
    "blocks.lines.one": "{count} linha apagada",
    "blocks.lines.other": "{count} linhas apagadas",
    "blocks.target": "Objetivo: {target}",
    "blocks.help": "Escolhe uma forma e depois a casa do seu canto superior esquerdo.",
    "blocks.place": "Colocar a forma {n} em {cell}",
    "error.blocks.noShape": "Essa forma já foi colocada.",
    "error.blocks.noRoom": "A forma não cabe aí.",
    "tiles.free": "{symbol}, livre, pilha de {height}",
    "tiles.blocked": "{symbol}, bloqueada, pilha de {height}",
    "tiles.left.one": "Resta {count} peça",
    "tiles.left.other": "Restam {count} peças",
    "tiles.shuffles.one": "Resta {count} baralhação",
    "tiles.shuffles.other": "Restam {count} baralhações",
    "tiles.shuffle": "Baralhar as peças restantes",
    "tiles.pair": "Retirar {a} e {b}",
    "error.tiles.notFree": "As duas peças têm de estar livres.",
    "error.tiles.different": "Essas peças não são iguais.",
    "error.tiles.noShuffle": "Agora não é possível baralhar.",
    "lib.board": "Peças com tipo e movimentos declarativos: deslizar, saltar, capturar, empurrar, promover, xeque.",
    "lib.flank": "Regra: virar as peças cercadas.",
    "lib.surround": "Regra: cercar e capturar grupos, contagem de território.",
    "lib.heaps": "Regra: tirar objetos de um monte (Nim e variantes).",
    "lib.sowing": "Regra: semear de casa em casa e colher (mancala).",
    "lib.fleet": "Regra: frota escondida e disparos à vez.",
    "lib.dots": "Regra: traçar linhas e fechar quadrados.",
    "lib.tilt": "Regra: deslizar todas as peças e fundir as iguais.",
    "lib.match": "Regra: trocar duas gemas para alinhar três, reações em cadeia.",
    "lib.blocks": "Regra: colocar formas e apagar linhas cheias.",
    "lib.tile-pairs": "Regra: retirar pares de peças livres das pilhas.",
    "feature.tile-pairs": "Pares de peças livres"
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
    },
    "pendu": {
      "name": "Forca",
      "description": "Adivinhe a palavra letra por letra antes de errar sete vezes. Escolha um tema ou jogue com suas próprias palavras."
    },
    "mot-mystere": {
      "name": "Palavra misteriosa",
      "description": "Descubra a palavra de cinco letras em seis tentativas. As cores mostram as letras no lugar certo, no lugar errado ou que não estão."
    },
    "anagrammes": {
      "name": "Anagramas",
      "description": "Coloque as letras embaralhadas em ordem antes que o tempo acabe. Quanto mais rápido, mais pontos."
    },
    "mots-meles": {
      "name": "Caça-palavras",
      "description": "Encontre as palavras escondidas na grade: toque na primeira letra e depois na última."
    },
    "fais-deviner": {
      "name": "Faça adivinhar",
      "description": "Em equipes: faça sua equipe adivinhar o máximo de palavras em um minuto, sem nunca dizer a palavra. Escolha um tema ou use suas próprias palavras."
    },
    "qui-suis-je": {
      "name": "Quem sou eu?",
      "description": "Coloque o aparelho na testa: os outros dão pistas para você descobrir o personagem ou o objeto na tela."
    },
    "intrus": {
      "name": "O intruso",
      "description": "Todos recebem a mesma palavra secreta, menos o intruso. Cada um dá uma pista e depois todos votam para desmascará-lo."
    },
    "devinettes-indices": {
      "name": "Adivinhas com pistas",
      "description": "Uma nova pista aparece a cada oito segundos: descubra a resposta o quanto antes para marcar mais pontos."
    },
    "calcul-mental": {
      "name": "Cálculo mental",
      "description": "Contas sempre novas para resolver antes que o tempo acabe. A tabuada entra no nível difícil."
    },
    "suites-logiques": {
      "name": "Sequências lógicas",
      "description": "Descubra o número que continua a sequência. Cada partida é gerada: nunca se repete."
    },
    "plus-moins": {
      "name": "Maior ou menor",
      "description": "Descubra o número secreto entre 1 e 100. A cada tentativa, você sabe se é maior ou menor."
    },
    "code-secret": {
      "name": "Código secreto",
      "description": "Descubra a combinação de quatro cores. Depois de cada tentativa, você sabe quantas estão no lugar certo e quantas no lugar errado."
    },
    "demineur": {
      "name": "Campo minado",
      "description": "Abra todas as casas sem tocar em nenhuma mina. Cada número mostra quantas minas tocam aquela casa."
    },
    "taquin": {
      "name": "Quebra-cabeça deslizante",
      "description": "Deslize as peças para a casa vazia até colocá-las em ordem."
    },
    "course-cometes": {
      "name": "Corrida de cometas",
      "description": "Lança dois dados e escolhe o que faz avançar o teu cometa. As casas de impulso lançam-te para a frente, os buracos negros fazem-te recuar. Vence quem chegar primeiro ou juntar quatro estrelas!"
    },
    "moisson-etoiles": {
      "name": "Colheita de estrelas",
      "description": "Percorre um circuito de vinte casas para colher estrelas, evitando os meteoros que te fazem perdê-las. Vence quem chegar a doze estrelas ou tiver mais após dez rondas."
    },
    "dames": {
      "name": "Damas",
      "description": "Damas num tabuleiro de 100 casas: a captura é obrigatória, as capturas encadeiam-se e as damas voam na diagonal."
    },
    "echecs": {
      "name": "Xadrez",
      "description": "Xadrez completo: roque, captura en passant, promoção, xeque-mate ou afogamento."
    },
    "pousse-caisses": {
      "name": "Empurra caixas",
      "description": "Empurra cada caixa até um alvo, sem nunca a puxar. Cada nível é gerado e tem sempre solução."
    },
    "reversi": {
      "name": "Reversi",
      "description": "Cerca as peças do adversário entre as tuas para as virar. Ganha quem tiver mais no fim."
    },
    "go": {
      "name": "Go",
      "description": "Coloca pedras para cercar território e capturar grupos adversários num tabuleiro de 9 × 9."
    },
    "nim": {
      "name": "Nim",
      "description": "Tira quantos fósforos quiseres de um só monte. Quem tirar o último perde."
    },
    "awale": {
      "name": "Ouri",
      "description": "Semeia as tuas sementes de casa em casa e colhe as do adversário quando fizeres 2 ou 3. Sem nunca o deixar sem sementes."
    },
    "bataille-navale": {
      "name": "Batalha naval",
      "description": "A tua frota está escondida, e a do adversário também. Disparem à vez e afunda todos os navios dele primeiro."
    },
    "pipopipette": {
      "name": "Pontinhos",
      "description": "Traça uma linha entre dois pontos. Fecha um quadrado para o ganhar e volta a jogar. Ganha quem tiver mais quadrados."
    },
    "fusion-tuiles": {
      "name": "Fusão de peças",
      "description": "Desliza todas as peças de uma vez: duas peças iguais fundem-se. Chega à peça objetivo antes de ficares bloqueado."
    },
    "gemmes": {
      "name": "Gemas em linha",
      "description": "Troca duas gemas vizinhas para alinhar três ou mais. Encadeia reações para atingir o objetivo em poucas jogadas."
    },
    "blocs": {
      "name": "Puzzle de blocos",
      "description": "Coloca as formas propostas na grelha. Uma linha ou coluna cheia desaparece. Aguenta o máximo possível."
    },
    "mahjong-solitaire": {
      "name": "Solitário de peças",
      "description": "Retira as peças iguais duas a duas, desde que estejam livres. Esvazia todo o tabuleiro."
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
    },
    "dev-01": {
      "q": "Que animal sou eu?",
      "clues": [
        "Vivo onde faz muito frio.",
        "Não sei voar, mas nado muito bem.",
        "Minhas penas são pretas e brancas."
      ],
      "choices": [
        "O pinguim",
        "O urso-polar",
        "A foca",
        "A gaivota"
      ]
    },
    "dev-02": {
      "q": "Que animal sou eu?",
      "clues": [
        "Tenho um pescoço muito comprido.",
        "Como as folhas do alto das árvores.",
        "Vivo na savana africana."
      ],
      "choices": [
        "A girafa",
        "A zebra",
        "O avestruz",
        "O elefante"
      ]
    },
    "dev-03": {
      "q": "Que objeto sou eu?",
      "clues": [
        "Tenho ponteiros, mas não aponto lápis.",
        "Costumo ficar pendurado na parede.",
        "Eu te digo as horas."
      ],
      "choices": [
        "O relógio",
        "O calendário",
        "A bússola",
        "O termômetro"
      ]
    },
    "dev-04": {
      "q": "O que sou eu?",
      "clues": [
        "Caio do céu.",
        "Sou branca e fria.",
        "Dá para fazer um boneco comigo."
      ],
      "choices": [
        "A neve",
        "A chuva",
        "O granizo",
        "A neblina"
      ]
    },
    "dev-05": {
      "q": "O que sou eu?",
      "clues": [
        "Sou uma fruta amarela.",
        "Sou comprida e curva.",
        "É preciso me descascar antes de comer."
      ],
      "choices": [
        "A banana",
        "O limão",
        "O abacaxi",
        "A manga"
      ]
    },
    "dev-06": {
      "q": "O que sou eu?",
      "clues": [
        "Tenho asas, mas não sou um pássaro.",
        "Voo bem alto no céu.",
        "Você me pega no aeroporto."
      ],
      "choices": [
        "O avião",
        "O helicóptero",
        "O foguete",
        "A pipa"
      ]
    },
    "dev-07": {
      "q": "O que sou eu?",
      "clues": [
        "Brilho no céu.",
        "Nasço de manhã e me ponho à tarde.",
        "Sou uma estrela."
      ],
      "choices": [
        "O Sol",
        "A Lua",
        "Marte",
        "Um cometa"
      ]
    },
    "dev-08": {
      "q": "Que objeto sou eu?",
      "clues": [
        "Tenho dentes, mas não como.",
        "Passo pelo seu cabelo.",
        "Desfaço os nós."
      ],
      "choices": [
        "O pente",
        "A escova de dentes",
        "O garfo",
        "O prendedor de roupa"
      ]
    },
    "dev-09": {
      "q": "Que animal sou eu?",
      "clues": [
        "Consigo mudar de cor.",
        "Meus olhos se mexem cada um para um lado.",
        "Pego insetos com minha língua bem comprida."
      ],
      "choices": [
        "O camaleão",
        "O lagarto",
        "O sapo",
        "A cobra"
      ]
    },
    "dev-10": {
      "q": "Que esporte sou eu?",
      "clues": [
        "Sou jogado numa quadra.",
        "É preciso uma raquete.",
        "A bola passa por cima de uma rede."
      ],
      "choices": [
        "O tênis",
        "O golfe",
        "O basquete",
        "O vôlei"
      ]
    },
    "dev-11": {
      "q": "O que sou eu?",
      "clues": [
        "Tenho muitas folhas, mas não sou um livro.",
        "Tenho raízes.",
        "Os pássaros fazem ninho nos meus galhos."
      ],
      "choices": [
        "A árvore",
        "A flor",
        "O caderno",
        "O cogumelo"
      ]
    },
    "dev-12": {
      "q": "O que sou eu?",
      "clues": [
        "Quanto mais eu seco, mais molhada fico.",
        "Você me usa depois do banho.",
        "Costumo ser de algodão."
      ],
      "choices": [
        "A toalha",
        "A esponja",
        "O sabonete",
        "O tapete de banheiro"
      ]
    },
    "dev-13": {
      "q": "Que animal sou eu?",
      "clues": [
        "Sou o maior animal do mundo.",
        "Vivo no oceano.",
        "Respiro ar por um buraco no alto da cabeça."
      ],
      "choices": [
        "A baleia-azul",
        "O tubarão-baleia",
        "A lula-gigante",
        "O golfinho"
      ]
    },
    "dev-14": {
      "q": "O que sou eu?",
      "clues": [
        "Sou feito com leite.",
        "Posso ter buracos.",
        "Nos desenhos animados, os ratos me adoram."
      ],
      "choices": [
        "O queijo",
        "A manteiga",
        "O iogurte",
        "O pão"
      ]
    },
    "dev-15": {
      "q": "O que sou eu?",
      "clues": [
        "Apareço quando chove e faz sol.",
        "Tenho várias cores.",
        "Desenho um grande arco no céu."
      ],
      "choices": [
        "O arco-íris",
        "A nuvem",
        "O relâmpago",
        "O pôr do sol"
      ]
    },
    "dev-16": {
      "q": "O que sou eu?",
      "clues": [
        "Tenho cara e coroa.",
        "Sou redonda e achatada.",
        "Me jogam para o alto para decidir."
      ],
      "choices": [
        "A moeda",
        "O dado",
        "A carta de baralho",
        "O botão"
      ]
    }
  }
};
