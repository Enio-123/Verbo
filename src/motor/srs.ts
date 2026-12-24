// Repetição espaçada SM-2. Nota automática: 1 errou, 3 acertou com erro de digitação, 4 acertou.
export type Cartao = { id: string; n: number; ef: number; int: number; vence: number; erros: number; ultimoErro?: number };
const DIA = 86400000;

export function novoCartao(id: string): Cartao {
  return { id, n: 0, ef: 2.5, int: 0, vence: Date.now(), erros: 0 };
}

export function revisar(c: Cartao, q: number, agora = Date.now()): Cartao {
  const r = { ...c };
  if (q >= 3) {
    r.int = r.n === 0 ? 1 : r.n === 1 ? 6 : Math.round(r.int * r.ef);
    r.n += 1;
  } else {
    r.n = 0; r.int = 1; r.erros += 1; r.ultimoErro = agora;
  }
  r.ef = Math.max(1.3, r.ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  r.vence = agora + r.int * DIA;
  return r;
}

export const vencido = (c: Cartao, agora = Date.now()) => c.vence <= agora;
