// Teste rápido do inglês: poucas perguntas pra achar a parada em que vale a pena começar.
// Cada resposta mexe na chance de a pessoa saber até a parada k. A próxima pergunta sai de onde a dúvida é maior.
// As paradas puladas não ficam trancadas: dá pra voltar em qualquer uma.
import { curso } from '../curso';
import type { Ex } from './gerador';
import { exercicioDoTeste, type TipoTeste } from './gerador';

export type Ponto = 'basico' | 'medio' | 'bom';
/** Onde cada um acha que está: o meio e o quanto essa opinião pode errar. */
const PALPITE: Record<Ponto, [number, number]> = { basico: [14, 12], medio: [42, 17], bom: [72, 17] };
const MIN = 9, MAX = 16, CERTEZA = 4.5;
/** Chance de acertar sem saber, por tipo de pergunta. Com o botão «Não sei» ela cai. */
const SORTE: Record<TipoTeste, number> = { lacuna: 0.25, ouvir: 0.25, montar: 0.03, palavra: 0.2 };
const TIPOS: TipoTeste[] = ['lacuna', 'montar', 'ouvir', 'palavra', 'montar', 'lacuna'];

export type Resposta = { u: number; tipo: TipoTeste; certo: boolean };
/** Chance de saber exatamente as k primeiras paradas, k de 0 até o curso inteiro. */
export function crenca(ponto: Ponto, rs: Resposta[], n = curso.length): number[] {
  const [m, d] = PALPITE[ponto];
  const p = Array.from({ length: n + 1 }, (_, k) => 0.75 * Math.exp(-((k - m) ** 2) / (2 * d * d)) / d + 0.25 / 40);
  for (const r of rs) for (let k = 0; k <= n; k++) {
    // quem sabe até k acerta quase tudo antes de k e chuta depois. A passagem é macia: ninguém sabe em bloco
    const s = SORTE[r.tipo], sabe = 1 / (1 + Math.exp(-(k - r.u - 0.5) / 3)), certo = s + (0.93 - s) * sabe;
    p[k] *= r.certo ? certo : 1 - certo;
  }
  const t = p.reduce((a, b) => a + b, 0);
  return p.map(x => x / t);
}
const media = (p: number[]) => p.reduce((s, x, k) => s + x * k, 0);
const desvio = (p: number[]) => { const m = media(p); return Math.sqrt(p.reduce((s, x, k) => s + x * (k - m) ** 2, 0)); };
/** A parada em que a soma das chances passa de q. */
const corte = (p: number[], q: number) => { let s = 0; for (let k = 0; k < p.length; k++) { s += p[k]; if (s >= q) return k; } return p.length - 1; };

export const acabou = (ponto: Ponto, rs: Resposta[]) => rs.length >= MAX || (rs.length >= MIN && desvio(crenca(ponto, rs)) < CERTEZA) || (rs.length >= 5 && rs.every(r => !r.certo) && corte(crenca(ponto, rs), 0.5) < 3);
/** De 0 a 1, pra barra do topo: anda sempre pra frente. */
export const andamento = (rs: Resposta[]) => Math.min(1, rs.length / (MAX - 3));
/** Quantas paradas pular. Fica um pouco antes do meio: começar cedo demais custa um dia, começar tarde demais trava. */
export function resultado(ponto: Ponto, rs: Resposta[]): number {
  const k = corte(crenca(ponto, rs), 0.35);
  return k < 3 || !rs.some(r => r.certo) ? 0 : Math.min(k, curso.length - 4);
}

export type Pergunta = { u: number; tipo: TipoTeste; ex: Ex };
/** Próxima pergunta: no meio da dúvida, sem repetir parada nem frase. */
export function proxima(ponto: Ponto, rs: Resposta[], usadas: Set<string>, sorte = Math.random): Pergunta {
  const p = crenca(ponto, rs), alvo = Math.max(0, Math.min(curso.length - 1, corte(p, 0.5) + (sorte() < 0.5 ? 0 : -1))), feitas = new Set(rs.map(r => r.u));
  const ordem = curso.map((_, i) => i).sort((a, b) => Math.abs(a - alvo) + (feitas.has(a) ? 6 : 0) - Math.abs(b - alvo) - (feitas.has(b) ? 6 : 0));
  for (const u of ordem) for (let k = 0; k < TIPOS.length; k++) {
    const tipo = TIPOS[(rs.length + k) % TIPOS.length], ex = exercicioDoTeste(u, tipo, usadas);
    if (ex) return { u, tipo, ex };
  }
  throw new Error('sem pergunta');
}
