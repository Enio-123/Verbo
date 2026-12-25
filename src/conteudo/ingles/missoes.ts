// As missões do dia a dia em inglês, em cenário americano. O formato está explicado em ../missoes.ts.
// Cada erro é um que brasileiro comete de verdade: soap por soup, recipe por prescription, I like por I'd like.
// A linha = traz outros jeitos certos de dizer a mesma coisa. Com ^ na frente, só vale se a resposta inteira for aquilo.
export const MISSOES_EN = `
@e-mercado1 e-a1u11 mercado | Pão, leite e ovos | Você precisa de pão, leite e ovos. Só isso.
n Hello! What do you need? | Olá! Do que você precisa?
q Peça pão
+ I need some bread, please. | Eu preciso de pão, por favor. => pão
= Some bread, please. ; Can I have some bread, please? ; Can I get some bread? ; I'd like some bread, please. ; I want some bread, please. ; I'm looking for bread. ; Just bread, please.
- I need some pans, please. => panelas :: Pans? Okay. Big or small? | Panelas? Certo. Grandes ou pequenas? :: pan é panela. Pão é bread. :: No, not pans. Bread, please. | Não, panela não. Pão, por favor.
- I need a beard, please. => uma barba :: A beard? You need a barber! | Uma barba? Você precisa de um barbeiro! :: beard é barba. Pão é bread: o R vem logo depois do B. :: Sorry! Bread, not a beard. | Desculpe! Pão, não uma barba.
n Okay. What else? | Certo. O que mais?
q Peça leite
+ Some milk, please. | Leite, por favor. => leite
= I need milk. ; I also need some milk. ; Can I have some milk, please? ; And milk, please. ; I'd like some milk, please. ; I want some milk, please.
- Some honey, please. => mel :: Here's the honey, honey! | Aqui está o mel, meu bem! :: honey é mel, e também "meu bem". Leite é milk. :: No honey, thanks. I need milk. | Mel não, {obrigado|obrigada}. Eu preciso de leite.
- Some butter, please. => manteiga :: Butter. Here you go. | Manteiga. Aqui está. :: butter é manteiga. Leite é milk. :: Sorry, not butter. Milk, please. | Desculpe, manteiga não. Leite, por favor.
n Is that all? | É só isso?
q Falta uma coisa: ovos
+ And some eggs, please. | E ovos, por favor. => ovos
= No, I need some eggs too. ; Eggs, please. ; Can I have some eggs, please? ; I also need eggs. ; I'd like some eggs too. ; No, one more thing: eggs. ; I forgot the eggs. ; ^ No, eggs too.
- And some legs, please. => coxas de frango :: Chicken legs? Here, four chicken legs. | Coxas de frango? Aqui, quatro coxas. :: legs são pernas. Ovos são eggs, sem o L na frente. :: No, not legs. Eggs, please. | Não, pernas não. Ovos, por favor.
- Yes, that's all. Thank you! => nada :: Okay. Only bread and milk. | Certo. Só pão e leite. :: Você disse que era só isso e ficou sem os ovos. :: Wait! Some eggs too, please. | Espere! Ovos também, por favor.
n That's twelve dollars. | São doze dólares.
q Pague e agradeça
+ Here's twelve dollars. Thank you! | Aqui estão doze dólares. {Obrigado|Obrigada}! => pago
= Here you go. Thank you! ; Here you are. Thanks! ; Twelve dollars. Here. Thank you. ; ^ Here it is. Thanks.
- Here's two dollars. Thank you! => faltou dinheiro :: That's two. I need twelve! | Isso são dois. São doze! :: two é dois. Doze é twelve. :: Oh, sorry! Here's twelve dollars. | Ah, desculpe! Aqui estão doze dólares.
v Thank you! Have a nice day! | Obrigada! Tenha um bom dia!

@e-cafe1 e-a1u19 cafe | Um café pra levar | Você quer um café pequeno sem açúcar e uma fatia de bolo, pra levar.
n Hi! What can I get you? | Oi! O que vai querer?
q Peça um café pequeno
+ A small coffee, please. | Um café pequeno, por favor. => café pequeno
= I'd like a small coffee, please. ; Can I get a small coffee, please? ; Can I have a small coffee? ; I want a small coffee, please. ; One small coffee, please. ; I'll have a small coffee. ; Could I have a small cup of coffee?
- A little coffee, please. => um golinho :: Just a little? Okay, one spoon of coffee. | Só um pouquinho? Certo, uma colher de café. :: a little coffee é "um pouquinho de café". O tamanho do copo é small. :: Sorry, a small cup of coffee. | Desculpe, um copo pequeno de café.
- A small cough, please. => uma tosse :: A cough? Are you sick? | Uma tosse? Você está doente? :: cough (CÓF) é tosse. Café é coffee, com duas batidas: CÓ-fi. :: No, no! A coffee, please. | Não, não! Um café, por favor.
n Do you want sugar? | Você quer açúcar?
q Diga que é sem açúcar
+ No sugar, please. | Sem açúcar, por favor. => sem açúcar
= Without sugar, please. ; I don't want sugar. ; I don't want any sugar. ; ^ No, thanks. ; ^ No, thank you. ; ^ No. ; ^ No, I don't.
- Some sugar, please. => com açúcar :: Okay. Two sugars? | Certo. Dois sachês? :: some é "um pouco de". Sem é no: no sugar. :: No, thanks. No sugar. | Não, {obrigado|obrigada}. Sem açúcar.
- More sugar, please. => açúcar demais :: More? Okay, five sugars! | Mais? Certo, cinco sachês! :: more é mais. Sem é no: no sugar. :: No! No sugar, please. | Não! Sem açúcar, por favor.
n Anything to eat? | Alguma coisa pra comer?
q Peça uma fatia de bolo de chocolate
+ A piece of chocolate cake, please. | Uma fatia de bolo de chocolate, por favor. => uma fatia de bolo
= A slice of chocolate cake, please. ; I'd like a piece of chocolate cake. ; Can I have a piece of chocolate cake, please? ; Can I get a slice of chocolate cake? ; One piece of chocolate cake. ; I'll have a slice of chocolate cake. ; ^ Yes, a piece of cake, please. ; I want a piece of chocolate cake.
- A chocolate cake, please. => o bolo inteiro :: The whole cake? Wow! That's forty dollars. | O bolo inteiro? Uau! São quarenta dólares. :: a chocolate cake é o bolo inteiro. A fatia é a piece of cake. :: No, just one piece. | Não, só uma fatia.
- A piece of chicken cake, please. => bolo de frango :: Chicken cake? We don't have that. | Bolo de frango? Isso a gente não tem. :: chicken é frango. Chocolate se escreve igual ao nosso. :: Sorry, chocolate cake! | Desculpe, bolo de chocolate!
n For here or to go? | É pra comer aqui ou pra levar?
q Diga que é pra levar
+ To go, please. | Pra levar, por favor. => pra levar
= It's to go. ; I'll take it to go. ; Takeout, please. ; Can I get it to go? ; I'd like it to go. ; I want it to go.
- To travel, please. => uma viagem :: To travel? Where are you going? | Viajar? Pra onde você vai? :: "Pra viagem" não se traduz ao pé da letra. Pra levar é to go. :: Sorry, I mean to go. | Desculpe, quero dizer pra levar.
- For here, please. => na mesa :: Great! Take any table. | Ótimo! Escolha uma mesa. :: here é aqui. Pra levar é to go. :: Sorry, not here. To go, please. | Desculpe, aqui não. Pra levar, por favor.
v Here you go. Enjoy! | Aqui está. Aproveite!

@e-farmacia1 e-a2u7 farmacia | Dor de cabeça | Você está com dor de cabeça e precisa de um remédio.
n Hi. How can I help you? | Oi. Como posso ajudar?
q Diga que está com dor de cabeça
+ I have a headache. | Estou com dor de cabeça. => dor de cabeça
= My head hurts. ; I've got a headache. ; I have a bad headache. ; I have a terrible headache. ; My head is killing me. ; I need something for a headache. ; I need some medicine for a headache.
- I have a big head. => cabeça grande :: Really? It looks normal to me. | Sério? Pra mim parece normal. :: a big head é uma cabeça grande. Dor de cabeça é headache. :: No, no. I have a headache. | Não, não. Estou com dor de cabeça.
- I have a heartache. => dor de amor :: Oh, I'm sorry. Who broke your heart? | Ah, sinto muito. Quem partiu o seu coração? :: heartache é dor no coração, de amor. Cabeça é head, então é headache. :: It's not my heart. It's my head! | Não é o coração. É a cabeça!
n When did it start? | Quando começou?
q Diga que começou ontem à noite
+ It started last night. | Começou ontem à noite. => ontem à noite
= Last night. ; Since last night. ; It began last night. ; I've had it since last night.
- It starts tonight. => hoje à noite :: Tonight? How do you know? | Hoje à noite? Como você sabe? :: tonight é hoje à noite. Ontem à noite é last night. :: Sorry, it started last night. | Desculpe, começou ontem à noite.
- It started last year. => ano passado :: Last year? You should see a doctor! | Ano passado? Você deveria ir ao médico! :: last year é ano passado. Ontem à noite é last night. :: No, not last year. Last night! | Não, ano passado não. Ontem à noite!
n Do you have a fever? | Você está com febre?
q Diga que não, é só a dor de cabeça
+ No, just a headache. | Não, só a dor de cabeça. => só a cabeça
= No, I don't. Just the headache. ; ^ No, I don't. ; ^ No. ; No, it's just my head. ; No fever, just a headache. ; I don't have a fever. ; No, only a headache. ; ^ No, I don't think so.
- Yes, a little. => febre :: Then take this too. It's for the fever. | Então leve este também. É pra febre. :: Você disse que sim, com um pouco de febre. :: Sorry, I don't have a fever. | Desculpe, eu não estou com febre.
- No, just a haircut. => corte de cabelo :: A haircut? The barbershop is next door. | Corte de cabelo? A barbearia é aqui do lado. :: haircut é corte de cabelo. Dor de cabeça é headache. :: No, not a haircut. A headache! | Não, corte de cabelo não. Dor de cabeça!
n Take one every eight hours. | Tome um a cada oito horas.
q Confirme como tomar
+ One every eight hours, right? | Um a cada oito horas, certo? => isso mesmo
= Every eight hours, right? ; So one every eight hours? ; Okay, one every eight hours. ; I take one every eight hours, right? ; Got it. Every eight hours.
- Eight every hour, right? => perigo :: No! One pill, every eight hours! | Não! Um comprimido, a cada oito horas! :: eight every hour são oito por hora. Primeiro vem quantos, depois o tempo. :: Oh! One every eight hours. | Ah! Um a cada oito horas.
- One every eighteen hours, right? => dezoito horas :: Eighteen? No, eight. | Dezoito? Não, oito. :: eighteen é dezoito. Oito é eight. :: Got it. Eight hours. | Entendi. Oito horas.
v That's right. Feel better soon! | Isso mesmo. Melhoras!

@e-mercado2 e-a2u9 mercado | A quantidade certa | Você vai fazer uma torta: quase um quilo de maçã, uma dúzia de ovos e um pouco de manteiga.
n Good morning! The apples are fresh today. | Bom dia! As maçãs estão fresquinhas hoje.
q Peça duas libras de maçã (quase um quilo)
+ Two pounds of apples, please. | Duas libras de maçã, por favor. => 2 libras de maçã
= I'd like two pounds of apples, please. ; I need two pounds of apples. ; Can I have two pounds of apples, please? ; Can I get two pounds of apples? ; Give me two pounds of apples, please. ; I'll take two pounds of apples. ; I want two pounds of apples. ; ^ Two pounds, please.
- Two apples, please. => 2 maçãs :: Just two? A very small pie! | Só duas? Que torta pequena! :: two apples são duas maçãs. O peso é two pounds of apples. :: Sorry, two pounds, not two apples. | Desculpe, duas libras, não duas maçãs.
- Two kilos of apples, please. => mais que o dobro :: Kilos? That's more than four pounds. Here! | Quilos? Isso dá mais de quatro libras. Aqui! :: Lá se pesa em libra: uma libra tem uns 450 gramas. :: That's too much. Two pounds, please. | É demais. Duas libras, por favor.
n How many eggs do you need? | De quantos ovos você precisa?
q Peça uma dúzia de ovos
+ A dozen eggs, please. | Uma dúzia de ovos, por favor. => 12 ovos
= Twelve eggs, please. ; I need a dozen. ; A dozen, please. ; I need twelve eggs. ; One dozen eggs, please. ; ^ Twelve, please. ; I'd like a dozen eggs. ; I need a dozen eggs.
- Dozens of eggs, please. => ovos demais :: Dozens? How big is your family? | Dúzias e dúzias? De que tamanho é a sua família? :: dozens of é "um monte de". Uma dúzia é a dozen, sem o of. :: No, just one dozen. | Não, só uma dúzia.
- Two eggs, please. => 2 ovos :: Two eggs. Are you sure? | Dois ovos. Tem certeza? :: two é dois. Uma dúzia é a dozen, ou twelve. :: No, sorry. Twelve eggs. | Não, desculpe. Doze ovos.
n And butter? | E manteiga?
q Peça só um pouco de manteiga
+ Just a little butter, please. | Só um pouco de manteiga, por favor. => um pouco de manteiga
= A little butter, please. ; I just need a little butter. ; Just a little, please. ; Just a little bit of butter, please. ; Just a bit of butter, please. ; Not much, just a little. ; Yes, a little butter. ; Only a little butter, please.
- A lot of butter, please. => manteiga demais :: A lot? Here, five pounds! | Muita? Aqui, cinco libras! :: a lot of é muito. Um pouco de manteiga é a little butter. :: No, not a lot! Just a little. | Não, muita não! Só um pouco.
- A small bottle, please. => uma garrafa :: A bottle of what? | Uma garrafa de quê? :: bottle é garrafa. Manteiga é butter: BÂ-rer. :: Sorry, butter, not a bottle. | Desculpe, manteiga, não garrafa.
n That's nine dollars. | São nove dólares.
q Pergunte se pode pagar com cartão
+ Can I pay by card? | Posso pagar com cartão? => pago com cartão
= Can I pay with a card? ; Do you take cards? ; Do you take credit cards? ; Do you accept cards? ; Is a card okay? ; Can I use my card? ; Can I pay with my card? ; Can I pay with my credit card?
- Can I pay for the cards? => cartões de aniversário :: The birthday cards? They're three dollars each. | Os cartões de aniversário? São três dólares cada. :: pay for é pagar por uma coisa: ela achou que você queria comprar os cartões. Com cartão é by card. :: No, I want to pay by card. | Não, eu quero pagar com cartão.
- Can I pay later? => fiado :: Later? I'm sorry, this isn't a bank. | Depois? Desculpe, aqui não é banco. :: later é mais tarde. Com cartão é by card. :: No, now! By card. | Não, agora! Com cartão.
v Of course. Good luck with the pie! | Claro. Boa sorte com a torta!

@e-medico1 e-a2u12 medico | O que dói? | Primeira consulta: explique o que você sente.
n Good morning. What's the problem? | Bom dia. Qual é o problema?
q Diga que está com dor de garganta
+ I have a sore throat. | Estou com dor de garganta. => dor de garganta
= My throat hurts. ; I've got a sore throat. ; My throat is sore. ; I have a really bad sore throat.
- I have a throat. => uma garganta :: I'm glad. Everybody has one! | Fico feliz. Todo mundo tem uma! :: I have a throat é só "eu tenho uma garganta". Com dor é a sore throat. :: I mean, my throat hurts. | Quero dizer, minha garganta dói.
- I have a sore goat. => uma cabra :: A goat? I'm not an animal doctor! | Uma cabra? Eu não sou veterinário! :: goat é cabra. Garganta é throat, com a língua entre os dentes. :: Not my goat. My throat! | Minha cabra não. Minha garganta!
n How long have you had it? | Há quanto tempo você está assim?
q Diga que é desde segunda-feira
+ Since Monday. | Desde segunda-feira. => desde segunda
= I've had it since Monday. ; It started on Monday. ; It's been hurting since Monday. ; Since last Monday.
- For Monday. => pra segunda :: For Monday? But the appointment is today! | Pra segunda? Mas a consulta é hoje! :: for com um dia é "pra". Desde é since. :: No, since Monday. | Não, desde segunda.
- Since money. => dinheiro :: Since money? What about money? | Desde dinheiro? Que dinheiro? :: money é dinheiro. Segunda-feira é Monday: MÂN-dei. :: Sorry, since Monday! | Desculpe, desde segunda!
n Does it hurt when you eat? | Dói quando você come?
q Diga que dói quando você engole (swallow)
+ Yes, it hurts when I swallow. | Sim, dói quando eu engulo. => dói ao engolir
= It hurts when I swallow. ; When I swallow. ; It hurts to swallow. ; Only when I swallow. ; Swallowing hurts.
- Yes, it hurts when I follow. => seguir :: When you follow what? | Quando você segue o quê? :: follow é seguir. Engolir é swallow. :: Sorry, when I swallow. | Desculpe, quando eu engulo.
- Yes, it hurts when I swim. => nadar :: Then don't swim! | Então não nade! :: swim é nadar. Engolir é swallow. :: No, when I swallow. | Não, quando eu engulo.
n Are you taking anything for it? | Você está tomando alguma coisa pra isso?
q Diga que não está tomando nada
+ No, I'm not taking anything. | Não, não estou tomando nada. => nenhum remédio
= No, nothing. ; ^ No, I'm not. ; Nothing. ; I'm not taking anything for it. ; I haven't taken anything. ; No, I haven't taken any medicine. ; I'm not taking any medicine. ; ^ No. ; ^ Not yet.
- No, I'm not talking. => não falo :: But you're talking right now. | Mas você está falando agora mesmo. :: talking é falando. Tomando é taking: TÊI-king. :: I mean, I'm not taking anything. | Quero dizer, não estou tomando nada.
- Yes, I'm taking everything. => tudo :: Everything? Stop right now! | Tudo? Pare agora mesmo! :: everything é tudo. Com not na frase, nada é anything. :: No! I'm not taking anything. | Não! Não estou tomando nada.
v Okay. Rest, and drink a lot of water. | Certo. Descanse e beba bastante água.

@e-farmacia2 e-a2u16 farmacia | Remédio pra tosse | {A sua irmã está com tosse. Compre um xarope pra ela|O seu irmão está com tosse. Compre um xarope pra ele}.
n Good afternoon. What can I do for you? | Boa tarde. Em que posso ajudar?
q Diga que {a sua irmã está com tosse|o seu irmão está com tosse}
+ {My sister|My brother} has a cough. | {Minha irmã|Meu irmão} está com tosse. => tosse
= {She|He} has a cough. ; I need something for a cough. ; {My sister|My brother} is coughing a lot. ; {My sister|My brother} has a bad cough. ; I need cough syrup for {my sister|my brother}. ; {My sister|My brother} has got a cough. ; {My sister|My brother} is coughing.
- {My sister|My brother} has a coffee. => um café :: Good for {her|him}! With milk? | Que bom pra {ela|ele}! Com leite? :: coffee (CÓ-fi) é café. Tosse é cough, uma batida só: CÓF. :: No, a cough! {She|He}'s sick. | Não, tosse! {Ela está|Ele está} doente.
- {My sister|My brother} has a cow. => uma vaca :: A cow? Then you need an animal doctor. | Uma vaca? Então você precisa de um veterinário. :: cow (CÁU) é vaca. Tosse é cough: CÓF. :: Not a cow! A cough. | Vaca não! Tosse.
n How long has {she|he} had it? | Há quanto tempo {ela|ele} está assim?
q Diga que faz três dias
+ For three days. | Há três dias. => três dias
= Three days. ; It's been three days. ; {She's|He's} had it for three days. ; About three days. ; It started three days ago.
- Since three days. => ele ficou na dúvida :: Since... what day? | Desde... que dia? :: since marca o começo: since Monday. Com quantidade de tempo é for: for three days. :: For three days. | Há três dias.
- For thirty days. => trinta dias :: Thirty days? {She|He} needs to see a doctor! | Trinta dias? {Ela|Ele} precisa ir ao médico! :: thirty é trinta. Três é three, com a língua entre os dentes. :: No, just three days. | Não, só três dias.
n Is {she|he} allergic to anything? | {Ela|Ele} tem alergia a alguma coisa?
q Diga que não, a nada
+ No, {she|he} isn't allergic to anything. | Não, {ela|ele} não tem alergia a nada. => sem alergia
= No, {she|he} isn't. ; ^ No. ; No, {she|he} is not. ; {She|He} has no allergies. ; {She|He} doesn't have any allergies. ; No allergies. ; {She|He} is not allergic to anything. ; ^ No, nothing. ; ^ No, to nothing.
- Yes, {she|he}'s allergic to everything. => alergia a tudo :: To everything? Poor thing! | A tudo? {Coitadinha|Coitadinho}! :: everything é tudo. Com not na frase, nada é anything. :: Sorry, {she|he} isn't allergic to anything. | Desculpe, {ela|ele} não tem alergia a nada.
- No, {she|he} doesn't like anything. => não gosta de nada :: Nothing? {She|He} must be a teenager. | De nada? Deve ser adolescente. :: like é gostar. Ter alergia é be allergic to. :: I mean, {she|he} isn't allergic to anything. | Quero dizer, {ela|ele} não tem alergia a nada.
n This syrup is good. One spoon at night. | Este xarope é bom. Uma colher à noite.
q Pergunte se o xarope dá sono
+ Will it make {her|him} sleepy? | Vai deixar {ela|ele} com sono? => dá um pouco de sono
= Does it make you sleepy? ; Will {she|he} get sleepy? ; Is it going to make {her|him} sleepy? ; Will this make {her|him} sleepy? ; Does this syrup make you sleepy? ; Will {she|he} feel sleepy? ; Does it make people sleepy?
- Will it make {her|him} slippery? => {escorregadia|escorregadio} :: Slippery? Only if you drop the bottle! | {Escorregadia|Escorregadio}? Só se você derrubar o frasco! :: slippery é escorregadio. Com sono é sleepy. :: Sorry, sleepy! | Desculpe, com sono!
- Will it make {her|him} happy? => feliz :: Nobody is happy with cough syrup. | Ninguém fica feliz com xarope. :: happy é feliz. Com sono é sleepy. :: No, sleepy. Will {she|he} want to sleep? | Não, com sono. {Ela|Ele} vai querer dormir?
v A little. Give it to {her|him} before bed. | Um pouco. Dê pra {ela|ele} antes de dormir.

@e-cafe2 e-a2u19 cafe | Almoço com {a irmã|o irmão} | Uma sopa pra você, frango com arroz {pra sua irmã|pro seu irmão} e duas águas sem gelo.
n Are you ready to order? | Já querem fazer o pedido?
q Peça uma sopa pra você
+ I'd like the soup, please. | Eu gostaria da sopa, por favor. => sopa
= The soup for me, please. ; I'll have the soup. ; Can I have the soup, please? ; Can I get the soup? ; I want the soup, please. ; Yes, a soup for me, please. ; Soup, please.
- I'd like the soap, please. => sabonete :: The soap? It's in the bathroom. | O sabonete? Está no banheiro. :: soap (SÔUP) é sabonete. Sopa é soup, com U comprido: SUUP. :: Oh, no! The soup, please. | Ah, não! A sopa, por favor.
- I like the soup. => um elogio :: Thank you! I'll tell the cook. | Obrigada! Vou contar pro cozinheiro. :: I like é "eu gosto". Pra pedir é I'd like, com o D no meio. :: I mean, I'd like the soup, please. | Quero dizer, eu gostaria da sopa, por favor.
n And for {your sister|your brother}? | E pra {sua irmã|o seu irmão}?
q Peça frango com arroz pra {ela|ele}
+ {She'd|He'd} like the chicken with rice. | {Ela|Ele} gostaria do frango com arroz. => frango com arroz
= {She'll|He'll} have the chicken with rice. ; The chicken with rice for {her|him}. ; Chicken with rice, please. ; Chicken and rice for {her|him}, please. ; {She|He} wants the chicken with rice. ; {She|He} would like chicken and rice. ; The chicken with rice.
- {She'd|He'd} like the kitchen with rice. => a cozinha :: The kitchen? I'm sorry, it's not for sale. | A cozinha? Desculpe, não está à venda. :: kitchen é cozinha. Frango é chicken: comece pelo TCH. :: Sorry, the chicken! | Desculpe, o frango!
- {She'd|He'd} like the chicken with ice. => frango com gelo :: With ice? Okay... cold chicken. | Com gelo? Certo... frango gelado. :: ice é gelo. Arroz é rice, com o R na frente. :: No, with rice! | Não, com arroz!
n Anything to drink? | Alguma coisa pra beber?
q Peça duas águas sem gelo
+ Two waters, no ice, please. | Duas águas sem gelo, por favor. => 2 águas sem gelo
= Two waters without ice, please. ; Two glasses of water, no ice. ; Can we have two waters without ice? ; We'd like two waters, no ice. ; Just two waters with no ice, please. ; Two bottles of water without ice. ; Can we get two waters, no ice?
- Two waters with ice, please. => com gelo :: Two very cold waters! | Duas águas bem geladas! :: with é com. Sem é no: no ice. :: Sorry, no ice, please. | Desculpe, sem gelo, por favor.
- Too much water, please. => água demais :: Too much? How much is too much? | Demais? Quanto é demais? :: too much é demais. Duas águas são two waters. :: No, just two waters. | Não, só duas águas.
n Did you enjoy the food? | Vocês gostaram da comida?
q Elogie e peça a conta
+ Yes! Could we have the check, please? | Sim! Pode trazer a conta, por favor? => a conta
= Can we have the check, please? ; The check, please. ; It was delicious! Can I get the check? ; It was great, thank you. Could we have the check? ; Can you bring us the check, please? ; Yes, it was very good. The check, please. ; We loved it! Can we get the check? ; Can we get the bill, please?
- Yes! Could we have the count, please? => contagem :: The count? One, two, three... | A contagem? Um, dois, três... :: count é contar. A conta do restaurante é the check. :: Sorry, the check, please. | Desculpe, a conta, por favor.
- Yes! Could we have the chick, please? => um pintinho :: The chick? The baby chicken? | O pintinho? O filhote da galinha? :: chick, com I curto, é pintinho. A conta é check, com É aberto. :: No, no. The check! | Não, não. A conta!
v Here's your check. See you soon! | Aqui está a conta. Até logo!

@e-farmacia3 e-b1u8 farmacia | A receita que você esqueceu | O remédio só sai com receita e a sua ficou em casa.
n I need your prescription for this one. | Pra este eu preciso da receita.
q Diga que esqueceu a receita em casa
+ I left my prescription at home. | Deixei minha receita em casa. => a receita ficou em casa
= I forgot my prescription. ; I left it at home. ; ^ My prescription is at home. ; I don't have it with me. It's at home. ; I forgot my prescription at home. ; Sorry, I left it at home.
- I left my recipe at home. => receita de bolo :: A recipe? What are you cooking? | Uma receita? O que você vai cozinhar? :: recipe é receita de comida. De remédio é prescription. :: Not a recipe. My prescription! | Receita de comida não. A do médico!
- I left home. => saiu de casa :: You left home? Are you okay? | Você saiu de casa? Está tudo bem? :: leave home é sair de casa de vez. Faltou dizer o que ficou lá: I left my prescription at home. :: I mean, my prescription is at home. | Quero dizer, minha receita está em casa.
n I can't sell it without one. | Sem ela eu não posso vender.
q Pergunte se o médico pode mandar por e-mail
+ Could my doctor send it by email? | O meu médico poderia mandar por e-mail? => por e-mail
= Can my doctor email it to you? ; Can the doctor send it by email? ; Can my doctor send it by email? ; Is an email from my doctor okay? ; Could the doctor email it? ; What if my doctor sends it by email? ; Could my doctor email it to you?
- Could my doctor send it by mail? => pelo correio :: By mail? That takes three days! | Pelo correio? Isso leva três dias! :: mail sozinho é correio. O da internet é email. :: By email, I mean. | Por e-mail, quero dizer.
- Could my doctor spend it by email? => gastar :: Spend it? Spend what? | Gastar? Gastar o quê? :: spend é gastar. Mandar é send, sem o P. :: Sorry, send it by email. | Desculpe, mandar por e-mail.
n Sure, that works. | Claro, serve sim.
q Diga que vai ligar pra ele agora mesmo
+ I'll call him right now. | Vou ligar pra ele agora mesmo. => ligando
= I'm going to call him right now. ; I'm calling him right now. ; Let me call him now. ; I'll give him a call right now. ; I'll call my doctor now. ; I will call him now.
- I'll call it off right now. => cancelado :: You don't want the medicine anymore? | Você não quer mais o remédio? :: call off é cancelar. Ligar pra alguém é call, sem mais nada: call him. :: No, wait! I'll call my doctor. | Não, espere! Vou ligar pro meu médico.
- I'll shout at him right now. => gritar :: Please don't shout at your doctor. | Por favor, não grite com o seu médico. :: shout at é gritar com alguém. Ligar é call. :: I mean, I'll call him. | Quero dizer, vou ligar pra ele.
n It's here! Take one a day. | Chegou! Tome um por dia.
q Pergunte se é pra tomar com comida
+ Should I take it with food? | É pra tomar com comida? => com comida
= Do I take it with food? ; Can I take it with food? ; With food? ; Do I need to take it with food? ; Is it better to take it with food? ; Do I have to take it with food?
- Should I take it with my foot? => com o pé :: With your foot? I'd use my hand. | Com o pé? Eu usaria a mão. :: foot, com U curto, é pé. Comida é food, com U comprido. :: With food! Sorry. | Com comida! Desculpe.
- Should I take it to go? => pra levar :: Well, yes. You can take it home. | Bom, sim. Você pode levar pra casa. :: to go é pra levar, na lanchonete. Com comida é with food. :: No, I mean with food. | Não, quero dizer com comida.
v Yes, right after lunch. Take care! | Sim, logo depois do almoço. Cuide-se!

@e-mercado3 e-b1u9 mercado | O troco veio errado | Você pagou com cinquenta dólares, a conta deu trinta e o troco veio menor.
n Here's your change. Have a good one! | Aqui está o troco. Tenha um bom dia!
q Diga que o troco está errado
+ Excuse me, I think the change is wrong. | Com licença, acho que o troco está errado. => ela parou pra ver
= I think the change is wrong. ; Sorry, this change is wrong. ; The change isn't right. ; I think there's a mistake with the change. ; I think you gave me the wrong change. ; Excuse me, the change is wrong. ; This isn't the right change. ; Excuse me, this isn't right.
- Excuse me, I think I need to change. => o provador :: You need to change? The fitting room is over there. | Precisa se trocar? O provador fica ali. :: I need to change é "preciso me trocar". O troco é the change. :: No, my change is wrong. | Não, o meu troco está errado.
- Excuse me, I think the exchange is wrong. => o câmbio :: The exchange rate? You should ask the bank. | A taxa de câmbio? Você tem que ver no banco. :: exchange é câmbio, ou troca de um produto. O troco é change. :: Sorry, the change. My money. | Desculpe, o troco. O meu dinheiro.
n Really? How much did you give me? | É mesmo? Quanto você me deu?
q Diga que pagou com uma nota de cinquenta
+ I gave you a fifty-dollar bill. | Eu te dei uma nota de cinquenta dólares. => nota de 50
= I gave you fifty dollars. ; Fifty dollars. ; A fifty-dollar bill. ; I paid with a fifty. ; I paid with a fifty-dollar bill. ; ^ Fifty. ; I gave you a fifty.
- I gave you a fifteen-dollar bill. => nota de 15 :: There's no such thing as a fifteen-dollar bill! | Não existe nota de quinze dólares! :: fifteen é quinze, com a força no fim. Cinquenta é FIF-ty, com a força no começo. :: Fifty! Five, zero. | Cinquenta! Cinco, zero.
- I gave you fifty letters. => cinquenta cartas :: Letters? This isn't the post office. | Cartas? Aqui não é o correio. :: letters são cartas ou letras. A nota de dinheiro é bill. :: I mean a fifty-dollar bill. | Quero dizer uma nota de cinquenta dólares.
n And the total was thirty... | E a conta deu trinta...
q Diga quanto ela deveria te devolver: vinte
+ So you should give me twenty back. | Então você deveria me devolver vinte. => faltam 20
= You should give me twenty dollars. ; You owe me twenty dollars. ; My change should be twenty dollars. ; So it should be twenty. ; I should get twenty back. ; You need to give me twenty back. ; Then my change is twenty dollars. ; ^ So twenty dollars.
- So you gave me twenty back. => tudo certo :: Then everything is fine! | Então está tudo certo! :: gave é passado: você disse que ela já devolveu. O que deveria acontecer é should give. :: No, you should give me twenty. | Não, você deveria me dar vinte.
- So you should give me twelve back. => 12 :: Twelve? Okay, twelve dollars. | Doze? Certo, doze dólares. :: twelve é doze. Vinte é twenty. :: Not twelve. Twenty! | Doze não. Vinte!
n You're right. I'm so sorry! | Você tem razão. Mil desculpas!
q Diga que não foi nada
+ No problem. It happens. | Sem problema. Acontece. => ela sorriu
= That's okay. ; It's okay. ; Don't worry about it. ; It's all right. ; Never mind. ; No worries. ; That's all right. It happens. ; It's fine. ; ^ No problem. ; Don't worry.
- Of nothing! => ela não entendeu :: Of... nothing? | De... nada? :: "De nada" não se traduz ao pé da letra. É you're welcome, e aqui no problem fica melhor. :: I mean, no problem. | Quero dizer, sem problema.
- You're a problem. => ela ficou triste :: Oh... I said I was sorry. | Ah... eu já pedi desculpa. :: Você disse que ela é um problema. "Sem problema" é no problem. :: No, no! I said no problem! | Não, não! Eu disse sem problema!
v Here's your twenty. Thanks for being so nice! | Aqui estão os seus vinte. Obrigada pela gentileza!

@e-cafe3 e-b1u12 cafe | Trouxeram o prato errado | Você pediu espaguete sem carne. Chegou outra coisa.
n Here you are! Spaghetti with meatballs! | Aqui está! Espaguete com almôndegas!
q Diga que não foi isso que você pediu
+ Excuse me, this isn't what I ordered. | Com licença, não foi isto que eu pedi. => o garçom olhou o pedido
= I didn't order this. ; This isn't my order. ; Sorry, this is not what I ordered. ; I think this is the wrong order. ; I ordered something else. ; I think there's a mistake. ; This is not mine. ; I didn't ask for this.
- Excuse me, this isn't an order. => uma ordem :: Good! I already have a boss. | Que bom! Chefe eu já tenho. :: order é pedido e também é ordem. Faltou o "que eu pedi": what I ordered. :: I mean, I ordered something else. | Quero dizer, eu pedi outra coisa.
- Excuse me, this is exactly what I ordered. => ele foi embora :: Great! Enjoy your meal! | Ótimo! Bom apetite! :: Você disse que era exatamente o que pediu. Faltou o not: this isn't. :: Wait! It's not what I ordered. | Espere! Não é o que eu pedi.
n Oh no, I'm sorry! What did you order? | Ah, não, desculpe! O que você pediu?
q Diga que pediu espaguete sem carne
+ I ordered the spaghetti without meat. | Eu pedi o espaguete sem carne. => espaguete sem carne
= The spaghetti without meat. ; I asked for spaghetti without meat. ; Spaghetti with no meat. ; I ordered spaghetti with no meat. ; The one without meat. ; I wanted the spaghetti without meat.
- I ordered the spaghetti without heat. => espaguete frio :: Without heat? You mean cold? | Sem calor? Quer dizer frio? :: heat é calor. Carne é meat, com M de "mais". :: Hot, please, but with no meat. | Quente, por favor, mas sem carne.
- I ordered the spaghetti with more meat. => mais carne :: More? Sure, extra meatballs! | Mais? Claro, almôndega extra! :: with more é "com mais". Sem é without. :: No! No meat at all. | Não! Sem carne nenhuma.
n I'll change it right away. Are you allergic to meat? | Vou trocar agora mesmo. Você tem alergia a carne?
q Explique que você é {vegetariano|vegetariana}
+ No, I'm a vegetarian. | Não, eu sou {vegetariano|vegetariana}. => {vegetariano|vegetariana}
= No, I don't eat meat. ; I'm vegetarian. ; No, I'm not. I'm a vegetarian. ; I'm not allergic, I just don't eat meat. ; No, but I don't eat meat.
- No, I'm a veterinarian. => {veterinário|veterinária} :: Oh, great! My cat is sick. Can you help? | Ah, que ótimo! Meu gato está doente. Pode ajudar? :: veterinarian é veterinário. Quem não come carne é vegetarian. :: No, sorry! I just don't eat meat. | Não, desculpe! Eu só não como carne.
- No, meat doesn't like me. => a carne não gosta de você :: Poor you! What did you do to it? | Coitado de você! O que você fez pra ela? :: Quem não gosta é você: I don't like meat. Em inglês a ordem diz quem faz. :: I don't like meat, I mean. | Eu é que não gosto de carne, quero dizer.
n Can I bring you something while you wait? | Posso trazer alguma coisa enquanto você espera?
q Peça só um pouco de pão
+ Just some bread, please. | Só um pouco de pão, por favor. => pão
= Some bread, please. ; Can I have some bread, please? ; Could I get some bread? ; Just a little bread, please. ; Just bread, please. ; Yes, some bread, please. ; I'd like some bread.
- Just a break, please. => uma pausa :: A break? Okay, I'll come back in ten minutes. | Uma pausa? Certo, eu volto em dez minutos. :: break (BRÊIK) é pausa. Pão é bread: BRÉD. :: No, wait! Some bread, please. | Não, espere! Um pouco de pão, por favor.
- Just a bride, please. => uma noiva :: A bride? This is a restaurant, not a church! | Uma noiva? Isto é um restaurante, não uma igreja! :: bride (BRÁID) é noiva. Pão é bread: BRÉD. :: Bread! I said bread! | Pão! Eu disse pão!
v And the spaghetti is on the house. | E o espaguete é por conta da casa.

@e-medico2 e-b1u16 medico | Marcar a consulta | Marque uma consulta na quarta-feira, dia 5, às dez da manhã.
n Doctor's office, good morning. | Consultório médico, bom dia.
q Diga que quer marcar uma consulta
+ I'd like to make an appointment. | Eu gostaria de marcar uma consulta. => vamos marcar
= I want to make an appointment. ; I'd like to schedule an appointment. ; I need an appointment. ; Can I make an appointment? ; I need to see the doctor. ; Good morning. I'd like to book an appointment. ; I'm calling to make an appointment. ; I need to make an appointment.
- I'd like to make a compromise. => um acordo :: A compromise? About what? | Um acordo? Sobre o quê? :: compromise é um acordo em que cada um cede. Compromisso com hora marcada é appointment. :: Sorry, an appointment. | Desculpe, uma consulta.
- I'd like to mark a consult. => quem é Mark? :: Mark? Mark is on vacation. | Mark? O Mark está de férias. :: mark é marcar com caneta, e Mark é nome de gente. Consulta se marca com make an appointment. :: I mean, I want to make an appointment. | Quero dizer, quero marcar uma consulta.
n What day works for you? | Que dia é bom pra você?
q Diga quarta-feira, dia cinco
+ Wednesday, the fifth. | Quarta-feira, dia cinco. => quarta, dia 5
= Wednesday, please. ; On Wednesday, the fifth. ; Is Wednesday the fifth okay? ; Wednesday would be great. ; ^ Wednesday. ; How about Wednesday, the fifth? ; Can I come on Wednesday? ; Wednesday, October fifth.
- Thursday, the fifth. => quinta :: Thursday is the sixth. | Quinta é dia seis. :: Thursday é quinta. Quarta é Wednesday, que soa UÉNZ-dei. :: Sorry, I meant Wednesday. | Desculpe, eu quis dizer quarta.
- Wednesday, the fifteenth. => dia 15 :: The fifteenth? That's fine too. | Dia quinze? Também dá. :: fifteenth é quinze. Dia cinco é the fifth. :: No, the fifth. Next week. | Não, dia cinco. Na semana que vem.
n Morning or afternoon? | De manhã ou à tarde?
q Peça às dez da manhã
+ Ten in the morning, if possible. | Às dez da manhã, se possível. => 10h
= At ten in the morning, please. ; Ten a.m., please. ; Morning, at ten. ; Ten o'clock in the morning. ; In the morning, at ten. ; Ten a.m. if possible. ; Morning, please. Ten o'clock. ; Is ten a.m. okay? ; Morning, ten o'clock.
- Ten in the evening, if possible. => 22h :: At ten p.m. everybody is asleep here. | Às dez da noite todo mundo aqui está dormindo. :: evening é o começo da noite. Manhã é morning. :: Ten in the morning! Sorry. | Dez da manhã! Desculpe.
- A tent in the morning, if possible. => uma barraca :: A tent? This isn't a campsite. | Uma barraca? Aqui não é camping. :: tent, com T no fim, é barraca. Dez é ten. :: I mean at ten. Ten a.m. | Quero dizer às dez. Dez da manhã.
n Perfect. Anything else? | Perfeito. Mais alguma coisa?
q Pergunte se é bom chegar cedo
+ Should I arrive early? | É bom eu chegar cedo? => 10 minutos antes
= Should I get there early? ; Do I need to arrive early? ; Should I come early? ; Do I have to come early? ; Is it good to arrive early? ; Should I be there early? ; Do I need to get there early?
- Should I arrive yearly? => todo ano :: Once a year is a good idea, yes. | Uma vez por ano é uma boa ideia, sim. :: yearly é todo ano. Cedo é early. :: Early! Before ten. | Cedo! Antes das dez.
- Should I leave early? => ir embora :: Leave? You haven't even arrived yet! | Ir embora? Você ainda nem chegou! :: leave é ir embora. Chegar é arrive. :: Sorry, I mean arrive early. | Desculpe, quero dizer chegar cedo.
v Ten minutes early is perfect. See you then! | Dez minutos antes é perfeito. Até lá!

@e-medico3 e-b2u8 medico | O médico manda | Ele vai dar ordens. Mostre que você entendeu.
n Take a deep breath and hold it. | Respire fundo e segure.
q Pergunte por quanto tempo é pra segurar
+ How long should I hold it? | Por quanto tempo eu seguro? => dez segundos
= For how long? ; How long? ; How long do I hold it? ; For how long should I hold it? ; How many seconds? ; How long do I have to hold my breath? ; How long should I hold my breath?
- How often should I hold it? => com que frequência :: Just once, right now! | Só uma vez, agora! :: how often é "com que frequência". Por quanto tempo é how long. :: I mean, for how long? | Quero dizer, por quanto tempo?
- How long is it? => o comprimento :: How long is what? | O comprimento do quê? :: how long is it pergunta o tamanho ou a duração de uma coisa. O que você quer saber é how long should I hold it. :: How long should I hold my breath? | Por quanto tempo eu prendo a respiração?
n Ten seconds. Good. Now lie down. | Dez segundos. Isso. Agora deite-se.
q Pergunte se é de barriga pra cima
+ On my back? | De costas? => de barriga pra cima
= Should I lie on my back? ; Do I lie on my back? ; On my back, right? ; Lying on my back? ; Face up? ; Like this, on my back?
- Behind my back? => pelas costas :: Behind your back? I'd never do that! | Pelas suas costas? Eu nunca faria isso! :: behind my back é "pelas costas", escondido. Deitar de costas é on my back. :: No, I mean lying on my back. | Não, quero dizer deitar de costas.
- I'll be back. => foi embora :: Where are you going? | Aonde você vai? :: I'll be back é "eu já volto". De barriga pra cima é on my back. :: Nowhere! Should I lie on my back? | A lugar nenhum! Eu deito de costas?
n Yes. You need to cut down on salt. | Isso. Você precisa diminuir o sal.
q Confirme: comer menos sal
+ So I should eat less salt? | Então eu devo comer menos sal? => menos sal
= I should eat less salt? ; Less salt, right? ; So less salt? ; So I need to eat less salt. ; So I have to cut down on salt? ; Should I eat less salt? ; Okay, less salt.
- So I should cut out salt? => sal nunca mais :: Not completely. Just a little less. | Completamente não. Só um pouco menos. :: cut out é tirar de vez. cut down on é diminuir. :: Okay, just less salt. | Certo, só menos sal.
- So I should eat more salt? => mais sal :: No! Less salt, not more! | Não! Menos sal, não mais! :: more é mais. Menos é less. :: Sorry, less salt. Got it. | Desculpe, menos sal. Entendi.
n And no heavy lifting this week. | E nada de carregar peso esta semana.
q Confirme até quando: até sexta
+ Until Friday? | Até sexta? => até sexta
= Only until Friday? ; Until Friday, right? ; Is that until Friday? ; Just until Friday? ; So until Friday? ; Till Friday?
- By Friday? => um prazo :: By Friday? No, it's not a deadline. | Até sexta, como prazo? Não é prazo. :: by é prazo: terminar até sexta. until é o tempo todo, até chegar sexta. :: I mean, nothing heavy until Friday? | Quero dizer, nada de peso até sexta?
- After Friday? => ao contrário :: No, after Friday you can lift things. | Não, depois de sexta você pode. :: after é depois. Até é until. :: Oh, until Friday. I see. | Ah, até sexta. Entendi.
v Exactly. You're going to be just fine. | Exatamente. Você vai ficar {novinho|novinha} em folha.
`;
