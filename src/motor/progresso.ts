// O que a pessoa já sabe: regras acesas, cor que some, unidades abertas e palavras que já entende.
import { curso } from '../curso';
import type { Unidade } from '../curso/tipos';
import type { Papel } from '../metodo/tipos';
import { metodoDe } from '../metodo';
import { historias } from '../conteudo/historias';
import type { Estado, FalaErrada, Regra } from '../store';
import { licoesDaUnidade } from './gerador';
import { analisar } from './lexico';

const DIA = 86400000;
export const META_REGRA = 3;
const SEM_REGRA: Regra = { vistas: [], certas: [] };
export const regraDe = (e: Estado, uid: string): Regra => e.regras[uid] ?? SEM_REGRA;
export const acesa = (e: Estado, uid: string) => !!e.regras[uid]?.acesa;

/** Guarda uma tentativa em frase inédita. A regra acende no terceiro acerto em frases diferentes. */
export function marcarInedita(e: Estado, uid: string, item: string, certo: boolean, agora = Date.now()): Estado {
  const r = regraDe(e, uid), vistas = r.vistas.includes(item) ? r.vistas : [...r.vistas, item];
  const certas = certo && !r.certas.includes(item) ? [...r.certas, item] : r.certas;
  return { ...e, regras: { ...e.regras, [uid]: { ...r, vistas, certas, acesa: r.acesa ?? (certas.length >= META_REGRA ? agora : undefined) } } };
}
export const marcarDecifrada = (e: Estado, uid: string, agora = Date.now()): Estado => ({ ...e, regras: { ...e.regras, [uid]: { ...regraDe(e, uid), dec: regraDe(e, uid).dec ?? agora } } });

/** Itens que ainda servem de frase inédita: primeiro os nunca vistos; se acabaram, os que ele errou. */
export function ineditasLivres(e: Estado, uid: string): { itens: string[]; novas: boolean } {
  const m = metodoDe(uid);
  if (!m) return { itens: [], novas: false };
  const todas = m.ineditas.length ? m.ineditas.map((_, i) => `i${i}`) : m.leituras.map((_, i) => `q${i}`);
  const r = regraDe(e, uid), novas = todas.filter(i => !r.vistas.includes(i));
  return novas.length ? { itens: novas, novas: true } : { itens: todas.filter(i => !r.certas.includes(i)), novas: false };
}

/** Cor que some: 1 no começo, 0.38 treinando, 0 quando a pessoa já lê aquele final sem ajuda. */
export function forcaDaCor(e: Estado, p: Papel): number {
  const x = e.papeis[p];
  if (!x || x.n < 14) return 1;
  const taxa = x.ok / x.n;
  return x.n >= 45 && taxa >= 0.85 ? 0 : taxa >= 0.7 ? 0.38 : 1;
}
export function marcarPapel(e: Estado, p: Papel, certo: boolean): Estado {
  const x = e.papeis[p] ?? { ok: 0, n: 0 };
  // conta as últimas 60 tentativas, para a cor voltar se a pessoa começar a errar
  const k = x.n >= 60 ? 59 / 60 : 1;
  return { ...e, papeis: { ...e.papeis, [p]: { ok: x.ok * k + (certo ? 1 : 0), n: Math.min(60, x.n + 1) } } };
}

const posicao = new Map(curso.map((u, i) => [u.id, i]));
export const indiceUnidade = (uid: string) => posicao.get(uid) ?? 0;
export const unidadeFeita = (e: Estado, u: Unidade) => { const t = licoesDaUnidade(u); for (let n = 0; n < t; n++) if (!e.feitas[`${u.id}#${n}`]) return false; return true; };
/** A parada que esta lição termina, se só faltava ela. */
export function terminaParada(e: Estado, id?: string): number | null {
  const i = id === undefined || e.feitas[id] ? undefined : posicao.get(id.split('#')[0]);
  return i !== undefined && unidadeFeita({ ...e, feitas: { ...e.feitas, [id!]: 1 } }, curso[i]) ? i : null;
}
/** Até onde a pessoa chegou: a unidade mais avançada com alguma lição feita. */
export function unidadeAtual(e: Estado): number {
  let m = 0;
  for (const k of Object.keys(e.feitas)) { const i = posicao.get(k.split('#')[0]); if (i !== undefined && i > m) m = i; }
  return unidadeFeita(e, curso[m]) ? Math.min(m + 1, curso.length - 1) : m;
}
/** Onde uma atividade abre, para a pessoa saber até onde ir. */
export const ondeAbre = (desde: string) => { const u = curso[indiceUnidade(desde)]; return `Abre em "${u.titulo}", ${u.nivel === 'Alfabeto' ? 'no alfabeto' : `nível ${u.nivel}`}`; };
export const aberta = (e: Estado, desde: string) => e.liberarTudo || indiceUnidade(desde) <= unidadeAtual(e);

export function guardarFala(e: Estado, f: FalaErrada): Estado {
  if (e.falas.some(x => !x.feito && x.ru === f.ru)) return e;
  return { ...e, falas: [f, ...e.falas].slice(0, 60) };
}
const comecoDoDia = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
/** Erros de fala de dias anteriores que ainda não viraram lição. */
export const falasDeOntem = (e: Estado, agora = Date.now()) => e.falas.filter(f => !f.feito && f.em < comecoDoDia(agora));
export const falasDeHoje = (e: Estado, agora = Date.now()) => e.falas.filter(f => !f.feito && f.em >= comecoDoDia(agora));

// ---- palavras que a pessoa já entende
const textoDoItem = (id: string): string | undefined => {
  const [uid, k] = id.split(':'), i = Number(k?.slice(1)), u = curso[posicao.get(uid) ?? -1];
  return !u ? undefined : k[0] === 'p' ? u.palavras[i]?.ru : k[0] === 'f' ? u.frases[i]?.ru : k[0] === 'l' ? u.letras?.[i]?.ex : undefined;
};
const lemasDoItem = new Map<string, number[]>();
function lemasDe(id: string) {
  let r = lemasDoItem.get(id);
  if (!r) { const t = textoDoItem(id); r = t ? [...new Set(analisar(t).flatMap(k => (k.lema ? [k.lema.i] : [])))] : []; lemasDoItem.set(id, r); }
  return r;
}
/** Palavras firmes (certas duas vezes, com pelo menos um dia no meio) e as que ainda estão entrando. */
export function palavrasSabidas(e: Estado): { firmes: Set<number>; entrando: Set<number> } {
  const firmes = new Set<number>(), entrando = new Set<number>();
  for (const c of Object.values(e.cartoes)) if (c.n >= 1) for (const l of lemasDe(c.id)) (c.n >= 2 ? firmes : entrando).add(l);
  for (const l of firmes) entrando.delete(l);
  return { firmes, entrando };
}
let tokensHist: { lemas: number[]; id: string }[] | null = null;
/** Quanto das histórias da Gota já dá pra ler com essas palavras, de 0 a 1. Conta palavra por palavra do texto. */
export function leituraDasHistorias(sabe: (i: number) => boolean): { id: string; taxa: number }[] {
  tokensHist ??= historias().map(h => ({ id: h.id, lemas: h.linhas.flatMap(l => analisar(l.ru).flatMap(t => (t.lema ? [t.lema.i] : []))) }));
  return tokensHist.map(h => ({ id: h.id, taxa: h.lemas.filter(sabe).length / Math.max(1, h.lemas.length) }));
}
export { DIA };
