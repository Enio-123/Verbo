// Mapa do movimento: cada verbo é um caminho desenhado. A peça da frente muda o caminho.
// Coordenadas no desenho de 320 x 226 (casa no alto, calçada, rua embaixo).
export type Caminho = 'dentro' | 'fora' | 'perto' | 'longe' | 'atravessa' | 'passa' | 'volta' | 'atras' | 'ate' | 'chega' | 'embora' | 'ida' | 'idavolta';
export type Movimento = { peca: string; verbo: string; frase: string; pt: string; s: string; c: Caminho; meio: 'pe' | 'carro' };
export type Grupo = { id: string; desde: string; titulo: string; /** nome curto, com os verbos */ curto: string; base: string; itens: Movimento[] };

export const TRAJETO: Record<Caminho, [number, number][]> = {
  dentro: [[200, 116], [200, 62]],
  fora: [[200, 62], [200, 116]],
  perto: [[30, 112], [150, 112]],
  longe: [[150, 112], [30, 112]],
  atravessa: [[76, 197], [76, 112]],
  passa: [[24, 112], [298, 112]],
  volta: [[120, 112], [288, 112], [288, 14], [112, 14], [112, 112]],
  atras: [[60, 112], [118, 112], [118, 14], [200, 14]],
  ate: [[24, 112], [186, 112]],
  chega: [[-16, 112], [200, 112], [200, 62]],
  embora: [[200, 62], [200, 112], [336, 112]],
  ida: [[30, 112], [270, 112]],
  idavolta: [[30, 108], [250, 108], [250, 118], [30, 118]],
};

const g = (id: string, desde: string, titulo: string, curto: string, base: string, meio: 'pe' | 'carro', linhas: [string, string, string, string, string, Caminho][]): Grupo =>
  ({ id, desde, titulo, curto, base, itens: linhas.map(([peca, verbo, frase, pt, s, c]) => ({ peca, verbo, frase, pt, s, c, meio })) });

export const grupos: Grupo[] = [
  g('base', 'a2u8', 'Um caminho ou ida e volta', 'идёт, хо`дит', 'ir a pé', 'pe', [
    ['', 'идёт', 'Он идёт в шко`лу.', 'Ele está indo pra escola.', 'идёт é um caminho só, agora', 'ida'],
    ['', 'хо`дит', 'Он хо`дит в шко`лу.', 'Ele vai à escola sempre.', 'хо`дит é ir e voltar, de costume', 'idavolta'],
  ]),
  g('basecarro', 'a2u8', 'Um caminho ou ida e volta, de carro', 'е`дет, е`здит', 'ir de carro', 'carro', [
    ['', 'е`дет', 'Она` е`дет на рабо`ту.', 'Ela está indo pro trabalho.', 'е`дет é um caminho só, agora', 'ida'],
    ['', 'е`здит', 'Она` е`здит на рабо`ту на маши`не.', 'Ela vai pro trabalho de carro, sempre.', 'е`здит é ir e voltar, de costume', 'idavolta'],
  ]),
  g('hodit', 'b1u2', 'A pé, com oito peças', '-хо`дит', 'хо`дит', 'pe', [
    ['в', 'вхо`дит', 'Он вхо`дит в дом.', 'Ele entra na casa.', 'в- é pra dentro', 'dentro'],
    ['вы', 'выхо`дит', 'Он выхо`дит из до`ма.', 'Ele sai da casa.', 'вы- é pra fora', 'fora'],
    ['под', 'подхо`дит', 'Он подхо`дит к до`му.', 'Ele chega perto da casa.', 'под- é chegar perto, sem entrar', 'perto'],
    ['от', 'отхо`дит', 'Он отхо`дит от до`ма.', 'Ele se afasta da casa.', 'от- é se afastar um pouco', 'longe'],
    ['пере', 'перехо`дит', 'Он перехо`дит у`лицу.', 'Ele atravessa a rua.', 'пере- é de um lado ao outro', 'atravessa'],
    ['про', 'прохо`дит', 'Он прохо`дит ми`мо до`ма.', 'Ele passa pela casa.', 'про- é passar por, sem parar', 'passa'],
    ['об', 'обхо`дит', 'Он обхо`дит дом.', 'Ele dá a volta na casa.', 'об- é em volta', 'volta'],
    ['у', 'ухо`дит', 'Он ухо`дит из до`ма.', 'Ele vai embora de casa.', 'у- é ir embora, sumir da cena', 'embora'],
  ]),
  g('prishol', 'b1u2', 'A pé, com o caminho terminado', '-шёл', 'шёл', 'pe', [
    ['при', 'пришёл', 'Он пришёл домо`й.', 'Ele chegou em casa.', 'при- é chegar no destino', 'chega'],
    ['у', 'ушёл', 'Он ушёл из до`ма.', 'Ele foi embora de casa.', 'у- é ir embora: ele não está mais', 'embora'],
    ['во', 'вошёл', 'Он вошёл в дом.', 'Ele entrou na casa.', 'во- é pra dentro', 'dentro'],
    ['вы', 'вы`шел', 'Он вы`шел из до`ма.', 'Ele saiu da casa.', 'вы- é pra fora', 'fora'],
    ['подо', 'подошёл', 'Он подошёл к до`му.', 'Ele chegou perto da casa.', 'подо- é chegar perto', 'perto'],
    ['пере', 'перешёл', 'Он перешёл у`лицу.', 'Ele atravessou a rua.', 'пере- é de um lado ao outro', 'atravessa'],
    ['про', 'прошёл', 'Он прошёл ми`мо до`ма.', 'Ele passou pela casa.', 'про- é passar por', 'passa'],
    ['до', 'дошёл', 'Он дошёл до до`ма.', 'Ele foi até a casa.', 'до- é até o ponto', 'ate'],
    ['за', 'зашёл', 'Он зашёл за дом.', 'Ele foi pra trás da casa.', 'за- com за é pra trás de', 'atras'],
  ]),
  g('priehal', 'b1u3', 'De carro, com o caminho terminado', '-е`хала', 'е`хала', 'carro', [
    ['при', 'прие`хала', 'Она` прие`хала домо`й.', 'Ela chegou em casa.', 'при- é chegar no destino', 'chega'],
    ['у', 'уе`хала', 'Она` уе`хала из го`рода.', 'Ela foi embora da cidade.', 'у- é ir embora', 'embora'],
    ['подъ', 'подъе`хала', 'Она` подъе`хала к до`му.', 'Ela encostou perto da casa.', 'подъ- é chegar perto', 'perto'],
    ['отъ', 'отъе`хала', 'Она` отъе`хала от до`ма.', 'Ela se afastou da casa.', 'отъ- é se afastar um pouco', 'longe'],
    ['про', 'прое`хала', 'Она` прое`хала ми`мо до`ма.', 'Ela passou pela casa.', 'про- é passar por, sem parar', 'passa'],
    ['объ', 'объе`хала', 'Она` объе`хала вокру`г до`ма.', 'Ela deu a volta na casa.', 'объ- é em volta', 'volta'],
    ['до', 'дое`хала', 'Она` дое`хала до до`ма.', 'Ela foi até a casa.', 'до- é até o ponto', 'ate'],
  ]),
];
