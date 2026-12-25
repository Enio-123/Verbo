// Acha a gravação de um texto dentro do pacote de vozes.
import { FORMAS, VOZES } from '../dados/vozes';
import { hash } from '../motor/chave';

// Vozes neurais: x xenia, e eugene, b baya (a Gota), k kseniya, a aidar. Gente de verdade: r Anastasía, m Dmitri (R e M: gravação devagar). p: português.
export type Voz = 'x' | 'e' | 'b' | 'k' | 'a' | 'r' | 'm' | 'R' | 'M' | 'p' | 'l' | 'c';
export type Clipe = { id: string; voz: Voz; arq: number; ini: number; tam: number; ms: number; palavras: [number, number][] };

const n36 = (s: string) => parseInt(s, 36);
function procura(indice: string, h: string): Clipe[] {
  const r: Clipe[] = [];
  for (let i = indice.indexOf(`\n${h} `); i >= 0; i = indice.indexOf(`\n${h} `, i + 1)) {
    const [, voz, arq, ini, tam, ms, w] = indice.slice(i + 1, indice.indexOf('\n', i + 1)).split(' ');
    r.push({ id: `${h}${voz}`, voz: voz as Voz, arq: +arq, ini: n36(ini), tam: n36(tam), ms: n36(ms), palavras: w ? w.split(',').map(p => p.split('.').map(n36) as [number, number]) : [] });
  }
  return r;
}
/** As falas do app primeiro; as formas soltas das tabelas do raio-x só quando não achou. */
export function clipes(texto: string): Clipe[] {
  const h = hash(texto), r = procura(VOZES, h);
  return r.length ? r : procura(FORMAS, h);
}
export type Quem = 'padrao' | 'gota' | 'real' | Voz;
/** Escolhe a gravação: a voz pedida, senão a primeira neural, senão qualquer uma. */
export function acharClipe(texto: string, quem: Quem = 'padrao', lento = false): Clipe | undefined {
  const cs = clipes(texto);
  if (quem === 'real') return (lento ? cs.find(c => c.voz === 'R' || c.voz === 'M') : undefined) ?? cs.find(c => c.voz === 'r' || c.voz === 'm') ?? cs[0];
  const neural = cs.find(c => 'xebka'.includes(c.voz));
  if (quem === 'padrao') return neural ?? cs.find(c => 'rm'.includes(c.voz)) ?? cs[0];
  return cs.find(c => c.voz === (quem === 'gota' ? 'b' : quem)) ?? neural ?? cs[0];
}
export const temGenteDeVerdade = (texto: string) => clipes(texto).some(c => c.voz === 'r' || c.voz === 'm');
