import type { Papel } from '../metodo/tipos';
import { cor, mistura, tema } from '../theme';

// Cor de cada final, uma pro fundo escuro e outra pro claro. Verde e vermelho ficam só para certo e errado.
const NOITE: Record<Papel, string> = { q: '#C08CFF', r: '#FFB020', o: '#7CC4FF', g: '#C9E265', d: '#FF9EC7', c: '#4FE0D6', s: '#FF9EC7', v: '#FFB020', i: '#C08CFF', m: '#4FE0D6', k: '#C9E265' };
const DIA: Record<Papel, string> = { q: '#8A45E0', r: '#B06A00', o: '#1273AD', g: '#5E7A00', d: '#C2367B', c: '#0B857C', s: '#C2367B', v: '#B06A00', i: '#8A45E0', m: '#0B857C', k: '#5E7A00' };
/** A cor cheia do papel no fundo de agora. */
export const corCheia = (p: Papel) => (tema.claro ? DIA : NOITE)[p];

export const corDoPapel = (p: Papel, forca: number, base = cor.texto) => (forca >= 1 ? corCheia(p) : forca <= 0 ? base : mistura(corCheia(p), base, Math.max(forca, 0.38)));
