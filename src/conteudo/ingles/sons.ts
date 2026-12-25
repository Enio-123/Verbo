// Sons trocados: pares de palavras que pra brasileiro parecem iguais.
// @id  parada em que abre  título | como fazer o primeiro som | como fazer o segundo
// palavra=português palavra=português (dois lados separados por barra)
export const SONS_TROCADOS = `
@ship e-a1u1 ship ou sheep | I curto e relaxado, quase um Ê. | I comprido: estique o sorriso e segure.
ship=navio / sheep=ovelha
it=isso / eat=comer
this=este / these=estes
live=morar / leave=sair
sit=sentar / seat=assento
fill=encher / feel=sentir
rich=rico / reach=alcançar
bin=lixeira / bean=feijão
hit=bater / heat=calor
bit=pouquinho / beat=vencer

@bad e-a1u2 bad ou bed | Boca bem aberta, entre o A e o É. | É de "pé", com a boca menos aberta.
bad=ruim / bed=cama
man=homem / men=homens
sad=triste / said=disse
pan=panela / pen=caneta
had=tinha / head=cabeça
dad=pai / dead=morto
sand=areia / send=mandar
bag=bolsa / beg=implorar
than=do que / then=então
laughed=riu / left=saiu

@day e-a1u4 they ou day | Ponta da língua entre os dentes, com voz, como um Z preso. | D comum, com a língua atrás dos dentes.
they=eles / day=dia
those=aqueles / doze=cochilar
there=lá / dare=ousar
though=embora / dough=massa
then=então / den=toca
breathe=respirar / breed=raça

@think e-a1u5 think ou sink | Ponta da língua entre os dentes, soprando. | S comum, com a língua atrás dos dentes.
think=pensar / sink=pia
thing=coisa / sing=cantar
mouth=boca / mouse=rato
thick=grosso / sick=doente
thumb=polegar / sum=soma
path=caminho / pass=passar
worth=que vale / worse=pior

@walk e-a1u9 walk ou work | Ó aberto, e a língua não enrola. | A língua enrola pra trás: é o R caipira.
walk=andar / work=trabalhar
fast=rápido / first=primeiro
born=nascido / burn=queimar
short=curto / shirt=camisa
heart=coração / hurt=machucar
four=quatro / fur=pelo
hair=cabelo / her=dela
torn=rasgado / turn=virar
bored=entediado / bird=pássaro

@hungry e-a1u10 hungry ou angry | O H é um sopro antes da vogal. | Começa direto na vogal, sem sopro.
hungry=com fome / angry=com raiva
hair=cabelo / air=ar
hear=ouvir / ear=orelha
heat=calor / eat=comer
his=dele / is=é
hold=segurar / old=velho
high=alto / eye=olho
hand=mão / and=e
hill=morro / ill=doente

@chair e-a1u11 chair ou share | CH é "tch", como em "tchau". | SH é o nosso CH de "chuva".
chair=cadeira / share=dividir
cheap=barato / sheep=ovelha
watch=relógio / wash=lavar
chip=batatinha / ship=navio
choose=escolher / shoes=sapatos
catch=pegar / cash=dinheiro vivo
chop=picar / shop=loja
match=partida / mash=amassar

@treze e-a1u12 thirteen ou thirty | No 13 a força vai pro fim, e o "tíin" é comprido. | No 30 a força fica no começo, e o fim é curtinho.
thirteen=treze / thirty=trinta
fourteen=quatorze / forty=quarenta
fifteen=quinze / fifty=cinquenta
sixteen=dezesseis / sixty=sessenta
seventeen=dezessete / seventy=setenta
eighteen=dezoito / eighty=oitenta
nineteen=dezenove / ninety=noventa

@three e-a1u13 three ou free | Ponta da língua entre os dentes, soprando. | F ou T, com a língua dentro da boca.
three=três / free=grátis
three=três / tree=árvore
both=os dois / boat=barco
bath=banho / bat=morcego
math=matemática / mat=tapete
tenth=décimo / tent=barraca
death=morte / deaf=surdo

@cat e-a1u15 cat ou cut | Boca bem aberta, entre o A e o É. | Â curto e relaxado, como o de "cama".
cat=gato / cut=cortar
cap=boné / cup=xícara
hat=chapéu / hut=cabana
bat=morcego / but=mas
fan=fã / fun=diversão
ran=correu / run=correr
match=partida / much=muito
track=pista / truck=caminhão
bag=bolsa / bug=inseto

@head e-a1u18 red ou head | R sem soprar: a língua enrola pra trás. | H é um sopro leve, que não raspa.
red=vermelho / head=cabeça
right=certo / height=altura
ride=andar de / hide=esconder
rat=rato / hat=chapéu
rose=rosa / hose=mangueira
rope=corda / hope=esperança

@tip e-a1u19 tip ou chip | T seco, sem chiar: a língua bate atrás dos dentes. | CH é "tch", como em "tchau".
tip=gorjeta / chip=batatinha
two=dois / chew=mastigar
test=teste / chest=peito
tin=lata / chin=queixo
tease=provocar / cheese=queijo
till=até / chill=relaxar

@cold e-a1u20 cold ou code | O L aparece: a ponta da língua encosta atrás dos dentes. | Aqui não tem L nenhum.
cold=frio / code=código
goal=gol / go=ir
bowl=tigela / bow=laço
told=contou / toad=sapo
fold=dobrar / phoned=telefonou
whole=inteiro / hoe=enxada

@worked e-a1u22 work ou worked | A palavra acaba na consoante. | O -ed é só um T ou um D curtinho no fim.
work=trabalho / worked=trabalhei
walk=ando / walked=andei
play=jogo / played=joguei
watch=assisto / watched=assisti
call=ligo / called=liguei
live=moro / lived=morei
stop=paro / stopped=parei
rain=chover / rained=choveu
need=preciso / needed=precisei

@ice e-a2u3 ice ou eyes | O som do fim é só ar. | O som do fim vibra na garganta, e a vogal estica.
ice=gelo / eyes=olhos
back=costas / bag=bolsa
seat=assento / seed=semente
price=preço / prize=prêmio
leaf=folha / leave=sair
cart=carrinho / card=cartão
safe=seguro / save=salvar
bus=ônibus / buzz=zumbido
rope=corda / robe=roupão
loose=solto / lose=perder

@want e-a2u6 want ou won't | Ó aberto e curto. | Começa em Ô e fecha em U.
want=quero / won't=não vou
not=não / note=bilhete
got=conseguiu / goat=cabra
hop=pular / hope=esperança
cost=custar / coast=costa
rod=vara / road=estrada

@thin e-a2u11 thin ou thing | A língua encosta atrás dos dentes no N. | O som sai pelo nariz, sem dizer o G.
thin=fino / thing=coisa
win=vencer / wing=asa
ran=correu / rang=tocou
sun=sol / sung=cantado
ban=proibir / bang=estrondo

@them e-a2u16 then ou them | N: a língua encosta atrás dos dentes. | M: a boca fecha.
then=então / them=eles
sun=sol / some=alguns
cone=casquinha / comb=pente
line=linha / lime=limão
phone=telefone / foam=espuma
mine=meu / mime=mímico

@pull e-b1u1 pull ou pool | U curto e relaxado, com a boca quase parada. | U comprido, com a boca em bico.
pull=puxar / pool=piscina
full=cheio / fool=bobo
soot=fuligem / suit=terno
look=olhar / Luke=o nome Luke
`;
