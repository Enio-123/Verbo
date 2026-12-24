// Letra de mão russa, desenhada traço a traço na ordem em que se escreve.
// Cada letra: largura + traços. Um traço é uma lista de pontos "x,y" por onde a caneta passa
// (y cresce pra cima: 0 é a linha, 100 é a altura das letras baixas). "!" marca uma quina.
const T: Record<string, string> = {
  а: '100|72,84 48,100 14,72 10,34 34,0 62,28 78,100! 74,30 88,0 112,34',
  б: '92|70,80 46,98 14,72 10,32 38,0 72,26 76,64 44,120 46,170 78,196 108,190',
  в: '92|8,18 40,96 62,170 48,200 30,168 24,60 30,12 52,0 80,24 78,72 52,92 34,80! 66,82 100,92',
  г: '70|8,72 26,100 48,88 44,60 26,34 28,8 48,0 78,34',
  д: '100|72,84 48,100 14,72 10,34 34,0 62,28 78,100! 74,-40 52,-98 28,-84 40,-44 112,34',
  е: '78|6,40 44,48 66,76 46,100 18,80 12,36 38,0 88,34',
  ё: '78|6,40 44,48 66,76 46,100 18,80 12,36 38,0 88,34|30,132 31,134|60,132 61,134',
  ж: '128|8,82 26,100 46,72 42,24 22,0 6,16|66,100 66,0|126,84 106,100 80,70 84,22 108,0 138,34',
  з: '84|12,82 34,100 56,82 46,58 26,52! 56,42 64,4 52,-70 30,-98 14,-78 30,-40 94,34',
  и: '112|6,66 22,100! 20,34 36,0 62,24 82,100! 80,34 94,0 122,34',
  й: '112|6,66 22,100! 20,34 36,0 62,24 82,100! 80,34 94,0 122,34|40,142 56,126 76,144',
  к: '92|6,66 22,100! 20,0|80,94 62,98 24,48! 50,46 58,14 76,0 102,34',
  л: '96|0,12 12,0 30,24 60,100! 62,30 76,0 106,34',
  м: '132|0,12 12,0 28,24 50,100! 58,2! 66,30 96,100! 98,30 112,0 142,34',
  н: '112|6,66 22,100! 20,0|20,50 50,56 80,50|82,100 80,30 94,0 122,34',
  о: '92|64,90 44,100 14,72 10,34 36,0 66,24 74,66 60,96 102,88',
  п: '112|6,66 22,100! 20,0! 26,46 58,96 80,88 80,30 94,0 122,34',
  р: '112|6,66 24,100! 22,-96! 26,20 34,54 62,98 82,86 82,30 96,0 124,34',
  с: '80|68,80 48,100 16,74 12,34 38,0 90,34',
  т: '158|6,66 22,100! 20,0! 26,46 54,96 72,86 72,0! 78,46 106,96 126,86 126,30 140,0 168,34',
  у: '104|6,66 22,100! 20,38 38,4 64,30 82,100! 78,-40 56,-98 32,-84 44,-44 114,34',
  ф: '132|58,78 40,100 10,72 8,30 34,0 58,24|60,190 60,-96|62,78 88,100 116,72 114,28 88,0 62,24',
  х: '104|10,82 28,100 48,70 46,28 24,0 6,16|98,84 78,100 54,70 54,28 80,0 114,34',
  ц: '116|6,66 22,100! 20,34 36,0 62,24 82,100! 80,30 90,0! 104,-24 92,-46 82,-28 126,30',
  ч: '108|8,74 22,100 26,66 44,50 68,60 80,100! 78,30 92,0 118,34',
  ш: '160|6,66 22,100! 20,34 34,0 56,22 74,100! 72,34 86,0 108,22 126,100! 124,30 138,0 170,34',
  щ: '166|6,66 22,100! 20,34 34,0 56,22 74,100! 72,34 86,0 108,22 126,100! 124,30 134,0! 148,-24 136,-46 126,-28 176,30',
  ъ: '104|2,84 16,100 42,96! 38,34 52,0 80,12 78,46 40,44',
  ы: '132|6,66 22,100! 20,30 36,0 62,12 60,46 22,42|100,100 98,30 112,0 142,34',
  ь: '80|6,66 22,100! 20,30 36,0 64,12 62,46 22,42',
  э: '84|8,80 30,100 64,74 66,30 38,0 8,18|24,52 66,54',
  ю: '142|6,66 22,100! 20,0|20,50 50,54|104,90 86,100 56,72 52,34 78,0 106,24 116,66 104,90 142,86',
  я: '96|0,8 14,0 36,28 56,54! 32,58 28,82 44,100 68,100!|68,100 62,30 76,0 106,34',
};

export type Traco = [number, number][];
export type Letra = { larg: number; tracos: Traco[] };

const INCL = 0.24; // inclinação da letra de mão
function curva(def: string): Traco {
  const p = def.trim().split(/\s+/).map(s => { const q = s.endsWith('!'); const [x, y] = s.replace('!', '').split(',').map(Number); return { x, y, q }; });
  const r: Traco = [];
  for (let i = 0; i < p.length - 1; i++) {
    const b = p[i], c = p[i + 1], a = b.q || !i ? { x: 2 * b.x - c.x, y: 2 * b.y - c.y } : p[i - 1], d = c.q || i + 2 >= p.length ? { x: 2 * c.x - b.x, y: 2 * c.y - b.y } : p[i + 2];
    const n = Math.max(6, Math.round(Math.hypot(c.x - b.x, c.y - b.y) / 7));
    for (let k = i ? 1 : 0; k <= n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      const f = (u: 'x' | 'y') => 0.5 * (2 * b[u] + (c[u] - a[u]) * t + (2 * a[u] - 5 * b[u] + 4 * c[u] - d[u]) * t2 + (3 * b[u] - a[u] - 3 * c[u] + d[u]) * t3);
      const y = f('y');
      r.push([f('x') + y * INCL, y]);
    }
  }
  return r;
}
const feitas: Record<string, Letra> = {};
export function letraMao(c: string): Letra | null {
  const d = T[c];
  if (!d) return null;
  return (feitas[c] ??= (() => { const [w, ...ts] = d.split('|'); return { larg: +w, tracos: ts.map(curva) }; })());
}
/** Palavra inteira: junta as letras, ligando a saída de uma na entrada da outra. */
export function palavraMao(p: string): { larg: number; letras: { c: string; tracos: Traco[] }[] } {
  let x = 0;
  const letras = [...p.toLowerCase().replace(/`/g, '')].map(c => {
    const l = letraMao(c);
    if (!l) { x += 60; return { c, tracos: [] as Traco[] }; }
    const tracos = l.tracos.map(t => t.map(([a, b]) => [a + x, b] as [number, number]));
    x += l.larg;
    return { c, tracos };
  });
  return { larg: x + 30, letras };
}
export const ALFABETO_MAO = Object.keys(T);

// Treino: letras que enganam quem lê com olho de alfabeto latino, depois palavras.
export const armadilhas: { c: string; parece: string; dica: string }[] = [
  { c: 'т', parece: 'm', dica: 'Três perninhas. Na letra de mão o т vira o nosso m.' },
  { c: 'д', parece: 'g', dica: 'Uma bolinha com a perna pra baixo, igual ao nosso g.' },
  { c: 'п', parece: 'n', dica: 'Duas perninhas com arco em cima, igual ao nosso n.' },
  { c: 'и', parece: 'u', dica: 'Duas perninhas com a volta embaixo, igual ao nosso u.' },
  { c: 'р', parece: 'p', dica: 'Parece p, mas o som é r.' },
  { c: 'в', parece: 'b', dica: 'Parece um b com laço, mas o som é v.' },
  { c: 'г', parece: 's', dica: 'Uma ondinha: parece um s ao contrário.' },
  { c: 'у', parece: 'y', dica: 'Igual ao nosso y. O som é u.' },
  { c: 'ш', parece: 'w', dica: 'Três perninhas com a volta embaixo.' },
  { c: 'л', parece: 'i', dica: 'Parece um i sem pingo, com um ganchinho antes, na linha. O som é l.' },
];
// Uma palavra por linha, na ordem: das que têm só letras fáceis pras que mais enganam.
export const palavrasMao: { desde: string; ru: string; pt: string }[] = `alf1 мама mamãe|alf1 так assim|alf2 он ele|alf2 кот gato|alf3 вода água|alf3 дом casa|alf4 чай chá|alf5 июнь junho|a1u1 привет oi|a1u1 спасибо obrigado|a1u2 это isto|a1u3 папа papai|a1u3 брат irmão|a1u4 город cidade|a1u5 читать ler|a1u7 хлеб pão|a1u7 рыба peixe|a1u8 школа escola|a1u10 новый novo|a1u11 время tempo|a1u12 вторник terça-feira|a1u13 цветы flores|a1u15 вчера ontem|a1u16 поезд trem|a1u18 счёт conta|a1u20 танцы dança|a1u21 живот barriga|a2u1 погода tempo, clima|a2u3 деньги dinheiro|a2u6 друзья amigos|a2u7 учитель professor|a2u9 билет passagem|a2u15 улица rua|a2u17 этаж andar|a2u20 паспорт passaporte|b1u5 чтобы para que|b1u8 письмо carta|b1u12 пока enquanto|b1u17 природа natureza|b2u7 мнение opinião|b2u13 учительница professora|c1u3 тишина silêncio`
  .split('|').map(l => { const [desde, ru, ...pt] = l.split(' '); return { desde, ru, pt: pt.join(' ') }; });
// Bilhetes, quadros e receitas pra ler na letra de mão. No papel aparecem sem a marca da força, como na vida real.
export type Escrito = { id: string; desde: string; onde: 'bilhete' | 'quadro' | 'receita'; ru: string; pt: string; erradas: string[] };
export const bilhetes: Escrito[] = (([
  ['a1u7', 'bilhete', "Купи' хлеб и молоко'. Ма'ма", 'Compra pão e leite. Mamãe', 'Compra pão e água. Mamãe', 'Come o pão com leite. Mamãe'],
  ['a1u8', 'bilhete', "Я в шко'ле. Ключ на столе'.", 'Estou na escola. A chave está na mesa.', 'Estou em casa. A chave está na escola.', 'Estou na escola. A mesa está em casa.'],
  ['a1u12', 'bilhete', "Позвони' мне в пять часо'в.", 'Me liga às cinco horas.', 'Me espera por cinco horas.', 'Me liga às nove horas.'],
  ['a1u16', 'bilhete', "Я иду' в магази'н. Приду' в шесть.", 'Vou à loja. Chego às seis.', 'Vou à loja. Chego às sete.', 'Estou no trabalho. Chego às seis.'],
  ['a1u18', 'quadro', "Сего'дня: борщ, блины' с мёдом, чай с лимо'ном.", 'Hoje: borsch, blinis com mel, chá com limão.', 'Hoje: borsch, pão com mel, chá com leite.', 'Amanhã: sopa, blinis com carne, chá com limão.'],
  ['a2u4', 'quadro', "Обе'д с двена'дцати до трёх. В суббо'ту кафе' не рабо'тает.", 'Almoço das doze às três. No sábado o café não abre.', 'Almoço das duas às três. No sábado o café abre cedo.', 'Almoço das doze às três. No domingo o café não abre.'],
  ['a2u6', 'bilhete', "Ушёл с дру'гом в парк. Суп в холоди'льнике.", 'Saí com um amigo pro parque. A sopa está na geladeira.', 'Saí com um amigo pro teatro. A sopa está no fogão.', 'Saí sem o cachorro pro parque. A sopa está na geladeira.'],
  ['a2u8', 'receita', "Блины': два яйца', стака'н молока', стака'н муки'. Жа'рить на ма'сле.", 'Blinis: dois ovos, um copo de leite, um copo de farinha. Fritar na manteiga.', 'Blinis: dois ovos, um copo de água, um copo de açúcar. Fritar na manteiga.', 'Pão: três ovos, um copo de leite, um copo de farinha. Assar no forno.'],
  ['a2u11', 'bilhete', "За'втра бу'ду до'ма. Приходи'те пить чай!", 'Amanhã vou estar em casa. Venham tomar chá!', 'Ontem eu estava em casa. Obrigado pelo chá!', 'Amanhã não vou estar em casa. Tomem chá!'],
  ['b1u3', 'receita', "Сала'т: огурцы', помидо'ры, лук, смета'на. Соль не забы'ть!", 'Salada: pepinos, tomates, cebola, smetana. Não esquecer o sal!', 'Salada: batatas, tomates, cebola, smetana. Sem sal!', 'Sopa: pepinos, cenoura, cebola, leite. Não esquecer o sal!'],
  ['b1u9', 'bilhete', "Не забу'дь поли'ть цветы' и закры'ть окно'!", 'Não esquece de regar as flores e fechar a janela!', 'Não esquece de comprar flores e abrir a janela!', 'Não esquece de regar as flores e abrir a porta!'],
  ['b1u12', 'bilhete', "Пока' ты спал, звони'ла твоя' сестра'.", 'Enquanto você dormia, sua irmã ligou.', 'Enquanto você ligava, sua irmã dormia.', 'Quando você acordar, liga pra sua irmã.'],
] as const).map(([desde, onde, ru, pt, ...erradas], i) => ({ id: `b${i + 1}`, desde, onde, ru: ru.replace(/'/g, '`'), pt, erradas })));
