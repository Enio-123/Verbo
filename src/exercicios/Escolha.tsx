import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { ingles } from '../lingua';
import { Ex } from '../motor/gerador';
import { comAcento } from '../motor/texto';
import { cor, fonte } from '../theme';
import { Balao } from '../ui/Balao';
import { T } from '../ui/Texto';
import { Ru, RUSSA } from '../ui/Ru';
import { Ilustracao } from '../ui/Icone';
import { falar, type Fala } from '../voz';
import { BotaoSom, Cartao, Enunciado, Linha, PropsEx, Selo, useMedida } from './comum';

type E = Extract<Ex, { t: 'escolha' }> | Extract<Ex, { t: 'imagem' }>;

export function Escolha({ ex, travado, onPronto }: PropsEx<E>) {
  const [sel, setSel] = useState<number | null>(null), { vao, respiro } = useMedida();
  const quem = (ex.t === 'escolha' ? ex.voz : undefined) as Fala['quem'], imagem = ex.t === 'imagem', en = ingles();
  // no inglês não dá pra saber pela letra: a opção que tem som é a que está em inglês
  const daLingua = (o: { texto: string; audio?: string }) => (en ? !!o.audio : RUSSA.test(o.texto));
  useEffect(() => {
    if (ex.t !== 'escolha' || !ex.audio) return;
    const t = setTimeout(() => falar(ex.audio!, { quem }), 250);
    return () => clearTimeout(t);
  }, [ex]);
  useEffect(() => {
    onPronto(sel === null ? null : () => ({ v: sel === ex.certa ? 'certo' : 'errado', certa: ex.opcoes[ex.certa].texto, certaPt: !daLingua(ex.opcoes[ex.certa]), notas: [{ id: ex.id, nota: sel === ex.certa ? 4 : 1 }], porque: ex.opcoes[sel].porque }));
  }, [sel]);

  return (
    <View>
      {ex.t === 'escolha' && ex.selo ? <Selo nome={ex.selo.nome}>{ex.selo.txt}</Selo> : ex.nova ? <Selo nome="brilho" tom={cor.novo}>Palavra nova</Selo> : null}
      <Enunciado>{comAcento(ex.enunciado)}</Enunciado>
      {ex.t === 'escolha' && ex.grande ? (
        ex.grande.length <= 2 && !en
          ? <T style={{ fontFamily: fonte.b, fontSize: 92, lineHeight: 112, textAlign: 'center', marginBottom: respiro }}>{ex.grande}</T>
          : (
            <View style={{ marginBottom: respiro - 10 }}><Balao>
              <Linha>
                {ex.audio ? <BotaoSom texto={ex.audio} tam={48} quem={quem} /> : null}
                <Ru texto={ex.grande} tam={ex.grande.length > 14 ? 23 : 28} peso="s" style={{ flex: 1 }} voz={{ quem }} />
              </Linha>
            </Balao></View>
          )
      ) : ex.t === 'escolha' && ex.audio ? (
        <Linha style={{ justifyContent: 'center', gap: 16, marginTop: 8, marginBottom: respiro + 6 }}><BotaoSom texto={ex.audio} tam={112} quem={quem} /><BotaoSom texto={ex.audio} tam={68} lento quem={quem} /></Linha>
      ) : null}
      {ex.t === 'escolha' && !ex.grande && ex.audio && travado ? <Ru texto={ex.audio} centro style={{ marginBottom: 18 }} voz={{ quem }} /> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: imagem ? 14 : vao }}>
        {ex.opcoes.map((o, i) => {
          const ru = daLingua(o), letra = ru && !en && o.texto.length <= 2;
          return (
            <Cartao
              key={i}
              rotulo={comAcento(o.texto)}
              selecionado={sel === i}
              estado={travado ? (i === ex.certa ? 'certo' : i === sel ? 'errado' : undefined) : undefined}
              raiox={ru && !letra && travado ? o.texto : undefined}
              onPress={travado ? undefined : () => { setSel(i); if (o.audio) falar(o.audio); }}
              style={imagem ? { width: '46%', flexGrow: 1, alignItems: 'center', paddingTop: respiro - 4, paddingBottom: 14, paddingHorizontal: 8, gap: 10 } : letra ? { width: '46%', flexGrow: 1, alignItems: 'center', paddingVertical: 20 } : { width: '100%' }}
            >
              {imagem ? <Ilustracao nome={o.img} tam={80 + respiro} /> : null}
              <T tela={false} style={{ fontFamily: imagem ? fonte.b : fonte.s, fontSize: letra ? 38 : ru ? 20 : 18, lineHeight: letra ? 48 : 27, textAlign: imagem || letra ? 'center' : 'left' }}>{comAcento(o.texto)}</T>
            </Cartao>
          );
        })}
      </View>
    </View>
  );
}
