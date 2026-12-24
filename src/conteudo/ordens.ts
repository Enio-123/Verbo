import { comCrase } from '../metodo/ler';

// Ordens: "Coloca o livro na mesa". Ele ouve, pega o objeto e põe no lugar.
// Se entendeu errado, o objeto vai parar no lugar errado e o app diz em russo onde ele ficou.

/** Lugares da sala: pra onde vai (com movimento) e onde fica (parado). */
export type Lugar = { id: string; pt: string; vai: string; fica: string };
const L = (id: string, pt: string, vai: string, fica: string): Lugar => ({ id, pt, vai: comCrase(vai), fica: comCrase(fica) });
export const lugares: Lugar[] = [
  L('mesa', 'em cima da mesa', 'на стол', "на столе'"),
  L('sobmesa', 'embaixo da mesa', 'под стол', "под столо'м"),
  L('cadeira', 'na cadeira', 'на стул', "на сту'ле"),
  L('sobcadeira', 'embaixo da cadeira', 'под стул', "под сту'лом"),
  L('sofa', 'no sofá', "на дива'н", "на дива'не"),
  L('prateleira', 'na prateleira', "на по'лку", "на по'лке"),
  L('janela', 'no parapeito da janela', "на окно'", "на окне'"),
  L('caixa', 'dentro da caixa', "в коро'бку", "в коро'бке"),
  L('atrascaixa', 'atrás da caixa', "за коро'бку", "за коро'бкой"),
  L('bolsa', 'na bolsa', "в су'мку", "в су'мке"),
  L('chao', 'no chão', "на' пол", "на полу'"),
  L('parede', 'na parede', "на сте'ну", "на стене'"),
  L('armario', 'no armário', 'в шкаф', "в шкафу'"),
  L('porta', 'atrás da porta', "за дверь", "за две'рью"),
];
export const lugar = (id: string) => lugares.find(l => l.id === id)!;

/** Objetos: nome, e a forma de quem recebe a ação (que é a que aparece na ordem). */
export type Objeto = { id: string; pt: string; nome: string; acc: string; pl?: boolean };
const O = (id: string, pt: string, nome: string, acc: string, pl?: boolean): Objeto => ({ id, pt, nome: comCrase(nome), acc: comCrase(acc), pl });
export const objetos: Objeto[] = [
  O('livro', 'o livro', "кни'га", "кни'гу"),
  O('xicara', 'a xícara', "ча'шка", "ча'шку"),
  O('chave', 'a chave', 'ключ', 'ключ'),
  O('telefone', 'o celular', "телефо'н", "телефо'н"),
  O('maca', 'a maçã', "я'блоко", "я'блоко"),
  O('gorro', 'o gorro', "ша'пка", "ша'пку"),
  O('abajur', 'a luminária', "ла'мпа", "ла'мпу"),
  O('flor', 'a flor', "цвето'к", "цвето'к"),
  O('quadro', 'o quadro', "карти'на", "карти'ну"),
  O('bola', 'a bola', 'мяч', 'мяч'),
  O('gato', 'o gato', 'кот', "кота'"),
  O('carta', 'a carta', "письмо'", "письмо'"),
];
export const objeto = (id: string) => objetos.find(o => o.id === id)!;
const maiuscula = (s: string) => s[0].toUpperCase() + s.slice(1);
/** Dois objetos também servem de lugar: a chave vai dentro do livro, o telefone dentro do gorro. */
export const DENTRO: Record<string, string> = { livro: 'в кни`ге', gorro: 'в ша`пке' }, DENTRO_PT: Record<string, string> = { livro: 'dentro do livro', gorro: 'dentro do gorro' };
export const fica = (l: string) => DENTRO[l] ?? lugar(l).fica, ficaPt = (l: string) => DENTRO_PT[l] ?? lugar(l).pt;
/** Frase de onde a coisa ficou: «Кни`га на столе`.» */
export const ondeFicou = (o: string, l: string) => `${maiuscula(objeto(o).nome)} ${fica(l)}.`;

// @unidade
// objeto lugar | ordem | português       (várias etapas: objeto lugar + objeto lugar)
const sala = `
@a1u22
livro mesa | Положи' кни'гу на стол. | Coloca o livro na mesa.
xicara mesa | Поста'вь ча'шку на стол. | Põe a xícara na mesa.
maca caixa | Положи' я'блоко в коро'бку. | Coloca a maçã na caixa.
chave bolsa | Положи' ключ в су'мку. | Coloca a chave na bolsa.
bola sobmesa | Положи' мяч под стол. | Coloca a bola embaixo da mesa.
telefone cadeira | Положи' телефо'н на стул. | Coloca o celular na cadeira.
flor janela | Поста'вь цвето'к на окно'. | Põe a flor na janela.
gato sofa | Посади' кота' на дива'н. | Põe o gato no sofá.
livro prateleira | Поста'вь кни'гу на по'лку. | Põe o livro na prateleira.
gorro armario | Положи' ша'пку в шкаф. | Coloca o gorro no armário.
quadro parede | Пове'сь карти'ну на сте'ну. | Pendura o quadro na parede.
abajur mesa | Поста'вь ла'мпу на стол. | Põe a luminária na mesa.
@a2u17
maca sobcadeira | Спрячь я'блоко под стул. | Esconde a maçã embaixo da cadeira.
bola atrascaixa | Спрячь мяч за коро'бку. | Esconde a bola atrás da caixa.
gato caixa | Посади' кота' в коро'бку. | Põe o gato na caixa.
carta porta | Спрячь письмо' за дверь. | Esconde a carta atrás da porta.
xicara chao | Поста'вь ча'шку на' пол. | Põe a xícara no chão.
telefone bolsa | Убери' телефо'н в су'мку. | Guarda o celular na bolsa.
quadro porta | Поста'вь карти'ну за дверь. | Põe o quadro atrás da porta.
abajur prateleira | Поста'вь ла'мпу на по'лку. | Põe a luminária na prateleira.
chave mesa + maca bolsa | Положи' ключ на стол, а я'блоко в су'мку. | Coloca a chave na mesa e a maçã na bolsa.
livro sofa + telefone sobmesa | Положи' кни'гу на дива'н, а телефо'н под стол. | Coloca o livro no sofá e o celular embaixo da mesa.
gorro cadeira + bola caixa | Положи' ша'пку на стул, а мяч в коро'бку. | Coloca o gorro na cadeira e a bola na caixa.
flor mesa + xicara janela | Поста'вь цвето'к на стол, а ча'шку на окно'. | Põe a flor na mesa e a xícara na janela.
@b1u9
gato armario | Попроси' кота' посиде'ть в шкафу'. | Peça pro gato ficar um pouco no armário.
carta livro | Вложи' письмо' в кни'гу. | Enfia a carta dentro do livro.
chave gorro | Спрячь ключ в ша'пку. | Esconde a chave no gorro.
livro caixa + chave atrascaixa | Убери' кни'гу в коро'бку, а ключ спрячь за ней. | Guarda o livro na caixa e esconde a chave atrás dela.
maca prateleira + gato sobmesa | Я'блоко положи' на по'лку, а кота' посади' под стол. | A maçã, põe na prateleira. O gato, embaixo da mesa.
xicara sobcadeira | Не ставь ча'шку на стул, поста'вь её под стул. | Não põe a xícara na cadeira, põe embaixo dela.
telefone janela | Е'сли телефо'н ещё не на окне', положи' его' туда'. | Se o celular ainda não está na janela, coloca lá.
quadro parede + gorro porta | Пове'сь карти'ну, а ша'пку, кото'рая тебе' не нужна', спрячь за дверь. | Pendura o quadro, e o gorro, que você não precisa, esconde atrás da porta.
`;

// Ordens com o corpo e com o celular na mão. s = o sensor que confere sozinho; q = ele mostra o que entendeu.
// tipo | ordem | português | errada pt | errada pt
const corpo = `
@a1u21
s sacode | Потряси' телефо'н! | Balança o celular!
s vira | Поверни' телефо'н! | Gira o celular!
s baixo | Положи' телефо'н экра'ном вниз. | Coloca o celular com a tela pra baixo.
q | Встань. | Levanta. | Senta. | Deita.
q | Сядь. | Senta. | Levanta. | Pula.
q | Откро'й дверь. | Abre a porta. | Fecha a porta. | Abre a janela.
q | Закро'й глаза'. | Fecha os olhos. | Abre os olhos. | Fecha a boca.
q | Подними' ру'ку. | Levanta a mão. | Baixa a mão. | Levanta o pé.
s passos | Сде'лай пять шаго'в. | Dá cinco passos.
s pula | Попры'гай! | Pula um pouco!
@a2u15
s esquerda | Поверни'сь нале'во. | Vira pra esquerda.
s direita | Поверни'сь напра'во. | Vira pra direita.
s volta | Поверни'сь круго'м. | Dá meia-volta.
q | Подойди' к окну' и посмотри' на у'лицу. | Vai até a janela e olha pra rua. | Vai até a porta e olha pra trás. | Abre a janela e grita.
q | Дотро'нься до но'са ле'вой руко'й. | Encosta no nariz com a mão esquerda. | Encosta no nariz com a mão direita. | Encosta na orelha com a mão esquerda.
q | Встань и помаши' руко'й. | Levanta e acena com a mão. | Senta e acena com a mão. | Levanta e bate palma.
s frente | Сде'лай два шага' вперёд и останови'сь. | Dá dois passos pra frente e para.
q | Найди' что'-нибудь кра'сное и покажи' на него'. | Acha alguma coisa vermelha e aponta pra ela. | Acha alguma coisa azul e aponta pra ela. | Acha alguma coisa vermelha e guarda.
q | Возьми' что'-нибудь со стола' и положи' обра'тно. | Pega alguma coisa da mesa e põe de volta. | Pega alguma coisa do chão e guarda. | Põe o celular na mesa.
s parado | Стой и не дви'гайся пять секу'нд. | Fica parado, sem se mexer, por cinco segundos.
@b1u9
q | Обойди' стул и сядь на него'. | Dá a volta na cadeira e senta nela. | Empurra a cadeira e fica de pé. | Senta no chão ao lado da cadeira.
q | Не встава'й, про'сто подними' о'бе ноги'. | Não levanta, só ergue as duas pernas. | Levanta e fica num pé só. | Sem sentar, dobra os joelhos.
s pulaate | Попры'гай, пока' я не скажу' «стоп». | Pula até eu dizer "stop".
q | Подойди' к две'ри, но не открыва'й её. | Vai até a porta, mas não abre. | Abre a porta, mas não sai. | Fecha a porta e volta.
q | Дотро'нься до того', что стои'т бли'же всего' к тебе'. | Encosta no que está mais perto de você. | Encosta no que está mais longe de você. | Aponta pro que está mais perto de você.
s baixocima | Снача'ла поверни' телефо'н экра'ном вниз, а пото'м вверх. | Primeiro vira o celular com a tela pra baixo, depois pra cima.
q | Похло'пай в ладо'ши сто'лько раз, ско'лько букв в сло'ве «мо'ре». | Bate palma tantas vezes quantas letras tem na palavra "мо'ре". | Bate palma uma vez pra cada vogal de "мо'ре". | Diz as letras da palavra "мо'ре".
q | Пройди'сь по ко'мнате так, как бу'дто ты опа'здываешь. | Anda pelo quarto como se estivesse atrasado. | Anda pelo quarto como se estivesse com sono. | Sai do quarto porque está atrasado.
s sacode1 | Встряхни' телефо'н, но то'лько оди'н раз. | Sacode o celular, mas só uma vez.
q | Ляг на' пол, а е'сли не хо'чешь, про'сто сядь. | Deita no chão, ou, se não quiser, só senta. | Deita no sofá e dorme. | Senta no chão e depois deita.
`;

export type Ordem = { desde: string; ru: string; pt: string; passos: [string, string][] };
export type OrdemCorpo = { desde: string; ru: string; pt: string; sensor?: string; erradas: string[] };

let oa: Ordem[] | null = null, ob: OrdemCorpo[] | null = null;
export function ordensSala(): Ordem[] {
  if (oa) return oa;
  oa = []; let desde = '';
  for (const crua of sala.split('\n')) {
    const l = comCrase(crua.trim());
    if (!l) continue;
    if (l[0] === '@') { desde = l.slice(1).trim(); continue; }
    const [onde, ru, pt] = l.split(' | ');
    oa.push({ desde, ru, pt, passos: onde.split(' + ').map(p => p.trim().split(' ') as [string, string]) });
  }
  return oa;
}
export function ordensCorpo(): OrdemCorpo[] {
  if (ob) return ob;
  ob = []; let desde = '';
  for (const crua of corpo.split('\n')) {
    const l = comCrase(crua.trim());
    if (!l) continue;
    if (l[0] === '@') { desde = l.slice(1).trim(); continue; }
    const [tipo, ru, pt, ...erradas] = l.split('|').map(x => x.trim());
    ob.push({ desde, ru, pt, sensor: tipo[0] === 's' ? tipo.slice(2) : undefined, erradas });
  }
  return ob;
}
