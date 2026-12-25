import { ingles, naTrilha, porLingua } from '../lingua';
import { comCrase } from '../metodo/ler';
import { CONVERSAS_EN } from './ingles/conversas';

// Conversa guiada com a Gota. Funciona em qualquer celular, sem internet.
// @id unidade título | resumo
// g fala da Gota | português      (g* = pergunta que também serve na ligação)
// e o que a pessoa deve dizer
// = resposta modelo | português ~ padrões que contam como entendido (radical*, ... = qualquer coisa, ; = ou)
// > reação da Gota | português
// {ele|ela} troca conforme quem está falando.
const texto = `
@oi a1u2 O primeiro oi | Vocês se apresentam.
g Приве'т! Я Го'та. А как тебя' зову'т? | Oi! Eu sou a Gota. E você, como se chama?
e Diga o seu nome
= Меня' зову'т {Э'нио|А'нна}. | Eu me chamo {Enio|Anna}. ~ зовут ...; я ...; мое имя ...; энио; анна
> О'чень прия'тно! | Muito prazer!
g* Как дела'? | Tudo bem?
e Diga como você está
= Норма'льно. | Normal, tudo certo. ~ нормальн*; так себе; ничего; неплох*; не плох*
> Поня'тно. | Entendi.
= Пло'хо. | Mal. ~ плох*; не очень; нехорош*; не хорош*; ужасн*
> Ой! За'втра бу'дет лу'чше. | Ai! Amanhã vai ser melhor.
= Хорошо', спаси'бо! | Bem, {obrigado|obrigada}! ~ хорош*; отличн*; прекрасн*; супер; класс*
> Отли'чно! | Ótimo!
g А э'то кто? Э'то {твоя' сестра'|твой брат}? | E {esta aqui? É a sua irmã|este aqui? É o seu irmão}?
e Diga que sim
= Да, э'то {моя' сестра'|мой брат}. | Sim, é {a minha irmã|o meu irmão}. ~ да
> Кла'ссно! Приве'т, {сестра'|брат}! | Que legal! Oi, {irmã|irmão}!
= Нет, э'то не {моя' сестра'|мой брат}. | Não, não é {a minha irmã|o meu irmão}. ~ нет ...; не моя; не мой
> А, поня'тно. | Ah, entendi.
= Э'то {моя' сестра'|мой брат}. | É {a minha irmã|o meu irmão}. ~ сестра; брат
> Кла'ссно! Приве'т, {сестра'|брат}! | Que legal! Oi, {irmã|irmão}!
g Ну, пока'! До за'втра! | Bom, tchau! Até amanhã!
e Despeça-se
= Пока'! | Tchau! ~ пока; до свидания; до завтра; увидимся; до встречи
> Пока'-пока'! | Tchau, tchau!

@familia a1u4 Sua família | Ela quer saber quem mora com você.
g* Расскажи', у тебя' больша'я семья'? | Me conta, sua família é grande?
e Diga se é grande ou pequena
= Нет, у меня' ма'ленькая семья'. | Não, minha família é pequena. ~ нет; маленьк*; небольш*; не больш*; не очень
> Ма'ленькая семья' — э'то то'же хорошо'. | Família pequena também é bom.
= Да, у меня' больша'я семья'. | Sim, minha família é grande. ~ да; больш*
> Здо'рово! Э'то ве'село. | Que legal! É divertido.
g Как зову'т {твою' сестру'|твоего' бра'та}? | Como se chama {a sua irmã|o seu irmão}?
e Diga o nome
= {Её зову'т А'нна|Его' зову'т Э'нио}. | {Ela se chama Anna|Ele se chama Enio}. ~ зовут ...; ее ...; она ...; его ...; он ...; анна; энио
> Краси'вое и'мя! | Que nome bonito!
g* Кто твои' роди'тели? Где они' рабо'тают? | O que os seus pais fazem? Onde trabalham?
e Diga onde alguém da família trabalha
= Моя' ма'ма рабо'тает в шко'ле. | Minha mãe trabalha na escola. ~ работа*; врач*; учител*; инженер*; мама ...; папа ...
> Интере'сно! | Interessante!
g* Ты говори'шь по-ру'сски? | Você fala russo?
e Diga que fala um pouco
= Да, немно'го. | Sim, um pouco. ~ да; немног*; чуть*; я говорю
> Ты говори'шь о'чень хорошо'! | Você fala muito bem!
= Ещё нет, но я учу' ру'сский. | Ainda não, mas estou aprendendo russo. ~ нет; учу; не говорю; плохо
> Ничего', мы у'чимся вме'сте. | Tudo bem, a gente aprende junto.

@cafe a1u7 No café | Você e a Gota pedem alguma coisa.
g* Ты хо'чешь чай и'ли ко'фе? | Você quer chá ou café?
e Escolha: chá ou café
= Я хочу' чай. | Eu quero chá. ~ чай; чаю
> И я! Чай — э'то жизнь. | Eu também! Chá é vida.
= Я хочу' ко'фе. | Eu quero café. ~ кофе
> Хорошо', оди'н ко'фе. | Certo, um café.
= Я хочу' во'ду. | Eu quero água. ~ вода; воду; воды; водич*
> Вода'! Э'то почти' я. | Água! Isso sou quase eu.
g А что ты бу'дешь есть? | E o que você vai comer?
e Peça alguma coisa pra comer
= Сала'т, пожа'луйста. | Salada, por favor. ~ салат*; хлеб*; сыр*; рыб*; мяс*; яйц*; яблок*; пирог*; суп*; бутерброд*; пицц*; торт*; банан*; борщ*; блин*; каш*; пирож*; картош*; куриц*; морожен*; рис
> Прия'тного аппети'та! | Bom apetite!
= Ничего', спаси'бо. | Nada, {obrigado|obrigada}. ~ ничего; не хочу; не буду; нет
> Хорошо', тогда' то'лько пьём. | Certo, então a gente só bebe.
g* Э'то вку'сно? | Está gostoso?
e Diga se está gostoso
= Нет, не о'чень. | Não, nem tanto. ~ нет; не очень; не вкусн*; невкусн*; плох*
> Ой. За'втра идём в друго'е кафе'. | Ai. Amanhã vamos a outro café.
= Да, о'чень вку'сно! | Sim, muito gostoso! ~ да; очень; вкусн*
> Я ра'да! | Fico feliz!

@ontem a1u15 O que você fez ontem | Contar o dia que passou.
g* Приве'т! Что ты де'лал{|а} вчера'? | Oi! O que você fez ontem?
e Conte uma coisa que você fez
= Я чита'л{|а} кни'гу. | Eu li um livro. ~ читал*; книг*
> О чём кни'га? Нет, не говори'! Я то'же хочу' её прочита'ть. | Sobre o que é o livro? Não, não conta! Eu também quero ler.
= Я рабо'тал{|а}. | Eu trabalhei. ~ работал*
> Ты молоде'ц. | Muito bem, parabéns!
= Я отдыха'л{|а} до'ма. | Eu descansei em casa. ~ отдыхал*; дома; спал*; ничего
> Отдыха'ть — э'то ва'жно. | Descansar é importante.
= Я игра'л{|а} в ша'хматы. | Eu joguei xadrez. ~ игра*; шахмат*; футбол*; гулял*; смотрел*; слушал*; учил*; делал*; ходил*; был* ...; готовил*; говорил*; писал*
> Кла'ссно! А я была' в стака'не. | Que legal! E eu estava dentro do copo.
g А ве'чером? Ты смотре'л{|а} фильм? | E de noite? Você viu algum filme?
e Diga se viu ou não
= Нет, я спал{|а'}. | Não, eu dormi. ~ спал*
> Сон лу'чше, чем фильм! | Dormir é melhor que filme!
= Нет, не смотре'л{|а}. | Não, não vi. ~ нет; не смотрел*
> Поня'тно. Я то'же не смотре'ла. | Entendi. Eu também não vi.
= Да, я смотре'л{|а} фильм. | Sim, vi um filme. ~ да; смотрел*
> Хоро'ший? Я люблю' ста'рые фи'льмы. | Bom? Eu gosto de filme antigo.
g* Где ты был{|а'} у'тром? | Onde você estava de manhã?
e Diga onde você estava
= Я был{|а'} до'ма. | Eu estava em casa. ~ дома
> Поня'тно. До'ма хорошо'. | Entendi. Em casa é bom.
= Я был{|а'} в шко'ле. | Eu estava na escola. ~ был* ...; в ...; на ...
> Поня'тно. А я была' в ча'шке. | Entendi. E eu estava na xícara.

@gosto a1u20 Do que você gosta | Ela descobre os seus gostos.
g* Что ты лю'бишь де'лать? | O que você gosta de fazer?
e Diga uma coisa que você gosta de fazer
= Я люблю' игра'ть в ша'хматы. | Eu gosto de jogar xadrez. ~ шахмат*
> Ша'хматы! Э'то о'чень ру'сская игра'. | Xadrez! É um jogo muito russo.
= Я люблю' слу'шать му'зыку. | Eu gosto de ouvir música. ~ музык*; слуша*; петь; гитар*
> Я то'же! Му'зыка — э'то вода' для уше'й. | Eu também! Música é água pros ouvidos.
= Я люблю' гуля'ть. | Eu gosto de passear. ~ гулять; спорт*; футбол*; читать; рисовать; готовить; танцевать; игра*; смотреть; спать; люблю ...; нравится ...
> Интере'сно! | Interessante!
g* Тебе' нра'вится зима'? | Você gosta do inverno?
e Diga se gosta ou não
= Нет, мне нра'вится ле'то. | Não, eu gosto do verão. ~ нет; лето; не нравится; не люблю; не очень; холодно
> Мне то'же! Я люблю' ле'то. | {Somos dois|Somos duas}! Eu gosto é do verão.
= Да, мне нра'вится зима'. | Sim, eu gosto do inverno. ~ да; нравится; люблю ...; очень
> А мне нет! Зимо'й я лёд. | Eu não! No inverno eu viro gelo.
g Ты уме'ешь танцева'ть? | Você sabe dançar?
e Diga se sabe
= Нет, не уме'ю. | Não, não sei. ~ нет; не умею; не люблю; плохо
> Ничего'. Я то'же то'лько па'даю. | Tudo bem. Eu também só caio.
= Немно'го. | Um pouco. ~ немног*; чуть*; да; умею
> Покажи'! Нет, лу'чше не на'до. | Mostra! Não, melhor não.

@rotina a1u19 Um dia normal | A sua rotina, hora por hora.
g* Когда' ты встаёшь? | A que horas você levanta?
e Diga a que horas você levanta
= Я встаю' в семь часо'в. | Eu levanto às sete. ~ в ... час*; семь; шесть; восемь; пять; девять; десять; 5; 6; 7; 8; 9; 10; рано; поздно; встаю ...
> Поня'тно. А я в э'то вре'мя ещё сплю. | Entendi. A essa hora eu ainda estou dormindo.
g Ты всегда' за'втракаешь? | Você sempre toma café da manhã?
e Diga se sempre toma café
= Нет, иногда'. | Não, às vezes. ~ нет; иногда; не завтракаю; не всегда; редко; никогда
> За'втрак — э'то ва'жно. | O café da manhã é importante.
= Да, всегда'. | Sim, sempre. ~ да; всегда; обычно; завтракаю
> Пра'вильно! | Isso mesmo!
g* Что ты де'лаешь ве'чером? | O que você faz à noite?
e Conte o que faz à noite
= Ве'чером я учу' ру'сский. | De noite eu estudo russo. ~ учу; русск*; занимаюсь; учусь
> Я зна'ю! Я здесь ка'ждый ве'чер. | Eu sei! Eu estou aqui toda noite.
= Ве'чером я отдыха'ю. | De noite eu descanso. ~ отдыхаю; смотрю; читаю; слушаю; играю; готовлю; ужинаю; гуляю; сплю; работаю; делаю ...; ничего
> Хоро'ший план. | Bom plano.

@amanha a1u23 Planos | O que vocês vão fazer.
g* Что ты бу'дешь де'лать за'втра? | O que você vai fazer amanhã?
e Conte um plano pra amanhã
= За'втра я бу'ду рабо'тать. | Amanhã eu vou trabalhar. ~ работать; учиться; заниматься; школ*
> Молоде'ц! | Muito bem!
= За'втра я бу'ду отдыха'ть. | Amanhã eu vou descansar. ~ отдыхать; спать; дома; гулять; играть; смотреть; читать; буду ...
> Отли'чный план! | Ótimo plano!
g Ско'ро ле'то. Где ты бу'дешь отдыха'ть? | O verão está chegando. Onde você vai descansar?
e Diga um lugar
= Я бу'ду отдыха'ть на мо'ре. | Vou descansar na praia. ~ мор*; пляж*
> Мо'ре! Там живёт моя' семья'. | O mar! Minha família mora lá.
= Я бу'ду до'ма. | Vou ficar em casa. ~ дома
> До'ма то'же хорошо'. | Em casa também é bom.
= Я бу'ду отдыха'ть в Росси'и. | Vou descansar na Rússia. ~ в ...; на ...
> Кла'ссно! Я то'же хочу'! | Que legal! Eu também quero!
g Дава'й путеше'ствовать вме'сте! | Vamos viajar {juntos|juntas}!
e Aceite o convite
= Дава'й! | Vamos! ~ давай*; хорошо; да; конечно; отлично
> Ура'! Я возьму' ма'ленький чемода'н. | Oba! Vou levar uma mala pequena.

@casa a2u17 Onde você mora | Ela quer conhecer o seu quarto.
g* Ты живёшь в до'ме и'ли в кварти'ре? | Você mora em casa ou em apartamento?
e Diga onde você mora
= Я живу' в кварти'ре. | Eu moro em apartamento. ~ квартир*
> На како'м этаже'? Мо'жно не говори'ть, я про'сто люблю' ли'фты. | Em que andar? Não precisa falar, é que eu adoro elevador.
= Я живу' в до'ме. | Eu moro em casa. ~ доме; дом*
> Хорошо'! Есть сад? Я люблю' дождь и цветы'. | Que bom! Tem jardim? Eu gosto de chuva e flor.
g* Что есть в твое'й ко'мнате? | O que tem no seu quarto?
e Diga duas coisas do seu quarto
= В мое'й ко'мнате есть крова'ть и стол. | No meu quarto tem uma cama e uma mesa. ~ кровать; стол*; шкаф*; компьютер*; окн*; стул*; книг*; диван*; полк*; телевизор*; картин*; ламп*; кресл*; зеркал*
> А где ме'сто для меня'? | E onde é o meu lugar?
g Мо'жно, я бу'ду жить на окне'? | Posso morar na janela?
e Deixe, ou diga que não pode
= Нет, нельзя'. | Não, não pode. ~ нет; нельзя
> Хорошо', тогда' в ча'шке. | Tudo bem, então na xícara.
= Да, коне'чно. | Sim, claro. ~ да; конечно; можно; хорошо; давай
> Спаси'бо! Я бу'ду ти'хо. | Obrigada! Vou ficar quietinha.

@trabalho a2u7 O que você quer ser | Profissão e sonho.
g* Кем ты хо'чешь стать? | O que você quer ser?
e Diga uma profissão
= Я хочу' стать программи'стом. | Quero ser {programador|programadora}. ~ программист*
> Тогда' сде'лай приложе'ние для меня'! | Então faz um aplicativo pra mim!
= Я ещё не зна'ю. | Ainda não sei. ~ не знаю; еще не
> Ничего'. Вре'мя есть. | Sem problema. Tem tempo.
= Я хочу' стать врачо'м. | Quero ser {médico|médica}. ~ врач*; медсестр*; учител*; юрист*; повар*; музыкант*; журналист*; инженер*; продав*; водител*; менеджер*; стать ...; быть ...
> Ва'жная рабо'та! | Trabalho importante!
g* С кем ты лю'бишь рабо'тать? | Com quem você gosta de trabalhar?
e Diga com quem
= Я люблю' рабо'тать с друзья'ми. | Gosto de trabalhar com amigos. ~ с друз*; с друг*; с ...; со ...; вместе
> Вме'сте всё ле'гче. | Com companhia, tudo fica mais fácil.
= Я люблю' рабо'тать {оди'н|одна'}. | Gosto de trabalhar {sozinho|sozinha}. ~ один; одна
> Поня'тно. Я то'же люблю' рабо'тать одна'. | Entendi. Eu também gosto de trabalhar sozinha.
g А почему' ты у'чишь ру'сский? | E por que você estuda russo?
e Dê um motivo
= Потому' что мне нра'вится ру'сский язы'к. | Porque eu gosto da língua russa. ~ нравится; люблю; красив*; интересн*
> А мне нра'вится, как ты говори'шь! | E eu gosto de como você fala!
= Я хочу' пое'хать в Росси'ю. | Quero ir pra Rússia. ~ росси*; поехать; путешеств*
> Я покажу' тебе' Байка'л. Там мно'го воды'! | Vou te mostrar o Baikal. Lá tem muita água!
= Потому' что я игра'ю в ша'хматы. | Porque eu jogo xadrez. ~ шахмат*; работ*; друг*; друз*; хочу ...; потому ...; чтобы ...
> Кла'ссно! Тогда' говори' со мной по-ру'сски! | Que legal! Então fala russo comigo!

@caminho a2u15 Como chegar | A Gota se perdeu na cidade.
g Помоги'! Я не зна'ю, где я. Где метро'? | Socorro! Não sei onde estou. Onde fica o metrô?
e Diga pra ela ir reto
= Иди' пря'мо. | Vá reto. ~ прямо
> Пря'мо... Хорошо', иду'. Ви'жу светофо'р. | Reto... Certo, estou indo. Estou vendo um semáforo.
= Поверни' нале'во. | Vire à esquerda. ~ налево; направо; поверн*
> Повора'чиваю. Ви'жу светофо'р. | Estou virando. Estou vendo um semáforo.
g А тепе'рь куда'? | E agora, pra onde?
e Diga pra virar à direita
= Поверни' напра'во. | Vire à direita. ~ направо; право
> Напра'во... Есть! Ви'жу большо'й мост. | À direita... Consegui! Estou vendo uma ponte grande.
= Поверни' нале'во. | Vire à esquerda. ~ налево
> Нале'во... Ой, здесь река' и мост. Мне нра'вится, но э'то не метро'! | À esquerda... Opa, aqui tem um rio e uma ponte. Eu gosto, mas não é o metrô!
g Метро' далеко' от моста'? | O metrô é longe da ponte?
e Diga que é perto
= Нет, метро' ря'дом. | Não, o metrô é aqui do lado. ~ нет; рядом; близко; недалеко; пять минут
> Нашла'! Спаси'бо, ты {мой геро'й|моя' герои'ня}. | Achei! Obrigada, você é {meu herói|minha heroína}.
= Да, далеко'. | Sim, é longe. ~ да; далеко
> Тогда' я подожду' авто'бус. | Então vou esperar o ônibus.

@doente a2u18 Estou doente | Você não está bem e ela cuida de você.
g Ты сего'дня {ти'хий|ти'хая}. Что случи'лось? | Você está {quieto|quieta} hoje. O que aconteceu?
e Diga o que dói
= У меня' боли'т голова'. | Estou com dor de cabeça. ~ голов*
> Ой! Ты мно'го смо'тришь в телефо'н. | Ai! Você olha muito pro celular.
= У меня' боли'т го'рло. | Estou com dor de garganta. ~ горло; кашель; насморк; простуд*
> Пей тёплый чай с мёдом. | Toma um chá morno com mel.
= Я пло'хо себя' чу'вствую. | Não estou me sentindo bem. ~ плохо; живот*; зуб*; спин*; болит; болят; болен; больна; температур*; устал*
> {Бе'дный|Бе'дная}! Ложи'сь и отдыха'й. | {Coitado|Coitada}! Deita e descansa.
g У тебя' есть температу'ра? | Você está com febre?
e Responda
= Да, три'дцать во'семь. | Sim, trinta e oito. ~ да; тридцать семь; тридцать восемь; тридцать девять; 37; 38; 39; есть; высок*
> Тогда' на'до позвони'ть врачу'. | Então tem que ligar pro médico.
= Нет, температу'ры нет. | Não, não tenho febre. ~ нет; нету; нормальн*; тридцать шесть; 36
> Хорошо'. Зна'чит, ничего' стра'шного. | Que bom. Então não é nada grave.
g Ты уже' {при'нял|приняла'} лека'рство? | Você já tomou remédio?
e Diga se tomou
= Ещё нет. | Ainda não. ~ нет; еще; не ...
> Прими' сейча'с и иди' спать. | Toma agora e vai dormir.
= Да, {при'нял|приняла'}. | Sim, tomei. ~ да; принял*; выпил*; уже
> Молоде'ц. За'втра бу'дет лу'чше. | Muito bem. Amanhã vai estar melhor.

@melhor a2u19 Quem é melhor? | Comparar as coisas.
g* Кто лу'чше игра'ет в ша'хматы: ты и'ли {твоя' сестра'|твой брат}? | Quem joga xadrez melhor: você ou {a sua irmã|o seu irmão}?
e Responda sem medo
= Я игра'ю лу'чше. | Eu jogo melhor. ~ я играю лучше; я играю ... лучше; я лучше; чем она; чем он; чем сестра; чем брат; она ... хуже; он ... хуже; сестра ... хуже; брат ... хуже; лучше меня нет
> А {она'|он} зна'ет, что ты так ду'маешь? | E {ela|ele} sabe que você acha isso?
= {Она'|Он} игра'ет лу'чше меня'. | {Ela|Ele} joga melhor que eu. ~ она; он; сестра; брат; лучше меня; я ... хуже
> Че'стный отве'т! Уважа'ю. | Resposta honesta! Respeito.
= Мы игра'ем одина'ково. | Jogamos igual. ~ одинаков*; мы; вместе; никто
> Диплома'т! | Que diplomata!
= Коне'чно, я! | Eu, claro! ~ я
> А {она'|он} зна'ет, что ты так ду'маешь? | E {ela|ele} sabe que você acha isso?
g* Что тебе' бо'льше нра'вится: ле'то и'ли зима'? | Do que você gosta mais: verão ou inverno?
e Diga e compare
= Ле'то лу'чше, чем зима'. | O verão é melhor que o inverno. ~ лето лучше; летом лучше; нравится лето; люблю лето; чем зима; чем зимой; лучше зимы
> Согла'сна! | Concordo!
= Зима' лу'чше, чем ле'то. | O inverno é melhor que o verão. ~ зима; зимой; зиму; снег
> Пра'вда? Зимо'й я така'я холо'дная. | Sério? No inverno eu fico tão gelada.
= Ле'то! | O verão! ~ лето; летом
> Согла'сна! | Concordo!
g Росси'я бо'льше, чем Брази'лия? | A Rússia é maior que o Brasil?
e Compare os dois países
= Да, Росси'я бо'льше. | Sim, a Rússia é maior. ~ да; россия больше; россия ... больше; бразилия меньше; бразилия ... меньше; в два раза
> Да, почти' в два ра'за! | Sim, quase duas vezes!
= Нет, Брази'лия бо'льше. | Não, o Brasil é maior. ~ нет; бразилия
> Посмотри' на ка'рту! Росси'я — са'мая больша'я страна' в ми'ре. | Olha no mapa! A Rússia é o maior país do mundo.
= Коне'чно, бо'льше! | Claro que é! ~ больше; конечно
> Да, почти' в два ра'за! | Sim, quase duas vezes!

@viagem a2u20 A viagem | Vocês planejam uma viagem de verdade.
g* Куда' ты хо'чешь пое'хать? | Pra onde você quer ir?
e Diga um lugar
= Я хочу' пое'хать в Росси'ю. | Quero ir pra Rússia. ~ росси*; москв*; петербург*; сибир*; байкал*; казан*
> Тогда' пое'дем на по'езде! | Então vamos de trem!
= Я хочу' пое'хать на мо'ре. | Quero ir pra praia. ~ море; пляж*; в ...; на ...; хочу ...
> Я возьму' очки' от со'лнца. | Vou levar óculos de sol.
g На чём ты лю'бишь путеше'ствовать? | Você gosta de viajar de quê?
e Escolha um transporte
= Я люблю' лета'ть на самолёте. | Gosto de ir de avião. ~ самолет*; лета*
> На самолёте бы'стро, но в по'езде веселе'е. | De avião é rápido, mas de trem é mais divertido.
= Я люблю' е'здить на по'езде. | Gosto de ir de trem. ~ поезд*
> В по'езде мо'жно пить чай и смотре'ть в окно'. | No trem dá pra tomar chá e olhar pela janela.
= Я люблю' е'здить на маши'не. | Gosto de ir de carro. ~ машин*; автобус*; велосипед*; пешком; кораб*
> Хорошо'! Гла'вное — вме'сте. | Tudo bem! O importante é ir junto.
g Что мы возьмём с собо'й? | O que a gente leva?
e Diga duas coisas pra mala
= Па'спорт и телефо'н. | Passaporte e celular. ~ паспорт*; телефон*; деньги; билет*; одежд*; куртк*; книг*; вод*; ед*; фотоаппарат; чемодан; виз*; футболк*; джинс*; свитер*; рубашк*; плать*; шапк*; туфл*; зонт*
> А я возьму' то'лько тебя'. | E eu só vou levar você.

@sefosse b1u4 Se você pudesse | Imaginar outra vida.
g* Что бы ты сде'лал{|а}, е'сли бы вы'играл{|а} миллио'н? | O que você faria se ganhasse um milhão?
e Diga o que faria
= Я бы купи'л{|а} дом. | Eu compraria uma casa. ~ дом; домик; квартир*
> С бассе'йном? Скажи', что с бассе'йном! | Com piscina? Diz que é com piscina!
= Я бы путеше'ствовал{|а}. | Eu viajaria. ~ путешеств*; поехал*; уехал*
> Возьми' меня' с собо'й. Я ма'ленькая. | Me leva junto. Eu sou pequena.
= Я бы {помо'г|помогла'} семье'. | Eu ajudaria a minha família. ~ помог*; семь*; родител*; маме; папе; отдал*
> У тебя' до'брое се'рдце. | Você tem bom coração.
= Я бы купи'л{|а} маши'ну. | Eu compraria um carro. ~ купил* ...; машин*; бы ...
> А мне что'-нибудь ку'пишь? | E pra mim, você compra alguma coisa?
g Е'сли бы ты мог{|ла'} жить в друго'й стране', где бы ты жил{|а'}? | Se pudesse morar em outro país, onde moraria?
e Diga onde moraria
= Я бы жил{|а'} в Росси'и. | Eu moraria na Rússia. ~ в ...; на ...; жил* ...
> Почему' и'менно там? | Por que justo lá?
.e Dê um motivo
.= Потому' что там краси'вая приро'да. | Porque lá a natureza é bonita. ~ потому ...; природ*; красив*; люди; язык*; друз*; интересн*; нравится ...
.> Хоро'ший отве'т. Мечта'ть поле'зно. | Boa resposta. Sonhar faz bem.
= Нигде', до'ма лу'чше. | Em lugar nenhum, em casa é melhor. ~ нигде; дома
> Согла'сна. До'ма и вода' вкусне'е. | Concordo. Em casa até a água é mais gostosa.
g А о чём ты мечта'л{|а} в де'тстве? | E com o que você sonhava quando era criança?
e Conte um sonho de infância
= Я мечта'л{|а} стать космона'втом. | Eu sonhava em ser astronauta. ~ мечтал* ...; стать ...; хотел* ...; о ...; об ...; космонавт*; футболист*
> А я мечта'ла стать океа'ном. | E eu sonhava em ser um oceano.

@entrevista b1u11 Entrevista de emprego | A Gota é a chefe e está muito séria.
g Здра'вствуйте! Сади'тесь. Расскажи'те немно'го о себе'. | Bom dia! Sente-se. Fale um pouco sobre você.
e Conte quem você é, de um jeito formal
= Меня' зову'т {Э'нио|А'нна}, я из Брази'лии. | Eu me chamo {Enio|Anna}, sou do Brasil. ~ зовут ...; из бразили*; я ...; мне ... лет
> О'чень прия'тно. | Muito prazer.
g У вас есть о'пыт рабо'ты? | Você tem experiência de trabalho?
e Responda
= Нет, но я бы'стро учу'сь. | Não, mas aprendo rápido. ~ нет ...; не работал*; никогда; учусь
> Ничего' стра'шного. Гла'вное — жела'ние учи'ться. | Sem problema. O que conta é a vontade de aprender.
= Да, я рабо'тал{|а} программи'стом. | Sim, trabalhei como {programador|programadora}. ~ да; работал* ...; есть; опыт*
> Отли'чно. Нам нужны' таки'е лю'ди. | Ótimo. Precisamos de gente assim.
g Почему' вы хоти'те рабо'тать у нас? | Por que você quer trabalhar com a gente?
e Dê um motivo
= Потому' что мне интере'сна э'та рабо'та. | Porque esse trabalho me interessa. ~ потому ...; интересн*; нравится ...; хочу ...; люблю ...; зарплат*; коллектив*; нужн*; нужен; деньги; чтобы ...
> Поня'тно. А каку'ю зарпла'ту вы хоти'те? | Entendi. E que salário você quer?
e Diga um valor
= Сто ты'сяч рубле'й. | Cem mil rublos. ~ тысяч*; рубл*; миллион*; доллар*; 1*; 2*; 3*; 4*; 5*; 6*; 7*; 8*; 9*; много; не знаю; больш*
> Хм. Я могу' плати'ть ча'ем. | Hum. Eu posso pagar em chá.
g Когда' вы мо'жете нача'ть? | Quando você pode começar?
e Diga quando
= Я могу' нача'ть в понеде'льник. | Posso começar na segunda. ~ понедельник*; завтра; сейчас; сегодня; через ...; могу ...; в ...
> Тогда' вы при'няты. Поздравля'ю! | Então está {contratado|contratada}. Parabéns!

@filme b1u16 Notícias e filmes | O que está acontecendo no mundo.
g* Како'й фильм ты посмотре'л{|а} неда'вно? | Que filme você viu ultimamente?
e Conte um filme ou diga que não viu nada
= Я давно' ничего' не смотре'л{|а}. | Faz tempo que não vejo nada. ~ ничего; давно; не смотрел*; никак*
> Тогда' сего'дня ве'чером смо'трим вме'сте. | Então hoje à noite vemos {juntos|juntas}.
= Я посмотре'л{|а} интере'сный фильм. | Vi um filme interessante. ~ посмотрел* ...; фильм*; смотрел* ...; сериал*
> О чём он? | É sobre o quê?
.e Diga em uma frase sobre o que é
.= Он о челове'ке, кото'рый и'щет дру'га. | É sobre um homem que procura um amigo. ~ о ...; об ...; про ...; история; который ...
.> Звучи'т интере'сно. На'до посмотре'ть. | Parece interessante. Preciso ver.
g Ты чита'ешь но'вости? | Você lê notícias?
e Responda
= Нет, я не люблю' но'вости. | Não, não gosto de notícia. ~ нет; не люблю; не читаю; редко; никогда
> Понима'ю. Там всегда' дождь. | Entendo. Lá sempre está chovendo.
= Да, ка'ждое у'тро. | Sim, toda manhã. ~ да; каждый; каждое; читаю; иногда
> А хоро'шие но'вости там быва'ют? | E às vezes tem notícia boa lá?

@natureza b1u17 Cidade ou campo | Onde se vive melhor.
g* Где лу'чше жить: в го'роде и'ли в дере'вне? | Onde é melhor viver: na cidade ou no campo?
e Dê a sua opinião
= В дере'вне лу'чше, чем в го'роде. | No campo é melhor que na cidade. ~ деревн* ... город*; чем в городе; чем город
> Но в дере'вне ску'чно зимо'й! | Mas no campo é chato no inverno!
.e Defenda a sua ideia
.= Зато' там чи'стый во'здух. | Em compensação, lá o ar é limpo. ~ зато ...; воздух*; тихо; спокойн*; природ*; лес*; но ...; снег*
.> Хорошо', ты меня' убеди'л{|а}. | Tudo bem, você me convenceu.
= По-мо'ему, лу'чше жить в го'роде. | Na minha opinião, é melhor viver na cidade. ~ город*
> Но в го'роде шу'мно и гря'зный во'здух! | Mas na cidade tem barulho e o ar é sujo!
.e Defenda a sua ideia
.= Зато' в го'роде есть рабо'та. | Em compensação, na cidade tem trabalho. ~ зато ...; работ*; интересн*; друз*; магазин*; но ...; театр*; метро; все
.> Хорошо', ты меня' убеди'л{|а}. | Tudo bem, você me convenceu.
= По-мо'ему, лу'чше жить в дере'вне. | Na minha opinião, é melhor viver no campo. ~ деревн*; природ*; лес*
> Но в дере'вне ску'чно зимо'й! | Mas no campo é chato no inverno!
.e Defenda a sua ideia
.= Зато' там чи'стый во'здух. | Em compensação, lá o ar é limpo. ~ зато ...; воздух*; тихо; спокойн*; природ*; лес*; но ...; снег*
.> Хорошо', ты меня' убеди'л{|а}. | Tudo bem, você me convenceu.
g Что ты де'лаешь, что'бы бере'чь приро'ду? | O que você faz pra cuidar da natureza?
e Conte uma coisa
= Я не выбра'сываю пла'стик. | Eu não jogo plástico fora. ~ пластик*; мусор*; вод*; не выбрасываю ...; не бросаю ...; не покупаю ...; не использую ...; хожу ...; езжу ...; велосипед*; берегу ...; сажаю ...
> Спаси'бо от всей воды' на Земле'! | Obrigada, em nome de toda a água da Terra!
= Ничего' не де'лаю. | Não faço nada. ~ ничего; не знаю
> Начни' с просто'го: закрыва'й кран! | Começa pelo simples: fecha a torneira!

@opiniao b2u7 Concordo, discordo | Um debate sobre celular na escola.
g По-мо'ему, телефо'н в шко'ле на'до запрети'ть. Ты {согла'сен|согла'сна}? | Na minha opinião, celular na escola tem que ser proibido. Você concorda?
e Concorde ou discorde, com educação
= Я не {согла'сен|согла'сна}. Телефо'н помога'ет учи'ться. | Não concordo. O celular ajuda a estudar. ~ не согласен; не согласна; нет ...; помогает; наоборот
> Интере'сно. А е'сли на уро'ке все игра'ют? | Interessante. E se na aula todo mundo jogar?
= Я {согла'сен|согла'сна}. Телефо'н меша'ет учи'ться. | Concordo. O celular atrapalha o estudo. ~ согласен; согласна; да ...; мешает
> Прия'тно, когда' с тобо'й согла'сны. Но подожди'... | É bom quando concordam com você. Mas espera...
g Како'й у тебя' аргуме'нт? | Qual é o seu argumento?
e Dê um argumento
= С одно'й стороны', э'то удо'бно. С друго'й стороны', отвлека'ет. | Por um lado, é prático. Por outro, distrai. ~ с одной стороны ...; с другой стороны ...; удобн*; отвлека*; помогает ...; мешает ...; нужен ...; нужн* ...; полезн*; вредн*; потому ...; во первых ...; во-первых ...
> Ты говори'шь, как поли'тик. Мне нра'вится! | Você fala como um político. Gostei!
g Хорошо', а что ты предлага'ешь? | Tudo bem, e o que você propõe?
e Faça uma proposta
= Мо'жно испо'льзовать телефо'н то'лько на переме'не. | Dá pra usar o celular só no intervalo. ~ можно ...; только ...; перемен*; нужно ...; надо ...; предлагаю ...; пусть ...
> Договори'лись! Подпи'сываем зако'н. | Combinado! Vamos assinar a lei.

@reclamar b2u12 Reclamação no hotel | O chuveiro não funciona e você liga pra recepção.
g До'брый ве'чер, реце'пция. Чем могу' помо'чь? | Boa noite, recepção. Em que posso ajudar?
e Diga que o chuveiro não funciona
= Здра'вствуйте. В моём но'мере не рабо'тает душ. | Boa noite. No meu quarto o chuveiro não funciona. ~ душ*; не работает ...; вод*; сломал*
> Прошу' проще'ния. В како'м вы но'мере? | Peço desculpas. Em que quarto você está?
e Diga o número do quarto
= Я в но'мере две'сти пять. | Estou no quarto 205. ~ номер* ...; двести ...; сто ...; триста ...; 1*; 2*; 3*; 4*; 5*; 6*; 7*; 8*; 9*; в ...
> Спаси'бо. Ма'стер придёт че'рез час. | Obrigada. O técnico vai em uma hora.
g Вас э'то устро'ит? | Está bom pra você?
e Reclame com educação: uma hora é muito
= Извини'те, но час — э'то сли'шком до'лго. | Desculpe, mas uma hora é demais. ~ долго; слишком ...; нет ...; быстрее; не устроит; не устраивает; много; раньше
> Понима'ю вас. Тогда' мы дади'м вам друго'й но'мер. | Entendo. Então vamos dar outro quarto a você.
= Хорошо', я подожду'. | Tudo bem, eu espero. ~ хорошо; да; подожду; ладно; устроит
> Спаси'бо за терпе'ние. Чай за наш счёт. | Obrigada pela paciência. O chá é por nossa conta.
g Ещё че'м-нибудь помо'чь? | Mais alguma coisa?
e Agradeça e termine
= Нет, спаси'бо за по'мощь. | Não, {obrigado|obrigada} pela ajuda. ~ нет ...; спасибо ...; все; всё; до свидания
> Хоро'шего ве'чера! | Tenha uma boa noite!

@habitos b2u15 Vida saudável | Ela pergunta do seu sono e dos seus hábitos.
g* Ско'лько часо'в ты обы'чно спишь? | Quantas horas você costuma dormir?
e Responda
= Обы'чно я сплю семь часо'в. | Costumo dormir sete horas. ~ часов; часа; час; семь; восемь; шесть; пять; девять; десять; 5; 6; 7; 8; 9; 10; мало; много; сплю ...
> Гла'вное — вы'спаться. | O importante é dormir bem.
g От како'й привы'чки ты хо'чешь отказа'ться? | Que hábito você quer largar?
e Conte um hábito
= Я хочу' отказа'ться от сла'дкого. | Quero parar com os doces. ~ сладк*; сахар*; отказаться ...; телефон*; кофе; фастфуд*; курить; поздно; хочу ...
> Тяжело', но мо'жно. Я в тебя' ве'рю. | É difícil, mas dá. Eu acredito em você.
= Мне не' от чего отка'зываться. | Não tenho nada pra largar. ~ не от чего; ни от ...; нет ...; никак*; ничего
> Идеа'льный челове'к! Где тебя' нашли'? | Pessoa perfeita! Onde te acharam?
g А чем ты занима'ешься, что'бы быть {здоро'вым|здоро'вой}? | E o que você faz pra ter saúde?
e Conte
= Я занима'юсь спо'ртом три ра'за в неде'лю. | Faço esporte três vezes por semana. ~ спорт*; зарядк*; гуляю; бегаю; хожу ...; тренир*; ем ...; пью ...; занимаюсь ...; питаюсь; высыпаюсь; сплю ...; диет*; плаваю; играю ...
> Молоде'ц! А я ка'ждый день па'даю с высоты'. Э'то то'же спорт. | Muito bem! E eu caio de altura todo dia. Também é esporte.

@historia c1u8 Conte uma história | Ela quer ouvir uma história sua.
g* Расскажи' мне исто'рию, кото'рую ты никогда' не забу'дешь. | Me conta uma história que você nunca vai esquecer.
e Comece a história: quando foi
= Э'то случи'лось про'шлым ле'том. | Aconteceu no verão passado. ~ случил* ...; однажды ...; летом; зимой; весной; осенью; назад; вчера; в ...; когда ...; было ...; был* ...
> Так, я слу'шаю. И что бы'ло да'льше? | Tá, estou ouvindo. E o que veio depois?
e Conte o que aconteceu
= Мы пое'хали в го'ры и заблуди'лись. | Fomos pras montanhas e nos perdemos. ~ поехал* ...; пошел* ...; пошли ...; заблуд*; мы ...; я ...; он ...; она ...; начал*; упал*; вдруг ...; потом ...
> Не мо'жет быть! И как вы вы'шли из э'той ситуа'ции? | Não acredito! E como vocês saíram dessa?
e Conte como terminou
= В конце' концо'в мы встре'тили люде'й, кото'рые нам помогли'. | No fim encontramos pessoas que nos ajudaram. ~ в конце концов ...; в итоге ...; встретил* ...; помог* ...; наконец ...; нашл* ...; вернул* ...; приехал* ...; закончил* ...; спасл* ...; потом ...
> Кака'я исто'рия! А чему' она' тебя' научи'ла? | Que história! E o que ela te ensinou?
e Diga o que você aprendeu
= Тому', что в беде' ва'жно не паникова'ть. | Que na dificuldade é importante não entrar em pânico. ~ что ...; важно ...; не ...; нужно ...; надо ...; людям ...; друз*
> Му'дро. Запишу' э'то на стекле'. | Sábio. Vou anotar isso no vidro.

@futuro c1u11 A inteligência artificial | Debate de verdade, com argumento.
g* Как ты ду'маешь, иску'сственный интелле'кт заме'нит учителе'й? | O que você acha: a inteligência artificial vai substituir os professores?
e Dê a sua opinião
= На мой взгляд, не заме'нит. | Na minha visão, não vai. ~ не заменит; не думаю ...; сомневаюсь ...; нет ...; никогда; вряд ли
> А почему'? Маши'на не устаёт и всё зна'ет. | E por quê? A máquina não cansa e sabe tudo.
.e Argumente
.= Во-пе'рвых, учи'тель понима'ет челове'ка. | Em primeiro lugar, o professor entende a pessoa. ~ во первых ...; во-первых ...; понимает ...; человек*; эмоц*; потому ...; душ*; учитель ...
.> Си'льный аргуме'нт. Возрази'ть тру'дно. | Argumento forte. Difícil de rebater.
= Я ду'маю, что части'чно заме'нит. | Acho que em parte vai. ~ заменит; частично; да ...; уже ...; скоро ...
> Сме'ло! А кто тогда' бу'дет учи'ть нас мы'слить? | Ousado! E quem vai nos ensinar a pensar?
.e Argumente
.= Лю'ди и маши'ны бу'дут рабо'тать вме'сте. | Pessoas e máquinas vão trabalhar juntas. ~ вместе; люди ...; сами ...; человек*; родител*; мы ...; книг*
.> Вот э'то мне нра'вится! | Disso eu gosto!
g Подведём ито'г. Как бы ты сказа'л{|а} э'то одни'м предложе'нием? | Vamos concluir. Como você diria isso em uma frase só?
e Resuma a sua ideia
= Таки'м о'бразом, маши'на помога'ет челове'ку, но не заменя'ет его'. | Assim, a máquina ajuda a pessoa, mas não a substitui. ~ таким образом ...; в итоге ...; итак ...; помогает ...; человек*; следовательно ...
> Бра'во! Тебя' на'до печа'тать в газе'те. | Bravo! Você devia sair no jornal.
`;

export type Ramo = { ru: string; pt: string; padroes: string[][]; reacao: string; reacaoPt: string; depois?: Turno };
export type Turno = { gota?: { ru: string; pt: string }; pedido?: string; ramos: Ramo[]; ligacao?: boolean };
export type Conversa = { id: string; desde: string; titulo: string; resumo: string; turnos: Turno[] };

// {ele|ela}: "сде'лал{|а}" vira "сде'лал" ou "сде'лала"; "{Э'нио|А'нна}" escolhe um dos dois.
export const comGenero = (s: string, fem: boolean) => s.replace(/\{([^|}]*)\|([^}]*)\}/g, (_, m, f) => (fem ? f : m));

export const conversas = porLingua((): Conversa[] => {
  const lidas: Conversa[] = [];
  let c: Conversa, t: Turno | null = null;
  for (const crua of (ingles() ? CONVERSAS_EN : texto).split('\n')) {
    let l = comCrase(crua.trim());
    if (!l) continue;
    // Linha com ponto na frente: continuação que só acontece no último ramo.
    const dentro = l[0] === '.';
    if (dentro) l = l.slice(1);
    const resto = l.slice(l.indexOf(' ') + 1);
    const par = (s: string) => { const [a, b = ''] = s.split(' | '); return { ru: a.trim(), pt: b.trim() }; };
    const ultimo = (x: Turno) => x.ramos[x.ramos.length - 1];
    if (l[0] === '@') {
      const [id, desde, ...r] = l.slice(1).split(' ');
      const [titulo, resumo] = r.join(' ').split(' | ');
      c = { id, desde, titulo, resumo, turnos: [] }; lidas.push(c); t = null;
    } else if (l[0] === 'g') {
      t = { gota: par(resto), ramos: [], ligacao: l[1] === '*' }; c!.turnos.push(t);
    } else if (l[0] === 'e') {
      if (dentro) { ultimo(t!).depois = { ramos: [], pedido: resto }; continue; }
      if (!t || t.pedido) { t = { ramos: [] }; c!.turnos.push(t); }
      t.pedido = resto;
    } else if (l[0] === '=') {
      const [fala, pads = ''] = resto.split(' ~ ');
      const alvo = dentro ? ultimo(t!).depois! : t!;
      alvo.ramos.push({ ...par(fala), padroes: pads.split(';').map(p => p.trim().split(/\s+/).filter(Boolean)).filter(p => p.length), reacao: '', reacaoPt: '' });
    } else if (l[0] === '>') {
      const r = par(resto), ult = ultimo(dentro ? ultimo(t!).depois! : t!);
      ult.reacao = r.ru; ult.reacaoPt = r.pt;
    }
  }
  return ingles() ? naTrilha(lidas) : lidas;
});
