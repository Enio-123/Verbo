// Todas as atividades que abrem por cima das abas.
import type React from 'react';
import type { Tela } from '../nav';
import { Livre, TelaConversa, TelaConversas } from './Conversa';
import { TelaHistoria, TelaHistorias } from './Historia';
import { TelaLigacao } from './Ligacao';
import { TelaMissao, TelaMissoes } from './Missao';
import { TelaOuvido } from './Ouvido';
import { TelaReais, TelaReal } from './Reais';
import { TelaJogo, TelaLicaoX, TelaPartida, TelaXadrez } from './Xadrez';
import { TelaCancao, TelaEpisodio, TelaRadio } from './Radio';
import { TelaFone } from './Fone';
import { TelaMao } from './Mao';
import { TelaCurva } from './Curva';
import { TelaMetodo } from './MetodoTela';
import { TelaOrdens } from './Ordens';
import { TelaCamera } from './Camera';
import { TelaProva, TelaProvas } from './Provas';
import { TelaDuelo } from './Duelo';
import { TelaCreditos } from './Creditos';
import { TelaComeco } from './Comeco';
import { TelaTreino } from './Treino';

export const TELAS: Record<Exclude<Tela['k'], 'licao'>, React.ComponentType<any>> = {
  conversas: TelaConversas, conversa: TelaConversa, livre: Livre, ligacao: TelaLigacao,
  missoes: TelaMissoes, missao: TelaMissao,
  historias: TelaHistorias, historia: TelaHistoria, reais: TelaReais, real: TelaReal,
  camera: TelaCamera, ordens: TelaOrdens, metodo: TelaMetodo, curva: TelaCurva, mao: TelaMao, fone: TelaFone, radio: TelaRadio, episodio: TelaEpisodio, cancao: TelaCancao,
  xadrez: TelaXadrez, licaox: TelaLicaoX, partida: TelaPartida, jogo: TelaJogo,
  ouvido: TelaOuvido, provas: TelaProvas, prova: TelaProva, duelo: TelaDuelo,
  creditos: TelaCreditos, comeco: TelaComeco, treino: TelaTreino,
};
