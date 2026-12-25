// Os seis treinos do que brasileiro erra em inglês. Cada um tem a sua tela, e aqui fica o que o Praticar mostra dele.
import type { NomeSimbolo } from '../../ui/simbolos';

export type IdTreino = 'sons' | 'falsos' | 'phrasal' | 'emendado' | 'tempos' | 'traduzido';
export type Treino = { id: IdTreino; nome: string; sub: string; simbolo: NomeSimbolo };
export const TREINOS: Treino[] = [
  { id: 'sons', nome: 'Sons trocados', sub: 'Ship ou sheep? Bad ou bed?', simbolo: 'orelha' },
  { id: 'falsos', nome: 'Falsos amigos', sub: 'Push não é puxe', simbolo: 'detetive' },
  { id: 'traduzido', nome: 'Frase traduzida', sub: 'I have 15 years? Conserte', simbolo: 'martelo' },
  { id: 'tempos', nome: 'Linha do tempo', sub: 'I did ou I have done?', simbolo: 'ampulheta' },
  { id: 'phrasal', nome: 'Verbo com partícula', sub: 'Give up, look for, turn off', simbolo: 'peca' },
  { id: 'emendado', nome: 'Inglês emendado', sub: 'Gonna, wanna, whaddaya', simbolo: 'raio' },
];
