import { comCrase } from '../metodo/ler';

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
#corpo
рука' = mão, braço = a human hand
нога' = pé, perna = a human foot
лицо' = rosto = a human face
глаз = olho = a human eye
`;
// O que o modelo pode ver e que não é palavra pra ensinar (evita chute quando não há objeto claro).
export const NADA = ['a blurry photo', 'a dark photo', 'a blank wall', 'the floor', 'the ceiling', 'an empty room', 'a screenshot of text'];

export type Coisa = { ru: string; pt: string; en: string[]; grupo: string };
export const COISAS: Coisa[] = [];
{
  let grupo = '';
  for (const crua of texto.trim().split('\n')) {
    const l = comCrase(crua.trim());
    if (l[0] === '#') { grupo = l.slice(1); continue; }
    const [ru, pt, en] = l.split(' = ');
    COISAS.push({ ru, pt, en: en.split('|'), grupo });
  }
}

// Caça ao tesouro: um pedido em russo, um grupo de palavras e quantas achar.
export type Caca = { id: string; desde: string; ru: string; pt: string; n: number; grupos?: string[]; palavras?: string[]; cor?: string };
export const cacas: Caca[] = ([
  ['c1', 'a1u7', "Найди' три ве'щи из ку'хни.", 'Ache três coisas da cozinha.', 3, 'cozinha'],
  ['c2', 'a1u7', "Найди' пять проду'ктов.", 'Ache cinco alimentos.', 5, 'comida'],
  ['c3', 'a1u8', "Найди' пять веще'й в ко'мнате.", 'Ache cinco coisas do quarto.', 5, 'quarto'],
  ['c4', 'a1u10', "Найди' что'-нибудь кра'сное.", 'Ache alguma coisa vermelha.', 1, '*vermelho'],
  ['c5', 'a1u10', "Найди' что'-нибудь си'нее.", 'Ache alguma coisa azul.', 1, '*azul'],
  ['c6', 'a1u10', "Найди' что'-нибудь зелёное.", 'Ache alguma coisa verde.', 1, '*verde'],
  ['c7', 'a1u13', "Найди' пять веще'й из ку'хни.", 'Ache cinco coisas da cozinha.', 5, 'cozinha'],
  ['c8', 'a1u17', "Найди' три ве'щи, кото'рые мо'жно наде'ть.", 'Ache três coisas de vestir.', 3, 'roupa'],
  ['c9', 'a1u21', "Найди' три ве'щи в ва'нной.", 'Ache três coisas do banheiro.', 3, 'banheiro'],
  ['c10', 'a2u7', "Найди' четы'ре ве'щи для учёбы.", 'Ache quatro coisas de estudo.', 4, 'estudo'],
  ['c11', 'a2u9', "Вы'йди на у'лицу и найди' четы'ре ве'щи.", 'Vá pra rua e ache quatro coisas.', 4, 'rua'],
  ['c12', 'a2u14', "Найди' пять веще'й из шка'фа.", 'Ache cinco coisas do armário.', 5, 'roupa'],
  ['c13', 'b1u11', "Найди' четы'ре прибо'ра, кото'рые рабо'тают от электри'чества.", 'Ache quatro aparelhos que funcionam com eletricidade.', 4, 'eletronicos'],
  ['c14', 'b1u17', "Найди' на приро'де пять веще'й, кото'рые сде'лал не челове'к.", 'Ache na natureza cinco coisas que não foram feitas pelo homem.', 5, 'natureza animais'],
  ['c15', 'b2u15', "Собери' здоро'вый обе'д из четырёх проду'ктов.", 'Monte um almoço saudável com quatro alimentos.', 4, '=я`блоко,бана`н,апельси`н,лимо`н,виногра`д,клубни`ка,помидо`р,огуре`ц,карто`шка,морко`вь,лук,яйцо`,мя`со,ры`ба,рис,суп,сала`т,молоко`,вода`'],
] as [string, string, string, string, number, string][]).map(([id, desde, ru, pt, n, g]) => ({
  id, desde, ru: comCrase(ru), pt, n,
  ...(g[0] === '*' ? { cor: g.slice(1) } : g[0] === '=' ? { palavras: g.slice(1).split(',') } : { grupos: g.split(' ') }),
}));
