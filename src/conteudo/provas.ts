import { ingles, porLingua } from '../lingua';
import { comCrase } from '../metodo/ler';
import { PROVAS_EN } from './ingles/provas';

// Prova de fim de nível, no formato da prova oficial russa (ТРКИ): cinco partes, e pra passar
// precisa de 66% em cada uma. A parte de gramática é sorteada das frases inéditas do nível.
// L título = texto pra ler   O título = texto só pra ouvir (M: homem, F: mulher)
// ? pergunta | certa | errada | errada
// E tarefa | mínimo de palavras | item=padrões ; item=padrões
// S pergunta | português | padrões
const texto = `
@A1
L Письмо' из Каза'ни
Приве'т! Меня' зову'т Тиму'р. Мне шестна'дцать лет. | Oi! Eu me chamo Timur. Tenho dezesseis anos.
Я живу' в Каза'ни. Э'то большо'й и краси'вый го'род. | Eu moro em Kazan. É uma cidade grande e bonita.
У меня' есть брат и соба'ка. Соба'ку зову'т Снег, потому' что она' бе'лая. | Eu tenho um irmão e um cachorro. O cachorro se chama Neve, porque é branco.
У'тром я иду' в шко'лу, а ве'чером игра'ю в ша'хматы. | De manhã eu vou à escola, e de noite jogo xadrez.
Вчера' бы'ло хо'лодно, и мы бы'ли до'ма. Мы смотре'ли фильм и пи'ли чай. | Ontem estava frio e ficamos em casa. Vimos um filme e tomamos chá.
Ле'том я бу'ду отдыха'ть на мо'ре. А что лю'бишь де'лать ты? | No verão vou descansar no mar. E você, o que gosta de fazer?
? Где живёт Тиму'р? | В Каза'ни. | В Москве'. | На мо'ре.
? Почему' соба'ку зову'т Снег? | Она' бе'лая. | Она' лю'бит зи'му. | Она' ма'ленькая.
? Что Тиму'р де'лает ве'чером? | Игра'ет в ша'хматы. | Идёт в шко'лу. | Гото'вит у'жин.
? Где он был вчера'? | До'ма. | В кино'. | В шко'ле.
O В магази'не
F Здра'вствуйте! Что вы хоти'те? | Olá! O que deseja?
M Здра'вствуйте. Да'йте, пожа'луйста, хлеб и сыр. | Olá. Me dê pão e queijo, por favor.
F Хлеб есть, а сы'ра нет. Есть ма'сло и я'йца. | Pão tem, mas queijo não. Tem manteiga e ovos.
M Хорошо'. Тогда' хлеб и я'йца. Ско'лько э'то сто'ит? | Está bem. Então pão e ovos. Quanto custa?
F Сто пятьдеся'т рубле'й. | Cento e cinquenta rublos.
M У меня' две'сти. А где здесь ка'сса? | Tenho duzentos. E onde fica o caixa?
F Там, спра'ва. | Ali, à direita.
? Чего' нет в магази'не? | Сы'ра. | Хле'ба. | Яи'ц.
? Что он купи'л? | Хлеб и я'йца. | Хлеб и сыр. | Ма'сло и я'йца.
? Ско'лько э'то сто'ит? | Сто пятьдеся'т рубле'й. | Две'сти рубле'й. | Сто рубле'й.
? Где ка'сса? | Спра'ва. | Сле'ва. | На у'лице.
E Escreva pra um amigo novo: seu nome, onde você mora, quem é da sua família e o que gosta de fazer. | 20 | seu nome=зовут,имя ; onde mora=живу,из ; família=мам*,пап*,брат*,сестр*,семь* ; o que gosta de fazer=люблю,нравится
S Как вас зову'т? | Como você se chama? | зовут ...; имя ...
S Где вы живёте? | Onde você mora? | живу ...; в ...
S У вас есть брат и'ли сестра'? | Você tem irmão ou irmã? | да; нет; есть ...; сестра; брат
S Что вы де'лали вчера'? | O que você fez ontem? | читал*; работал*; играл*; смотрел*; слушал*; учил*; был* ...; спал*; гулял*
S Кака'я сего'дня пого'да? | Como está o tempo hoje? | хорош*; плох*; холодно; тепло; жарко; дождь; снег; солнце

@A2
L Объявле'ние
Мы и'щем сосе'да в кварти'ру недалеко' от це'нтра. | Procuramos alguém pra dividir um apartamento perto do centro.
Кварти'ра на пя'том этаже', три ко'мнаты, больша'я ку'хня. | O apartamento fica no quinto andar, três cômodos, cozinha grande.
Мы — Ка'тя и Анто'н, студе'нты медици'нского университе'та. | Nós somos Kátia e Anton, estudantes da faculdade de medicina.
У нас живёт кот, поэ'тому, е'сли вы бои'тесь живо'тных, кварти'ра вам не подойдёт. | Temos um gato, por isso, se você tem medo de animais, o apartamento não serve.
Кури'ть нельзя'. Го'сти мо'гут приходи'ть до десяти' ве'чера. | Não pode fumar. Visitas podem vir até as dez da noite.
Ко'мната сто'ит два'дцать ты'сяч рубле'й в ме'сяц. | O quarto custa vinte mil rublos por mês.
Звони'те по'сле шести', когда' мы возвраща'емся с учёбы. | Ligue depois das seis, quando voltamos da faculdade.
? Кого' и'щут Ка'тя и Анто'н? | Сосе'да. | Врача'. | Кота'.
? Кому' кварти'ра не подойдёт? | Тому', кто бои'тся живо'тных. | Тому', кто у'чится. | Тому', кто рабо'тает.
? До како'го ча'са мо'гут приходи'ть го'сти? | До десяти'. | До шести'. | До двена'дцати.
? Когда' на'до звони'ть? | Ве'чером. | У'тром. | Но'чью.
O Объявле'ние на вокза'ле
F Внима'ние! По'езд но'мер два'дцать семь Москва' — Каза'нь отправля'ется в девятна'дцать часо'в три'дцать мину'т. | Atenção! O trem número 27, Moscou-Kazan, parte às 19h30.
F Поса'дка на тре'тьем пути'. | Embarque na via três.
F По'езд из Санкт-Петербу'рга опа'здывает на со'рок мину'т из-за сне'га. | O trem de São Petersburgo está atrasado quarenta minutos por causa da neve.
F Пассажи'ров, кото'рые потеря'ли си'ний рюкза'к, про'сим подойти' к ка'ссе но'мер два. | Pedimos aos passageiros que perderam uma mochila azul que se dirijam ao caixa número dois.
? Отку'да отправля'ется по'езд в Каза'нь? | С тре'тьего пути'. | Со второ'го пути'. | С пе'рвого пути'.
? Почему' опа'здывает по'езд из Петербу'рга? | Из-за сне'га. | Из-за дождя'. | Из-за ава'рии.
? Что нашли' на вокза'ле? | Рюкза'к. | Биле'т. | Телефо'н.
? На ско'лько опа'здывает по'езд? | На со'рок мину'т. | На четы'рнадцать мину'т. | На четы'ре мину'ты.
E Escreva um anúncio ou uma mensagem alugando um quarto: onde fica, o que tem dentro, quanto custa e o que não pode. | 35 | onde fica=находится,недалеко,рядом,этаж*,улиц*,центр* ; o que tem=есть,стол*,кровать,шкаф*,кухн* ; quanto custa=стоит,рубл* ; o que não pode=нельзя,не
S Расскажи'те, что вы бу'дете де'лать в выходны'е. | Conte o que você vai fazer no fim de semana. | буду ...; пойду ...; поеду ...; в субботу ...; встреч* ...
S Как пройти' от ва'шего до'ма до магази'на? | Como se vai da sua casa até a loja? | прямо; налево; направо; потом ...; рядом
S У вас боли'т голова'. Что вы ска'жете врачу'? | Você está com dor de cabeça. O que diz ao médico? | болит ...; голов*; у меня ...
S Что лу'чше: жить в до'ме и'ли в кварти'ре? | O que é melhor: morar em casa ou em apartamento? | лучше ...; дом*; квартир*; потому ...
S Куда' вы хоти'те пое'хать и на чём? | Pra onde você quer viajar e de quê? | поехать ...; хочу ...; на ...; в ...

@B1
L Челове'к, кото'рый слу'шает
Два го'да наза'д Серге'й поста'вил в па'рке два сту'ла и табли'чку: «Я вас послу'шаю. Беспла'тно». | Há dois anos Serguei pôs no parque duas cadeiras e uma plaquinha: "Eu escuto você. De graça."
Снача'ла лю'ди проходи'ли ми'мо и ду'мали, что э'то рекла'ма. | No começo as pessoas passavam direto e achavam que era propaganda.
Пе'рвой се'ла пожила'я же'нщина. Она' рассказа'ла, что её сын уе'хал и звони'т то'лько по пра'здникам. | A primeira a sentar foi uma senhora. Ela contou que o filho foi embora e só liga nos feriados.
Серге'й не дава'л сове'тов. Он то'лько задава'л вопро'сы и внима'тельно слу'шал. | Serguei não dava conselhos. Só fazia perguntas e escutava com atenção.
По его' слова'м, лю'ди прихо'дят не за отве'том, а что'бы услы'шать сами'х себя'. | Segundo ele, as pessoas não vêm atrás de resposta, e sim pra ouvir a si mesmas.
Е'сли бы ка'ждый слу'шал друго'го хотя' бы пять мину'т в день, говори'т он, врачи' оста'лись бы без рабо'ты. | Se cada um escutasse o outro ao menos cinco minutos por dia, diz ele, os médicos ficariam sem trabalho.
Тепе'рь таки'е сту'лья есть уже' в девяти' города'х. | Agora já há cadeiras assim em nove cidades.
? Что поду'мали лю'ди снача'ла? | Что э'то рекла'ма. | Что Серге'й врач. | Что сту'лья продаю'т.
? Как ведёт себя' Серге'й? | Задаёт вопро'сы и слу'шает. | Даёт сове'ты. | Расска'зывает о себе'.
? Заче'м, по его' мне'нию, прихо'дят лю'ди? | Что'бы услы'шать себя'. | Что'бы получи'ть отве'т. | Что'бы отдохну'ть в па'рке.
? Что измени'лось за два го'да? | Таки'е сту'лья появи'лись в други'х города'х. | Серге'й стал врачо'м. | Же'нщина помири'лась с сы'ном.
O Интервью' на ра'дио
M Вы ста'ли по'варом в со'рок лет. Почему' так по'здно? | Você virou cozinheira aos quarenta anos. Por que tão tarde?
F Два'дцать лет я рабо'тала бухга'лтером и ка'ждый день мечта'ла о ку'хне. | Trabalhei vinte anos como contadora e todo dia sonhava com a cozinha.
F Когда' моя' до'чка поступи'ла в университе'т, она' сказа'ла: «Ма'ма, тепе'рь твоя' о'чередь». | Quando minha filha entrou na faculdade, ela disse: "Mãe, agora é a sua vez."
M И вы сра'зу уво'лились? | E você pediu demissão na hora?
F Нет, снача'ла я год учи'лась по вечера'м, что'бы поня'ть, моё э'то и'ли нет. | Não, primeiro estudei um ano à noite pra entender se aquilo era pra mim ou não.
M Что бы'ло са'мым тру'дным? | O que foi mais difícil?
F Не рабо'та, а слова' друзе'й. Все говори'ли, что я сошла' с ума'. | Não o trabalho, e sim as palavras dos amigos. Todos diziam que eu tinha enlouquecido.
? Кем она' рабо'тала ра'ньше? | Бухга'лтером. | Учи'телем. | По'варом.
? Кто помо'г ей реши'ться? | Дочь. | Муж. | Друзья'.
? Что она' сде'лала снача'ла? | Учи'лась по вечера'м. | Уво'лилась. | Откры'ла рестора'н.
? Что бы'ло трудне'е всего'? | Мне'ние друзе'й. | Сама' рабо'та. | Учёба.
E Conte uma decisão importante que você tomou: o que aconteceu, por quê, e o que você faria diferente. | 60 | o que aconteceu=решил*,когда,был*,стал* ; por quê=потому,чтобы,поэтому,так ; o que faria diferente=бы
S Расскажи'те о челове'ке, кото'рый на вас повлия'л. | Fale de uma pessoa que influenciou você. | который ...; котор* ...; он ...; она ...; мой ...; моя ...
S Что бы вы сде'лали, е'сли бы у вас был свобо'дный год? | O que faria se tivesse um ano livre? | бы ...
S Почему' вы у'чите ру'сский язы'к? | Por que estuda russo? | потому ...; чтобы ...; нравится ...; хочу ...
S Опиши'те ваш родно'й го'род. Что в нём мо'жно посмотре'ть? | Descreva sua cidade natal. O que se pode ver nela? | город*; есть ...; можно ...; находится ...; пляж*; музе*
S Расскажи'те о фи'льме, кото'рый вам понра'вился. | Fale de um filme de que você gostou. | фильм*; который ...; о ...; понравил* ...

@B2
L Го'род без маши'н
Иде'я го'рода без автомоби'лей ещё неда'вно каза'лась утопи'ческой. | A ideia de uma cidade sem carros até pouco tempo parecia utópica.
Одна'ко в после'дние го'ды всё бо'льше европе'йских городо'в ограни'чивают въезд в центр. | No entanto, nos últimos anos cada vez mais cidades europeias restringem a entrada no centro.
Сторо'нники э'той ме'ры ссыла'ются на чи'стый во'здух и тишину'. | Os defensores da medida citam o ar limpo e o silêncio.
Проти'вники же утвержда'ют, что страда'ют не бога'тые жи'тели це'нтра, а те, кто добира'ется туда' на рабо'ту издалека'. | Já os opositores afirmam que quem sofre não são os moradores ricos do centro, e sim quem vem de longe trabalhar.
Урбани'сты, изуча'ющие э'тот вопро'с, счита'ют, что запреща'ть маши'ны бессмы'сленно, е'сли не ра'звит обще'ственный тра'нспорт. | Os urbanistas que estudam a questão acham que proibir carros não faz sentido se o transporte público não for desenvolvido.
Ина'че говоря', де'ло не в маши'нах, а в том, есть ли у люде'й вы'бор. | Em outras palavras, a questão não são os carros, e sim se as pessoas têm escolha.
? Како'е отноше'ние к иде'е бы'ло ра'ньше? | Её счита'ли нереа'льной. | Её все подде'рживали. | О ней никто' не слы'шал.
? Кто, по мне'нию проти'вников, страда'ет от запре'тов? | Те, кто е'здит на рабо'ту издалека'. | Бога'тые жи'тели це'нтра. | Води'тели авто'бусов.
? При како'м усло'вии запре'т име'ет смысл? | Е'сли хорошо' рабо'тает обще'ственный тра'нспорт. | Е'сли в го'роде ма'ло жи'телей. | Е'сли маши'ны электри'ческие.
? Какова' гла'вная мысль а'втора? | У люде'й до'лжен быть вы'бор. | Маши'ны ну'жно запрети'ть везде'. | Центр до'лжен быть дороги'м.
O Деба'ты
F Я счита'ю, что дома'шнее зада'ние ну'жно отмени'ть. Де'ти и так перегру'жены. | Acho que a lição de casa deve ser abolida. As crianças já estão sobrecarregadas.
M Позво'льте не согласи'ться. Без самостоя'тельной рабо'ты зна'ния не закрепля'ются. | Permita-me discordar. Sem trabalho independente o conhecimento não se fixa.
F Иссле'дования пока'зывают, что в нача'льной шко'ле по'льзы от него' почти' нет. | Pesquisas mostram que nos primeiros anos da escola quase não há benefício.
M В нача'льной — возмо'жно. Но в ста'рших кла'ссах без него' не обойти'сь. | Nos primeiros anos, talvez. Mas no ensino médio não dá pra passar sem ela.
F Тогда' дава'йте говори'ть не об отме'не, а о коли'честве. | Então vamos falar não de abolir, e sim da quantidade.
M С э'тим я, пожа'луй, соглашу'сь. | Com isso eu talvez concorde.
? Что предлага'ет же'нщина в нача'ле? | Отмени'ть дома'шнее зада'ние. | Откры'ть но'вую шко'лу. | Увели'чить коли'чество уро'ков.
? Како'й аргуме'нт приво'дит мужчи'на? | Зна'ния на'до закрепля'ть. | Де'ти лю'бят учи'ться. | Роди'тели недово'льны.
? С чем он части'чно согла'сен? | В нача'льной шко'ле по'льзы ма'ло. | Де'ти не устаю'т. | Уро'ки на'до сократи'ть.
? К чему' они' прихо'дят в конце'? | На'до обсужда'ть коли'чество зада'ний. | Зада'ния на'до отмени'ть. | Они' ни в чём не согла'сны.
E Escreva uma carta formal reclamando de um serviço: o que aconteceu, por que não está certo e o que você espera. | 80 | abertura formal=уважаем*,здравствуйте ; o que aconteceu=был*,произошл*,случил*,получил* ; por que não está certo=не,поскольку,так,согласно ; o que espera=прошу,просим,требую,хотел* бы ; despedida=уважением
S Согла'сны ли вы, что соцсе'ти де'лают нас одино'кими? | Você concorda que as redes sociais nos tornam solitários? | согласен ...; согласна ...; не согласен ...; по-моему ...; с одной ...; считаю ...
S Каки'е пробле'мы есть в ва'шем го'роде и как их реши'ть? | Que problemas há na sua cidade e como resolver? | проблем*; нужно ...; надо ...; можно ...; из-за ...
S Расскажи'те о слу'чае, когда' вы измени'ли своё мне'ние. | Conte uma vez em que mudou de opinião. | думал* ...; изменил* ...; потом ...; понял* ...
S Как техноло'гии измени'ли ва'шу учёбу? | Como a tecnologia mudou os seus estudos? | благодаря ...; раньше ...; теперь ...; телефон*; интернет*
S Убеди'те меня' нача'ть занима'ться спо'ртом. | Convença-me a começar a praticar esporte. | полезн*; здоров*; если ...; нужно ...; спорт*

@C1
L О языке' и мышле'нии
При'нято счита'ть, что, изуча'я но'вый язы'к, мы лишь перекле'иваем ярлыки' на знако'мых предме'тах. | É comum pensar que, ao estudar uma língua nova, apenas trocamos as etiquetas de objetos conhecidos.
Ме'жду тем вся'кий, кто дошёл в э'том де'ле хотя' бы до середи'ны, зна'ет: меня'ются не ярлыки', а по'лки. | No entanto, quem já chegou ao menos à metade desse caminho sabe: o que muda não são as etiquetas, e sim as prateleiras.
Ру'сский глаго'л движе'ния, наприме'р, тре'бует зара'нее реши'ть, вернётся ли челове'к обра'тно, — вопро'с, кото'рого португа'льский про'сто не задаёт. | O verbo de movimento russo, por exemplo, exige decidir de antemão se a pessoa vai voltar, uma pergunta que o português simplesmente não faz.
Сперва' э'то раздража'ет, как чужо'й поря'док на ку'хне. | No começo isso irrita, como a ordem alheia numa cozinha.
Но одна'жды вы ло'вите себя' на том, что замеча'ете ра'зницу и в португа'льском — и вам её не хвата'ет. | Mas um dia você se pega notando a diferença também em português, e sentindo falta dela.
Возмо'жно, владе'ть языко'м и зна'чит скуча'ть по нему', говоря' на своём. | Talvez dominar uma língua signifique justamente sentir falta dela ao falar a sua.
? С каки'м мне'нием спо'рит а'втор? | Что меня'ются то'лько назва'ния предме'тов. | Что языки' учи'ть бесполе'зно. | Что ру'сский сложне'е португа'льского.
? Что означа'ют «по'лки» в те'ксте? | Спо'соб мы'слить. | Шко'льные уче'бники. | Слова'рный запа'с.
? Каково' отноше'ние а'втора к но'вому поря'дку снача'ла? | Раздраже'ние. | Восхище'ние. | Страх.
? Как а'втор понима'ет владе'ние языко'м? | Когда' его' не хвата'ет в родно'м. | Когда' нет акце'нта. | Когда' по'мнишь все слова'.
O Отры'вок ле'кции
M Начну' с призна'ния: я не люблю' сло'во «мотива'ция». | Começo com uma confissão: não gosto da palavra "motivação".
M На мой взгляд, за ним пря'чется жела'ние получи'ть результа'т, мину'я ску'ку. | A meu ver, atrás dela se esconde a vontade de obter o resultado sem passar pelo tédio.
M А ведь и'менно ску'ка — тот поро'г, за кото'рым начина'ется мастерство'. | E é justamente o tédio a porta de entrada da maestria.
M Пиани'ст, игра'ющий га'ммы в со'тый раз, не вдохновлён. Он про'сто не встал со сту'ла. | O pianista que toca as escalas pela centésima vez não está inspirado. Ele só não se levantou da cadeira.
M Так что в сле'дующий раз, когда' вам ста'нет ску'чно, не спеши'те ра'доваться переры'ву. Возмо'жно, вы в двух шага'х от чего'-то настоя'щего. | Então, da próxima vez que o tédio bater, não se apresse em comemorar o intervalo. Talvez você esteja a dois passos de algo de verdade.
? Что, по мне'нию ле'ктора, пря'чется за сло'вом «мотива'ция»? | Жела'ние избежа'ть ску'ки. | Страх неуда'чи. | Любо'вь к де'лу.
? Как ле'ктор отно'сится к ску'ке? | Счита'ет её нача'лом мастерства'. | Счита'ет её боле'знью. | Предлага'ет её избега'ть.
? Заче'м он вспомина'ет пиани'ста? | Что'бы показа'ть си'лу упо'рства. | Что'бы посмея'ться над ним. | Что'бы рассказа'ть о му'зыке.
? Како'в тон ле'кции? | Ирони'чный, но серьёзный. | Официа'льный. | Гру'стный.
E Escreva um pequeno ensaio: vale a pena aprender uma língua que quase ninguém à sua volta fala? Apresente os dois lados e conclua. | 110 | um lado=с одной,во-первых,сторонник* ; o outro lado=с другой,однако,впрочем,противник* ; exemplo=например,скажем ; conclusão=таким образом,итак,следовательно,в итоге
S Что зна'чит для вас «владе'ть языко'м»? | O que significa pra você "dominar uma língua"? | значит ...; когда ...; на мой ...; означает ...
S Приведи'те приме'р погово'рки и объясни'те её смысл. | Dê um exemplo de ditado e explique o sentido. | значит ...; смысл ...; говорят ...; означает ...
S Как бы вы возрази'ли челове'ку, кото'рый счита'ет, что чита'ть кни'ги бо'льше не ну'жно? | Como rebateria alguém que acha que não é mais preciso ler livros? | однако ...; во-первых ...; книг*; не соглас* ...; если ...
S Расскажи'те исто'рию, в кото'рой вы оказа'лись не пра'вы. | Conte uma história em que você não tinha razão. | однажды ...; оказал* ...; думал* ...; ошиб* ...
S Подведи'те ито'г: чему' вас научи'л ру'сский язы'к? | Faça um balanço: o que o russo ensinou a você? | научил* ...; понял* ...; теперь ...; благодаря ...
`;

export type TextoProva = { titulo: string; linhas: { q?: 'M' | 'F'; ru: string; pt: string }[]; perguntas: { q: string; op: string[] }[] };
export type Prova = { nivel: string; ler: TextoProva; ouvir: TextoProva; escrever: { pt: string; min: number; itens: { nome: string; padroes: string[] }[] }; falar: { ru: string; pt: string; padroes: string[][] }[] };

const provas = porLingua(() => {
  const lidas: Record<string, Prova> = {};
  let p: Prova, alvo: TextoProva;
  for (const crua of (ingles() ? PROVAS_EN : texto).split('\n')) {
    const l = comCrase(crua.trim());
    if (!l) continue;
    if (l[0] === '@') { p = { nivel: l.slice(1), ler: null!, ouvir: null!, escrever: null!, falar: [] }; lidas[p.nivel] = p; continue; }
    const m = l.match(/^([LOES?MF]) (.*)$/), c = m?.[1], resto = m?.[2] ?? l;
    const par = resto.split(' | ').map(x => x.trim());
    if (c === 'L' || c === 'O') { alvo = { titulo: resto, linhas: [], perguntas: [] }; if (c === 'L') p!.ler = alvo; else p!.ouvir = alvo; }
    else if (c === '?') alvo!.perguntas.push({ q: par[0], op: par.slice(1) });
    else if (c === 'E') p!.escrever = { pt: par[0], min: +par[1], itens: par[2].split(' ; ').map(i => { const [nome, ps] = i.split('='); return { nome: nome.trim(), padroes: ps.split(',').map(x => x.trim()) }; }) };
    else if (c === 'S') p!.falar.push({ ru: par[0], pt: par[1], padroes: par[2].split(';').map(x => x.trim().split(/\s+/)) });
    else alvo!.linhas.push({ q: c as 'M' | 'F' | undefined, ru: (c ? par[0] : l.split(' | ')[0]).trim(), pt: (c ? par[1] : l.split(' | ')[1] ?? '').trim() });
  }
  return lidas;
});
export const prova = (nivel: string): Prova | undefined => provas()[nivel];
