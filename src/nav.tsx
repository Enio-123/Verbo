// Navegação: as abas ficam embaixo e cada atividade abre por cima, em pilha.
import { createContext, useContext } from 'react';
import type { Ex } from './motor/gerador';

export type Telas = {
  licao: { id?: string; titulo: string; ex: Ex[]; ouvido?: boolean; atividade?: string; falas?: string[] };
  conversas: {}; conversa: { id: string }; livre: {}; ligacao: {};
  missoes: {}; missao: { id: string };
  historias: {}; historia: { id: string };
  reais: {}; real: { id: string };
  fone: {}; radio: {}; episodio: { id: string }; cancao: { id: string };
  ouvido: {}; curva: {};
  metodo: { qual: 'pecas' | 'mapa' | 'aspecto' };
  mao: {}; camera: {};
  xadrez: {}; licaox: { id: string }; partida: { id: string }; jogo: {};
  ordens: {}; duelo: {};
  provas: {}; prova: { nivel: string };
  creditos: {};
};
export type Tela = { [K in keyof Telas]: { k: K } & Telas[K] }[keyof Telas];
export type Nav = { ir: (t: Tela) => void; voltar: () => void; trocar: (t: Tela) => void };
export const NavCtx = createContext<Nav>({ ir: () => {}, voltar: () => {}, trocar: () => {} });
export const useNav = () => useContext(NavCtx);
