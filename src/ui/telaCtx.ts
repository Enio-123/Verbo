// O app virando russo: o que os textos e os botões precisam saber. Quem fornece é o ProvedorTela.
import { createContext, useCallback, useContext } from 'react';
import type { Virou } from '../motor/tela';

export type Tela = {
  /** o texto em russo, se a pessoa já passou pela parada dele */
  vira: (pt: string, livre?: boolean) => Virou | null;
  /** texto em português que cita outro da tela entre «»: troca pelo nome que está na tela agora */
  nomes: (pt: string) => string;
  /** mostra o português perto do dedo */
  espiar: (itens: Virou[], y: number) => void;
};
/** null: nada na tela virou russo ainda, ou a pessoa desligou. */
export const TelaCtx = createContext<Tela | null>(null);
/** Para textos que não passam pelo T, como o texto de fundo de um campo. */
export const useTela = () => { const t = useContext(TelaCtx); return useCallback((pt: string) => t?.vira(pt)?.ru ?? pt, [t]); };
/** Um texto dentro de um botão avisa o botão que virou russo. Assim segurar o botão mostra o português. */
export const ToqueCtx = createContext<((v: Virou) => () => void) | null>(null);
