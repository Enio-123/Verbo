// Navegação: as abas ficam embaixo e cada atividade abre por cima, em pilha.
import { createContext, useContext, useEffect, useRef } from 'react';
import type { IdTreino } from './conteudo/ingles/treinos';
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
  /** inglês: os seis treinos do que brasileiro erra */ treino: { qual: IdTreino };
  /** inglês: por onde começar, com o teste rápido */ comeco: {};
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

// O botão voltar do celular faz sempre o mesmo que o X ou a seta da tela que está aberta.
const saidas: { current: () => void }[] = [];
export function useSaida(sair: () => void) {
  const r = useRef(sair);
  r.current = sair;
  useEffect(() => { saidas.push(r); return () => { saidas.splice(saidas.indexOf(r), 1); }; }, []);
}
/** Para a tela que não usa o Quadro. */
export function Saida({ sair }: { sair: () => void }) { useSaida(sair); return null; }
/** Sai pela tela de cima. Devolve falso se nenhuma tela tem saída própria. */
export function sairDaTela() { const s = saidas[saidas.length - 1]; s?.current(); return !!s; }
