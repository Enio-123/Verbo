// Verbo com partícula: a palavrinha depois do verbo muda tudo. Cada grupo é uma partícula, com a ideia dela.
// @id  parada em que abre  partícula | a ideia
// verbo | português | frase com ___ no lugar da partícula = tradução | o empurrão que ajuda a lembrar
export const PHRASAL = `
@up1 e-a1u10 up | pra cima, ou até o fim
get up | levantar | I get ___ at six. = Eu levanto às seis. | Da cama pra cima.
wake up | acordar | We wake ___ early. = A gente acorda cedo. | Acordar por inteiro, até o fim.
stand up | ficar de pé | Stand ___, please. = Fique de pé, por favor. | O corpo vai pra cima.
hurry up | se apressar | Hurry ___, we're late! = Anda logo, a gente está atrasado! | Correr até terminar.
grow up | crescer | Kids grow ___ fast. = Criança cresce rápido. | Crescer pra cima, até virar adulto.
give up | desistir | Don't give ___! = Não desista! | Entregar tudo, até o fim.

@down e-a1u13 down | pra baixo, ou perde a força
sit down | se sentar | Sit ___, please. = Sente-se, por favor. | O corpo vai pra baixo.
lie down | se deitar | I need to lie ___. = Eu preciso me deitar. | Mais pra baixo ainda.
slow down | ir mais devagar | Slow ___, please. = Vai mais devagar, por favor. | A velocidade desce.
calm down | se acalmar | Calm ___, it's okay. = Calma, está tudo bem. | O nervoso desce.
write down | anotar | Write ___ the address. = Anote o endereço. | A ideia desce pro papel.
turn down | abaixar | Turn ___ the music. = Abaixe a música. | O volume desce.

@onoff e-a1u16 on | liga, ou encosta no corpo
turn on | ligar | Turn ___ the light. = Ligue a luz. | On é ligado, como no botão ON.
put on | vestir | Put ___ your coat. = Vista o casaco. | A roupa encosta no corpo.
try on | experimentar | Can I try ___ this shirt? = Posso experimentar esta camisa? | Encostar no corpo pra ver se serve.
get on | subir | They get ___ the bus here. = Eles sobem no ônibus aqui. | Ônibus, trem e avião pedem on.
hold on | esperar um pouco | Hold ___ a second. = Espere um segundo. | Segure firme, continue aí.

@off e-a1u18 off | desliga, ou solta
turn off | desligar | Turn ___ the TV. = Desligue a TV. | Off é desligado, como no botão OFF.
take off | tirar | Take ___ your shoes. = Tire os sapatos. | A roupa solta do corpo.
get off | descer | Get ___ at the next stop. = Desça na próxima parada. | Você solta do ônibus.
go off | tocar, disparar | My alarm went ___ at five. = Meu despertador tocou às cinco. | O alarme solta o barulho.
drop off | deixar em algum lugar | I'll drop you ___ at school. = Eu te deixo na escola. | A pessoa solta do carro.
call off | cancelar | They called ___ the game. = Eles cancelaram o jogo. | O combinado se solta.

@out e-a1u23 out | pra fora, ou até acabar
go out | sair | We went ___ last night. = A gente saiu ontem à noite. | De casa pra fora.
eat out | comer fora | They eat ___ on Fridays. = Eles comem fora às sextas. | Comer do lado de fora de casa.
find out | descobrir | She found ___ the truth. = Ela descobriu a verdade. | O que estava escondido vai pra fora.
work out | malhar | He works ___ every day. = Ele malha todo dia. | A energia sai do corpo.
hang out | passar um tempo junto | Let's hang ___ tomorrow. = Bora se encontrar amanhã. | Ficar por aí, sem pressa.
watch out | tomar cuidado | Watch ___, a car! = Cuidado, um carro! | Olhar pra fora, em volta.
run out | acabar | The milk ran ___. = O leite acabou. | Correu tudo pra fora.

@back e-a2u1 back | de volta
come back | voltar pra cá | Come ___ soon! = Volte logo! | De volta pra onde eu estou.
go back | voltar pra lá | I want to go ___ to Chicago. = Quero voltar pra Chicago. | De volta pra lá.
call back | ligar de volta | I'll call you ___. = Eu te ligo de volta. | A ligação faz o caminho de volta.
give back | devolver | Give ___ my pen! = Devolva minha caneta! | Dar de volta.
pay back | pagar o que deve | I'll pay you ___ on Friday. = Eu te pago na sexta. | O dinheiro volta pro dono.
get back | chegar de volta | We got ___ at midnight. = A gente chegou de volta à meia-noite. | Chegar onde você já estava.

@in e-a2u4 in | pra dentro
come in | entrar | Come ___, it's open. = Entre, está aberto. | Vir pra dentro.
check in | fazer o check-in | We checked ___ at noon. = Fizemos o check-in ao meio-dia. | Pra dentro do hotel.
move in | se mudar pra um lugar | They moved ___ last week. = Eles se mudaram pra cá semana passada. | Com os móveis pra dentro.
fill in | preencher | Fill ___ your name. = Preencha o seu nome. | A letra entra no espaço vazio.
drop in | dar uma passada | She dropped ___ to say hi. = Ela deu uma passada pra dizer oi. | Cair pra dentro, sem avisar.

@away e-a2u9 away | pra longe
go away | ir embora | Go ___, please. = Vá embora, por favor. | Pra longe de mim.
throw away | jogar fora | Don't throw it ___. = Não jogue isso fora. | Jogar pra longe.
run away | fugir | The dog ran ___. = O cachorro fugiu. | Correr pra longe.
put away | guardar | Put ___ your toys. = Guarde seus brinquedos. | Longe da vista, no lugar certo.
give away | dar de graça | He gave ___ his old clothes. = Ele deu as roupas velhas. | Dar e não ver mais.

@for e-a2u13 for | o que você quer alcançar
look for | procurar | I'm looking ___ my keys. = Estou procurando minhas chaves. | Olhar em busca de alguma coisa.
wait for | esperar por | Wait ___ me! = Espere por mim! | Em português pode faltar o "por". Em inglês o for não falta.
ask for | pedir | She asked ___ help. = Ela pediu ajuda. | Ask é perguntar. Com for vira pedir.
pay for | pagar por | Who paid ___ dinner? = Quem pagou o jantar? | O que você comprou vem depois de for.
care for | cuidar de | He cares ___ his mother. = Ele cuida da mãe. | Cuidar é querer o bem dela.

@after e-a2u16 after | atrás, seguindo
look after | cuidar de | Can you look ___ my cat? = Você cuida do meu gato? | Ir atrás, de olho.
run after | correr atrás de | The boy ran ___ the ball. = O menino correu atrás da bola. | É ao pé da letra.
take after | puxar a alguém da família | She takes ___ her father. = Ela puxou ao pai. | Vem depois dele, igualzinha.
name after | dar o nome de alguém | He was named ___ his uncle. = Ele tem o nome do tio. | O nome vem depois do nome do tio.

@up2 e-b1u8 up | aparecer, ou fechar até o fim
pick up | buscar | I'll pick you ___ at eight. = Eu te busco às oito. | Levantar e levar junto.
show up | aparecer | He didn't show ___. = Ele não apareceu. | Mostrar a cara.
clean up | arrumar tudo | Clean ___ your room. = Arrume o seu quarto. | Limpar até o fim.
make up | inventar | He made ___ a story. = Ele inventou uma história. | Fazer do nada.
end up | acabar em algum lugar | We ended ___ in Texas. = A gente foi parar no Texas. | Onde a história termina.
break up | terminar o namoro | They broke ___ last month. = Eles terminaram mês passado. | Quebrar de vez.
look up | procurar no dicionário | Look ___ the word. = Procure a palavra. | Os olhos sobem até achar.

@over e-b1u10 over | por cima, ou do começo ao fim
get over | superar | She got ___ the flu. = Ela se recuperou da gripe. | Passar por cima do problema.
go over | revisar | Let's go ___ the plan. = Vamos revisar o plano. | Passar os olhos por cima de tudo.
think over | pensar bem | Think it ___ tonight. = Pense bem nisso hoje à noite. | Passar a ideia de um lado pro outro.
take over | assumir o controle | He took ___ the store. = Ele assumiu a loja. | Ficar por cima.
start over | começar de novo | Let's start ___. = Vamos começar de novo. | Do começo, tudo outra vez.

@on2 e-b1u14 on | continua
go on | continuar | Please, go ___. = Por favor, continue. | On de ligado: não desligou.
keep on | não parar de | Keep ___ trying. = Continue tentando. | Manter ligado.
move on | seguir em frente | It's time to move ___. = É hora de seguir em frente. | O movimento continua.
carry on | tocar adiante | Carry ___ with your work. = Continue o seu trabalho. | Levar adiante.
count on | contar com | You can count ___ me. = Você pode contar comigo. | Se apoiar em cima de alguém.

@tres1 e-b1u17 with | três peças: verbo + partícula + with
get along with | se dar bem com | I get along ___ my sister. = Eu me dou bem com a minha irmã. | Andar junto, lado a lado.
come up with | ter uma ideia | She came up ___ a plan. = Ela bolou um plano. | A ideia sobe com você.
put up with | aguentar | I can't put up ___ this noise. = Eu não aguento este barulho. | Suportar o peso.
catch up with | alcançar | He ran to catch up ___ us. = Ele correu pra alcançar a gente. | Chegar até o lado.
keep up with | acompanhar | I can't keep up ___ you. = Não consigo te acompanhar. | Manter o mesmo passo.

@tres2 e-b2u8 to | três peças: verbo + partícula + to
look forward to | esperar com vontade | I look forward ___ seeing you. = Estou ansioso pra te ver. | Depois deste to o verbo ganha -ing.
get around to | arrumar tempo pra | I never got around ___ it. = Nunca arrumei tempo pra isso. | Dar a volta até chegar lá.
look up to | admirar | I look up ___ my teacher. = Eu admiro a minha professora. | Olhar de baixo pra cima.
live up to | estar à altura de | It lived up ___ its name. = Fez jus ao nome. | Viver no nível de cima.
own up to | confessar | He owned up ___ his mistake. = Ele confessou o erro. | Assumir que é seu.

@out2 e-b2u12 out | achar a saída, ou apontar
figure out | entender, resolver | I can't figure ___ this problem. = Não consigo resolver este problema. | Achar a saída.
point out | apontar | He pointed ___ my mistake. = Ele apontou o meu erro. | Pôr o erro pra fora.
turn out | acabar sendo | It turned ___ to be easy. = No fim, era fácil. | O resultado aparece.
carry out | realizar | They carried ___ the plan. = Eles realizaram o plano. | Levar pra fora do papel.
rule out | descartar | We can't rule ___ rain. = Não dá pra descartar chuva. | Riscar e pôr pra fora.

@c1 e-c1u9 off | adiar, dar certo, disfarçar
put off | adiar | Don't put it ___ any longer. = Não adie mais isso. | Soltar pra outro dia.
pay off | valer a pena | Her hard work paid ___. = O esforço dela valeu a pena. | A dívida some, o lucro chega.
shrug off | não dar bola | He shrugged ___ the criticism. = Ele não deu bola pra crítica. | Sacudir do ombro.
pull off | conseguir o difícil | They pulled ___ a miracle. = Eles conseguiram um milagre. | Arrancar o resultado.
lay off | demitir | The factory laid ___ fifty people. = A fábrica demitiu cinquenta pessoas. | Soltar os empregados.
`;
