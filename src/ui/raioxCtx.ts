import { createContext, useContext } from 'react';

/** Abre o raio-x da palavra de número k da frase. */
export const RaioXCtx = createContext<(texto: string, k?: number) => void>(() => {});
export const useRaioX = () => useContext(RaioXCtx);
