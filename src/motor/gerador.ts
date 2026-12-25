// Monta as lições. Toda lição segue o método: descobrir a regra, treinar pelo sentido e provar em frase nunca vista.
import { curso } from '../curso';
import type { Frase, Lacuna, Letra, Palavra, Unidade } from '../curso/tipos';
import { blocosAspecto } from '../conteudo/aspecto';
import { historias } from '../conteudo/historias';
import { grupos } from '../conteudo/mapa';
import { familias } from '../conteudo/pecas';
import { gruposReais, palavrasReais } from '../conteudo/reais';
import { homofonos, parecidas, servePraBatida } from '../ingles/pistas';
import { ehTreino, exDoTreino, textoDoTreino, todosItens, type Desenho } from '../ingles/treinos';
import { ingles, porLingua } from '../lingua';
import { metodoDe } from '../metodo';
import { itemDaForma } from './genero';
import { analisar, foraDoDicionario, nucleo, procurar, simples } from './lexico';
import { porqueEscolha } from './porque';
import { vogaisDe } from './som';
import { embaralhar, normalizar, semAcento } from './texto';
import type { NomeSimbolo } from '../ui/simbolos';

export type Opcao = { texto: string; img?: string; audio?: string; porque?: string };
type Lado = { ru: string; pt: string; /** como fazer o som */ como: string };
export type Ex =
  | { t: 'nova'; id: string; letra: Letra }
  | { t: 'decifrar'; id: string; unidade: string }
  | { t: 'escolha'; id: string; enunciado: string; grande?: string; audio?: string; opcoes: Opcao[]; certa: number; ru?: boolean; voz?: string; /** primeira vez que a palavra aparece */ nova?: boolean; selo?: { nome: NomeSimbolo; txt: string } }
  | { t: 'imagem'; id: string; enunciado: string; opcoes: Opcao[]; certa: number; nova?: boolean }
  | { t: 'pares'; id: string; itens: { id: string; ru: string; pt: string }[] }
  | { t: 'montar'; id: string; para: 'ru' | 'pt'; mostrar: string; audio?: string; ru: string; aceitas: string[]; fichas: string[]; voz?: string }
  | { t: 'ouvir'; id: string; ru: string; pt: string; aceitas: string[]; voz?: string }
  | { t: 'falar'; id: string; ru: string; pt: string; voz?: string }
  | { t: 'lacuna'; id: string; ru: string; pt: string; opcoes: Opcao[]; certa: string }
  | { t: 'sentido'; id: string; unidade: string; i: number }
  | { t: 'inedita'; id: string; unidade: string; item: string; nova: boolean }
  | { t: 'acento'; id: string; ru: string; pt: string }
  | { t: 'peca'; id: string; familia: string; i: number }
  | { t: 'mapa'; id: string; grupo: string; i: number }
  | { t: 'aspecto'; id: string; bloco: number; i: number }
  // os treinos do que brasileiro erra em inglês
  | { t: 'ouvido'; id: string; titulo: string; par: [Lado, Lado]; certa: 0 | 1 }
  | { t: 'particula'; id: string; verbo: string; quer: string; ru: string; pt: string; certa: string; ops: string[]; porques: Record<string, string>; ideia: string }
  | { t: 'emendado'; id: string; /** do jeito que se fala: gonna */ dito: string; inteiro: string; pt: string; soa: string; regra: string; ops: string[] }
  | { t: 'tempo'; id: string; ru: string; pt: string; certa: Desenho; ops: Desenho[]; regra: string }
  | { t: 'conserto'; id: string; errada: string[]; certa: string; aceitas: string[]; pt: string; porque: string; /** palavras que faltavam na frase errada */ extras: string[] };
export type Licao = { id: string; unidade: string; n: number; titulo: string; ex: Ex[] };
/** Quantas palavras de pessoas de verdade ou de histórias entram na revisão, além do curso. */
export type Opcoes = { revisao?: Ex[]; inedita?: (uid: string) => { itens: string[]; novas: boolean }; decifrada?: boolean; visto?: (id: string) => boolean };

const pid = (u: string, i: number) => `${u}:p${i}`;
const fid = (u: string, i: number) => `${u}:f${i}`;
const lid = (u: string, i: number) => `${u}:l${i}`;
const did = (u: string, i: number) => `${u}:d${i}`;
export const regraId = (u: string) => `${u}:r0`;
const posicao = porLingua(() => new Map(curso.map((u, i) => [u.id, i])));

export function licoesDaUnidade(u: Unidade) {
  const base = Math.max(u.letras ? Math.ceil(u.letras.length / 3) : 0, Math.ceil(u.palavras.length / 4), Math.ceil(u.frases.length / 5));
  return Math.max(3, base) + 1; // +1 lição final de revisão da unidade
}
/** O que cada lição da parada treina mais, além do que toda lição tem. É o desenho da pedra na trilha. */
export type Foco = 'regra' | 'ouvir' | 'escrever' | 'falar' | 'ler' | 'revisar';
const FOCOS: Foco[] = ['regra', 'ouvir', 'escrever', 'falar', 'ler', 'ouvir', 'falar'];
export const focoDa = (n: number, total: number): Foco => (n === total - 1 ? 'revisar' : FOCOS[n % FOCOS.length]);
// Divide por igual (13 em 4 vira 3,3,3,4 em vez de 4,4,4,1).
const fatiar = <T,>(a: T[], partes: number, i: number) => (partes <= 0 ? [] : a.slice(Math.floor((i * a.length) / partes), Math.floor(((i + 1) * a.length) / partes)));

// ---------- opções erradas: vêm das unidades vizinhas, de preferência do mesmo tipo de palavra ----------
const vizinhas = porLingua(() => new Map<number, Palavra[]>());
function palavrasPerto(ui: number): Palavra[] {
  let v = vizinhas().get(ui);
  if (!v) {
    let ini = Math.max(0, ui - 12);
    v = curso.slice(ini, ui + 1).flatMap(u => u.palavras);
    if (v.length < 24) v = curso.slice(0, ui + 3).flatMap(u => u.palavras);
    vizinhas().set(ui, v);
  }
  return v;
}
const tipo = (ru: string) => { if (ingles()) return /\s/.test(ru.trim()) ? 'f' : procurar(ru)[0]?.lema.cl ?? 'n'; const s = semAcento(ru); return / /.test(s) ? 'f' : /(ть|ти|чь)(ся|сь)?$/.test(s) ? 'v' : /(ый|ий|ой|ая|яя|ое|ее|ые|ие)$/.test(s) ? 'a' : 'n'; };
function outras(p: Palavra, ui: number, n: number, serve: (x: Palavra) => boolean = () => true): Palavra[] {
  const t = tipo(p.ru), vistos = new Set([p.pt, simples(p.ru)]), r: Palavra[] = [];
  const pool = embaralhar(palavrasPerto(ui).filter(serve));
  for (const passo of [0, 1]) for (const x of pool) {
    if (r.length >= n) return r;
    if ((passo === 0) !== (tipo(x.ru) === t) || vistos.has(x.pt) || vistos.has(simples(x.ru)) || p.alt?.includes(x.pt) || x.alt?.includes(p.pt)) continue;
    vistos.add(x.pt); vistos.add(simples(x.ru)); r.push(x);
  }
  return r;
}

function exImagem(id: string, p: Palavra, ui: number, nova?: boolean): Ex | null {
  if (!p.img) return null;
  const vistas = new Set([p.img]);
  const dis = outras(p, Math.max(ui, 8), 40, x => !!x.img).filter(x => !vistas.has(x.img!) && vistas.add(x.img!)).slice(0, 3);
  if (dis.length < 3) return null;
  const ops = embaralhar([p, ...dis]);
  return { t: 'imagem', id, nova, enunciado: `Qual destes é "${p.pt.replace(/\s*\(.*?\)/g, '')}"?`, opcoes: ops.map(o => ({ texto: o.ru, img: o.img, audio: o.ru, porque: o === p ? undefined : porqueEscolha(o.ru, o.pt) })), certa: ops.indexOf(p) };
}
function exLer(id: string, p: Palavra, ui: number, voz?: string, nova?: boolean): Ex {
  const ops = embaralhar([p, ...outras(p, ui, 3)]);
  return { t: 'escolha', id, nova, enunciado: 'O que significa?', grande: p.ru, audio: p.ru, ru: true, voz, opcoes: ops.map(o => ({ texto: o.pt, porque: o === p ? undefined : porqueEscolha(o.ru, o.pt) })), certa: ops.indexOf(p) };
}
function exEscrever(id: string, p: Palavra, ui: number): Ex {
  const ops = embaralhar([p, ...outras(p, ui, 3)]);
  return { t: 'escolha', id, enunciado: `Como se diz "${p.pt}"?`, opcoes: ops.map(o => ({ texto: o.ru, audio: o.ru, porque: o === p ? undefined : `${o.ru} é "${o.pt}".` })), certa: ops.indexOf(p) };
}
const exOuvirPalavra = (id: string, p: Palavra, voz?: string): Ex => ({ t: 'ouvir', id, ru: p.ru, pt: p.pt, aceitas: [p.ru, ...(ingles() ? homofonos(p.ru) : [])], voz });
/** No russo a outra forma também vale no ditado; no inglês só vale o que foi dito. */
const exOuvirFrase = (id: string, f: Frase): Ex => ({ t: 'ouvir', id, ru: f.ru, pt: f.pt, aceitas: ingles() ? [f.ru] : [f.ru, ...(f.ruAlt ?? [])] });
/** Frase inteira, só ouvida ou só lida: a pessoa acha o que ela quer dizer. */
function exEntender(id: string, f: Frase, ui: number, ouvindo: boolean): Ex | null {
  const perto = embaralhar(curso.slice(Math.max(0, ui - 4), ui + 1).flatMap(u => u.frases)).filter(o => o.pt !== f.pt && o.ru !== f.ru && !f.ptAlt?.includes(o.pt));
  // as parecidas enganam mais: primeiro as que dividem palavra com a certa
  const ws = new Set(palavrasPt(f.pt).map(w => w.toLowerCase())), comum = (o: Frase) => palavrasPt(o.pt).filter(w => ws.has(w.toLowerCase())).length;
  const dis = perto.filter((o, k) => perto.findIndex(y => y.pt === o.pt) === k).sort((a, b) => comum(b) - comum(a)).slice(0, 8), ops = embaralhar([f, ...embaralhar(dis).slice(0, 2)]);
  if (ops.length < 3) return null;
  return { t: 'escolha', id, enunciado: ouvindo ? 'O que você ouviu?' : 'O que está escrito?', grande: ouvindo ? undefined : f.ru, audio: f.ru, opcoes: ops.map(o => ({ texto: o.pt, porque: o === f ? undefined : `Isso seria: ${o.ru}` })), certa: ops.indexOf(f) };
}

// ---------- montar frase ----------
const palavrasRu = (s: string) => analisar(s).map((t, i) => { const w = nucleo(t.w); return i === 0 && t.lema && t.lema.dic[0] === t.lema.dic[0].toLowerCase() ? w[0].toLowerCase() + w.slice(1) : w; });
const semPonto = (s: string) => s.replace(/[.,!?;:"“”]/g, '').split(/\s+/).filter(w => w && !/^[—–-]+$/.test(w));
/** palavras em português que aparecem no meio de frases, em minúscula */
const minusculas = porLingua(() => new Set(curso.flatMap(u => u.frases.flatMap(f => semPonto(f.pt).slice(1).filter(w => w === w.toLowerCase())))));
function palavrasPt(s: string) {
  return semPonto(s).map((w, i) => (i === 0 && (minusculas().has(w.toLowerCase()) || w.length <= 3) ? w.toLowerCase() : w));
}
/** Fichas que enganam de verdade: a mesma palavra com outro final. */
function iscas(f: Frase, max: number): string[] {
  const usadas = new Set([f.ru, ...(f.ruAlt ?? [])].flatMap(s => analisar(s).map(t => simples(nucleo(t.w)))));
  const r: string[] = [];
  if (ingles()) return parecidas(analisar(f.ru), usadas, max);
  for (const t of embaralhar(analisar(f.ru))) {
    if (r.length >= max) break;
    const l = t.lema;
    if (!l || l.formas.length < 6 || l.naoMuda) continue;
    const slots = l.cl === 'v' ? [1, 2, 3, 6, 7, 8, 0] : t.papel === 'q' ? [3, 1, 5] : [0, 3, 1, 5, 4];
    const boa = (l.cl === 'v' ? embaralhar(slots) : slots).map(s => l.formas[s]).find(x => x && !x.includes(' ') && !usadas.has(simples(x)));
    if (boa) { usadas.add(simples(boa)); r.push(l.dic[0] === l.dic[0].toLowerCase() ? boa : boa[0].toUpperCase() + boa.slice(1)); }
  }
  return r;
}
function fichasSoltas(ui: number, para: 'ru' | 'pt', usadas: Set<string>, n: number): string[] {
  const r: string[] = [];
  const perto = curso.slice(Math.max(0, ui - 5), ui + 1).flatMap(u => u.frases);
  for (let k = 0; k < 60 && r.length < n; k++) {
    const f = perto[Math.floor(Math.random() * perto.length)];
    if (!f) break;
    const ws = para === 'ru' ? palavrasRu(f.ru) : palavrasPt(f.pt);
    const w = ws[Math.floor(Math.random() * ws.length)];
    if (!w || usadas.has(simples(w))) continue;
    usadas.add(simples(w)); r.push(w);
  }
  return r;
}
function exMontar(id: string, f: Frase, para: 'ru' | 'pt', ui: number, voz?: string): Ex {
  const alvo = para === 'ru' ? palavrasRu(f.ru) : palavrasPt(f.pt), usadas = new Set(alvo.map(simples));
  const total = Math.min(5, Math.max(2, 9 - alvo.length));
  const dis = para === 'ru' ? iscas(f, Math.ceil(total / 2)) : [];
  dis.forEach(d => usadas.add(simples(d)));
  // sinônimo do português não pode aparecer como ficha errada
  if (para === 'pt') (f.ptAlt ?? []).forEach(a => semPonto(a).forEach(w => usadas.add(simples(w))));
  else (f.ruAlt ?? []).forEach(a => analisar(a).forEach(t => usadas.add(simples(nucleo(t.w)))));
  dis.push(...fichasSoltas(ui, para, usadas, total - dis.length));
  return { t: 'montar', id, para, mostrar: para === 'ru' ? f.pt : f.ru, audio: para === 'pt' ? f.ru : undefined, ru: f.ru, voz, aceitas: para === 'ru' ? [f.ru, ...(f.ruAlt ?? [])] : [f.pt, ...(f.ptAlt ?? [])], fichas: embaralhar([...alvo, ...dis]) };
}

function exLacuna(u: Unidade, l: Lacuna, i: number): Ex {
  const pq = metodoDe(u.id)?.porques[i] ?? [];
  return { t: 'lacuna', id: did(u.id, i), ru: l.ru, pt: l.pt, opcoes: embaralhar(l.op.map((o, k) => ({ texto: o, porque: k ? pq[k - 1] : undefined }))), certa: l.op[0] };
}
function exLetraSom(u: Unidade, l: Letra, i: number): Ex {
  const ops = embaralhar([l, ...embaralhar((u.letras ?? []).filter(x => x.l !== l.l && x.som !== l.som)).slice(0, 3)]);
  return { t: 'escolha', id: lid(u.id, i), enunciado: 'Que som tem esta letra?', grande: l.l, opcoes: ops.map(o => ({ texto: o.som, porque: o === l ? undefined : `"${o.som}" é o som de ${o.l}.` })), certa: ops.indexOf(l) };
}
function exSomLetra(u: Unidade, l: Letra, i: number): Ex {
  const ops = embaralhar([l, ...embaralhar((u.letras ?? []).filter(x => x.l !== l.l && x.som !== l.som)).slice(0, 3)]);
  return { t: 'escolha', id: lid(u.id, i), enunciado: `Qual letra tem o som "${l.som}"?`, ru: true, opcoes: ops.map(o => ({ texto: o.l, porque: o === l ? undefined : `${o.l} soa "${o.som}".` })), certa: ops.indexOf(l) };
}
function exPares(id: string, ps: { id: string; p: Palavra }[]): Ex | null {
  const uniq = ps.filter((x, k, a) => a.findIndex(y => y.p.pt === x.p.pt || simples(y.p.ru) === simples(x.p.ru)) === k).slice(0, 5);
  return uniq.length < 3 ? null : { t: 'pares', id, itens: uniq.map(x => ({ id: x.id, ru: x.p.ru, pt: x.p.pt })) };
}
/** Serve pra perguntar a vogal forte: uma palavra só, com mais de uma vogal, e sem Ё (que já entrega). */
export const temVogalFraca = (ru: string) => ingles() ? servePraBatida(ru) : /`/.test(ru) && !/[\sё-]/i.test(ru) && vogaisDe(ru).vogais.length >= 2;

// ---------- peças, mapa e pedra e areia dentro das lições ----------
const todasAtividades = porLingua((): { id: string; u: number }[] => (ingles() ? todosItens().map(x => ({ id: x.id, u: posicao().get(x.desde) ?? 0 })) : [
    ...familias().flatMap(f => f.itens.map((_, i) => ({ id: `pe:${f.id}.${i}`, u: posicao().get(f.desde) ?? 0 }))),
    ...grupos.flatMap(g => g.itens.map((_, i) => ({ id: `mp:${g.id}.${i}`, u: posicao().get(g.desde) ?? 0 }))),
    ...blocosAspecto.flatMap((b, k) => b.itens.map((_, i) => ({ id: `as:${k}.${i}`, u: posicao().get(b.desde) ?? 0 }))),
  ]));
function atividade(ui: number, n: number, visto: (id: string) => boolean, usados: Set<string>): Ex | null {
  const livres = todasAtividades().filter(a => a.u <= ui && !usados.has(a.id));
  const daqui = livres.filter(a => a.u === ui && !visto(a.id)), novas = livres.filter(a => !visto(a.id) && a.u >= ui - 6);
  const lista = daqui.length ? daqui : novas.length ? embaralhar(novas) : embaralhar(livres);
  const a = lista[daqui.length ? n % lista.length : 0];
  if (!a) return null;
  usados.add(a.id);
  return exercicioParaItem(a.id);
}

function cortar(lista: Ex[], limite: number) {
  for (let guarda = 0; lista.length > limite && guarda < 100; guarda++) {
    const idx: number[] = [], pref: number[] = [];
    lista.forEach((e, k) => {
      if (e.t === 'escolha') pref.push(k);
      if (e.t === 'escolha' || e.t === 'imagem' || e.t === 'montar' || e.t === 'lacuna') idx.push(k);
    });
    const usar = pref.length > 2 ? pref : idx;
    if (!usar.length) return;
    lista.splice(usar[Math.floor(Math.random() * usar.length)], 1);
  }
}

export function gerarLicao(u: Unidade, n: number, op: Opcoes = {}): Licao {
  const total = licoesDaUnidade(u), final = n === total - 1, partes = total - 1, ui = posicao().get(u.id) ?? 0, m = metodoDe(u.id);
  const ls = u.letras ?? [], lacs = u.lacunas ?? [];
  const letras = final ? embaralhar(ls).slice(0, 4) : fatiar(ls, partes, n);
  const palavras = final ? embaralhar(u.palavras).slice(0, 6) : fatiar(u.palavras, partes, n);
  const frases = final ? embaralhar(u.frases).slice(0, 6) : fatiar(u.frases, partes, n);
  const lacunas = final ? embaralhar(lacs).slice(0, 3) : fatiar(lacs, partes, n);
  const pi = palavras.map(p => u.palavras.indexOf(p)), fi = frases.map(f => u.frases.indexOf(f));
  const anteriores = final || !pi.length ? [] : u.palavras.slice(0, pi[0]);
  const foco = focoDa(n, total), nova = (i: number) => !final && !!op.visto && !op.visto(pid(u.id, i));
  const usados = new Set<string>();

  // 1. A primeira lição abre com a pessoa descobrindo a regra.
  const abre: Ex[] = m && n === 0 ? [{ t: 'decifrar', id: regraId(u.id), unidade: u.id }] : [];
  if (m && n === 0 && m.sentidos[0]) abre.push({ t: 'sentido', id: regraId(u.id), unidade: u.id, i: 0 });
  // Letras novas: apresentar, depois reconhecer nos dois sentidos.
  const novas: Ex[] = final ? [] : letras.map(l => ({ t: 'nova', id: lid(u.id, ls.indexOf(l)), letra: l }));
  const ex: Ex[] = [];
  letras.forEach(l => ex.push(exLetraSom(u, l, ls.indexOf(l))));
  embaralhar(letras).forEach(l => ex.push(exSomLetra(u, l, ls.indexOf(l))));

  // 2. Palavras: imagem ou leitura, vogal forte, escrever, pares.
  pi.forEach(i => ex.push(exImagem(pid(u.id, i), u.palavras[i], ui, nova(i)) ?? exLer(pid(u.id, i), u.palavras[i], ui, undefined, nova(i))));
  const comForca = embaralhar(pi.filter(i => temVogalFraca(u.palavras[i].ru)))[0];
  if (comForca !== undefined) ex.push({ t: 'acento', id: pid(u.id, comForca), ru: u.palavras[comForca].ru, pt: u.palavras[comForca].pt });
  pi.forEach(i => ex.push(Math.random() < (foco === 'escrever' ? 0 : foco === 'ler' ? 0.8 : 0.4) ? exLer(pid(u.id, i), u.palavras[i], ui) : exEscrever(pid(u.id, i), u.palavras[i], ui)));
  const pares = exPares(`${u.id}:pares${n}`, [...palavras, ...embaralhar(anteriores)].map(p => ({ id: pid(u.id, u.palavras.indexOf(p)), p })));
  if (pares) ex.push(pares);
  const po = embaralhar(pi)[0];
  if (po !== undefined && (frases.length < 2 || foco === 'ouvir')) ex.push(exOuvirPalavra(pid(u.id, po), u.palavras[po]));

  // 3. O final decide, Peças, Mapa, Pedra e areia: treina a regra pelo sentido.
  if (m && m.sentidos.length && (n > 0 || m.sentidos.length > 1)) { const i = n % m.sentidos.length; if (n > 0) ex.push({ t: 'sentido', id: regraId(u.id), unidade: u.id, i }); }
  const at = atividade(ui, n, op.visto ?? (() => false), usados);
  if (at) ex.push(at);

  // 4. Frases: montar nos dois sentidos, lacunas, ouvir e falar.
  fi.forEach((i, k) => ex.push(exMontar(fid(u.id, i), u.frases[i], foco === 'escrever' ? 'ru' : foco === 'ler' ? 'pt' : k % 2 === 0 ? 'ru' : 'pt', ui)));
  lacunas.forEach(l => ex.push(exLacuna(u, l, lacs.indexOf(l))));
  const fo = embaralhar(fi);
  // o desenho da pedra na trilha diz o que a lição treina mais: ouvir, falar ou ler
  const nOuvir = foco === 'ouvir' ? 2 : 1, nFalar = foco === 'falar' ? 3 : 1, entende = foco === 'ouvir' || foco === 'ler' ? fo[fo.length - 1] : undefined;
  fo.slice(0, nOuvir).forEach(i => ex.push(exOuvirFrase(fid(u.id, i), u.frases[i])));
  if (entende !== undefined) { const e = exEntender(fid(u.id, entende), u.frases[entende], ui, foco === 'ouvir'); if (e) ex.push(e); }
  const pra = fo.length > 1 ? (foco === 'falar' ? fo.slice(0, nFalar) : [fo[1]]) : [];
  pra.forEach(i => ex.push({ t: 'falar', id: fid(u.id, i), ru: u.frases[i].ru, pt: u.frases[i].pt }));
  if (pra.length) { /* já tem frase pra falar */ }
  else if (po !== undefined) ex.push({ t: 'falar', id: pid(u.id, po), ru: u.palavras[po].ru, pt: u.palavras[po].pt });

  // 5. Fecha com frase inédita: é ela que acende a regra.
  const livres = op.inedita?.(u.id) ?? { itens: (m?.ineditas.length ? m.ineditas.map((_, i) => `i${i}`) : m?.leituras.map((_, i) => `q${i}`)) ?? [], novas: true };
  const fecha: Ex[] = embaralhar(livres.itens).slice(0, final ? 3 : 1).map(item => ({ t: 'inedita', id: regraId(u.id), unidade: u.id, item, nova: livres.novas }));

  // Mistura até 3 itens vencidos de outras lições. Cabem 18 no total; se passar, saem primeiro as escolhas repetidas.
  const rev = (op.revisao ?? []).slice(0, 3);
  cortar(ex, 18 - rev.length - novas.length - abre.length - fecha.length);
  const metade = Math.ceil(ex.length * 0.5);
  return { id: `${u.id}#${n}`, unidade: u.id, n, titulo: final ? 'Revisão da unidade' : `Lição ${n + 1}`, ex: [...abre, ...novas, ...ex.slice(0, metade), ...embaralhar([...ex.slice(metade), ...rev]), ...fecha] };
}

// ---------- teste rápido do começo ----------
export type TipoTeste = 'lacuna' | 'ouvir' | 'montar' | 'palavra';
/** Uma pergunta da parada `ui`, sem repetir o que já caiu. */
export function exercicioDoTeste(ui: number, tipo: TipoTeste, usadas: Set<string>): Ex | null {
  const u = curso[ui], m = metodoDe(u.id), livre = (id: string) => !usadas.has(id), usa = (ex: Ex | null, id: string) => { if (ex) usadas.add(id); return ex; };
  // frase nem curta demais (entrega) nem comprida demais (cansa)
  const frases = embaralhar(u.frases.map((f, i) => ({ f, i, n: analisar(f.ru).length }))).filter(x => livre(fid(u.id, x.i)) && x.n >= Math.min(4, 2 + ui / 8) && x.n <= 9);
  if (tipo === 'lacuna') {
    const i = embaralhar((m?.ineditas ?? []).map((_, k) => k)).find(k => livre(`${u.id}:i${k}`)), x = i === undefined ? undefined : m!.ineditas[i];
    return x ? usa({ t: 'lacuna', id: `${u.id}:i${i}`, ru: x.ru, pt: x.pt, opcoes: embaralhar([x.certa, ...x.erradas.map(e => e.op)]).map(texto => ({ texto })), certa: x.certa }, `${u.id}:i${i}`) : null;
  }
  if (tipo === 'palavra') {
    const i = embaralhar(u.palavras.map((_, k) => k)).find(k => livre(pid(u.id, k)) && !/[()]/.test(u.palavras[k].pt));
    return i === undefined ? null : usa(exLer(pid(u.id, i), u.palavras[i], ui), pid(u.id, i));
  }
  const x = frases[0];
  return x ? usa(tipo === 'ouvir' ? exEntender(fid(u.id, x.i), x.f, ui, true) : exMontar(fid(u.id, x.i), x.f, 'ru', ui), fid(u.id, x.i)) : null;
}

// ---------- itens fora do curso que também entram na revisão ----------
const historiaDe = (id: string) => historias().find(h => h.id === id);
export const realDe = (id: string) => { const [g, i] = id.split('.'); return g === 'w' ? palavrasReais[+i] : gruposReais.find(x => x.id === g)?.itens[+i]; };

/** O russo de um item da revisão, venha de onde vier. */
export function textoDoItem(id: string): string | undefined {
  if (ehTreino(id)) return textoDoTreino(id);
  const corte = id.indexOf(':'), uid = id.slice(0, corte), k = id.slice(corte + 1), [a, b] = k.split('.');
  switch (uid) {
    case 'pe': return familias().find(x => x.id === a)?.itens[+b]?.palavra;
    case 'mp': return grupos.find(x => x.id === a)?.itens[+b]?.frase;
    case 'as': return blocosAspecto[+a]?.itens[+b]?.ru.replace(/[[\]]/g, '');
    case 'hi': return historiaDe(a)?.novas[+b]?.ru;
    case 're': return realDe(k)?.ru;
    case 'lx': return k;
  }
  const u = curso[posicao().get(uid) ?? -1], i = Number(k.slice(1)), l = u?.lacunas?.[i];
  return !u ? undefined : k[0] === 'p' ? u.palavras[i]?.ru : k[0] === 'f' ? u.frases[i]?.ru : k[0] === 'l' ? u.letras?.[i]?.ex : k[0] === 'd' && l ? l.ru.replace('___', l.op[0]) : undefined;
}
/** Exercício de revisão para um item pelo id: palavra, frase, letra, lacuna, regra, peça, caminho, aspecto, palavra de história ou frase de vídeo. */
export function exercicioParaItem(id: string, vistas: (uid: string) => string[] = () => []): Ex | null {
  const [uid, k] = id.split(':');
  if (!k) return null;
  const r = Math.random();
  if (ehTreino(id)) return exDoTreino(id, r);
  if (uid === 'pe') { const [f, i] = k.split('.'); return familias().find(x => x.id === f)?.itens[+i] ? { t: 'peca', id, familia: f, i: +i } : null; }
  if (uid === 'mp') { const [g, i] = k.split('.'); return grupos.find(x => x.id === g)?.itens[+i] ? { t: 'mapa', id, grupo: g, i: +i } : null; }
  if (uid === 'as') { const [b, i] = k.split('.').map(Number); return blocosAspecto[b]?.itens[i] ? { t: 'aspecto', id, bloco: b, i } : null; }
  if (uid === 'hi') { const [h, i] = k.split('.'), x = historiaDe(h), p = x?.novas[+i]; return x && p ? (r < 0.5 ? exLer(id, p, posicao().get(x.desde) ?? 0) : exEscrever(id, p, posicao().get(x.desde) ?? 0)) : null; }
  if (uid === 'lx') { // palavra de história guardada pela pessoa: o id leva a palavra de dicionário
    const l = procurar(k).find(x => x.lema.dic === k)?.lema, p = l ? { ru: l.dic, pt: l.pt } : foraDoDicionario(k) && { ru: k, pt: foraDoDicionario(k)!.pt };
    return p ? (r < 0.4 ? exLer(id, p, 40) : r < 0.7 ? exEscrever(id, p, 40) : exOuvirPalavra(id, p)) : null;
  }
  if (uid === 're') {
    const p = realDe(k); if (!p) return null;
    const voz = p.normal ? 'real' : undefined;
    if (!/\s/.test(p.ru)) return r < 0.5 ? exLer(id, p, 8, voz) : exOuvirPalavra(id, p, voz);
    return r < 0.5 ? exMontar(id, p, r < 0.25 ? 'pt' : 'ru', 10, voz) : { t: 'ouvir', id, ru: p.ru, pt: p.pt, aceitas: [p.ru], voz };
  }
  const ui = posicao().get(uid), u = ui === undefined ? undefined : curso[ui];
  if (!u || ui === undefined) return null;
  const i = Number(k.slice(1)), m = metodoDe(uid);
  switch (k[0]) {
    case 'p': { const p = u.palavras[i]; return !p ? null : r < 0.3 ? exLer(id, p, ui) : r < 0.6 ? exEscrever(id, p, ui) : r < 0.72 && temVogalFraca(p.ru) ? { t: 'acento', id, ru: p.ru, pt: p.pt } : exOuvirPalavra(id, p); }
    case 'f': return u.frases[i] ? (r < 0.8 ? exMontar(id, u.frases[i], r < 0.5 ? 'ru' : 'pt', ui) : exOuvirFrase(id, u.frases[i])) : null;
    case 'l': return u.letras?.[i] ? (r < 0.5 ? exLetraSom(u, u.letras[i], i) : exSomLetra(u, u.letras[i], i)) : null;
    case 'd': return u.lacunas?.[i] ? exLacuna(u, u.lacunas[i], i) : null;
    case 'r': {
      if (!m) return null;
      if (m.sentidos.length && r < 0.4) return { t: 'sentido', id, unidade: uid, i: Math.floor(Math.random() * m.sentidos.length) };
      const itens = m.ineditas.length ? m.ineditas.map((_, j) => `i${j}`) : m.leituras.map((_, j) => `q${j}`);
      const v = vistas(uid), livres = itens.filter(x => !v.includes(x));
      return itens.length ? { t: 'inedita', id, unidade: uid, item: embaralhar(livres.length ? livres : itens)[0], nova: livres.length > 0 } : null;
    }
  }
  return null;
}

/** Depois de um erro: outra frase da mesma regra, que ainda não apareceu nesta lição. */
export function outraDaMesmaRegra(ex: Ex, fila: Ex[]): Ex | null {
  if (!['montar', 'lacuna', 'sentido', 'inedita', 'ouvir'].includes(ex.t)) return null;
  const uid = ex.id.split(':')[0], ui = posicao().get(uid), u = ui === undefined ? undefined : curso[ui], m = metodoDe(uid);
  if (!u || !m) return null;
  const naFila = new Set(fila.map(e => (e.t === 'sentido' ? `s${e.i}` : e.t === 'inedita' ? e.item : e.id)));
  const lacs = (u.lacunas ?? []).map((l, i) => ({ l, i })).filter(x => !naFila.has(did(uid, x.i)));
  const sen = m.sentidos.map((_, i) => i).filter(i => !naFila.has(`s${i}`));
  const ops: Ex[] = [...embaralhar(lacs).slice(0, 1).map(x => exLacuna(u, x.l, x.i)), ...embaralhar(sen).slice(0, 1).map((i): Ex => ({ t: 'sentido', id: regraId(uid), unidade: uid, i }))];
  return embaralhar(ops)[0] ?? null;
}

/** Treino das frases dos vídeos: ouvir a pessoa e entender, repetir com ela e escrever o que ouviu. */
export function licaoReal(gid: string, visto: (id: string) => boolean): Ex[] {
  const g = gruposReais.find(x => x.id === gid);
  if (!g) return [];
  const todas = g.itens.map((p, i) => ({ p, id: `re:${gid}.${i}`, voz: p.normal ? 'real' : undefined }));
  // a mesma frase pode ter sido dita pelos dois: no treino ela entra uma vez só
  const unicas = todas.filter((x, k) => todas.findIndex(y => normalizar(y.p.ru) === normalizar(x.p.ru)) === k);
  const leva = [...unicas.filter(x => !visto(x.id)), ...embaralhar(unicas.filter(x => visto(x.id)))].slice(0, 6);
  const entender = (x: (typeof leva)[number]): Ex => {
    const outros = embaralhar(gruposReais.flatMap(o => o.itens).filter(o => o.pt !== x.p.pt && normalizar(o.ru) !== normalizar(x.p.ru) && /\s/.test(o.ru) === /\s/.test(x.p.ru)));
    const dis = outros.filter((o, k) => outros.findIndex(y => y.pt === o.pt) === k).slice(0, 3), ops = embaralhar([x.p, ...dis]);
    return { t: 'escolha', id: x.id, enunciado: 'O que você ouviu?', audio: x.p.ru, voz: x.voz, opcoes: ops.map(o => ({ texto: o.pt, porque: o === x.p ? undefined : `"${o.pt}" é ${o.ru}. Aqui foi ${x.p.ru}.` })), certa: ops.indexOf(x.p) };
  };
  const falar = (x: (typeof leva)[number]): Ex => ({ t: 'falar', id: x.id, ru: x.p.ru, pt: x.p.pt, voz: x.voz });
  const escrever = (x: (typeof leva)[number]): Ex => ({ t: 'ouvir', id: x.id, ru: x.p.ru, pt: x.p.pt, aceitas: [x.p.ru], voz: x.voz });
  const a = leva.slice(0, 3), b = leva.slice(3);
  return [...a.map(entender), ...a.map(falar), ...b.map(entender), ...b.map(falar), ...embaralhar(leva).slice(0, 3).map(escrever)];
}

const porTexto = porLingua(() => { const m = new Map<string, string>(); for (const u of curso) { u.palavras.forEach((p, i) => m.set(normalizar(p.ru), pid(u.id, i))); u.frases.forEach((f, i) => m.set(normalizar(f.ru), fid(u.id, i))); } return m; });
/** Item do curso que tem exatamente este texto, para um erro de fala virar cartão de revisão. */
export function itemDoTexto(ru: string): string | undefined {
  return porTexto().get(normalizar(ru)) ?? itemDaForma(ru);
}
/** Lição feita dos erros de fala de ontem: ouvir, montar e falar de novo cada frase. */
export function licaoDasFalas(fs: { ru: string; pt: string }[]): Ex[] {
  const f5 = fs.slice(0, 5).map(f => ({ ...f, id: itemDoTexto(f.ru) ?? 'fala' }));
  return [
    // sem tradução (veio da conversa livre), só dá pra falar de novo
    ...f5.filter(f => f.pt).map((f): Ex => (/\s/.test(f.ru) ? exMontar(f.id, f, 'ru', 20) : exOuvirPalavra(f.id, f))),
    ...f5.map((f): Ex => ({ t: 'falar', id: f.id, ru: f.ru, pt: f.pt })),
  ];
}
