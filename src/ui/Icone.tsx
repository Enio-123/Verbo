import React from 'react';
import { Simbolo } from './Simbolo';
import { SIMBOLOS, type NomeSimbolo } from './simbolos';

/** O desenho de uma palavra do curso. Sem desenho com esse nome, não mostra nada. */
export const temIlustracao = (n?: string): n is NomeSimbolo => !!n && n in SIMBOLOS;
export const Ilustracao = ({ nome, tam = 76 }: { nome?: string; tam?: number }) => (temIlustracao(nome) ? <Simbolo nome={nome} tam={tam} /> : null);
