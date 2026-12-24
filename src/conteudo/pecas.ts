// Peças: famílias de palavras. Cada linha monta uma palavra com pedaços que já têm sentido.
// @id  unidade a partir da qual aparece  raiz  sentido da raiz
// pedaço=sentido + pedaço=sentido | português | uma frase que ajuda a lembrar
const texto = `
@hod a1u16 ход andar
вы\`=pra fora + ход=andar | saída | É a placa que aparece em toda estação de metrô.
в=pra dentro + ход=andar | entrada | A placa da porta por onde se entra.
пере=de um lado ao outro + хо\`д=andar | passagem de pedestre | Serve pra faixa e pra passarela.
при=chegar + хо\`д=andar | chegada | A hora em que alguém aparece.
рас=espalhar + хо\`д=andar | gasto | O dinheiro que se espalha.
до=até + хо\`д=andar | renda | O dinheiro que chega até você.
вос=pra cima + хо\`д=andar | nascer do sol | O sol anda pra cima.
за=pra trás de + хо\`д=andar | pôr do sol | O sol anda pra trás do horizonte.
под=chegar perto + хо\`д=andar | jeito de lidar, abordagem | O jeito de chegar perto de um problema.

@let a1u16 лёт voar
при=chegar + лёт=voar | chegada do voo | No painel do aeroporto é a coluna de quem chega.
вы\`=pra fora + лет=voar | partida do voo | É a coluna de quem sai.
само=sozinho + лёт=voar | avião | O que voa sozinho.
верто=girar + лёт=voar | helicóptero | O que voa girando.
по=pôr-se a caminho + лёт=voar | voo | O avião parte e segue pelo ar.
пере=de um lado ao outro + лёт=voar | viagem de avião | De uma cidade pra outra, voando.
вз=pra cima + лёт=voar | decolagem | O avião voa pra cima.

@ezd a1u16 езд ir de carro, ônibus ou trem
въ=pra dentro + езд=ir de carro | entrada de carros | A placa da garagem.
вы\`=pra fora + езд=ir de carro | saída de carros | Se tem essa placa, não estacione na frente.
по\`=pôr-se a caminho + езд=ir | trem | O que parte pelo trilho.
пере=de um lado ao outro + е\`зд=ir de carro | mudança de casa | A casa inteira vai de um lado pro outro.
подъ=chegar perto + е\`зд=ir de carro | entrada do prédio | Até onde o carro chega.
объ=em volta + е\`зд=ir de carro | desvio | A placa de rua fechada: dê a volta.
при=chegar + е\`зд=ir de carro | chegada | Chegada de quem vem de longe.

@govor a2u1 говор falar
раз=pra lá e pra cá + гово\`р=falar | conversa | A fala vai e volta.
до=até + гово\`р=falar | contrato, acordo | Falar até os dois concordarem.
пере=de um lado ao outro + гово\`ры=falas | negociações | As falas atravessam a mesa.
при=junto + гово\`р=falar | sentença do juiz | A fala que gruda no réu.
за\`=por trás + говор=falar | conspiração | Falar pelas costas.
от=pra longe + говори\`ть=falar | convencer a desistir | Falar até a pessoa se afastar da ideia.
у=até ceder + говори\`ть=falar | convencer | Falar até a pessoa aceitar.

@pis a1u20 пис escrever
за=guardar + пи\`ска=escrito | bilhete | Uma coisa escrita pra guardar.
по\`д=embaixo + пись=escrita | assinatura | A escrita que fica embaixo.
на\`д=em cima + пись=escrita | inscrição, escrito na parede | A escrita que fica em cima da pedra ou da parede.
пере=de um lado ao outro + пи\`ска=escrito | troca de mensagens | O escrito vai e volta.
ру\`ко=mão + пись=escrita | manuscrito | Escrito à mão.
жи\`во=vivo + пись=escrita | pintura | Escrever o que é vivo.
писа\`=escrever + тель=quem faz | escritor | Quem escreve.

@tel a1u4 тель quem faz
учи\`=ensinar + тель=quem faz | professor | Quem ensina.
писа\`=escrever + тель=quem faz | escritor | Quem escreve.
чита\`=ler + тель=quem faz | leitor | Quem lê.
води\`=dirigir + тель=quem faz | motorista | Quem dirige.
строи\`=construir + тель=quem faz | construtor | Quem constrói.
покупа\`=comprar + тель=quem faz | comprador, cliente | Quem compra.
жи\`=viver + тель=quem faz | morador | Quem vive no lugar.
зри\`=ver + тель=quem faz | espectador | Quem vê o espetáculo.
победи\`=vencer + тель=quem faz | vencedor | Quem vence.
люби\`=amar + тель=quem faz | fã, amador | Quem ama aquilo.

@rabot a1u19 работ trabalhar
рабо\`т=trabalhar + ник=quem é disso | trabalhador | Quem é do trabalho.
без=sem + рабо\`тный=trabalho | desempregado | Quem está sem trabalho.
под=por baixo + рабо\`тка=trabalho | bico, trabalho extra | O trabalho que fica por baixo do principal.
за=pra si + рабо\`тать=trabalhar | ganhar dinheiro trabalhando | Trabalhar e trazer pra si.
раз=desdobrar + рабо\`тчик=quem trabalha | desenvolvedor | Quem desdobra uma ideia em projeto.

@uch a1u4 уч ensinar e aprender
уч=aprender + ени\`к=quem é disso | aluno | Quem é do aprender.
уче\`б=estudo + ник=coisa pra isso | livro didático | A coisa feita pro estudo.
на=até conseguir + у\`ка=aprender | ciência | O que se aprendeu até saber de verdade.
вы\`=até o fim + учить=aprender | aprender de cor | Aprender até ficar pronto.
на=até conseguir + учи\`ться=aprender | aprender a fazer | Aprender até saber fazer.

@vod a2u13 вод conduzir
пере=de um lado ao outro + во\`д=conduzir | tradução | Levar a frase de uma língua pra outra.
вы\`=pra fora + вод=conduzir | conclusão | O que você tira de tudo.
раз=cada um pra um lado + во\`д=conduzir | divórcio | Cada um é levado pra um lado.
экскурсо=passeio + во\`д=conduzir | guia de turismo | Quem conduz o passeio.
руко=mão + води\`тель=quem conduz | chefe | Quem conduz pela mão.

@voda a1u7 вод água
водо=água + па\`д=cair | cachoeira | Água que cai.
водо=água + ла\`з=quem entra | mergulhador | Quem entra na água.
под=embaixo + во\`дный=da água | subaquático | O que fica embaixo da água.
водо=água + прово\`д=conduzir | encanamento | O que conduz a água.
во\`д=água + ка=pequena | vodca | Quer dizer "aguinha".

@kaz a2u11 каз mostrar com palavras
рас=por inteiro + ска\`з=dizer | conto | Dizer a história por inteiro.
за=pra si + ка\`з=dizer | pedido, encomenda | O que você pede pra você.
от=pra longe + ка\`з=dizer | recusa | Dizer pra longe.
при=chegar + ка\`з=dizer | ordem | A palavra que chega e tem que ser cumprida.
у=apontar + ка\`з=dizer | decreto | A palavra que aponta o que fazer.
ска\`з=dizer + ка=coisa | conto de fadas | Uma coisa contada.

@nos a2u12 нос levar na mão
при=chegar + нести\`=levar | trazer | Chegar levando.
вы\`=pra fora + нос=levar | pra viagem | No café: «на вы\`нос», pra levar pra fora.
под=por baixo + но\`с=levar | bandeja | O que leva por baixo.
пере=de um lado ao outro + но\`с=levar | adiamento, transferência | Levar de um dia pro outro.
носи\`ль=levar + щик=profissão | carregador | A profissão de levar mala.

@stav a2u12 став pôr em pé
вы\`=pra fora + ставка=pôr | exposição | Pôr pra fora, pra todo mundo ver.
до=até + ста\`вка=pôr | entrega | Pôr até a sua porta.
под=embaixo + ста\`вка=pôr | suporte | O que se põe embaixo.
при=junto + ста\`вка=pôr | prefixo | O pedaço que se põe junto da palavra.
о=no lugar + ста\`вить=pôr | deixar | Pôr e deixar ali.
пред=na frente + ста\`вить=pôr | apresentar | Pôr na frente de alguém.

@kryt a2u10 крыт cobrir
от=tirar + кры\`ть=cobrir | abrir | Tirar o que cobre.
за=tapar + кры\`ть=cobrir | fechar | Cobrir por completo.
на=em cima + кры\`ть=cobrir | cobrir, pôr a mesa | Cobrir por cima, com a toalha.
от=tirar + кры\`тие=cobrir | descoberta, inauguração | Tirar o que cobria.
от=tirar + кры\`тка=cobrir | cartão-postal | A carta que vai aberta.
кры\`=cobrir + ша=coisa | telhado | O que cobre a casa.
кры\`ш=cobrir + ка=pequena | tampa | O telhadinho da panela.

@lozh b1u5 лож pôr deitado
по=pronto + ложи\`ть=pôr deitado | pôr deitado | O livro fica deitado na mesa.
при=junto + ложе\`ние=pôr | aplicativo | Uma coisa posta junto do celular.
пред=na frente + ложе\`ние=pôr | proposta, frase | O que se põe na frente dos outros.
об=em volta + ло\`жка=pôr | capa de livro | O que se põe em volta.
от=pra longe + ложи\`ть=pôr | adiar | Pôr pra longe no calendário.

@da a2u9 да dar
с=de volta + да\`ча=dar | troco | O dinheiro que se dá de volta.
про=trocar por + да\`ть=dar | vender | Dar em troca de dinheiro.
от=de volta + да\`ть=dar | devolver | Dar de volta.
пере=de um lado ao outro + да\`ть=dar | passar adiante | «Переда\`й соль»: passa o sal.
вы\`=pra fora + дача=dar | retirada | No aeroporto: «вы\`дача багажа\`», retirada de bagagem.
у=junto de + да\`ча=dar | sorte | O que a vida dá pra você.

@bir b1u6 бор pegar
вы\`=pra fora + бор=pegar | escolha | Pegar um e deixar o resto.
на=em cima + бо\`р=pegar | conjunto, kit | Tudo que se pegou e juntou.
от=separar + бо\`р=pegar | seleção | Pegar e separar os melhores.
со=junto + бра\`ть=pegar | juntar | Pegar tudo e pôr junto.
разо=separar + бра\`ть=pegar | desmontar, analisar | Pegar peça por peça.
у=embora + бо\`рка=pegar | faxina | Pegar tudo e mandar embora.

@nim b1u7 ня pegar
по=pronto + ня\`ть=pegar | entender | Em português também se fala "pegou a ideia?".
при=pra si + ня\`ть=pegar | aceitar | Pegar pra si.
под=de baixo + ня\`ть=pegar | levantar | Pegar por baixo.
об=em volta + ня\`ть=pegar | abraçar | Pegar em volta.
с=tirar de + нять=pegar | tirar, alugar | Pegar de onde estava.
в=pra dentro + нима\`ние=pegar | atenção | Pegar pra dentro da cabeça.

@vid a1u13 вид ver
с=junto + вида\`=ver + ние=coisa | encontro | «До свида\`ния»: até o encontro.
теле=longe + ви\`дение=ver | televisão | Ver de longe.
оче=olho + ви\`дно=ver | óbvio | O olho vê.
пред=antes + ви\`деть=ver | prever | Ver antes.
оче=olho + ви\`дец=quem vê | testemunha | Quem viu com os olhos.
не=não + ви\`димый=que se vê | invisível | O que não se vê.

@drug a1u13 друг amigo
по=junto + дру\`га=amigo | amiga | A mesma raiz de друг.
дру\`ж=amigo + ба=coisa | amizade | O que existe entre amigos.
дру\`ж=amigo + ный=como é | unido | Uma família que se dá bem.
по=começar + дружи\`ться=ser amigo | fazer amizade | Começar a ser amigo.
друже=amigo + лю\`бный=amar | amigável | Que gosta de ter amigos.

@ost b1u10 ость nome de qualidade
но\`в=novo + ость=qualidade | notícia, novidade | O que é novo.
мо\`лод=jovem + ость=qualidade | juventude | O que é ser jovem.
ра\`д=contente + ость=qualidade | alegria | O que é estar contente.
ско\`р=rápido + ость=qualidade | velocidade | Quão rápido é.
тру\`дн=difícil + ость=qualidade | dificuldade | O que é difícil.
возмо\`жн=possível + ость=qualidade | possibilidade | O que é possível.
глу\`п=bobo + ость=qualidade | besteira | O que é bobo.
сме\`л=corajoso + ость=qualidade | coragem | O que é ser corajoso.
незави\`сим=que não depende + ость=qualidade | independência | Não depender de ninguém.

@bez b1u8 без sem
бес=sem + пла\`тный=pagar | grátis | Sem pagar.
без=sem + до\`мный=casa | sem-teto | Sem casa.
без=sem + опа\`сный=perigo | seguro | Sem perigo.
бес=sem + коне\`чный=fim | infinito | Sem fim.
бес=sem + со\`нница=sono | insônia | Sem sono.
без=sem + алкого\`льный=álcool | sem álcool | A cerveja que não tem álcool.
без=sem + вку\`сный=gosto | sem gosto | A comida que não tem sabor.

@lyub a2u4 люб amar
люби\`=amar + мый=que é | favorito, querido | O que é amado.
в=pra dentro + люби\`ться=amar | se apaixonar | Cair dentro do amor.
любо=gostar + пы\`тный=testar | curioso | Quem gosta de testar as coisas.
люб=amar + о\`вь=coisa | amor | O nome do sentimento.

@sneg a2u15 снег neve
снег=neve + ови\`к=feito disso | boneco de neve | O homem feito de neve.
снего=neve + па\`д=cair | nevada, queda de neve | Neve que cai.
снего=neve + хо\`д=andar | moto de neve | O que anda na neve.
снеж=neve + и\`нка=pedacinho | floco de neve | Um pedacinho de neve.
под=embaixo + сне\`жник=neve | flor que nasce na neve | A flor que sai de baixo da neve.

@zeml b1u11 земл terra
под=embaixo + зе\`мный=terra | subterrâneo | O que fica embaixo da terra.
земле=terra + трясе\`ние=tremer | terremoto | A terra treme.
земл=terra + я\`к=quem é disso | conterrâneo | Quem é da mesma terra.
при=junto + земле\`ние=terra | pouso | O avião encosta na terra.

@veshi a2u6 ник coisa feita pra isso
ча\`й=chá + ник=coisa pra isso | chaleira | A coisa pro chá.
холоди\`ль=gelar + ник=coisa pra isso | geladeira | A coisa que gela.
буди\`ль=acordar + ник=coisa pra isso | despertador | A coisa que acorda você.
са\`хар=açúcar + ница=coisa pra isso | açucareiro | O lugar do açúcar.
гости\`=hóspede + ница=lugar disso | hotel | O lugar dos hóspedes.
боль=dor + ни\`ца=lugar disso | hospital | O lugar de quem está com dor.

@duas b1u12 duas raízes juntas
пыле=pó + со\`с=sugar | aspirador de pó | O que suga o pó.
небо=céu + скрёб=raspar | arranha-céu | O mesmo desenho do português: raspa o céu.
пеше=a pé + хо\`д=andar | pedestre | Quem anda a pé.
паро=vapor + хо\`д=andar | barco a vapor | O que anda a vapor.
мясо=carne + ру\`бка=picar | moedor de carne | O que pica a carne.
соко=suco + выжима\`лка=espremer | espremedor | O que espreme o suco.
мыше=rato + ло\`вка=pegar | ratoeira | O que pega o rato.
`;

export type Pedacinho = { t: string; s: string };
export type ItemPeca = { p: Pedacinho[]; palavra: string; pt: string; nota: string };
export type Familia = { id: string; desde: string; raiz: string; s: string; itens: ItemPeca[] };

let lidas: Familia[] | null = null;
export function familias(): Familia[] {
  if (lidas) return lidas;
  lidas = [];
  for (const l of texto.split('\n')) {
    const x = l.trim();
    if (!x) continue;
    if (x[0] === '@') {
      const [id, desde, raiz, ...s] = x.slice(1).split(' ');
      lidas.push({ id, desde, raiz, s: s.join(' '), itens: [] });
      continue;
    }
    const [ped, pt, nota] = x.split('|').map(y => y.trim());
    const p = ped.split(' + ').map(y => { const [t, s] = y.split('='); return { t: t.trim(), s: s.trim() }; });
    lidas[lidas.length - 1].itens.push({ p, palavra: p.map(y => y.t).join(''), pt, nota });
  }
  return lidas;
}
