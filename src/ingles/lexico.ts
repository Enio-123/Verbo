// Dicionário de inglês. Tem a mesma porta de entrada do russo (motor/lexico.ts escolhe qual dos dois responde).
// O motivo de cada palavra foi calculado antes, frase por frase, em ferramentas-en/scripts/lexico_en.py.
import { FRASES_EN } from '../dados/frasesEn';
import { JUNTOS_EN, LEX_EN, NO_CURSO } from '../dados/lexicoEn';
import type { Papel } from '../metodo/tipos';
import { hash } from '../motor/chave';
import type { Classe, Lema, Token } from '../motor/lexico';

let linhas: string[] | null = null;
const lidos = new Map<number, Lema>();
const todas = () => (linhas ??= LEX_EN.split('\n'));
/** Quantas palavras de dicionário aparecem no curso. */
export const totalLemas = () => NO_CURSO;

export function lema(i: number): Lema {
  const pronto = lidos.get(i);
  if (pronto) return pronto;
  const [cl, dic, fs, pt] = todas()[i].split('|'), [base, ...resto] = fs.split(',');
  const l: Lema = { i, cl: cl as Classe, dic: dic || base, pt, formas: [base, ...resto.map(f => (f[0] === '+' ? base + f.slice(1) : f))] };
  lidos.set(i, l);
  return l;
}

const NUCLEO = /[A-Za-z0-9](?:[A-Za-z0-9'’.:-]*[A-Za-z0-9])?/;
/** Só a palavra, sem pontuação em volta. O apóstrofo e o hífen de dentro ficam: don't, T-shirt. */
export const nucleo = (w: string) => w.match(NUCLEO)?.[0] ?? '';
export const simples = (s: string) => s.replace(/[’‘]/g, "'").toLowerCase();

let formas: Map<string, [number, number][]> | null = null;
function indice() {
  if (formas) return formas;
  formas = new Map();
  for (let i = 0; i < todas().length; i++) lema(i).formas.forEach((f, k) => { if (!f || f.includes(' ')) return; const c = simples(f), v = formas!.get(c); if (v) v.push([i, k]); else formas!.set(c, [[i, k]]); });
  return formas;
}
/** Palavras do dicionário que têm essa forma. A que o curso mais usa vem primeiro. */
export function procurar(palavra: string): { lema: Lema; forma: number }[] {
  const s = simples(nucleo(palavra));
  const r = indice().get(s) ?? (s.endsWith("'s") ? indice().get(s.slice(0, -2)) : undefined) ?? [];
  return r.map(([i, forma]) => ({ lema: lema(i), forma }));
}

const UNIDADE = 'zero one two three four five six seven eight nine'.split(' '), DEZENA = 'twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
const PT_UNI = 'zero um dois três quatro cinco seis sete oito nove'.split(' '), PT_DEZ = 'vinte trinta quarenta cinquenta sessenta setenta oitenta noventa'.split(' ');
/** Número escrito com algarismo ou composto (forty-five) não está no dicionário, mas tem tradução. */
export function foraDoDicionario(palavra: string): { dic: string; pt: string } | undefined {
  const n = nucleo(palavra), [a, b] = simples(n).split('-'), d = DEZENA.indexOf(a), u = UNIDADE.indexOf(b);
  if (d >= 0 && u > 0) return { dic: n, pt: `${PT_DEZ[d]} e ${PT_UNI[u]}` };
  if (/^\d{1,2}:\d\d$/.test(n)) return { dic: n, pt: 'hora' };
  if (/^\d+(st|nd|rd|th)$/i.test(n)) return { dic: n, pt: `${parseInt(n, 10)}º` };
  return /^\d+$/.test(n) ? { dic: n, pt: 'número' } : undefined;
}

let grupos: [string, string][] | null = null;
const junto = (k: number) => (grupos ??= JUNTOS_EN.split('\n').map(l => l.split('|') as [string, string]))[k];
/** O que duas ou três palavras querem dizer juntas: give up = desistir. */
export function significadoJunto(texto: string): string | undefined {
  junto(0);
  const s = simples(texto);
  return grupos!.find(g => simples(g[0]) === s)?.[1];
}

/** Que pedaço da palavra mostra a gramática: o -s de works, o -ed de worked, a palavra inteira em went. */
function pinta(w: string, l: Lema, forma: number): { papel?: Papel; fim: number } {
  const n = simples(nucleo(w)), base = simples(l.formas[0]);
  if (n.includes("'")) return { fim: 0 };
  if (l.cl === 'v') {
    if (l.dic === 'be') return /^(was|were|been)$/.test(n) ? { papel: 'v', fim: n.length } : { fim: 0 };
    if (forma === 1) return { papel: 's', fim: /[^s]es$/.test(n) && !base.endsWith('e') ? 2 : 1 };
    if (forma === 4) return { papel: 'i', fim: 3 };
    if ((forma === 2 || forma === 3) && n !== base) return { papel: 'v', fim: n.endsWith('ed') && base.length > 2 && !/^(fed|led|bred)$/.test(n) ? 2 : n.length };
  }
  if ((l.cl === 'n' || l.cl === 'p') && forma === 1 && n !== base) return { papel: 'm', fim: !n.endsWith('s') ? n.length : n.endsWith('es') && !base.endsWith('e') ? 2 : 1 };
  if ((l.cl === 'a' || l.cl === 'd') && forma > 0) return { papel: 'k', fim: forma === 1 && n.endsWith('er') ? 2 : forma === 2 && n.endsWith('est') ? 3 : n.length };
  return { fim: 0 };
}
/** Uma ficha feita só pela palavra, sem saber a frase. */
function solta(w: string): Token {
  const a = procurar(w)[0];
  return a ? { w, lema: a.lema, forma: a.forma, fim: 0 } : { w, fim: 0 };
}

const TEM = /[A-Za-z0-9]/;
const feitas = new Map<string, Token[]>();
/** Uma ficha por palavra da frase, na ordem em que aparecem separadas por espaço. */
export function analisar(texto: string): Token[] {
  const pronto = feitas.get(texto);
  if (pronto) return pronto;
  const ws = texto.split(/\s+/).filter(w => TEM.test(w)), h = hash(texto), i = FRASES_EN.indexOf('\n' + h + ' ');
  const marcas = i < 0 ? [] : FRASES_EN.slice(i + h.length + 2, FRASES_EN.indexOf('\n', i + 1)).split(' ');
  const r = marcas.length !== ws.length ? ws.map(solta) : ws.map((w, k): Token => {
    if (marcas[k] === '-') return solta(w);
    const [l, f, cod, manda, g] = marcas[k].split(','), forma = f ? parseInt(f, 36) : 0, x = l ? lema(parseInt(l, 36)) : undefined;
    // "thanks" quer dizer obrigado, não é o plural de uma palavra "thank"
    if (x?.cl === 'n' && simples(nucleo(w)) === 'thanks') return { w, lema: procurar('thanks').find(y => y.lema.dic === 'thanks')?.lema ?? x, forma: 0, fim: 0 };
    return { w, lema: x, forma: x ? forma : undefined, motivo: cod || undefined, manda: manda ? parseInt(manda, 36) : undefined, junto: g ? junto(parseInt(g, 36)) : undefined, ...(x ? pinta(w, x, forma) : { fim: 0 }) };
  });
  if (feitas.size > 600) feitas.clear();
  feitas.set(texto, r);
  return r;
}
