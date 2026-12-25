// O que aparece em volta do trilho em cada trecho da viagem.
import type { NomeSimbolo } from '../ui/simbolos';

/** Por onde se viaja: trilho, estrada ou linha de voo. */
export type Via = 'trem' | 'carro' | 'voo';
// até que parada vai cada região da Transiberiana, e o que se vê nela
const REGIOES: [number, NomeSimbolo[]][] = [
  [4, ['matrioska', 'arvore', 'casa', 'fonte', 'cavalo']],
  [21, ['barco', 'pinheiro', 'casa', 'vaca', 'arvore', 'coruja', 'cavalo']],
  [27, ['pinheiro', 'pedra', 'raposa', 'cervo', 'campo']],
  [59, ['boneco', 'pinheiro', 'floco', 'lobo', 'pinheiro', 'urso', 'coruja', 'cervo']],
  [76, ['foca', 'pinheiro', 'onda', 'urso', 'barco', 'pinheiro', 'peixe']],
  [999, ['pinheiro', 'raposa', 'navio', 'cervo', 'onda', 'pedra', 'coruja']],
];
/** Os quatro desenhos em volta da parada `i`, sempre os mesmos. */
export function cenarioDa(i: number): NomeSimbolo[] {
  const l = REGIOES.find(r => i < r[0])![1];
  return [0, 1, 2, 3].map(k => l[(i * 3 + k) % l.length]);
}
