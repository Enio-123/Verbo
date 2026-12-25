import { ingles, naTrilha, porLingua } from '../lingua';
import { comCrase } from '../metodo/ler';
import { MISSOES_EN } from './ingles/missoes';

// Missões do dia a dia. Se a pessoa erra, não aparece um X: o personagem entende outra coisa
// e ela conserta falando.
// @id unidade lugar | título | objetivo
// n fala do personagem | português
// q o que você quer dizer
// + fala certa | português => o que acontece
// - fala errada => o que acontece :: reação | português :: por que ele entendeu isso :: fala que conserta | português
// v fala final do personagem quando deu certo | português
// {ele|ela} troca conforme quem está falando.
const texto = `
@mercado1 a1u7 mercado | Pão, leite e ovos | Você precisa de pão, leite e ovos. Só isso.
n Здра'вствуйте! Что вы хоти'те? | Bom dia! O que deseja?
q Peça pão
+ Мне хлеб, пожа'луйста. | Pão pra mim, por favor. => pão
- Мне мя'со, пожа'луйста. => carne :: Вот мя'со. Хоро'шее мя'со! | Aqui está a carne. Carne boa! :: мя'со é carne. Pão é хлеб. :: Нет, не мя'со. Мне хлеб, пожа'луйста. | Não, carne não. Pão, por favor.
- Мне рис, пожа'луйста. => arroz :: Оди'н килогра'мм ри'са. Вот. | Um quilo de arroz. Aqui. :: рис é arroz. Pão é хлеб. :: Извини'те, не рис, а хлеб. | Desculpe, não é arroz, é pão.
n Хорошо'. Что ещё? | Certo. O que mais?
q Peça leite
+ Молоко', пожа'луйста. | Leite, por favor. => leite
- Мёд, пожа'луйста. => mel :: Вот мёд. О'чень сла'дкий! | Aqui está o mel. Bem doce! :: мёд é mel. Leite é молоко', com a força no fim. :: Нет, не мёд. Мне молоко'. | Não, mel não. Eu quero leite.
- Ма'сло, пожа'луйста. => manteiga :: Ма'сло? Пожа'луйста. | Manteiga? Pois não. :: ма'сло é manteiga (ou óleo). Leite é молоко'. :: Извини'те, я хочу' молоко'. | Desculpe, eu quero leite.
n И всё? | Só isso?
q Falta uma coisa: ovos
+ Ещё я'йца, пожа'луйста. | Mais ovos, por favor. => ovos
- Ещё я'блоки, пожа'луйста. => maçãs :: Кра'сные и'ли зелёные? Вот, кра'сные я'блоки. | Vermelhas ou verdes? Aqui, maçãs vermelhas. :: я'блоки são maçãs. Ovos são я'йца. :: Нет, не я'блоки, а я'йца. | Não são maçãs, são ovos.
- Да, всё. Спаси'бо! => nada :: Хорошо'. То'лько хлеб и молоко'. | Certo. Só pão e leite. :: Você disse que era só isso e ficou sem os ovos. :: Подожди'те! Ещё я'йца, пожа'луйста. | Espere! Mais uma coisa: ovos, por favor.
n С вас сто рубле'й. | São cem rublos.
q Pague e agradeça
+ Вот сто рубле'й. Спаси'бо! | Aqui estão cem rublos. Obrigad{o|a}! => pago
- Вот де'сять рубле'й. => faltou dinheiro :: Э'то де'сять. А на'до сто! | Isso são dez. São cem! :: де'сять é dez. Cem é сто. :: Извини'те! Вот сто рубле'й. | Desculpe! Aqui estão cem rublos.
v Спаси'бо! Приходи'те ещё! | Obrigada! Volte sempre!

@mercado2 a2u3 mercado | A quantidade certa | Você quer fazer uma torta: um quilo de maçã, cinco ovos e um pouco de queijo.
n До'брый день! Све'жие я'блоки, о'чень вку'сные! | Boa tarde! Maçãs fresquinhas, muito gostosas!
q Peça um quilo de maçãs
+ Да'йте, пожа'луйста, оди'н килогра'мм я'блок. | Me dê, por favor, um quilo de maçãs. => 1 kg de maçã
- Да'йте, пожа'луйста, одно' я'блоко. => 1 maçã :: Одно'? То'лько одно' я'блоко? Хорошо'... | Uma? Só uma maçã? Tudo bem... :: одно' я'блоко é uma maçã só. Um quilo é килогра'мм я'блок. :: Нет, не одно' я'блоко, а оди'н килогра'мм. | Não é uma maçã, é um quilo.
- Да'йте, пожа'луйста, оди'ннадцать килогра'мм я'блок. => 11 kg de maçã :: Оди'ннадцать килогра'мм? У вас больша'я семья'! | Onze quilos? Sua família é grande! :: оди'ннадцать é onze. Um é оди'н. :: Ой, нет! То'лько оди'н килогра'мм. | Ai, não! Só um quilo.
n Хорошо'. Я'йца то'же? Ско'лько? | Certo. Ovos também? Quantos?
q Peça cinco ovos
+ Пять яи'ц, пожа'луйста. | Cinco ovos, por favor. => 5 ovos
- Пятна'дцать яи'ц, пожа'луйста. => 15 ovos :: Пятна'дцать яи'ц. Осторо'жно! | Quinze ovos. Cuidado! :: пятна'дцать é quinze. Cinco é пять. :: Извини'те, не пятна'дцать, а пять. | Desculpe, não são quinze, são cinco.
- Пятьдеся'т яи'ц, пожа'луйста. => 50 ovos :: Пятьдеся'т! Сейча'с, сейча'с... | Cinquenta! Já vai, já vai... :: пятьдеся'т é cinquenta. Cinco é пять. :: Нет-нет! Пять, а не пятьдеся'т. | Não, não! Cinco, e não cinquenta.
n Сыр хоти'те? Есть све'жий. | Quer queijo? Tem fresco.
q Peça um pouco de queijo
+ Да, немно'го сы'ра, пожа'луйста. | Sim, um pouco de queijo, por favor. => um pouco de queijo
- Да, мно'го сы'ра, пожа'луйста. => queijo demais :: Мно'го? Вот, три килогра'мма! | Muito? Aqui, três quilos! :: мно'го é muito. Um pouco é немно'го: o не- vira o sentido. :: Нет, не мно'го, а немно'го. | Não é muito, é um pouco.
- Нет, без сы'ра. => sem queijo :: Без сы'ра так без сы'ра. | Sem queijo, então sem queijo. :: без é sem. :: Извини'те, я хочу' немно'го сы'ра. | Desculpe, eu quero um pouco de queijo.
n С вас четы'реста рубле'й. | São quatrocentos rublos.
q Pergunte se pode pagar com cartão
+ Мо'жно плати'ть ка'ртой? | Dá pra pagar com cartão? => pago com cartão
- Мо'жно посмотре'ть ка'рту? => um mapa :: Ка'рту го'рода? Вот, смотри'те. | O mapa da cidade? Aqui, olhe. :: ка'рту recebe a ação de "ver": ela achou que era o mapa. Pagar com cartão é плати'ть ка'ртой. :: Нет, я хочу' заплати'ть ка'ртой. | Não, eu quero pagar com cartão.
v Коне'чно, мо'жно. Прия'тного аппети'та! | Claro que pode. Bom apetite!

@mercado3 b1u20 mercado | O troco veio errado | Você pagou com mil rublos, a conta deu seiscentos e o troco veio menor.
n Вот ва'ша сда'ча: три'ста рубле'й. | Aqui está o seu troco: trezentos rublos.
q Diga com educação que o troco está errado
+ Извини'те, ка'жется, сда'ча непра'вильная. | Desculpe, parece que o troco está errado. => ela vai conferir
- Извини'те, вы непра'вильная. => ela ficou ofendida :: Я? Непра'вильная?! | Eu? Errada?! :: Você disse que ela é errada. Quem está errado é o troco: сда'ча непра'вильная. :: Нет, не вы! Сда'ча непра'вильная. | Não, a senhora não! O troco é que está errado.
- Спаси'бо, сда'чи не на'до. => gorjeta :: О! Спаси'бо большо'е! | Oh! Muito obrigada! :: сда'чи не на'до é "fica com o troco". :: Подожди'те! Мне нужна' сда'ча. | Espere! Eu preciso do troco.
n Непра'вильная? А ско'лько вы да'ли? | Errado? E quanto você deu?
q Diga que deu mil
+ Я дал{|а'} ты'сячу рубле'й. | Eu dei mil rublos. => mil
- Я дал{|а'} сто рубле'й. => cem :: Сто? Но поку'пка сто'ит шестьсо'т! | Cem? Mas a compra custa seiscentos! :: сто é cem. Mil é ты'сяча, e aqui ela recebe a ação: ты'сячу. :: Извини'те, не сто, а ты'сячу. | Desculpe, não foram cem, foram mil.
n Да, вы пра'вы. Ско'лько я должна' вам дать? | Sim, você tem razão. Quanto eu tenho que lhe dar?
q Faltam cem rublos
+ Ещё сто рубле'й. | Mais cem rublos. => troco certo
- Ещё ты'сячу рубле'й. => ela desconfiou :: Ты'сячу? Нет, э'то сли'шком мно'го! | Mil? Não, isso é demais! :: ты'сяча é mil. Faltam só сто. :: Нет, то'лько сто рубле'й. | Não, só cem rublos.
n Вот, пожа'луйста. Прости'те меня'. | Aqui está. Me desculpe.
q Diga que está tudo bem
+ Ничего' стра'шного. Спаси'бо! | Não foi nada. Obrigad{o|a}! => tudo certo
- Э'то стра'шно. Спаси'бо. => ela se assustou :: Стра'шно? Что стра'шно? | Medo? O que dá medo? :: стра'шно é "dá medo". Sem problema é ничего' стра'шного. :: Нет-нет, ничего' стра'шного! | Não, não, sem problema!
v Вы о'чень до'брый челове'к! | Você é uma pessoa muito boa!

@cafe1 a1u18 cafe | Um chá sem açúcar | Você quer um chá sem açúcar e um pedaço de torta de maçã.
n До'брый день! Вот меню'. Что вы хоти'те пить? | Boa tarde! Aqui está o cardápio. O que quer beber?
q Peça chá
+ Мо'жно чай, пожа'луйста? | Pode ser um chá, por favor? => chá
- Мо'жно сок, пожа'луйста? => suco :: Апельси'новый сок. Пожа'луйста! | Suco de laranja. Aqui está! :: сок é suco. Chá é чай. :: Извини'те, не сок, а чай. | Desculpe, não é suco, é chá.
- Мо'жно ча'шку? => xícara vazia :: Ча'шку? Вот ча'шка. Пуста'я. | Xícara? Aqui está a xícara. Vazia. :: ча'шка é só a xícara. Faltou dizer чай. :: Мо'жно ча'шку ча'я? | Pode ser uma xícara de chá?
n Чай с са'харом? | Chá com açúcar?
q Você quer sem açúcar
+ Нет, без са'хара, пожа'луйста. | Não, sem açúcar, por favor. => sem açúcar
- Да, с са'харом, пожа'луйста. => três colheres de açúcar :: Вот чай с са'харом. О'чень сла'дкий! | Aqui, chá com açúcar. Bem doce! :: с é "com". Sem é без. :: Извини'те, мне без са'хара. | Desculpe, o meu é sem açúcar.
- Нет, без молока', пожа'луйста. => com açúcar, sem leite :: Без молока', хорошо'. То'лько са'хар. | Sem leite, certo. Só açúcar. :: Você tirou o leite, e não o açúcar. Açúcar é са'хар. :: И без са'хара, пожа'луйста. | E sem açúcar, por favor.
n Хорошо'. Что вы бу'дете есть? | Certo. O que vai comer?
q Peça torta de maçã
+ Пиро'г с я'блоками, пожа'луйста. | Torta de maçã, por favor. => torta de maçã
- Пиро'г с мя'сом, пожа'луйста. => torta de carne :: Горя'чий пиро'г с мя'сом! | Torta de carne quentinha! :: мя'со é carne. Maçã é я'блоко, e "com maçãs" é с я'блоками. :: Нет, не с мя'сом, а с я'блоками. | Não é de carne, é de maçã.
- Я'блоко, пожа'луйста. => uma maçã :: Одно' я'блоко. Пожа'луйста. | Uma maçã. Aqui está. :: Faltou a torta: пиро'г. :: Пиро'г с я'блоками, пожа'луйста. | Torta de maçã, por favor.
n Вку'сно? | Está gostoso?
q Diga que sim e peça a conta
+ Да, о'чень! Мо'жно счёт? | Sim, muito! Pode trazer a conta? => a conta
- Да, о'чень! Мо'жно ещё? => mais uma torta :: Ещё оди'н пиро'г! Сейча'с! | Mais uma torta! Já vai! :: ещё é "mais". A conta é счёт. :: Нет, спаси'бо! Мо'жно счёт? | Não, obrigado! A conta, por favor?
v С вас две'сти рубле'й. Спаси'бо! | São duzentos rublos. Obrigado!

@cafe2 a2u6 cafe | Café da manhã com {a irmã|o irmão} | Um café com leite pra você, um chá com limão {pra sua irmã|pro seu irmão} e dois sanduíches.
n До'брое у'тро! Вам сто'лик на одного'? | Bom dia! Mesa pra um?
q Diga que está com {a sua irmã|o seu irmão}
+ Нет, я с {сестро'й|бра'том}. | Não, estou com {a minha irmã|o meu irmão}. => mesa pra dois
- Нет, я {сестра'|брат}. => ele achou que você é {a irmã|o irmão} :: Вы {сестра'? А где ваш брат?|брат? А где ва'ша сестра'?} | Você é {a irmã? E cadê o seu irmão?|o irmão? E cadê a sua irmã?} :: {я сестра' é "eu sou a irmã". Com a irmã é с сестро'й.|я брат é "eu sou o irmão". Com o irmão é с бра'том.} :: Нет, я здесь с {сестро'й|бра'том}. | Não, eu estou aqui com {a minha irmã|o meu irmão}.
- Нет, я без {сестры'|бра'та}. => mesa pra um :: Хорошо', сто'лик на одного'. | Certo, mesa pra um. :: без é "sem". Com é с, e {a irmã vira сестро'й|o irmão vira бра'том}. :: Извини'те, я с {сестро'й|бра'том}. | Desculpe, eu estou com {a minha irmã|o meu irmão}.
n Отли'чно, сади'тесь. Что бу'дете пить? | Ótimo, sentem-se. O que vão beber?
q Café com leite pra você
+ Мне ко'фе с молоко'м. | Pra mim, café com leite. => café com leite
- Мне ко'фе и молоко'. => um café e um copo de leite :: Ко'фе и стака'н молока'. Пожа'луйста! | Um café e um copo de leite. Aqui está! :: Com и vieram duas coisas separadas. "Com leite" é с молоко'м. :: Нет, ко'фе с молоко'м, вме'сте. | Não, café com leite, junto.
- Мне ко'фе без молока'. => café puro :: Чёрный ко'фе. О'чень кре'пкий! | Café preto. Bem forte! :: без молока' é sem leite. Com leite é с молоко'м. :: Извини'те, мне с молоко'м. | Desculpe, o meu é com leite.
n А {ва'шей сестре'|ва'шему бра'ту}? | E {pra sua irmã|pro seu irmão}?
q Chá com limão pra {ela|ele}
+ {Ей|Ему'} чай с лимо'ном. | Pra {ela|ele}, chá com limão. => chá com limão
- Я чай с лимо'ном. => ele riu :: Вы чай?! Прия'тно, а я официа'нт! | Você é um chá?! Prazer, eu sou o garçom! :: я чай é "eu sou um chá". {"Pra ela" é ей.|"Pra ele" é ему'.} :: Нет, {ей|ему'} чай с лимо'ном. | Não, pra {ela|ele} um chá com limão.
- {Ему'|Ей} чай с лимо'ном. => {chá pro rapaz|chá pra moça} da outra mesa :: {Ему'? Тому' мужчи'не?|Ей? Той же'нщине?} | {Pra ele? Praquele homem?|Pra ela? Praquela mulher?} :: {ему' é "pra ele". Pra ela é ей.|ей é "pra ela". Pra ele é ему'.} :: Нет, не {ему', а ей|ей, а ему'}. | Não é pra {ele, é pra ela|ela, é pra ele}.
n Что'-нибудь есть бу'дете? | Vão comer alguma coisa?
q Peça dois sanduíches de queijo
+ Да, два бутербро'да с сы'ром. | Sim, dois sanduíches de queijo. => dois sanduíches de queijo
- Да, два бутербро'да без сы'ра. => pão puro :: Без сы'ра? То'лько хлеб? Хорошо'... | Sem queijo? Só pão? Tudo bem... :: без é sem. De queijo é с сы'ром. :: Нет, с сы'ром, пожа'луйста. | Não, com queijo, por favor.
- Да, двена'дцать бутербро'дов с сы'ром. => doze sanduíches :: Двена'дцать! Вы о'чень голо'дные! | Doze! Vocês estão com muita fome! :: двена'дцать é doze. Dois é два. :: Ой, не двена'дцать, а два! | Ai, não são doze, são dois!
v Прия'тного аппети'та вам и {ва'шей сестре'|ва'шему бра'ту}! | Bom apetite pra você e {pra sua irmã|pro seu irmão}!

@cafe3 b1u9 cafe | Trouxeram o prato errado | Você pediu sopa sem carne. Chegou outra coisa.
n Ваш суп. Прия'тного аппети'та! | Sua sopa. Bom apetite!
q Tem carne! Diga que pediu sem carne
+ Извини'те, я проси'л{|а} суп без мя'са. | Desculpe, eu pedi uma sopa sem carne. => ele percebeu
- Извини'те, я прошу' суп с мя'сом. => mais carne :: С мя'сом? Он уже' с мя'сом! Доба'вить ещё? | Com carne? Já é com carne! Coloco mais? :: с мя'сом é "com carne". Sem carne é без мя'са. E "eu pedi" é проси'л, no passado. :: Нет! Я проси'л{|а} без мя'са. | Não! Eu pedi sem carne.
- Извини'те, я люблю' мя'со. => ele ficou feliz :: Я то'же! Хоро'шее мя'со, пра'вда? | Eu também! Carne boa, não é? :: Você disse que ama carne. Pra dizer que pediu: я проси'л... без мя'са. :: Нет, я не ем мя'со. Я проси'л{|а} без мя'са. | Não, eu não como carne. Pedi sem carne.
n Ой, прости'те! Поменя'ть и'ли верну'ть де'ньги? | Ai, desculpe! Quer trocar ou o dinheiro de volta?
q Peça pra trocar
+ Поменя'йте, пожа'луйста. | Troque, por favor. => vai trocar
- Помоги'те, пожа'луйста! => ele chamou o segurança :: Что случи'лось?! Кому' помо'чь? | O que aconteceu?! Quem precisa de ajuda? :: помоги'те é "socorro, me ajude". Trocar é поменя'йте. :: Нет, всё хорошо'. Поменя'йте суп, пожа'луйста. | Não, está tudo bem. Troque a sopa, por favor.
n Коне'чно. Подождёте де'сять мину'т? | Claro. Você espera dez minutos?
q Aceite, mas peça pra não demorar
+ Да, но поторопи'тесь, пожа'луйста. | Sim, mas se apresse, por favor. => rapidinho
- Да, не торопи'тесь, пожа'луйста. => quarenta minutos :: Спаси'бо! Тогда' мину'т со'рок. | Obrigado! Então uns quarenta minutos. :: не торопи'тесь é "sem pressa". Com pressa é поторопи'тесь. :: Нет, я спешу'. Поторопи'тесь, пожа'луйста! | Não, eu estou com pressa. Seja rápido, por favor!
n Вот но'вый суп. Без мя'са! Попро'буйте. | Aqui, sopa nova. Sem carne! Prove.
q Elogie
+ Совсе'м друго'е де'ло! О'чень вку'сно. | Assim é outra coisa! Muito gostoso. => final feliz
- Совсе'м не вку'сно! => ele ficou triste :: Не вку'сно? Я скажу' по'вару... | Não está bom? Vou falar com o cozinheiro... :: совсе'м не é "nem um pouco". :: Нет-нет, я пошути'л{|а}! О'чень вку'сно. | Não, não, eu estava brincando! Está muito bom.
v Чай за наш счёт! | O chá é por nossa conta!

@farmacia1 a1u21 farmacia | Dor de cabeça | Você está com dor de cabeça e precisa de um remédio.
n Здра'вствуйте! Что у вас боли'т? | Olá! O que está doendo?
q Diga que é a cabeça
+ У меня' боли'т голова'. | Estou com dor de cabeça. => remédio pra cabeça
- У меня' боли'т нога'. => pomada pra perna :: Нога'? Вот мазь для ног. | A perna? Aqui, pomada pra perna. :: нога' é perna ou pé. Cabeça é голова'. :: Нет, не нога', а голова'. | Não é a perna, é a cabeça.
- У меня' есть голова'. => ela concordou :: Да, я ви'жу. У меня' то'же есть! | Sim, estou vendo. Eu também tenho! :: есть é "tem". Doer é боли'т. :: Да, но она' боли'т! | Sim, mas ela dói!
n Поня'тно. Вот табле'тки. Вы пьёте мно'го воды'? | Entendi. Aqui estão os comprimidos. Você bebe bastante água?
q Diga que bebe pouca
+ Нет, ма'ло. | Não, pouca. => um conselho
- Да, мно'го. => sem conselho :: О'чень хорошо'! Тогда' де'ло не в воде'. | Muito bem! Então o problema não é a água. :: мно'го é muito. Pouco é ма'ло. :: Извини'те, нет. Я пью ма'ло воды'. | Desculpe, não. Eu bebo pouca água.
n Пе'йте во'ду и отдыха'йте. | Beba água e descanse.
q Você não entendeu. Peça pra repetir devagar
+ Повтори'те ме'дленно, пожа'луйста. | Repita devagar, por favor. => ela repete
- Повтори'те гро'мко, пожа'луйста! => ela gritou :: ПЕ'ЙТЕ ВО'ДУ! | BEBA ÁGUA! :: гро'мко é alto, forte. Devagar é ме'дленно. :: Не так гро'мко! Ме'дленно, пожа'луйста. | Não tão alto! Devagar, por favor.
n Пе'йте... во'ду... и отдыха'йте. | Beba... água... e descanse.
q Diga que entendeu e agradeça
+ Тепе'рь я понима'ю. Спаси'бо! | Agora eu entendi. Obrigad{o|a}! => pronto
- Я не понима'ю. Спаси'бо! => ela desenhou :: Не понима'ете? Я нарису'ю! | Não entende? Eu desenho! :: Com не você disse que não entendeu. :: Нет, я понима'ю! Спаси'бо. | Não, eu entendo! Obrigado.
v Бу'дьте здоро'вы! | Melhoras!

@farmacia2 a2u18 farmacia | Remédio pra tosse | {A sua irmã está com tosse. Compre um remédio pra ela|O seu irmão está com tosse. Compre um remédio pra ele}, sem receita.
n До'брый ве'чер. Кому' ну'жно лека'рство? | Boa noite. Pra quem é o remédio?
q Diga que é {pra sua irmã|pro seu irmão}
+ Лека'рство для {сестры'|бра'та}. | Um remédio {pra minha irmã|pro meu irmão}. => {pra irmã|pro irmão}
- Лека'рство для {сестра'|брат}. => ela não entendeu :: Для кого'? Я не поняла'. | Pra quem? Não entendi. :: Depois de для a palavra muda: {сестры'|бра'та}. :: Для {мое'й сестры'|моего' бра'та}. | {Pra minha irmã|Pro meu irmão}.
- Лека'рство от {сестры'|бра'та}. => remédio contra {irmã|irmão} :: От {сестры'|бра'та}? Тако'го лека'рства ещё нет! | Contra {irmã|irmão}? Esse remédio ainda não existe! :: от é "contra". Pra alguém é для. :: Нет! Не от {сестры', а для сестры'|бра'та, а для бра'та}! | Não! Não é contra {a irmã, é pra irmã|o irmão, é pro irmão}!
n Что у {неё|него'}? | O que {ela|ele} tem?
q Diga que {ela|ele} está com tosse
+ У {неё|него'} ка'шель. | {Ela|Ele} está com tosse. => tosse
- У {неё|него'} ка'ша. => ela riu :: Ка'ша? Прия'тного аппети'та! | Mingau? Bom apetite! :: ка'ша é mingau. Tosse é ка'шель. :: Не ка'ша, а ка'шель! Кхе-кхе! | Não é mingau, é tosse! Cof, cof!
- У {неё|него'} ко'шка. => remédio pra gato :: Для ко'шки то'же есть лека'рство. Вот. | Pra gata também tem remédio. Aqui. :: ко'шка é gata. Tosse é ка'шель. :: Нет, не ко'шка, а ка'шель. | Não é gata, é tosse.
n Температу'ра есть? | Tem febre?
q Diga que não tem febre
+ Нет, температу'ры нет. | Não, não tem febre. => sem febre
- Да, есть температу'ра. => ela ficou séria :: Тогда' на'до к врачу'! | Então tem que ir ao médico! :: есть é "tem". Pra dizer que falta: температу'ры нет. :: Извини'те, температу'ры нет. | Desculpe, não tem febre.
n Вот сиро'п от ка'шля. Без реце'пта. | Aqui, um xarope pra tosse. Sem receita.
q Pergunte quantas vezes por dia
+ Ско'лько раз в день его' пить? | Quantas vezes por dia tomar? => três vezes por dia
- Ско'лько сто'ит день? => ela ficou sem resposta :: День? День бесце'нен! А сиро'п сто'ит три'ста. | O dia? O dia não tem preço! O xarope custa trezentos. :: ско'лько сто'ит pergunta o preço. Quantas vezes é ско'лько раз. :: А ско'лько раз в день его' пить? | E quantas vezes por dia toma?
v Три ра'за в день по'сле еды'. Пусть выздора'вливает! | Três vezes por dia, depois de comer. Melhoras pra {ela|ele}!

@farmacia3 b1u5 farmacia | A receita que você esqueceu | O remédio só sai com receita e a sua ficou em casa.
n Э'то лека'рство то'лько по реце'пту. | Este remédio é só com receita.
q Diga que esqueceu a receita em casa
+ Я забы'л{|а} реце'пт до'ма. | Esqueci a receita em casa. => ela pensa numa saída
- Я забы'л{|а} дом. => ela ficou preocupada :: Вы не по'мните, где вы живёте?! | Você não lembra onde mora?! :: забы'л дом é "esqueci a casa". Em casa é до'ма, e o que você esqueceu foi a receita. :: Нет, реце'пт до'ма! Я его' забы'л{|а}. | Não, a receita está em casa! Eu esqueci.
n Ва'ше и'мя? Я посмотрю' в компью'тере. | Seu nome? Vou olhar no computador.
q Peça pra ela olhar com o nome da sua mãe
+ Посмотри'те, пожа'луйста, реце'пт на и'мя мое'й ма'мы. | Olhe, por favor, a receita no nome da minha mãe. => achou
- Посмотри'те, пожа'луйста, на мою' ма'му. => ela procurou a sua mãe :: Где она'? Я никого' не ви'жу. | Onde ela está? Não estou vendo ninguém. :: на ма'му é "olhe pra mamãe". No nome dela é на и'мя ма'мы. :: Нет, реце'пт на и'мя ма'мы. | Não, a receita está no nome da minha mãe.
n Да, есть реце'пт. Вы хоти'те, что'бы я объясни'ла, как принима'ть? | Sim, tem a receita. Quer que eu explique como tomar?
q Aceite: você quer que ela escreva
+ Да, я хочу', что'бы вы написа'ли. | Sim, eu quero que você escreva. => tudo anotado
- Да, я хочу' написа'ть. => ela te deu a caneta :: Вот ру'чка. Пиши'те! | Aqui a caneta. Escreva! :: хочу' написа'ть é "eu quero escrever". Pra outra pessoa fazer: хочу', что'бы вы написа'ли. :: Нет, я хочу', что'бы вы написа'ли. | Não, eu quero que a senhora escreva.
n Одна' табле'тка за полчаса' до еды'. | Um comprimido meia hora antes de comer.
q Confirme: antes de comer, e não depois
+ Зна'чит, до еды', а не по'сле? | Então é antes de comer, e não depois? => certo
- Зна'чит, вме'сто еды'? => ela arregalou os olhos :: Вме'сто?! Нет! Есть обяза'тельно на'до! | No lugar da comida?! Não! Comer é obrigatório! :: вме'сто é "no lugar de". Antes de é до. :: Извини'те, я {по'нял|поняла'}: до еды'. | Desculpe, entendi: antes de comer.
v Пра'вильно. Не боле'йте! | Isso. Não fique doente!

@medico1 a2u18 medico | O que dói? | Primeira consulta: explique o que você sente.
n Проходи'те, сади'тесь. На что жа'луетесь? | Entre, sente-se. Do que você se queixa?
q Diga que está com dor de garganta
+ У меня' боли'т го'рло. | Estou com dor de garganta. => garganta
- У меня' боли'т го'род. => ele olhou pela janela :: Го'род? Да, мно'го маши'н... | A cidade? É, muito carro... :: го'род é cidade. Garganta é го'рло. :: Нет, го'рло! Вот здесь. | Não, a garganta! Aqui, ó.
- У меня' боля'т у'ши. => ele olhou os ouvidos :: У'ши? Посмо'трим... У'ши здоро'вые. | Os ouvidos? Vamos ver... Os ouvidos estão bons. :: у'ши são orelhas, ouvidos. Garganta é го'рло. :: Извини'те, не у'ши, а го'рло. | Desculpe, não são os ouvidos, é a garganta.
n Как давно'? | Há quanto tempo?
q Diga que há três dias
+ Уже' три дня. | Já faz três dias. => três dias
- Че'рез три дня. => ele não entendeu :: Че'рез три дня? Вы зна'ете бу'дущее? | Daqui a três dias? Você sabe o futuro? :: че'рез é "daqui a". Já faz três dias é уже' три дня. :: Нет, уже' три дня. | Não, já faz três dias.
- Уже' три го'да. => ele se espantou :: Три го'да?! И вы пришли' то'лько сего'дня? | Três anos?! E você só veio hoje? :: го'да é "anos". Dias é дня. :: Ой, не го'да, а дня! | Ai, não são anos, são dias!
n Поня'тно. Вы ку'рите? | Entendi. Você fuma?
q Diga que não fuma
+ Нет, я не курю'. | Não, eu não fumo. => ótimo
- Нет, я не ку'рица. => ele riu :: Я ви'жу, что вы не ку'рица! | Estou vendo que você não é uma galinha! :: ку'рица é galinha. Eu não fumo é я не курю'. :: Я не курю'! | Eu não fumo!
n Вам на'до лежа'ть два дня и пить чай. | Você tem que ficar dois dias de cama e tomar chá.
q Pergunte se pode trabalhar
+ Мо'жно рабо'тать? | Posso trabalhar? => não pode
- Мо'жно я рабо'та? => ele coçou a cabeça :: Вы рабо'та? Нет, вы пацие'нт. | Você é um trabalho? Não, você é um paciente. :: рабо'та é o nome. Trabalhar é рабо'тать. :: Мо'жно мне рабо'тать? | Eu posso trabalhar?
v Нет, нельзя'. Отдыха'йте. Поправля'йтесь! | Não, não pode. Descanse. Melhoras!

@medico2 a2u16 medico | Marcar a consulta | Marque uma consulta na quarta-feira, dia 5, às dez da manhã.
n Поликли'ника, здра'вствуйте. | Clínica, bom dia.
q Diga que quer se consultar com o médico
+ Я хочу' записа'ться к врачу'. | Quero marcar uma consulta com o médico. => vai marcar
- Я хочу' записа'ть врача'. => gravador ligado :: Записа'ть врача'? На ви'део? | Gravar o médico? Em vídeo? :: записа'ть é gravar ou anotar. Marcar hora é записа'ться, com -ся, к врачу'. :: Нет, записа'ться к врачу'. | Não, marcar hora com o médico.
- Я хочу' стать врачо'м. => ela te indicou a faculdade :: Тогда' вам ну'жен университе'т! | Então você precisa da faculdade! :: стать врачо'м é "virar médico". :: Нет, я хочу' записа'ться к врачу'. | Não, eu quero marcar uma consulta.
n Когда' вам удо'бно? | Quando é bom pra você?
q Diga que na quarta
+ В сре'ду. | Na quarta-feira. => quarta
- Во вто'рник. => terça :: Во вто'рник, хорошо'. | Na terça, certo. :: вто'рник é terça. Quarta é среда', e "na quarta" é в сре'ду. :: Извини'те, не во вто'рник, а в сре'ду. | Desculpe, não na terça, na quarta.
- В четве'рг. => quinta :: В четве'рг есть вре'мя. | Na quinta tem horário. :: четве'рг é quinta. Quarta é среда'. :: Нет, в сре'ду, пожа'луйста. | Não, na quarta, por favor.
n Пя'того ма'я. В де'сять и'ли в два часа'? | Dia cinco de maio. Às dez ou às duas?
q Escolha dez da manhã
+ В де'сять утра'. | Às dez da manhã. => 10h
- В два но'чи. => clínica fechada :: Но'чью мы спим! | De noite a gente dorme! :: но'чи é da madrugada. Da manhã é утра'. :: Ой, в де'сять утра'. | Ai, às dez da manhã.
- В де'вять утра'. => 9h :: В де'вять уже' за'нято. | Às nove já está ocupado. :: де'вять é nove. Dez é де'сять. Os dois soam parecido mesmo. :: Извини'те, в де'сять. | Desculpe, às dez.
n Как ва'ша фами'лия? | Qual é o seu sobrenome?
q Dê o sobrenome e soletre se precisar
+ Моя' фами'лия Си'лва. | Meu sobrenome é Silva. => marcado
- Моя' семья' больша'я. => ela achou bonito :: Э'то прекра'сно, но мне нужна' фами'лия! | Que lindo, mas eu preciso do sobrenome! :: семья' é família. фами'лия parece, mas é sobrenome. :: А, фами'лия! Си'лва. | Ah, sobrenome! Silva.
v Гото'во. Ждём вас в сре'ду, пя'того ма'я, в де'сять. | Pronto. Esperamos você na quarta, dia cinco de maio, às dez.

@medico3 b1u9 medico | O médico manda | Ele vai dar ordens. Mostre que você entendeu.
n Откро'йте рот и скажи'те «а». | Abra a boca e diga "a".
q Faça o que ele pediu
+ Я открыва'ю рот: «А-а-а». | Estou abrindo a boca: «Ah». => certo
- Я закрыва'ю рот. => silêncio :: Нет, не закрыва'йте! Мне на'до посмотре'ть. | Não, não feche! Eu preciso olhar. :: закрыва'ю é fechar. Abrir é открыва'ю. :: Извини'те! «А-а-а». | Desculpe! "Aaa".
- Я открыва'ю окно'. => vento frio :: Заче'м окно'? Хо'лодно! Откро'йте рот! | Pra que a janela? Está frio! Abra a boca! :: окно' é janela. Boca é рот. :: А, рот! «А-а-а». | Ah, a boca! "Aaa".
n Тепе'рь глубоко' вдохни'те. И не дыши'те. | Agora respire fundo. E prenda a respiração.
q Mostre que entendeu a segunda ordem
+ Я не дышу'. | Não estou respirando. => ele escutou o pulmão
- Я не слы'шу. => ele falou mais alto :: НЕ ДЫШИ'ТЕ! | PRENDA A RESPIRAÇÃO! :: слы'шу é "ouço". Respiro é дышу'. :: Я слы'шу! И я не дышу'. | Estou ouvindo! E não estou respirando.
n Хорошо', лёгкие чи'стые. Не волну'йтесь. | Bom, o pulmão está limpo. Não se preocupe.
q Diga que isso não te preocupa
+ Я не волну'юсь. | Não estou preocupad{o|a}. => calmo
- Я не верну'сь. => ele se assustou :: Почему' не вернётесь? Я плохо'й врач? | Por que não vai voltar? Sou um médico ruim? :: не верну'сь é "não vou voltar". Me preocupar é волну'юсь. :: Нет-нет, я про'сто не волну'юсь! | Não, não, eu só não estou preocupado!
n Принима'йте э'то лека'рство, пока' не пройдёт ка'шель. | Tome este remédio até a tosse passar.
q Confirme até quando
+ Принима'ть, пока' ка'шель не пройдёт? | Tomar até a tosse passar? => isso mesmo
- Принима'ть, когда' ка'шель пройдёт? => ele corrigiu :: Нет! Когда' он пройдёт, уже' не на'до. | Não! Quando ela passar, já não precisa. :: когда' é "quando". Até passar é пока' не пройдёт. :: Я {по'нял|поняла'}: пока' не пройдёт. | Entendi: até passar.
v И́менно так. Выздора'вливайте! | Exatamente. Melhoras!
`;

export type Errada = { ru: string; pt?: string; efeito: string; reacao: string; reacaoPt: string; porque: string; conserto: string; consertoPt: string };
/** `outras` são outros jeitos certos de dizer a mesma coisa. Com ^ na frente, só vale se a resposta inteira for aquilo. */
export type Passo = { fala: string; falaPt: string; quer: string; certa: string; certaPt: string; outras: string[]; efeito: string; erradas: Errada[] };
export type Missao = { id: string; desde: string; lugar: string; titulo: string; objetivo: string; passos: Passo[]; fim: string; fimPt: string };

export const missoes = porLingua((): Missao[] => {
  const lidas: Missao[] = [];
  let m: Missao, p: Passo;
  const par = (s: string) => { const [a, b = ''] = s.split(' | '); return [a.trim(), b.trim()] as const; };
  for (const crua of (ingles() ? MISSOES_EN : texto).split('\n')) {
    const l = comCrase(crua.trim().replace(/\u0301/g, "'"));
    if (!l) continue;
    const resto = l.slice(l.indexOf(' ') + 1);
    if (l[0] === '@') {
      const [cab, titulo, objetivo] = l.slice(1).split(' | ');
      const [id, desde, lugar] = cab.split(' ');
      m = { id, desde, lugar, titulo, objetivo, passos: [], fim: '', fimPt: '' }; lidas.push(m);
    } else if (l[0] === 'n') { const [a, b] = par(resto); p = { fala: a, falaPt: b, quer: '', certa: '', certaPt: '', outras: [], efeito: '', erradas: [] }; m!.passos.push(p); }
    else if (l[0] === 'q') p!.quer = resto;
    else if (l[0] === '+') { const [a, b = ''] = resto.split(' => '); [p!.certa, p!.certaPt] = par(a); p!.efeito = b.trim(); }
    else if (l[0] === '=') p!.outras = resto.split(' ; ').map(x => x.trim());
    else if (l[0] === '-') {
      const [ini, reac, porque, cons] = resto.split(' :: ');
      const [ru, efeito] = ini.split(' => ');
      const [reacao, reacaoPt] = par(reac), [conserto, consertoPt] = par(cons);
      p!.erradas.push({ ru: ru.trim(), efeito: efeito.trim(), reacao, reacaoPt, porque: porque.trim(), conserto, consertoPt });
    } else if (l[0] === 'v') { const [a, b] = par(resto); m!.fim = a; m!.fimPt = b; }
  }
  return ingles() ? naTrilha(lidas) : lidas;
});
