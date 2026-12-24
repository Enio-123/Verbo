import type { Papel } from '../metodo/tipos';
import { cor } from '../theme';

// Cor de cada final. Verde e vermelho ficam só para certo e errado.
export const COR_PAPEL: Record<Papel, string> = { q: '#C08CFF', r: '#FFB020', o: '#7CC4FF', g: '#C9E265', d: '#FF9EC7', c: '#4FE0D6' };

const rgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
/** Mistura duas cores: 1 é só a primeira, 0 é só a segunda. */
export function mistura(a: string, b: string, f: number) {
  const x = rgb(a), y = rgb(b);
  return '#' + x.map((v, i) => Math.round(v * f + y[i] * (1 - f)).toString(16).padStart(2, '0')).join('');
}
export const corDoPapel = (p: Papel, forca: number, base = cor.texto) => (forca >= 1 ? COR_PAPEL[p] : forca <= 0 ? base : mistura(COR_PAPEL[p], base, Math.max(forca, 0.38)));
