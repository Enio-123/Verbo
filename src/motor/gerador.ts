import { Frase, Lacuna, Letra, Palavra, Unidade } from '../curso/tipos';
import { comAcento, embaralhar, palavrasDe, semAcento } from './texto';

export type Opcao = { texto: string; img?: string; audio?: string };
export type Ex =
  | { t: 'nova'; id: string; letra: Letra }
  | { t: 'escolha'; id: string; enunciado: string; grande?: string; audio?: string; opcoes: Opcao[]; certa: number; ru?: boolean }
  | { t: 'imagem'; id: string; enunciado: string; opcoes: Opcao[]; certa: number }
  | { t: 'pares'; id: string; itens: { id: string; ru: string; pt: string }[] }
  | { t: 'montar'; id: string; para: 'ru' | 'pt'; mostrar: string; audio?: string; aceitas: string[]; fichas: string[] }
  | { t: 'ouvir'; id: string; ru: string; pt: string; aceitas: string[] }
  | { t: 'falar'; id: string; ru: string; pt: string }
  | { t: 'lacuna'; id: string; ru: string; pt: string; opcoes: string[]; certa: string };

export type Licao = { id: string; unidade: string; n: number; titulo: string; ex: Ex[] };

const pid = (u: string, i: number) => `${u}:p${i}`;
const fid = (u: string, i: number) => `${u}:f${i}`;
const lid = (u: string, i: number) => `${u}:l${i}`;
const did = (u: string, i: number) => `${u}:d${i}`;

const R = (s: string) => comAcento(s);

export function licoesDaUnidade(u: Unidade) {
  const base = Math.max(u.letras ? Math.ceil(u.letras.length / 3) : 0, Math.ceil(u.palavras.length / 4), Math.ceil(u.frases.length / 5));
  return Math.max(3, base) + 1; // +1 lição final de revisão da unidade
}

function fatiar<T>(a: T[], partes: number, i: number) {
  // Divide por igual (13 em 4 vira 3,3,3,4 em vez de 4,4,4,1).
  if (partes <= 0) return [];
  return a.slice(Math.floor((i * a.length) / partes), Math.floor(((i + 1) * a.length) / partes));
}

type Ctx = { todas: Unidade[] };

function exImagem(u: Unidade, p: Palavra, i: number, ctx: Ctx): Ex | null {
  if (!p.img) return null;
  const pool = ctx.todas.flatMap(x => x.palavras).filter(x => x.img && x.img !== p.img && x.ru !== p.ru);
  const dis = embaralhar(pool).filter((x, k, a) => a.findIndex(y => y.img === x.img) === k).slice(0, 3);
  if (dis.length < 3) return null;
  const ops = embaralhar([p, ...dis]);
  return { t: 'imagem', id: pid(u.id, i), enunciado: `Qual destes é "${p.pt.replace(/\s*\(.*?\)/g, '')}"?`, opcoes: ops.map(o => ({ texto: R(o.ru), img: o.img, audio: R(o.ru) })), certa: ops.indexOf(p) };
}

function exLer(u: Unidade, p: Palavra, i: number, ctx: Ctx): Ex {
  const pool = embaralhar([...u.palavras, ...ctx.todas.flatMap(x => x.palavras)].filter(x => x.pt !== p.pt && semAcento(x.ru) !== semAcento(p.ru)));
  const dis = pool.filter((x, k, a) => a.findIndex(y => y.pt === x.pt) === k).slice(0, 3);
  const ops = embaralhar([p, ...dis]);
  return { t: 'escolha', id: pid(u.id, i), enunciado: 'O que significa?', grande: R(p.ru), audio: R(p.ru), ru: true, opcoes: ops.map(o => ({ texto: o.pt })), certa: ops.indexOf(p) };
}

function exEscrever(u: Unidade, p: Palavra, i: number, ctx: Ctx): Ex {
  const pool = embaralhar(ctx.todas.flatMap(x => x.palavras).filter(x => semAcento(x.ru) !== semAcento(p.ru) && x.pt !== p.pt));
  const dis = pool.filter((x, k, a) => a.findIndex(y => y.ru === x.ru) === k).slice(0, 3);
  const ops = embaralhar([p, ...dis]);
  return { t: 'escolha', id: pid(u.id, i), enunciado: `Como se diz "${p.pt}"?`, opcoes: ops.map(o => ({ texto: R(o.ru), audio: R(o.ru) })), certa: ops.indexOf(p) };
}

// Palavras de todas as frases do curso, calculadas uma vez só (antes era refeito a cada exercício e travava).
const cacheFichas = new WeakMap<Ctx, { ru: string[]; pt: string[] }>();
function poolFichas(ctx: Ctx, para: 'ru' | 'pt') {
  let c = cacheFichas.get(ctx);
  if (!c) {
    const fr = ctx.todas.flatMap(x => x.frases);
    c = { ru: fr.flatMap(x => palavrasDe(R(x.ru))), pt: fr.flatMap(x => x.pt.replace(/[.,!?;:]/g, '').split(/\s+/)) };
    cacheFichas.set(ctx, c);
  }
  return c[para];
}

function fichasDistratoras(alvo: string[], pool: string[], n: number) {
  const usadas = new Set(alvo.map(x => x.toLowerCase()));
  const unicas = new Map<string, string>();
  for (const x of pool) { const k = x.toLowerCase(); if (!usadas.has(k) && !unicas.has(k)) unicas.set(k, x); }
  return embaralhar([...unicas.values()]).slice(0, n);
}

function exMontar(u: Unidade, f: Frase, i: number, para: 'ru' | 'pt', ctx: Ctx): Ex {
  const alvo = para === 'ru' ? palavrasDe(R(f.ru)) : f.pt.replace(/[.,!?;:]/g, '').split(/\s+/);
  const dis = fichasDistratoras(alvo, poolFichas(ctx, para), Math.min(4, Math.max(2, 8 - alvo.length)));
  const aceitas = para === 'ru' ? [R(f.ru), ...(f.ruAlt ?? []).map(R)] : [f.pt, ...(f.ptAlt ?? [])];
  return { t: 'montar', id: fid(u.id, i), para, mostrar: para === 'ru' ? f.pt : R(f.ru), audio: para === 'pt' ? R(f.ru) : undefined, aceitas, fichas: embaralhar([...alvo, ...dis]) };
}

function exLacuna(u: Unidade, l: Lacuna, i: number): Ex {
  return { t: 'lacuna', id: did(u.id, i), ru: R(l.ru), pt: l.pt, opcoes: embaralhar(l.op.map(R)), certa: R(l.op[0]) };
}

function exLetraSom(u: Unidade, l: Letra, i: number): Ex {
  const outras = embaralhar((u.letras ?? []).filter(x => x.l !== l.l)).slice(0, 3);
  const ops = embaralhar([l, ...outras]);
  return { t: 'escolha', id: lid(u.id, i), enunciado: 'Que som tem esta letra?', grande: l.l, opcoes: ops.map(o => ({ texto: o.som })), certa: ops.indexOf(l) };
}
function exSomLetra(u: Unidade, l: Letra, i: number): Ex {
  const outras = embaralhar((u.letras ?? []).filter(x => x.l !== l.l)).slice(0, 3);
  const ops = embaralhar([l, ...outras]);
  return { t: 'escolha', id: lid(u.id, i), enunciado: `Qual letra tem o som "${l.som}"?`, ru: true, opcoes: ops.map(o => ({ texto: o.l })), certa: ops.indexOf(l) };
}

function exPares(id: string, ps: { id: string; p: Palavra }[]): Ex | null {
  const uniq = ps.filter((x, k, a) => a.findIndex(y => y.p.pt === x.p.pt || semAcento(y.p.ru) === semAcento(x.p.ru)) === k).slice(0, 5);
  if (uniq.length < 3) return null;
  return { t: 'pares', id, itens: uniq.map(x => ({ id: x.id, ru: R(x.p.ru), pt: x.p.pt })) };
}

function cortar(lista: Ex[], limite: number) {
  for (let guarda = 0; lista.length > limite && guarda < 100; guarda++) {
    const idx: number[] = [];
    const pref: number[] = [];
    lista.forEach((e, k) => {
      if (e.t === 'escolha') pref.push(k);
      if (e.t === 'escolha' || e.t === 'imagem' || e.t === 'montar' || e.t === 'lacuna') idx.push(k);
    });
    const usar = pref.length > 2 ? pref : idx;
    if (!usar.length) return;
    lista.splice(usar[Math.floor(Math.random() * usar.length)], 1);
  }
}

export function gerarLicao(u: Unidade, n: number, ctx: Ctx, revisao: Ex[] = []): Licao {
  const total = licoesDaUnidade(u);
  const final = n === total - 1;
  const partes = total - 1;
  const ex: Ex[] = [];
  const idx = <T,>(a: T[], fatia: T[]) => fatia.map(x => a.indexOf(x));

  const letras = final ? embaralhar(u.letras ?? []).slice(0, 4) : fatiar(u.letras ?? [], partes, n);
  const palavras = final ? embaralhar(u.palavras).slice(0, 6) : fatiar(u.palavras, partes, n);
  const frases = final ? embaralhar(u.frases).slice(0, 6) : fatiar(u.frases, partes, n);
  const lacunas = final ? embaralhar(u.lacunas ?? []).slice(0, 3) : fatiar(u.lacunas ?? [], partes, n);
  const anteriores = final ? [] : u.palavras.slice(0, u.palavras.indexOf(palavras[0]) > 0 ? u.palavras.indexOf(palavras[0]) : 0);

  // Letras novas: apresentar, depois reconhecer nos dois sentidos.
  letras.forEach(l => {
    const i = (u.letras ?? []).indexOf(l);
    if (!final) ex.push({ t: 'nova', id: lid(u.id, i), letra: l });
  });
  letras.forEach(l => { const i = (u.letras ?? []).indexOf(l); ex.push(exLetraSom(u, l, i)); });
  embaralhar(letras).forEach(l => { const i = (u.letras ?? []).indexOf(l); ex.push(exSomLetra(u, l, i)); });

  // Palavras: imagem ou leitura, depois escrever, depois pares.
  idx(u.palavras, palavras).forEach(i => {
    const p = u.palavras[i];
    ex.push(exImagem(u, p, i, ctx) ?? exLer(u, p, i, ctx));
  });
  idx(u.palavras, palavras).forEach(i => {
    const p = u.palavras[i];
    ex.push(Math.random() < 0.5 ? exLer(u, p, i, ctx) : exEscrever(u, p, i, ctx));
  });
  const parPool = [...palavras, ...embaralhar(anteriores)].map(p => ({ id: pid(u.id, u.palavras.indexOf(p)), p }));
  const pares = exPares(`${u.id}:pares${n}`, parPool);
  if (pares) ex.push(pares);
  const ouvirPal = embaralhar(palavras)[0];
  if (ouvirPal && frases.length < 2) ex.push({ t: 'ouvir', id: pid(u.id, u.palavras.indexOf(ouvirPal)), ru: R(ouvirPal.ru), pt: ouvirPal.pt, aceitas: [R(ouvirPal.ru), ...(ouvirPal.alt ?? []).map(R)] });

  // Frases: montar nos dois sentidos, ouvir, falar.
  idx(u.frases, frases).forEach((i, k) => ex.push(exMontar(u, u.frases[i], i, k % 2 === 0 ? 'ru' : 'pt', ctx)));
  lacunas.forEach(l => ex.push(exLacuna(u, l, (u.lacunas ?? []).indexOf(l))));
  const fo = embaralhar(frases);
  if (fo[0]) { const i = u.frases.indexOf(fo[0]); ex.push({ t: 'ouvir', id: fid(u.id, i), ru: R(fo[0].ru), pt: fo[0].pt, aceitas: [R(fo[0].ru), ...(fo[0].ruAlt ?? []).map(R)] }); }
  if (fo[1]) { const i = u.frases.indexOf(fo[1]); ex.push({ t: 'falar', id: fid(u.id, i), ru: R(fo[1].ru), pt: fo[1].pt }); }
  if (!fo[1] && palavras[0]) { const p = embaralhar(palavras)[0]; ex.push({ t: 'falar', id: pid(u.id, u.palavras.indexOf(p)), ru: R(p.ru), pt: p.pt }); }

  // Mistura a revisão espaçada: até 3 itens vencidos de outras lições.
  // Cabe no máximo 18 por lição. Reserva espaço para a revisão e para ouvir/falar;
  // se passar, corta primeiro as escolhas repetidas (segunda passada das palavras).
  const rev = revisao.slice(0, 3);
  const novos = ex.filter(e => e.t === 'nova');
  const resto: Ex[] = ex.filter(e => e.t !== 'nova');
  cortar(resto, 18 - rev.length - novos.length);
  const metade = Math.ceil(resto.length * 0.5);
  const segunda = embaralhar([...resto.slice(metade), ...rev]);
  return { id: `${u.id}#${n}`, unidade: u.id, n, titulo: final ? 'Revisão da unidade' : `Lição ${n + 1}`, ex: [...novos, ...resto.slice(0, metade), ...segunda] };
}

// Exercício de revisão para um item (palavra, frase, letra ou lacuna) pelo id.
export function exercicioParaItem(id: string, ctx: Ctx): Ex | null {
  const [uid, k] = id.split(':');
  const u = ctx.todas.find(x => x.id === uid);
  if (!u || !k) return null;
  const tipo = k[0], i = Number(k.slice(1));
  if (tipo === 'p' && u.palavras[i]) { const p = u.palavras[i]; const r = Math.random(); return r < 0.33 ? exLer(u, p, i, ctx) : r < 0.66 ? exEscrever(u, p, i, ctx) : { t: 'ouvir', id, ru: R(p.ru), pt: p.pt, aceitas: [R(p.ru), ...(p.alt ?? []).map(R)] }; }
  if (tipo === 'f' && u.frases[i]) return exMontar(u, u.frases[i], i, Math.random() < 0.5 ? 'ru' : 'pt', ctx);
  if (tipo === 'l' && u.letras?.[i]) return Math.random() < 0.5 ? exLetraSom(u, u.letras[i], i) : exSomLetra(u, u.letras[i], i);
  if (tipo === 'd' && u.lacunas?.[i]) return exLacuna(u, u.lacunas[i], i);
  return null;
}
