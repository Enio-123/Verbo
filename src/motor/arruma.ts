// O que vem do aparelho ou da nuvem pode chegar pela metade ou de uma versão antiga.
// Aqui cada campo volta no formato certo, e só o que não serve fica de fora.
import type { Estado, FalaErrada, Regra } from '../store';
import { fechar, type NotaProva } from './notas';
import type { Cartao } from './srs';

export const VAZIO: Estado = { feitas: {}, cartoes: {}, ofensiva: { dias: 0, ultimo: null, recorde: 0 }, liberarTudo: false, diasFeitos: [], regras: {}, provas: {}, falas: [], feito: {}, ouvido: {}, papeis: {}, ajustes: {}, pulou: {} };

const objeto = (x: any): Record<string, any> => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const num = (x: any): x is number => typeof x === 'number' && Number.isFinite(x);
const textos = (x: any): string[] => (Array.isArray(x) ? x.filter(y => typeof y === 'string') : []);
const DIA = /^\d{4}-\d\d-\d\d$/;
function cada<V>(x: any, serve: (v: any) => V | null): Record<string, V> {
  const r: Record<string, V> = {};
  for (const [k, v] of Object.entries(objeto(x))) { const y = serve(v); if (y !== null) r[k] = y; }
  return r;
}
const vezes = (v: any): number | null => (num(v) && v > 0 ? v : null);
const placar = (v: any): { ok: number; n: number } | null => (num(v?.ok) && num(v?.n) ? v : null);

export function arruma(x: any): Estado {
  const e = objeto(x), o = objeto(e.ofensiva);
  const r: Estado = {
    ...VAZIO, ...e,
    feitas: cada(e.feitas, vezes),
    cartoes: cada<Cartao>(e.cartoes, v => (typeof v?.id === 'string' && num(v.n) && num(v.ef) && num(v.int) && num(v.vence) ? (num(v.erros) ? v : { ...v, erros: 0 }) : null)),
    ofensiva: { dias: num(o.dias) ? o.dias : 0, ultimo: DIA.test(o.ultimo) ? o.ultimo : null, recorde: num(o.recorde) ? o.recorde : 0 },
    liberarTudo: e.liberarTudo === true,
    diasFeitos: textos(e.diasFeitos).filter(d => DIA.test(d)),
    regras: cada<Regra>(e.regras, v => (v && typeof v === 'object' ? { ...v, vistas: textos(v.vistas), certas: textos(v.certas) } : null)),
    provas: cada<NotaProva>(e.provas, v => (Array.isArray(v?.partes) ? fechar(v.partes.map((p: any) => (num(p) ? p : null)), num(v.em) ? v.em : 0) : null)),
    falas: (Array.isArray(e.falas) ? e.falas : []).filter((f: any) => typeof f?.ru === 'string' && num(f.em)).map((f: any): FalaErrada => ({ ...f, pt: String(f.pt ?? ''), dito: String(f.dito ?? ''), porque: String(f.porque ?? '') })),
    feito: cada(e.feito, vezes),
    ouvido: cada(e.ouvido, placar),
    papeis: cada(e.papeis, placar),
    ajustes: objeto(e.ajustes),
    pulou: cada(e.pulou, vezes),
  };
  if (!num(r.zeradoEm)) delete r.zeradoEm;
  return r;
}
