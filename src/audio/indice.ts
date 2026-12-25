// Acha a gravação de um texto dentro do pacote de vozes.
import { FORMAS, VOZES } from '../dados/vozes';
import { FORMAS_EN, VOZES_EN } from '../dados/vozesEn';
import { VOZES_GENTE } from '../dados/vozesGente';
import { ingles } from '../lingua';
import { hash } from '../motor/chave';
import { INICIO_EN, INICIO_GENTE } from './pacotes';

// Vozes neurais: x e k são mulheres, e e a são homens, b é a Gota. Em inglês, E é o homem falando emendado.
// Gente de verdade, no russo: r Anastasía, m Dmitri (R e M: gravação devagar), g várias pessoas que gravaram palavras soltas. p: português. l e c: sons do app e canções.
export type Voz = 'x' | 'e' | 'b' | 'k' | 'a' | 'E' | 'r' | 'm' | 'R' | 'M' | 'g' | 'p' | 'l' | 'c';
export type Clipe = { id: string; voz: Voz; arq: number; ini: number; tam: number; ms: number; palavras: [number, number][] };

const n36 = (s: string) => parseInt(s, 36);
function procura(indice: string, h: string, base = 0): Clipe[] {
  const r: Clipe[] = [];
  for (let i = indice.indexOf(`\n${h} `); i >= 0; i = indice.indexOf(`\n${h} `, i + 1)) {
    const [, voz, arq, ini, tam, ms, w] = indice.slice(i + 1, indice.indexOf('\n', i + 1)).split(' ');
    r.push({ id: `${h}${voz}`, voz: voz as Voz, arq: base + +arq, ini: n36(ini), tam: n36(tam), ms: n36(ms), palavras: w ? w.split(',').map(p => p.split('.').map(n36) as [number, number]) : [] });
  }
  return r;
}
/** As falas da língua que a pessoa estuda primeiro, depois os sons do app, que servem pras duas. As formas soltas das tabelas do raio-x só quando não achou. */
export function clipes(texto: string): Clipe[] {
  const h = hash(texto);
  if (!ingles()) { const r = [...procura(VOZES, h), ...procura(VOZES_GENTE, h, INICIO_GENTE)]; return r.length ? r : procura(FORMAS, h); }
  const r = procura(VOZES_EN, h, INICIO_EN);
  if (r.length) return r;
  const s = procura(VOZES, h);
  return s.length ? s : procura(FORMAS_EN, h, INICIO_EN);
}
export type Quem = 'padrao' | 'gota' | 'real' | Voz;
/** Escolhe a gravação: a voz pedida, senão a primeira neural, senão qualquer uma. */
export function acharClipe(texto: string, quem: Quem = 'padrao', lento = false): Clipe | undefined {
  const cs = clipes(texto);
  if (quem === 'real') return (lento ? cs.find(c => c.voz === 'R' || c.voz === 'M') : undefined) ?? cs.find(c => c.voz === 'r' || c.voz === 'm') ?? cs.find(c => c.voz === 'g') ?? cs[0];
  const neural = cs.find(c => 'xebka'.includes(c.voz));
  if (quem === 'padrao') return neural ?? cs.find(c => 'rm'.includes(c.voz)) ?? cs[0];
  return cs.find(c => c.voz === (quem === 'gota' ? 'b' : quem)) ?? neural ?? cs[0];
}
export const temGenteDeVerdade = (texto: string) => clipes(texto).some(c => 'rmg'.includes(c.voz));
