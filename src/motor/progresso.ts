// O que a pessoa já sabe: regras acesas, cor que some, unidades abertas e palavras que já entende.
import { curso } from '../curso';
import { daLingua, porLingua } from '../lingua';
import { tema } from '../theme';
import type { Unidade } from '../curso/tipos';
import type { Papel } from '../metodo/tipos';
import { metodoDe } from '../metodo';
import type { Estado, FalaErrada, Regra } from '../store';
import { licoesDaUnidade, textoDoItem } from './gerador';
import { analisar } from './lexico';

const DIA = 86400000;
export const META_REGRA = 3;
const SEM_REGRA: Regra = { vistas: [], certas: [] };
export const regraDe = (e: Estado, uid: string): Regra => e.regras[uid] ?? SEM_REGRA;
export const acesa = (e: Estado, uid: string) => !!e.regras[uid]?.acesa;

/** Guarda uma tentativa em frase inédita. A regra acende no terceiro acerto em frases diferentes, todas de primeira. Frase repetida só conta quando as novas acabaram. */
export function marcarInedita(e: Estado, uid: string, item: string, certo: boolean, agora = Date.now()): Estado {
  const r = regraDe(e, uid), vistas = r.vistas.includes(item) ? r.vistas : [...r.vistas, item];
  const vale = !r.vistas.includes(item) || !ineditasLivres(e, uid).novas;
  const certas = certo && vale && !r.certas.includes(item) ? [...r.certas, item] : r.certas;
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

const posicao = porLingua(() => new Map(curso.map((u, i) => [u.id, i])));
export const indiceUnidade = (uid: string) => posicao().get(uid) ?? 0;
/** Paradas puladas pelo teste de começo, contadas do início da trilha. */
export const puladas = (e: Estado) => e.pulou[tema.lingua] ?? 0;
/** A pessoa fez esta lição, ou o teste de começo mostrou que ela já sabia. */
export const licaoFeita = (e: Estado, id: string) => !!e.feitas[id] || (posicao().get(id.split('#')[0]) ?? 999) < puladas(e);
export const unidadeFeita = (e: Estado, u: Unidade) => { if (indiceUnidade(u.id) < puladas(e)) return true; const t = licoesDaUnidade(u); for (let n = 0; n < t; n++) if (!e.feitas[`${u.id}#${n}`]) return false; return true; };
/** A parada que esta lição termina, se só faltava ela. */
export function terminaParada(e: Estado, id?: string): number | null {
  const i = id === undefined || licaoFeita(e, id) ? undefined : posicao().get(id.split('#')[0]);
  return i !== undefined && unidadeFeita({ ...e, feitas: { ...e.feitas, [id!]: 1 } }, curso[i]) ? i : null;
}
/** Até onde a pessoa chegou: a unidade mais avançada com alguma lição feita. */
export function unidadeAtual(e: Estado): number {
  let m = Math.min(puladas(e), curso.length - 1);
  for (const k of Object.keys(e.feitas)) { const i = posicao().get(k.split('#')[0]); if (i !== undefined && i > m) m = i; }
  return unidadeFeita(e, curso[m]) ? Math.min(m + 1, curso.length - 1) : m;
}
/** Onde uma atividade abre, para a pessoa saber até onde ir. */
export const ondeAbre = (desde: string) => { const u = curso[indiceUnidade(desde)]; return `Abre em "${u.titulo}", ${u.nivel === 'Alfabeto' ? 'no alfabeto' : `nível ${u.nivel}`}`; };
export const aberta = (e: Estado, desde: string) => e.liberarTudo || indiceUnidade(desde) <= unidadeAtual(e);

export function guardarFala(e: Estado, f: FalaErrada): Estado {
  if (e.falas.some(x => !x.feito && x.ru === f.ru)) return e;
  return { ...e, falas: [{ ...f, lingua: tema.lingua }, ...e.falas].slice(0, 60) };
}
const comecoDoDia = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
/** Erros de fala de dias anteriores que ainda não viraram lição. */
const desta = (f: FalaErrada) => !f.feito && (f.lingua ?? 'ru') === tema.lingua;
export const falasDeOntem = (e: Estado, agora = Date.now()) => e.falas.filter(f => desta(f) && f.em < comecoDoDia(agora));
export const falasDeHoje = (e: Estado, agora = Date.now()) => e.falas.filter(f => desta(f) && f.em >= comecoDoDia(agora));

// ---- palavras que a pessoa já entende
const lemasDoItem = new Map<string, number[]>();
function lemasDe(id: string) {
  let r = lemasDoItem.get(id);
  if (!r) { const t = textoDoItem(id); r = t ? [...new Set(analisar(t).flatMap(k => (k.lema ? [k.lema.i] : [])))] : []; lemasDoItem.set(id, r); }
  return r;
}
/** O que cada parada ensina, em palavras de dicionário. */
const lemasDaParada = porLingua(() => new Map<number, number[]>());
function lemasQueEnsina(i: number) {
  let r = lemasDaParada().get(i);
  if (!r) { r = [...new Set([...curso[i].palavras, ...curso[i].frases].flatMap(x => analisar(x.ru).flatMap(k => (k.lema ? [k.lema.i] : []))))]; lemasDaParada().set(i, r); }
  return r;
}
/** Palavras firmes (certas duas vezes, com pelo menos um dia no meio), as que ainda estão entrando e as das paradas que o teste de começo pulou. */
export function palavrasSabidas(e: Estado): { firmes: Set<number>; entrando: Set<number>; antes: Set<number> } {
  const firmes = new Set<number>(), entrando = new Set<number>(), antes = new Set<number>();
  for (const c of Object.values(e.cartoes)) if (c.n >= 1 && daLingua(c.id)) for (const l of lemasDe(c.id)) (c.n >= 2 ? firmes : entrando).add(l);
  for (let i = 0; i < Math.min(puladas(e), curso.length); i++) for (const l of lemasQueEnsina(i)) if (!firmes.has(l)) antes.add(l);
  for (const l of firmes) entrando.delete(l);
  for (const l of antes) entrando.delete(l);
  return { firmes, entrando, antes };
}
export { DIA };
