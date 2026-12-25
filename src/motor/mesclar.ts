import type { Estado, Regra } from '../store';
import { juntarNotas } from './notas';

const DIA = 86400000;
const revisadoEm = (c: { vence: number; int: number }) => c.vence - c.int * DIA;

// Junta o progresso de dois aparelhos sem perder nada: lições somam pelo maior número,
// cada cartão fica com a revisão mais recente, ofensiva fica com o dia mais recente.
export function mesclar(a: Estado, b: Estado): Estado {
  const za = a.zeradoEm ?? 0, zb = b.zeradoEm ?? 0;
  if (zb > za) return { ...b, liberarTudo: a.liberarTudo };
  if (za > zb) return a;
  const feitas: Record<string, number> = { ...a.feitas };
  for (const [k, v] of Object.entries(b.feitas ?? {})) feitas[k] = Math.max(feitas[k] ?? 0, v);
  const cartoes = { ...a.cartoes };
  for (const [k, c] of Object.entries(b.cartoes ?? {})) {
    const x = cartoes[k];
    if (!x || revisadoEm(c) > revisadoEm(x)) cartoes[k] = c;
  }
  const oa = a.ofensiva, ob = b.ofensiva ?? oa;
  const maisRecente = (ob.ultimo ?? '') > (oa.ultimo ?? '') ? ob : (oa.ultimo ?? '') > (ob.ultimo ?? '') ? oa : (ob.dias > oa.dias ? ob : oa);
  const diasFeitos = [...new Set([...(a.diasFeitos ?? []), ...(b.diasFeitos ?? [])])].sort().slice(-120);
  // Recalcula a sequência pelos dias estudados nos dois aparelhos (um pode ter estudado offline).
  const seq = sequenciaAte(maisRecente.ultimo, new Set(diasFeitos));
  const dias = Math.max(maisRecente.dias ?? 0, seq);
  const ofensiva = { dias, ultimo: maisRecente.ultimo, recorde: Math.max(oa.recorde ?? 0, ob.recorde ?? 0, dias) };
  return { ...a, feitas, cartoes, ofensiva, diasFeitos, ...mesclarMetodo(a, b) };
}

const uniao = (x: string[] = [], y: string[] = []) => [...new Set([...x, ...y])];
const menor = (x?: number, y?: number) => (x && y ? Math.min(x, y) : x ?? y);
function porChave<V>(a: Record<string, V> = {}, b: Record<string, V> = {}, junta: (x: V, y: V) => V) {
  const r: Record<string, V> = { ...a };
  for (const [k, v] of Object.entries(b)) r[k] = r[k] === undefined ? v : junta(r[k], v);
  return r;
}
// Regras, provas, erros de fala, atividades, ouvido e cores: fica o que estiver mais avançado em cada um.
function mesclarMetodo(a: Estado, b: Estado) {
  const maisVisto = (x: { ok: number; n: number }, y: { ok: number; n: number }) => (y.n > x.n ? y : x);
  const falas = new Map((a.falas ?? []).map(f => [`${f.em}|${f.ru}`, f]));
  for (const f of b.falas ?? []) { const k = `${f.em}|${f.ru}`, x = falas.get(k); falas.set(k, x ? { ...x, feito: x.feito ?? f.feito } : f); }
  return {
    regras: porChave<Regra>(a.regras, b.regras, (x, y) => ({ vistas: uniao(x.vistas, y.vistas), certas: uniao(x.certas, y.certas), dec: menor(x.dec, y.dec), acesa: menor(x.acesa, y.acesa) })),
    provas: porChave(a.provas, b.provas, juntarNotas),
    falas: [...falas.values()].sort((x, y) => y.em - x.em).slice(0, 60),
    feito: porChave(a.feito, b.feito, (x, y) => Math.max(x, y)),
    ouvido: porChave(a.ouvido, b.ouvido, maisVisto),
    papeis: porChave(a.papeis as Record<string, { ok: number; n: number }>, b.papeis as Record<string, { ok: number; n: number }>, maisVisto) as Estado['papeis'],
    ajustes: { ...b.ajustes, ...a.ajustes },
    pulou: porChave(a.pulou as Record<string, number>, b.pulou as Record<string, number>, (x, y) => Math.max(x, y)) as Estado['pulou'],
  };
}

function sequenciaAte(ultimo: string | null, feitos: Set<string>) {
  if (!ultimo) return 0;
  const [y, m, d] = ultimo.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  let n = 0;
  while (true) {
    const k = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    if (!feitos.has(k)) break;
    n++; dt.setDate(dt.getDate() - 1);
  }
  return n;
}
