import React, { useEffect, useState } from 'react';
import { TextInput, View } from 'react-native';
import { jeito } from '../lingua';
import { Ex } from '../motor/gerador';
import { porqueOuvir } from '../motor/porque';
import { tenta } from '../motor/tenta';
import { conferirDigitado } from '../motor/texto';
import { anel, cor, fonte, pecaFunda } from '../theme';
import { Teclado } from '../ui/Teclado';
import { useTela } from '../ui/telaCtx';
import { falar, type Fala } from '../voz';
import { BotaoSom, Enunciado, Linha, PropsEx, useMedida } from './comum';

export function Ouvir({ ex, travado, onPronto }: PropsEx<Extract<Ex, { t: 'ouvir' }>>) {
  const [txt, setTxt] = useState(''), vira = useTela(), { respiro } = useMedida();
  const quem = ex.voz as Fala['quem'];
  useEffect(() => { const t = setTimeout(() => falar(ex.ru, { quem }), 300); return () => clearTimeout(t); }, [ex]);
  useEffect(() => {
    onPronto(txt.trim() === '' ? null : () => {
      const v = conferirDigitado(txt, ex.aceitas);
      return { v, certa: ex.aceitas[0], notas: [{ id: ex.id, nota: v === 'certo' ? 4 : v === 'quase' ? 3 : 1 }], porque: v === 'certo' ? undefined : tenta(() => porqueOuvir(txt, ex.ru)), aviso: v === 'errado' ? undefined : ex.pt };
    });
  }, [txt]);
  return (
    <View style={{ flexGrow: 1 }}>
      <Enunciado>{quem === 'real' ? 'Escute uma pessoa de verdade e escreva' : 'Escute e escreva'}</Enunciado>
      <Linha style={{ justifyContent: 'center', gap: 16, marginTop: respiro - 12, marginBottom: respiro }}>
        <BotaoSom texto={ex.ru} tam={104} quem={quem} />
        <BotaoSom texto={ex.ru} tam={66} lento quem={quem} />
      </Linha>
      <TextInput
        value={txt}
        onChangeText={setTxt}
        editable={!travado}
        showSoftInputOnFocus={false}
        placeholder={vira(`Digite em ${jeito().nome}`)}
        placeholderTextColor={cor.fraco}
        autoCorrect={false}
        spellCheck={false}
        autoCapitalize="none"
        accessibilityLabel={`Resposta em ${jeito().nome}`}
        style={{ ...pecaFunda(), ...(txt ? anel(cor.marca, 2.5) : null), minHeight: 70, color: cor.texto, fontFamily: fonte.s, fontSize: 21, paddingHorizontal: 18, marginBottom: 18 }}
      />
      <View style={{ flexGrow: 1 }} />
      {!travado ? <Teclado onTecla={c => setTxt(t => t + c)} onApagar={() => setTxt(t => t.slice(0, -1))} /> : null}
    </View>
  );
}
