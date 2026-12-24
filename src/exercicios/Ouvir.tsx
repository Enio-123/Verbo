import React, { useEffect, useState } from 'react';
import { TextInput, View } from 'react-native';
import { Ex } from '../motor/gerador';
import { conferirDigitado } from '../motor/texto';
import { cor, fonte, raio } from '../theme';
import { TecladoRu } from '../ui/TecladoRu';
import { falar } from '../voz';
import { BotaoSom, Enunciado, Linha, PropsEx } from './comum';

export function Ouvir({ ex, travado, onPronto }: PropsEx<Extract<Ex, { t: 'ouvir' }>>) {
  const [txt, setTxt] = useState('');
  useEffect(() => { setTimeout(() => falar(ex.ru), 300); }, [ex]);
  useEffect(() => {
    onPronto(txt.trim() === '' ? null : () => {
      const v = conferirDigitado(txt, ex.aceitas);
      return { v, certa: ex.aceitas[0], notas: [{ id: ex.id, nota: v === 'certo' ? 4 : v === 'quase' ? 3 : 1 }], aviso: v === 'quase' ? 'Atenção, erro de digitação.' : undefined };
    });
  }, [txt]);
  return (
    <View>
      <Enunciado>Escute e escreva</Enunciado>
      <Linha style={{ justifyContent: 'center', marginBottom: 22 }}>
        <BotaoSom texto={ex.ru} tam={72} />
        <BotaoSom texto={ex.ru} tam={52} lento />
      </Linha>
      <TextInput
        value={txt}
        onChangeText={setTxt}
        editable={!travado}
        showSoftInputOnFocus={false}
        placeholder="Digite em russo"
        placeholderTextColor={cor.fraco}
        autoCorrect={false}
        autoCapitalize="none"
        accessibilityLabel="Resposta em russo"
        style={{ minHeight: 64, borderRadius: raio.m, borderWidth: 1, borderColor: cor.linha, backgroundColor: cor.material, color: cor.texto, fontFamily: fonte.m, fontSize: 20, paddingHorizontal: 16, marginBottom: 16 }}
      />
      {!travado ? <TecladoRu onTecla={c => setTxt(t => t + c)} onApagar={() => setTxt(t => t.slice(0, -1))} /> : null}
    </View>
  );
}
