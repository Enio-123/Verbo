// Linha do tempo: cada tempo do inglês é um desenho. A pessoa lê a frase e acha o desenho dela.
// @id  parada em que abre  título | a regra em uma frase | os desenhos de que essa regra fala (os outros levam a explicação deles, em treinos.ts)
// frase | português | desenho certo | desenhos errados
// desenhos: rotina, agora, ponto, durante, cortado, quando (algum dia, sem data), ate (do passado até hoje), antes (o passado do passado), costume, depois, plano, marcado, prazo
export const TEMPOS = `
@agora e-a1u16 Todo dia ou agora? | I work é a sua rotina. I'm working é o que você está fazendo neste momento. | rotina agora
I work in a school. | Eu trabalho numa escola. | rotina | agora ponto
I'm working now. | Estou trabalhando agora. | agora | rotina ponto
She drinks coffee every day. | Ela toma café todo dia. | rotina | agora ponto
She's drinking coffee. | Ela está tomando café. | agora | rotina ponto
They play soccer on Sundays. | Eles jogam futebol aos domingos. | rotina | agora depois
Look, it's raining! | Olha, está chovendo! | agora | rotina ponto
We're watching a movie. | A gente está vendo um filme. | agora | rotina depois
He goes to bed at ten. | Ele vai dormir às dez. | rotina | agora ponto

@ontem e-a1u22 Já passou | Com o -ed, ou com o verbo irregular, a ação virou um ponto no passado. Acabou. | ponto
I worked yesterday. | Eu trabalhei ontem. | ponto | rotina agora
She called this morning. | Ela ligou hoje de manhã. | ponto | rotina agora
We play here every day. | A gente joga aqui todo dia. | rotina | ponto agora
They moved last week. | Eles se mudaram semana passada. | ponto | rotina depois
I'm cooking dinner. | Estou fazendo o jantar. | agora | ponto rotina
He watched the game. | Ele assistiu ao jogo. | ponto | agora rotina

@futuro e-a2u6 Decidi agora ou já era plano? | going to é plano que já existe. will é decisão da hora, ou previsão. -ing com data já está marcado. | plano depois marcado
I'm going to visit Chicago. | Eu vou visitar Chicago. | plano | agora depois
It's cold. I'll close the window. | Está frio. Vou fechar a janela. | depois | plano rotina
We're going to buy a car. | A gente vai comprar um carro. | plano | agora ponto
The phone is ringing. I'll get it. | O telefone está tocando. Eu atendo. | depois | plano ponto
She's going to study medicine. | Ela vai estudar medicina. | plano | rotina depois
I'm meeting Ana at six. | Vou encontrar a Ana às seis. | marcado | agora rotina
You'll love this movie. | Você vai amar este filme. | depois | plano agora

@cortado e-a2u5 Uma ação corta a outra | was cooking é a faixa que estava correndo. called é o ponto que caiu no meio. | cortado durante
I was cooking when she called. | Eu estava cozinhando quando ela ligou. | cortado | ponto agora
They were sleeping at ten. | Eles estavam dormindo às dez. | durante | ponto rotina
We were driving when it started to rain. | A gente estava dirigindo quando começou a chover. | cortado | durante agora
She was reading all night. | Ela ficou lendo a noite toda. | durante | ponto rotina
He broke his arm on Friday. | Ele quebrou o braço na sexta. | ponto | durante cortado
The lights went out while we were eating. | A luz acabou enquanto a gente comia. | cortado | ponto agora

@algum e-a2u13 I did ou I have done? | Disse quando? É ponto: I saw it yesterday. Não disse quando, só que aconteceu? É have: I have seen it. | ponto quando
I have seen this movie. | Eu já vi este filme. | quando | ponto rotina
I saw this movie yesterday. | Eu vi este filme ontem. | ponto | quando ate
Have you ever eaten sushi? | Você já comeu sushi? | quando | ponto agora
She has been to New York. | Ela já foi a Nova York. | quando | ponto rotina
She went to New York in May. | Ela foi a Nova York em maio. | ponto | quando ate
We've lost the keys. | A gente perdeu as chaves. | quando | ponto agora
They lost the game last night. | Eles perderam o jogo ontem à noite. | ponto | quando rotina
I've never driven a truck. | Eu nunca dirigi um caminhão. | quando | ponto rotina

@ate e-a2u12 Começou e não parou | Em português a gente diz "moro aqui há dois anos". Em inglês a faixa vem do passado até hoje, então é have lived. | ate
I have lived here for two years. | Moro aqui há dois anos. | ate | rotina ponto
I lived there for two years. | Morei lá por dois anos. | durante | ate quando
She has worked here since May. | Ela trabalha aqui desde maio. | ate | rotina ponto
They have been married for ten years. | Eles estão casados há dez anos. | ate | ponto rotina
I've known him since school. | Conheço ele desde a escola. | ate | rotina ponto
It's been raining since Monday. | Está chovendo desde segunda. | ate | agora ponto
We've been waiting for an hour. | A gente está esperando há uma hora. | ate | agora ponto

@costume e-b1u1 Era costume | used to é o que você fazia sempre e não faz mais. Acabou o costume, não só um dia. | costume
I used to play the piano. | Eu tocava piano. | costume | ponto ate
She used to live in Ohio. | Ela morava em Ohio. | costume | ate rotina
I played the piano last night. | Eu toquei piano ontem à noite. | ponto | costume ate
We used to walk to school. | A gente ia a pé pra escola. | costume | rotina ponto
There used to be a park here. | Aqui tinha um parque. | costume | ate rotina
I've played the piano since I was six. | Toco piano desde os seis anos. | ate | costume ponto

@antes e-b1u11 O passado do passado | had + particípio é o que veio antes. O outro passado veio depois. | antes
When I arrived, she had left. | Quando eu cheguei, ela já tinha ido. | antes | cortado ponto
When I arrived, she was leaving. | Quando eu cheguei, ela estava saindo. | cortado | antes ponto
He was sad because he had lost his dog. | Ele estava triste porque tinha perdido o cachorro. | antes | cortado ate
I had never seen snow before that day. | Eu nunca tinha visto neve antes daquele dia. | antes | ponto quando
We had eaten before they got home. | A gente já tinha comido antes de eles chegarem. | antes | cortado durante
They were eating when I got home. | Eles estavam comendo quando eu cheguei. | cortado | antes ate

@marcado e-b1u16 Está na agenda | Com dia e hora marcados com outra pessoa, use -ing. A tabela do trem ou do cinema fica no presente comum. | marcado
I'm seeing the dentist on Tuesday. | Tenho dentista na terça. | marcado | agora rotina
The train leaves at six tomorrow. | O trem sai às seis amanhã. | marcado | agora ponto
We're having dinner with Mia tonight. | A gente vai jantar com a Mia hoje. | marcado | agora ponto
She's having dinner right now. | Ela está jantando agora mesmo. | agora | marcado rotina
Are you doing anything on Friday? | Você vai fazer alguma coisa na sexta? | marcado | agora rotina

@prazo e-b2u10 Até lá, já foi | will have + particípio olha pra trás a partir de um ponto do futuro: naquele dia, já vai estar pronto. | prazo
By Friday, I will have finished. | Até sexta, eu já vou ter terminado. | prazo | depois ate
I will finish on Friday. | Eu vou terminar na sexta. | depois | prazo ponto
By June, we'll have saved enough. | Até junho, a gente já vai ter juntado o bastante. | prazo | depois ate
She'll have left by the time you get here. | Ela já vai ter saído quando você chegar. | prazo | antes depois
They'll arrive at noon. | Eles vão chegar ao meio-dia. | depois | prazo ate
`;
