// Os nomes americanos do que a câmera reconhece, na mesma ordem e nos mesmos grupos de ../camera.ts.
// Onde o inglês separa o que o português junta (clock e watch, stairs e ladder), o segundo nome acompanha a segunda descrição do modelo.
// No fim do nome: ~ não se conta, + é plural, * só existe um. Sem nada, é uma coisa que se conta.
export const NOMES_EN = `
#cozinha
cup=xícara|mug=caneca, glass=copo, plate=prato, spoon=colher, fork=garfo, knife=faca, kettle=chaleira|teapot=bule, pot=panela, frying pan=frigideira, bottle=garrafa
fridge=geladeira, stove=fogão, microwave=micro-ondas, sink=pia, salt~=sal, napkin=guardanapo, oven=forno, bowl=tigela, goblet=taça, blender=liquidificador
toaster=torradeira, jar=pote|can=lata, sponge=esponja, cutting board=tábua de corte, matches+=fósforos, candle=vela, trash can=lixeira, tray=bandeja, coffee maker=cafeteira, grater=ralador
#comida
apple=maçã, banana=banana, orange=laranja, lemon=limão, grapes+=uvas, strawberry=morango, tomato=tomate, cucumber=pepino, potato=batata, carrot=cenoura
onion=cebola, bread~=pão, cheese~=queijo, egg=ovo, meat~=carne|steak=bife, fish=peixe, rice~=arroz, soup~=sopa, salad=salada, pizza=pizza
cake=bolo, cookie=biscoito, chocolate~=chocolate, ice cream~=sorvete, coffee~=café, tea~=chá|tea bag=saquinho de chá, milk~=leite, water~=água, watermelon=melancia, pineapple=abacaxi
mango=manga, pear=pera, peach=pêssego, avocado=abacate, coconut=coco, corn~=milho, garlic~=alho, bell pepper=pimentão, pumpkin=abóbora, cabbage=repolho
broccoli~=brócolis, mushroom=cogumelo, beans+=feijão, pasta~=macarrão, hamburger=hambúrguer, sandwich=sanduíche, fries+=batata frita, sausage=salsicha|hot dog=cachorro-quente, donut=rosquinha, pancakes+=panquecas
candy~=bala, yogurt~=iogurte, butter~=manteiga, juice~=suco, honey~=mel, popcorn~=pipoca, nuts+=castanhas
#quarto
bed=cama, pillow=travesseiro, blanket=cobertor, closet=armário, lamp=luminária, mirror=espelho, window=janela, door=porta, curtains+=cortinas, rug=tapete
chair=cadeira, table=mesa|desk=escrivaninha, sofa=sofá, shelf=prateleira, clock=relógio de parede|watch=relógio de pulso, alarm clock=despertador, picture=quadro, toy=brinquedo, fan=ventilador, vase=vaso de flores
box=caixa, bucket=balde, broom=vassoura, mop=esfregão, iron=ferro de passar, vacuum cleaner=aspirador de pó, washing machine=máquina de lavar, air conditioner=ar-condicionado, stairs+=escada da casa|ladder=escada de mão, stool=banquinho
armchair=poltrona, dresser=cômoda, hanger=cabide, doll=boneca, teddy bear=urso de pelúcia, balloon=balão, Christmas tree=árvore de Natal, calendar=calendário, basket=cesto, padlock=cadeado
chandelier=lustre|ceiling light=luz do teto, light bulb=lâmpada
#banheiro
soap~=sabonete, towel=toalha, toothbrush=escova de dentes, toothpaste~=pasta de dente, shampoo~=xampu, comb=pente|hairbrush=escova de cabelo, shower=chuveiro, toilet=vaso sanitário, toilet paper~=papel higiênico, bathtub=banheira
hair dryer=secador de cabelo, razor=barbeador, perfume~=perfume, lipstick=batom, cream~=creme, faucet=torneira, pills+=comprimidos|medicine~=remédio, bandage=curativo, mask=máscara
#estudo
book=livro, notebook=caderno, pen=caneta, pencil=lápis, paper~=papel, scissors+=tesoura, backpack=mochila, eraser=borracha, ruler=régua, key=chave
purse=bolsa, wallet=carteira, money~=dinheiro|coins+=moedas, glasses+=óculos, umbrella=guarda-chuva, chessboard=tabuleiro de xadrez|chess pieces+=peças de xadrez, ball=bola, guitar=violão, calculator=calculadora, newspaper=jornal
magazine=revista, map=mapa, globe=globo, tape~=fita adesiva, glue~=cola, paper clip=clipe de papel, stapler=grampeador, folder=pasta, blackboard=quadro-negro|whiteboard=quadro branco, paint~=tinta
paintbrush=pincel, marker=marcador, envelope=envelope
#eletronicos
cell phone=celular, computer=computador, laptop=notebook, keyboard=teclado, mouse=mouse, screen=tela, TV=televisão, headphones+=fone de ouvido|earbuds+=fones de botão, remote control=controle remoto, game controller=controle de videogame
camera=câmera, charger=carregador|cable=cabo, outlet=tomada, tablet=tablet, printer=impressora, speaker=caixa de som, radio=rádio, flash drive=pendrive, power strip=régua de tomada, drone=drone
robot=robô, webcam=webcam
#roupa
T-shirt=camiseta, shirt=camisa, pants+=calça, jeans+=calça jeans, shorts+=bermuda, dress=vestido, jacket=jaqueta, sweater=suéter, socks+=meias, sneakers+=tênis
shoes+=sapatos, beanie=gorro, cap=boné, ring=anel, flip-flops+=chinelo|slippers+=pantufas, boots+=botas, belt=cinto, tie=gravata, gloves+=luvas, scarf=cachecol
skirt=saia, hat=chapéu, coat=casaco, suit=terno, pajamas+=pijama, suitcase=mala, sunglasses+=óculos de sol, earrings+=brincos, necklace=colar, bracelet=pulseira
#rua
car=carro, bus=ônibus, bike=bicicleta, motorcycle=moto, house=casa, building=prédio, street=rua, store=loja, traffic light=semáforo, bridge=ponte
bench=banco de sentar, street light=poste de luz, truck=caminhão, train=trem, plane=avião, boat=barco, helicopter=helicóptero, taxi=táxi, scooter=patinete, sign=placa|stop sign=placa de pare
church=igreja, fountain=chafariz, pool=piscina, fence=cerca, gate=portão, flag=bandeira, statue=estátua, playground=parquinho, wheel=roda, shopping cart=carrinho de compras
#natureza
tree=árvore, flower=flor, grass~=grama, leaf=folha, rock=pedra, sky*=céu, cloud=nuvem, sun*=sol, moon*=lua, ocean*=mar
sand~=areia, plant=planta, mountain=montanha, river=rio, lake=lago, forest=floresta, snow~=neve, fire=fogo, rose=rosa, sunflower=girassol
cactus=cacto, palm tree=palmeira, rainbow=arco-íris, shell=concha, sunset=pôr do sol
#animais
dog=cachorro, cat=gato, bird=pássaro, horse=cavalo, cow=vaca, chicken=galinha, butterfly=borboleta, spider=aranha, ant=formiga, pigeon=pombo
duck=pato, pig=porco, sheep=ovelha, goat=cabra, rabbit=coelho, rat=rato, hamster=hamster, turtle=tartaruga, snake=cobra, frog=sapo
bee=abelha, fly=mosca, mosquito=mosquito, cockroach=barata, lizard=lagartixa, parrot=papagaio, monkey=macaco, elephant=elefante, lion=leão, tiger=tigre
bear=urso, giraffe=girafa, zebra=zebra, wolf=lobo, fox=raposa, dolphin=golfinho, shark=tubarão, crab=caranguejo
#corpo
hand=mão, foot=pé, face=rosto, eye=olho, ear=orelha, nose=nariz, mouth=boca, teeth+=dentes, hair~=cabelo, finger=dedo, person=pessoa
#brincar
gift=presente, cards+=baralho, dice+=dados, puzzle=quebra-cabeça, tennis racket=raquete de tênis|paddle=raquete de pingue-pongue, skateboard=skate, roller skates+=patins, dumbbell=halter, piano=piano, drum=tambor
violin=violino, microphone=microfone
#ferramentas
hammer=martelo, screwdriver=chave de fenda, drill=furadeira, saw=serrote, nails+=pregos, wrench=chave de boca, rope=corda, flashlight=lanterna, shovel=pá, helmet=capacete, battery=pilha
`;

// Caça ao tesouro: parada em que abre | pedido | português | quantas | o que serve
// O que serve: nomes de grupo, *cor, =palavras. Um -palavra tira do grupo o que não vale ali.
export const CACAS_EN = `
e-c1 e-a1u5 | Find three things for school. | Ache três coisas de escola. | 3 | =book,notebook,pen,pencil,paper,scissors,backpack,eraser,ruler,calculator,map,globe,tape,glue,paper clip,stapler,folder,blackboard,whiteboard,marker,envelope,paint,paintbrush,laptop,computer,tablet,desk,chair
e-c2 e-a1u7 | Find five things to eat or drink. | Ache cinco coisas de comer ou beber. | 5 | comida
e-c3 e-a1u13 | Find four things in the kitchen. | Ache quatro coisas na cozinha. | 4 | cozinha comida
e-c4 e-a1u13 | Find five things in your bedroom. | Ache cinco coisas no seu quarto. | 5 | quarto roupa estudo eletronicos brincar
e-c5 e-a1u14 | Go outside and find four things on the street. | Vá pra rua e ache quatro coisas. | 4 | rua natureza animais
e-c6 e-a1u18 | Find something red. | Ache alguma coisa vermelha. | 1 | *vermelho
e-c7 e-a1u18 | Find something blue. | Ache alguma coisa azul. | 1 | *azul
e-c8 e-a1u18 | Find something green. | Ache alguma coisa verde. | 1 | *verde
e-c9 e-a1u18 | Find three things you can wear. | Ache três coisas de vestir. | 3 | roupa =glasses,watch,mask,headphones,helmet -suitcase
e-c10 e-a2u1 | Pack your suitcase! Find five things to take. | Faça a mala! Ache cinco coisas pra levar. | 5 | roupa =towel,toothbrush,toothpaste,shampoo,soap,comb,hairbrush,hair dryer,razor,perfume,lipstick,cream,medicine,pills,book,umbrella,wallet,money,map,camera,cell phone,charger,cable,headphones,earbuds,laptop,tablet,watch,pillow,blanket,toy,teddy bear,cards,mask,glasses,backpack,purse -suitcase
e-c11 e-a2u7 | Make a healthy lunch with four kinds of food. | Monte um almoço saudável com quatro alimentos. | 4 | =apple,banana,orange,lemon,grapes,strawberry,tomato,cucumber,potato,carrot,onion,egg,meat,steak,fish,rice,soup,salad,milk,water,watermelon,pineapple,mango,pear,peach,avocado,coconut,corn,garlic,bell pepper,pumpkin,cabbage,broccoli,mushroom,beans,yogurt,nuts
e-c12 e-b1u4 | Find four things that were made in a factory. | Ache quatro coisas que foram feitas numa fábrica. | 4 | cozinha quarto estudo eletronicos roupa brincar ferramentas =car,bus,bike,motorcycle,truck,train,plane,helicopter,taxi,scooter,sign,stop sign,traffic light,street light,wheel,shopping cart,towel,toothbrush,toothpaste,shampoo,comb,hairbrush,shower,toilet,toilet paper,bathtub,hair dryer,razor,perfume,lipstick,cream,faucet,pills,medicine,bandage,mask,soap -salt
e-c13 e-b1u18 | Find four things that stop working if the power goes out. | Ache quatro coisas que param de funcionar se faltar luz. | 4 | =fridge,microwave,blender,toaster,coffee maker,lamp,fan,iron,vacuum cleaner,washing machine,air conditioner,chandelier,ceiling light,light bulb,hair dryer,computer,screen,TV,charger,outlet,printer,speaker,power strip,traffic light,street light,drill,shower
e-c14 e-b1u20 | Find five things in nature that nobody made. | Ache na natureza cinco coisas que ninguém fez. | 5 | natureza animais
e-c15 e-b2u4 | Find two things that aren't supposed to be left in the sun. | Ache duas coisas que não podem ficar no sol. | 2 | =chocolate,ice cream,butter,milk,cheese,meat,steak,fish,yogurt,cake,salad,candy,candle,lipstick,cell phone,laptop,tablet,computer,battery,medicine,pills,camera,perfume,juice,soup,egg,strawberry,sausage,hot dog,sandwich,hamburger,pizza
`;
