import React from 'react';
import { View } from 'react-native';
import { useEstado } from '../store';
import { cor, fonte } from '../theme';
import { Cartao, BotaoSom } from '../exercicios/comum';
import { comAcento } from '../motor/texto';
import { Gota } from './Gota';
import { T } from './Texto';

/** Antes da primeira conversa: em russo o passado e o adjetivo mudam conforme quem fala. */
export function ComoFala({ aoEscolher }: { aoEscolher?: () => void }) {
  const { mudar } = useEstado();
  const op = (falo: 'm' | 'f', frase: string, sub: string) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Cartao rotulo={`${comAcento(frase)} ${sub}`} onPress={() => { mudar(e => ({ ...e, ajustes: { ...e.ajustes, falo } })); aoEscolher?.(); }} style={{ flex: 1 }}>
        <T style={{ fontFamily: fonte.s, fontSize: 20, lineHeight: 28 }}>{comAcento(frase)}</T><T v="mini">{sub}</T>
      </Cartao>
      <BotaoSom texto={frase} tam={52} lento />
    </View>
  );
  return (
    <View style={{ gap: 16, paddingTop: 16 }}>
      <View style={{ alignItems: 'center' }}><Gota tam={104} humor="pensa" /></View>
      <T v="sub" style={{ textAlign: 'center' }}>Como você fala de você?</T>
      <T style={{ color: cor.mudo, textAlign: 'center' }}>Em russo, o final muda conforme quem fala. Dá pra trocar depois em «Perfil».</T>
      {op('m', 'Я рад.', 'Estou contente, no masculino')}
      {op('f', 'Я ра`да.', 'Estou contente, no feminino')}
    </View>
  );
}
