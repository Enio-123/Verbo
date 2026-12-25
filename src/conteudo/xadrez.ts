import { comCrase } from '../metodo/ler';

// Xadrez em russo: 12 lições, partidas ditadas e o vocabulário pra jogar com a Gota.
// @id unidade | título em russo | título em português
// v palavra | português
// t explicação em português
// a pecas N / a casas N   exercícios sorteados pelo app
// p FEN | casa certa | pergunta em russo | português
// m FEN | lance (uci; vários com vírgula) ou *peça (N B R Q K P) | ordem em russo | português | por quê
// c pergunta em russo ou português | português (ou -) | certa | errada => porquê | errada => porquê
// l russo | português   (texto pra ler e ouvir)
const texto = `
@x1 a1u3 | Фигу'ры | As peças
v коро'ль | rei
v ферзь | dama
v ладья' | torre (ao pé da letra: barco)
v слон | bispo (ao pé da letra: elefante)
v конь | cavalo
v пе'шка | peão
v ша'хматы | xadrez
t Em russo o bispo é um elefante (слон) e a torre é um barco (ладья'). Na Índia, onde o jogo nasceu, a peça era mesmo um elefante de guerra. O russo guardou o elefante.
p rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR | e1 | Где бе'лый коро'ль? | Onde está o rei branco?
p rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR | d8 | Где чёрный ферзь? | Onde está a dama preta?
a pecas 6
c Э'то слон. Кто э'то? | Quem é este? | Bispo | Cavalo => Cavalo é конь. слон é elefante, e no tabuleiro é o bispo. | Torre => Torre é ладья', o barco.
c Э'то ладья'. | Esta peça é... | A torre | O bispo => O bispo é слон, o elefante. | O peão => O peão é пе'шка.

@x2 a1u6 | Доска' и по'ле | O tabuleiro
v доска' | tabuleiro
v по'ле | casa (ao pé da letra: campo)
v бе'лые | as brancas
v чёрные | as pretas
t As colunas têm som próprio em russo: a = а, b = бэ, c = цэ, d = дэ, e = е, f = эф, g = жэ, h = аш. Então e4 se lê "е четы'ре".
a casas 8
c А оди'н. Како'е э'то по'ле? | A casa a1 é de que cor? | чёрное | бе'лое => a1 é sempre escura. Se a sua a1 é clara, o tabuleiro está virado. | кра'сное => кра'сное é vermelho.
c Аш оди'н. Како'е э'то по'ле? | A casa h1 é de que cor? | бе'лое | чёрное => A casa da direita, perto de quem joga de brancas, é clara. | си'нее => си'нее é azul.
a casas 6

@x3 a1u8 | Как хо'дят фигу'ры | Como as peças andam
v пря'мо | reto
v по диагона'ли | na diagonal
v вперёд | pra frente
v бу'ква | letra
l Слон хо'дит по диагона'ли. | O bispo anda na diagonal.
l Ладья' хо'дит пря'мо. | A torre anda reto.
l Конь хо'дит бу'квой «Г». | O cavalo anda em forma de Г (o nosso L).
l Пе'шка хо'дит то'лько вперёд. | O peão só anda pra frente.
l Коро'ль хо'дит на одно' по'ле. | O rei anda uma casa.
m 4k3/8/8/8/8/8/8/2B1K3 w - - 0 1 | c1f4 | Слон идёт на эф четы'ре. | O bispo vai pra f4.
m 4k3/8/8/8/8/8/8/4K1N1 w - - 0 1 | g1f3 | Конь идёт на эф три. | O cavalo vai pra f3.
m 4k3/8/8/8/8/8/8/R3K3 w - - 0 1 | a1a7 | Ладья' идёт на а семь. | A torre vai pra a7.
m 4k3/8/8/8/8/8/4P3/4K3 w - - 0 1 | e2e4 | Пе'шка идёт на е четы'ре. | O peão vai pra e4.
m 4k3/8/8/8/8/8/8/3QK3 w - - 0 1 | d1h5 | Ферзь идёт на аш пять. | A dama vai pra h5.
c Кто хо'дит по диагона'ли? | Quem anda na diagonal? | слон | ладья' => A torre anda reto: хо'дит пря'мо. | конь => O cavalo anda em Г.

@x4 a1u14 | Кто кого' бьёт | Quem captura quem
v бить | bater, capturar
v бьёт | captura
t Quem é capturado recebe a ação, então muda o final. E, pra gramática russa, as peças são seres vivos: слон vira слона', конь vira коня', ферзь vira ферзя'. A torre e o peão são femininos: ладью', пе'шку.
l Конь бьёт слона'. | O cavalo captura o bispo.
l Слон бьёт коня'. | O bispo captura o cavalo.
m 4k3/8/8/3b4/8/4N3/8/4K3 w - - 0 1 | e3d5 | Конь бьёт слона'. | O cavalo captura o bispo.
m 4k3/8/8/6n1/8/8/8/2B1K3 w - - 0 1 | c1g5 | Слон бьёт коня'. | O bispo captura o cavalo.
m r3k3/8/8/8/8/8/8/R3K3 w - - 0 1 | a1a8 | Ладья' бьёт ладью'. | A torre captura a torre.
m 4k3/8/8/3q4/4P3/8/8/4K3 w - - 0 1 | e4d5 | Пе'шка бьёт ферзя'! | O peão captura a dama!
c Слон бьёт... (o cavalo) | - | коня' | конь => конь é quando o cavalo age. Aqui ele recebe: коня'. | коню' => коню' é "ao cavalo", pra quem se dá algo.
c Ферзь бьёт... (a torre) | - | ладью' | ладья' => ладья' é quando ela age. Quem recebe termina em -у ou -ю: ладью'. | ладьи' => ладьи' é "da torre".
c Коня' бьёт слон. Кто кого' бьёт? | Quem captura quem? | O bispo captura o cavalo | O cavalo captura o bispo => A ordem engana, o final não: коня' está com o final de quem recebe. | Os dois saem do tabuleiro => Só um captura.

@x5 a2u6 | Чем ты хо'дишь? | Com que peça você joga?
v ходи'ть | jogar, mover (no xadrez)
v ход | lance
t Em russo você não "move o cavalo": você "anda com o cavalo". A peça é a ferramenta, então vai pro final de ferramenta: конём, слоно'м, ферзём, королём, ладьёй, пе'шкой.
l Я хожу' конём. | Eu jogo com o cavalo.
l Он хо'дит ладьёй. | Ele joga com a torre.
m rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1 | *N | Ходи' конём! | Jogue com o cavalo!
m rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2 | *B | Ходи' слоно'м! | Jogue com o bispo!
m rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2 | *Q | Ходи' ферзём! | Jogue com a dama!
m rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1 | *P | Ходи' пе'шкой! | Jogue com um peão!
c Чем ты хо'дишь? — Я хожу'... (com a torre) | - | ладьёй | ладью' => ладью' é quem é capturada. No feminino, a ferramenta termina em -ой ou -ей (com o acento no final, -ёй). | ладья' => ладья' é o nome puro. Faltou o final de ferramenta.
c Я хожу' ферзём. | - | Eu jogo com a dama | Eu capturo a dama => Capturar é бью ферзя'. | Eu perdi a dama => Perder é потеря'л.

@x6 a2u10 | Шах и мат | Xeque e mate
v шах | xeque
v мат | xeque-mate
v пат | afogamento
v ничья' | empate
v сда'ться | abandonar, desistir
l Коро'ль под ша'хом. | O rei está em xeque.
l Бе'лые начина'ют и даю'т мат в оди'н ход. | As brancas jogam e dão mate em um lance.
m 6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1 | a1a8 | Мат в оди'н ход! | Mate em um! | A torre desce até a última fileira e o rei está preso pelos próprios peões.
m r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4 | h5f7 | Де'тский мат! Найди' его'. | O mate do pastor! Ache. | Em russo ele se chama де'тский мат, "mate infantil".
m 7k/R7/8/8/8/8/8/1R4K1 w - - 0 1 | b1b8 | Мат в оди'н ход! | Mate em um! | Uma torre segura a sétima fileira, a outra dá o mate na oitava.
m 6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1 | g5f7 | Найди' спёртый мат! | Ache o mate sufocado! | O rei está cercado pelas próprias peças e o cavalo pula por cima.
c Пат — э'то... | - | empate | vitória das brancas => Vitória é побе'да. | xeque duplo => Xeque duplo é двойно'й шах.

@x7 a2u3 | Ру'сская нота'ция | A notação russa
v нота'ция | notação
v Кр = коро'ль | Rei
v Ф = ферзь | Dama
v Л = ладья' | Torre
v С = слон | Bispo
v К = конь | Cavalo
t Nas planilhas russas, Кf3 é o cavalo em f3, e Крf1 é o rei em f1. Cuidado: К é cavalo e Кр é rei. O roque é 0-0, e a captura leva dois pontos: С:f7.
c Кf3 | Que lance é este? | конь эф три | коро'ль эф три => O rei tem duas letras: Кр. | слон эф три => Bispo é С, de слон.
c Фh5+ | Que lance é este? | ферзь аш пять, шах | ферзь аш пять, мат => + é xeque. Mate é #. | слон аш пять, шах => Ф é ферзь.
c С:f7 | Que lance é este? | слон бьёт на эф семь | слон идёт на эф семь => Os dois pontos dizem que ele captura. | конь бьёт на эф семь => Cavalo é К.
c 0-0 | Que lance é este? | коро'ткая рокиро'вка | дли'нная рокиро'вка => O roque longo tem três zeros: 0-0-0. | ничья' => O empate se escreve ½-½.
c Лd8# | Que lance é este? | ладья' дэ во'семь, мат | ладья' дэ во'семь, шах => # é mate. | слон дэ во'семь, мат => Л é ладья'.

@x8 a2u7 | Дебю'ты | As aberturas
v дебю'т | abertura
v защи'та | defesa
v па'ртия | partida
v гамби'т | gambito
t O nome da abertura é um adjetivo que copia o gênero: испа'нская па'ртия (feminino), фе'рзевый гамби'т (masculino).
c Испа'нская па'ртия | r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R | Ruy López | Abertura italiana => Na italiana o bispo para em c4. | Defesa Petrov => A Petrov é a ру'сская па'ртия.
c Ру'сская па'ртия | rnbqkb1r/pppp1ppp/5n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R | Defesa Petrov | Defesa siciliana => A siciliana é сицилиа'нская защи'та. | Gambito do rei => Gambito do rei é короле'вский гамби'т.
c Сицилиа'нская защи'та | rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR | Defesa siciliana | Defesa francesa => A francesa é францу'зская защи'та. | Defesa índia do rei => É староинди'йская защи'та.
c Фе'рзевый гамби'т | rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR | Gambito da dama | Gambito do rei => Rei é коро'ль: короле'вский гамби'т. | Abertura inglesa => É англи'йское нача'ло.
c Како'й дебю'т ты лю'бишь? — Я люблю'... | - | сицилиа'нскую защи'ту | сицилиа'нская защи'та => Ela recebe a ação de amar, então as duas palavras mudam: -ую, -у. | сицилиа'нской защи'той => Esse final é de ferramenta ou companhia.
m rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1 | e2e4 | Италья'нская па'ртия. Пе'рвый ход: е четы'ре. | Abertura italiana. Primeiro lance: e4.
m rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2 | g1f3 | Второ'й ход: конь эф три. | Segundo lance: cavalo f3.
m r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3 | f1c4 | Тре'тий ход: слон цэ четы'ре. | Terceiro lance: bispo c4.

@x9 b1u4 | Та'ктика | Tática
v ви'лка | garfo
v свя'зка | cravada
v двойно'й уда'р | ataque duplo
v вскры'тый шах | xeque descoberto
v же'ртва | sacrifício
v зевну'ть | deixar passar (ao pé da letra: bocejar)
v висе'ть | estar pendurada (peça sem defesa)
t Quem entrega uma peça por distração "bocejou": я зевну'л ферзя'. E a peça sem defesa "está pendurada": у тебя' виси'т ладья'.
m 4k3/8/8/1q6/8/2N5/8/4K3 w - - 0 1 | c3b5 | У чёрных виси'т ферзь! | As pretas estão com a dama pendurada!
m r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1 | b5c7 | Найди' ви'лку конём. | Ache o garfo de cavalo. | O cavalo dá xeque no rei e ataca a torre ao mesmo tempo.
m 6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1 | d1d8 | Мат в оди'н ход! | Mate em um!
c Я зевну'л коня'. | - | Entreguei o cavalo por distração | Sacrifiquei o cavalo => Sacrifício é de propósito: поже'ртвовал. | Meu cavalo bocejou => Quem bocejou fui eu. O cavalo recebeu: коня'.
c Он поже'ртвовал ферзя' и вы'играл. | - | Ele sacrificou a dama e ganhou | Ele perdeu a dama e desistiu => вы'играл é ganhou. | Ele ganhou uma dama => поже'ртвовал é sacrificou.
c Е'сли бы я не зевну'л ладью', я бы вы'играл. | - | Se eu não tivesse entregado a torre, teria ganhado | Entreguei a torre, mas ganhei => бы mostra o que não aconteceu. | Se eu entregar a torre, vou ganhar => É passado irreal, não futuro.

@x10 b1u9 | За доско'й | Na mesa de jogo
v сдаю'сь | eu desisto
v предлага'ю ничью' | proponho empate
v рева'нш | revanche
v цейтно'т | apuro de tempo
l Ваш ход. | Sua vez.
l Вре'мя идёт. | O tempo está correndo.
l Предлага'ю ничью'. — Нет, игра'ем да'льше. | "Proponho empate." "Não, vamos jogar."
l Сдаю'сь. Хоро'шая па'ртия! | Eu desisto. Boa partida!
l Ещё одну' па'ртию? Я хочу' рева'нш. | Mais uma partida? Quero revanche.
c O adversário diz: «Предлага'ю ничью'». O que ele quer? | - | Empatar | Desistir => Desistir é сдаю'сь. | Jogar outra => Outra partida é ещё одну' па'ртию.
c Você perdeu e quer jogar de novo. | - | Я хочу' рева'нш! | Я сдаю'сь! => Isso é desistir. | Предлага'ю ничью'! => Isso é propor empate.
c Faltam dez segundos no seu relógio. Você está em... | - | цейтно'те | гамби'те => Gambito é entregar um peão na abertura. | ничье'й => Empate não tem a ver com relógio.
c Тро'нул — ходи'! | - | Tocou, jogou! | Toque o relógio! => тро'нул é "tocou" (a peça). | Não toque em nada! => É a regra: tocou na peça, tem que jogar com ela.

@x11 b1u14 | Чемпио'ны ми'ра | Campeões do mundo
v чемпио'н ми'ра | campeão do mundo
v ничья' | empate
v победи'ть | vencer
l Алекса'ндр Але'хин стал чемпио'ном ми'ра в ты'сяча девятьсо'т два'дцать седьмо'м году'. | Alexander Alekhine se tornou campeão mundial em 1927.
l Он победи'л Капабла'нку, кото'рого счита'ли непобеди'мым. | Ele venceu Capablanca, que era considerado invencível.
l Михаи'л Ботви'нник был инжене'ром и чемпио'ном одновреме'нно. | Mikhail Botvinnik era engenheiro e campeão ao mesmo tempo.
l Михаи'ла Та'ля называ'ли волше'бником из Ри'ги. | Mikhail Tal era chamado de mágico de Riga.
l Га'рри Каспа'ров стал са'мым молоды'м чемпио'ном двадца'того ве'ка: ему' бы'ло два'дцать два го'да. | Garry Kasparov se tornou o campeão mais jovem do século XX: tinha vinte e dois anos.
c Кого' победи'л Але'хин? | Quem Alekhine venceu? | Капабла'нку | Та'ля => Tal veio trinta anos depois. | Ботви'нника => Botvinnik foi campeão depois de Alekhine.
c Кем был Ботви'нник, кро'ме чемпио'на? | O que Botvinnik era, além de campeão? | инжене'ром | волше'бником => Mágico era o apelido de Tal. | музыка'нтом => Músico era outro: Mark Taimanov, pianista.
c Га'рри Каспа'ров — са'мый молодо'й чемпио'н ми'ра XX ве'ка. | - | O campeão mundial mais jovem do século XX | O campeão mais velho => молодо'й é jovem. | O último campeão => после'дний é último.

@x12 b2u10 | О'перная па'ртия | A partida da ópera
v ло'жа | camarote
v развива'ть | desenvolver
v откры'тая ли'ния | coluna aberta
l Пари'ж, ты'сяча восемьсо'т пятьдеся'т восьмо'й год. В о'перном теа'тре даю'т о'перу, а в ло'же игра'ют в ша'хматы. | Paris, 1858. No teatro de ópera apresentam uma ópera, e num camarote jogam xadrez.
l Пол Мо'рфи игра'ет оди'н про'тив двои'х: ге'рцога и гра'фа. | Paul Morphy joga sozinho contra dois: um duque e um conde.
l Мо'рфи бы'стро развива'ет все фигу'ры, а его' сопе'рники хо'дят одни'м ферзём. | Morphy desenvolve rápido todas as peças, e os adversários só mexem a dama.
m 4kb1r/p2rqppp/5n2/1B2p1B1/4P3/1Q6/PPP2PPP/2K4R w k - 0 14 | h1d1 | Все фигу'ры в игру'! Ладья' на дэ оди'н. | Todas as peças no jogo! Torre em d1. | A última peça parada entra na coluna aberta.
m 4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 16 | b3b8 | Бе'лые же'ртвуют ферзя'! Найди' ход. | As brancas sacrificam a dama! Ache o lance. | O cavalo é obrigado a capturar e larga a coluna d.
m 1n2kb1r/p4ppp/4q3/4p1B1/4P3/8/PPP2PPP/2KR4 w k - 0 17 | d1d8 | Мат в оди'н ход! | Mate em um! | A torre dá mate protegida pelo bispo de g5.
c Почему' э'та па'ртия ста'ла знамени'той? | Por que essa partida ficou famosa? | Morphy deu a dama e deu mate com o que sobrou | Durou seis horas => Durou menos que a ópera: 17 lances. | Terminou empatada => Terminou em mate.
`;

// Partidas ditadas: o app fala o lance, você move a peça.
export const partidas: { id: string; desde: string; titulo: string; pt: string; quem: string; lances: string }[] = [
  { id: 'g1', desde: 'a1u6', titulo: "Дура'цкий мат", pt: 'O mate mais rápido que existe', quem: 'Mate do louco', lances: 'f3 e5 g4 Qh4#' },
  { id: 'g2', desde: 'a1u6', titulo: "Де'тский мат", pt: 'O mate do pastor', quem: 'Mate do pastor', lances: 'e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#' },
  { id: 'g3', desde: 'a1u14', titulo: "Мат Лега'ля", pt: 'O mate de Légal', quem: 'De Légal, Paris, por volta de 1750', lances: 'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#' },
  { id: 'g4', desde: 'a1u14', titulo: "Па'ртия Гре'ко", pt: 'A partida de Greco', quem: 'Gioachino Greco, por volta de 1620', lances: 'e4 b6 d4 Bb7 Bd3 f5 exf5 Bxg2 Qh5+ g6 fxg6 Nf6 gxh7+ Nxh5 Bg6#' },
  { id: 'g5', desde: 'a2u6', titulo: "Ре'ти про'тив Тартако'вера", pt: 'Réti contra Tartakower', quem: 'Viena, 1910', lances: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Qd3 e5 dxe5 Qa5+ Bd2 Qxe5 O-O-O Nxe4 Qd8+ Kxd8 Bg5+ Kc7 Bd8#' },
  { id: 'g6', desde: 'a2u10', titulo: "О'перная па'ртия", pt: 'A partida da ópera', quem: 'Morphy contra o duque de Brunswick e o conde Isouard, Paris, 1858', lances: 'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#' },
  { id: 'g7', desde: 'b1u3', titulo: "Бессме'ртная па'ртия", pt: 'A partida imortal', quem: 'Anderssen contra Kieseritzky, Londres, 1851', lances: 'e4 e5 f4 exf4 Bc4 Qh4+ Kf1 b5 Bxb5 Nf6 Nf3 Qh6 d3 Nh5 Nh4 Qg5 Nf5 c6 g4 Nf6 Rg1 cxb5 h4 Qg6 h5 Qg5 Qf3 Ng8 Bxf4 Qf6 Nc3 Bc5 Nd5 Qxb2 Bd6 Bxg1 e5 Qxa1+ Ke2 Na6 Nxg7+ Kd8 Qf6+ Nxf6 Be7#' },
  { id: 'g8', desde: 'b1u14', titulo: "Вечнозелёная па'ртия", pt: 'A partida sempre-viva', quem: 'Anderssen contra Dufresne, Berlim, 1852', lances: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O d3 Qb3 Qf6 e5 Qg6 Re1 Nge7 Ba3 b5 Qxb5 Rb8 Qa4 Bb6 Nbd2 Bb7 Ne4 Qf5 Bxd3 Qh5 Nf6+ gxf6 exf6 Rg8 Rad1 Qxf3 Rxe7+ Nxe7 Qxd7+ Kxd7 Bf5+ Ke8 Bd7+ Kf8 Bxe7#' },
].map(p => ({ ...p, titulo: comCrase(p.titulo) }));

const COL: Record<string, string> = { a: 'а', b: 'бэ', c: 'цэ', d: 'дэ', e: 'е', f: 'эф', g: 'жэ', h: 'аш' };
const LIN = ['', 'оди`н', 'два', 'три', 'четы`ре', 'пять', 'шесть', 'семь', 'во`семь'];
export const PECA: Record<string, string> = { K: 'коро`ль', Q: 'ферзь', R: 'ладья`', B: 'слон', N: 'конь', P: 'пе`шка' };
export const PECA_PT: Record<string, string> = { K: 'rei', Q: 'dama', R: 'torre', B: 'bispo', N: 'cavalo', P: 'peão' };
export const casaRu = (c: string) => `${COL[c[0]]} ${LIN[+c[1]]}`;

/** Lê um lance em russo: "Nf3" vira "конь эф три". */
export function lanceRu(san: string): string {
  const fim = san.endsWith('#') ? ', мат' : san.endsWith('+') ? ', шах' : '';
  const s = san.replace(/[+#]$/, '');
  if (s === 'O-O') return 'коро`ткая рокиро`вка' + fim;
  if (s === 'O-O-O') return 'дли`нная рокиро`вка' + fim;
  const m = s.match(/^([KQRBN]?)([a-h]?)([1-8]?)(x?)([a-h][1-8])(?:=([QRBN]))?$/);
  if (!m) return s;
  const [, p, col, , x, casa, prom] = m;
  const quem = p ? [PECA[p], COL[col], LIN[+m[3]]].filter(Boolean).join(' ') : x ? COL[col] : '';
  return [quem, x ? 'бьёт на' : '', casaRu(casa)].filter(Boolean).join(' ') + (prom ? ', ' + PECA[prom] : '') + fim;
}
/** Notação das planilhas russas: "Nf3" vira "Кf3". */
export const notacaoRu = (san: string) => san.replace(/O/g, '0').replace(/^[KQRBN]/, p => ({ K: 'Кр', Q: 'Ф', R: 'Л', B: 'С', N: 'К' })[p]!).replace('x', ':').replace(/=([QRBN])/, (_, p: string) => ({ Q: 'Ф', R: 'Л', B: 'С', N: 'К' })[p]!);

export type PassoX =
  | { t: 'v'; ru: string; pt: string } | { t: 't'; pt: string } | { t: 'l'; ru: string; pt: string }
  | { t: 'a'; que: 'pecas' | 'casas'; n: number }
  | { t: 'p'; fen: string; casa: string; ru: string; pt: string }
  | { t: 'm'; fen: string; lances: string[]; peca?: string; ru: string; pt: string; porque?: string }
  | { t: 'c'; q: string; pt?: string; fen?: string; certa: string; erradas: { op: string; porque: string }[] };
export type LicaoX = { id: string; n: number; desde: string; titulo: string; pt: string; passos: PassoX[] };

let lidas: LicaoX[] | null = null;
export function licoesXadrez(): LicaoX[] {
  if (lidas) return lidas;
  lidas = [];
  let l: LicaoX;
  for (const crua of texto.split('\n')) {
    const s = comCrase(crua.trim());
    if (!s) continue;
    if (s[0] === '@') {
      const [cab, titulo, pt] = s.slice(1).split(' | ');
      const [id, desde] = cab.split(' ');
      l = { id, n: lidas.length + 1, desde, titulo, pt, passos: [] }; lidas.push(l); continue;
    }
    const c = s.slice(2).split(' | ').map(x => x.trim());
    if (s[0] === 'v') l!.passos.push({ t: 'v', ru: c[0], pt: c[1] });
    else if (s[0] === 't') l!.passos.push({ t: 't', pt: s.slice(2) });
    else if (s[0] === 'l') l!.passos.push({ t: 'l', ru: c[0], pt: c[1] });
    else if (s[0] === 'a') { const [que, n] = c[0].split(' '); l!.passos.push({ t: 'a', que: que as 'pecas', n: +n }); }
    else if (s[0] === 'p') l!.passos.push({ t: 'p', fen: c[0], casa: c[1], ru: c[2], pt: c[3] });
    else if (s[0] === 'm') l!.passos.push({ t: 'm', fen: c[0], lances: c[1][0] === '*' ? [] : c[1].split(','), peca: c[1][0] === '*' ? c[1][1] : undefined, ru: c[2], pt: c[3], porque: c[4] });
    else if (s[0] === 'c') {
      const fen = c[1].includes('/') ? c[1] : undefined;
      l!.passos.push({ t: 'c', q: c[0], pt: fen || c[1] === '-' ? undefined : c[1], fen, certa: c[2], erradas: c.slice(3).map(e => { const [op, porque] = e.split(' => '); return { op, porque }; }) });
    }
  }
  return lidas;
}
