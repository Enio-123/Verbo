// "Como soa" em inglês: escreve o som do jeito que um brasileiro lê, separa em batidas e lembra o que a gente costuma fazer diferente.
import { SONS_EN } from '../dados/lexicoEn';
import { nucleo, procurar, simples } from './lexico';

/** Um som: a letra do código (ver lexico_en.py) e se é a vogal forte. */
export type Som = { c: string; forte?: boolean };
const VOGAIS = 'a&@o86e39iIO7uU';
export const ehVogal = (c?: string) => !!c && VOGAIS.includes(c);

let tabela: Map<string, string> | null = null;
function codigo(w: string, chave?: string): string | undefined {
  if (!tabela) { tabela = new Map(); for (const l of SONS_EN.split('\n')) { const i = l.indexOf(' '); tabela.set(l.slice(0, i), l.slice(i + 1)); } }
  return (chave && tabela.get(chave)) || tabela.get(w);
}
const lerCodigo = (s: string): Som[] => { const r: Som[] = []; let f = false; for (const c of s) { if (c === "'") f = true; else if (c === ',') continue; else { r.push(f ? { c, forte: true } : { c }); f = false; } } return r; };
/** Os sons de uma palavra. `forma` escolhe entre dois sons da mesma escrita (read no passado soa "red"). */
export function sons(palavra: string, classe?: string, forma?: number): Som[] {
  const w = simples(nucleo(palavra)), k = codigo(w, classe ? `${w}:${classe}${forma ?? 0}` : undefined);
  if (k) return lerCodigo(k);
  if (/[-\s]/.test(w)) { const ps = w.split(/[-\s]/).map(x => sons(x)); return ps.every(p => p.length) ? ps.flat() : []; }
  if (w.endsWith("'s")) { const b = sons(w.slice(0, -2)), u = b[b.length - 1]?.c; return !b.length ? [] : [...b, ...('szSCJZ'.includes(u) ? [{ c: 'i' }, { c: 'z' }] : 'ptkfT'.includes(u) ? [{ c: 's' }] : [{ c: 'z' }])]; }
  return [];
}

const INICIO = new Set('pl pr bl br tr dr kl kr gl gr fl fr sl sm sn sp st sk sw tw kw dw gw Tr Sr Tw py by ky fy my vy hy spl spr str skr skw spy sky'.split(' '));
export type Batida = { s: Som[]; forte: boolean; txt: string };
/** Separa em batidas (sílabas pelo som). Uma palavra tem tantas batidas quantas vogais ela tem no som, não na escrita. */
export function batidas(ls: Som[]): Batida[] {
  const vs = ls.map((l, i) => (ehVogal(l.c) ? i : -1)).filter(i => i >= 0);
  if (vs.length < 2) return ls.length ? [{ s: ls, forte: true, txt: escreve(ls, 0, ls.length) }] : [];
  const cortes = [0];
  for (let k = 0; k < vs.length - 1; k++) {
    const a = vs[k] + 1, b = vs[k + 1]; let i = a;
    while (i < b - 1 && !INICIO.has(ls.slice(i, b).map(l => l.c).join(''))) i++;
    // depois de NG a batida nova começa na vogal: sing-er
    if (i === b - 1 && ls[i].c === 'N') i = b;
    cortes.push(i);
  }
  cortes.push(ls.length);
  const r = cortes.slice(0, -1).map((c, k) => { const s = ls.slice(c, cortes[k + 1]); return { s, forte: s.some(l => l.forte), txt: escreve(ls, c, cortes[k + 1]) }; });
  if (!r.some(x => x.forte)) r[0].forte = true;
  return r;
}
const V: Record<string, string> = { a: 'á', '&': 'éa', '@': 'â', o: 'ó', '8': 'áu', '6': 'ái', e: 'é', '3': 'âr', '9': 'êi', i: 'i', I: 'ii', O: 'ôu', '7': 'ói', u: 'u', U: 'uu' };
const FRACA: Record<string, string> = { a: 'a', o: 'o', e: 'e', I: 'i', U: 'u', O: 'ou', '9': 'ei', '6': 'ai' };
const C: Record<string, string> = { C: 'tch', D: 'dh', J: 'dj', N: 'ng', S: 'ch', T: 'th', Z: 'j', h: 'rr', w: 'u', y: 'i' };
/** O T e o D entre vogais viram uma batidinha da língua, igual ao R de "caro": water, better. */
const batidinha = (ls: Som[], i: number) => (ls[i].c === 't' || ls[i].c === 'd') && i > 0 && (ehVogal(ls[i - 1].c) || ls[i - 1].c === 'r') && ehVogal(ls[i + 1]?.c) && !ls[i + 1].forte;
function escreve(ls: Som[], de: number, ate: number): string {
  let r = '';
  for (let i = de; i < ate; i++) {
    const { c, forte } = ls[i], ant = ls[i - 1]?.c, prox = ls[i + 1]?.c;
    if (ehVogal(c)) { r += forte || ls.filter(l => ehVogal(l.c)).length === 1 ? V[c] : FRACA[c] ?? V[c]; continue; }
    if (batidinha(ls, i)) { r += 'd'; continue; }
    if (c === 's' && ehVogal(ant) && ehVogal(prox)) { r += 'ss'; continue; }
    if (c === 'g' && prox && 'e&iI9'.includes(prox)) { r += 'gu'; continue; }
    if (c === 'n' && prox && 'kg'.includes(prox)) { r += 'n'; continue; }
    if (c === 'N' && prox && 'kg'.includes(prox)) { r += 'n'; continue; }
    r += C[c] ?? c;
  }
  return r;
}
/** Como a palavra soa, com a batida forte em maiúsculas: "KÂMF-târ-bâl". */
export function soa(palavra: string, classe?: string, forma?: number): string {
  const b = batidas(sons(palavra, classe, forma));
  return b.length < 2 ? (b[0]?.txt ?? '') : b.map(x => (x.forte ? x.txt.toUpperCase() : x.txt)).join('-');
}
export const soaFrase = (s: string) => s.split(/\s+/).map(w => soa(w)).filter(Boolean).join(' ');

/** Como fazer cada som que não existe em português. */
const DICA: Record<string, string> = {
  T: 'TH: ponta da língua entre os dentes, soprando. Não é F, nem T, nem S.',
  D: 'TH com voz: ponta da língua entre os dentes, como um Z preso. Não é D.',
  i: 'I curto e relaxado, quase um Ê.',
  I: 'I comprido: estique o sorriso e segure.',
  '&': 'Boca bem aberta, entre o A e o É.',
  e: 'É de "pé", com a boca menos aberta que em bad.',
  '@': 'Â curto e relaxado, como o A de "cama".',
  a: 'A bem aberto, como o de "pá".',
  u: 'U curto e relaxado, com a boca quase parada.',
  U: 'U comprido, com a boca em bico.',
  '3': 'Uma vogal só, já com a língua enrolada: é o R caipira.',
  r: 'R sem tremer e sem soprar: a língua enrola pra trás, como o R caipira.',
  h: 'H é um sopro leve, como o R de "rato" bem fraquinho.',
  w: 'W é um U rapidinho, nunca V.',
  N: 'NG sai pelo nariz, sem dizer o G no fim.',
  J: 'J é "dj", como em "Djavan".',
  C: 'CH é "tch", como em "tchau".',
  S: 'SH é o nosso CH de "chuva".',
  Z: 'É o J de "já".',
  O: 'Começa em Ô e fecha em U.',
  '9': 'Começa em Ê e fecha em I.',
  o: 'Ó aberto e comprido.',
};
const MUDO = 'ptkbdgfvTCJ';
type Dica = { c: string; t: string };
/** O que um brasileiro costuma trocar nesta palavra, do mais importante pro menos. */
export function dicasDeSom(palavra: string, classe?: string, forma?: number): Dica[] {
  const ls = sons(palavra, classe, forma), w = simples(nucleo(palavra)), r: Dica[] = [], n = ls.length;
  if (!n) return r;
  const tem = (c: string) => ls.some(l => l.c === c), fim = ls[n - 1].c, pen = ls[n - 2]?.c;
  const nota = (c: string, t = DICA[c]) => { if (!r.some(x => x.t === t)) r.push({ c, t }); };
  if (/ed$/.test(w) && procurar(w).some(x => x.lema.cl === 'v' && x.forma > 1 && x.lema.formas[0].length < w.length - 1)) nota('ed', fim === 'd' && 'i@'.includes(pen) && 'td'.includes(ls[n - 3]?.c) ? 'Aqui o -ed ganha uma batida só dele, porque a palavra já acaba em T ou D.' : `O -ed aqui é só um ${fim === 't' ? 'T' : 'D'} colado no fim, sem batida a mais.`);
  if (tem('T')) nota('T');
  if (tem('D')) nota('D');
  if (ls[0].c === 's' && n > 1 && !ehVogal(ls[1].c)) nota('s', 'Comece direto no S, sem pôr um "i" antes.');
  if (MUDO.includes(fim) || ((fim === 's' || fim === 'z') && pen && MUDO.includes(pen))) nota('fim', 'Termine na consoante, sem pôr um "i" no fim.');
  if (fim === 'l') nota('l', 'No fim, L não vira U: a ponta da língua encosta atrás dos dentes.');
  if (fim === 'm') nota('m', 'Feche a boca no M do fim.');
  if (fim === 'n') nota('n', 'Encoste a língua atrás dos dentes no N do fim, sem deixar a vogal sair pelo nariz.');
  const f = ls.find(l => l.forte)?.c;
  if (f && 'iI&'.includes(f)) nota(f);
  if (ls.some((l, i) => (l.c === 't' || l.c === 'd') && 'iI'.includes(ls[i + 1]?.c ?? '-') && !batidinha(ls, i))) nota('ti', 'T e D antes de I não chiam: "ti", não "tchi".');
  const bate = ls.find((_, i) => batidinha(ls, i));
  if (bate) nota('rr', `O ${bate.c.toUpperCase()} no meio vira uma batidinha da língua, como o R de "caro".`);
  if (ls[0].c === 'r') nota('r');
  if (ls[0].c === 'h') nota('h');
  if (tem('w') && w.includes('w')) nota('w');
  if (tem('3')) nota('3');
  if (tem('N')) nota('N');
  if (f && '@uUa'.includes(f)) nota(f);
  return r;
}

const ORDEM = ['primeira', 'segunda', 'terceira', 'quarta', 'quinta', 'sexta'];
/** Uma ou duas frases sobre o som da palavra, pro raio-x. */
export function explicaForca(palavra: string, classe?: string, forma?: number): string {
  const b = batidas(sons(palavra, classe, forma));
  if (!b.length) return '';
  const k = b.findIndex(x => x.forte), quantas = b.length === 1 ? 'Uma batida só.' : `${b.length} batidas, com força na ${k === b.length - 1 && b.length > 2 ? 'última' : ORDEM[k]}.`;
  return `Soa "${soa(palavra, classe, forma)}". ${quantas} ${dicasDeSom(palavra, classe, forma).slice(0, 2).map(d => d.t).join(' ')}`.trim();
}

const VOZ = ['pb', 'td', 'kg', 'fv', 'sz'];
/** Compara dois sons parecidos: onde está a primeira diferença e como fazer o certo. */
export function diferenca(certa: string, dita: string): string | undefined {
  const a = sons(certa).map(l => l.c), b = sons(dita).map(l => l.c);
  if (!a.length || !b.length) return undefined;
  if (a.join('') === b.join('')) return 'As duas soam iguais: o que muda é a escrita e o sentido.';
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (i >= a.length) return `Pare em "${soa(certa)}", sem som a mais no fim.`;
  if (i >= b.length) return MUDO.includes(a[i]) || 'szmnl'.includes(a[i]) ? 'Diga o fim da palavra até a última letra.' : DICA[a[i]];
  const par = VOZ.find(p => p.includes(a[i]) && p.includes(b[i]));
  if (par) return par[1] === a[i] ? `${a[i].toUpperCase()} com voz: ponha a mão na garganta e sinta vibrar.` : `${a[i].toUpperCase()} sem voz: sai só o ar.`;
  return DICA[a[i]] ?? (a[i] === 't' ? 'T seco, com a língua atrás dos dentes.' : a[i] === 'd' ? 'D com a língua atrás dos dentes.' : undefined);
}
