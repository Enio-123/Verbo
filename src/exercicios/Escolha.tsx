import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Ex } from '../motor/gerador';
import { comAcento } from '../motor/texto';
import { cor, fonte } from '../theme';
import { T } from '../ui/Texto';
import { Ru } from '../ui/Ru';
import { Ilustracao } from '../ui/Icone';
import { falar, type Fala } from '../voz';
import { BotaoSom, Cartao, Enunciado, Linha, PropsEx } from './comum';

type E = Extract<Ex, { t: 'escolha' }> | Extract<Ex, { t: 'imagem' }>;
const RUSSA = /[\u0400-\u04FF]/;

export function Escolha({ ex, travado, onPronto }: PropsEx<E>) {
  const [sel, setSel] = useState<number | null>(null);
  const quem = (ex.t === 'escolha' ? ex.voz : undefined) as Fala['quem'];
  useEffect(() => {
    if (ex.t !== 'escolha' || !ex.audio) return;
    const t = setTimeout(() => falar(ex.audio!, { quem }), 250);
    return () => clearTimeout(t);
  }, [ex]);
  useEffect(() => {
    onPronto(sel === null ? null : () => ({ v: sel === ex.certa ? 'certo' : 'errado', certa: ex.opcoes[ex.certa].texto, notas: [{ id: ex.id, nota: sel === ex.certa ? 4 : 1 }], porque: ex.opcoes[sel].porque }));
  }, [sel]);

  const imagem = ex.t === 'imagem';
  return (
    <View>
      <Enunciado>{comAcento(ex.enunciado)}</Enunciado>
      {ex.t === 'escolha' && ex.grande ? (
        <Linha style={{ marginBottom: 24, gap: 14 }}>
          {ex.audio ? <BotaoSom texto={ex.audio} tam={58} quem={quem} /> : null}
          {ex.grande.length <= 2
            ? <T style={{ fontFamily: fonte.b, fontSize: 72, lineHeight: 92, color: cor.texto }}>{ex.grande}</T>
            : <Ru texto={ex.grande} tam={34} peso="s" style={{ flex: 1 }} voz={{ quem }} />}
        </Linha>
      ) : ex.t === 'escolha' && ex.audio ? (
        <Linha style={{ justifyContent: 'center', marginBottom: 26 }}><BotaoSom texto={ex.audio} tam={104} quem={quem} /><BotaoSom texto={ex.audio} tam={64} lento quem={quem} /></Linha>
      ) : null}
      {ex.t === 'escolha' && !ex.grande && ex.audio && travado ? <Ru texto={ex.audio} centro style={{ marginBottom: 18 }} voz={{ quem }} /> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {ex.opcoes.map((o, i) => {
          const ru = RUSSA.test(o.texto);
          return (
            <Cartao
              key={i}
              rotulo={comAcento(o.texto)}
              selecionado={sel === i}
              estado={travado ? (i === ex.certa ? 'certo' : i === sel ? 'errado' : undefined) : undefined}
              raiox={ru && o.texto.length > 2 && travado ? o.texto : undefined}
              onPress={travado ? undefined : () => { setSel(i); if (o.audio) falar(o.audio); }}
              style={imagem ? { width: '46%', flexGrow: 1, alignItems: 'center', paddingTop: 18, paddingBottom: 12, paddingHorizontal: 8, gap: 10 } : { width: '100%' }}
            >
              {imagem ? <Ilustracao nome={o.img} tam={88} /> : null}
              <T tela={false} style={{ fontFamily: fonte.s, fontSize: ru && o.texto.length <= 2 ? 32 : ru ? 20 : 18, lineHeight: ru && o.texto.length <= 2 ? 42 : 27, textAlign: imagem ? 'center' : 'left' }}>{comAcento(o.texto)}</T>
            </Cartao>
          );
        })}
      </View>
    </View>
  );
}
