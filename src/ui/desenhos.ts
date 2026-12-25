// O desenho de cada linha das listas. Quem não tem um só seu usa o do tipo.
import type { NomeSimbolo } from './simbolos';

const DO_TIPO: Record<string, NomeSimbolo> = { conversa: 'fala', historia: 'livroaberto', radio: 'radio', cancao: 'musica', caca: 'lupa', real: 'megafone', familia: 'peca', mapa: 'caminho', aspecto: 'pedra', letras: 'escrever', palavras: 'lapis', bilhete: 'nota', licaox: 'peao', partida: 'cronometro', curva: 'onda', foco: 'alvo', sala: 'sofa', corpo: 'corpo', prova: 'diploma', regra: 'lampada', sons: 'orelha', falsos: 'detetive', phrasal: 'peca', emendado: 'raio', tempos: 'ampulheta', traduzido: 'martelo' };
const SO_DELE: Record<string, string> = {
  conversa: 'oi:tchau familia:familia cafe:cha ontem:calendario gosto:coracao rotina:relogio amanha:mapa casa:casa trabalho:mala caminho:bussola doente:termometro melhor:trofeu viagem:mochila sefosse:nuvem entrevista:gravata filme:filme natureza:campo opiniao:joinha reclamar:hotel habitos:brocolis historia:livroaberto futuro:robo',
  historia: 'quem:interrogacao cha:cha cade:lupa segunda:calendario ontem:relogioparede mar:praia cafe:xicara gelo:termometro plano:mapadobrado feira:tomate gato:gato onibus:onibus chuva:guardachuva perdida:bussola quarto:chave trem:trem rio:barco sefosse:nuvem vizinho:porta neve:boneco baikal:peixe carta:envelope voltando:casa lift:elevador fila:pessoa devagar:tartaruga ultima:agua previsao:trovao',
  radio: 'r1:estacao r2:cha r3:cronometro r4:casa r5:sono r6:anel r7:ponte r8:fala r9:peixe r10:sorrindo r11:ampulheta r12:bandeirao',
  cancao: 'chizhik:passaro kalinka:cereja ukhnem:barco ochi:olhos korobeiniki:sacolas',
  real: 'r1:tchau r2:porta r3:joinha r4:fala r5:presente r6:pessoa r7:apontar r8:bussola r9:gente r10:fones',
  caca: 'c1:colher c2:cenoura c3:cama c4:morango c5:calca c6:folha c7:frigideira c8:camiseta c9:chuveiro c10:mochila c11:cidade c12:casaco c13:tomada c14:arvore c15:salada',
  familia: 'hod:andar let:aviao ezd:carro govor:fala pis:escrever tel:professor rabot:mecanico uch:livro vod:metro voda:agua kaz:apontar nos:sacolas stav:vaso kryt:porta lozh:cama da:presente bir:mao nim:elevador vid:olhos drug:abraco ost:brilho bez:balde lyub:coracao sneg:floco zeml:mundo veshi:xicara',
  mapa: 'base:andar basecarro:carro hodit:pe prishol:porta priehal:estacao',
  aspecto: '0:pedra 1:calendario 2:ampulheta 3:pare 4:livroaberto 5:trofeu',
  licaox: 'x1:peao x2:desenho x3:seta x4:balanca x5:mao x6:rei x7:caderno x8:porta x9:raio x10:cronometro x11:trofeu x12:cantor',
  sala: 'a1u22:sofa a2u17:caixa b1u9:detetive',
  corpo: 'a1u21:telefone a2u15:bussola b1u9:dancar',
  sons: 'ship:navio bad:cama day:dia think:cerebro walk:andar hungry:hamburguer chair:cadeira treze:relogio three:arvore cat:gato head:rosa tip:fritas cold:frio worked:trabalho ice:olhos want:coracao thin:passaro them:gente pull:nadar',
  falsos: 'porta:porta cidade:biblioteca verbos:microfone casa:casa gente:gente trabalho:trabalho jornal:jornal conversa:fala livro:livro',
  phrasal: 'up1:escalar down:cadeira onoff:lampada off:tomada out:festa back:caminho in:chave away:lixeira for:lupa after:correr up2:vassoura over:ponte on2:caminhao tres1:abraco tres2:estrela out2:ideia c1:calendario',
  emendado: 'gonna:raio gotta:correr lemme:olhos whaddaya:interrogacao ligada:clipe tch:tchau him:fala kinda:leite shoulda:nuvem dunno:oculosescuros',
  tempos: 'agora:relogio ontem:calendario futuro:aviao cortado:telefone algum:filme ate:casa costume:piano antes:porta marcado:dente prazo:bandeirao',
  traduzido: 'estar:bolo falta:lupa pergunta:fala ele:mulher nomes:gente dono:chave tempo:chuva passado:praia comparar:regua duplas:onibus ordem:carro desde:ampulheta palavras:xicara to:nadar concordo:joinha fino:gravata',
};
// As mesmas listas no inglês. O id começa por "e-", que aqui fica de fora.
const DO_INGLES: Record<string, string> = {
  conversa: 'oi:tchau familia:familia gosto:coracao lanche:cachorroquente rotina:relogio casa:casa agora:cronometro loja:camiseta ontem:calendario planos:mapa melhor:trofeu doente:termometro ja:aviao caminho:bussola viagem:hamburguer sefosse:dinheiro misterio:lupa filme:filme entrevista:gravata reclamar:hotel opiniao:joinha historia:livroaberto papo:oculosescuros futuro:robo',
  historia: 'quem:interrogacao cafe:xicara gato:gato segunda:calendario cade:lupa ligacao:telefone bone:bone escola:escola praia:praia plano:mapadobrado torta:torta ladrao:luvas consulta:estetoscopio direita:seta sechover:guardachuva ninguem:biscoito gelo:termometro oceano:onda chao:detetive chegamos:relogioparede perguntas:robo deserto:cacto culpa:vaca motel:vela copo:agua neve:floco previsao:trovao ultima:bandeirao',
  radio: 'r1:carro r2:envelope r3:ponte r4:vela r5:coracao r6:lupa r7:obra r8:pessoa r9:carta r10:balao r11:gasolina r12:praia',
  cancao: 'row:barco mountain:montanha ballgame:beisebol range:campo shenandoah:violao',
  caca: 'c1:lapis c2:banana c3:frigideira c4:cama c5:semaforo c6:morango c7:calca c8:folha c9:camiseta c10:mala c11:salada c12:fabrica c13:tomada c14:arvore c15:sorvete',
};
const POR_ID = Object.fromEntries(Object.entries(SO_DELE).map(([tipo, t]) => [tipo, Object.fromEntries(t.split(' ').map(p => p.split(':')))])) as Record<string, Record<string, NomeSimbolo>>;
const POR_ID_EN = Object.fromEntries(Object.entries(DO_INGLES).map(([tipo, t]) => [tipo, Object.fromEntries(t.split(' ').map(p => p.split(':')))])) as typeof POR_ID;
export const desenho = (tipo: keyof typeof DO_TIPO, id = ''): NomeSimbolo => (id.startsWith('e-') ? POR_ID_EN[tipo]?.[id.slice(2)] : POR_ID[tipo]?.[id]) ?? DO_TIPO[tipo];
