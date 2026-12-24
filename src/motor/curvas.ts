import { CURVAS } from '../dados/curvas';
import { lerNumeros, type Curva, type Silaba, type Tom } from './melodia';

let linhas: Map<string, string> | null = null;
const prontas = new Map<string, Curva>();
/** A melodia certa de uma gravação (as chaves estão em conteudo/curva.ts). */
export function curvaDe(k: string): Curva {
  linhas ??= new Map(CURVAS.split('\n').map(l => [l.slice(0, l.indexOf('|')), l]));
  let c = prontas.get(k);
  if (!c) {
    const p = linhas.get(k)!.split('|');
    c = { ms: +p[2], tom: p[3] as Tom, alvo: +p[4], sil: p[5].split(' ').map(s => { const q = s.split('.'); return [q[0], +q[1], +q[2], +q[3], q[4] === '1'] as Silaba; }), st: lerNumeros(p[6], 60), feito: lerNumeros(p[7], 300) };
    prontas.set(k, c);
  }
  return c;
}
