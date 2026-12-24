// Todas as atividades que abrem por cima das abas.
import type React from 'react';
import type { Tela } from '../nav';
import { Livre, TelaConversa, TelaConversas } from './Conversa';
import { TelaLigacao } from './Ligacao';
import { TelaOuvido } from './Ouvido';

export const TELAS: Record<Exclude<Tela['k'], 'licao'>, React.ComponentType<any>> = {
  conversas: TelaConversas, conversa: TelaConversa, livre: Livre, ligacao: TelaLigacao,
  ouvido: TelaOuvido,
} as any;
