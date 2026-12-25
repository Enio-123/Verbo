// Frases ditas por gente de verdade, cortadas dos vídeos que ele mandou.
import React from 'react';
import { View } from 'react-native';
import { gruposReais, PESSOAS, VIDEOS } from '../conteudo/reais';
import { licaoReal } from '../motor/gerador';
import { useNav } from '../nav';
import { useEstado } from '../store';
import { raio, peca } from '../theme';
import { desenho } from '../ui/desenhos';
import { Abertura } from '../ui/Balao';
import { Botao } from '../ui/Botao';
import { Quadro } from '../ui/Quadro';
import { Ru } from '../ui/Ru';
import { T } from '../ui/Texto';
import { BotaoSom } from '../exercicios/comum';
import { Lista } from './Lista';

export function TelaReais() {
  const { estado } = useEstado(), { voltar, ir } = useNav();
  return (
    <Quadro titulo="Gente de verdade" sair={voltar} guarda>
      <Abertura>Frases na voz da {PESSOAS.ana} e do {PESSOAS.dmi}, tiradas de vídeos deles. Ouça no ritmo normal, depois devagar.</Abertura>
      <Lista itens={gruposReais.map(g => {
        const treinadas = g.itens.filter((_, i) => estado.cartoes[`re:${g.id}.${i}`]).length;
        return { id: g.id, nome: desenho('real', g.id), titulo: g.titulo, sub: `${g.itens.length} frases${treinadas ? `, ${treinadas} já treinadas` : ''}`, feito: !!estado.feito[`real:${g.id}`], sempre: true, abrir: () => ir({ k: 'real', id: g.id }) };
      })} />
    </Quadro>
  );
}

export function TelaReal({ id }: { id: string }) {
  const g = gruposReais.find(x => x.id === id)!;
  const { estado } = useEstado(), { voltar, ir } = useNav();
  const videos = [...new Set(g.itens.filter(i => i.normal).map(i => VIDEOS[i.f]).filter(Boolean))];
  return (
    <Quadro titulo={g.titulo} sair={voltar} rodape={<Botao titulo="Treinar estas frases" onPress={() => ir({ k: 'licao', titulo: g.titulo, ex: licaoReal(g.id, i => !!estado.cartoes[i]), atividade: `real:${g.id}` })} />}>
      <View style={{ gap: 10 }}>
        {g.itens.map((p, i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, ...peca({ raio: raio.m }) }}>
            <BotaoSom texto={p.ru} tam={46} quem={p.v === 'dmi' ? 'm' : p.normal ? 'r' : undefined} />
            <View style={{ flex: 1, gap: 2 }}>
              <Ru texto={p.ru} tam={19} voz={{ quem: p.normal ? 'real' : undefined }} />
              <T tela={false} v="mini">{p.pt}</T>
            </View>
            {p.lento || !p.normal ? <BotaoSom texto={p.ru} tam={42} lento quem={p.normal ? 'real' : undefined} /> : null}
          </View>
        ))}
      </View>
      {videos.length ? <T tela v="mini" style={{ marginTop: 18 }}>Do vídeo {videos.map(v => `"${v}"`).join(' e ')}.</T> : <T v="mini" style={{ marginTop: 18 }}>Estas frases aparecem nos vídeos só por escrito ou com outra pessoa falando junto, então quem fala aqui é a voz do app.</T>}
    </Quadro>
  );
}
