// Frase traduzida: o erro que nasce de traduzir do português palavra por palavra. A pessoa conserta.
// @id  parada em que abre  título
// frase errada | frase certa | português | por quê | outras certas (separadas por ;)
export const TRADUZIDO = `
@estar e-a1u3 Ter e estar
I have 15 years. | I am 15 years old. | Eu tenho 15 anos. | Em inglês você é a idade, não tem a idade. | I am 15.
She has 30 years. | She is 30 years old. | Ela tem 30 anos. | Idade é com be: she is 30. | She is 30.
I have hungry. | I am hungry. | Estou com fome. | Hungry é "faminto", então vai com be.
I am with cold. | I am cold. | Estou com frio. | "Com frio" vira só cold, com be.
You have reason. | You are right. | Você tem razão. | Ter razão é be right, "estar certo".
He is with fear. | He is afraid. | Ele está com medo. | Afraid já é "com medo". | He is scared.
I am with thirst. | I am thirsty. | Estou com sede. | Thirsty já é "com sede".

@falta e-a1u5 Falta alguém na frase
Is my brother. | He is my brother. | É meu irmão. | Toda frase em inglês precisa de alguém antes do verbo.
Is a book. | It is a book. | É um livro. | Pra coisa, quem entra antes do verbo é it.
Is very good! | It is very good! | É muito bom! | Em português o verbo começa sozinho. Em inglês não.
Are my friends. | They are my friends. | São meus amigos. | "São" sozinho não diz quem. They diz.
Yes, is. | Yes, it is. | É, sim. | Até na resposta curta falta alguém: it.

@pergunta e-a1u8 Negar e perguntar
I no like fish. | I do not like fish. | Não gosto de peixe. | Quem nega é do not. No não vai antes de verbo.
You like coffee? | Do you like coffee? | Você gosta de café? | A pergunta precisa do Do na frente. Só a voz subindo não basta.
You are happy? | Are you happy? | Você está feliz? | Com be, o verbo pula pra frente de quem faz.
Where you live? | Where do you live? | Onde você mora? | Depois de where vem o do, e só então you.
What you want? | What do you want? | O que você quer? | Falta o do entre what e you.

@ele e-a1u10 Ele, ela e o -s
She work here. | She works here. | Ela trabalha aqui. | Com he, she e it o verbo ganha -s.
He don't like milk. | He does not like milk. | Ele não gosta de leite. | Com he é does not. | He doesn't like milk.
Does she works here? | Does she work here? | Ela trabalha aqui? | O -s já está no does. O verbo volta ao puro.
My mother have a car. | My mother has a car. | Minha mãe tem um carro. | My mother é she, então have vira has.
What means this? | What does this mean? | O que isso quer dizer? | A pergunta precisa do does, e o verbo vai pro fim.
Everybody like pizza. | Everybody likes pizza. | Todo mundo gosta de pizza. | Everybody parece muita gente, mas vale por um: likes.

@nomes e-a1u13 Um, mais de um, nenhum
Have a problem here. | There is a problem here. | Tem um problema aqui. | "Tem" de existir é there is, não have.
I need an information. | I need some information. | Preciso de uma informação. | Information não se conta em inglês: nada de an, nada de -s.
The people is nice. | The people are nice. | As pessoas são legais. | People já é mais de um: are.
I have two childs. | I have two children. | Tenho dois filhos. | O plural de child não segue a regra: children.
This cars are new. | These cars are new. | Estes carros são novos. | Com mais de um, this vira these.
I like cars reds. | I like red cars. | Gosto de carros vermelhos. | O adjetivo vem antes e nunca ganha -s.
My hairs are long. | My hair is long. | Meu cabelo é comprido. | Hair é o cabelo todo, no singular.

@dono e-a1u15 De quem é, e o artigo
The house of my mother is big. | My mother's house is big. | A casa da minha mãe é grande. | Primeiro o dono, com 's, depois a coisa.
I am engineer. | I am an engineer. | Sou engenheiro. | Profissão pede a ou an.
She is a honest woman. | She is an honest woman. | Ela é uma mulher honesta. | O H de honest é mudo, então o som é de vogal: an.
The Brazil is beautiful. | Brazil is beautiful. | O Brasil é lindo. | Nome de país vai sem the, menos the United States e poucos outros.
I love the music. | I love music. | Eu amo música. | Falando de tudo, em geral, não tem the.
He is a friend of me. | He is a friend of mine. | Ele é um amigo meu. | Depois de of vem mine: "um dos meus". | He is my friend.

@tempo e-a1u20 Hora, tempo e clima
Is raining. | It is raining. | Está chovendo. | Chuva também precisa de it antes do verbo.
Is late. | It is late. | Está tarde. | Hora e tempo pedem it.
What hours are? | What time is it? | Que horas são? | A pergunta da hora é uma só: What time is it?
Today is making cold. | It is cold today. | Hoje está fazendo frio. | O clima vai com it is, não com make. | Today it is cold.
I study in Mondays. | I study on Mondays. | Estudo às segundas. | Dia da semana pede on.
The class is in seven. | The class is at seven. | A aula é às sete. | Hora pede at.
I was born in May 3rd. | I was born on May 3rd. | Nasci no dia 3 de maio. | Mês sozinho é in May. Com o dia, on May 3rd.

@passado e-a1u24 O que já passou
I didn't went. | I did not go. | Eu não fui. | O did já mostra o passado. O verbo volta ao puro. | I didn't go.
Did you saw that? | Did you see that? | Você viu aquilo? | Só um dos dois fica no passado: did.
Yesterday I go to school. | Yesterday I went to school. | Ontem eu fui pra escola. | Com yesterday o verbo vai pro passado: went. | I went to school yesterday.
I was go to the beach. | I went to the beach. | Eu fui à praia. | "Fui" de ir é went. Was é o "fui" de ser.
She buyed a car. | She bought a car. | Ela comprou um carro. | Buy não segue a regra: buy, bought, bought.
I made 15 years. | I turned 15. | Fiz 15 anos. | Fazer aniversário é turn: turn 15.
She stayed sad. | She got sad. | Ela ficou triste. | "Ficar" de mudar é get. Stay é ficar no lugar. | She became sad.

@comparar e-a2u3 Comparar
She is more tall than me. | She is taller than me. | Ela é mais alta que eu. | Palavra curta ganha -er. More é pra palavra comprida.
This is more good. | This is better. | Isto é melhor. | Good vira better, igual a "bom" que vira "melhor".
He is the most tall. | He is the tallest. | Ele é o mais alto. | Palavra curta ganha -est.
I am older that you. | I am older than you. | Sou mais velho que você. | O "que" da comparação é than.
It is the more expensive hotel. | It is the most expensive hotel. | É o hotel mais caro. | O campeão do grupo é the most.

@duplas e-a2u7 Verbo e preposição
I like of music. | I like music. | Eu gosto de música. | "Gostar de" perde o "de": like já basta.
It depends of you. | It depends on you. | Depende de você. | Depend anda com on.
I listen music. | I listen to music. | Eu ouço música. | Listen precisa do to.
She is married with Leo. | She is married to Leo. | Ela é casada com o Leo. | Casado com é married to.
I think in you. | I think about you. | Eu penso em você. | Pensar em é think about.
I arrived in home. | I arrived home. | Cheguei em casa. | Home não quer preposição: go home, arrive home. | I got home.
He asked to me. | He asked me. | Ele me perguntou. | Ask vai direto na pessoa, sem to.
I am in the bus. | I am on the bus. | Estou no ônibus. | Ônibus, trem e avião pedem on. Carro pede in.
She explained me the plan. | She explained the plan to me. | Ela me explicou o plano. | Explain primeiro a coisa, depois to me.
He said me the truth. | He told me the truth. | Ele me disse a verdade. | Com a pessoa logo depois é tell.

@ordem e-a2u9 Cada coisa no lugar
I like very much coffee. | I like coffee very much. | Gosto muito de café. | Nada entra entre o verbo e a coisa. Very much vai pro fim.
Always I eat here. | I always eat here. | Eu sempre como aqui. | Always fica entre quem faz e o verbo.
I go to school by foot. | I walk to school. | Eu vou a pé pra escola. | Ir a pé é walk. | I go to school on foot.
I don't know where is he. | I don't know where he is. | Não sei onde ele está. | Pergunta dentro de outra frase perde a cara de pergunta.
Speaks you English? | Do you speak English? | Você fala inglês? | Quem vai pra frente é do, nunca o verbo comum.
She has a car blue. | She has a blue car. | Ela tem um carro azul. | A cor vem antes da coisa.

@desde e-a2u12 Há quanto tempo
I live here since 2 years. | I have lived here for 2 years. | Moro aqui há 2 anos. | Começou no passado e ainda vale: have lived. E duração pede for. | I have been living here for 2 years.
I am here since Monday. | I have been here since Monday. | Estou aqui desde segunda. | O que dura até hoje pede have been.
I have seen him yesterday. | I saw him yesterday. | Eu o vi ontem. | Disse quando? Então é passado comum: saw.
I know her for ten years. | I have known her for ten years. | Conheço ela há dez anos. | Know não ganha -ing, mas ganha have: have known.
It is the first time I come here. | It is the first time I have come here. | É a primeira vez que venho aqui. | Depois de the first time vem have + particípio. | It is my first time here.

@palavras e-a2u15 A palavra certa
I lost the bus. | I missed the bus. | Perdi o ônibus. | Perder o ônibus é miss. Lose é perder uma coisa.
Can I make a question? | Can I ask a question? | Posso fazer uma pergunta? | Pergunta se faz com ask.
I want to take a coffee. | I want to have a coffee. | Quero tomar um café. | Tomar café é have, ou drink. | I want to drink a coffee.
She wins a lot of money. | She makes a lot of money. | Ela ganha muito dinheiro. | Ganhar salário é make ou earn. Win é ganhar jogo. | She earns a lot of money.
The party was very funny. | The party was very fun. | A festa foi muito divertida. | Funny faz rir. Fun é divertido.
I am boring at home. | I am bored at home. | Estou entediado em casa. | Bored é como você está. Boring é o que dá tédio.
I knew her in 2010. | I met her in 2010. | Eu a conheci em 2010. | Conhecer pela primeira vez é meet. Know é já conhecer.
I passed my vacation in Texas. | I spent my vacation in Texas. | Passei as férias no Texas. | Passar o tempo é spend.

@to e-b1u13 To, -ing ou nada
I want that you go. | I want you to go. | Quero que você vá. | Want não aceita that: é want + pessoa + to.
I can to swim. | I can swim. | Eu sei nadar. | Depois de can o verbo vem puro, sem to.
I must to go. | I must go. | Eu tenho que ir. | Must é igual a can: sem to depois. | I have to go.
Thanks for come. | Thanks for coming. | Obrigado por vir. | Depois de preposição o verbo ganha -ing.
I went there for to see him. | I went there to see him. | Fui lá pra vê-lo. | O "pra" de finalidade é só to.
I look forward to see you. | I look forward to seeing you. | Estou ansioso pra te ver. | Este to é preposição, então o verbo ganha -ing.
She stopped to cry. | She stopped crying. | Ela parou de chorar. | Parar de fazer é stop + -ing. Stop to é parar pra fazer outra coisa.
Before to eat, I wash my hands. | Before eating, I wash my hands. | Antes de comer, lavo as mãos. | Depois de before o verbo ganha -ing. | I wash my hands before eating.

@concordo e-b1u18 Na conversa
I am agree with you. | I agree with you. | Concordo com você. | Agree já é o verbo "concordar". Não precisa de am.
How do you call this? | What do you call this? | Como se chama isto? | Quem pergunta o nome da coisa usa what. | What is this called?
I am very interesting in art. | I am very interested in art. | Tenho muito interesse em arte. | Interested é quem sente. Interesting é o que desperta interesse.
Good night, nice to meet you! | Good evening, nice to meet you! | Boa noite, prazer! | Chegando, é good evening. Good night é só pra despedir.
If I will have time, I will call. | If I have time, I will call. | Se eu tiver tempo, eu ligo. | Depois de if não vai will. | I will call if I have time.
I suggest you to rest. | I suggest you rest. | Sugiro que você descanse. | Suggest não aceita to. | I suggest that you rest.

@fino e-b2u16 Erros de quem já fala bem
I have a doubt. | I have a question. | Tenho uma dúvida. | Doubt é desconfiança. Dúvida de aula é question.
He denied to help. | He refused to help. | Ele se negou a ajudar. | Negar-se a fazer é refuse to. Deny é negar que fez.
I would like that you came. | I would like you to come. | Gostaria que você viesse. | Would like também pede pessoa + to.
She is responsible of the project. | She is responsible for the project. | Ela é responsável pelo projeto. | Responsible anda com for.
We discussed about the plan. | We discussed the plan. | Discutimos o plano. | Discuss já é "falar sobre": sem about.
The most part of people agree. | Most people agree. | A maior parte das pessoas concorda. | "A maior parte das" vira só most.
In my point of view, it is right. | From my point of view, it is right. | Do meu ponto de vista, está certo. | O ponto de vista é o lugar de onde se olha: from. | In my opinion, it is right.
`;
