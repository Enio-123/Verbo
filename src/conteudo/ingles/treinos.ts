// Os seis treinos do que brasileiro erra em inglês. Cada um tem a sua tela, e aqui fica o que o Praticar mostra dele.
import type { NomeSimbolo } from '../../ui/simbolos';

export type IdTreino = 'sons' | 'falsos' | 'phrasal' | 'emendado' | 'tempos' | 'traduzido';
export type Treino = { id: IdTreino; nome: string; sub: string; simbolo: NomeSimbolo; desde: string };
export const TREINOS: Treino[] = [
  { id: 'sons', nome: 'Sons trocados', sub: 'Ship ou sheep? Bad ou bed?', simbolo: 'orelha', desde: 'e-a1u1' },
  { id: 'falsos', nome: 'Falsos amigos', sub: 'Push não é puxe', simbolo: 'detetive', desde: 'e-a1u4' },
  { id: 'traduzido', nome: 'Frase traduzida', sub: 'I have 15 years? Conserte', simbolo: 'martelo', desde: 'e-a1u3' },
  { id: 'tempos', nome: 'Linha do tempo', sub: 'I did ou I have done?', simbolo: 'ampulheta', desde: 'e-a1u8' },
  { id: 'phrasal', nome: 'Verbo com partícula', sub: 'Give up, look for, turn off', simbolo: 'peca', desde: 'e-a1u10' },
  { id: 'emendado', nome: 'Inglês emendado', sub: 'Gonna, wanna, whaddaya', simbolo: 'raio', desde: 'e-a1u12' },
];
