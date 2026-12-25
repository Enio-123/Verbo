import { ingles, naTrilha, porLingua } from '../lingua';
import { comCrase } from '../metodo/ler';
import { HISTORIAS_EN } from './ingles/historias';

// Histórias da Gota: curtas, com o vocabulário já estudado até a unidade e poucas palavras novas.
// @id unidade | título em russo | título em português
// frase em russo | português
// + palavra nova = significado
// ? pergunta | certa | errada | errada
const texto = `
@quem a1u4 | Кто э'то? | Quem é essa?
Э'то Го'та. | Esta é a Gota.
Го'та — не челове'к. | A Gota não é uma pessoa.
Го'та — э'то ка'пля. | A Gota é uma gota.
Она' говори'т по-ру'сски и по-португа'льски. | Ela fala russo e português.
Э'то ма'ма. А где па'па? | Esta é a mãe. E onde está o pai?
Па'па — э'то мо'ре. | O pai é o mar.
«О'чень прия'тно!» — говори'т мо'ре. | "Muito prazer!", diz o mar.
+ ка'пля = gota
+ челове'к = pessoa
+ мо'ре = mar
? O que a Gota é? | Uma gota de água | Uma pessoa | Uma cidade
? Quem é o pai dela? | O mar | Um professor | O irmão

@cha a1u7 | Чай | O chá
У'тро. Го'та хо'чет есть. | É de manhã. A Gota quer comer.
Вот хлеб. Вот сыр. Вот я'блоко. | Aqui está o pão. Aqui está o queijo. Aqui está a maçã.
«Нет, — говори'т Го'та. — Я не ем хлеб». | "Não", diz a Gota. "Eu não como pão."
«А что ты ешь?» | "E o que você come?"
«Я пью. Я пью во'ду». | "Eu bebo. Eu bebo água."
Вот чай. Чай горя'чий! | Aqui está o chá. O chá está quente!
Го'та говори'т: «Нет, спаси'бо! Э'то не чай, э'то са'уна». | A Gota diz: "Não, obrigada! Isso não é chá, é uma sauna."
+ горя'чий = quente
+ са'уна = sauna
? O que a Gota bebe? | Água | Chá | Leite
? Por que ela não quer o chá? | Está quente demais | Está sem açúcar | Ela não gosta de queijo

@cade a1u8 | Где Го'та? | Cadê a Gota?
Го'та до'ма? Нет, она' не до'ма. | A Gota está em casa? Não, ela não está em casa.
Го'та в шко'ле? Нет, она' не в шко'ле. | A Gota está na escola? Não, ela não está na escola.
Мо'жет быть, она' в па'рке? | Talvez ela esteja no parque?
В па'рке соба'ка и ма'льчик. А Го'ты нет. | No parque há um cachorro e um menino. E nada da Gota.
«Го'та, где ты?» | "Gota, cadê você?"
«Я здесь! Я в стака'не!» | "Estou aqui! Estou no copo!"
Стака'н на столе'. Го'та в стака'не. Она' спит. | O copo está na mesa. A Gota está no copo. Ela está dormindo.
+ мо'жет быть = talvez
+ стака'н = copo
+ спать = dormir
? Onde a Gota estava? | Dentro do copo | No parque | Na escola
? O que ela estava fazendo? | Dormindo | Comendo | Lendo

@segunda a1u12 | Понеде'льник | Segunda-feira
Сего'дня понеде'льник. Семь часо'в. | Hoje é segunda-feira. Sete horas.
Го'та не лю'бит понеде'льник. | A Gota não gosta de segunda-feira.
Во вто'рник хорошо'. В сре'ду о'чень хорошо'. | Na terça é bom. Na quarta é muito bom.
В пя'тницу отли'чно! | Na sexta é ótimo!
А понеде'льник — э'то ка'ша. | E segunda-feira é um mingau, tudo embolado.
«Го'та, у нас нет понеде'льника, — говори'т календа'рь. — Сего'дня суббо'та». | "Gota, não temos segunda-feira", diz o calendário. "Hoje é sábado."
«Суббо'та!» — говори'т Го'та. И спит. | "Sábado!", diz a Gota. E dorme.
+ ка'ша = mingau
+ календа'рь = calendário
? Que dia a Gota acha que é? | Segunda | Terça | Sexta
? E que dia era de verdade? | Sábado | Segunda | Quarta

@ontem a1u15 | Вчера' | Ontem
Вчера' Го'та была' в шко'ле. | Ontem a Gota esteve na escola.
У'тром она' чита'ла и слу'шала. | De manhã ela leu e escutou.
Учи'тель говори'л о'чень ме'дленно. | O professor falava muito devagar.
Го'та слу'шала, слу'шала... и пото'м уже' спала'. | A Gota escutou, escutou... e depois já estava dormindo.
«Го'та! Что я говори'л?» | "Gota! O que eu estava dizendo?"
«Вы говори'ли: "Го'та!"» | "O senhor dizia: 'Gota!'"
Де'ти смея'лись. И учи'тель то'же смея'лся. | As crianças riram. E o professor também riu.
+ учи'тель = professor
+ смея'ться = rir
+ то'же = também
? O que aconteceu com a Gota na aula? | Ela dormiu | Ela chorou | Ela foi embora
? O professor ficou bravo? | Não, ele riu também | Sim, muito | Ele não percebeu

@mar a1u17 | Го'та е'дет на мо'ре | A Gota vai ao mar
Сего'дня Го'та е'дет на мо'ре. | Hoje a Gota vai ao mar.
Она' е'дет на авто'бусе. | Ela vai de ônibus.
В авто'бусе жа'рко. О'чень жа'рко! | No ônibus está quente. Muito quente!
Го'та ста'ла ма'ленькой. | A Gota ficou pequena.
Пото'м о'чень ма'ленькой. | Depois, muito pequena.
«Мне пло'хо!» — говори'т Го'та. | "Estou passando mal!", diz a Gota.
Она' смо'трит в окно'. На у'лице идёт дождь! | Ela olha pela janela. Lá fora está chovendo!
Где Го'та? Она' уже' на у'лице. И она' опя'ть больша'я! | Cadê a Gota? Ela já está lá fora. E está grande de novo!
+ мо'ре = mar
+ ста'ла = ficou, virou
+ опя'ть = de novo
? Por que a Gota ficou pequena? | Estava muito quente | Estava com fome | O ônibus era pequeno
? O que ajudou a Gota? | A chuva | O mar | O motorista

@cafe a1u18 | В кафе' | No café
Го'та в кафе'. Официа'нт спра'шивает: | A Gota está no café. O garçom pergunta:
«Что вы хоти'те?» | "O que deseja?"
«Мо'жно во'ду, пожа'луйста?» | "Pode ser uma água, por favor?"
И вот на столе' больша'я ча'шка воды'. | E ali na mesa está uma xícara grande de água.
«Вот вода'. А где де'вочка?» — говори'т официа'нт. | "Aqui está a água. E cadê a menina?", diz o garçom.
«Я здесь! Я в ча'шке!» — говори'т Го'та. | "Estou aqui! Estou na xícara!", diz a Gota.
«О'чень прия'тно. Вот счёт: две ча'шки». | "Muito prazer. Aqui está a conta: duas xícaras."
+ кафе' = café (o lugar)
+ спра'шивать = perguntar
? O que a Gota pediu? | Água | Suco | Chá
? Por que o garçom não via a Gota? | Ela estava dentro da xícara | Ela foi embora | Ela estava debaixo da mesa

@gelo a1u21 | Го'та боле'ет | A Gota está doente
Зима'. На у'лице ми'нус два'дцать. | É inverno. Lá fora faz menos vinte.
Го'та говори'т: «Мне хо'лодно. У меня' боли'т голова'. И спина'. И живо'т». | A Gota diz: "Estou com frio. Estou com dor de cabeça. E nas costas. E na barriga."
Врач смо'трит: «Вам не ну'жно лека'рство. Вы лёд!» | O médico olha: "A senhora não precisa de remédio. A senhora é gelo!"
«Что де'лать, до'ктор?» | "O que eu faço, doutor?"
«Вам ну'жно отдыха'ть до'ма. Чай, одея'ло и ру'сский фильм». | "Precisa descansar em casa. Chá, cobertor e um filme russo."
Ве'чером Го'та уже' не лёд. Го'та опя'ть вода'. | À noite a Gota já não é gelo. A Gota é água de novo.
Но она' пла'чет: фильм о'чень плохо'й. | Mas ela está chorando: o filme é muito ruim.
+ лёд = gelo
+ одея'ло = cobertor
+ пла'кать = chorar
? Qual era o problema da Gota? | Ela virou gelo | Ela estava com tosse | Ela caiu
? Por que ela chora no fim? | O filme é muito ruim | A cabeça dói | Ela está com frio

@plano a1u23 | Большо'й план | O grande plano
«За'втра я бу'ду учи'ть ру'сский, — говори'т Го'та. — Пять часо'в!» | "Amanhã eu vou estudar russo", diz a Gota. "Cinco horas!"
«Я бу'ду чита'ть, писа'ть и говори'ть». | "Eu vou ler, escrever e falar."
А у'тром Го'та спит. | Mas de manhã a Gota dorme.
«Послеза'втра!» — говори'т она'. | "Depois de amanhã!", diz ela.
Её друг улыба'ется: «Не пять часо'в. Пять мину'т». | O amigo dela sorri: "Cinco horas, não. Cinco minutos."
Го'та у'чит ру'сский пять мину'т. И за'втра пять мину'т. | A Gota estuda russo cinco minutos. E amanhã, cinco minutos.
И она' говори'т по-ру'сски ка'ждый день. | E ela fala russo todo dia.
+ послеза'втра = depois de amanhã
+ улыба'ться = sorrir
? Qual conselho o amigo deu? | Estudar cinco minutos | Estudar cinco horas | Dormir mais
? O que mudou no fim? | Ela estuda um pouco todo dia | Ela desistiu | Ela só estuda no sábado

@feira a2u3 | На ры'нке | Na feira
Го'та пошла' на ры'нок. | A Gota foi à feira.
«Ско'лько сто'ит килогра'мм я'блок?» | "Quanto custa um quilo de maçãs?"
«Сто рубле'й». | "Cem rublos."
«А два я'блока?» | "E duas maçãs?"
«Де'вушка, у вас есть де'ньги?» — говори'т продаве'ц. | "Moça, você tem dinheiro?", diz o vendedor.
У Го'ты бы'ло мно'го воды', но не' было де'нег. | A Gota tinha muita água, mas não tinha dinheiro.
Бы'ло жа'рко. Я'блоки бы'ли гря'зные. | Fazia calor. As maçãs estavam sujas.
Го'та помы'ла все я'блоки. | A Gota lavou todas as maçãs.
Продаве'ц дал ей пять я'блок и сказа'л: «Приходи'те за'втра!» | O vendedor deu cinco maçãs a ela e disse: "Volte amanhã!"
+ ры'нок = feira, mercado
+ гря'зный = sujo
? O que faltava pra Gota? | Dinheiro | Tempo | Água
? Como ela conseguiu as maçãs? | Lavou todas as maçãs | Pediu emprestado | Pagou cem rublos

@gato a2u6 | Кот и Го'та | O gato e a Gota
У моего' сосе'да есть кот. Кота' зову'т Борщ. | Meu vizinho tem um gato. O gato se chama Borsch.
Борщ бои'тся воды'. | O Borsch tem medo de água.
Го'та хо'чет дружи'ть с кото'м. | A Gota quer ser amiga do gato.
Она' говори'т с ним о пого'де, о ры'бе и о пти'цах. | Ela fala com ele do tempo, de peixe e de passarinhos.
Кот сиди'т под столо'м и молчи'т. | O gato fica embaixo da mesa, calado.
Ве'чером Го'та сиде'ла на окне' с молоко'м. | À noite a Gota estava sentada na janela com um leite.
Кот сел ря'дом с ней. | O gato sentou do lado dela.
«Ты не вода', — сказа'л он. — Ты друг». | "Você não é água", disse ele. "Você é uma amiga."
+ дружи'ть = ser amigo
+ молча'ть = ficar calado
? Do que o gato tem medo? | De água | De peixe | Do vizinho
? O que fez o gato chegar perto? | Ela esperou na janela com leite | Ela gritou o nome dele | Ela comprou um peixe

@onibus a2u9 | Не тот авто'бус | O ônibus errado
Го'та е'хала на рабо'ту на авто'бусе. | A Gota ia de ônibus pro trabalho.
Она' чита'ла кни'гу и не смотре'ла в окно'. | Ela lia um livro e não olhava pela janela.
Пото'м она' посмотре'ла в окно', а вокру'г лес. | Depois ela olhou pela janela, e em volta era só mata.
«Извини'те, э'то центр?» — сказа'ла она' води'телю. | "Com licença, aqui é o centro?", disse ela ao motorista.
«Нет, де'вушка. Э'то после'дняя остано'вка». | "Não, moça. É o ponto final."
«А когда' сле'дующий авто'бус?» | "E quando é o próximo ônibus?"
«За'втра у'тром». | "Amanhã de manhã."
Го'та вы'шла и уви'дела о'зеро. | A Gota desceu e viu um lago.
О'зеро бы'ло тако'е краси'вое, что она' забы'ла о рабо'те. | O lago era tão bonito que ela esqueceu do trabalho.
Иногда' не тот авто'бус — и'менно тот. | Às vezes o ônibus errado é justamente o certo.
+ вокру'г = em volta
+ о'зеро = lago
? Por que ela perdeu o ponto? | Estava lendo | Estava dormindo | Estava falando com o motorista
? O que ela achou no fim da linha? | Um lago bonito | O trabalho | Uma livraria

@chuva a2u12 | Весь день идёт дождь | Chove o dia todo
Никто' не лю'бит дождь. А Го'та лю'бит. | Ninguém gosta de chuva. Mas a Gota gosta.
Она' просыпа'ется ра'но, одева'ется и выхо'дит на у'лицу. | Ela acorda cedo, se veste e sai pra rua.
На у'лице она' встреча'ется с ты'сячей сестёр. | Na rua ela se encontra com mil irmãs.
«Приве'т! Ты отку'да?» — «Из А'нглии!» | "Oi! Você é de onde?" "Da Inglaterra!"
«А ты?» — «Я с кры'ши». | "E você?" "Eu sou do telhado."
Они' смею'тся, па'дают и опя'ть поднима'ются. | Elas riem, caem e sobem de novo.
Ве'чером дождь зака'нчивается. Сёстры проща'ются. | À noite a chuva acaba. As irmãs se despedem.
«До встре'чи в облака'х!» | "A gente se vê nas nuvens!"
+ кры'ша = telhado
+ проща'ться = despedir-se
? Quem são as irmãs da Gota? | As gotas da chuva | As vizinhas | As nuvens
? Onde elas vão se encontrar de novo? | Nas nuvens | No telhado | Na Inglaterra

@perdida a2u15 | Го'та потеря'лась | A Gota se perdeu
Го'та гуля'ла в це'нтре и потеря'лась. | A Gota passeava no centro e se perdeu.
Телефо'н не рабо'тал. | O celular não funcionava.
«Скажи'те, пожа'луйста, как пройти' к метро'?» | "Por favor, como chego ao metrô?"
«Иди'те пря'мо до теа'тра, пото'м поверни'те нале'во», — сказа'ла ба'бушка. | "Vá reto até o teatro, depois vire à esquerda", disse uma senhora.
Го'та пошла' пря'мо. Теа'тра не' было. | A Gota foi reto. Não havia teatro nenhum.
«Теа'тр? Его' закры'ли де'сять лет наза'д!» — сказа'л студе'нт. | "Teatro? Fechou faz dez anos!", disse um estudante.
Го'та верну'лась к ба'бушке. | A Gota voltou até a senhora.
«Да, я зна'ю, — улыбну'лась ба'бушка. — Но я по'мню, как там бы'ло краси'во. Пойдёмте, я покажу' вам метро'». | "Sim, eu sei", sorriu a senhora. "Mas eu lembro como lá era bonito. Venha, eu lhe mostro o metrô."
+ потеря'ться = perder-se
+ верну'ться = voltar
? Por que o caminho não deu certo? | O teatro não existe mais | O metrô estava fechado | Ela virou à direita
? O que a senhora fez no fim? | Foi com ela até o metrô | Pediu desculpa e saiu | Chamou o estudante

@quarto a2u17 | Но'вая кварти'ра | O apartamento novo
Го'та сняла' кварти'ру. Ма'ленькую: одна' ча'шка на по'лке. | A Gota alugou um apartamento. Pequeno: uma xícara na prateleira.
Сле'ва живёт са'харница, спра'ва — ча'йник. | À esquerda mora o açucareiro, à direita, a chaleira.
Ча'йник — шу'мный сосе'д. Ка'ждое у'тро он кричи'т. | A chaleira é uma vizinha barulhenta. Toda manhã ela grita.
«Мо'жно поти'ше?» — попроси'ла Го'та. | "Dá pra ser mais baixo?", pediu a Gota.
«Извини', я так просыпа'юсь», — отве'тил ча'йник. | "Desculpa, é assim que eu acordo", respondeu a chaleira.
Но у Го'ты есть иде'я: она' купи'ла на ры'нке цвето'к для сосе'да. | Mas a Gota tem uma ideia: comprou na feira uma flor pra vizinha.
Тепе'рь ка'ждое у'тро он кричи'т: «До'брое у'тро, Го'та!» | Agora toda manhã ela grita: "Bom dia, Gota!"
И э'то совсе'м друго'е де'ло. | E isso é outra história.
+ ча'йник = chaleira
+ крича'ть = gritar
? Onde a Gota mora agora? | Numa xícara na prateleira | Numa casa com jardim | Dentro da chaleira
? O que mudou no fim? | A chaleira grita "bom dia" pra ela | A chaleira foi embora | A Gota se mudou

@trem a2u20 | По'езд Москва' — Владивосто'к | O trem Moscou-Vladivostok
По'езд идёт семь дней. Го'та купи'ла биле'т у окна'. | O trem leva sete dias. A Gota comprou uma passagem na janela.
В пе'рвый день она' смотре'ла на леса'. | No primeiro dia ela olhou as florestas.
Во второ'й день она' то'же смотре'ла на леса'. | No segundo dia ela também olhou as florestas.
На тре'тий день сосе'дка дала' ей пирожо'к и чай. | No terceiro dia a vizinha de banco deu a ela um bolinho e chá.
На четвёртый день они' уже' зна'ли всё друг о дру'ге. | No quarto dia elas já sabiam tudo uma da outra.
На седьмо'й день по'езд прие'хал на вокза'л. | No sétimo dia o trem chegou à estação.
«Кака'я больша'я страна'!» — сказа'ла Го'та. | "Que país grande!", disse a Gota.
«Да, — отве'тила сосе'дка. — Но в по'езде она' ма'ленькая». | "É", respondeu a vizinha. "Mas dentro do trem ela é pequena."
+ пирожо'к = bolinho recheado
+ друг о дру'ге = um do outro
? Quantos dias dura a viagem? | Sete | Quatro | Dez
? Por que o país fica pequeno no trem? | As pessoas ficam próximas | A janela é pequena | O trem é rápido

@rio b1u3 | Че'рез ре'ку | Atravessando o rio
Го'те ну'жно бы'ло перейти' ре'ку. | A Gota precisava atravessar o rio.
Моста' не' было, а ло'дка уже' уплыла'. | Não havia ponte, e o barco já tinha ido embora.
«Ты же вода'! — засмея'лась ры'ба. — Про'сто войди'». | "Mas você é água!", riu o peixe. "É só entrar."
«Е'сли я войду', я не вы'йду, — сказа'ла Го'та. — Я ста'ну реко'й». | "Se eu entrar, eu não saio", disse a Gota. "Eu viro rio."
Ры'ба поду'мала и приплыла' с больши'м листо'м. | O peixe pensou e veio nadando com uma folha grande.
Го'та се'ла на лист, и они' переплы'ли на друго'й бе'рег. | A Gota sentou na folha, e eles atravessaram pra outra margem.
«Спаси'бо! Что я тебе' должна'?» | "Obrigada! O que eu te devo?"
«Когда' ста'нешь мо'рем, не забу'дь обо мне'». | "Quando você virar mar, não se esqueça de mim."
+ бе'рег = margem
+ ло'дка = barco
? Por que a Gota não quis entrar no rio? | Ela viraria parte do rio | A água estava fria | Ela não sabe nadar
? O que o peixe pediu em troca? | Que ela não o esquecesse | Uma folha | Comida

@sefosse b1u4 | Е'сли бы я была' больша'я | Se eu fosse grande
«Е'сли бы я была' больша'я, я была' бы океа'ном», — ду'мала Го'та. | "Se eu fosse grande, eu seria um oceano", pensava a Gota.
«По мне пла'вали бы корабли'. Обо мне' писа'ли бы стихи'». | "Navios navegariam em mim. Escreveriam poemas sobre mim."
Но'чью ей присни'лся сон: она' — океа'н. | À noite ela teve um sonho: ela é o oceano.
Все на неё смотре'ли, но никто' с ней не говори'л. | Todos olhavam pra ela, mas ninguém falava com ela.
Никто' не спра'шивал: «Го'та, как дела'?» | Ninguém perguntava: "Gota, tudo bem?"
У'тром она' просну'лась в свое'й ча'шке. | De manhã ela acordou na sua xícara.
«До'брое у'тро, Го'та! Как спала'?» — спроси'л ча'йник. | "Bom dia, Gota! Dormiu bem?", perguntou a chaleira.
«Как хорошо', что я ма'ленькая!» — отве'тила она'. | "Que bom que eu sou pequena!", respondeu ela.
+ кора'бль = navio
+ присни'ться = aparecer em sonho
? Como era ser oceano no sonho? | Todos olhavam, mas ninguém conversava | Era divertido | Fazia frio
? O que ela concluiu? | Que é bom ser pequena | Que quer ser oceano | Que precisa dormir mais

@vizinho b1u8 | Сосе'д сказа'л, что... | O vizinho disse que...
Сосе'д сказа'л ча'йнику, что Го'та уезжа'ет. | O vizinho disse à chaleira que a Gota vai viajar.
Ча'йник сказа'л са'харнице, что Го'та уезжа'ет навсегда'. | A chaleira disse ao açucareiro que a Gota vai embora pra sempre.
Са'харница сказа'ла ло'жке, что Го'та уезжа'ет навсегда' и ни с кем не попроща'лась. | O açucareiro disse à colher que a Gota vai embora pra sempre e não se despediu de ninguém.
Ве'чером все пришли' к Го'те и пла'кали. | À noite todos foram até a Gota e choraram.
«Что случи'лось?» — удиви'лась она'. | "O que aconteceu?", ela se espantou.
«Ты уезжа'ешь навсегда'!» | "Você vai embora pra sempre!"
«Я е'ду на выходны'е к ма'ме, — сказа'ла Го'та. — Верну'сь в понеде'льник». | "Eu vou passar o fim de semana na casa da minha mãe", disse a Gota. "Volto na segunda."
Все посмотре'ли на сосе'да. Сосе'д посмотре'л в окно'. | Todos olharam pro vizinho. O vizinho olhou pela janela.
+ навсегда' = para sempre
+ удиви'ться = espantar-se
? Pra onde a Gota ia de verdade? | Pra casa da mãe, no fim de semana | Pra outro país | Pra lugar nenhum
? O que a história mostra? | A notícia aumenta a cada boca | A Gota mentiu | A colher não gosta dela

@neve b1u12 | Пока' шёл снег | Enquanto nevava
Пока' шёл снег, Го'та сиде'ла у окна' и ждала' дру'га. | Enquanto nevava, a Gota ficou na janela esperando um amigo.
Он обеща'л прийти' в шесть. Бы'ло уже' во'семь. | Ele prometeu vir às seis. Já eram oito.
Она' звони'ла ему' три ра'за, но он не отвеча'л. | Ela ligou três vezes, mas ele não atendia.
Когда' снег ко'нчился, в дверь постуча'ли. | Quando a neve parou, bateram à porta.
На поро'ге стоя'л друг, весь бе'лый. | Na porta estava o amigo, todo branco.
«Почему' ты так до'лго?» — спроси'ла Го'та. | "Por que você demorou tanto?", perguntou a Gota.
«Я познако'мился с твое'й сестро'й, — отве'тил он и показа'л снежи'нку на рукаве'. — Она' лете'ла к тебе' от са'мых облако'в». | "Conheci a sua irmã", respondeu ele, e mostrou um floco de neve na manga. "Ela vinha te ver desde lá das nuvens."
+ поро'г = soleira da porta
+ рука'в = manga
? Quanto o amigo se atrasou? | Mais de duas horas | Seis horas | Oito horas
? Quem ele trouxe? | Um floco de neve, a irmã dela | Outro amigo | Um presente

@baikal b1u17 | Байка'л | O Baikal
Говоря'т, что в Байка'ле пя'тая часть всей пре'сной воды' на Земле'. | Dizem que no Baikal está um quinto de toda a água doce da Terra.
Го'та мечта'ла уви'деть э'то о'зеро с де'тства. | A Gota sonhava em ver esse lago desde criança.
Когда' она' подошла' к бе'регу, она' не нашла' слов. | Quando chegou à margem, ficou sem palavras.
Вода' была' така'я прозра'чная, что бы'ло ви'дно ка'мни на дне. | A água era tão transparente que se viam as pedras no fundo.
«Тебе' два'дцать пять миллио'нов лет? — спроси'ла Го'та. — Ты са'мое ста'рое о'зеро в ми'ре!» | "Você tem vinte e cinco milhões de anos?", perguntou a Gota. "Você é o lago mais velho do mundo!"
«Да, — отве'тил Байка'л. — И зна'ешь, что я по'нял за э'то вре'мя?» | "Tenho", respondeu o Baikal. "E sabe o que eu entendi nesse tempo?"
«Что?» | "O quê?"
«Что ка'ждая ка'пля важна'». | "Que cada gota é importante."
+ прозра'чный = transparente
+ дно = fundo
? O que o Baikal tem de especial? | Um quinto da água doce do planeta | É o lago mais novo | A água é salgada
? O que o lago aprendeu? | Que cada gota importa | Que o frio passa | Que é melhor ser mar

@carta b1u19 | Письмо' дру'гу | Carta a um amigo
Дорого'й друг! Прости', что я так до'лго не писа'ла. | Querido amigo! Perdoe por eu ter demorado tanto a escrever.
Мы поссо'рились из-за ерунды', и я жале'ю об э'том. | Nós brigamos por uma bobagem, e eu me arrependo disso.
Ты сказа'л, что я сли'шком чувстви'тельная. Да, я ка'пля! | Você disse que eu sou sensível demais. Sim, eu sou uma gota!
Но без тебя' в ча'шке ста'ло ти'хо и ску'чно. | Mas sem você a xícara ficou silenciosa e sem graça.
Дава'й помири'мся. Приходи' в суббо'ту на чай. | Vamos fazer as pazes. Venha no sábado tomar chá.
Я обеща'ю не па'дать тебе' на кни'гу. | Prometo não cair no seu livro.
Твоя' Го'та. | Sua Gota.
P. S. Письмо' немно'го мо'крое. Извини'. | P.S. A carta está um pouco molhada. Desculpe.
+ поссо'риться = brigar
+ помири'ться = fazer as pazes
? Por que ela escreve? | Pra fazer as pazes | Pra contar uma viagem | Pra pedir um livro
? Por que a carta está molhada? | Porque quem escreveu é uma gota | Choveu | Caiu chá

@voltando b2u3 | Возвраща'ясь домо'й | Voltando pra casa
Возвраща'ясь домо'й, Го'та услы'шала стра'нный звук. | Voltando pra casa, a Gota ouviu um som estranho.
Останови'вшись у ста'рого коло'дца, она' загляну'ла внутрь. | Parando junto a um poço velho, ela olhou lá dentro.
«Кто там?» — кри'кнула она', не наде'ясь на отве'т. | "Quem está aí?", gritou ela, sem esperar resposta.
«Кто там?» — отве'тил коло'дец, повторя'я её го'лос. | "Quem está aí?", respondeu o poço, repetindo a voz dela.
«Я Го'та!» — «Я Го'та!» | "Eu sou a Gota!" "Eu sou a Gota!"
Поду'мав, она' сказа'ла: «Ты не одна'». | Depois de pensar, ela disse: "Você não está sozinha."
«Ты не одна'», — ти'хо повтори'л коло'дец. | "Você não está sozinha", repetiu o poço baixinho.
Уходя', Го'та улыба'лась: иногда' доста'точно само'й сказа'ть ну'жное сло'во. | Ao ir embora, a Gota sorria: às vezes basta dizer você mesma a palavra de que precisa.
+ коло'дец = poço
+ загляну'ть = espiar dentro
? Quem respondia do poço? | O eco da voz dela | Outra gota | Um vizinho
? O que ela entendeu? | Que ela mesma pode dizer o que precisa ouvir | Que o poço é perigoso | Que estava perdida

@lift b2u7 | Спор в ли'фте | A discussão no elevador
Лифт останови'лся ме'жду тре'тьим и четвёртым этажо'м. | O elevador parou entre o terceiro e o quarto andar.
Внутри' бы'ли Го'та, профе'ссор и ма'льчик с самока'том. | Dentro estavam a Gota, um professor e um menino com um patinete.
«С нау'чной то'чки зре'ния, — на'чал профе'ссор, — на'до сохраня'ть споко'йствие». | "Do ponto de vista científico", começou o professor, "é preciso manter a calma."
«А по-мо'ему, на'до нажа'ть на кно'пку», — возрази'л ма'льчик. | "E na minha opinião tem que apertar o botão", retrucou o menino.
«На каку'ю и'менно? Их два'дцать!» | "Qual exatamente? São vinte!"
Пока' они' спо'рили, Го'та прочита'ла ма'ленькую на'дпись: «В слу'чае остано'вки нажми'те зелёную кно'пку». | Enquanto eles discutiam, a Gota leu um aviso pequeno: "Em caso de parada, aperte o verde."
Она' нажа'ла, и лифт пое'хал. | Ela apertou, e o elevador andou.
«Я так и ду'мал!» — сказа'ли о'ба. | "Foi o que eu pensei!", disseram os dois.
+ кно'пка = botão
+ возрази'ть = retrucar
? Quem resolveu o problema? | A Gota, que leu o aviso | O professor | O menino
? Qual é a ironia do final? | Os dois dizem que já sabiam | O elevador para de novo | O botão era vermelho

@fila b2u11 | О'чередь | A fila
Го'та вста'ла в о'чередь, не зна'я, за чем она'. | A Gota entrou numa fila sem saber pra que era.
«Вы после'дняя?» — спроси'ли её сза'ди. | "Você é a última?", perguntaram atrás dela.
«Да, я после'дняя», — го'рдо отве'тила Го'та. | "Sim, sou a última", respondeu a Gota com orgulho.
За час она' узна'ла о здоро'вье, поли'тике и чужи'х де'тях бо'льше, чем за весь год. | Em uma hora ela soube mais sobre saúde, política e filhos dos outros do que no ano todo.
Кто'-то подели'лся с ней бутербро'дом. | Alguém dividiu um sanduíche com ela.
Наконе'ц подошла' её о'чередь. За столо'м сиде'л уста'лый мужчи'на. | Finalmente chegou a vez dela. Atrás da mesa estava um homem cansado.
«Вам что?» — «А что у вас есть?» | "O que deseja?" "E o que vocês têm?"
«Ничего'. Мы закры'лись час наза'д». | "Nada. Fechamos faz uma hora."
Но Го'та не жале'ла: она' стоя'ла не за че'м-то, а с ке'м-то. | Mas a Gota não se arrependeu: ela não estava ali por alguma coisa, e sim com alguém.
+ о'чередь = fila; vez
+ подели'ться = dividir
? O que havia no fim da fila? | Nada, já tinha fechado | Sanduíche | Um presente
? Por que a Gota não se arrependeu? | Ficou em boa companhia | Ganhou dinheiro | Foi a primeira

@devagar c1u3 | Ти'ше е'дешь | Devagar se vai
Черепа'ха предложи'ла Го'те пойти' в го'род вме'сте. | A tartaruga convidou a Gota pra irem juntas à cidade.
«С тобо'й мы дойдём к зиме'», — вздохну'ла Го'та и пры'гнула в руче'й. | "Com você a gente chega no inverno", suspirou a Gota, e pulou no riacho.
Руче'й нёс её бы'стро: ка'мни, ко'рни, поворо'т, ещё поворо'т. | O riacho a levava rápido: pedras, raízes, uma curva, outra curva.
К ве'черу руче'й привёл её в боло'то. | Ao anoitecer, o riacho a levou a um pântano.
Три дня она' выбира'лась отту'да, и на доро'ге её ждала'... черепа'ха. | Ela levou três dias pra sair de lá, e na estrada a esperava... a tartaruga.
«Ти'ше е'дешь — да'льше бу'дешь», — сказа'ла черепа'ха без вся'кой насме'шки. | "Quem vai devagar vai mais longe", disse a tartaruga, sem nenhuma zombaria.
«Зато' я зна'ю, где боло'то», — отве'тила Го'та, и они' о'бе рассмея'лись. | "Em compensação, eu sei onde fica o pântano", respondeu a Gota, e as duas caíram na risada.
+ руче'й = riacho
+ боло'то = pântano
? O que aconteceu com a Gota no riacho? | Foi parar num pântano | Chegou primeiro | Dormiu
? O que quer dizer o provérbio? | Devagar se vai ao longe | Quem cedo madruga | Água mole em pedra dura

@ultima c1u8 | После'дняя ка'пля | A gota d'água
В ка'ждой исто'рии её обвиня'ли: «Э'то была' после'дняя ка'пля!» | Em toda história a culpa era dela: "Essa foi a gota d'água!"
Начина'лись ссо'ры, ру'шились пла'ны, хло'пали две'ри, а винова'та была' она'. | Começavam brigas, planos desabavam, portas batiam, e a culpada era ela.
Одна'жды Го'та не вы'держала и пришла' в суд. | Um dia a Gota não aguentou e foi ao tribunal.
«Ва'ша честь, — сказа'ла она', — ча'ша была' полна' до меня'. | "Excelência", disse ela, "a taça já estava cheia antes de mim.
Почему' никто' не спроси'л про предпосле'днюю ка'плю? И про ту, что была' до неё?» | Por que ninguém perguntou da penúltima gota? E da que veio antes dela?"
В за'ле ста'ло ти'хо. Судья' до'лго смотре'л на свой стака'н. | A sala ficou em silêncio. O juiz olhou longamente pro seu copo.
«Опра'вдана, — наконе'ц произнёс он. — Впредь прошу' следи'ть за ча'шей, а не за ка'плей». | "Absolvida", pronunciou enfim. "De agora em diante, peço que cuidem da taça, e não da gota."
+ ча'ша = taça, cálice
+ опра'вданный = absolvido
? Qual expressão a história leva ao pé da letra? | "A gota d'água" | "Fazer tempestade em copo d'água" | "Água mole em pedra dura"
? Qual foi o argumento da Gota? | O problema se acumulou antes dela | Ela não estava lá | O copo era pequeno

@previsao c1u9 | Прогно'з пого'ды | A previsão do tempo
«За'втра без оса'дков», — уве'ренно сообщи'л веду'щий. | "Amanhã sem chuva", informou com segurança o apresentador.
Го'та, сидя'щая в о'блаке, посмотре'ла вниз и вздохну'ла. | A Gota, sentada na nuvem, olhou pra baixo e suspirou.
«Коне'чно, — сказа'ла она'. — Нас ведь никто' не спра'шивал». | "Claro", disse ela. "Afinal, ninguém perguntou pra gente."
На сле'дующий день го'род вы'шел без зонто'в, в све'тлых брю'ках и в отли'чном настрое'нии. | No dia seguinte a cidade saiu sem guarda-chuva, de calça clara e de ótimo humor.
В по'лдень Го'та скома'ндовала: «Де'вочки, пое'хали!» | Ao meio-dia a Gota comandou: "Meninas, vamos nessa!"
Ве'чером веду'щий, мо'крый до ни'тки, заяви'л: «Как мы и предупрежда'ли, возмо'жны небольши'е дожди'». | À noite o apresentador, ensopado até os ossos, declarou: "Como avisamos, são possíveis chuvas fracas."
«Вот э'то я называ'ю тво'рческим подхо'дом к фа'ктам», — восхити'лась Го'та. | "Isso é o que eu chamo de abordagem criativa dos fatos", admirou-se a Gota.
+ оса'дки = precipitação, chuva
+ мо'крый до ни'тки = ensopado
? O que o apresentador fez à noite? | Fingiu que tinha avisado | Pediu desculpa | Faltou ao trabalho
? O elogio da Gota no final é... | irônico | sincero | triste
`;

export type LinhaH = { ru: string; pt: string };
export type Pergunta = { q: string; op: string[] };
export type Historia = { id: string; desde: string; titulo: string; pt: string; linhas: LinhaH[]; novas: { ru: string; pt: string }[]; perguntas: Pergunta[] };

export const historias = porLingua((): Historia[] => {
  const lidas: Historia[] = [];
  let h: Historia;
  for (const crua of (ingles() ? HISTORIAS_EN : texto).split('\n')) {
    const l = comCrase(crua.trim());
    if (!l) continue;
    if (l[0] === '@') {
      const [cab, titulo, pt] = l.slice(1).split(' | ');
      const [id, desde] = cab.split(' ');
      h = { id, desde, titulo, pt, linhas: [], novas: [], perguntas: [] }; lidas.push(h);
    } else if (l[0] === '+') { const [ru, pt] = l.slice(2).split(' = '); h!.novas.push({ ru: ru.trim(), pt: pt.trim() }); }
    else if (l[0] === '?') { const [q, ...op] = l.slice(2).split(' | '); h!.perguntas.push({ q, op }); }
    else { const [ru, pt] = l.split(' | '); h!.linhas.push({ ru: ru.trim(), pt: (pt ?? '').trim() }); }
  }
  return ingles() ? naTrilha(lidas) : lidas;
});
