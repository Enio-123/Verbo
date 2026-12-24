// Todas as atividades que abrem por cima das abas.
import type React from 'react';
import type { Tela } from '../nav';
import { TelaOuvido } from './Ouvido';

export const TELAS: Record<Exclude<Tela['k'], 'licao'>, React.ComponentType<any>> = {
  ouvido: TelaOuvido,
} as any;
