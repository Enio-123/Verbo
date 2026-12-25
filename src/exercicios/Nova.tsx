import React, { useEffect } from 'react';
import { View } from 'react-native';
import { Ex } from '../motor/gerador';
import { comAcento } from '../motor/texto';
import { cor, fonte, mistura, tons, peca } from '../theme';
import { T } from '../ui/Texto';
import { Ru } from '../ui/Ru';
import { falar } from '../voz';
import { BotaoSom, Linha, PropsEx, Selo } from './comum';

export function Nova({ ex, onPronto }: PropsEx<Extract<Ex, { t: 'nova' }>>) {
  const l = ex.letra;
  useEffect(() => {
    onPronto(() => ({ v: 'certo', certa: '', notas: [] }));
    const t = setTimeout(() => falar(l.ex), 300);
    return () => clearTimeout(t);
  }, [ex]);
  return (
    <View>
      <Selo nome="brilho" tom={cor.novo}>Nova letra</Selo>
      <View style={{ ...peca({ fundo: mistura(tons.uva[0], cor.cartao, 0.2), borda: mistura(tons.uva[0], cor.cartao, 0.55) }), alignItems: 'center', paddingVertical: 22, marginTop: 6 }}>
        <T style={{ fontFamily: fonte.b, fontSize: 116, lineHeight: 146 }}>{l.l}{l.l.toLowerCase() !== l.l ? ' ' + l.l.toLowerCase() : ''}</T>
        <T v="sub">som: {l.som}</T>
      </View>
      {l.nota ? <T style={{ marginTop: 20, color: cor.mudo }}>{comAcento(l.nota)}</T> : null}
      <Linha style={{ marginTop: 24 }}>
        <BotaoSom texto={l.ex} tam={60} />
        <View>
          <Ru texto={l.ex} />
          <T tela={false} v="mini">{l.exPt}</T>
        </View>
      </Linha>
    </View>
  );
}
