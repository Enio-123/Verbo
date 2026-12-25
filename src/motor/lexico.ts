// Dicionário do app e análise das frases: que palavra é, em que forma está, que papel faz e por que o final é aquele.
// A mesma porta serve às duas línguas: quando o app está no inglês, quem responde é ingles/lexico.ts.
import { FORA, LEX } from '../dados/lexico';
import { FRASES } from '../dados/frases';
import * as en from '../ingles/lexico';
import { ingles } from '../lingua';
import type { Papel } from '../metodo/tipos';
import { hash } from './chave';

// substantivo, adjetivo, verbo, pequena, pronome ou número, advérbio; só em inglês: can e will, palavra colada (don't), nome próprio
export type Classe = 'n' | 'a' | 'v' | 'o' | 'r' | 'd' | 'm' | 'c' | 'p';
export type Lema = {
  i: number; cl: Classe; dic: string; pt: string; formas: string[];
  genero?: 'm' | 'f' | 'n'; vivo?: boolean; soPlural?: boolean; naoMuda?: boolean;
  aspecto?: 'p' | 'i' | 'b'; par?: string;
};
// S quem faz, O quem recebe, P preposição, N quem falta, Q quantidade, G de quem, D pra quem, E quem sente, I com o quê, B o que é ou vira,
// A o adjetivo copia, V o verbo concorda, T tempo, J forma de dicionário, M objeto negado, R verbo que pede, C comparação
// Em inglês o motivo é um código de ingles/porque.ts, e `junto` traz o grupo de que a palavra faz parte (give up) e o que ele quer dizer.
export type Token = { w: string; lema?: Lema; forma?: number; papel?: Papel; fim: number; motivo?: string; manda?: number; junto?: [string, string] };

let linhas: string[] | null = null;
const lidos = new Map<number, Lema>();
const linha = (i: number) => (linhas ??= LEX.split('\n'))[i];
const quantas = () => { linha(0); return linhas!.length; };
export const totalLemas = () => (ingles() ? en.totalLemas() : quantas());

export function lema(i: number): Lema {
  if (ingles()) return en.lema(i);
  const pronto = lidos.get(i);
  if (pronto) return pronto;
  const [cl, dic, comeco, fins, dados, pt] = linha(i).split('|');
  const formas = fins ? fins.split(',').map(f => (f === '-' ? '' : comeco + (f === '.' ? '' : f))) : [dic];
  const l: Lema = { i, cl: cl as Classe, dic: dic || formas[0], pt, formas };
  if (cl === 'n') Object.assign(l, { genero: dados[0] === '-' ? undefined : dados[0], vivo: dados.includes('v', 1), soPlural: dados.includes('p', 1), naoMuda: dados.includes('x', 1) });
  if (cl === 'v') Object.assign(l, { aspecto: dados[0] === '-' ? undefined : dados[0], par: dados.slice(1) || undefined });
  lidos.set(i, l);
  return l;
}

const RUSSA = /[А-Яа-яЁё]/;
/** Só as letras da palavra, sem vírgula, aspas ou ponto em volta. */
export const nucleo = (w: string) => ingles() ? en.nucleo(w) : w.match(/[А-Яа-яЁё](?:[А-Яа-яЁё`\u0301-]*[А-Яа-яЁё`\u0301])?/)?.[0] ?? '';
export const simples = (s: string) => s.replace(/[`\u0301]/g, '').replace(/’/g, "'").toLowerCase().replace(/ё/g, 'е');

// Toda forma do dicionário, montada só na primeira vez que alguém procura uma palavra solta.
let formas: Map<string, [number, number][]> | null = null;
function indice() {
  if (formas) return formas;
  formas = new Map();
  for (let i = 0; i < quantas(); i++) {
    const l = lema(i);
    l.formas.forEach((f, k) => { if (!f) return; const c = simples(f), v = formas!.get(c); if (v) v.push([i, k]); else formas!.set(c, [[i, k]]); });
    const d = simples(l.dic); if (!formas.has(d)) formas.set(d, [[i, 0]]);
  }
  return formas;
}
/** Palavras do dicionário que têm essa forma. A que tem o mesmo acento vem primeiro. */
export function procurar(palavra: string): { lema: Lema; forma: number }[] {
  if (ingles()) return en.procurar(palavra);
  const n = nucleo(palavra).replace(/\u0301/g, '`').toLowerCase();
  const r = (indice().get(simples(n)) ?? []).map(([i, forma]) => ({ lema: lema(i), forma }));
  return n.includes('`') ? r.sort((a, b) => +(b.lema.formas[b.forma]?.toLowerCase() === n) - +(a.lema.formas[a.forma]?.toLowerCase() === n)) : r;
}

export type Fora = { dic: string; pt: string };
let fora: Map<string, Fora> | null = null;
export function foraDoDicionario(palavra: string): Fora | undefined {
  if (ingles()) return en.foraDoDicionario(palavra);
  if (!fora) { fora = new Map(); for (const l of FORA.split('\n')) { const [f, dic, pt] = l.split('|'); fora.set(simples(f), { dic: dic || f, pt }); } }
  return fora.get(simples(nucleo(palavra)));
}

const feitas = new Map<string, Token[]>();
/** Uma ficha por palavra da frase, na ordem em que aparecem separadas por espaço (só as que têm letra russa). */
export function analisar(texto: string): Token[] {
  if (ingles()) return en.analisar(texto);
  const pronto = feitas.get(texto);
  if (pronto) return pronto;
  const ws = texto.split(/\s+/).filter(w => RUSSA.test(w)), h = hash(texto), i = FRASES.indexOf('\n' + h + ' ');
  let r: Token[];
  const marcas = i < 0 ? [] : FRASES.slice(i + h.length + 2, FRASES.indexOf('\n', i + 1)).split(' ');
  if (marcas.length === ws.length) {
    r = ws.map((w, k) => {
      if (marcas[k] === '-') { const a = procurar(w)[0]; return a ? { w, lema: a.lema, forma: a.forma, fim: 0 } : { w, fim: 0 }; } // a análise não achou o papel, mas a palavra tem tabela
      const [l, forma, papel, fim, motivo, manda] = marcas[k].split(',');
      return { w, lema: lema(parseInt(l, 36)), forma: forma ? parseInt(forma, 36) : undefined, papel: (papel || undefined) as Papel | undefined, fim: +(fim || 0), motivo: motivo || undefined, manda: manda ? parseInt(manda, 36) : undefined };
    });
  } else {
    r = ws.map(w => { const a = procurar(w)[0]; return a ? { w, lema: a.lema, forma: a.forma, fim: 0 } : { w, fim: 0 }; });
  }
  if (feitas.size > 600) feitas.clear();
  feitas.set(texto, r);
  return r;
}
