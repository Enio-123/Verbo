// Falsos amigos: a palavra parece uma coisa em português e quer dizer outra.
// @id  parada em que abre  título
// palavra | parece | quer dizer | frase = tradução | como se diz o que parecia | nota
export const FALSOS_AMIGOS = `
@porta e-a1u4 Na porta e na família
push | puxar | empurrar | Push the door. = Empurre a porta. | pull | Na porta, PUSH é empurre e PULL é puxe.
pull | pular | puxar | Pull the rope! = Puxe a corda! | jump | Pull e push são o par da porta.
exit | êxito | saída | The exit is over there. = A saída é ali. | success | É a placa verde em cima da porta.
parents | parentes | pais | My parents live in Texas. = Meus pais moram no Texas. | relatives | Parents são só o pai e a mãe.
lunch | lanche | almoço | We have lunch at noon. = A gente almoça ao meio-dia. | snack | O lanche da tarde é snack.
long | longe | comprido | She has long hair. = Ela tem cabelo comprido. | far | Long mede tamanho. Far mede distância.

@cidade e-a1u11 Na cidade
library | livraria | biblioteca | The library is quiet. = A biblioteca é silenciosa. | bookstore | Na library você pega emprestado. Na bookstore você compra.
college | colégio | faculdade | She goes to college. = Ela faz faculdade. | high school | O colégio, antes da faculdade, é high school.
large | largo | grande | A large pizza, please. = Uma pizza grande, por favor. | wide | Largo, de lado a lado, é wide.
pasta | pasta | macarrão | I love pasta. = Eu amo macarrão. | folder | A pasta de guardar papel é folder.
data | data | dados | The data is wrong. = Os dados estão errados. | date | A data do calendário é date.
cup | copo | xícara | A cup of tea, please. = Uma xícara de chá, por favor. | glass | Copo de vidro é glass, que também é "vidro".
beef | bife | carne de boi | I don't eat beef. = Eu não como carne de boi. | steak | O bife no prato é steak.

@verbos e-a1u17 Verbos que enganam
pretend | pretender | fingir | He pretends to sleep. = Ele finge que dorme. | intend | Intend é que é "ter a intenção".
assist | assistir | ajudar | Can I assist you? = Posso ajudar? | watch | Assistir a um filme é watch a movie.
attend | atender | frequentar | I attend English classes. = Eu frequento aulas de inglês. | answer | Atender o telefone é answer the phone.
realize | realizar | perceber | I realized my mistake. = Eu percebi meu erro. | accomplish | Realizar um sonho é make a dream come true.
record | recordar | gravar | Can I record this? = Posso gravar isto? | remember | Recordar é remember.
intend | entender | pretender | I intend to travel. = Eu pretendo viajar. | understand | Entender é understand.

@casa e-a2u2 Em casa
costume | costume | fantasia | I need a costume for the party. = Preciso de uma fantasia pra festa. | habit | O costume, de hábito, é habit.
fabric | fábrica | tecido | This fabric is soft. = Este tecido é macio. | factory | A fábrica é factory.
novel | novela | romance, livro | She is reading a novel. = Ela está lendo um romance. | soap opera | A novela da TV é soap opera.
collar | colar | gola | The collar is dirty. = A gola está suja. | necklace | O colar do pescoço é necklace.
jar | jarra | pote | Open the jar, please. = Abra o pote, por favor. | pitcher | A jarra de suco é pitcher.
legend | legenda | lenda | It's an old legend. = É uma lenda antiga. | subtitle | A legenda do filme é subtitle.
mascara | máscara | rímel | Her mascara is black. = O rímel dela é preto. | mask | A máscara do rosto é mask.

@gente e-a2u8 Gente
stranger | estrangeiro | desconhecido | Don't talk to strangers. = Não fale com desconhecidos. | foreigner | Quem vem de outro país é foreigner.
educated | educado | instruído | She is an educated woman. = Ela é uma mulher instruída. | polite | Educado, de boas maneiras, é polite.
sensible | sensível | sensato | That's a sensible idea. = É uma ideia sensata. | sensitive | Sensível é sensitive.
mayor | maior | prefeito | The mayor is here. = O prefeito está aqui. | bigger | Maior é bigger.
expert | esperto | especialista | He is a computer expert. = Ele é especialista em computador. | smart | Esperto é smart.
sympathetic | simpático | compreensivo | My boss was sympathetic. = Meu chefe foi compreensivo. | nice | Simpático é nice, friendly.

@trabalho e-a2u13 No trabalho
actually | atualmente | na verdade | Actually, I'm Brazilian. = Na verdade, eu sou brasileiro. | currently | Atualmente é currently, ou nowadays.
appointment | apontamento | hora marcada | I have an appointment at two. = Tenho hora marcada às duas. | note | Apontamento é note.
notice | notícia | aviso | Read the notice on the door. = Leia o aviso na porta. | news | Notícia é news, sempre com -s.
agenda | agenda | pauta | What's on the agenda? = O que está na pauta? | planner | A agenda de anotar é planner.
resume | resumir | retomar | We'll resume at two. = A gente retoma às duas. | summarize | Resumir é summarize.
support | suportar | apoiar | My family supports me. = Minha família me apoia. | stand | "Não suporto" é I can't stand it.
retire | retirar | se aposentar | He wants to retire. = Ele quer se aposentar. | remove | Retirar é remove, take out.

@jornal e-b1u4 No jornal
journal | jornal | diário | I write in my journal. = Eu escrevo no meu diário. | newspaper | O jornal de notícias é newspaper.
policy | polícia | política, regra | It's our store policy. = É a regra da nossa loja. | police | A polícia é the police.
injury | injúria | ferimento | The player has a knee injury. = O jogador está com o joelho machucado. | insult | Injúria, ofensa, é insult.
prejudice | prejuízo | preconceito | We must fight prejudice. = Precisamos combater o preconceito. | loss | Prejuízo é loss.
contest | contexto | concurso | She won the contest. = Ela ganhou o concurso. | context | Contexto é context, com X.
lecture | leitura | palestra | The lecture was long. = A palestra foi comprida. | reading | Leitura é reading.
tax | taxa | imposto | The price includes tax. = O preço inclui imposto. | fee | A taxa de um serviço é fee.

@conversa e-b1u12 Numa conversa
argument | argumento | discussão, briga | We had an argument. = A gente teve uma discussão. | point | Um bom argumento é a good point.
eventually | eventualmente | no fim das contas | We eventually found it. = No fim das contas, a gente achou. | occasionally | De vez em quando é occasionally.
terrific | terrível | ótimo | You look terrific! = Você está ótimo! | terrible | Terrível é terrible.
exquisite | esquisito | refinado | The food was exquisite. = A comida estava refinada. | weird | Esquisito é weird.
ordinary | ordinário | comum | It was an ordinary day. = Foi um dia comum. | rude | Ordinary não ofende ninguém: é só "normal".
particular | particular | específico | I need a particular color. = Preciso de uma cor específica. | private | Particular, só meu, é private.
apology | apologia | pedido de desculpas | He owes me an apology. = Ele me deve desculpas. | defense | O verbo é apologize, "pedir desculpas".

@livro e-b2u3 Nos livros
compromise | compromisso | acordo | We reached a compromise. = A gente chegou a um acordo. | commitment | Compromisso é commitment. Hora marcada é appointment.
disgust | desgosto | nojo | He looked at it with disgust. = Ele olhou praquilo com nojo. | sorrow | Desgosto, tristeza, é sorrow.
deception | decepção | enganação | It was a cruel deception. = Foi uma enganação cruel. | disappointment | Decepção é disappointment.
idiom | idioma | expressão | "Break a leg" is an idiom. = "Break a leg" é uma expressão. | language | Idioma é language.
physician | físico | médico | Ask your physician. = Pergunte ao seu médico. | physicist | Quem estuda Física é physicist.
ingenious | ingênuo | engenhoso | What an ingenious plan! = Que plano engenhoso! | naive | Ingênuo é naive.
tenant | tenente | inquilino | The tenant pays the rent. = O inquilino paga o aluguel. | lieutenant | Tenente é lieutenant.
comprehensive | compreensivo | completo | It's a comprehensive guide. = É um guia completo. | understanding | Compreensivo é understanding.
`;
