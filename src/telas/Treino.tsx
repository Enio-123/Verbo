// Os seis treinos do que brasileiro erra em inglês: cada um é uma lista de grupos, e cada grupo abre um treino curto.
import React from 'react';
import { TREINOS, type IdTreino } from '../conteudo/ingles/treinos';
import { exDoTreino, grupos, idDoItem } from '../ingles/treinos';
import type { Ex } from '../motor/gerador';
import { embaralhar } from '../motor/texto';
import { useNav } from '../nav';
import { useEstado } from '../store';
import { Abertura } from '../ui/Balao';
import { desenho } from '../ui/desenhos';
import { Quadro } from '../ui/Quadro';
import { Lista } from './Lista';

const ABRE: Record<IdTreino, string> = {
  sons: 'Pra brasileiro, ship e sheep parecem a mesma palavra. Ouça, escolha e compare as duas.',
  falsos: 'A palavra parece português, mas quer dizer outra coisa.',
  phrasal: 'Uma palavrinha depois do verbo muda tudo. Quem entende a ideia dela não precisa decorar lista.',
  emendado: 'Na rua o americano gruda as palavras. Ouça do jeito que se fala e descubra a frase inteira.',
  tempos: 'Em inglês cada tempo do verbo é um desenho. Leia a frase e ache o desenho dela.',
  traduzido: 'Alguém traduziu do português palavra por palavra. Conserte.',
};

export function TelaTreino({ qual }: { qual: IdTreino }) {
  const { estado } = useEstado(), { ir, voltar } = useNav(), t = TREINOS.find(x => x.id === qual)!;
  return (
    <Quadro titulo={t.nome} sair={voltar}>
      <Abertura>{ABRE[qual]}</Abertura>
      <Lista itens={grupos(qual).map(g => {
        const ids = Array.from({ length: g.n }, (_, i) => idDoItem(qual, g.id, i)), vistos = ids.filter(id => estado.cartoes[id]);
        // primeiro o que ainda não apareceu; o que já foi visto volta misturado
        const abrir = () => {
          const ordem = [...embaralhar(ids.filter(id => !estado.cartoes[id])), ...embaralhar(vistos)].slice(0, 10);
          ir({ k: 'licao', titulo: `${t.nome}: ${g.titulo}`, ex: ordem.map(id => exDoTreino(id)).filter((e): e is Ex => !!e), atividade: `treino:e-${qual}-${g.id}` });
        };
        return { id: g.id, nome: desenho(qual, g.id), desde: g.desde, titulo: g.titulo, sub: vistos.length ? `${vistos.length} de ${g.n} vistos` : g.dica && qual === 'phrasal' ? g.dica : `${g.n} ${g.n === 1 ? 'item' : 'itens'}`, feito: !!estado.feito[`treino:e-${qual}-${g.id}`], abrir };
      })} />
    </Quadro>
  );
}
