// Prova de nível: sorteio das questões e correção da escrita e da fala.
import { prova, type Prova } from '../conteudo/provas';
import { curso } from '../curso';
import type { Tema } from '../ingles/corretor';
import { ingles } from '../lingua';
import { metodoDe } from '../metodo';
import type { Papel } from '../metodo/tipos';
import type { Estado } from '../store';
import { avaliarLivre, combina } from './conversa';
import { ditas, type Avaliacao } from './fala';
import { regraDe, unidadeFeita } from './progresso';
import { embaralhar } from './texto';

export const NIVEIS = ['A1', 'A2', 'B1', 'B2', 'C1'] as const;
/** Nome da prova oficial do mesmo nível, quantas vezes o áudio toca nela e quantas palavras uma resposta falada precisa ter aqui. */
type Oficial = { sigla: string; nome: string; vezes: number; palavras: number };
const TRKI: Record<string, Oficial> = {
  A1: { sigla: 'ТЭУ', nome: 'nível elementar', vezes: 2, palavras: 3 },
  A2: { sigla: 'ТБУ', nome: 'nível básico', vezes: 2, palavras: 4 },
  B1: { sigla: 'ТРКИ-1', nome: 'primeiro nível', vezes: 1, palavras: 8 },
  B2: { sigla: 'ТРКИ-2', nome: 'segundo nível', vezes: 1, palavras: 12 },
  C1: { sigla: 'ТРКИ-3', nome: 'terceiro nível', vezes: 1, palavras: 14 },
};
// Em Cambridge o áudio toca duas vezes em todos os níveis, e não existe prova de adulto no A1.
const CAMBRIDGE: Record<string, Oficial> = {
  A1: { sigla: 'A1', nome: 'primeiros passos', vezes: 2, palavras: 3 },
  A2: { sigla: 'A2', nome: 'nível do Key, de Cambridge', vezes: 2, palavras: 4 },
  B1: { sigla: 'B1', nome: 'nível do Preliminary, de Cambridge', vezes: 2, palavras: 8 },
  B2: { sigla: 'B2', nome: 'nível do First, de Cambridge', vezes: 2, palavras: 12 },
  C1: { sigla: 'C1', nome: 'nível do Advanced, de Cambridge', vezes: 2, palavras: 14 },
};
export const oficial = (nivel: string) => (ingles() ? CAMBRIDGE : TRKI)[nivel];
/** Onde a nota de cada nível fica guardada: a do inglês não se mistura com a do russo. */
export const chaveProva = (nivel: string) => (ingles() ? `e-${nivel}` : nivel);
/** A prova abre quando todas as paradas do nível estão feitas. */
export const provaAberta = (e: Estado, nivel: string) => e.liberarTudo || curso.filter(u => u.nivel === nivel).every(u => unidadeFeita(e, u));

export type Questao = { uid: string; item: string; ru: string; pt: string; certa: string; op: string[]; porque: Record<string, string> };
/** Vinte frases do nível, espalhadas pelas unidades. As que a pessoa nunca viu vêm primeiro. */
export function sortear(e: Estado, nivel: string, n = 20): Questao[] {
  const filas = embaralhar(curso.filter(u => u.nivel === nivel && metodoDe(u.id)?.ineditas.length)).map(u => {
    const vistas = new Set(regraDe(e, u.id).vistas), ids = embaralhar(metodoDe(u.id)!.ineditas.map((_, i) => i));
    return { uid: u.id, ids: [...ids.filter(i => !vistas.has(`i${i}`)), ...ids.filter(i => vistas.has(`i${i}`))] };
  });
  const r: Questao[] = [];
  for (let volta = 0; r.length < n && filas.some(f => volta < f.ids.length); volta++) {
    for (const f of filas) {
      const i = f.ids[volta];
      if (i === undefined || r.length >= n) continue;
      const x = metodoDe(f.uid)!.ineditas[i];
      r.push({ uid: f.uid, item: `i${i}`, ru: x.ru, pt: x.pt, certa: x.certa, op: embaralhar([x.certa, ...x.erradas.map(o => o.op)]), porque: Object.fromEntries(x.erradas.map(o => [o.op, o.porque])) });
    }
  }
  return embaralhar(r);
}

const TOPO_ERROS = 0.15; // uma palavra errada em cada sete zera a parte de correção
const limpeza = (erros: number, palavras: number) => (palavras ? 1 - Math.min(1, erros / palavras / TOPO_ERROS) : 0);
export type ErroProva = { ru: string; dito: string; porque: string; papel?: Papel; tema?: Tema };
const erroDe = (a: ReturnType<typeof avaliarLivre>, dito: string): ErroProva[] => (a.consertos.length ? [{ ru: a.certa, dito, porque: [...new Set(a.consertos.map(c => c.porque))].join(' '), papel: a.consertos[0].papel, tema: a.consertos[0].tema }] : []);

export type Escrita = { nota: number; palavras: number; min: number; assuntos: { nome: string; ok: boolean }[]; erros: ErroProva[]; estranhas: string[] };
/** Palavra em português no meio do texto russo não conta no tamanho. No inglês ela aparece depois, entre as que o dicionário não conhece. */
const conta = (t?: string) => (ingles() ? /[a-z\d]/i : /[а-яё\d]/i).test(t ?? '');
export const contarPalavras = (t: string) => (ingles() ? t.split(/\s+/).filter(conta).length : ditas(t).filter(d => conta(d.w)).length);
/** Metade da nota é ter falado de cada assunto pedido, um quarto o tamanho e um quarto os erros que o app sabe achar. */
export function avaliarEscrita(nivel: string, texto: string, fem: boolean): Escrita {
  const p = prova(nivel)!.escrever, frases = texto.split(/[.!?…\n]+/).map(s => s.trim()).filter(s => (ingles() ? /[a-z]/i : /[а-яё]/i).test(s));
  const as = frases.map(f => avaliarLivre([f], fem)), estranhas = [...new Set(as.flatMap(a => a.trechos.filter(t => t.marca === 'quase').map(t => t.dito!)))];
  const ditos = as.flatMap(a => a.trechos.filter(t => conta(t.dito))), total = ditos.length, conhecidas = ditos.filter(t => t.marca !== 'quase').length;
  const assuntos = p.itens.map(i => ({ nome: i.nome, ok: combina(texto, i.padroes.map(x => x.split(' ')), fem) }));
  const erros = as.flatMap((a, k) => erroDe(a, frases[k])), n = as.reduce((s, a) => s + a.consertos.length, 0), tem = assuntos.filter(a => a.ok).length;
  // palavra que não existe não conta no tamanho
  const nota = tem ? Math.round(50 * tem / assuntos.length + 25 * Math.min(1, conhecidas / p.min) + 25 * limpeza(n, total)) : 0;
  return { nota, palavras: total, min: p.min, assuntos, erros, estranhas };
}

export type Fala = { ru: string; pt: string; nota: number; assunto: boolean; palavras: number; dito: string; a: Avaliacao | null; erros: ErroProva[] };
type Pergunta = Prova['falar'][number];
/** A pessoa pode responder em pedaços: cada tomada traz o que o celular entendeu, da opção mais provável para a menos. */
export const achouResposta = (q: Pergunta, tomadas: string[][], fem: boolean) => tomadas.some(alts => alts.some(a => combina(a, q.padroes, fem))) || combina(tomadas.map(t => t[0]).join(' '), q.padroes, fem);
export function avaliarFalaProva(q: Pergunta, tomadas: string[][], nivel: string, fem: boolean): Fala {
  const ditos = tomadas.map(alts => alts.find(a => combina(a, q.padroes, fem)) ?? alts[0]);
  const as = tomadas.map((alts, i) => avaliarLivre(alts, fem, ditos[i])), assunto = tomadas.length > 0 && achouResposta(q, tomadas, fem);
  const palavras = as.reduce((s, a) => s + a.trechos.filter(t => conta(t.dito)).length, 0), n = as.reduce((s, a) => s + a.consertos.length, 0);
  return {
    ru: q.ru, pt: q.pt, assunto, palavras, dito: ditos.join('. '), erros: as.flatMap((a, k) => erroDe(a, ditos[k])),
    a: as.length ? { ...as[0], marcas: as.flatMap(a => a.marcas), trechos: as.flatMap(a => a.trechos), dito: ditos.join(' '), porque: as.find(a => a.porque)?.porque ?? '' } : null,
    nota: assunto ? Math.round(50 + 25 * Math.min(1, palavras / oficial(nivel).palavras) + 25 * limpeza(n, palavras)) : 0,
  };
}
