// Os seis treinos do que brasileiro erra em inglês.
import React from 'react';
import type { IdTreino } from '../conteudo/ingles/treinos';
import { useNav } from '../nav';
import { Quadro } from '../ui/Quadro';
import { T } from '../ui/Texto';

export function TelaTreino({ qual }: { qual: IdTreino }) {
  const { voltar } = useNav();
  return <Quadro titulo="Treino" sair={voltar}><T>{qual}</T></Quadro>;
}
