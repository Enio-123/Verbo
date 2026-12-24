import React, { useEffect } from 'react';
import { View } from 'react-native';
import { Ex } from '../motor/gerador';
import { comAcento } from '../motor/texto';
import { cor, fonte, raio } from '../theme';
import { T } from '../ui/Texto';
import { Ru } from '../ui/Ru';
import { falar } from '../voz';
import { BotaoSom, Linha, PropsEx } from './comum';

export function Nova({ ex, onPronto }: PropsEx<Extract<Ex, { t: 'nova' }>>) {
  const l = ex.letra;
  useEffect(() => {
    onPronto(() => ({ v: 'certo', certa: '', notas: [] }));
    const t = setTimeout(() => falar(l.ex), 300);
    return () => clearTimeout(t);
  }, [ex]);
  return (
    <View>
      <T v="mini" style={{ color: cor.ambar, fontFamily: fonte.s, marginBottom: 8 }}>Nova letra</T>
      <View style={{ alignItems: 'center', paddingVertical: 28, borderRadius: raio.g, backgroundColor: cor.material, borderWidth: 1, borderColor: cor.linha }}>
        <T style={{ fontFamily: fonte.s, fontSize: 120, lineHeight: 132 }}>{l.l}{l.l.toLowerCase() !== l.l ? ' ' + l.l.toLowerCase() : ''}</T>
        <T v="sub" style={{ marginTop: 4 }}>som: {l.som}</T>
      </View>
      {l.nota ? <T style={{ marginTop: 20, color: cor.mudo }}>{comAcento(l.nota)}</T> : null}
      <Linha style={{ marginTop: 24 }}>
        <BotaoSom texto={l.ex} tam={52} />
        <View>
          <Ru texto={l.ex} />
          <T tela={false} v="mini">{l.exPt}</T>
        </View>
      </Linha>
    </View>
  );
}
