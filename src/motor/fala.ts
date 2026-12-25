// Compara o que a pessoa falou com a frase certa, palavra por palavra, e explica o que mudou.
import { grafia } from '../ingles/corretor';
import * as somEn from '../ingles/som';
import { cortar, expandir, porExtenso as porExtensoEn } from '../ingles/texto';
import { ingles } from '../lingua';
import { analisar, nucleo, procurar, simples, type Token } from './lexico';
import { explicaForma, significado } from './porque';
import { letras, soa } from './som';
import { comAcento, distancia, maiuscula, normalizar } from './texto';

export type MarcaFala = 'certo' | 'quase' | 'errado' | 'apagado';
/** Um pedaço da fala: o que saiu, o que era pra sair, ou os dois. */
export type Trecho = { dito?: string; certo?: string; marca: MarcaFala };
export type Avaliacao = { marcas: MarcaFala[]; trechos: Trecho[]; taxa: number; ok: boolean; limpa: boolean; porque: string; dito: string };

const UNID = 'ноль один два три четыре пять шесть семь восемь девять десять одиннадцать двенадцать тринадцать четырнадцать пятнадцать шестнадцать семнадцать восемнадцать девятнадцать'.split(' ');
const DEZ = '  двадцать тридцать сорок пятьдесят шестьдесят семьдесят восемьдесят девяносто'.split(' ');
const CEM = ' сто двести триста четыреста пятьсот шестьсот семьсот восемьсот девятьсот'.split(' ');
/** O reconhecedor escreve "5" onde a pessoa disse пять. */
export function porExtenso(n: number): string[] {
  if (ingles()) return porExtensoEn(n);
  if (n < 20) return [UNID[n]];
  if (n < 100) return [DEZ[Math.floor(n / 10)], ...(n % 10 ? [UNID[n % 10]] : [])];
  if (n < 1000) return [CEM[Math.floor(n / 100)], ...(n % 100 ? porExtenso(n % 100) : [])];
  if (n < 1000000) { const m = Math.floor(n / 1000); return [...(m === 1 ? [] : porExtenso(m)), 'тысяча', ...(n % 1000 ? porExtenso(n % 1000) : [])]; }
  return [String(n)];
}
type Dita = { w: string; num?: boolean };
export function ditas(t: string): Dita[] {
  if (ingles()) return expandir(cortar(t)).flat().map(w => ({ w }));
  return t.replace(/(\d)[\s\u00a0](?=\d{3}\b)/g, '$1').replace(/(\d)([^\d\s])/g, '$1 $2').split(/[\s-]+/).flatMap((w): Dita[] => {
    const d = w.replace(/\D/g, '');
    if (d && /^\D*\d+\D*$/.test(w)) return porExtenso(Number(d)).map(x => ({ w: x, num: true }));
    const n = normalizar(w);
    return n ? n.split(' ').map(x => ({ w: x })) : [];
  });
}
const lemas = (w: string) => procurar(w).map(x => x.lema.i);
const mesmaPalavra = (a: string, b: string) => { const s = lemas(a); return s.length > 0 && lemas(b).some(i => s.includes(i)); };
const mesmoNumero = (d: Dita, alvo: string) => !!d.num && (mesmaPalavra(d.w, alvo) || (d.w.length > 3 && alvo.slice(0, 3) === d.w.slice(0, 3)));
/** Em inglês duas escritas podem ter o mesmo som (their, there): pra fala, são a mesma palavra. */
const mesmoSom = (a: string, b: string) => { const s = ingles() ? somEn.sons(a) : []; return s.length > 0 && s.map(l => l.c).join('') === somEn.sons(b).map(l => l.c).join(''); };
function custo(alvo: string, d: Dita) {
  if (alvo === d.w || mesmoNumero(d, alvo) || mesmoSom(alvo, d.w) || (ingles() && /^(a|one)$/.test(alvo) && /^(a|one)$/.test(d.w))) return 0;
  if (mesmaPalavra(alvo, d.w)) return 0.55;
  return distancia(alvo, d.w) <= Math.max(1, Math.floor(alvo.length / 3)) ? 0.6 : 1;
}
type Par = { a?: number; d?: number };
/** Encaixa a fala na frase certa, gastando o mínimo de trocas. */
function encaixar(alvo: string[], fala: Dita[]): { pares: Par[]; custo: number } {
  const m = alvo.length, n = fala.length, c = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0) as number[]);
  for (let i = 1; i <= m; i++) c[i][0] = i;
  for (let j = 1; j <= n; j++) c[0][j] = j * 0.7;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) c[i][j] = Math.min(c[i - 1][j - 1] + custo(alvo[i - 1], fala[j - 1]), c[i - 1][j] + 1, c[i][j - 1] + 0.7);
  const pares: Par[] = [];
  for (let i = m, j = n; i > 0 || j > 0;) {
    if (i > 0 && j > 0 && Math.abs(c[i][j] - (c[i - 1][j - 1] + custo(alvo[i - 1], fala[j - 1]))) < 1e-9) pares.push({ a: --i, d: --j });
    else if (i > 0 && Math.abs(c[i][j] - (c[i - 1][j] + 1)) < 1e-9) pares.push({ a: --i });
    else pares.push({ d: --j });
  }
  return { pares: pares.reverse(), custo: c[m][n] };
}

const VOG = 'аеёиоуыэюя';
/** O que um brasileiro costuma fazer diferente em cada som. */
function dicaDoSom(c: string, i: number, ls: { c: string; forte: boolean }[]): string {
  const fim = i === ls.length - 1 || (i === ls.length - 2 && ls[i + 1].c === 'ь'), prox = ls[i + 1]?.c;
  if (prox === 'ь' && !'жшчщ'.includes(c)) return `${c.toUpperCase()}Ь é mole: encoste o meio da língua no céu da boca, como no "nh".`;
  if ((c === 'т' || c === 'д') && prox && 'иеёюя'.includes(prox)) return `${(c + prox).toUpperCase()} é com a língua nos dentes, sem virar "${c === 'т' ? 'tchi' : 'dji'}".`;
  if (c === 'л' && fim) return 'No fim, Л não vira "u": a ponta da língua encosta atrás dos dentes.';
  if ((c === 'м' || c === 'н') && fim) return `Feche o ${c.toUpperCase()} de verdade no fim, sem deixar a vogal sair pelo nariz.`;
  if (c === 'ы') return 'Ы é um "i" com a língua puxada pra trás.';
  if (c === 'щ') return 'Щ é um "ch" longo e fino, quase sorrindo.';
  if (c === 'х') return 'Х é um sopro no fundo da boca, como o "rr" de "carro", bem leve.';
  if (c === 'ц') return 'Ц é "ts" de uma vez só, como em "pizza".';
  if (c === 'ж') return 'Ж é o "j" de "já", mais grosso, com a língua no alto.';
  if (c === 'ш') return 'Ш é um "ch" grosso, com a língua no alto.';
  if (c === 'ч') return 'Ч é o "tch" de "tchau", curto.';
  if (c === 'р') return 'Р treme a ponta da língua, como em "caro", só que mais vezes.';
  if (!VOG.includes(c) && prox && !VOG.includes(prox) && prox !== 'ь' && prox !== 'ъ') return `Cole ${(c + prox).toUpperCase()} sem pôr um "i" no meio.`;
  if (!VOG.includes(c) && fim) return 'Termine na consoante, sem pôr um "i" no fim.';
  return '';
}
const PREFERE = 'ыщхцжшчр';
/** Como consertar o som desta palavra, olhando o que saiu no lugar. */
export function explicaSom(palavra: string, dito?: string): string {
  if (ingles()) {
    const w = nucleo(palavra), som = somEn.soa(w), dica = (dito && somEn.diferenca(w, dito)) || somEn.dicasDeSom(w)[0]?.t || '';
    return som ? `${w} soa "${som}". ${dica}`.trim() : '';
  }
  const w = nucleo(palavra), ls = letras(w).filter(l => /[а-яё]/.test(l.c)), som = `${comAcento(w)} soa "${soa(w)}".`;
  if (!ls.length) return '';
  if (dito) {
    const d = [...normalizar(dito)], a = ls.map(l => (l.c === 'ё' ? 'е' : l.c));
    let i = 0;
    while (i < a.length && a[i] === d[i]) i++;
    for (const k of [i, i - 1]) if (k >= 0 && k < ls.length) { const t = dicaDoSom(ls[k].c, k, ls); if (t) return `${som} ${t}`; }
  }
  for (const c of PREFERE) { const k = ls.findIndex(l => l.c === c); if (k >= 0) return `${som} ${dicaDoSom(c, k, ls)}`; }
  for (let k = ls.length - 1; k >= 0; k--) { const t = dicaDoSom(ls[k].c, k, ls); if (t) return `${som} ${t}`; }
  const f = ls.find(l => l.forte);
  return f ? `${som} Segure mais tempo no ${f.c.toUpperCase()}.` : som;
}

/** I'm vale duas palavras faladas (i am), e she's depende da frase: she is ou she has. */
function subsEn(ws: string[]) {
  const partes = ws.flatMap((w, i) => cortar(w).map(x => ({ w: x, i })));
  return expandir(partes.map(p => p.w)).flatMap((r, k) => r.map(w => ({ w, i: partes[k].i })));
}
/**
 * Compara a fala com a frase certa. `alternativas` é o que o reconhecedor achou que ouviu, da mais provável para a menos.
 * Verde: ele ouviu igual. Amarelo: ficou na dúvida ou saiu bem parecido. Vermelho: saiu outra palavra ou não saiu.
 */
export function avaliarFala(alternativas: string[], alvo: string): Avaliacao {
  const ts = analisar(alvo), subs = ingles() ? subsEn(ts.map(t => nucleo(t.w))) : ts.flatMap((t, i) => normalizar(nucleo(t.w)).split(' ').filter(Boolean).map(w => ({ w, i })));
  const alvoW = subs.map(s => s.w), alts = alternativas.map(ditas).filter(a => a.length);
  const vazio: Avaliacao = { marcas: ts.map(() => 'errado'), trechos: ts.map(t => ({ certo: nucleo(t.w), marca: 'errado' })), taxa: 0, ok: false, limpa: false, porque: '', dito: '' };
  if (!alts.length || !alvoW.length) return vazio;
  let melhor = 0, enc = encaixar(alvoW, alts[0]);
  alts.forEach((a, k) => { if (!k) return; const e = encaixar(alvoW, a); if (e.custo < enc.custo - 1e-9) { enc = e; melhor = k; } });
  const fala = alts[melhor], emOutra = (w: string) => alts.some((a, k) => k !== melhor && a.some(d => d.w === w || mesmoNumero(d, w)));
  const notaSub: MarcaFala[] = alvoW.map(() => 'errado'), ouvida: (string | undefined)[] = alvoW.map(() => undefined);
  const trechos: Trecho[] = [];
  // o balão mostra a fala da pessoa: a maiúscula do começo da frase certa não pode aparecer no meio da dela
  const comeca = (i: number) => i === 0 || /[.!?…]["”»)]*$/.test(ts[i - 1].w), nome = (t: Token) => /^\p{Lu}/u.test(t.lema?.dic ?? (ingles() ? '' : 'А'));
  const escrita = (i: number, w: string) => { const f = nucleo(ts[i].w); if (normalizar(f) !== w) return ingles() ? grafia(w) : w; return comeca(i) && !nome(ts[i]) ? f[0].toLowerCase() + f.slice(1) : f; };
  for (const p of enc.pares) {
    if (p.a === undefined) { const w = fala[p.d!].w; trechos.push({ dito: ingles() ? grafia(w) : w, marca: 'apagado' }); continue; }
    const w = alvoW[p.a], d = p.d === undefined ? undefined : fala[p.d], c = d ? custo(w, d) : 1;
    const marca: MarcaFala = c === 0 ? 'certo' : emOutra(w) || (c === 0.6 && !lemas(d!.w).length) ? 'quase' : 'errado';
    notaSub[p.a] = marca; ouvida[p.a] = d?.w;
    const certa = escrita(subs[p.a].i, w);
    trechos.push(c === 0 ? { dito: certa, marca } : { dito: d && (ingles() ? grafia(d.w) : d.w), certo: certa, marca });
  }
  if (trechos.length) { const t = trechos[0]; trechos[0] = { ...t, dito: t.dito && maiuscula(t.dito), certo: t.certo && maiuscula(t.certo) }; }
  const peso = { certo: 0, quase: 1, errado: 2, apagado: 0 };
  const marcas = ts.map((_, i) => subs.reduce<MarcaFala>((m, s, k) => (s.i === i && peso[notaSub[k]] > peso[m] ? notaSub[k] : m), 'certo'));
  const vale = notaSub.filter(m => m !== 'errado').length, taxa = vale / alvoW.length;
  const ruim = notaSub.indexOf('errado') >= 0 ? notaSub.indexOf('errado') : notaSub.indexOf('quase');
  let porque = '';
  if (ruim >= 0) {
    const i = subs[ruim].i, certa = nucleo(ts[i].w), d = ouvida[ruim], A = comAcento;
    if (d && ingles() && mesmaPalavra(alvoW[ruim], d)) porque = `${certa} saiu como ${d}. ${explicaForma(ts, i)}${/(s|ed)$/.test(certa) && certa.startsWith(d) ? ' O fim da palavra é curtinho, mas quem ouve sente falta.' : ''}`;
    else if (d && mesmaPalavra(alvoW[ruim], d)) porque = `${A(certa)} saiu como ${d}: faltou trocar o final. ${explicaForma(ts, i)}`;
    else if (d) { const s = significado(d); porque = `${A(certa)} saiu como ${d}${s && notaSub[ruim] === 'errado' ? `, "${s}"` : ''}. ${explicaSom(certa, d)}`; }
    else porque = `${A(certa)} não deu pra ouvir. ${explicaSom(certa)}`;
  }
  return { marcas, trechos, taxa, ok: taxa >= 0.8, limpa: marcas.every(m => m === 'certo'), porque, dito: fala.map(d => d.w).join(' ') };
}
export { simples };
