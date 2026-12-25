import { comCrase } from '../metodo/ler';

// O app vira russo aos poucos: cada texto da tela troca de idioma quando a pessoa termina a parada que ensina as palavras dele.
// português | russo | quando
//   quando vazio: a ferramenta (ferramentas-ru/scripts/tela.ts) acha a parada pelas palavras do russo
//   ~             palavra parecida com a nossa: basta conhecer as letras
//   a1u5          parada escolhida à mão
// No português: # número, @ nível (A1), * texto livre, & texto livre que também pode virar russo, ⏎ quebra de linha.
// No russo os mesmos sinais entram na ordem. [урок|урока|уроков] escolhe a forma pelo último número; com duas formas, é o genitivo.
// Ficam sempre em português: entrar na conta, apagar o progresso, avisos de segurança, a chave que desliga isto, traduções e explicações de gramática.
const texto = `
Verbo | Ве'рбо | ~
Trilha | Путь
Praticar | Пра'ктика | ~
Revisão | Повторе'ние
Perfil | Про'филь | ~
Câmera | Ка'мера | ~
Duelo | Дуэ'ль | ~
Texto | Текст | ~
Alfabeto | Алфави'т | ~
Dica | Подска'зка
Voltar | Наза'д | a1u16
Sair | Вы'йти
Continuar | Да'льше | a1u5
Começar | Нача'ть | a1u3
Verificar | Прове'рить | a1u6
Terminar | Зако'нчить | a1u13
Encerrar | Зако'нчить | a1u13
Guardar | Сохрани'ть | a1u14
Repetir | Повтори'ть | a1u15
Pular | Пропусти'ть
Próximo | Да'льше | a1u5
Seguir | Да'льше | a1u5
Conferir | Прове'рить | a1u6
Parar | Стоп | ~
Falar | Говори'ть
Ouvir | Слу'шать
Ler | Чита'ть
Viver | Жить
Entender | Понима'ть
Mão e olho | Рука' и глаз
Vocês dois | Вы вдвоём
Seu nível | Ваш у'ровень
Aceitar | Приня'ть
Chamar | Позва'ть
Ligar | Позвони'ть
Desligar | Зако'нчить | a1u13
Ajuda | По'мощь
Agora não | Не сейча'с
Responder | Отве'тить | a1u17
Pronto | Гото'во | a1u12
Olhando | Смотрю'
Esperando | Ждём
Tempo | Вре'мя
Você | Ты
Quase | Почти' | a1u8
Isso | Ве'рно
Certo | Пра'вильно | a1u9
Muito bem | Молоде'ц
Perfeito | Отли'чно
Mandou bem | Здо'рово | a1u11
De novo | Ещё раз | a1u10
Refazer | Ещё раз | a1u10
Entregar | Сдать
Letras | Бу'квы
Palavras | Слова'
Lições | Уро'ки | a1u8
Episódios | Вы'пуски
Créditos | Исто'чники

Ver as # | Смотре'ть: #
# de # | # из #
de # | из #
recorde # | реко'рд # | ~
# de # lições | # из # [уро'ка|уро'ков]
# de # lições, * | # из # [уро'ка|уро'ков], *
*, km # | *, # км | ~
# de # km | # из # км | ~
# km pela frente | Впереди' # км
# de # partes | # из # [ча'сти|часте'й]
Transiberiana, de Moscou a Vladivostok | Трансси'б, от Москвы' до Владивосто'ка
Alfabeto cirílico: # de # paradas | Кири'ллица: # из # [ста'нции|ста'нций]
Nível @, iniciante: # de # paradas | У'ровень @, нача'льный: # из # [ста'нции|ста'нций]
Nível @, básico: # de # paradas | У'ровень @, ба'зовый: # из # [ста'нции|ста'нций]
Nível @, intermediário: # de # paradas | У'ровень @, сре'дний: # из # [ста'нции|ста'нций]
Nível @, avançado: # de # paradas | У'ровень @, продви'нутый: # из # [ста'нции|ста'нций]
Nível @, fluente: # de # paradas | У'ровень @, свобо'дный: # из # [ста'нции|ста'нций]
Prova do @ | Экза'мен @ | ~
Abre quando você passar por todas as paradas deste nível. | Откро'ется, когда' ты пройдёшь все ста'нции э'того у'ровня.
Você passou nas cinco partes. | Все пять часте'й сданы'.
Cinco partes, no formato da prova oficial russa (ТРКИ). Passa com #% em cada uma. | Пять часте'й, как в настоя'щем экза'мене ТРКИ. Ну'жно #% в ка'ждой.
Fazer a prova | Сдава'ть экза'мен
Ver as notas | Посмотре'ть оце'нки
Continuar a prova | Продо'лжить экза'мен
Esta regra você descobre por conta própria, no primeiro exercício da parada. | Э'то пра'вило ты откро'ешь без подска'зок, в пе'рвом упражне'нии.
Regra acesa: você acertou três frases que nunca tinha visto. | Пра'вило гори'т: три но'вые фра'зы без оши'бок.
Acende depois de três acertos em frases que você nunca viu. | Загори'тся по'сле трёх пра'вильных отве'тов в но'вых фра'зах.
Treinar a regra | Тренирова'ть пра'вило
Mostrar agora | Показа'ть сейча'с
Abre em "&", no alfabeto | Откро'ется в те'ме «&»
Abre em "&", nível @ | Откро'ется в те'ме «&», у'ровень @

Conversar com a Gota | Разгово'р с Го'той
# de # conversas feitas | Гото'во # из #
# de # conversa feita | Гото'во # из #
Ligar pra Gota | Позвони'ть Го'те
Uma conversa de um minuto, só na voz | Разгово'р на одну' мину'ту, то'лько го'лос
Desenho da voz | Рису'нок го'лоса
Afirmar ou perguntar: só a melodia muda | Отве'т и'ли вопро'с: меня'ется то'лько мело'дия
Missões do dia a dia | Ми'ссии на ка'ждый день
# de # missões feitas | Вы'полнено # из #
# de # missão feita | Вы'полнено # из #
Histórias da Gota | Исто'рии Го'ты
# de # histórias lidas | Прочи'тано # из #
# de # história lida | Прочи'тано # из #
Frases com gente de verdade | Фра'зы живы'х люде'й
# frases na voz da Anastasía e do Dmitri | # [фра'за|фра'зы|фраз] голоса'ми Анастаси'и и Дми'трия
Aula no fone | Уро'к в нау'шниках
# minutos, sem olhar pra tela | # [мину'та|мину'ты|мину'т], не гля'дя на экра'н
Rádio da Gota | Ра'дио Го'ты
# episódios e # músicas antigas | # [вы'пуск|вы'пуска|вы'пусков] и # [ста'рая пе'сня|ста'рые пе'сни|ста'рых пе'сен]
Ouvido russo | Ру'сский слух
Um minuto separando sons parecidos | Одна' мину'та: похо'жие зву'ки
Peças | Ча'сти слов
Monte e leia palavras pelos pedaços | Собира'й и чита'й слова' по частя'м
Mapa do movimento | Ка'рта движе'ния
O caminho mostra qual é o verbo | Путь пока'зывает, како'й глаго'л ну'жен
Pedra e areia | Ка'мень и песо'к
A ação acabou ou ainda corre? | Де'йствие зако'нчено и'ли ещё идёт?
Ela manda, você faz | Она' говори'т, ты де'лаешь
Ordens na sala e com o corpo | Кома'нды в ко'мнате и в движе'нии
Letra de mão | Письмо' от руки'
Ler bilhete e escrever com o dedo | Чита'ть запи'ски и писа'ть па'льцем
Aponte, ouça o nome e faça a caça ao tesouro | Наведи', послу'шай сло'во и ищи' сокро'вища
Xadrez em russo | Ша'хматы по-ру'сски
# de # lições, partidas e jogo contra a Gota | # из # [уро'ка|уро'ков], па'ртии и игра' про'тив Го'ты
Duelo de um minuto | Дуэ'ль на одну' мину'ту
Ao vivo, cada um no seu celular | Вживу'ю, ка'ждый в своём телефо'не
Provas de nível | Экза'мены | ~
No formato da prova oficial russa | Как настоя'щий ру'сский экза'мен
Erros de fala de ontem | Вчера'шние оши'бки в ре'чи
Uma frase pra ouvir, montar e falar de novo | Одна' фра'за: послу'шай, собери' и скажи' ещё раз
# frases pra ouvir, montar e falar de novo | # [фра'за|фра'зы|фраз]: послу'шай, собери' и скажи' ещё раз
Consertar agora | Испра'вить сейча'с
Erros de fala | Оши'бки в ре'чи

O Verbo traz cada palavra de volta pouco antes de você esquecer. | Ве'рбо возвраща'ет сло'во незадо'лго до того', как ты его' забу'дешь.
Ainda não tem nada pra revisar | Пока' не'чего повторя'ть
As palavras da primeira lição já aparecem aqui amanhã. | Слова' из пе'рвого уро'ка поя'вятся здесь уже' за'втра.
Fazer a primeira lição | Пройти' пе'рвый уро'к
O Verbo traz cada palavra de volta pouco antes de você esquecer. Você já estudou # item. | Ве'рбо возвраща'ет сло'во незадо'лго до того', как ты его' забу'дешь. Уже' вы'учено: #.
O Verbo traz cada palavra de volta pouco antes de você esquecer. Você já estudou # itens. | Ве'рбо возвраща'ет сло'во незадо'лго до того', как ты его' забу'дешь. Уже' вы'учено: #.
Revisão do dia | Повторе'ние на сего'дня
Itens que chegaram na hora de revisar. | То, что пора' повтори'ть.
Revisar agora | Повтори'ть сейча'с
Treinar erros | Рабо'та над оши'бками
O que você errou e ainda não acertou duas vezes seguidas. | То, где бы'ли оши'бки и ещё нет двух пра'вильных отве'тов подря'д.

Seu progresso | Твой прогре'сс | ~
Ofensiva | Дни подря'д
Lições feitas | Уро'ков про'йдено
Palavras que você já entende | Слова', кото'рые ты уже' понима'ешь
firmes | твёрдо
firmes, mais # entrando | твёрдо, и ещё # в пути'
Firme é a palavra que você acertou em dias diferentes. O Verbo tem # palavras. | Твёрдо: пра'вильные отве'ты в ра'зные дни. В Ве'рбо # [сло'во|сло'ва|слов].
Com elas você lê # das # histórias da Gota. O que cada uma traz de novo já vem traduzido. | С ни'ми ты чита'ешь # из # исто'рий Го'ты. Всё но'вое там уже' с перево'дом.
Ainda faltam palavras pra ler a primeira história da Gota. | Для пе'рвой исто'рии Го'ты пока' не хвата'ет слов.
A próxima, "*", você já entende em #%. | Сле'дующую, «*», ты уже' понима'ешь на #%.
Últimas # semanas | После'дние # неде'ли
Como você fala de você em russo | Как ты говори'шь о себе' по-ру'сски
O final muda: я был (homem), я была́ (mulher). | Оконча'ние меня'ется: я был (мужчи'на), я была' (же'нщина).
Microfone sem internet | Микрофо'н без интерне'та
O russo já está no celular. A correção da fala funciona sem internet. | Ру'сский уже' в телефо'не. Прове'рка ре'чи рабо'тает без интерне'та.
Baixe o russo no reconhecimento de voz do celular e a correção da fala funciona sem internet. | Скача'й ру'сский для распознава'ния ре'чи, и прове'рка бу'дет рабо'тать без интерне'та.
Baixando o russo... | Загружа'ю ру'сский...
Pronto, o russo está no celular. | Гото'во, ру'сский в телефо'не.
Falar sem internet | Говори'ть без интерне'та
Falar agora | Говори'ть сейча'с
Baixar o russo | Скача'ть ру'сский
Liberar todas as lições | Откры'ть все уро'ки
Pule pra qualquer parada sem seguir a ordem. | Мо'жно откры'ть любу'ю те'му, не по поря'дку.
Sincronizando... | Синхрониза'ция...
Sem internet agora. Salvo no aparelho, envia quando voltar. | Сейча'с нет интерне'та. Всё сохранено' в телефо'не.
Progresso salvo na nuvem. | Прогре'сс сохранён в о'блаке.

Lição concluída | Уро'к про'йден
&, lição # | &, уро'к # | ~
&, revisão da unidade | &, повторе'ние те'мы
Acertos | Пра'вильно
Uma regra acendeu | Пра'вило загоре'лось
Por que não é essa | Почему' не э'то
Você já faz isso em português | По-португа'льски ты уже' так говори'шь
Provar em outra frase | Прове'рить на друго'й фра'зе
Uma coisa pra consertar na fala | Одна' оши'бка в ре'чи
Duas coisas pra consertar na fala | Две оши'бки в ре'чи
Três coisas pra consertar na fala | Три оши'бки в ре'чи
Quatro coisas pra consertar na fala | Четы'ре оши'бки в ре'чи
Cinco coisas pra consertar na fala | Пять оши'бок в ре'чи
# coisas pra consertar na fala | # [оши'бка|оши'бки|оши'бок] в ре'чи
Uma coisa pra consertar | Одна' оши'бка
Duas coisas pra consertar | Две оши'бки
Três coisas pra consertar | Три оши'бки
Quatro coisas pra consertar | Четы'ре оши'бки
Cinco coisas pra consertar | Пять оши'бок
# coisas pra consertar | # [оши'бка|оши'бки|оши'бок]
Nada pra consertar no que você falou. | В твое'й ре'чи нет оши'бок.
Amanhã isso vira uma lição curta na aba «Praticar». | За'втра э'то ста'нет коро'тким уро'ком в «Пра'ктике».

O que significa? | Что э'то зна'чит?
O que você ouviu? | Что ты слы'шишь?
Que som tem esta letra? | Како'й звук у э'той бу'квы?
Como se diz "*"? | Как сказа'ть «*»?
Qual destes é "*"? | Что здесь «*»?
Qual letra tem o som "*"? | У како'й бу'квы звук «*»?
Fale esta frase | Скажи' э'ту фра'зу
Deu pra entender tudo | Всё поня'тно
Quase tudo | Почти' всё
Um russo ouviria outra coisa | Ру'сский услы'шит друго'е
O que eu ouvi | Что я слы'шу
O que eu ouvi, com o conserto em cima | Что я слы'шу, с исправле'ниями
Este aparelho não tem reconhecimento de voz em russo ativo. | На э'том телефо'не нет ру'сского распознава'ния ре'чи.
Toque de novo pra tentar outra vez | Нажми', что'бы попро'бовать ещё раз
Toque e fale | Нажми' и говори'
Não posso falar agora | Сейча'с не могу' говори'ть
Complete a frase | Допо'лни фра'зу
Você achou a regra | Пра'вило на'йдено
Olha a regra | Вот пра'вило
Descubra antes de alguém explicar | Догада'йся без подска'зки
A regra acendeu | Пра'вило гори'т
Certo, e era inédita | Ве'рно, и фра'за но'вая
Essa não acende | Э'та фра'за не счита'ется
Leia sem ouvir | Чита'й без зву'ка
Você nunca viu esta frase | Э'то но'вая фра'за
Prove de novo | Докажи' ещё раз
O que está escrito? | Что здесь напи'сано?
A força está na outra | Ударе'ние на друго'й
Toque na vogal que puxa a voz | Нажми' на уда'рную гла'сную
Certo, em outra ordem | Ве'рно, но поря'док друго'й
Monte a frase em russo | Собери' фра'зу по-ру'сски
Monte a frase em português | Собери' фра'зу по-португа'льски
Nova letra | Но'вая бу'ква
Escute e escreva | Послу'шай и напиши'
Escute uma pessoa de verdade e escreva | Послу'шай живо'го челове'ка и напиши'
Digite em russo | Пиши' по-ру'сски
Ligue os pares | Соедини' па'ры
Você leu sem decorar | Прочи'тано без зубрёжки
O que diz a placa? | Что на табли'чке?
Monte a palavra pra "*" | Собери' сло'во: «*»
Repare no caminho | Посмотри' на путь
O que o carro fez? | Что сде'лала маши'на?
O que o carro faz? | Что де'лает маши'на?
O que ele fez? | Что он сде'лал?
O que ele faz? | Что он де'лает?
Ver o caminho de novo | Показа'ть путь ещё раз
É pedra | Э'то ка'мень
É areia | Э'то песо'к
Pegue a pedra ou a areia e toque no lugar da linha do tempo. | Возьми' ка'мень и'ли песо'к и нажми' на ме'сто на ли'нии вре'мени.
Pedra | Ка'мень
Areia | Песо'к
acabou, uma vez só | зако'нчено, оди'н раз
corre ou se repete | идёт и'ли повторя'ется
Antes | Ра'ньше
Agora | Сейча'с
Depois | Пото'м

Aponte pra uma coisa e ouça o nome dela em russo. A foto não sai do celular. | Наведи' ка'меру на предме'т и послу'шай, как он называ'ется по-ру'сски. Фо'то остаётся в телефо'не.
Apontar a câmera | Откры'ть ка'меру
Suas coisas | Твои' ве'щи
O que você achar aparece aqui, com a sua foto. | Здесь бу'дут твои' нахо'дки с фотогра'фиями.
Rever com as suas fotos | Повтори'ть по свои'м фо'то
Caça ao tesouro | Охо'та за сокро'вищами
A foto não abriu. Tente de novo. | Фо'то не откры'лось. Попро'буй ещё раз.
O app precisa da câmera | Приложе'нию нужна' ка'мера
Ela só liga nesta tela. A foto é reconhecida dentro do celular e não vai pra internet. | Она' включа'ется то'лько на э'том экра'не. Фо'то остаётся в телефо'не и не попада'ет в интерне'т.
Permitir a câmera | Разреши'ть ка'меру
Abrir os ajustes | Откры'ть настро'йки
Agora a cor. Qual final combina? | Тепе'рь цвет. Како'е оконча'ние подхо'дит?
É seu? Escolha o «meu» que combina | Э'то твоё? Вы'бери ну'жное «мой»
Que bonito! Escolha o «que» que combina | Как краси'во! Вы'бери ну'жное «како'й»
Procure, por exemplo: * | Ищи', наприме'р: *
Não reconheci | Не узнаю'
A cor está certa, mas não sei o nome dessa coisa. Tente outra. | Цвет пра'вильный, но я не зна'ю, как э'то называ'ется. Попро'буй другу'ю вещь.
Chegue mais perto, com luz, e deixe só uma coisa no quadro. Tem coisa que ainda não sei o nome. | Подойди' бли'же, включи' свет и оста'вь в ка'дре одну' вещь. Я зна'ю ещё не все слова'.
Tentar de novo | Попро'бовать ещё раз
É um destes? | Мо'жет быть, э'то?
Nenhum destes | Нет, друго'е
Isso! O final copia a palavra. | Да! Оконча'ние тако'е же, как у сло'ва.
Não é isso | Э'то не то
Procurar outra | Иска'ть да'льше
A câmera não abriu. Feche outro app que esteja usando ela. | Ка'мера не откры'лась. Закро'й друго'е приложе'ние с ка'мерой.
Uma coisa de cada vez dentro do quadro | По одно'й ве'щи в ка'дре
Essa você já achou. Procure outra coisa. | Э'то уже' есть. Ищи' другу'ю вещь.
Rever o que achei | Повтори'ть нахо'дки
Achou tudo | Всё на'йдено
Achou | На'йдено
Agora, quando você olhar pra essas coisas de verdade, tente lembrar o nome antes do português. | Когда' сно'ва уви'дишь э'ти ве'щи, снача'ла вспо'мни их ру'сские имена'.
Qual é a foto? | Кака'я фотогра'фия?
Como se chama? | Как э'то называ'ется?
Apagar esta foto | Удали'ть э'то фо'то
Sem foto. Aponte a câmera de novo pra essa coisa e guarde. | Фо'то нет. Сними' э'ту вещь ещё раз и сохрани'.
# de # coisas que o app reconhece. As fotos ficam só neste celular. | # из # веще'й, кото'рые зна'ет приложе'ние. Фо'то то'лько в э'том телефо'не.
Nada ainda. Aponte a câmera pra uma coisa e guarde. | Пока' пу'сто. Наведи' ка'меру на вещь и сохрани'.

Diga uma destas, ou do seu jeito | Скажи' так и'ли по-сво'ему
Fim da conversa | Коне'ц разгово'ра
Pular esta | Пропусти'ть
Como foi o seu dia | Как прошёл твой день
Comida | Еда'
Família e amigos | Семья' и друзья'
Jogos e música | И'гры и му'зыка
Planos | Пла'ны | ~
A IA do celular não respondeu desta vez. Fale de novo ou encerre. | ИИ в телефо'не не отве'тил. Скажи' ещё раз и'ли зако'нчи разгово'р.
Conversa livre | Свобо'дный разгово'р
Ela responde o que você falar, sem roteiro. A IA roda dentro do seu celular e nada sai dele. Ela pode errar: na dúvida, vale o que as lições ensinam. | Она' отвеча'ет на всё, без сцена'рия. ИИ рабо'тает пря'мо в телефо'не, и ничего' отту'да не ухо'дит. Она' мо'жет ошиба'ться, поэ'тому верь уро'кам.
Sobre o quê? | О чём?
Responda do seu jeito | Отве'ть по-сво'ему
Um minuto só na voz, sem ler nada | Одна' мину'та, то'лько го'лос
Sem roteiro, com a IA do seu celular | Без сцена'рия, с ИИ твоего' телефо'на
Toque pra ligar a IA que já vem no seu celular | Нажми', что'бы включи'ть ИИ в телефо'не
O celular está preparando a IA. Pode sair desta tela. | Телефо'н гото'вит ИИ. Мо'жно вы'йти с э'того экра'на.
As conversas daqui seguem um caminho, mas aceitam vários jeitos de responder. A conversa sem roteiro só aparece em celular que já vem com IA própria. | Э'ти разгово'ры иду'т по пла'ну, но отвеча'ть мо'жно по-ра'зному. Свобо'дный разгово'р есть то'лько в телефо'нах со свои'м ИИ.
Ligar de novo | Позвони'ть ещё раз
Fim da ligação | Коне'ц звонка'
#, uma resposta | #, оди'н отве'т
#, # respostas | #, # [отве'т|отве'та|отве'тов]
Uma ligação de um minuto | Звоно'к на одну' мину'ту
Chamando | Звоню'
Ela está falando | Она' говори'т
Sua vez, pode falar | Твоя' о'чередь, говори'
Ela atende, pergunta e espera você responder falando. Não precisa tocar em nada durante a ligação. | Она' отве'тит, спро'сит и бу'дет ждать. Во вре'мя звонка' ничего' нажима'ть не на'до.
Este aparelho não tem reconhecimento de voz, então a ligação não funciona aqui. As conversas por escrito funcionam. | На э'том телефо'не нет распознава'ния ре'чи, поэ'тому звоно'к не рабо'тает. Пи'сьменные разгово'ры рабо'тают.
Traduzindo | Перевожу'
Não consegui traduzir esta. Segure uma palavra pra ver o que ela significa. | Не получи'лось перевести'. Нажми' на сло'во и держи', что'бы уви'деть перево'д.
Como você fala de você? | Как ты говори'шь о себе'?

Em russo, a pergunta e a afirmação têm as mesmas palavras. Só a melodia muda. O app desenha a sua voz em cima da certa. | В ру'сском вопро'се и отве'те слова' одина'ковые. Меня'ется то'лько мело'дия. Приложе'ние рису'ет твой го'лос ря'дом с пра'вильным.
Só de ouvido | То'лько на слух
Afirmou ou perguntou? | Отве'т и'ли вопро'с?
Dez falas, sem ler nada | Де'сять фраз без те'кста
Afirmar e perguntar | Отве'т и вопро'с
Com palavra de pergunta | С вопроси'тельным сло'вом
A mesma pergunta, três sentidos | Оди'н вопро'с, три смы'сла
A voz sobe na palavra que você quer saber | Го'лос идёт вверх на гла'вном сло'ве
Afirmando | Отве'т
Perguntando | Вопро'с
Afirmou | Отве'т
Perguntou | Вопро'с
Agora afirmando | Тепе'рь отве'т
Agora perguntando | Тепе'рь вопро'с
A voz desce no *. | Го'лос идёт вниз на *.
A voz sobe no * e logo cai. | Го'лос идёт вверх на * и сра'зу вниз.
A voz sobe no *. | Го'лос идёт вверх на *.
Já tem palavra de pergunta: força no * e a voz desce até o fim. | Вопроси'тельное сло'во уже' есть: ударе'ние на *, и го'лос идёт вниз до конца'.
O que você quer saber? | Что ты хо'чешь узна'ть?
Não ouvi nada. Fale um pouco mais perto. | Ничего' не слы'шно. Говори' чуть бли'же.
Ficou longo demais. Diga só a frase, de uma vez. | Сли'шком до'лго. Скажи' то'лько фра'зу.
Próxima frase | Сле'дующая фра'за
Perguntar outra coisa | Спроси'ть о друго'м
Pode falar. Eu paro sozinha quando você terminar. | Говори'. Я остановлю'сь сама', когда' ты зако'нчишь.
O que a pessoa quer saber? | Что челове'к хо'чет узна'ть?
Você já pega a pergunta só pela melodia. | Ты уже' слы'шишь вопро'с по мело'дии.
Escute onde a voz sobe. É ali que está a pergunta. | Слу'шай, где го'лос идёт вверх. Там и есть вопро'с.
Ouvir de novo | Послу'шать ещё раз

Não deu certo. Tente de novo. | Не получи'лось. Попро'буй ещё раз.
Entrar ou criar conta | Войти' и'ли созда'ть акка'унт
O duelo junta dois celulares | Дуэ'ль соединя'ет два телефо'на
Pra um achar o outro, cada um precisa da própria conta. O que você já fez neste aparelho vai junto quando você cria a sua. | У ка'ждого до'лжен быть свой акка'унт. Твой прогре'сс с э'того телефо'на сохрани'тся.
Abrir uma sala | Откры'ть ко'мнату
Entrar numa sala | Войти' в ко'мнату
Os dois respondem as mesmas perguntas ao mesmo tempo, só com o que os dois já estudaram. | Вы вме'сте отвеча'ете на одни' и те же вопро'сы. Там то'лько то, что о'ба уже' зна'ют.
* está chamando | * зовёт тебя'
Quem já jogou com você | Твои' партнёры по дуэ'ли
*. Tirar da lista | *. Убра'ть из спи'ска
Sem internet. O duelo precisa dela pra ligar os dois celulares. | Нет интерне'та. Для дуэ'ли он ну'жен обо'им телефо'нам.
Que palavras você está ouvindo? | Каки'е слова' ты слы'шишь?
Quem abriu a sala lê três palavras em voz alta. Toque nelas na mesma ordem. | Кто откры'л ко'мнату, чита'ет вслух три сло'ва. Нажима'й на них в том же поря'дке.
Sala aberta | Ко'мната откры'та
Chamando * | Зову': *
Diga estas três palavras em voz alta | Скажи' вслух э'ти три сло'ва
No outro celular, abra o duelo e entre numa sala. Lá é só tocar nas palavras que ouvir, na ordem. | На друго'м телефо'не откро'йте дуэ'ль и войди'те в ко'мнату. Там нажима'йте на слова' по поря'дку.
Esperando * abrir o Duelo | Ждём: *
O convite aparece na tela do Duelo, no outro celular. | Приглаше'ние поя'вится в дуэ'ли на друго'м телефо'не.
Sem internet. Tentando de novo. | Нет интерне'та. Про'бую ещё раз.
Você e * | Ты и *
Tudo pronto | Всё гото'во
Um minuto, uma resposta por toque | Одна' мину'та, оди'н отве'т за раз
Sem internet agora. Suas respostas vão quando ela voltar. | Сейча'с нет интерне'та. Отве'ты отпра'вятся, когда' он вернётся.
* saiu ou ficou sem internet. Dá pra terminar o minuto assim mesmo. | * не в сети'. Мину'ту мо'жно зако'нчить и так.
O que quer dizer? | Что э'то зна'чит?
Que som tem? | Како'й э'то звук?
Como é em russo? | Как э'то по-ру'сски?
* quer jogar de novo | * хо'чет игра'ть ещё раз
Jogar de novo | Игра'ть ещё раз
Não consegui chamar agora. Tente de novo. | Не получи'лось позва'ть. Попро'буй ещё раз.
* não chegou a responder | * не отвеча'ет
Você puxou mais | Твоя' побе'да
* puxou mais | Побе'да: *
Deu empate | Ничья'
Você acertou # de #. | Пра'вильно # из #.
Juntos vocês acertaram uma em um minuto. | Вме'сте за мину'ту: оди'н пра'вильный отве'т.
Juntos vocês acertaram # em um minuto. | Вме'сте за мину'ту: # [пра'вильный отве'т|пра'вильных отве'та|пра'вильных отве'тов].
Explique pra * | * ждёт твоего' объясне'ния
Você acertou, * errou | У тебя' ве'рно, у * оши'бка
Peça pra * explicar | * тебе' объясни'т
* acertou, você errou | У * ве'рно, у тебя' оши'бка
Escapou dos dois | Оши'бка у обо'их
Você errou, e * não chegou nestas | Тут оши'бка то'лько у тебя'
O que você errou | Твои' оши'бки
Nenhum erro pra explicar. | Нет оши'бок, объясня'ть не'чего.
Não achei essa sala. Confira as três palavras, na ordem. | Тако'й ко'мнаты нет. Прове'рь три сло'ва по поря'дку.
Muitas tentativas seguidas. Espere uma hora. | Сли'шком мно'го попы'ток. Подожди' час.
Joguem uma vez pelas três palavras. Depois dá pra chamar direto. | Снача'ла сыгра'йте с тремя' слова'ми. Пото'м мо'жно звать сра'зу.
A sala fechou. | Ко'мната закры'та.
Sem conexão com a internet. | Нет интерне'та.
Não deu pra falar com o servidor. Tente de novo. | Се'рвер не отвеча'ет. Попро'буй ещё раз.

Dez minutos, sem olhar pra tela | Де'сять мину'т, не гля'дя на экра'н
Eu pergunto em português. Você responde em russo, em voz alta, antes de ouvir a resposta. Dá pra fazer andando ou lavando louça, até com a tela apagada. | Я спра'шиваю по-португа'льски. Ты отвеча'ешь по-ру'сски вслух, а пото'м слы'шишь отве'т. Мо'жно гуля'ть и'ли мыть посу'ду, да'же без экра'на.
# frases da sua trilha, # de revisão | # [фра'за|фра'зы|фраз] с твоего' пути', из них # на повторе'ние
# frases da sua trilha, todas que você ainda não ouviu no fone | # [фра'за|фра'зы|фраз] с твоего' пути', все но'вые на слух
Montar a aula de hoje | Собра'ть уро'к на сего'дня
Montando a aula | Собира'ю уро'к
Não consegui montar a aula. Tente de novo. | Не получи'лось собра'ть уро'к. Попро'буй ещё раз.
Como foi? | Ну как?
Toque nas que você não lembrou a tempo. Elas voltam antes na revisão. | Нажми' на тру'дные фра'зы. Они' ско'ро верну'тся.
Ponha o fone e toque no botão de tocar | Наде'нь нау'шники и нажми' на кно'пку
Sua vez | Твоя' о'чередь

Cada uma traz duas ou três palavras novas, que entram na sua revisão. Tudo que você ainda não viu vem marcado em laranja. | В ка'ждой два-три но'вых сло'ва, они' попаду'т в повторе'ние. Всё незнако'мое отме'чено ора'нжевым.
Mais uma palavra que a trilha ainda não mostrou | Ещё одно' но'вое сло'во
Mais # palavras que a trilha ainda não mostrou | Ещё # [но'вое сло'во|но'вых сло'ва|но'вых слов]
Guardar essa também | Сохрани'ть и его'
Guardar essas também | Сохрани'ть и их
Guardadas na revisão | Сохранено'
*⏎#% das palavras você já estudou | *⏎#% слов ты уже' зна'ешь
História lida | Исто'рия прочи'тана
# de # pergunta | # из # [вопро'са|вопро'сов]
# de # perguntas | # из # [вопро'са|вопро'сов]
Uma palavra nova entrou na sua revisão | Одно' но'вое сло'во тепе'рь в повторе'нии
# palavras novas entraram na sua revisão | # [но'вое сло'во|но'вых сло'ва|но'вых слов] тепе'рь в повторе'нии
Responder as perguntas | Отве'тить на вопро'сы

Que letra é esta? | Кака'я э'то бу'ква?
Que palavra é esta? | Како'е э'то сло'во?
Bilhete # | Запи'ска #
Quadro do café # | Меню' в кафе' #
Receita # | Реце'пт #
Bilhete | Запи'ска
Quadro do café | Меню' в кафе'
Receita | Реце'пт
Russo escrito à mão é quase outro alfabeto: т parece m, д parece g. Aqui você lê e escreve com o dedo. | Ру'сский от руки' почти' как друго'й алфави'т: т похо'жа на m, д похо'жа на g. Здесь ты чита'ешь и пи'шешь па'льцем.
# letras | # [бу'ква|бу'квы|букв]
Ler no papel | Чита'ть с бума'ги
Sua mão já sabe esse caminho. Amanhã tente de novo sem olhar o modelo. | Рука' уже' зна'ет э'тот путь. За'втра попро'буй без образца'.
Dá pra ler certinho | Всё легко' прочита'ть
Saiu parecido com «*» | Похо'же на «*»
Ainda não dá pra ler | Пока' тру'дно прочита'ть
Compare com o modelo em azul e tente de novo. | Сравни' с голубы'м образцо'м и попро'буй ещё раз.
O caminho está ao contrário | Путь идёт наоборо'т
Comece no ponto cheio e siga até o fim da linha. | Начни' с то'чки и веди' до конца' ли'нии.
Faltou um pedaço | Не хвата'ет ча'сти
Os pontos vermelhos mostram onde. | Кра'сные то'чки пока'зывают где.
Saiu da linha | Ми'мо ли'нии
Vá mais devagar, por cima do modelo. | Веди' ме'дленнее, по образцу'.
Passe o dedo por cima | Веди' па'льцем по ли'нии
Agora só com o ponto de partida | Тепе'рь то'лько с пе'рвой то'чкой
Agora sem modelo | Тепе'рь без образца'
Ver como se escreve | Показа'ть, как писа'ть
Você leu certo | Прочи'тано ве'рно
É «*» | Э'то «*»

Palavra russa é feita de pedaços que já têm sentido. Conheça a raiz e você lê a família inteira sem decorar. | Ру'сское сло'во состои'т из часте'й, и у ка'ждой есть смысл. Узна'й ко'рень, и ты поймёшь всю семью' слов.
Em russo o caminho escolhe o verbo. Mexa nos verbos, veja o trajeto mudar e depois treine. | По-ру'сски глаго'л зави'сит от пути'. Нажима'й на глаго'лы, смотри', как меня'ется путь, а пото'м трениру'йся.
Pedra é a ação que acabou. Areia é a que ainda corre ou se repete. O russo tem um verbo pra cada uma. | Ка'мень: де'йствие зако'нчено. Песо'к: оно' ещё идёт и'ли повторя'ется. Для ка'ждого есть свой глаго'л.
# de # vistos | # из #
O que acabou e o que estava correndo | Что зако'нчилось и что ещё шло
No futuro | В бу'дущем
Um ponto no meio da cena | То'чка в середи'не сце'ны
Depois de querer, começar e parar | По'сле «хоте'ть», «нача'ть» и «переста'ть»
Contando uma história | Расска'зываем исто'рию
Tentou ou conseguiu | Пыта'лся и'ли смог
Toque num verbo e veja o caminho mudar. | Нажми' на глаго'л и посмотри', как меня'ется путь.
Famílias | Се'мьи слов
Caminhos | Пути'
Treinos | Трениро'вки

Escolha uma, ouça e fale. Se não der pra falar agora, toque nela. | Вы'бери фра'зу, послу'шай и скажи'. Нельзя' говори'ть? Про'сто нажми'.
Missão cumprida | Ми'ссия вы'полнена
Fale em russo. Se quem atende entender outra coisa, conserte falando, como na vida real. | Говори' по-ру'сски. Е'сли тебя' по'няли не так, испра'вь слова'ми, как в жи'зни.
Conserte: diga que não era isso | Испра'вь: скажи', что э'то не то
Por que ele entendeu isso | Почему' он так по'нял
Por que ela entendeu isso | Почему' она' так поняла'
No mercado | В магази'не
Na farmácia | В апте'ке
No médico | У врача'
Você tem um objetivo e fala com quem atende. Errou? A pessoa entende outra coisa, e você conserta. | У тебя' есть цель и собесе'дник. Оши'бка? Тебя' по'няли не так, и ты исправля'ешь.

Você ouve a ordem em russo e faz. Se entendeu errado o final ou a palavrinha, a coisa vai parar no lugar errado. | Ты слы'шишь кома'нду и де'лаешь. Е'сли в оконча'нии оши'бка, вещь бу'дет не на ме'сте.
Na sala | В ко'мнате
Com o corpo | В движе'нии
Primeiras ordens | Пе'рвые кома'нды
Esconde-esconde | Пря'тки
Uma coisa, um lugar | Одна' вещь, одно' ме'сто
Embaixo, atrás, dentro | Под, за, внутри'
Com pegadinha | С сюрпри'зом
A ordem muda no meio | Кома'нда меня'ется
Celular na mão | Телефо'н в руке'
Balança, vira, levanta | Поверни', подними', опусти'
Esquerda e direita | Нале'во и напра'во
Vira, anda, para | Поверни', иди', стой
Ordens compridas | Дли'нные кома'нды
Faz, mas só depois de | Сде'лай, но не сра'зу
Você entendeu pra onde vai cada coisa sem passar pelo português. | Ты понима'ешь, куда' что идёт, без португа'льского.
Primeiro toque na coisa que ela pediu. | Снача'ла нажми' на ну'жную вещь.
Pôr no lugar certo | Поста'вить на ме'сто
Agora toque onde vai * | Тепе'рь нажми' на ме'сто
Falta mais uma coisa | Есть ещё одна' вещь
Toque na coisa e depois no lugar | Нажми' на вещь, пото'м на ме'сто
Ver a frase escrita | Показа'ть текст
Fique de pé, com o celular na mão | Встань с телефо'ном в руке'
Seu corpo entendeu russo antes de você traduzir. | Твоё те'ло понима'ет ру'сский без перево'да.
Você entendeu | Всё поня'тно
Não foi isso | Э'то не то
Fazer de novo | Сде'лать ещё раз
Já fiz | Гото'во | a1u12
Ouça e faça agora. O celular sente o movimento. | Слу'шай и де'лай. Телефо'н чу'вствует движе'ние.
Ouça, faça e depois toque em «Já fiz». | Послу'шай, сде'лай и нажми' «Гото'во».
O que ela mandou? | Что она' сказа'ла?

Ir pra lição | К уро'ку
Pular hoje | Не сего'дня
As duas soam iguais? | Они' звуча'т одина'ково?
Qual você ouviu? | Что ты слы'шишь?
A força muda de lugar | Ударе'ние меня'ет ме'сто
Escrita diferente, mesmo som | Пи'шутся по-ра'зному, звуча'т одина'ково
Г, К e Х no começo | Г, К и Х в нача'ле сло'ва
Ц ou С | Ц и'ли С
Ы ou И | Ы и'ли И
Consoante dura ou mole | Твёрдый и'ли мя'гкий согла'сный
Т ou ТЬ no fim | Т и'ли ТЬ в конце' сло'ва
Л ou ЛЬ no fim | Л и'ли ЛЬ в конце' сло'ва
Н, Р ou С no fim, com ou sem Ь | Н, Р и С в конце', с мя'гким зна'ком и без него'
Ш ou Щ | Ш и'ли Щ
Ч ou Щ | Ч и'ли Щ
Й ou И no fim | Й и'ли И в конце' сло'ва
Duro ou mole, com gente de verdade | Твёрдый и'ли мя'гкий звук, живы'е голоса'
&, na voz de * | &, чита'ет *
Soam iguais | Одина'ково
Soam diferentes | По-ра'зному

Palavras e gramática | Ле'ксика и грамма'тика
Leitura | Чте'ние
Escuta | Ауди'рование
Escrita | Письмо'
Fala | Говоре'ние
# frases pra completar | # [фра'за|фра'зы|фраз] с про'пусками
Um texto e # perguntas | Оди'н текст и # [вопро'с|вопро'са|вопро'сов]
Um áudio que toca uma vez só e # perguntas | За'пись оди'н раз и # [вопро'с|вопро'са|вопро'сов]
Um áudio que toca duas vezes e # perguntas | За'пись два ра'за и # [вопро'с|вопро'са|вопро'сов]
Um texto de pelo menos # palavras | Текст, ми'нимум # [сло'во|сло'ва|слов]
# perguntas pra responder em voz alta | # [вопро'с|вопро'са|вопро'сов], отвеча'ть вслух
As cinco partes da prova oficial russa, a ТРКИ. Você passa com #% em cada parte, e uma só pode ficar entre #% e #%. | Пять часте'й настоя'щего экза'мена ТРКИ. Ну'жно #% в ка'ждой ча'сти, и то'лько в одно'й мо'жно от #% до #%.
&. Ainda não feita | &. Ещё не сдан
&. # de # partes feitas | &. Сдано' # из # [ча'сти|часте'й]
&. Você passou | &. Сдан
&. Falta passar | &. Пока' не сдан
ТЭУ, nível elementar | ТЭУ, элемента'рный у'ровень
ТБУ, nível básico | ТБУ, ба'зовый у'ровень
ТРКИ-1, primeiro nível | ТРКИ-1, пе'рвый у'ровень
ТРКИ-2, segundo nível | ТРКИ-2, второ'й у'ровень
ТРКИ-3, terceiro nível | ТРКИ-3, тре'тий у'ровень
Abre quando você passar por todas as paradas do @ | Откро'ется, когда' ты пройдёшь все ста'нции @
Ver o resultado | Посмотре'ть результа'т
Próxima: & | Да'льше: &
Você passou nesta parte. | Э'та часть сдана'.
Quase. Só uma parte pode ficar abaixo de #%. | Почти'. То'лько одна' часть мо'жет быть ни'же #%.
Pra passar nesta parte faltou chegar a #%. | Что'бы сдать э'ту часть, ну'жно #%.
Sua melhor nota aqui continua sendo #%. | Твой лу'чший результа'т: #%.
Sair desta parte? | Вы'йти из э'той ча'сти?
O texto fica guardado neste celular até você entregar. | Текст сохрани'тся в э'том телефо'не.
As respostas desta parte se perdem. As partes já entregues ficam. | Отве'ты э'той ча'сти пропаду'т. Сда'нные ча'сти оста'нутся.
Continuar: & | Да'льше: &
Refazer: & | Ещё раз: &
Você passou no @ | @ сдан
Falta pouco pro @ | Ещё немно'го до @
Média de #% nas cinco partes. | Сре'дний результа'т: #%.
Você passou nas outras. Refaça só esta: &. | Остальны'е ча'сти сданы'. Оста'лась одна': &.
Refaça só as partes que faltaram. As outras já valem. | Сдай то'лько то, чего' не хвата'ет. Остально'е уже' сдано'.
As mesmas cinco partes da prova oficial, em tamanho menor. Você faz uma de cada vez e a correção aparece quando entrega. Passa com #% em cada uma, e uma só pode ficar entre #% e #%. | Те же пять часте'й, что в настоя'щем экза'мене, то'лько коро'че. Сдава'й по одно'й, прове'рка сра'зу по'сле ка'ждой. Ну'жно #% в ка'ждой, и то'лько в одно'й мо'жно от #% до #%.
Vale a sua melhor nota em cada parte. Dá pra parar entre uma e outra e continuar outro dia. | Счита'ется лу'чший результа'т ка'ждой ча'сти. Мо'жно останови'ться и продо'лжить в друго'й день.
Você acertou as # frases. | Все # [фра'за|фра'зы|фраз] без оши'бок.
A frase que escapou | Фра'за с оши'бкой
As # frases que escaparam | # [фра'за|фра'зы|фраз] с оши'бкой
Regras pra treinar | Пра'вила для трениро'вки
O que foi dito | Что сказа'ли
O texto, com tradução | Текст с перево'дом
Falta # resposta | Оста'лся # отве'т
Faltam # respostas | Оста'лось # [отве'т|отве'та|отве'тов]
Ouça primeiro | Снача'ла послу'шай
Ouvindo | Слу'шаем
Leia as perguntas antes. O áudio toca uma vez só, como na prova oficial. | Снача'ла прочита'й вопро'сы. За'пись звучи'т оди'н раз, как на экза'мене.
Leia as perguntas antes. O áudio toca duas vezes, como na prova oficial. | Снача'ла прочита'й вопро'сы. За'пись звучи'т два ра'за, как на экза'мене.
Dá pra ouvir mais uma vez. | Мо'жно послу'шать ещё раз.
O áudio acabou. Responda com o que você lembra. | За'пись зако'нчилась. Отвеча'й по па'мяти.
# de # palavras | # из # [сло'ва|слов]
Escreva em russo | Пиши' по-ру'сски
Usar o teclado do celular | Клавиату'ра телефо'на
Usar o teclado russo do app | Ру'сская клавиату'ра
O que o enunciado pediu | Что бы'ло в зада'нии
# palavras, de # pedidas | # [сло'во|сло'ва|слов] из #
Uma frase pra consertar | Одна' фра'за с оши'бкой
# frases pra consertar | # [фра'за|фра'зы|фраз] с оши'бкой
O app não achou erro de final nem de verbo. | Приложе'ние не ви'дит оши'бок.
Estas palavras não estão no dicionário do app, então confira a escrita: *. | Э'тих слов нет в словаре', прове'рь их: *.
Seu texto | Твой текст | ~
O app confere os assuntos, o tamanho e os erros que ele sabe achar. Estilo e clareza só um professor avalia. | Приложе'ние проверя'ет те'мы, длину' и оши'бки, кото'рые уме'ет находи'ть. Стиль мо'жет оцени'ть то'лько учи'тель.
Fale mais ou siga em frente | Скажи' ещё и'ли иди' да'льше
Responda com frases inteiras. Dá pra falar em pedaços. | Отвеча'й по'лными фра'зами. Мо'жно по частя'м.
Responda com uma frase inteira | Отве'ть по'лной фра'зой
Seguir assim mesmo | Всё равно' да'льше
Próxima pergunta | Сле'дующий вопро'с
Apagar e responder de novo | Отве'тить ещё раз
Não achei a resposta aqui | Здесь нет отве'та
O que o celular entendeu está no balão. Se ele entendeu errado, fale de novo com uma frase inteira. | Вот что услы'шал телефо'н. Е'сли э'то не то, скажи' ещё раз по'лной фра'зой.
O app não achou a resposta pra esta pergunta no que ouviu. | Приложе'ние не услы'шало отве'та на э'тот вопро'с.
Metade da nota é responder ao que foi perguntado. O resto é o tamanho da resposta e os erros que o app sabe achar. | Полови'на оце'нки за отве'т на вопро'с. Остально'е за длину' и оши'бки, кото'рые приложе'ние уме'ет находи'ть.
Amanhã os erros viram uma lição curta na aba «Praticar». | За'втра оши'бки ста'нут коро'тким уро'ком в «Пра'ктике».

Nina e Pavel se conhecem no trem de Moscou a Vladivostok. Ouça primeiro, sem texto, e depois responda. | Ни'на и Па'вел знако'мятся в по'езде из Москвы' во Владивосто'к. Снача'ла слу'шай без те'кста, пото'м отвеча'й.
Canções antigas | Ста'рые пе'сни
*. Canção popular | *. Наро'дная пе'сня
Era: * | Э'то бы'ло: *
Episódio # | Вы'пуск #
Ouvir com o texto | Слу'шать с те'кстом
Você entendeu tudo só de ouvir. | Ты всё понима'ешь на слух.
Ouça de novo com o texto acendendo. O que escapou aparece rapidinho. | Послу'шай ещё раз с те'кстом. Всё ста'нет поня'тно.
Responder quando acabar | Отве'тить по'сле конца'
Está difícil, quero o texto | Тру'дно, хочу' текст
Não consegui montar o áudio deste episódio. Feche e abra de novo. | За'пись не открыва'ется. Закро'й и откро'й ещё раз.
*. Canção popular russa. Toque num verso pra ouvir falado, devagar. | *. Ру'сская наро'дная пе'сня. Нажми' на строку', что'бы услы'шать её ме'дленно.
*. Letra: *. Toque num verso pra ouvir falado, devagar. | *. Слова': *. Нажми' на строку', что'бы услы'шать её ме'дленно.
Gente de verdade | Живы'е лю'ди
Frases na voz da * e do *, tiradas de vídeos deles. Ouça no ritmo normal, depois devagar. | Фра'зы из их ви'део. Снача'ла слу'шай бы'стро, пото'м ме'дленно.
# frases | # [фра'за|фра'зы|фраз]
# frases, # já treinadas | # [фра'за|фра'зы|фраз], # уже' вы'учено
Treinar estas frases | Учи'ть э'ти фра'зы
Do vídeo *. | Из ви'део: *.
Estas frases aparecem nos vídeos só por escrito ou com outra pessoa falando junto, então quem fala aqui é a voz do app. | Э'ти фра'зы в ви'део то'лько напи'саны, поэ'тому здесь го'лос приложе'ния.

Jogar com a Gota | Игра'ть с Го'той
Ela diz o lance em russo e você move a peça dela | Она' говори'т ход, а ты дви'гаешь её фигу'ру
Abre depois da unidade dos números | Откро'ется по'сле те'мы о чи'слах
Partidas ditadas | Па'ртии на слух
*, # lances | *, # [ход|хо'да|ходо'в]
Lição # de # feita | Уро'к # из # про'йден
Era outra coisa | Э'то бы'ло друго'е
Como se chama esta peça? | Как называ'ется э'та фигу'ра?
Toque na casa que você ouviu | Нажми' на по'ле, кото'рое слы'шишь
Ouça e faça o lance que ela disse | Послу'шай и сде'лай э'тот ход
*. Você moveu tudo só de ouvido. | *. Все ходы' на слух, без оши'бок.
*. # erro pelo caminho. | *. # [оши'бка|оши'бки|оши'бок] по пути'.
*. # erros pelo caminho. | *. # [оши'бка|оши'бки|оши'бок] по пути'.
Aprendendo | Учу'сь
Ela erra bastante | Она' ча'сто ошиба'ется
Jogando | Игра'ю
Não deixa peça de graça | Не отдаёт фигу'ры про'сто так
Pra valer | Серьёзно
Pensa alguns segundos por lance | Ду'мает не'сколько секу'нд над хо'дом
Empate | Ничья'
Rei afogado: quem joga não tem lance. | Пат: ходо'в нет.
A mesma posição apareceu três vezes. | Одна' пози'ция уже' три ра'за.
Não sobrou peça pra dar mate. | Не хвата'ет фигу'р для ма'та.
Cinquenta lances sem captura nem peão. | Пятьдеся'т ходо'в без взя'тия и без хо'да пе'шкой.
Duas peças chegam lá. Toque na que você quer mover. | Туда' мо'гут пойти' две фигу'ры. Нажми' на ну'жную.
Esse lance não existe agora. Tente de novo ou toque na peça. | Тако'го хо'да сейча'с нет. Попро'буй ещё раз и'ли нажми' на фигу'ру.
Você ganhou | Твоя' побе'да
Ela ganhou | Побе'да Го'ты
Ela diz o lance em russo e quem move a peça dela é você. No seu lance, toque na peça ou fale: «Конь эф три». | Она' говори'т ход, а её фигу'ру дви'гаешь ты. В свой ход нажми' на фигу'ру и'ли скажи': «Конь эф три».
Força dela | Её си'ла
Jogar de brancas | Игра'ть бе'лыми
De pretas | Чёрными
Mova a peça dela | Сде'лай её ход
Vez da Gota | Ход Го'ты
Outra partida | Но'вая па'ртия
Pode falar | Говори'
Falar o lance | Сказа'ть ход
Ver por escrito | Показа'ть текст
Toque numa peça pra ver aonde ela vai | Нажми' на фигу'ру, что'бы уви'деть её ходы'

Nome próprio ou palavra que não está no dicionário do app. | И'мя и'ли сло'во, кото'рого нет в словаре'.
Nesta frase | В э'той фра'зе
Como soa | Как э'то звучи'т
Peças de * | Ча'сти сло'ва «*»
Par do verbo | Па'ра глаго'ла
Todas as formas | Все фо'рмы
Mostrar menos | Показа'ть ме'ньше
Passado e pedidos | Проше'дшее вре'мя и про'сьбы

Não entendi. Tente de novo. | Непоня'тно. Попро'буй ещё раз.
Não entendi. Diga de novo! | Непоня'тно. Скажи' ещё раз!
Não estou ouvindo. Mais alto! | Не слы'шно. Гро'мче!
O microfone estava ocupado. Tente de novo. | Микрофо'н был за'нят. Попро'буй ещё раз.
Libere o microfone nas configurações do celular pra usar isto. | Разреши' микрофо'н в настро'йках телефо'на.
O reconhecimento de voz do celular está desligado. | Распознава'ние ре'чи в телефо'не вы'ключено.
Sem internet o celular não entendeu a fala. Em «Perfil» dá pra baixar o russo e usar sem internet. | Без интерне'та телефо'н не понима'ет речь. В «Про'филе» мо'жно скача'ть ру'сский.
O celular ainda não tem o russo. Baixe em «Perfil». | В телефо'не ещё нет ру'сского. Скача'й его' в «Про'филе».
Este aparelho não tem reconhecimento de voz. | На э'том телефо'не нет распознава'ния ре'чи.
Não consegui abrir o microfone. Tente de novo. | Микрофо'н не откры'лся. Попро'буй ещё раз.

Cumprimentar | Приве'тствия
Se despedir | Проща'ние
Perguntar como vai | Как дела'?
Falar e entender | Говори'ть и понима'ть
Educação | Ве'жливость
Se apresentar | Знако'мство
Mostrar e perguntar | Пока'зывать и спра'шивать
Pedir ajuda e se achar | По'мощь и доро'га
Outra pessoa falando | Други'е голоса'
Só com a voz do app | Го'лос приложе'ния

O primeiro oi | Пе'рвый приве'т | a1u2
Vocês se apresentam. | Вы знако'митесь. | a1u2
Sua família | Твоя' семья' | a1u4
Ela quer saber quem mora com você. | Она' спра'шивает о твое'й семье'.
Você e a Gota pedem alguma coisa. | Вы с Го'той зака'зываете еду'.
O que você fez ontem | Что бы'ло вчера' | a1u15
Contar o dia que passou. | Расскажи' о вчера'шнем дне.
Do que você gosta | Что тебе' нра'вится | a1u20
Ela descobre os seus gostos. | Она' узнаёт, что ты лю'бишь.
Um dia normal | Обы'чный день
A sua rotina, hora por hora. | Твой день по часа'м.
O que vocês vão fazer. | Что вы бу'дете де'лать.
Onde você mora | Где ты живёшь
Ela quer conhecer o seu quarto. | Она' хо'чет уви'деть твою' ко'мнату.
O que você quer ser | Кем ты хо'чешь быть
Profissão e sonho. | Профе'ссия и мечта'.
Como chegar | Как пройти'
A Gota se perdeu na cidade. | Го'та потеря'лась в го'роде.
Estou doente | Я боле'ю
Você não está bem e ela cuida de você. | Тебе' пло'хо, и она' тебе' помога'ет.
Quem é melhor? | Кто лу'чше?
Comparar as coisas. | Мы сра'вниваем.
A viagem | Пое'здка
Vocês planejam uma viagem de verdade. | Вы плани'руете настоя'щую пое'здку.
Se você pudesse | Друга'я жизнь
Imaginar outra vida. | Предста'вь себе' другу'ю жизнь.
Entrevista de emprego | Собесе'дование | b1u11
A Gota é a chefe e está muito séria. | Го'та сего'дня нача'льник, и она' о'чень серьёзная.
Notícias e filmes | Но'вости и фи'льмы
O que está acontecendo no mundo. | Что происхо'дит в ми'ре.
Cidade ou campo | Го'род и'ли дере'вня
Onde se vive melhor. | Где жить лу'чше.
Concordo, discordo | За и про'тив
Um debate sobre celular na escola. | Спор о телефо'нах в шко'ле.
Reclamação no hotel | Жа'лоба в гости'нице
O chuveiro não funciona e você liga pra recepção. | Душ не рабо'тает, и ты звони'шь администра'тору.
Ela pergunta do seu sono e dos seus hábitos. | Она' спра'шивает о сне и привы'чках.
Conte uma história | Расскажи' исто'рию
Ela quer ouvir uma história sua. | Она' хо'чет услы'шать твою' исто'рию.
A inteligência artificial | Иску'сственный интелле'кт
Debate de verdade, com argumento. | Настоя'щий спор с аргуме'нтами.
Pão, leite e ovos | Хлеб, молоко' и я'йца
A quantidade certa | Ну'жное коли'чество
O troco veio errado | Непра'вильная сда'ча
Um chá sem açúcar | Чай без са'хара
Café da manhã com a irmã | За'втрак с сестро'й
Café da manhã com o irmão | За'втрак с бра'том
Trouxeram o prato errado | Принесли' не то блю'до
Dor de cabeça | Боли'т голова'
Remédio pra tosse | Лека'рство от ка'шля
A receita que você esqueceu | Реце'пт оста'лся до'ма
O que dói? | Что боли'т?
Marcar a consulta | За'пись к врачу'
O médico manda | Врач сказа'л

Um caminho ou ida e volta | Туда' и'ли туда' и обра'тно
Um caminho ou ida e volta, de carro | Туда' и'ли туда' и обра'тно, на маши'не
A pé, com oito peças | Пешко'м, во'семь приста'вок
A pé, com o caminho terminado | Пешко'м, и путь зако'нчен
De carro, com o caminho terminado | На маши'не, и путь зако'нчен

Letras amigas | Бу'квы-друзья' | alf1
Falsos amigos | Ло'жные друзья' | alf2
Letras novas I | Но'вые бу'квы I | alf3
Letras novas II | Но'вые бу'квы II | alf4
Vogais e sinais | Гла'сные и зна'ки | alf5
Oi e tchau | Приве'т и пока' | a1u1
Quem e o quê | Кто и что | a1u2
Minha família | Моя' семья' | a1u3
Línguas e países | Языки' и стра'ны | a1u4
Verbos em -ать | Глаго'лы на -ать | a1u5
Números até # | Чи'сла до # | a1u6
Comida e bebida | Еда' и напи'тки | a1u7
Onde fica? | Где э'то? | a1u8
Verbos em -ить | Глаго'лы на -ить | a1u9
Cores e jeitos | Цвета' и ка'чества | a1u10
Eu tenho | У меня' есть | a1u11
Dias e horas | Дни и часы' | a1u12
Mais de um | Бо'льше одного' | a1u13
Quem você ama | Кого' ты лю'бишь | a1u14
O que eu fiz | Что бы'ло вчера' | a1u15
Indo pra lá | Куда' ты идёшь | a1u16
Frio e calor | Хо'лод и жара' | a1u17
No café | В кафе' | a1u18
Minha rotina | Мой день | a1u19
Do que eu gosto | Что мне нра'вится | a1u20
Corpo e saúde | Те'ло и здоро'вье | a1u21
Pedindo coisas | Про'сьбы | a1u22
O que vou fazer | Что я бу'ду де'лать | a1u23
Falar sobre | О ком и о чём | a2u1
Não tenho | У меня' нет | a2u2
Quantos? | Ско'лько? | a2u3
Para quem | Кому' | a2u4
Quantos anos | Ско'лько лет | a2u5
Com quem | С кем | a2u6
Profissões | Профе'ссии | a2u7
Ir e vir | Туда' и обра'тно | a2u8
No transporte | В тра'нспорте | a2u9
Fiz e terminei | Сде'лано и гото'во | a2u10
Vou fazer | Я сде'лаю | a2u11
Verbos com -ся | Глаго'лы на -ся | a2u12
Pode e não pode | Мо'жно и нельзя' | a2u13
Comprando roupa | Покупа'ем оде'жду | a2u14
Na cidade | В го'роде | a2u15
Datas e meses | Да'ты и ме'сяцы | a2u16
Na casa | До'ма | a2u17
Mais e menos | Бо'льше и ме'ньше | a2u19
Viagem | Путеше'ствие | a2u20
Muitos amigos | Мно'го друзе'й | b1u1
Chegar e sair | Прие'хать и уе'хать | b1u2
Passar e atravessar | Пройти' и перейти' | b1u3
Se eu fosse | Е'сли бы | b1u4
Para que | Что'бы | b1u5
O qual | Кото'рый | b1u6
Seu e si mesmo | Свой и себя' | b1u7
Ele disse que | Он сказа'л, что | b1u8
Peça e mande | Проси' и прика'зывай | b1u9
Estudo | Учёба | b1u10
Quando e enquanto | Когда' и пока' | b1u12
Porque e mesmo assim | Потому' что и всё равно' | b1u13
O melhor | Са'мый лу'чший | b1u14
Sem sujeito | Без подлежа'щего | b1u15
Notícias | Но'вости | b1u16
Natureza | Приро'да | b1u17
Festas | Пра'здники | b1u18
Relações | Отноше'ния | b1u19
Banco e serviços | Банк и услу'ги | b1u20
Particípio ativo | Действи'тельное прича'стие | b2u1
Particípio passivo | Страда'тельное прича'стие | b2u2
Gerúndio | Дееприча'стие | b2u3
Voz passiva | Страда'тельный зало'г | b2u4
Regência verbal | Управле'ние глаго'лов | b2u5
Apesar e graças a | Несмотря' на и благодаря' | b2u6
Opinião e debate | Мне'ние и спор | b2u7
Economia | Эконо'мика | b2u8
Ciência e tecnologia | Нау'ка и те'хника | b2u9
Cultura e arte | Культу'ра и иску'сство | b2u10
Sociedade | О'бщество | b2u11
Cartas formais | Официа'льные пи'сьма | b2u12
Formação de palavras | Как де'лают слова' | b2u13
Expressões idiomáticas | Крыла'тые выраже'ния | b2u14
Vida saudável | Здоро'вый о'браз жи'зни | b2u15
Aspecto avançado | То'нкости ви'да глаго'ла | b2u16
Partículas | Части'цы | b2u17
Internet e redes | Интерне'т и соцсе'ти | b2u18
Formal e informal | Официа'льно и по-дру'жески | c1u1
Linguagem acadêmica | Нау'чный стиль | c1u2
Provérbios | Посло'вицы | c1u3
Fraseologismos | Фразеологи'змы | c1u4
Ordem e ênfase | Поря'док слов и акце'нт | c1u5
Fala coloquial | Разгово'рная речь | c1u6
Linguagem oficial | Официа'льный язы'к | c1u7
Literatura russa | Ру'сская литерату'ра | c1u8
Ironia e humor | Иро'ния и ю'мор | c1u9
Sinônimos finos | То'нкие сино'нимы | c1u10
Argumentar | Аргумента'ция | c1u11
Negócios | Би'знес | c1u12
Manchetes | Заголо'вки | c1u13
Emoções finas | Отте'нки чувств | c1u14
Prefixos figurados | Приста'вки в перено'сном смы'сле | c1u15
Gírias atuais | Совреме'нный сленг | c1u16
@, parada # | @, ста'нция #
Alfabeto, parada # | Алфави'т, ста'нция #
Em voz alta ou escrevendo | Вслух и'ли пи'сьменно
Sugestão de hoje | Попро'буй сего'дня
Pra consertar | Ну'жно испра'вить
Consertar | Испра'вить
Histórias | Исто'рии
Ouvir e falar | Слу'шать и говори'ть
Jogar e provar | Игра'ть и проверя'ть себя'
Vocês dois e seu nível | Вы вдвоём и твой у'ровень
Palavra nova | Но'вое сло'во
Ainda não tem nada pra revisar. As palavras da primeira lição já aparecem aqui amanhã. | Повторя'ть пока' не'чего. Слова' из пе'рвого уро'ка поя'вятся здесь за'втра.
Fundo do app | Фон приложе'ния
Igual ao celular | Как в телефо'не
Claro | Све'тлый
Escuro | Тёмный
Russo | Ру'сский
Inglês | Англи'йский
# paradas de # | # из # [ста'нции|ста'нций]
# paradas | # [ста'нция|ста'нции|ста'нций]
# de # km da Transiberiana | # из # км Трансси'ба
# km de Transiberiana pela frente | Впереди' # км Трансси'ба
Alfabeto cirílico | Кири'ллица
Nível @, iniciante | У'ровень @, нача'льный
Nível @, básico | У'ровень @, ба'зовый
Nível @, intermediário | У'ровень @, сре'дний
Nível @, avançado | У'ровень @, продви'нутый
Nível @, fluente | У'ровень @, свобо'дный
`;

export type LinhaTela = { pt: string; ru: string; quando: string };
export const linhasTela = (): LinhaTela[] => texto.split('\n').filter(l => l.trim()).map(l => { const [pt, ru, quando = ''] = l.split(' | ').map(x => x.trim()); return { pt: pt.replace(/⏎/g, '\n'), ru: comCrase(ru).replace(/⏎/g, '\n'), quando }; });
