// Que cor tem a coisa no meio da foto. Serve para a caça às cores e para a pessoa treinar o final do adjetivo.
import type { Genero } from '../conteudo/camera';

export type Cor = 'vermelho' | 'azul' | 'azul-claro' | 'verde' | 'amarelo' | 'laranja' | 'rosa' | 'roxo' | 'marrom' | 'preto' | 'branco' | 'cinza';
/** Nome em russo pra cada gênero. */
export const COR_RU: Partial<Record<Cor, Record<Genero, string>>> = {
  vermelho: { m: 'кра`сный', f: 'кра`сная', n: 'кра`сное', p: 'кра`сные' },
  azul: { m: 'си`ний', f: 'си`няя', n: 'си`нее', p: 'си`ние' },
  'azul-claro': { m: 'голубо`й', f: 'голуба`я', n: 'голубо`е', p: 'голубы`е' },
  verde: { m: 'зелёный', f: 'зелёная', n: 'зелёное', p: 'зелёные' },
};
/** Em inglês a cor não muda. */
export const COR_EN: Partial<Record<Cor, string>> = { vermelho: 'red', azul: 'blue', verde: 'green' };
export function corDoPonto(rgb: number): Cor {
  const r = ((rgb >> 16) & 255) / 255, g = ((rgb >> 8) & 255) / 255, b = (rgb & 255) / 255, v = Math.max(r, g, b), d = v - Math.min(r, g, b), s = v ? d / v : 0;
  if (v < 0.2) return 'preto';
  if (s < 0.16) return v > 0.78 ? 'branco' : 'cinza';
  const h = (d === 0 ? 0 : v === r ? ((g - b) / d + 6) % 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60;
  if (h < 14 || h >= 345) return s > 0.52 ? 'vermelho' : v > 0.6 ? 'rosa' : 'marrom';
  if (h < 40) return v > 0.62 && s > 0.55 ? 'laranja' : 'marrom';
  if (h < 66) return s > 0.35 ? 'amarelo' : 'branco';
  if (h < 168) return s > 0.22 ? 'verde' : 'cinza';
  if (h < 200) return s > 0.28 ? 'azul-claro' : 'cinza';
  if (h < 258) return s < 0.25 ? 'cinza' : v > 0.72 && s < 0.62 ? 'azul-claro' : 'azul';
  if (h < 295) return 'roxo';
  return s > 0.3 ? 'rosa' : 'cinza';
}
/** Quanto da coisa tem cada cor, de 0 a 1. O meio da foto pesa mais, porque a borda costuma ser fundo. */
export function coresDe(pontos: number[]): Partial<Record<Cor, number>> {
  const l = Math.round(Math.sqrt(pontos.length)), r: Partial<Record<Cor, number>> = {}; let t = 0;
  pontos.forEach((p, i) => { const x = ((i % l) + 0.5) / l - 0.5, y = (Math.floor(i / l) + 0.5) / l - 0.5, w = Math.exp(-(x * x + y * y) * 7), c = corDoPonto(p); r[c] = (r[c] ?? 0) + w; t += w; });
  for (const k of Object.keys(r) as Cor[]) r[k]! /= t;
  return r;
}
/** A cor pedida aparece de verdade na coisa? */
export const temCor = (pontos: number[], c: Cor) => (coresDe(pontos)[c] ?? 0) >= 0.2;
