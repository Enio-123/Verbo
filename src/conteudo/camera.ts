import { ingles, porLingua } from '../lingua';
import { comCrase } from '../metodo/ler';
import { CACAS_EN, NOMES_EN } from './ingles/camera';

// O que a câmera reconhece. A foto não sai do celular: um modelo dentro do app compara a imagem
// com estas palavras. Colunas: russo = português = descrição em inglês que o modelo usa (a|b = variações)
const texto = `
#cozinha
ча'шка = xícara = a cup|a mug
стака'н = copo = a drinking glass
таре'лка = prato = a plate|a dish plate
ло'жка = colher = a spoon
ви'лка = garfo = a fork
нож = faca = a kitchen knife
ча'йник = chaleira, bule = a kettle|a teapot
кастрю'ля = panela = a cooking pot
сковорода' = frigideira = a frying pan
буты'лка = garrafa = a bottle
холоди'льник = geladeira = a refrigerator
плита' = fogão = a kitchen stove
микроволно'вка = micro-ondas = a microwave oven
ра'ковина = pia = a kitchen sink|a bathroom sink
соль = sal = a salt shaker
салфе'тка = guardanapo = a paper napkin
духо'вка = forno = an oven
ми'ска = tigela = a bowl
бока'л = taça = a wine glass
бле'ндер = liquidificador = a blender
то'стер = torradeira = a toaster
ба'нка = pote, lata = a glass jar|a tin can
гу'бка = esponja = a kitchen sponge
разде'лочная доска' = tábua de corte = a wooden cutting board
спи'чки = fósforos = a box of matches|matches
свеча' = vela = a candle
му'сорное ведро' = lixeira = a trash can
подно'с = bandeja = a serving tray
кофева'рка = cafeteira = a coffee maker
тёрка = ralador = a cheese grater
#comida
я'блоко = maçã = an apple
бана'н = banana = a banana
апельси'н = laranja = an orange fruit
лимо'н = limão = a lemon
виногра'д = uva = grapes
клубни'ка = morango = strawberries
помидо'р = tomate = a tomato
огуре'ц = pepino = a cucumber
карто'шка = batata = potatoes
морко'вь = cenoura = a carrot
лук = cebola = an onion
хлеб = pão = bread
сыр = queijo = cheese
яйцо' = ovo = an egg
мя'со = carne = raw meat|a steak
ры'ба = peixe = a fish
рис = arroz = a bowl of rice
суп = sopa = a bowl of soup
сала'т = salada = a salad
пи'цца = pizza = a pizza
торт = bolo = a cake
пече'нье = biscoito = cookies
шокола'д = chocolate = a chocolate bar
моро'женое = sorvete = ice cream
ко'фе = café = a cup of coffee
чай = chá = a cup of tea|a tea bag
молоко' = leite = a milk carton|a glass of milk
вода' = água = a glass of water|a water bottle
арбу'з = melancia = a watermelon
анана'с = abacaxi = a pineapple
ма'нго = manga = a mango
гру'ша = pera = a pear
пе'рсик = pêssego = a peach
авока'до = abacate = an avocado
коко'с = coco = a coconut
кукуру'за = milho = corn on the cob
чесно'к = alho = garlic
пе'рец = pimentão = a bell pepper
ты'ква = abóbora = a pumpkin
капу'ста = repolho = a cabbage
бро'кколи = brócolis = broccoli
гриб = cogumelo = a mushroom
фасо'ль = feijão = a bowl of beans
макаро'ны = macarrão = spaghetti|a plate of pasta
га'мбургер = hambúrguer = a hamburger
бутербро'д = sanduíche = a sandwich
карто'шка фри = batata frita = french fries
соси'ска = salsicha = a sausage|a hot dog
по'нчик = donut, rosquinha = a donut
блины' = panquecas = pancakes
конфе'та = bala, bombom = candy
йо'гурт = iogurte = a cup of yogurt
ма'сло = manteiga = a stick of butter
сок = suco = a glass of juice
мёд = mel = a jar of honey
попко'рн = pipoca = popcorn
оре'хи = castanhas, nozes = nuts
#quarto
крова'ть = cama = a bed
поду'шка = travesseiro = a pillow
одея'ло = cobertor = a blanket
шкаф = armário = a wardrobe|a closet
ла'мпа = luminária = a lamp
зе'ркало = espelho = a mirror
окно' = janela = a window
дверь = porta = a door
занаве'ска = cortina = curtains
ковёр = tapete = a rug|a carpet
стул = cadeira = a chair
стол = mesa = a table|a desk
дива'н = sofá = a sofa
по'лка = prateleira = a shelf
часы' = relógio = a wall clock|a wristwatch
буди'льник = despertador = an alarm clock
карти'на = quadro = a painting on a wall|a framed picture
игру'шка = brinquedo = a toy
вентиля'тор = ventilador = an electric fan
ва'за = vaso de flores = a vase
коро'бка = caixa = a cardboard box
ведро' = balde = a bucket
метла' = vassoura = a broom
шва'бра = esfregão = a mop
утю'г = ferro de passar = a clothes iron
пылесо'с = aspirador de pó = a vacuum cleaner
стира'льная маши'на = máquina de lavar = a washing machine
кондиционе'р = ar-condicionado = an air conditioner on a wall
ле'стница = escada = stairs|a ladder
табуре'тка = banquinho = a stool
кре'сло = poltrona = an armchair
комо'д = cômoda = a chest of drawers
ве'шалка = cabide = a clothes hanger
ку'кла = boneca = a doll
плю'шевый ми'шка = urso de pelúcia = a teddy bear
возду'шный ша'рик = balão = a balloon
ёлка = árvore de Natal = a christmas tree
календа'рь = calendário = a calendar
корзи'на = cesto = a wicker basket
замо'к = cadeado = a padlock
лю'стра = lustre = a chandelier|a ceiling lamp
ла'мпочка = lâmpada = a light bulb
#banheiro
мы'ло = sabonete = a bar of soap
полоте'нце = toalha = a towel
зубна'я щётка = escova de dentes = a toothbrush
зубна'я па'ста = pasta de dente = a tube of toothpaste
шампу'нь = xampu = a shampoo bottle
расчёска = pente = a comb|a hairbrush
душ = chuveiro = a shower head
унита'з = vaso sanitário = a toilet
туале'тная бума'га = papel higiênico = a roll of toilet paper
ва'нна = banheira = a bathtub
фен = secador de cabelo = a hair dryer
бри'тва = barbeador = a razor
духи' = perfume = a perfume bottle
пома'да = batom = a lipstick
крем = creme = a jar of face cream
кран = torneira = a water faucet
лека'рство = remédio = pills|a medicine box
пла'стырь = curativo = an adhesive bandage
ма'ска = máscara = a face mask
#estudo
кни'га = livro = a book
тетра'дь = caderno = a notebook
ру'чка = caneta = a pen
каранда'ш = lápis = a pencil
бума'га = papel = a sheet of paper
но'жницы = tesoura = scissors
рюкза'к = mochila = a backpack
ла'стик = borracha = an eraser
лине'йка = régua = a ruler
ключ = chave = a key
су'мка = bolsa = a handbag
кошелёк = carteira = a wallet
де'ньги = dinheiro = money banknotes|coins
очки' = óculos = eyeglasses
зонт = guarda-chuva = an umbrella
ша'хматы = xadrez = a chess board|chess pieces
мяч = bola = a ball
гита'ра = violão = a guitar
калькуля'тор = calculadora = a calculator
газе'та = jornal = a newspaper
журна'л = revista = a magazine
ка'рта = mapa = a map
гло'бус = globo = a globe
скотч = fita adesiva = a roll of adhesive tape
клей = cola = a glue stick|a bottle of glue
скре'пка = clipe de papel = paper clips
сте'плер = grampeador = a stapler
па'пка = pasta = a file folder
доска' = lousa = a blackboard|a whiteboard
кра'ски = tintas = a paint palette
ки'сточка = pincel = a paintbrush
ма'ркер = marcador = a marker pen
конве'рт = envelope = an envelope
#eletronicos
телефо'н = celular = a smartphone
компью'тер = computador = a desktop computer
ноутбу'к = notebook = a laptop
клавиату'ра = teclado = a computer keyboard
мышь = mouse, rato = a computer mouse
экра'н = tela = a computer monitor
телеви'зор = televisão = a television
нау'шники = fone de ouvido = headphones|earbuds
пульт = controle remoto = a remote control
геймпа'д = controle de videogame = a game controller
ка'мера = câmera = a camera
заря'дка = carregador = a phone charger|a charging cable
розе'тка = tomada = an electrical outlet
планше'т = tablet = a tablet computer
при'нтер = impressora = a printer
коло'нка = caixa de som = a loudspeaker
ра'дио = rádio = a radio
фле'шка = pendrive = a usb flash drive
удлини'тель = extensão, régua de tomada = a power strip
дрон = drone = a drone
ро'бот = robô = a robot
веб-ка'мера = webcam = a webcam
#roupa
футбо'лка = camiseta = a t-shirt
руба'шка = camisa = a dress shirt
брю'ки = calça = trousers
джи'нсы = calça jeans = jeans
шо'рты = bermuda = shorts
пла'тье = vestido = a dress
ку'ртка = jaqueta = a jacket
сви'тер = suéter = a sweater
носки' = meias = socks
кроссо'вки = tênis = sneakers
ту'фли = sapatos = leather shoes
ша'пка = gorro = a beanie hat
ке'пка = boné = a baseball cap
кольцо' = anel = a ring on a finger
шлёпанцы = chinelo = flip-flops|slippers
боти'нки = botas = boots
реме'нь = cinto = a belt
га'лстук = gravata = a necktie
перча'тки = luvas = gloves
шарф = cachecol = a scarf
ю'бка = saia = a skirt
шля'па = chapéu = a brimmed hat
пальто' = casaco = a long coat
костю'м = terno = a suit
пижа'ма = pijama = pajamas
чемода'н = mala = a suitcase
со'лнечные очки' = óculos de sol = sunglasses
се'рьги = brincos = earrings
ожере'лье = colar = a necklace
брасле'т = pulseira = a bracelet
#rua
маши'на = carro = a car
авто'бус = ônibus = a bus
велосипе'д = bicicleta = a bicycle
мотоци'кл = moto = a motorcycle
дом = casa = a house
зда'ние = prédio = a tall building
у'лица = rua = a street
магази'н = loja = a storefront
светофо'р = semáforo = a traffic light
мост = ponte = a bridge
скаме'йка = banco de sentar = a park bench
фона'рь = poste de luz = a street lamp
грузови'к = caminhão = a truck
по'езд = trem = a train
самолёт = avião = an airplane
ло'дка = barco = a boat
вертолёт = helicóptero = a helicopter
такси' = táxi = a taxi cab
самока'т = patinete = a kick scooter
доро'жный знак = placa de trânsito = a road sign|a stop sign
це'рковь = igreja = a church
фонта'н = chafariz = a water fountain
бассе'йн = piscina = a swimming pool
забо'р = cerca = a fence
воро'та = portão = a gate
флаг = bandeira = a flag
па'мятник = estátua, monumento = a statue
де'тская площа'дка = parquinho = a playground
колесо' = roda = a car wheel
теле'жка = carrinho de compras = a shopping cart
#natureza
де'рево = árvore = a tree
цвето'к = flor = a flower
трава' = grama = green grass
лист = folha = a leaf
ка'мень = pedra = a stone
не'бо = céu = the sky
о'блако = nuvem = a cloud
со'лнце = sol = the sun
луна' = lua = the moon
мо'ре = mar = the sea
песо'к = areia = sand on a beach
расте'ние = planta = a potted plant
гора' = montanha = a mountain
река' = rio = a river
о'зеро = lago = a lake
лес = floresta = a forest
снег = neve = snow on the ground
ого'нь = fogo = a fire with flames
ро'за = rosa = a rose
подсо'лнух = girassol = a sunflower
ка'ктус = cacto = a cactus
па'льма = palmeira = a palm tree
ра'дуга = arco-íris = a rainbow
раку'шка = concha = a seashell
зака'т = pôr do sol = a sunset
#animais
соба'ка = cachorro = a dog
ко'шка = gato = a cat
пти'ца = pássaro = a bird
ло'шадь = cavalo = a horse
коро'ва = vaca = a cow
ку'рица = galinha = a chicken
ба'бочка = borboleta = a butterfly
пау'к = aranha = a spider
мураве'й = formiga = an ant
го'лубь = pombo = a pigeon
у'тка = pato = a duck
свинья' = porco = a pig
овца' = ovelha = a sheep
коза' = cabra = a goat
кро'лик = coelho = a rabbit
кры'са = rato = a rat
хомя'к = hamster = a hamster
черепа'ха = tartaruga = a turtle
змея' = cobra = a snake
лягу'шка = sapo = a frog
пчела' = abelha = a bee
му'ха = mosca = a housefly
кома'р = mosquito = a mosquito
тарака'н = barata = a cockroach
я'щерица = lagarto, lagartixa = a lizard
попуга'й = papagaio = a parrot
обезья'на = macaco = a monkey
слон = elefante = an elephant
лев = leão = a lion
тигр = tigre = a tiger
медве'дь = urso = a bear
жира'ф = girafa = a giraffe
зе'бра = zebra = a zebra
волк = lobo = a wolf
лиса' = raposa = a fox
дельфи'н = golfinho = a dolphin
аку'ла = tubarão = a shark
краб = caranguejo = a crab
#corpo
рука' = mão, braço = a human hand
нога' = pé, perna = a human foot
лицо' = rosto = a human face
глаз = olho = a human eye
у'хо = orelha = a human ear
нос = nariz = a human nose
рот = boca = a human mouth
зу'бы = dentes = human teeth
во'лосы = cabelo = human hair
па'лец = dedo = a finger
челове'к = pessoa = a person
#brincar
пода'рок = presente = a gift box
ка'рты = baralho = playing cards
ку'бик = dado = a dice
пазл = quebra-cabeça = a jigsaw puzzle
раке'тка = raquete = a tennis racket|a table tennis paddle
скейтбо'рд = skate = a skateboard
ро'лики = patins = roller skates
ганте'ль = halter = a dumbbell
пиани'но = piano = a piano
бараба'н = tambor = a drum
скри'пка = violino = a violin
микрофо'н = microfone = a microphone
#ferramentas
молото'к = martelo = a hammer
отвёртка = chave de fenda = a screwdriver
дрель = furadeira = a power drill
пила' = serrote = a hand saw
гвоздь = prego = metal nails
га'ечный ключ = chave de boca = a wrench
верёвка = corda = a rope
фона'рик = lanterna = a flashlight
лопа'та = pá = a shovel
шлем = capacete = a helmet
батаре'йка = pilha = batteries
`;
// O que o modelo pode ver e que o app não ensina. Sem estas descrições ele chutaria a palavra mais parecida.
export const NADA = [
  'a blurry photo', 'a dark photo', 'a blank wall', 'the floor', 'the ceiling', 'an empty room', 'a screenshot of text', 'a texture pattern',
  'sticky notes', 'a push pin', 'a clipboard', 'an exit sign', 'a fire hydrant', 'a parking meter', 'a surfboard', 'a kite', 'a frisbee', 'a baseball glove', 'skis',
  'a cigarette lighter', 'a weapon', 'an identity card', 'a barcode', 'a sewing machine', 'a stroller', 'a zipper', 'a tattoo',
];

export type Genero = 'm' | 'f' | 'n' | 'p';
export type Artigo = 'a' | 'an' | 'some' | 'the';
/** dono: «Моя` ча`шка.» para o que é de casa; «Кака`я соба`ка!» para o que está no mundo. Treina o mesmo final. No inglês quem treina é a palavrinha da frente. */
export type Coisa = { ru: string; pt: string; en: string[]; grupo: string; gen: Genero; dono: boolean; frase: string; art?: Artigo; plural?: boolean };
// Palavras em que a última letra não conta o gênero.
const MOLE_F = 'соль кровать морковь дверь лошадь мышь дрель гантель фасоль тетрадь церковь'.split(' '), FIXO: Record<string, Genero> = { ворота: 'p', кофе: 'm', такси: 'n', брокколи: 'f', 'картошка фри': 'f', 'плюшевый мишка': 'm' };
export function genero(ru: string): Genero {
  const w = ru.replace(/`/g, ''), f = w[w.length - 1];
  return FIXO[w] ?? (MOLE_F.includes(w) ? 'f' : 'ая'.includes(f) ? 'f' : 'оеё'.includes(f) ? 'n' : 'ыи'.includes(f) ? 'p' : 'm');
}
export const MEU: Record<Genero, string> = { m: 'мой', f: 'моя`', n: 'моё', p: 'мои`' };
export const QUE: Record<Genero, string> = { m: 'како`й', f: 'кака`я', n: 'како`е', p: 'каки`е' };
const DO_MUNDO = ['rua', 'natureza', 'animais'];
const grande = (t: string) => t[0].toUpperCase() + t.slice(1);
/** O que o modelo reconhece, na ordem que src/olho.ts usa. */
const COISAS: Coisa[] = [];
{
  let grupo = '';
  for (const crua of texto.trim().split('\n')) {
    const l = comCrase(crua.trim());
    if (l[0] === '#') { grupo = l.slice(1); continue; }
    const [ru, pt, en] = l.split(' = '), gen = genero(ru), dono = !DO_MUNDO.includes(grupo);
    COISAS.push({ ru, pt, en: en.split('|'), grupo, gen, dono, frase: dono ? `${grande(MEU[gen])} ${ru}.` : `${grande(QUE[gen])} ${ru}!` });
  }
}
/** Para cada coisa do modelo, o nome americano de cada descrição dela. */
const EM_INGLES: Coisa[][] = NOMES_EN.trim().split(/\n#/).flatMap(b => b.replace(/^#?\w+\n/, '').split(/,\s*|\n/)).map((l, i) => {
  const nomes = l.split('|').map((x): Coisa => {
    const [n, pt] = x.split('='), tipo = n.slice(-1), ru = n.replace(/[~+*]$/, ''), dela = COISAS[i];
    const art: Artigo = '~+'.includes(tipo) ? 'some' : tipo === '*' ? 'the' : /^[aeiou]/i.test(ru) ? 'an' : 'a';
    return { ru, pt, en: dela.en, grupo: dela.grupo, gen: 'm', dono: dela.dono, art, plural: tipo === '+', frase: `I see ${art} ${ru}.` };
  });
  return COISAS[i].en.map((_, k) => nomes[Math.min(k, nomes.length - 1)]);
});
/** Tudo que a câmera sabe dizer na língua de agora. */
export const coisas = porLingua(() => (ingles() ? [...new Set(EM_INGLES.flat())] : COISAS));
/** A coisa número `i` do modelo, vista pela descrição `k` dela. */
export const coisaVista = (i: number, k: number): Coisa => (ingles() ? EM_INGLES[i][k] ?? EM_INGLES[i][0] : COISAS[i]);
export const quantasNoModelo = COISAS.length;

/** Nome de cada grupo na tela. */
export const GRUPOS: Record<string, string> = { cozinha: 'Cozinha', comida: 'Comida', quarto: 'Casa', banheiro: 'Banheiro', estudo: 'Estudo', brincar: 'Brincar e tocar', ferramentas: 'Ferramentas', eletronicos: 'Eletrônicos', roupa: 'Roupa', rua: 'Rua', natureza: 'Natureza', animais: 'Animais', corpo: 'Corpo' };

// Caça ao tesouro: um pedido na língua estudada, um grupo de palavras e quantas achar.
export type Caca = { id: string; desde: string; ru: string; pt: string; n: number; grupos: string[]; palavras: string[]; fora: string[]; cor?: string };
/** «grupo grupo =palavra,palavra -palavra» ou «*cor» */
function serve(g: string): Pick<Caca, 'grupos' | 'palavras' | 'fora' | 'cor'> {
  const [antes, fora = ''] = g.split(/ ?-(?=\S)/), [gs, ps = ''] = antes.split('=');
  return g[0] === '*' ? { grupos: [], palavras: [], fora: [], cor: g.slice(1) } : { grupos: gs.split(' ').filter(Boolean), palavras: ps.split(',').filter(Boolean), fora: fora.split(',').filter(Boolean) };
}
const CACAS_RU: Caca[] = ([
  ['c1', 'a1u7', "Найди' три ве'щи из ку'хни.", 'Ache três coisas da cozinha.', 3, 'cozinha'],
  ['c2', 'a1u7', "Найди' пять проду'ктов.", 'Ache cinco alimentos.', 5, 'comida'],
  ['c3', 'a1u8', "Найди' пять веще'й в ко'мнате.", 'Ache cinco coisas do quarto.', 5, 'quarto'],
  ['c4', 'a1u10', "Найди' что'-нибудь кра'сное.", 'Ache alguma coisa vermelha.', 1, '*vermelho'],
  ['c5', 'a1u10', "Найди' что'-нибудь си'нее.", 'Ache alguma coisa azul.', 1, '*azul'],
  ['c6', 'a1u10', "Найди' что'-нибудь зелёное.", 'Ache alguma coisa verde.', 1, '*verde'],
  ['c7', 'a1u13', "Найди' пять веще'й из ку'хни.", 'Ache cinco coisas da cozinha.', 5, 'cozinha'],
  ['c8', 'a1u17', "Найди' три ве'щи, кото'рые мо'жно наде'ть.", 'Ache três coisas de vestir.', 3, 'roupa -чемода`н'],
  ['c9', 'a1u21', "Найди' три ве'щи в ва'нной.", 'Ache três coisas do banheiro.', 3, 'banheiro'],
  ['c10', 'a2u7', "Найди' четы'ре ве'щи для учёбы.", 'Ache quatro coisas de estudo.', 4, 'estudo'],
  ['c11', 'a2u9', "Вы'йди на у'лицу и найди' четы'ре ве'щи.", 'Vá pra rua e ache quatro coisas.', 4, 'rua'],
  ['c12', 'a2u14', "Найди' пять веще'й из шка'фа.", 'Ache cinco coisas do armário.', 5, 'roupa'],
  ['c13', 'b1u11', "Найди' четы'ре прибо'ра, кото'рые рабо'тают от электри'чества.", 'Ache quatro aparelhos que funcionam com eletricidade.', 4, 'eletronicos'],
  ['c14', 'b1u17', "Найди' на приро'де пять веще'й, кото'рые сде'лал не челове'к.", 'Ache na natureza cinco coisas que não foram feitas pelo homem.', 5, 'natureza animais'],
  ['c15', 'b2u15', "Собери' здоро'вый обе'д из четырёх проду'ктов.", 'Monte um almoço saudável com quatro alimentos.', 4, '=я`блоко,бана`н,апельси`н,лимо`н,виногра`д,клубни`ка,помидо`р,огуре`ц,карто`шка,морко`вь,лук,яйцо`,мя`со,ры`ба,рис,суп,сала`т,молоко`,вода`'],
] as [string, string, string, string, number, string][]).map(([id, desde, ru, pt, n, g]) => ({
  id, desde, ru: comCrase(ru), pt, n, ...serve(g),
}));
export const cacas = porLingua(() => (ingles() ? CACAS_EN.trim().split('\n').map((l): Caca => {
  const [cab, ru, pt, n, g] = l.split(' | '), [id, desde] = cab.split(' ');
  return { id, desde, ru, pt, n: +n, ...serve(g) };
}) : CACAS_RU));
