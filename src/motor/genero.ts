// Frases em que quem fala é "eu", no masculino e no feminino.
import { outrasFormas } from '../conteudo/genero';
import { curso } from '../curso';
import { ingles } from '../lingua';
import type { Ex } from './gerador';
import { analisar, nucleo, simples } from './lexico';
import { normalizar } from './texto';

export type Falo = 'm' | 'f' | undefined;
type Lado = { ru: string; pt?: string };
type Par = { id: string; m: Lado; f: Lado };
let pares: Map<string, Par> | null = null;
function par(ru: string): Par | undefined {
  if (ingles()) return undefined; // em inglês a frase é a mesma, seja quem for que fala
  if (!pares) {
    pares = new Map();
    for (const o of outrasFormas()) {
      const [uid, k] = o.id.split(':'), f = curso.find(u => u.id === uid)?.frases[Number(k.slice(1))];
      if (!f) continue;
      const doCurso: Lado = { ru: f.ru, pt: f.pt }, outra: Lado = { ru: o.ru, pt: o.pt ?? f.pt }, p: Par = o.genero === 'f' ? { id: o.id, m: doCurso, f: outra } : { id: o.id, m: outra, f: doCurso };
      for (const x of [p.m.ru, p.f.ru]) if (!pares.has(normalizar(x))) pares.set(normalizar(x), p); // a mesma frase em duas paradas fica com a primeira
    }
  }
  return pares.get(normalizar(ru));
}
/** A frase muda conforme quem fala? */
export const mudaComQuemFala = (ru: string) => !!par(ru);
/** Item do curso de uma das duas formas. */
export const itemDaForma = (ru: string) => par(ru)?.id;
/** A frase do jeito que esta pessoa diz de si mesma. Sem saber como ela fala, fica como está no curso. */
export function noSeuGenero(ru: string, pt: string, falo: Falo): { ru: string; pt: string } {
  const p = falo && par(ru);
  return p ? { ru: p[falo].ru, pt: p[falo].pt ?? pt } : { ru, pt };
}
/** As formas que valem quando a pessoa fala: a que está na tela e, se ela ainda não disse como fala, a outra também. */
export function formasFaladas(ru: string, falo: Falo): string[] {
  const p = falo ? undefined : par(ru);
  return p ? [ru, normalizar(p.m.ru) === normalizar(ru) ? p.f.ru : p.m.ru] : [ru];
}
/** Exercícios em que é a pessoa quem fala: falar em voz alta e montar a frase em russo. Ouvir e traduzir ficam como estão, porque ali quem fala é outro. */
export function exNoSeuGenero(ex: Ex, falo: Falo): Ex {
  if (ex.t === 'falar') return { ...ex, ...noSeuGenero(ex.ru, ex.pt, falo) };
  if (ex.t !== 'montar' || ex.para !== 'ru') return ex;
  const n = noSeuGenero(ex.ru, ex.mostrar, falo);
  if (n.ru === ex.ru) return ex;
  const palavras = (s: string) => analisar(s).map(t => nucleo(t.w)), de = palavras(ex.ru), para = palavras(n.ru), troca = new Map<string, string>();
  de.forEach((w, i) => { if (simples(w) !== simples(para[i] ?? '')) { troca.set(simples(w), para[i]); troca.set(simples(para[i]), w); } });
  return { ...ex, ru: n.ru, mostrar: n.pt, aceitas: [n.ru, ...ex.aceitas.map(a => analisar(a).map(t => { const w = nucleo(t.w), x = troca.get(simples(w)); return x ? t.w.replace(w, x) : t.w; }).join(' '))], fichas: ex.fichas.map(w => troca.get(simples(w)) ?? w) };
}
