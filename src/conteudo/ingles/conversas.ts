// As conversas com a Gota em inglês. O formato das linhas está explicado em ../conversas.ts.
// Os padrões vêm sem contração (i am, do not, it is), porque a fala chega aqui já aberta.
export const CONVERSAS_EN = `
@e-oi e-a1u2 O primeiro oi | Vocês se apresentam.
g Hi! I'm Gota. What's your name? | Oi! Eu sou a Gota. Qual é o seu nome?
e Diga o seu nome
= I'm {Enio|Anna}. | Eu sou {o Enio|a Anna}. ~ i am ...; my name ...; name is ...; it is ...; enio; anna
> Nice to meet you! | Prazer em te conhecer!
g* How are you? | Tudo bem com você?
e Diga como você está
= I'm tired. | Estou {cansado|cansada}. ~ tired; not ... good; not ... well; not great; so so; sick; sad; bad; sleepy
> Oh no! Drink some water. | Ah, não! Beba um pouco de água.
= I'm fine, thank you! | Estou bem, {obrigado|obrigada}! ~ fine; good; great; well; happy; okay; all right; wonderful
> Great! I'm happy too. | Que ótimo! Eu também estou feliz.
g And who's this? Is this {your sister|your brother}? | E quem é {essa? É a sua irmã|esse? É o seu irmão}?
e Diga que sim, ou que não
= No, {she's a friend|he's a friend}. | Não, é {uma amiga|um amigo}. ~ no; not ...; friend
> Oh, okay. Hello, friend! | Ah, tá. Olá, {amiga|amigo}!
= Yes, she's my sister. | Sim, ela é a minha irmã. ~ sister; she is ...
> Hello, sister! | Olá, irmã!
= Yes, he's my brother. | Sim, ele é o meu irmão. ~ brother; he is ...
> Hello, brother! | Olá, irmão!
= Yes! | Sim! ~ yes; yes it is
> Hello, family! | Olá, família!
g Are you a student? | Você é estudante?
e Diga o que você é
= No, I'm a teacher. | Não, eu sou {professor|professora}. ~ no; not ...; i am a ... doctor; i am a ... teacher; teacher; doctor; nurse; cook; singer; artist; engineer; actor; actress; i work
> Good job! I'm a drop of water. | Bom trabalho! Eu sou uma gota d'água.
= Yes, I am. | Sim, eu sou. ~ yes; student; i am; i study
> Me too! I'm a student of people. | Eu também! Eu estudo as pessoas.
g Okay, goodbye! | Certo, tchau!
e Despeça-se
= Goodbye, Gota! | Tchau, Gota! ~ goodbye; good bye; bye; see you; good night; later
> Bye-bye! | Tchauzinho!

@e-familia e-a1u4 Sua família | Ela quer saber da sua casa e da sua gente.
g* How old are you? | Quantos anos você tem?
e Diga a sua idade
= I'm fifteen. | Eu tenho quinze anos. ~ i am ...; years old; ten; eleven; twelve; *teen; twenty *; twenty; thirty *; thirty; forty *; fifty *
> Fifteen? I'm a million years old! | Eu tenho um milhão de anos!
g* Is your family big? | A sua família é grande?
e Diga se é grande ou pequena
= No, my family is small. | Não, minha família é pequena. ~ no; small; not big; not ... big; little
> Small is good. I'm small too. | Pequena é bom. Eu também sou pequena.
= Yes, my family is big. | Sim, minha família é grande. ~ yes; big; it is; large; huge
> Wow! A big, happy family. | Uau! Uma família grande e feliz.
g What's {your sister's|your brother's} name? | Como se chama {a sua irmã|o seu irmão}?
e Diga o nome
= {Her name is Anna|His name is Enio}. | O nome {dela é Anna|dele é Enio}. ~ name is ...; she is ...; he is ...; it is ...; anna; enio
> That's a beautiful name. | É um nome lindo.
g* What's your mother's job? | Qual é a profissão da sua mãe?
e Diga a profissão dela
= She's a teacher. | Ela é professora. ~ she is ...; she works ...; teacher; doctor; nurse; cook; artist; engineer; singer; my mother ...; her job ...
> Good for her! My mother is a cloud. | Que bom pra ela! A minha mãe é uma nuvem.
g Are you hungry? | Você está com fome?
e Diga se está com fome
= No, I'm not hungry. I'm thirsty. | Não, não estou com fome. Estou com sede. ~ no; not hungry; thirsty; i am not
> Thirsty? Don't look at me! | Com sede? Não olhe pra mim!
= Yes, I'm very hungry! | Sim, estou com muita fome! ~ yes; hungry; i am
> Go eat! Your mother is in the kitchen. | Vá comer! A sua mãe está na cozinha.

@e-gosto e-a1u8 Do que você gosta | Ela descobre os seus gostos.
g* Do you speak English? | Você fala inglês?
e Diga que fala um pouco
= No, but I want to learn. | Não, mas eu quero aprender. ~ no; not ... speak; do not speak; want to learn; not yet
> You're speaking English now! | Você está falando inglês agora!
= Yes, a little. | Sim, um pouco. ~ yes; a little; a bit; i do; i speak; some
> A little? You speak very well! | Um pouco? Você fala muito bem!
g* Do you like coffee or tea? | Você gosta de café ou de chá?
e Escolha um
= I don't like coffee. I like water. | Eu não gosto de café. Eu gosto de água. ~ not like coffee; not like tea; neither; none; no; water; juice; milk
> Water? I like you! | Água? Eu gosto de você!
= I like coffee. | Eu gosto de café. ~ coffee
> With milk or black? No, wait. I don't drink coffee. | Com leite ou puro? Não, espera. Eu não bebo café.
= I like tea. | Eu gosto de chá. ~ tea
> Tea is hot water with a hat. | Chá é água quente de chapéu.
g What music do you like? | De que música você gosta?
e Diga uma música ou um cantor
= I don't like music. | Eu não gosto de música. ~ not like music; no music; nothing
> No music? You need music! | Nada de música? Você precisa de música!
= I like Brazilian music. | Eu gosto de música brasileira. ~ i like ...; i love ...; music; rock; pop; funk; samba; rap; forro; jazz; everything; brazilian
> Me too! Rain is my music. | Eu também! A chuva é a minha música.
g* Where do you live? | Onde você mora?
e Diga onde você mora
= I live in Brazil. | Eu moro no Brasil. ~ i live ...; in ...; brazil; fortaleza; ceara; here
> I live in a glass. It's small, but it's nice. | Eu moro num copo. É pequeno, mas é legal.

@e-lanche e-a1u11 Na lanchonete | A Gota trabalha no balcão e você está com fome.
g Hi! Welcome to Gota Burger! What do you want? | Oi! Bem-{vindo|vinda} ao Gota Burger! O que você quer?
e Peça um hambúrguer, ou outra comida
= I want a burger, please. | Eu quero um hambúrguer, por favor. ~ burger*; hamburger*; cheeseburger*
> One burger! | Um hambúrguer!
= I want chicken and rice. | Eu quero frango com arroz. ~ chicken; rice; salad; sandwich*; pizza; fish; bread; egg*; soup; meat; i want ...; can i ...; i would like ...
> Good! Coming up! | Beleza! Já vem!
= Nothing, thank you. | Nada, {obrigado|obrigada}. ~ nothing; not hungry; no; no thank you
> Nothing? Okay, one glass of nothing. | Nada? Certo, um copo de nada.
g* Do you want some fries? | Você quer batata frita?
e Aceite ou recuse
= No, thank you. I don't want any fries. | Não, {obrigado|obrigada}. Eu não quero batata frita. ~ no; not ... want; do not
> More fries for me! | Mais batata pra mim!
= Yes, some fries, please. | Sim, umas batatas, por favor. ~ yes; some; fries; sure; please; okay; of course
> Great! With a lot of salt? No? Okay. | Ótimo! Com muito sal? Não? Tá bom.
g And to drink? Water, juice or soda? | E pra beber? Água, suco ou refrigerante?
e Peça a bebida
= Water, please. | Água, por favor. ~ water
> Water? That's my cousin! | Água? É a minha prima!
= Orange juice, please. | Suco de laranja, por favor. ~ juice; orange; lemonade; grape
> One orange juice. | Um suco de laranja.
= A soda, please. | Um refrigerante, por favor. ~ soda; coke; cola; milk; coffee; tea; milkshake
> Okay, one cold drink. | Certo, uma bebida gelada.
= Nothing, thanks. | Nada, {obrigado|obrigada}. ~ nothing; no; not ...
> Okay, no drinks. | Certo, sem bebida.
g For here or to go? | É pra comer aqui ou pra levar?
e Diga se come aqui ou leva
= To go, please. | Pra levar, por favor. ~ to go; go; take; take out; my house; home
> Here's your bag. Bye! | Aqui está a sua sacola. Tchau!
= For here, please. | Pra comer aqui, por favor. ~ for here; here; eat here; stay
> Good! Sit next to the window. | Que bom! Sente perto da janela.

@e-rotina e-a1u12 Um dia normal | A sua rotina, hora por hora.
g* What time do you get up? | A que horas você se levanta?
e Diga a hora
= I get up at six o'clock. | Eu me levanto às seis horas. ~ get up ...; wake up ...; at ...; oclock; half past ...; six; seven; five; eight; nine; ten; eleven; early; late
> Oh, that's early! I sleep all day. | Nossa, que cedo! Eu durmo o dia todo.
g* What do you eat for breakfast? | O que você come no café da manhã?
e Diga uma coisa que você come ou bebe
= Nothing. I'm late every day! | Nada. Eu me atraso todo dia! ~ nothing; not eat; late; no breakfast; no time
> Eat something! Your brain needs breakfast. | Coma alguma coisa! O seu cérebro precisa do café da manhã.
= I eat bread and drink coffee. | Eu como pão e tomo café. ~ bread; coffee; milk; egg*; fruit; cheese; tapioca; couscous; juice; cake; i eat ...; i drink ...; i have ...
> That's a good breakfast. | É um bom café da manhã.
g Do you work or study? | Você trabalha ou estuda?
e Diga o que você faz
= I work and study. | Eu trabalho e estudo. ~ work and study; study and work; both; work ... study
> Wow! When do you sleep? | Uau! Quando você dorme?
= I study in the morning. | Eu estudo de manhã. ~ study; school; student; college
> Good. I study people. | Muito bem. Eu estudo gente.
= I work every day. | Eu trabalho todo dia. ~ work; job; every day
> You need a Sunday! | Você precisa de um domingo!
g* What do you do on Sunday? | O que você faz no domingo?
e Conte o seu domingo
= I sleep late and watch TV. | Eu durmo até tarde e vejo TV. ~ sleep; watch ...; television; nothing; rest; movie*
> The perfect Sunday! | O domingo perfeito!
= I play soccer with my friends. | Eu jogo futebol com os meus amigos. ~ play ...; soccer; games; go to ...; i go ...; church; beach; family; read ...; study; work; cook; friends; swim; walk
> That sounds fun! | Parece divertido!

@e-casa e-a1u14 Onde você mora | Ela quer conhecer o seu quarto.
g* Is your house big or small? | A sua casa é grande ou pequena?
e Diga como é a sua casa
= It's small, but it's beautiful. | É pequena, mas é bonita. ~ small; little; not big; not ... big; tiny
> Small and beautiful, like me! | Pequena e bonita, igual a mim!
= It's big. | É grande. ~ big; large; huge; two floors; stairs
> Wow! Do you get lost? | Uau! Você se perde?
g What's in your bedroom? | O que tem no seu quarto?
e Diga duas coisas que tem no quarto
= There's a bed and a computer. | Tem uma cama e um computador. ~ there is ...; there are ...; bed; computer; television; table; chair; window; books; i have ...; mirror; desk
> Nice! Is there a glass of water? | Legal! Tem um copo de água?
g* Where's your phone right now? | Onde está o seu celular agora?
e Diga onde ele está
= I don't know! | Eu não sei! ~ not know; lost; no idea
> You're using your phone right now! | Você está usando o celular agora mesmo!
= It's in my hand. | Está na minha mão. ~ hand*; here; in front of ...; i am ... using; next to ...
> Of course! You're talking to me. | Claro! Você está falando comigo.
= It's on the table. | Está em cima da mesa. ~ on ...; in ...; under ...; table; bed; pocket; bag; near ...; between ...
> Okay. No water near the phone, please! | Certo. Nada de água perto do celular, por favor!
g And where am I? | E onde eu estou?
e Diga onde a Gota está
= You're in the phone. | Você está no celular. ~ phone; in ...; inside; screen; app; here; on ...; glass
> Yes! It's a big house with one window. | Isso! É uma casa grande com uma janela só.

@e-agora e-a1u16 O que você está fazendo? | Agora, neste minuto.
g* Hi! What are you doing? | Oi! O que você está fazendo?
e Diga o que está fazendo agora
= Nothing. | Nada. ~ nothing; not ... doing ...; resting
> Nothing is a good job. | Nada é um bom trabalho.
= I'm studying English. | Estou estudando inglês. ~ study*; learning ...; talking ...; speaking ...; practicing ...; english
> Really? Me too! | É mesmo? Eu também!
= I'm listening to music. | Estou ouvindo música. ~ i am ...; listening ...; watching ...; eating ...; sitting ...; working ...
> Cool! Don't stop. | Legal! Não pare.
g* Is it raining there? | Está chovendo aí?
e Olhe pela janela e responda
= No, it's sunny. | Não, está fazendo sol. ~ no; not raining; sunny; hot; sun; cloudy; windy
> Okay. I'm staying in my glass. | Certo. Eu vou ficar no meu copo.
= Yes, it's raining a lot. | Sim, está chovendo muito. ~ yes; raining; rain; it is; a lot
> Hello, family! | Olá, família!
g What are you wearing today? | O que você está vestindo hoje?
e Diga uma peça de roupa
= I'm wearing a blue shirt. | Estou com uma camiseta azul. ~ wearing ...; shirt; t shirt; pants; shorts; dress; shoes; pajamas; jeans; hat; socks; uniform
> Nice! I'm wearing a hat. | Bonito! Eu estou de chapéu.
g* Do you usually study at night? | Você costuma estudar à noite?
e Diga quando você costuma estudar
= No, I usually study in the morning. | Não, eu costumo estudar de manhã. ~ no; morning; afternoon; not ...; never
> Good. Your brain is awake. | Muito bem. O seu cérebro está acordado.
= Yes, I often study at night. | Sim, eu estudo muito à noite. ~ yes; night; evening; often; always; usually; sometimes
> Me too! Night is quiet. | Eu também! A noite é silenciosa.

@e-loja e-a1u19 Na loja de roupa | Você quer uma camisa e a Gota é a vendedora.
g Hello! Can I help you? | Olá! Posso ajudar?
e Diga o que você está procurando
= No, thanks. I'm just looking. | Não, {obrigado|obrigada}. Só estou olhando. ~ no; looking; just looking
> Okay! Look at this shirt. | Certo! Olhe esta camisa.
= Yes, I want a shirt. | Sim, eu quero uma camisa. ~ yes; shirt*; t shirt*; i want ...; i need ...; dress; pants; shoes; hat; coat; i would like ...; i am looking for ...
> We have a lot of shirts! | Temos muitas camisas!
g What color do you want? | Que cor você quer?
e Escolha a cor
= I want a blue one. | Quero uma azul. ~ blue
> Blue! Like water. Good choice! | Azul! Igual à água. Boa escolha!
= Black, please. | Preta, por favor. ~ black; white; red; green; yellow; pink; orange; gray; purple; brown; any color
> That color looks good on you. | Essa cor fica bem em você.
g What size? | Que tamanho?
e Diga o tamanho
= Medium, please. | Médio, por favor. ~ medium; m; average
> Medium. Here you go. | Médio. Aqui está.
= Small, please. | Pequeno, por favor. ~ small; s; extra small; little
> Small. Here you go. | Pequeno. Aqui está.
= Large, please. | Grande, por favor. ~ large; big; l; extra large; extra extra large; xl
> Large. Here you go. | Grande. Aqui está.
g* It's thirty dollars. | São trinta dólares.
e Ache caro, ou aceite
= That's too expensive! | Está caro demais! ~ expensive; too much; no; cheaper; a lot; discount
> Okay, okay. Twenty dollars, for you. | Tá bom, tá bom. Vinte dólares, pra você.
= Okay, I want it. | Certo, eu quero. ~ okay; yes; good; fine; i want ...; i will ...; great; cheap; take it; buy
> Great! | Ótimo!
g Card or cash? | Cartão ou dinheiro?
e Diga como vai pagar
= Card, please. | Cartão, por favor. ~ card; credit; debit
> Thank you! Here's your receipt. | Obrigada! Aqui está o seu recibo.
= Cash. | Dinheiro. ~ cash; money; dollars; here
> Thank you! Here's your change. | Obrigada! Aqui está o seu troco.
= I forgot my wallet! | Eu esqueci a carteira! ~ forgot; no money; not have ...; wallet
> Oh no! See you tomorrow, then. | Ah, não! Até amanhã, então.

@e-ontem e-a1u24 O que você fez ontem | Contar o dia que passou.
g* What did you do yesterday? | O que você fez ontem?
e Conte uma coisa que você fez
= Nothing. I stayed home. | Nada. Eu fiquei em casa. ~ nothing; stayed ...; home; slept; rested; not do ...
> Home is a good place. | Casa é um bom lugar.
= I worked all day. | Eu trabalhei o dia todo. ~ worked; studied; helped ...; cleaned ...; cooked ...; school
> You need a vacation! | Você precisa de férias!
= I went to the beach. | Eu fui à praia. ~ i went ...; went ...; i ... played ...; played ...; watched ...; i saw ...; i bought ...; i talked ...; listened ...; i read ...; i ate ...; walked ...
> Cool! Why didn't you call me? | Legal! Por que você não me chamou?
g* Did you watch a movie? | Você viu algum filme?
e Diga se viu
= No, I didn't. | Não, não vi. ~ no; did not; not ...
> Me neither. I forgot my password. | Nem eu. Esqueci a minha senha.
= Yes, I did. It was great! | Sim, vi. Foi ótimo! ~ yes; i did; watched; saw; movie; it was ...
> Don't tell me the end! | Não me conte o final!
g What did you eat for dinner? | O que você comeu no jantar?
e Conte o que você comeu
= I ate rice and chicken. | Eu comi arroz com frango. ~ i ate ...; i had ...; ate ...; rice; chicken; pizza; bread; soup; salad; meat; fish; beans; egg*; sandwich*; burger*; pasta
> That's good food. | Isso é comida boa.
= I didn't eat. | Eu não comi. ~ not eat; nothing; not hungry; no
> No dinner? You need to eat! | Sem jantar? Você precisa comer!
g* Where did you go last weekend? | Aonde você foi no fim de semana passado?
e Diga aonde você foi
= I didn't go out. | Eu não saí. ~ not go ...; nowhere; stayed ...; home; my house
> Next weekend, go out! See the sky! | No próximo fim de semana, saia! Veja o céu!
= I went to my grandmother's house. | Eu fui pra casa da minha avó. ~ went ...; to ...; beach; mall; church; park; party; house; school; work; movies
> I hope you had fun! | Espero que você tenha se divertido!

@e-planos e-a2u1 Planos | O que vocês vão fazer.
g* What are you going to do tomorrow? | O que você vai fazer amanhã?
e Conte um plano pra amanhã
= Nothing. I'm going to rest. | Nada. Eu vou descansar. ~ nothing; rest; sleep; stay home; relax; not ...
> Perfect plan. | Plano perfeito.
= I'm going to study. | Eu vou estudar. ~ study; school; work; class; clean ...; test; exam
> Good luck! | Boa sorte!
= I'm going to visit a friend. | Eu vou visitar {um amigo|uma amiga}. ~ going to ...; i will ...; visit ...; friend*; beach; play ...; travel ...; buy ...
> That sounds great! | Parece ótimo!
g And on your next vacation? | E nas suas próximas férias?
e Diga o que vai fazer nas férias
= I'm not going to travel. | Eu não vou viajar. ~ not going ...; not ... travel; no vacation; stay ...; nothing; home
> You can travel with me, in English. | Você pode viajar comigo, em inglês.
= I'm going to travel. | Eu vou viajar. ~ travel ...; going to ...; visit ...; trip; go to ...; beach; california; united states; i will ...
> Take a small bottle. I want to go too! | Leve uma garrafinha. Eu também quero ir!
g* Are we going to drive on Route 66? | A gente vai dirigir pela Rota 66?
e Diga que sim, ou que tem medo
= No, I can't drive. | Não, eu não sei dirigir. ~ no; not drive; can not ...; afraid; scared
> No problem. I'm going to drive. Wait, I don't have hands. | Sem problema. Eu dirijo. Espera, eu não tenho mãos.
= Yes, let's go! | Sim, vamos! ~ yes; let us go; go; sure; of course; okay; we are; love ...
> Chicago to California! Bring a hat. | De Chicago à Califórnia! Leve um chapéu.

@e-melhor e-a2u3 Quem é o melhor? | Comparar as coisas.
g* Which is better, a dog or a cat? | O que é melhor, cachorro ou gato?
e Escolha e diga por quê, se quiser
= Dogs are better than cats. | Cachorros são melhores que gatos. ~ dog* ... cat*; dog* are ...; dog* is ...; ^ dog*; ^ a dog; like dog*; love dog*; prefer dog*
> Dogs are fun, but they drink my cousins! | Cachorro é divertido, mas bebe as minhas primas!
= Cats are better than dogs. | Gatos são melhores que cachorros. ~ cat*
> Yes! Cats don't like water. We're friends. | Isso! Gato não gosta de água. A gente é amigo.
= I like both. | Eu gosto dos dois. ~ both; neither; same; i like ...; none
> Very diplomatic! | Que diplomacia!
g What's the best food in the world? | Qual é a melhor comida do mundo?
e Diga a sua comida preferida
= Pizza is the best food in the world. | Pizza é a melhor comida do mundo. ~ pizza; ... best ...; the best ...; barbecue; feijoada; rice; burger*; sushi; chocolate; ice cream; lasagna; cheese; bread; acai; meat; beans; pasta; couscous; tapioca; my mothers ...; my grandmothers ...
> Now I'm hungry. And I don't eat! | Agora fiquei com fome. E eu nem como!
g* Who's taller, you or {your sister|your brother}? | Quem é mais {alto, você ou a sua irmã|alta, você ou o seu irmão}?
e Compare vocês dois
= I'm taller than {my sister|my brother}. | Eu sou mais {alto que a minha irmã|alta que o meu irmão}. ~ i am taller ...; i am ...; ^ me; ^ i
> Don't tell {her|him}! | Não conte pra {ela|ele}!
= {She's taller than me|He's taller than me}. | {Ela é mais alta|Ele é mais alto} que eu. ~ she is ...; he is ...; my sister ...; my brother ...; she; he
> Taller is not better. Look at me! | Mais alto não é melhor. Olhe pra mim!
= We're the same. | A gente é igual. ~ same; we are ...; equal
> Like two drops of water! | Iguaizinhos a duas gotas d'água!
g* What's more difficult, English or math? | O que é mais difícil, inglês ou matemática?
e Diga qual é mais difícil
= Math is more difficult. | Matemática é mais difícil. ~ math*; not english; numbers
> I agree. Seven is a strange number. | Concordo. Sete é um número estranho.
= English is more difficult. | Inglês é mais difícil. ~ english; pronunciation; speaking
> Every day it's a little easier. | A cada dia fica um pouco mais fácil.
= Both are easy! | Os dois são fáceis! ~ easy; easier; neither; both; same; none
> Easy? You're a genius! | Fáceis? Você é um gênio!

@e-doente e-a2u7 Estou doente | Você não está bem e ela cuida de você.
g* You look tired. Are you okay? | Você está com cara de cansaço. Você está bem?
e Diga o que você sente
= I have a headache. | Estou com dor de cabeça. ~ headache; head ...; head
> Oh no! Is it a strong headache? | Ah, não! A dor de cabeça é forte?
= I have a cold. | Estou {resfriado|resfriada}. ~ cold; fever; cough; flu; sore throat; throat; sick; nose; stomach*; hurts; not ... well; not feeling ...; not okay; bad; i have ...
> Poor thing! | {Coitado|Coitada}!
= I'm fine. I'm just tired. | Estou bem. Só estou {cansado|cansada}. ~ fine; tired; okay; yes; good; sleepy; not sleep ...
> Hmm. I don't believe you. | Hum. Eu não acredito em você.
g* Did you take any medicine? | Você tomou algum remédio?
e Diga se tomou
= No, I didn't. | Não, não tomei. ~ no; not ...; did not
> You should talk to a doctor. | Você deveria falar com um médico.
= Yes, I took some medicine this morning. | Sim, tomei um remédio hoje de manhã. ~ yes; took ...; i did; medicine
> Good. Wait a little. | Muito bem. Espere um pouco.
g What do you think you should do? | O que você acha que deveria fazer?
e Diga o que você deveria fazer
= I shouldn't work today. | Eu não deveria trabalhar hoje. ~ should not ...; not work; not go ...; stay home
> That's right. Work can wait. | É isso mesmo. O trabalho pode esperar.
= I should rest and drink water. | Eu deveria descansar e beber água. ~ should ...; rest; sleep; water; see a doctor; doctor; go to ...; tea; relax; eat ...
> Yes! And I know a lot about water. | Isso! E de água eu entendo.
g Can I tell you a joke? | Posso te contar uma piada?
e Aceite a piada, ou recuse
= No, my head hurts! | Não, minha cabeça está doendo! ~ no; not ...; later; hurts; please do not
> Okay, okay. Sleep well! | Tá bom, tá bom. Durma bem!
= Yes, please. | Sim, por favor. ~ yes; please; sure; okay; of course; tell me ...; you can
> What did the ocean say to the beach? Nothing. It just waved! | O que o mar disse pra praia? Nada, só acenou! (wave é acenar e também é onda)

@e-ja e-a2u10 Você já...? | O que você já fez na vida.
g* Have you ever been to the beach? | Você já foi à praia?
e Diga se já foi
= No, I've never been to the beach. | Não, eu nunca fui à praia. ~ no; never ...; not ...
> Really? My father lives there! | Sério? O meu pai mora lá!
= Yes, many times. | Sim, muitas vezes. ~ yes; i have; many times; a lot; once; twice; i went ...; i live ...
> The ocean is my father. He's very big. | O oceano é o meu pai. Ele é muito grande.
g* Have you ever flown? | Você já andou de avião?
e Diga se já voou
= No, I've never flown. | Não, eu nunca voei. ~ no; never ...; not ...; afraid
> It's like a cloud with chairs. | É que nem uma nuvem com cadeiras.
= Yes, I've flown twice. | Sim, voei duas vezes. ~ yes; i have ...; once; twice; times; flown; flew; plane; when ...
> Did you wave at my mother? She's a cloud. | Você deu tchau pra minha mãe? Ela é uma nuvem.
g* What's the strangest food you've ever eaten? | Qual é a comida mais estranha que você já comeu?
e Diga uma comida estranha
= I've never eaten strange food. | Eu nunca comi comida estranha. ~ never ...; no; nothing; not ...; none
> Try something new this week! | Prove alguma coisa nova esta semana!
= I've eaten sushi. | Eu já comi sushi. ~ i have eaten ...; i ate ...; eaten ...; sushi; fish; liver; shrimp; octopus; frog*; snail*; insect*; ant*; it was ...; ... soup
> Was it good? You're brave! | Estava bom? Você tem coragem!
g Have you ever won anything? | Você já ganhou alguma coisa?
e Diga se já ganhou alguma coisa
= No, I've never won anything. | Não, eu nunca ganhei nada. ~ no; never ...; not ...; nothing
> You've won my heart! | Você ganhou o meu coração!
= Yes, I've won a contest. | Sim, eu já ganhei um concurso. ~ yes; i have ...; won ...; i won ...; medal; prize; game; contest; chess; once
> A champion! Can I have your autograph? | Um campeão! Me dá um autógrafo?

@e-caminho e-a2u14 Como chegar | A Gota se perdeu na cidade.
g* Help! I'm lost. Where are you? | Socorro! Eu me perdi. Onde você está?
e Diga onde você está
= I'm at home. | Estou em casa. ~ home; my house; at ...; in ...; on ...; near ...; next to ...; here; i am ...; bed; school; work
> Lucky you! I'm on a street with a big tree. | Que sorte! Eu estou numa rua com uma árvore grande.
g* How do I get to the supermarket? | Como eu chego no supermercado?
e Explique o caminho
= Go straight and turn left. | Vá reto e vire à esquerda. ~ left
> Left... Okay, I'm turning left. | Esquerda... Certo, estou virando à esquerda.
= Turn right at the corner. | Vire à direita na esquina. ~ right
> Right... Okay! | Direita... Certo!
= Go straight. | Vá reto. ~ straight; go ...; walk ...; cross ...; follow ...; take ...; past ...; blocks
> Straight. Easy! I only go down. | Reto. Fácil! Eu só vou pra baixo.
= I don't know. | Eu não sei. ~ not know; no idea; sorry; ask ...
> Okay. I'll ask a dog. | Certo. Vou perguntar pra um cachorro.
g Now I see a bridge. Should I cross it? | Agora eu vejo uma ponte. Eu atravesso?
e Diga sim ou não
= No, don't cross the bridge. | Não, não atravesse a ponte. ~ no; not ...; stop; wait; back
> Okay! I'm waiting. | Tá! Estou esperando.
= Yes, go across the bridge. | Sim, atravesse a ponte. ~ yes; cross ...; across ...; go ...; you should; sure
> There's a river under it. Hello, uncle! | Tem um rio embaixo dela. Oi, tio!
g* I'm here! Is it far from your house? | Cheguei! É longe da sua casa?
e Diga se é longe ou perto
= No, it's near my house. | Não, é perto da minha casa. ~ no; near; close; not far; next to ...; minutes; block*
> Great! Then I'm coming for dinner. | Ótimo! Então eu vou jantar aí.
= Yes, it's very far. | Sim, é muito longe. ~ yes; far; hour*
> Then I'll take a cloud. | Então eu vou de nuvem.

@e-viagem e-a2u19 Jantar na estrada | Um restaurante de beira de estrada na Rota 66.
g Good evening! A table for two? | Boa noite! Mesa pra dois?
e Peça uma mesa
= A table for one, please. | Uma mesa pra um, por favor. ~ one; just me; alone; no
> Just one? I can sit with you! | Só um? Eu posso sentar com você!
= Yes, a table for two, please. | Sim, uma mesa pra dois, por favor. ~ yes; two; please; table ...; three; four; sure
> This way, please. By the window. | Por aqui, por favor. Perto da janela.
g* What would you like to order? | O que você gostaria de pedir?
e Peça o prato
= I'd like a steak with fries. | Eu gostaria de um bife com batata frita. ~ steak; meat; fries
> Good choice. The steak is famous here. | Boa escolha. O bife é famoso aqui.
= I'd like a salad, please. | Eu gostaria de uma salada, por favor. ~ salad; soup; vegetable*
> A salad. Very healthy! | Uma salada. Muito saudável!
= I'd like a burger, please. | Eu gostaria de um hambúrguer, por favor. ~ burger*; i would like ...; could i ...; can i ...; i will have ...; chicken; pizza; fish; pasta; sandwich*; i want ...
> Coming right up! | Já está vindo!
g* Would you like some dessert? | Você gostaria de uma sobremesa?
e Aceite ou recuse
= No, thank you. I'm full. | Não, {obrigado|obrigada}. Estou {satisfeito|satisfeita}. ~ no; full; not ...
> Are you sure? The pie is delicious. | Tem certeza? A torta é deliciosa.
= Yes, I'd like some ice cream. | Sim, eu gostaria de um sorvete. ~ yes; ice cream; cake; pie; pudding; chocolate; would like ...; sure; please; fruit
> With one spoon or two? | Com uma colher ou duas?
g Is everything okay? | Está tudo bem?
e Elogie a comida, ou reclame
= The soup is cold. | A sopa está fria. ~ cold; salty; not ... good; bad; terrible; no; problem; too ...
> I'm so sorry! I'll bring you another one. | Mil desculpas! Vou trazer outra.
= Yes, it's delicious! | Sim, está uma delícia! ~ yes; delicious; great; good; perfect; amazing; wonderful; love ...; everything ...
> I'll tell the cook! | Vou contar pro cozinheiro!
g Can I bring you anything else? | Posso trazer mais alguma coisa?
e Peça a conta
= The check, please. | A conta, por favor. ~ check; bill; pay; how much; no thank you; no; that is all
> Here you go. Don't forget the tip! | Aqui está. Não esqueça a gorjeta!
= Some water, please. | Um pouco de água, por favor. ~ water; juice; coffee; soda; napkin*; fork; knife; yes; more ...
> Right away! | É pra já!

@e-sefosse e-b1u3 Se você ganhasse na loteria | Imaginar outra vida.
g* If you won the lottery, what would you buy? | Se você ganhasse na loteria, o que você compraria?
e Diga o que você compraria
= Nothing. I'd save the money. | Nada. Eu guardaria o dinheiro. ~ nothing; save ...; bank; not ... buy
> Very smart. And very boring! | Muito inteligente. E muito chato!
= I'd buy a house for my mother. | Eu compraria uma casa pra minha mãe. ~ house; would buy ...; i would ...; car; mother; family; computer; plane; yacht; apartment; phone
> That's a beautiful answer. | Que resposta linda.
g* Would you stop working? | Você pararia de trabalhar?
e Diga se pararia
= No, I'd keep working. | Não, eu continuaria trabalhando. ~ no; keep ...; not stop; would not; continue ...
> I admire you! | Eu te admiro!
= Yes, I'd quit tomorrow! | Sim, eu largaria amanhã mesmo! ~ yes; quit; stop ...; would; of course; sure
> Ha! At least you're honest. | Ha! Pelo menos você é {sincero|sincera}.
g If you had a superpower, what would it be? | Se você tivesse um superpoder, qual seria?
e Escolha um superpoder
= I'd fly. | Eu voaria. ~ fly; flying; wings
> Come and visit my mother in the sky! | Venha visitar a minha mãe no céu!
= I'd be invisible. | Eu seria invisível. ~ invisible; invisibility
> Water is almost invisible too. High five! | Água também é quase invisível. Toca aqui!
= I'd speak every language. | Eu falaria todas as línguas. ~ language*; speak ...; read minds; mind*; time ...; strong; strength; run ...; fast; teleport*; i would ...; heal ...; superpower
> You're already working on it! | Você já está cuidando disso!
g* Where would you live if you could choose? | Onde você moraria se pudesse escolher?
e Diga onde você moraria
= I'd live on an island. | Eu moraria numa ilha. ~ island; beach; sea; ocean
> Water on every side. Paradise! | Água por todos os lados. O paraíso!
= I'd stay here. I like my city. | Eu ficaria aqui. Eu gosto da minha cidade. ~ here; stay ...; my city; same place; brazil; home
> Home is home. | Casa é casa.
= I'd live in California. | Eu moraria na Califórnia. ~ would live ...; in ...; california; new york; europe; japan; canada; united states; london; paris; i would ...; mountain*
> Send me a postcard! | Me mande um postal!

@e-misterio e-b1u10 Quem comeu o bolo? | A Gota é a detetive e você é a testemunha.
g Good evening. I'm Detective Gota. Somebody ate the cake. Where were you last night? | Boa noite. Eu sou a detetive Gota. Alguém comeu o bolo. Onde você estava ontem à noite?
e Diga onde você estava
= I was at home, sleeping. | Eu estava em casa, dormindo. ~ home; sleeping; asleep; bed; my room; i was ...; was ...; at ...; watching ...; studying ...; working
> Interesting. Very interesting. | Interessante. Muito interessante.
g* There's chocolate on your shirt. Can you explain that? | Tem chocolate na sua camisa. Você pode explicar isso?
e Invente uma desculpa, ou confesse
= Okay, I did it. I ate the cake. | Tá bom, fui eu. Eu comi o bolo. ~ i did it; i ate ...; it was me; sorry; guilty; i confess
> I knew it! But was it good? | Eu sabia! Mas estava bom?
= It must be coffee. | Deve ser café. ~ must be ...; coffee; it is not ...; not chocolate; paint; dirt; old; might be ...; it can not ...
> Coffee? It smells like chocolate. | Café? Tem cheiro de chocolate.
= It wasn't me! | Não fui eu! ~ not me; was not ...; innocent; not ... eat; no; not know
> That's what they all say. | É o que todos dizem.
g Look, there are small footprints on the floor. Who do you think it was? | Olhe, tem pegadas pequenas no chão. Quem você acha que foi?
e Dê o seu palpite
= It must be the cat. | Só pode ser o gato. ~ cat; dog; mouse; rat; animal
> The cat? The cat can't open the fridge! | O gato? O gato não consegue abrir a geladeira!
= It must be {my sister|my brother}. | Só pode ser {a minha irmã|o meu irmão}. ~ sister; brother; must be ...; might be ...; mother; father; baby; kid; child; you; gota; someone; i think ...
> A family crime. The worst kind! | Um crime em família. O pior tipo!
= I have no idea. | Não faço ideia. ~ no idea; not know; nobody; no one
> A mystery, then. I love mysteries. | Um mistério, então. Eu amo mistérios.
g* The case is closed. Should we buy another cake? | Caso encerrado. A gente compra outro bolo?
e Responda à detetive
= No, that's enough cake. | Não, chega de bolo. ~ no; enough; not ...; diet
> You're no fun! | Você não tem graça!
= Yes, a bigger one! | Sim, um maior! ~ yes; bigger; of course; sure; chocolate; let us ...; please; okay; should
> And this time, I'm hiding it. | E desta vez eu escondo.

@e-filme e-b1u12 Tão bom assim? | Falar de filme e de série.
g* What's the best movie you've ever seen? | Qual é o melhor filme que você já viu?
e Diga o nome do filme
= I don't know. I like a lot of movies. | Não sei. Eu gosto de muitos filmes. ~ not know; many; a lot of ...; hard to say; no idea
> That's okay. It's a hard question. | Tudo bem. É uma pergunta difícil.
= The best movie is Cars. | O melhor filme é Carros. ~ ... is ...; it is ...; the ...; movie ...; i think ...; i like ...; i love ...; cars; harry potter; avengers; titanic; interstellar; avatar
> Oh, I love that one! | Ah, eu amo esse!
g What is it about? | É sobre o quê?
e Conte do que se trata
= It's about a car that gets lost. | É sobre um carro que se perde. ~ about ...; it is ...; a man ...; a woman ...; a boy ...; a girl ...; there is ...; who ...; that ...; story ...
> Say no more! I want to watch it. | Não diga mais nada! Eu quero ver.
g* Was it so sad that you cried? | Foi tão triste que você chorou?
e Diga se chorou
= No, I never cry. | Não, eu nunca choro. ~ no; never; not ...; happy; funny
> Never? I'm made of tears! | Nunca? Eu sou feita de lágrima!
= Yes, it was so sad! | Sim, foi tão triste! ~ yes; so sad; cried; a little; i did; sad
> A tear is just a small drop. Hello, cousin! | Lágrima é só uma gotinha. Oi, prima!
g* What do you think: is the movie better than the book? | O que você acha: o filme é melhor que o livro?
e Dê a sua opinião
= The book is always better. | O livro é sempre melhor. ~ book ...; reading; no; not ...
> I agree. But don't read near me. I'm wet. | Concordo. Mas não leia perto de mim. Eu molho.
= The movie is better. | O filme é melhor. ~ movie ...; yes; watching; faster
> Two hours instead of two weeks. I get it. | Duas horas em vez de duas semanas. Eu entendo.
= It depends. | Depende. ~ depends; both; sometimes; not know; same
> The perfect answer to everything. | A resposta perfeita pra tudo.

@e-entrevista e-b1u17 Entrevista de emprego | A Gota é a chefe e está muito séria.
g Good morning. Please, have a seat. Tell me about yourself. | Bom dia. Sente-se, por favor. Fale um pouco de você.
e Apresente-se como numa entrevista
= I'm {Enio|Anna}. I'm a hard worker and I learn fast. | Eu sou {o Enio|a Anna}. Eu me esforço e aprendo rápido. ~ i am ...; my name ...; i have ...; i work ...; i like ...; i study ...; years ...
> I see. Very good. | Entendo. Muito bem.
g* What's your greatest strength? | Qual é a sua maior qualidade?
e Diga uma qualidade
= I'm organized and patient. | Eu sou {organizado|organizada} e paciente. ~ i am ...; organized; patient; good at ...; fast; learn ...; my ... strength ...; honest; creative; responsible; i can ...; team; hard ...; never ...
> We need that here. Look at this desk! | A gente precisa disso aqui. Olhe esta mesa!
g* And your greatest weakness? | E o seu maior defeito?
e Seja {sincero|sincera}, ou {esperto|esperta}
= I don't have any weaknesses. | Eu não tenho nenhum defeito. ~ not have ...; no weakness*; none; nothing; perfect
> Hmm. Is modesty one of them? | Hum. A modéstia é um deles?
= Sometimes I'm late. | Às vezes eu me atraso. ~ late; i am ... not ...; sometimes ...; i am ...; too ...; shy; lazy; forget ...; nervous; my ... weakness ...; english; sleep*; talk ...
> Thank you for being honest. | Obrigada pela sinceridade.
g Are you used to working at night? | Você está {acostumado|acostumada} a trabalhar à noite?
e Diga se está {acostumado|acostumada}
= No, but I can get used to it. | Não, mas eu posso me acostumar. ~ no; get used to ...; not used ...; not ...
> Good attitude. | Boa atitude.
= Yes, I'm used to it. | Sim, estou {acostumado|acostumada}. ~ yes; used to ...; i am; no problem; sure
> Excellent. Water never sleeps. | Excelente. A água nunca dorme.
g* How much would you like to earn? | Quanto você gostaria de ganhar?
e Diga um valor, ou desconverse
= It depends on the job. | Depende do trabalho. ~ depends ...; not know; what do you ...; how much ...; fair; negotiable; enough
> A diplomat! I like it. | Um diplomata! Gostei.
= A thousand dollars a week. | Mil dólares por semana. ~ dollar*; thousand; hundred; million; a lot; month; week; hour
> Would you accept a thousand drops? | Você aceitaria mil gotas?
g Congratulations! You're hired! | Parabéns! {Contratado|Contratada}!
e Agradeça
= Thank you! When do I start? | {Obrigado|Obrigada}! Quando eu começo? ~ thank ...; thanks; when ...; great; wow; amazing; happy; yes
> Yesterday. Hurry up! | Ontem. Corra!

@e-reclamar e-b2u5 Reclamação no hotel | O chuveiro não funciona e você liga pra recepção.
g Front desk, good evening. How may I help you? | Recepção, boa noite. Como posso ajudar?
e Diga qual é o problema
= Hi. The shower isn't working. | Oi. O chuveiro não está funcionando. ~ shower ...; not work*; broken; no hot water; hot water; cold water; not ... hot; problem ...; leak*; bathroom ...
> I'm so sorry. Is there no water, or no hot water? | Sinto muito. Está sem água, ou sem água quente?
g So, what exactly is happening? | Então, o que exatamente está acontecendo?
e Explique melhor
= There's no water at all. | Não sai água nenhuma. ~ no water ...; not ... water; nothing; at all; dry
> No water? That's a tragedy! | Sem água? Que tragédia!
= The water is freezing. | A água está gelada. ~ freezing; cold; not ... hot; no hot ...; ice
> Freezing! My poor cousins. | Gelada! Coitadas das minhas primas.
= The shower is leaking. | O chuveiro está vazando. ~ leak*; dripping; floor ...; wet; everywhere; water ...
> Oh dear. Don't slip! | Minha nossa. Não escorregue!
g* We can have it fixed tomorrow morning. Is that all right? | Podemos mandar consertar amanhã de manhã. Tudo bem?
e Aceite, ou exija hoje
= No, I need it fixed today. | Não, eu preciso que consertem hoje. ~ no; today; now; tonight; not ... wait; need ...; unacceptable; right now; another room; not ...
> I understand. We'll send someone right away. | Entendo. Vamos mandar alguém agora mesmo.
= Tomorrow is fine. | Amanhã está bom. ~ fine; okay; yes; all right; tomorrow; no problem; sure; thank ...
> Thank you for your patience. | Obrigada pela paciência.
g* Would you like to change rooms in the meantime? | Você gostaria de trocar de quarto enquanto isso?
e Responda à recepção
= No, I'd rather stay here. | Não, prefiro ficar aqui. ~ no; stay ...; rather ...; not ...; wait
> Of course. Free breakfast for you tomorrow! | Claro. Café da manhã de graça pra você amanhã!
= Yes, please. That would be great. | Sim, por favor. Seria ótimo. ~ yes; please; great; sure; change ...; would ...; okay
> Room 366, with a view of the river. | Quarto 366, com vista pro rio.

@e-opiniao e-b2u9 Concordo, discordo | Um debate sobre celular na escola.
g* Some schools have banned phones. Do you agree with that? | Algumas escolas proibiram o celular. Você concorda com isso?
e Dê a sua opinião
= No, I disagree. Phones can be useful in class. | Não, discordo. O celular pode ser útil na aula. ~ no; disagree; not agree; useful; should not ...; against ...; not ...
> Useful? For math, or for videos? | Útil? Pra matemática ou pra vídeo?
= Yes, I agree. Phones are a distraction. | Sim, concordo. O celular distrai. ~ yes; agree; distract*; ban*; should ...; good idea; in favor
> So you'd leave yours at home? | Então você deixaria o seu em casa?
= It depends on the age. | Depende da idade. ~ depends ...; both ...; on the one hand ...; age; some...; partly
> A balanced answer. Go on! | Uma resposta equilibrada. Continue!
g However, students used to learn without phones, right? | Mas os alunos aprendiam sem celular, não é?
e Responda ao argumento dela
= That's true, but the world has changed. | É verdade, mas o mundo mudou. ~ changed; but ...; true ...; world ...; today ...; different; now ...; however ...; although ...; nowadays ...
> Good point. Even glasses have apps now. | Bom argumento. Hoje até copo tem aplicativo.
= Exactly. They paid more attention. | Exatamente. Eles prestavam mais atenção. ~ exactly; attention; right; yes; better; agree; of course; more ...; without ...
> And they looked at the window more. I liked that. | E olhavam mais pela janela. Eu gostava disso.
g* What would be a fair rule, then? | Qual seria uma regra justa, então?
e Proponha uma regra
= Phones should be allowed only during breaks. | O celular deveria ser permitido só no intervalo. ~ break*; only ...; allowed ...; should ...; recess; lunch; after class; turned off; silent; teacher*; bag*; rule ...; when ...
> That sounds reasonable. I'd vote for it. | Parece razoável. Eu votaria nisso.
g Has anyone ever changed your mind in a debate? | Alguém já te fez mudar de ideia num debate?
e Diga se já mudou de ideia
= No, never. | Não, nunca. ~ no; never; not ...
> Never? Be careful: ice breaks, water adapts. | Nunca? Cuidado: gelo quebra, água se adapta.
= Yes, it happens a lot. | Sim, acontece muito. ~ yes; sometimes; a lot; once; many times; happens; of course; my ...
> That's a sign of intelligence. | É sinal de inteligência.

@e-historia e-b2u11 Conte uma história | Ela quer ouvir uma história sua.
g* It's a cold night, we have a campfire, and I want a story. Where does it begin? | É uma noite fria, temos uma fogueira e eu quero uma história. Onde ela começa?
e Comece a história: onde e quando
= It was a dark night in the desert. | Era uma noite escura no deserto. ~ it was ...; once ...; there was ...; there were ...; one day ...; one night ...; in ...; when ...; last ...; a long time ago; years ago ...; i was ...
> I already have goosebumps, and I don't have skin! | Já estou arrepiada, e olha que eu não tenho pele!
g And who was there? | E quem estava lá?
e Diga quem é o personagem
= A stranger was walking along the road. | Um desconhecido vinha andando pela estrada. ~ a ... man; a ... woman; stranger; a ... boy; a ... girl; i was ...; there was ...; was ...; my ...; nobody; a dog; a coyote; were ...; two ...; an old ...
> A stranger! At that hour? | Um desconhecido! A essa hora?
g* What happened then? | E aí, o que aconteceu?
e Conte o que aconteceu de repente
= Suddenly, he heard a strange noise. | De repente ele ouviu um barulho estranho. ~ suddenly ...; heard ...; saw ...; then ...; noise; appeared; the car ...; he ...; she ...; i ...; they ...; something ...; someone ...
> Don't stop now! | Não pare agora!
g And how does it end? | E como termina?
e Dê um fim pra história
= It was only a hungry cat. | Era só um gato com fome. ~ only ...; just ...; it was ...; he ...; she ...; i ...; they ...; in the end ...; finally ...; happily ...; the end; and ...; nobody ...
> What a story! You should write a book. | Que história! Você devia escrever um livro.

@e-papo e-c1u10 Papo de americano | Do jeito que se fala na rua, com gonna e wanna.
g* Hey, what's up? | E aí, beleza?
e Responda de um jeito solto
= Not much. Just chilling. | Nada de mais. Só de boa. ~ not much; nothing much; nothing; chill*; just ...; same old ...; hanging out; the usual
> Same here, dude. | Eu também, cara.
= I'm good, how about you? | Tô de boa, e você? ~ good; fine; great; how about you; and you; hey; all right; okay; awesome
> Can't complain! | Não posso reclamar!
g Wanna grab something to eat? | Quer pegar alguma coisa pra comer?
e Aceite, ou dê uma desculpa
= Nah, I'm not hungry. | Que nada, tô sem fome. ~ nah; no; not ...; already ate; can not ...; busy; maybe later; pass
> More for me, then. | Então sobra mais pra mim.
= Sure, I'm starving! | Bora, tô {morto|morta} de fome! ~ sure; yes; starving; hungry; let us ...; sounds ...; okay; absolutely; of course; why not; awesome; totally
> Awesome! I know a place. | Massa! Eu conheço um lugar.
g* I gotta tell you something. I kinda broke your cup. | Tenho que te contar uma coisa. Eu meio que quebrei a sua xícara.
e Perdoe, ou fique bravo
= Are you kidding me? | Você tá de brincadeira? ~ kidding; what; serious*; angry; mad; no way; oh no; why ...; how ...; not okay; again; really
> My bad! I'm gonna buy you a new one. | Foi mal! Vou te comprar uma nova.
= No worries, it was old anyway. | Relaxa, era velha mesmo. ~ no worries; no problem; not worry; okay; fine; old; whatever; all right; it happens; no big deal; cool; not ... matter
> You're the best! | Você é demais!
g So, whaddaya wanna do this weekend? | Então, o que você quer fazer neste fim de semana?
e Combine um programa
= I dunno. Let's just hang out. | Sei lá. Vamos só ficar de boa. ~ not know; hang out; nothing; whatever; stay ...; up to you; chill
> Sounds like a plan. | Fechado.
= I'm gonna watch a movie. Wanna come? | Vou ver um filme. Quer ir? ~ going to ...; want to ...; let us ...; movie*; we could ...; beach; play ...; maybe ...; how about ...
> For real? Count me in! | Sério? Tô dentro!

@e-futuro e-c1u15 A inteligência artificial | Debate de verdade, com argumento.
g* Let's debate. Will artificial intelligence replace teachers? | Vamos debater. A inteligência artificial vai substituir os professores?
e Tome uma posição
= No, I don't think so. A teacher understands people. | Não, acho que não. O professor entende gente. ~ no; not think ...; never; will not ...; not ... replace; impossible; doubt ...; unlikely; disagree
> Strong argument. Hard to beat. | Argumento forte. Difícil de rebater.
= To some extent, yes. | Até certo ponto, sim. ~ some extent ...; partly; yes; already ...; maybe ...; might ...; probably ...; will ...; some ...; agree; soon
> That's a bold claim. And who would teach us to think? | Afirmação ousada. E quem nos ensinaria a pensar?
g Some people say it only repeats what it has read. How would you respond? | Tem gente que diz que ela só repete o que leu. O que você responderia?
e Responda com um argumento
= So do many people. | Muita gente também. ~ people ...; so do ...; humans ...; we ...; everyone ...; so ...; us
> Ha! That was subtle. | Ha! Essa foi sutil.
= That may be true, but it's still useful. | Pode ser verdade, mas ainda assim é útil. ~ true ...; but ...; useful ...; however ...; still ...; agree ...; disagree; not ...; although ...; it depends ...; that is ...; tool
> You sound like a diplomat. | Você fala como diplomata.
g* What should schools teach, then, that a machine can't? | E o que a escola deveria ensinar que a máquina não ensina?
e Diga o que importa ensinar
= They should teach kindness and courage. | Deveria ensinar bondade e coragem. ~ kindness; courage; critical ...; think*; creativ*; respect; empathy; friend*; how to ...; should ...; values; teamwork; communication; listen*; people ...; doubt; questions
> And a little patience. Rivers know that. | E um pouco de paciência. Os rios sabem disso.
g In other words, how would you sum it up in one sentence? | Em outras palavras, como você resumiria numa frase só?
e Resuma a sua ideia
= In short, machines help us, but they don't replace us. | Em resumo, as máquinas nos ajudam, mas não nos substituem. ~ in short ...; in other words ...; basically ...; machines ...; technology ...; help* ...; it is ...; people ...; we ...; a tool ...; at the end of the day ...; long story short ...; teachers ...; to sum up ...
> Bravo! You belong in the newspaper. | Bravo! Você merece sair no jornal.
`;
