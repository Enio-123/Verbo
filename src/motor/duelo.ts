// Perguntas do duelo: a mesma semente gera a mesma fila nos dois celulares, com o que os dois já estudaram.
import { curso } from '../curso';
import type { Unidade } from '../curso/tipos';
import { ingles, porLingua } from '../lingua';
import type { Estado } from '../store';
import { hash } from './chave';
import { unidadeAtual } from './progresso';

export const DURACAO = 60000;
/** Grade de onde saem as três palavras da sala. As duas línguas têm a mesma coisa em cada casa. */
const GRADE_RU: { ru: string; pt: string }[] = [
  { ru: 'кот', pt: 'gato' }, { ru: 'дом', pt: 'casa' }, { ru: 'сок', pt: 'suco' }, { ru: 'мост', pt: 'ponte' },
  { ru: 'суп', pt: 'sopa' }, { ru: 'торт', pt: 'bolo' }, { ru: 'ры`ба', pt: 'peixe' }, { ru: 'чай', pt: 'chá' },
  { ru: 'лимо`н', pt: 'limão' }, { ru: 'сыр', pt: 'queijo' }, { ru: 'зонт', pt: 'guarda-chuva' }, { ru: 'я`блоко', pt: 'maçã' },
  { ru: 'маши`на', pt: 'carro' }, { ru: 'молоко`', pt: 'leite' }, { ru: 'кни`га', pt: 'livro' }, { ru: 'хлеб', pt: 'pão' },
];
const EM_INGLES = ['cat', 'house', 'juice', 'bridge', 'soup', 'cake', 'fish', 'tea', 'lemon', 'cheese', 'umbrella', 'apple', 'car', 'milk', 'book', 'bread'];
export const grade = porLingua(() => (ingles() ? GRADE_RU.map((g, i) => ({ ru: EM_INGLES[i], pt: g.pt })) : GRADE_RU));

export type Pergunta = { id: string; tipo: 'pt' | 'ru' | 'lacuna' | 'letra'; /** o que aparece grande */ frente: string; sub?: string; ru: string; pt: string; certa: string; op: string[] };

/** Sorteio que dá sempre a mesma sequência para a mesma semente, em qualquer aparelho. */
export function sorte(semente: number) {
  let a = semente >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** Última unidade em que a pessoa já fez alguma lição. */
export function ateOnde(e: Estado): number {
  const a = unidadeAtual(e), tem = (i: number) => Object.keys(e.feitas).some(k => k.startsWith(`${curso[i].id}#`));
  return tem(a) ? a : Math.max(0, a - 1);
}
/** Se o conteúdo dos dois celulares for diferente, ou se cada um estiver numa língua, a fila sairia diferente: por isso o servidor confere. */
export const versaoDuelo = porLingua(() => `1.${hash(JSON.stringify(curso.map(u => [u.id, u.letras?.map(l => l.l + l.som), u.palavras.map(p => p.ru + p.pt), u.lacunas?.map(l => l.ru + l.op.join('|'))])))}`);

const limpo = (s: string) => s.toLowerCase().replace(/[^a-zà-ÿа-яё ]/gi, '').trim();
export function perguntasDuelo(semente: number, ate: number, n = 120): Pergunta[] {
  const r = sorte(semente), int = (k: number) => Math.floor(r() * k), us = curso.slice(0, Math.min(curso.length, ate + 1)), usadas = new Set<string>(), fila: Pergunta[] = [];
  const mistura = <X>(a: X[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = int(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  // o que foi estudado por último aparece mais, mas o começo do curso também volta
  const unidade = () => us[us.length - 1 - Math.floor(Math.pow(r(), 1.8) * us.length)];
  /** Duas erradas que não são sinônimo da certa, primeiro da mesma unidade. */
  const outras = (u: Unidade, campo: 'ru' | 'pt', alvo: { ru: string; pt: string }) => {
    const vistas = new Set([limpo(alvo[campo])]), saida: string[] = [];
    const tenta = (ps: { ru: string; pt: string }[]) => { for (const p of mistura(ps)) { if (saida.length === 2) return; if (limpo(p.pt) === limpo(alvo.pt) || limpo(p.ru) === limpo(alvo.ru) || vistas.has(limpo(p[campo]))) continue; vistas.add(limpo(p[campo])); saida.push(p[campo]); } };
    tenta(u.palavras); if (saida.length < 2) tenta(us.flatMap(x => x.palavras)); if (saida.length < 2) tenta(curso.slice(0, 5).flatMap(x => x.palavras));
    return saida;
  };
  for (let volta = 0; fila.length < n && volta < n * 12; volta++) {
    const u = unidade(), x = r();
    let q: Pergunta | null = null;
    if (u.letras && ate < 8 && x < 0.4) {
      const i = int(u.letras.length), l = u.letras[i], sons = [...new Set(curso.slice(0, 5).flatMap(y => y.letras ?? []).map(y => y.som))].filter(s => s !== l.som);
      q = { id: `${u.id}:l${i}`, tipo: 'letra', frente: l.l, ru: l.ex, pt: `${l.l} soa "${l.som}"`, certa: l.som, op: mistura([l.som, ...mistura(sons).slice(0, 2)]) };
    } else if (u.lacunas?.length && x < 0.35) {
      const i = int(u.lacunas.length), l = u.lacunas[i];
      q = { id: `${u.id}:d${i}`, tipo: 'lacuna', frente: l.ru, sub: l.pt, ru: l.ru.replace('___', l.op[0]), pt: l.pt, certa: l.op[0], op: mistura(l.op.slice(0, 3)) };
    } else if (u.palavras.length) {
      const i = int(u.palavras.length), p = u.palavras[i], paraRu = x > 0.68;
      q = { id: `${u.id}:p${i}`, tipo: paraRu ? 'ru' : 'pt', frente: paraRu ? p.pt : p.ru, ru: p.ru, pt: p.pt, certa: paraRu ? p.ru : p.pt, op: mistura([paraRu ? p.ru : p.pt, ...outras(u, paraRu ? 'ru' : 'pt', p)]) };
    }
    // sem repetir a mesma palavra, a não ser que o que os dois sabem já tenha acabado
    if (!q || q.op.length < 2 || (usadas.has(q.id) && volta < n * 6)) continue;
    usadas.add(q.id); fila.push(q);
  }
  return fila;
}
