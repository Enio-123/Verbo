import { ingles, naTrilha, porLingua } from '../lingua';
import { comCrase } from '../metodo/ler';
import { CANCOES_EN, RADIO_EN } from './ingles/radio';

// Rádio da Gota: uma novela de 12 episódios de uns dois minutos. A Ни'на e o Па'вел se conhecem na
// Transiberiana e o trem anda junto com o curso: o russo fica mais difícil a cada estação.
// @id unidade | cidade | título em russo | título em português
// N/P fala | português
// ? pergunta | certa | errada | errada
const texto = `
@r1 a1u16 | Москва' | На вокза'ле | Na estação de trem
P Извини'те, где по'езд на Владивосто'к? | Com licença, onde está o trem pra Vladivostok?
N Вот он. Я то'же е'ду во Владивосто'к. | Ali. Eu também vou pra Vladivostok.
P Пра'вда? О'чень хорошо'! Меня' зову'т Па'вел. | Sério? Que bom! Eu me chamo Pavel.
N О'чень прия'тно. Я Ни'на. | Muito prazer. Eu sou a Nina.
P Отку'да вы, Ни'на? | De onde você é, Nina?
N Я из Москвы'. А вы? | Eu sou de Moscou. E você?
P Я из Каза'ни. Но сейча'с я живу' в Москве'. | Eu sou de Kazan. Mas agora moro em Moscou.
N Вы студе'нт? | Você é estudante?
P Нет, я музыка'нт. Вот моя' гита'ра. | Não, eu sou músico. Aqui está o meu violão.
N Кака'я больша'я! А где ваш чемода'н? | Que grande! E cadê a sua mala?
P Чемода'н? Ой! Мой чемода'н в такси'! | A mala? Ai! Minha mala está no táxi!
N Как в такси'? | Como assim, no táxi?
P Я е'хал на такси', слу'шал му'зыку и забы'л чемода'н. | Eu vinha de táxi, estava ouvindo música e esqueci a mala.
N А что бы'ло в чемода'не? | E o que tinha na mala?
P Оде'жда, кни'ги и хлеб. | Roupa, livros e pão.
N Хлеб? | Pão?
P Да. Я о'чень люблю' хлеб. | Sim. Eu amo pão.
N Ничего'. У меня' есть хлеб, сыр и чай. | Tudo bem. Eu tenho pão, queijo e chá.
P Спаси'бо! Вы о'чень до'брая. | Obrigado! Você é muito boa.
N А биле'т у вас есть? | E a passagem, você tem?
P Биле'т есть. Ваго'н пять, ме'сто трина'дцать. | A passagem eu tenho. Vagão cinco, lugar treze.
N Ваго'н пять? А у меня' ме'сто двена'дцать! | Vagão cinco? E o meu lugar é o doze!
P Зна'чит, мы сосе'ди! | Então somos vizinhos!
N Сосе'ди! Семь дней вме'сте. | Vizinhos! Sete dias juntos.
P Ни'на, вы лю'бите му'зыку? | Nina, você gosta de música?
N Люблю'. Но не но'чью! | Gosto. Mas não de noite!
P Поня'тно. Но'чью гита'ра спит. | Entendi. De noite o violão dorme.
N Отли'чно. Идёмте, по'езд ждёт! | Ótimo. Vamos, o trem está esperando!
? Pra onde os dois vão? | Vladivostok | Kazan | Moscou
? O que o Pavel esqueceu no táxi? | A mala | O violão | A passagem
? Qual é a condição da Nina? | Nada de música de noite | Que ele divida o pão | Que ele troque de lugar

@r2 a1u18 | Влади'мир | Чай и'ли ко'фе? | Chá ou café?
N До'брое у'тро, Па'вел! Как дела'? | Bom dia, Pavel! Tudo bem?
P Пло'хо. Я спал три часа'. | Mal. Dormi três horas.
N Почему'? | Por quê?
P Сосе'д о'чень гро'мко спал. | O vizinho dormia muito alto.
N Гро'мко спал? Э'то интере'сно! | Dormia alto? Que interessante!
P Здесь есть кафе'? Я хочу' ко'фе. | Aqui tem um café? Eu quero um café.
N Есть. Ваго'н семь. Идёмте! | Tem. Vagão sete. Vamos!
P Здра'вствуйте! Оди'н ко'фе и оди'н чай, пожа'луйста. | Bom dia! Um café e um chá, por favor.
N Мне чай без са'хара. | O meu chá é sem açúcar.
P А мне ко'фе с са'харом. С больши'м са'харом! | E o meu café é com açúcar. Com um açúcar grande!
N С больши'м са'харом? Так не говоря'т. | Com um açúcar grande? Não se fala assim.
P А как говоря'т? | E como se fala?
N На'до говори'ть: мно'го са'хара. | Tem que dizer: muito açúcar.
P Мно'го са'хара, пожа'луйста! | Muito açúcar, por favor!
N Смотри'те, кака'я пого'да! Идёт дождь. | Olha só o tempo! Está chovendo.
P Мне нра'вится дождь. В по'езде тепло', а на у'лице хо'лодно. | Eu gosto de chuva. No trem está quentinho, e lá fora está frio.
N Да, э'то ую'тно. | É, é aconchegante.
P Ни'на, а кто вы? Вы врач? | Nina, e você, o que é? É médica?
N Нет, я не врач. Я пишу' кни'гу. | Não, não sou médica. Estou escrevendo um livro.
P Кни'гу! О чём? | Um livro! Sobre o quê?
N Э'то секре'т. | É segredo.
P Почему' секре'т? | Por que segredo?
N Потому' что я ещё не зна'ю, о чём. | Porque eu ainda não sei sobre o quê.
P Мо'жет быть, о по'езде? | Talvez sobre um trem?
N Мо'жет быть. А кто бу'дет геро'ем? | Talvez. E quem vai ser o herói?
P Музыка'нт! И он лю'бит са'хар! | Um músico! E ele ama açúcar!
? Por que o Pavel dormiu mal? | O vizinho roncava | Estava frio | Ele tocou violão
? Como a Nina toma o chá? | Sem açúcar | Com muito açúcar | Com leite
? O que a Nina faz? | Escreve um livro | É médica | É garçonete

@r3 a1u22 | Ни'жний Но'вгород | Два'дцать мину'т | Vinte minutos
N Па'вел, встава'йте! Го'род! | Pavel, levante! Uma cidade!
P Како'й го'род? | Que cidade?
N Ни'жний Но'вгород. По'езд стои'т два'дцать мину'т. | Níjni Novgorod. O trem fica parado vinte minutos.
P Два'дцать мину'т! Я хочу' купи'ть хлеб. | Vinte minutos! Eu quero comprar pão.
N Опя'ть хлеб? | Pão de novo?
P Да. Идёмте со мной! | Sim. Venha comigo!
N Хорошо'. Но смотри'те на часы'. | Certo. Mas olhe o relógio.
P Скажи'те, пожа'луйста, где здесь магази'н? | Por favor, onde tem uma loja aqui?
N Он говори'т: пря'мо и нале'во. | Ele diz: reto e à esquerda.
P Пря'мо... Вот он! Да'йте, пожа'луйста, хлеб и молоко'. | Reto... Aqui! Me dê um pão e um leite, por favor.
N Па'вел, у нас де'сять мину'т! | Pavel, temos dez minutos!
P Подожди'те! Здесь есть пирожки'! | Espere! Aqui tem pirojki!
N Не покупа'йте пирожки'! У меня' есть еда'! | Não compre pirojki! Eu tenho comida!
P Но они' с я'блоками! | Mas são de maçã!
N С я'блоками? Тогда' купи'те четы'ре. | De maçã? Então compre quatro.
P Ско'лько сто'ит? Две'сти рубле'й? Вот, пожа'луйста. | Quanto custa? Duzentos rublos? Aqui, por favor.
N Пять мину'т! Беги'те! | Cinco minutos! Corra!
P Я не могу' бежа'ть, у меня' молоко'! | Não consigo correr, estou com o leite!
N Да'йте мне молоко' и беги'те! | Me dê o leite e corra!
P Где наш ваго'н? | Cadê o nosso vagão?
N Вот! Пять! Быстре'е! | Aqui! Cinco! Mais rápido!
P Уф... Мы в по'езде. | Ufa... Estamos no trem.
N А где пирожки'? | E cadê os pirojki?
P Ой... | Ai...
N Па'вел! Вы забы'ли пирожки'?! | Pavel! Você esqueceu os pirojki?!
P Нет! Они' здесь, в ша'пке. | Não! Estão aqui, no gorro.
? Quanto tempo o trem ficou parado? | Vinte minutos | Dez minutos | Uma hora
? O que fez a Nina mudar de ideia? | O recheio era de maçã | Estavam baratos | Ela estava com fome
? Onde estavam os pirojki? | No gorro | Na loja | No vagão sete

@r4 a2u6 | Каза'нь | Го'род, где я роди'лся | A cidade onde eu nasci
P Ни'на, смотри'те! Э'то Каза'нь, мой го'род! | Nina, olhe! É Kazan, a minha cidade!
N Как краси'во! А что э'то за бе'лая стена'? | Que lindo! E o que é aquele muro branco?
P Э'то Кремль. Ря'дом с ним я ходи'л в шко'лу. | É o Kremlin. Perto dele eu ia pra escola.
N В шко'лу с гита'рой? | Pra escola com o violão?
P Нет, снача'ла с па'пой, пото'м с дру'гом, а пото'м с гита'рой. | Não, primeiro com meu pai, depois com um amigo, e depois com o violão.
N У вас здесь живу'т роди'тели? | Os seus pais moram aqui?
P Ма'ма. Она' сейча'с на перро'не! | Minha mãe. Ela está agora na plataforma!
N Где? Я никого' не ви'жу. | Onde? Não estou vendo ninguém.
P Вон там, с больши'м паке'том и с соба'кой. | Ali, com uma sacola grande e com um cachorro.
N Кака'я она' ма'ленькая! | Como ela é pequenininha!
P Не говори'те э'то при ней. Она' ма'ленькая, но стро'гая. | Não diga isso na frente dela. Ela é pequena, mas é brava.
N А что в паке'те? | E o que tem na sacola?
P Ду'маю, еда' на неде'лю. И тёплые носки'. | Acho que comida pra uma semana. E meias quentes.
N Она' зна'ет, что вы потеря'ли чемода'н? | Ela sabe que você perdeu a mala?
P Нет! И вы ей не говори'те! | Não! E não conte pra ela!
N Хорошо'. Я молчу'. | Tudo bem. Fico calada.
P Ма'ма! Приве'т! Познако'мься, э'то Ни'на. | Mãe! Oi! Conheça a Nina.
N Здра'вствуйте! Ваш сын о'чень хорошо' игра'ет на гита'ре. | Olá! O seu filho toca violão muito bem.
P Ма'ма спра'шивает, где мой чемода'н. | Minha mãe está perguntando onde está a minha mala.
N Он... в по'езде. Под столо'м. | Está... no trem. Embaixo da mesa.
P Спаси'бо, Ни'на. Тепе'рь вы то'же врёте. | Obrigado, Nina. Agora você também mente.
N Я не вру. Я писа'тель. | Eu não minto. Eu sou escritora.
P Ма'ма дала' нам пиро'г. С мя'сом! | Minha mãe deu uma torta pra gente. De carne!
N Я уже' люблю' ва'шу ма'му. | Eu já amo a sua mãe.
? Quem espera o Pavel na plataforma? | A mãe dele, com um cachorro | O pai dele | Um amigo com violão
? O que a Nina esconde da mãe dele? | Que ele perdeu a mala | Que ele não estuda | Que ele come demais
? O que a Nina responde sobre mentir? | Que ela é escritora | Que é só uma vez | Que foi sem querer

@r5 a2u12 | Екатеринбу'рг | Кто здесь храпи'т? | Quem é que ronca?
N Па'вел, вы не спи'те? | Pavel, você não está dormindo?
P Нет. Он опя'ть храпи'т. | Não. Ele está roncando de novo.
N На'до с ним познако'миться. | A gente precisa conhecer ele.
P Заче'м? | Pra quê?
N Когда' лю'ди знако'мятся, они' ме'ньше зля'тся. | Quando as pessoas se conhecem, elas ficam menos bravas.
P Хорошо'. У'тром я с ним поговорю'. | Está bem. De manhã eu falo com ele.
N До'брое у'тро! Меня' зову'т Ни'на, а э'то Па'вел. | Bom dia! Eu me chamo Nina, e este é o Pavel.
P Он говори'т, что его' зову'т Бори'с и он инжене'р. | Ele diz que se chama Boris e que é engenheiro.
N Бори'с, куда' вы е'дете? | Boris, pra onde você vai?
P К до'чке. Она' выхо'дит за'муж в суббо'ту. | Pra casa da filha. Ela se casa no sábado.
N Поздравля'ю! Вы, наве'рное, волну'етесь? | Parabéns! Você deve estar nervoso, não?
P О'чень волну'ется. Поэ'тому и пло'хо спит. | Muito nervoso. Por isso é que dorme mal.
N Пло'хо спит? Он? | Dorme mal? Ele?
P Он говори'т, что совсе'м не спит. То'лько отдыха'ет с закры'тыми глаза'ми. | Ele diz que não dorme nada. Só descansa de olhos fechados.
N О'чень гро'мко отдыха'ет! | Descansa muito alto!
P Ни'на, ти'ше! Он смеётся. | Nina, fale baixo! Ele está rindo.
N Бори'с, а вы поёте? | Boris, e você canta?
P Он пел в хо'ре, когда' учи'лся в институ'те. | Ele cantava num coral quando estudava na faculdade.
N Так вот отку'да тако'й го'лос! | Então é daí que vem essa voz!
P Он про'сит меня' сыгра'ть на сва'дьбе у до'чки. | Ele está pedindo pra eu tocar no casamento da filha.
N А когда' сва'дьба? В суббо'ту? Где? | E quando é o casamento? No sábado? Onde?
P В О'мске. За'втра! | Em Omsk. Amanhã!
N Но по'езд стои'т в О'мске то'лько со'рок мину'т. | Mas o trem fica em Omsk só quarenta minutos.
P Зна'чит, э'то бу'дет са'мая бы'страя сва'дьба в ми'ре. | Então vai ser o casamento mais rápido do mundo.
? Por que o Boris está viajando? | A filha vai se casar | Ele trabalha no trem | Ele vai cantar num coral
? O que ele diz que faz em vez de dormir? | Descansa de olhos fechados | Lê | Canta
? O que ele pede ao Pavel? | Que toque no casamento | Que troque de vagão | Que fale mais baixo

@r6 a2u19 | Омск | Са'мая бы'страя сва'дьба | O casamento mais rápido
P Ни'на, как я вы'гляжу? | Nina, como eu estou?
N Лу'чше, чем вчера'. Но ша'пку на'до снять. | Melhor que ontem. Mas tem que tirar o gorro.
P Без ша'пки мне холодне'е. | Sem gorro eu sinto mais frio.
N Зато' краси'вее. Идёмте, у нас со'рок мину'т! | Em compensação, fica mais bonito. Vamos, temos quarenta minutos!
P Вот неве'ста! И жени'х! Они' пришли' пря'мо на вокза'л! | Olha a noiva! E o noivo! Vieram direto pra estação!
N Како'е пла'тье! Са'мое бе'лое, что я ви'дела. | Que vestido! O mais branco que eu já vi.
P Бори'с пла'чет. | O Boris está chorando.
N Коне'чно, пла'чет. Игра'йте, Па'вел! | Claro que está. Toque, Pavel!
P Что игра'ть? Что'-нибудь гру'стное? | Tocar o quê? Alguma coisa triste?
N На сва'дьбе? Веселе'е, Па'вел, веселе'е! | Num casamento? Mais alegre, Pavel, mais alegre!
P Смотри'те, танцу'ет весь перро'н! | Olha, a plataforma inteira está dançando!
N Да'же проводни'ца танцу'ет. Лу'чше всех! | Até a comissária do trem está dançando. Melhor que todos!
P Го'рько! Го'рько! | Amargo! Amargo!
N А вы зна'ете, почему' крича'т «го'рько»? | E você sabe por que gritam "amargo"?
P Э'то тради'ция. Жени'х и неве'ста должны' поцелова'ться, что'бы ста'ло сла'дко. | É tradição. O noivo e a noiva têm que se beijar pra ficar doce.
N Краси'вая тради'ция. Запишу' в кни'гу. | Bonita tradição. Vou anotar no livro.
P Ни'на, оста'лось пять мину'т! | Nina, faltam cinco minutos!
N Бори'с, до свида'ния! Бу'дьте сча'стливы! | Boris, adeus! Sejam felizes!
P Он дал мне свой чемода'н! Говори'т: музыка'нту нужне'е. | Ele me deu a mala dele! Diz que um músico precisa mais.
N А что внутри'? | E o que tem dentro?
P Сейча'с... Хлеб! Полчемода'на хле'ба! | Já vejo... Pão! Meia mala de pão!
N Па'вел, э'то са'мый лу'чший день в ва'шей жи'зни? | Pavel, este é o melhor dia da sua vida?
P Ду'маю, да. | Acho que sim.
? Onde foi a festa? | Na plataforma da estação | Num restaurante | Dentro do vagão
? Por que gritam "го'рько" num casamento russo? | Pros noivos se beijarem | Porque a comida é ruim | Pra pedir outra música
? O que o Boris deu ao Pavel? | A mala dele, com pão | Um gorro novo | Dinheiro

@r7 b1u3 | Новосиби'рск | Че'рез Обь | Atravessando o Ob
N Па'вел, мы перее'хали че'рез Обь! Кака'я широ'кая река'! | Pavel, atravessamos o Ob! Que rio largo!
P А я всё проспа'л. | E eu dormi a coisa toda.
N Вы да'же не просну'лись, когда' мы проезжа'ли мост? | Você nem acordou quando a gente passava a ponte?
P Нет. Мне сни'лось, что я иду' по у'лице с чемода'ном. | Não. Eu sonhava que ia andando pela rua com uma mala.
N С каки'м? С но'вым и'ли со ста'рым? | Com qual? Com a nova ou com a velha?
P Со ста'рым. Он шёл впереди' и не хоте'л меня' ждать. | Com a velha. Ela ia na frente e não queria me esperar.
N Чемода'н шёл сам? | A mala andava sozinha?
P Да. Дошёл до угла', поверну'л и ушёл навсегда'. | Sim. Chegou até a esquina, virou e foi embora pra sempre.
N Э'то са'мый гру'стный сон, о кото'ром я слы'шала. | É o sonho mais triste que eu já ouvi.
P А вы хорошо' спа'ли? | E você, dormiu bem?
N Я писа'ла. У меня' уже' три'дцать страни'ц. | Eu fiquei escrevendo. Já tenho trinta páginas.
P Три'дцать страни'ц! О чём же? | Trinta páginas! Sobre o quê, afinal?
N О челове'ке, кото'рый всё теря'ет. | Sobre um homem que perde tudo.
P Э'то обо мне'? | É sobre mim?
N Нет, что вы! Его' зову'т... Па'вел Ива'нович. | Não, imagina! Ele se chama... Pavel Ivánovitch.
P Меня' то'же зову'т Па'вел Ива'нович! | Eu também me chamo Pavel Ivánovitch!
N Како'е совпаде'ние! | Que coincidência!
P И что с ним происхо'дит? | E o que acontece com ele?
N Он выхо'дит на остано'вке, что'бы купи'ть хлеб, и по'езд ухо'дит без него'. | Ele desce numa parada pra comprar pão, e o trem vai embora sem ele.
P Ни'на, э'то ужа'сно. А что да'льше? | Nina, que horror. E depois?
N Не зна'ю. Я ещё не дошла' до э'того ме'ста. | Não sei. Ainda não cheguei nessa parte.
P Тогда' я не вы'йду из по'езда до Владивосто'ка. | Então eu não desço do trem até Vladivostok.
N Да'же за хле'бом? | Nem pra buscar pão?
P ...За хле'бом вы'йду. | ...Pra buscar pão eu desço.
? O que a mala fazia no sonho? | Ia embora sozinha | Caía no rio | Falava com ele
? Sobre quem é o livro da Nina? | Um homem que perde tudo | Um casamento | Um engenheiro
? O que o Pavel decide? | Só descer do trem pra buscar pão | Nunca mais dormir | Escrever também

@r8 b1u8 | Красноя'рск | Она' сказа'ла, что... | Ela disse que...
P Ни'на, проводни'ца сказа'ла, что я подозри'тельный. | Nina, a comissária disse que eu sou suspeito.
N Почему'? | Por quê?
P Она' спроси'ла, что у меня' в чемода'не, а я отве'тил, что то'чно не зна'ю. | Ela perguntou o que tinha na minha mala, e eu respondi que não sabia ao certo.
N А почему' вы не зна'ли? | E por que você não sabia?
P Потому' что э'то чемода'н Бори'са! | Porque a mala é do Boris!
N Вы сказа'ли ей, что чемода'н чужо'й? | Você disse a ela que a mala era de outra pessoa?
P Да. И тогда' она' вы'звала нача'льника по'езда. | Sim. E aí ela chamou o chefe do trem.
N Па'вел, вы гото'вый геро'й для рома'на. | Pavel, você é um herói de romance pronto.
P Нача'льник попроси'л меня' откры'ть чемода'н. | O chefe pediu que eu abrisse a mala.
N И что там бы'ло, кро'ме хле'ба? | E o que tinha lá, além de pão?
P Письмо'. От Бори'са. | Uma carta. Do Boris.
N Что он написа'л? | O que ele escreveu?
P Что он храпи'т уже' три'дцать лет и что никто' никогда' не говори'л с ним об э'том так ве'село. | Que ele ronca há trinta anos e que ninguém nunca falou disso com ele de um jeito tão alegre.
N Как тро'гательно! | Que tocante!
P А ещё он про'сит, что'бы мы написа'ли ему' из Владивосто'ка. | E ele ainda pede que a gente escreva pra ele de Vladivostok.
N Обяза'тельно напи'шем. А нача'льник по'езда? | Com certeza vamos escrever. E o chefe do trem?
P Он прочита'л письмо' и сказа'л, что у него' самого' жена' храпи'т. | Ele leu a carta e disse que a mulher dele também ronca.
N И всё? | Só isso?
P Нет. Он спроси'л, мо'жно ли взять кусо'к хле'ба. | Não. Ele perguntou se podia pegar um pedaço de pão.
N Вот ви'дите! Хлеб спаса'ет жизнь. | Está vendo? O pão salva vidas.
P Я всегда' э'то говори'л. | Eu sempre disse isso.
? Por que acharam o Pavel suspeito? | Ele não sabia o que tinha na mala | Ele não tinha passagem | Ele tocava de noite
? O que havia na mala além do pão? | Uma carta do Boris | Dinheiro | Um violão
? O que o chefe do trem perguntou no fim? | Se podia pegar um pedaço de pão | Onde o Boris morava | Se a mala era dele

@r9 b1u17 | Ирку'тск | Байка'л | O Baikal
N Па'вел, смотри'те скоре'е! Э'то он! | Pavel, olhe, rápido! É ele!
P Где бе'рег? Э'то о'зеро и'ли мо'ре? | Cadê a margem? Isso é um lago ou um mar?
N О'зеро. Но ме'стные называ'ют его' мо'рем. | Um lago. Mas os moradores o chamam de mar.
P Я чита'л, что вода' здесь така'я чи'стая, что ви'дно дно на глубине' сорока' ме'тров. | Li que a água aqui é tão limpa que dá pra ver o fundo a quarenta metros.
N А ещё здесь живёт не'рпа. Э'то еди'нственный пресново'дный тюле'нь в ми'ре. | E aqui também vive a nerpa. É a única foca de água doce do mundo.
P Отку'да в о'зере тюле'нь? | De onde veio uma foca num lago?
N Никто' то'чно не зна'ет. Есть не'сколько тео'рий. | Ninguém sabe ao certo. Há várias teorias.
P Я ду'маю, она' то'же вы'шла за хле'бом и опозда'ла на по'езд. | Eu acho que ela também desceu pra buscar pão e perdeu o trem.
N Прекра'сная тео'рия! | Que teoria maravilhosa!
P Ни'на, а почему' вы вдруг ста'ли гру'стной? | Nina, por que você ficou triste de repente?
N Потому' что полови'на пути' уже' позади'. | Porque metade do caminho já ficou pra trás.
P А что бу'дет во Владивосто'ке? | E o que vai acontecer em Vladivostok?
N Я верну'сь домо'й на самолёте. А вы? | Eu volto pra casa de avião. E você?
P У меня' там конце'рт. Пе'рвый настоя'щий конце'рт. | Eu tenho um show lá. O primeiro show de verdade.
N Что же вы молча'ли? | E por que você não disse nada?
P Боя'лся. Е'сли говори'ть о мечте' вслух, она' мо'жет испуга'ться. | Estava com medo. Se você fala do seu sonho em voz alta, ele pode se assustar.
N Глу'пости! Мечту' на'до корми'ть, как соба'ку. | Bobagem! Sonho tem que ser alimentado, como cachorro.
P Чем? | Com o quê?
N Ка'ждый день — понемно'гу. Игра'йте сейча'с. | Todo dia, um pouquinho. Toque agora.
P Здесь? При всех? | Aqui? Na frente de todo mundo?
N Здесь. Пусть Байка'л послу'шает. | Aqui. Deixa o Baikal escutar.
? O que é a nerpa? | Uma foca de água doce | Um peixe | Um barco
? O que o Pavel vai fazer em Vladivostok? | O primeiro show dele | Voltar de avião | Visitar o Boris
? Com o que a Nina compara o sonho? | Com um cachorro que precisa ser alimentado | Com um trem | Com um lago

@r10 b2u7 | Чита' | Спор о сча'стье | Uma discussão sobre a felicidade
N По-мо'ему, сча'стье — э'то когда' не'чего теря'ть. | Na minha opinião, felicidade é quando não há nada a perder.
P Не согла'сен. Я потеря'л чемода'н и не' был сча'стлив. | Discordo. Eu perdi a mala e não fiquei feliz.
N Но е'сли бы вы его' не потеря'ли, мы бы не подружи'лись. | Mas, se não tivesse perdido, a gente não teria ficado amigo.
P Мы бы всё равно' сиде'ли ря'дом. | A gente ia sentar do lado do mesmo jeito.
N Сиде'ли бы. Но вы бы смотре'ли в телефо'н, а не проси'ли хле'ба. | Ia. Mas você ia ficar olhando pro celular, e não pedindo pão.
P С одно'й стороны', вы пра'вы. С друго'й стороны', там была' моя' люби'мая руба'шка. | Por um lado, você tem razão. Por outro, a minha camisa preferida estava lá.
N Вот ви'дите: вы ду'маете о веща'х, а на'до ду'мать о лю'дях. | Está vendo? Você pensa nas coisas, e tem que pensar nas pessoas.
P Легко' говори'ть челове'ку с чемода'ном! | É fácil falar pra quem tem mala!
N Хорошо'. А что тако'е сча'стье, по-ва'шему? | Está bem. E o que é felicidade, na sua opinião?
P Сча'стье — э'то когда' тебя' кто'-то слу'шает. По-настоя'щему. | Felicidade é quando alguém escuta você. De verdade.
N Да'же е'сли ты фальши'вишь? | Mesmo se você desafina?
P Осо'бенно е'сли ты фальши'вишь. | Principalmente se você desafina.
N Призна'юсь, э'то си'льный аргуме'нт. | Confesso, é um argumento forte.
P Зна'чит, я вы'играл спор? | Então eu ganhei a discussão?
N В настоя'щем спо'ре никто' не выи'грывает. Про'сто о'ба начина'ют ду'мать ина'че. | Numa discussão de verdade ninguém ganha. Os dois só começam a pensar diferente.
P И что вы тепе'рь ду'маете? | E o que você pensa agora?
N Что в мое'й кни'ге на'до измени'ть коне'ц. | Que eu tenho que mudar o final do meu livro.
P По'езд не уйдёт без Па'вла Ива'новича? | O trem não vai embora sem o Pavel Ivánovitch?
N Уйдёт. Но кто'-то вы'йдет вме'сте с ним. | Vai. Mas alguém vai descer junto com ele.
P Кто? | Quem?
N Чита'йте в кни'ге. | Leia no livro.
? O que é felicidade pro Pavel? | Alguém escutar você de verdade | Não ter nada a perder | Ter muitas malas
? O que a Nina diz sobre uma discussão de verdade? | Os dois saem pensando diferente | Alguém sempre ganha | É melhor evitar
? O que muda no livro? | O final | O nome do herói | O título

@r11 b2u11 | Хаба'ровск | Сто два'дцать часо'в | Cento e vinte horas
P Ни'на, мы е'дем уже' бо'льше ста двадцати' часо'в. | Nina, já estamos viajando há mais de cento e vinte horas.
N И прое'хали во'семь с полови'ной ты'сяч киломе'тров. | E percorremos oito mil e quinhentos quilômetros.
P Вы замеча'ете, как измени'лись лю'ди в ваго'не? | Você percebe como as pessoas do vagão mudaram?
N В како'м смы'сле? | Em que sentido?
P В пе'рвый день все закрыва'ли две'ри. Тепе'рь никто' не закрыва'ет. | No primeiro dia todos fechavam as portas. Agora ninguém fecha.
N Потому' что по'езд — э'то ма'ленькое о'бщество со свои'ми пра'вилами. | Porque um trem é uma pequena sociedade com suas próprias regras.
P Наприме'р? | Por exemplo?
N Наприме'р, едо'й де'лятся, не спра'шивая. О'бувь снима'ют. О поли'тике не спо'рят по'сле десяти'. | Por exemplo, dividem comida sem perguntar. Tiram os sapatos. Não discutem política depois das dez.
P А ещё все зна'ют, что я потеря'л чемода'н. | E todo mundo sabe que eu perdi a mala.
N Об э'том зна'ет весь соста'в, от пе'рвого ваго'на до после'днего. | Isso o trem inteiro sabe, do primeiro vagão ao último.
P Вчера' ко мне' подошла' незнако'мая же'нщина и подари'ла руба'шку. | Ontem uma mulher desconhecida veio até mim e me deu uma camisa.
N Краси'вую? | Bonita?
P Ужа'сную. Но я её наде'л и чуть не запла'кал. | Horrível. Mas eu vesti e quase chorei.
N Вот вам и отве'т на вчера'шний спор. | Aí está a resposta pra discussão de ontem.
P Ни'на, а вы бои'тесь за'втрашнего дня? | Nina, você tem medo de amanhã?
N Бою'сь. Когда' по'езд приезжа'ет, э'то о'бщество исчеза'ет. | Tenho. Quando o trem chega, essa sociedade desaparece.
P Не исчеза'ет. Оно' про'сто перее'дет в ва'шу кни'гу. | Não desaparece. Ela só se muda pro seu livro.
N Па'вел Ива'нович, вы иногда' говори'те умне'е, чем игра'ете. | Pavel Ivánovitch, às vezes você fala com mais inteligência do que toca.
P Э'то комплиме'нт? | Isso é um elogio?
N Реша'йте са'ми. Конце'рт за'втра. | Decida você. O show é amanhã.
? O que mudou no vagão desde o primeiro dia? | Ninguém mais fecha a porta | Todos brigam | O trem ficou vazio
? Qual destas é uma regra do trem, segundo a Nina? | Dividir a comida sem perguntar | Dormir às dez | Falar baixo
? O que a desconhecida deu ao Pavel? | Uma camisa horrível | Uma mala | Um bilhete

@r12 c1u8 | Владивосто'к | Коне'ц и'ли нача'ло | Fim ou começo
N Вот и всё. Де'вять ты'сяч две'сти во'семьдесят во'семь киломе'тров. | É isso. Nove mil duzentos e oitenta e oito quilômetros.
P Стра'нно: земля' под нога'ми всё ещё кача'ется. | Que estranho: o chão ainda balança debaixo dos pés.
N Э'то пройдёт. Говоря'т, че'рез день-два. | Vai passar. Dizem que em um ou dois dias.
P Не хочу', что'бы проходи'ло. | Não quero que passe.
N Конце'рт че'рез три часа'. Вы гото'вы? | O show é daqui a três horas. Você está pronto?
P Как ни стра'нно, да. Я ведь уже' сыгра'л на сва'дьбе, на перро'не и для тюле'ня. | Por estranho que pareça, sim. Afinal, eu já toquei num casamento, numa plataforma e pra uma foca.
N Тюле'нь был в восто'рге. | A foca ficou encantada.
P А ваш самолёт когда'? | E o seu avião, quando é?
N Ве'чером. То есть был ве'чером. Я сдала' биле'т. | À noite. Quer dizer, era à noite. Eu devolvi a passagem.
P Как сдала'? | Como assim, devolveu?
N Неуже'ли вы ду'мали, что писа'тель уйдёт за де'сять мину'т до фина'ла? | Você achou mesmo que uma escritora iria embora dez minutos antes do final?
P И чем же зака'нчивается ва'ша кни'га? | E como termina o seu livro, afinal?
N Геро'й выхо'дит за хле'бом. По'езд тро'гается. И тут он понима'ет, что ему' не'куда спеши'ть. | O herói desce pra buscar pão. O trem parte. E aí ele percebe que não tem por que ter pressa.
P Потому' что он не оди'н. | Porque ele não está sozinho.
N Потому' что на перро'не стои'т же'нщина с ча'ем и говори'т: «Я же вас предупрежда'ла». | Porque na plataforma tem uma mulher com chá que diz: "Eu bem que avisei."
P Ни'на, да э'то же мы! | Nina, mas somos nós!
N Любы'е совпаде'ния случа'йны. Так пи'шут на пе'рвой страни'це. | Qualquer semelhança é mera coincidência. É o que se escreve na primeira página.
P Смотри'те, там, у вхо'да... Э'то Бори'с? С до'чкой и с зя'тем? | Olhe ali, na entrada... É o Boris? Com a filha e o genro?
N Я им написа'ла из Читы'. Он обеща'л не засну'ть на конце'рте. | Eu escrevi pra eles de Tchitá. Ele prometeu não dormir no show.
P А е'сли заснёт? | E se dormir?
N Бу'дет вам бас-гита'ра. | Aí você ganha um baixo elétrico.
P Ни'на... А хлеб здесь где'-нибудь продаю'т? | Nina... E será que vendem pão por aqui?
N Беги'те, Па'вел Ива'нович. Я подожду'. | Corra, Pavel Ivánovitch. Eu espero.
? O que a Nina fez com a passagem de avião? | Devolveu | Perdeu | Deu pro Pavel
? Quem apareceu no show? | O Boris com a filha e o genro | A mãe do Pavel | O chefe do trem
? Por que a frase "Я подожду'" fecha a história? | No livro, o trem ia sem ele. Agora alguém espera | Ela está com pressa | O trem vai sair de novo
`;

export type Fala = { q: 'N' | 'P'; ru: string; pt: string };
export type Episodio = { id: string; n: number; desde: string; cidade: string; titulo: string; pt: string; falas: Fala[]; perguntas: { q: string; op: string[] }[] };

export const episodios = porLingua((): Episodio[] => {
  const lidos: Episodio[] = [];
  let e: Episodio;
  for (const crua of (ingles() ? RADIO_EN : texto).split('\n')) {
    const l = comCrase(crua.trim());
    if (!l) continue;
    if (l[0] === '@') {
      const [cab, cidade, titulo, pt] = l.slice(1).split(' | ');
      const [id, desde] = cab.split(' ');
      e = { id, n: lidos.length + 1, desde, cidade, titulo, pt, falas: [], perguntas: [] }; lidos.push(e);
    } else if (l[0] === '?') { const [q, ...op] = l.slice(2).split(' | '); e!.perguntas.push({ q, op }); }
    else { const [ru, pt] = l.slice(2).split(' | '); e!.falas.push({ q: l[0] as 'N' | 'P', ru: ru.trim(), pt: (pt ?? '').trim() }); }
  }
  return ingles() ? naTrilha(lidos) : lidos;
});

// Canções russas antigas, de domínio público: popular ou de autor morto há mais de cem anos.
// As melodias foram conferidas em partituras publicadas; o tempo de cada palavra vem com a gravação (vozes/extra/cancoes.py).
export type Cancao = { id: string; desde: string; titulo: string; pt: string; origem: string; linhas: [string, string][] };
const musicas = `
@chizhik a1u15 | Чи'жик-пы'жик | Tchijik-pijik, a primeira que toda criança russa aprende | наро'дная
Чи'жик-пы'жик, где ты был? | Tchijik-pijik, onde você estava?
На Фонта'нке во'ду пил. | Bebendo água lá na Fontanka.
Чи'жик-пы'жик, где ты был? | Tchijik-pijik, onde você estava?
На Фонта'нке во'ду пил. | Bebendo água lá na Fontanka.

@kalinka a2u1 | Кали'нка | Kalinka | Ива'н Ларио'нов, 1860
Кали'нка, кали'нка, кали'нка моя'! | Kalinka, kalinka, kalinka minha!
В саду' я'года мали'нка, мали'нка моя'! | No jardim, a framboesa, framboesa minha!
Ах, под сосно'ю, под зелёною, | Ah, debaixo do pinheiro, do pinheiro verde,
Спать положи'те вы меня'! | ponham-me pra dormir!
Ай-лю'ли, лю'ли, ай-лю'ли, лю'ли, | Ai-liúli, liúli, ai-liúli, liúli,
Спать положи'те вы меня'. | ponham-me pra dormir.
Ах, сосёнушка ты зелёная, | Ah, pinheirinho verde,
Не шуми' же надо мной! | não faça barulho em cima de mim!
Ах, краса'вица, душа'-де'вица, | Ah, bela moça, moça da minha alma,
Полюби' же ты меня'! | apaixone-se por mim!
Кали'нка, кали'нка, кали'нка моя'! | Kalinka, kalinka, kalinka minha!
В саду' я'года мали'нка, мали'нка моя'! | No jardim, a framboesa, framboesa minha!

@ukhnem a2u15 | Эй, у'хнем! | Ei, força! A canção de quem puxava barcos no Volga | наро'дная
Эй, у'хнем! Эй, у'хнем! | Ei, força! Ei, força!
Ещё ра'зик, ещё раз! | Mais uma vezinha, mais uma vez!
Эй, у'хнем! Эй, у'хнем! | Ei, força! Ei, força!
Ещё ра'зик, ещё раз! | Mais uma vezinha, mais uma vez!
Разовьём мы берёзу, | Vamos desenrolar a bétula,
Разовьём мы кудря'ву! | vamos desenrolar a cacheada!
Ай-да, да ай-да, ай-да, да ай-да, | Ai-da, da ai-da, ai-da, da ai-da,
Разовьём мы кудря'ву! | vamos desenrolar a cacheada!
Эй, у'хнем! Эй, у'хнем! | Ei, força! Ei, força!

@ochi b1u19 | О'чи чёрные | Olhos negros | Евге'ний Гребёнка, 1843
О'чи чёрные, о'чи стра'стные, | Olhos negros, olhos apaixonados,
О'чи жгу'чие и прекра'сные! | olhos ardentes e lindos!
Как люблю' я вас, как бою'сь я вас! | Como eu os amo, como eu os temo!
Знать, уви'дел вас я в недо'брый час! | Decerto os vi numa hora ruim!
Как люблю' я вас, как бою'сь я вас! | Como eu os amo, como eu os temo!
Знать, уви'дел вас я в недо'брый час! | Decerto os vi numa hora ruim!

@korobeiniki b2u10 | Коробе'йники | Korobeiniki, a do Tetris | Никола'й Некра'сов, 1861
Ой, полна', полна' коро'бушка, | Ai, está cheia, cheia a caixinha,
Есть и си'тцы, и парча'. | tem chita e tem brocado.
Пожале'й, моя' зазно'бушка, | Tenha pena, meu bem,
Молоде'цкого плеча'! | do ombro deste moço!
Вы'ди, вы'ди в рожь высо'кую, | Venha, venha ao centeio alto,
Там до но'чки погожу', | lá eu espero até a noite,
А зави'жу черноо'кую — | e quando avistar a de olhos negros,
Все това'ры разложу'. | espalho toda a mercadoria.
`;
export const cancoes = porLingua((): Cancao[] => {
  const lidas: Cancao[] = [];
  let c: Cancao;
  for (const crua of (ingles() ? CANCOES_EN : musicas).split('\n')) {
    const l = comCrase(crua.trim());
    if (!l) continue;
    if (l[0] === '@') {
      const [cab, titulo, pt, origem] = l.slice(1).split(' | ');
      const [id, desde] = cab.split(' ');
      c = { id, desde, titulo, pt, origem, linhas: [] }; lidas.push(c);
    } else { const [a, b] = l.split(' | '); c!.linhas.push([a.trim(), (b ?? '').trim()]); }
  }
  return ingles() ? naTrilha(lidas) : lidas;
});
