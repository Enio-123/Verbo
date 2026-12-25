// A trilha é uma viagem de verdade: no russo de trem pela Transiberiana, no inglês de carro pela Rota 66.
import { curso } from '../curso';
import { ingles, porLingua } from '../lingua';
import { comCrase } from '../metodo/ler';
import type { NomeSimbolo } from '../ui/simbolos';
import { ROTA66 } from './rota66';
import { TRANSIBERIANA } from './transiberiana';

export type Parada = { nome: string; km?: number; fato?: string };
type Viagem = { nome: string; /** o que cada parada é */ lugar: string; via: 'trem' | 'carro'; veiculo: NomeSimbolo; km: number; paradas: Parada[]; /** até que parada vai cada região, e o que se vê nela */ regioes: [number, NomeSimbolo[]][] };

const ler = (texto: string): Parada[] => texto.trim().split('\n').map(l => {
  const [a, fato] = l.split(' | '), m = a.match(/^(.*?)(?: (\d+))?$/)!;
  return { nome: comCrase(m[1].trim()), km: m[2] ? +m[2] : undefined, fato: fato && comCrase(fato) };
});
export const viagem = porLingua<Viagem>(() => ingles() ? {
  nome: 'Rota 66', lugar: 'Cidade', via: 'carro', veiculo: 'carro', km: 3940, paradas: ler(ROTA66),
  regioes: [
    [3, ['cidade', 'arvore', 'predio', 'onibus', 'taxi']],
    [20, ['fazenda', 'espiga', 'arvore', 'trator', 'vaca', 'gasolina', 'casa']],
    [37, ['ponte', 'arvore', 'violao', 'coruja', 'casa', 'cervo', 'gasolina']],
    [40, ['girassol', 'fazenda', 'espiga', 'vaca', 'trator']],
    [62, ['cavalo', 'fazenda', 'girassol', 'gasolina', 'vaca', 'arvore', 'violao', 'trator']],
    [69, ['vaca', 'cacto', 'bota', 'cavalo', 'gasolina', 'violao']],
    [76, ['deserto', 'cacto', 'montanha', 'pimenta', 'cacto', 'hotel', 'pedra']],
    [89, ['deserto', 'cacto', 'pedra', 'telescopio', 'cacto', 'trem', 'montanha']],
    [97, ['cacto', 'deserto', 'gasolina', 'pedra', 'montanha']],
    [999, ['praia', 'filme', 'onda', 'ilha', 'cidade', 'golfinho']],
  ],
} : {
  nome: 'Transiberiana', lugar: 'Estação', via: 'trem', veiculo: 'trem', km: 9259, paradas: ler(TRANSIBERIANA),
  regioes: [
    [4, ['matrioska', 'arvore', 'casa', 'fonte', 'cavalo']],
    [21, ['barco', 'pinheiro', 'casa', 'vaca', 'arvore', 'coruja', 'cavalo']],
    [27, ['pinheiro', 'pedra', 'raposa', 'cervo', 'campo']],
    [59, ['boneco', 'pinheiro', 'floco', 'lobo', 'pinheiro', 'urso', 'coruja', 'cervo']],
    [76, ['foca', 'pinheiro', 'onda', 'urso', 'barco', 'pinheiro', 'peixe']],
    [999, ['pinheiro', 'raposa', 'navio', 'cervo', 'onda', 'pedra', 'coruja']],
  ],
});
const ordem = porLingua(() => new Map(curso.map((u, i) => [u.id, i])));
export const paradaDe = (uid: string): Parada => { const p = viagem().paradas; return p[Math.min(ordem().get(uid) ?? 0, p.length - 1)]; };
/** Quilômetros já rodados: o da última parada conhecida até esta unidade. */
export function kmAte(i: number): number {
  const p = viagem().paradas;
  for (let k = Math.min(i, p.length - 1); k >= 0; k--) if (p[k].km !== undefined) return p[k].km!;
  return 0;
}
/** Os quatro desenhos em volta da parada `i`, sempre os mesmos. */
export function cenarioDa(i: number): NomeSimbolo[] {
  const l = viagem().regioes.find(r => i < r[0])![1];
  return [0, 1, 2, 3].map(k => l[(i * 3 + k) % l.length]);
}
