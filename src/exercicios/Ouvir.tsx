import React, { useEffect, useState } from 'react';
import { TextInput, View } from 'react-native';
import { Ex } from '../motor/gerador';
import { porqueOuvir } from '../motor/porque';
import { tenta } from '../motor/tenta';
import { conferirDigitado } from '../motor/texto';
import { cor, fonte, raio } from '../theme';
import { TecladoRu } from '../ui/TecladoRu';
import { useTela } from '../ui/telaCtx';
import { falar, type Fala } from '../voz';
import { BotaoSom, Enunciado, Linha, PropsEx } from './comum';

export function Ouvir({ ex, travado, onPronto }: PropsEx<Extract<Ex, { t: 'ouvir' }>>) {
  const [txt, setTxt] = useState(''), vira = useTela();
  const quem = ex.voz as Fala['quem'];
  useEffect(() => { const t = setTimeout(() => falar(ex.ru, { quem }), 300); return () => clearTimeout(t); }, [ex]);
  useEffect(() => {
    onPronto(txt.trim() === '' ? null : () => {
      const v = conferirDigitado(txt, ex.aceitas);
      return { v, certa: ex.aceitas[0], notas: [{ id: ex.id, nota: v === 'certo' ? 4 : v === 'quase' ? 3 : 1 }], porque: v === 'certo' ? undefined : tenta(() => porqueOuvir(txt, ex.ru)), aviso: v === 'errado' ? undefined : ex.pt };
    });
  }, [txt]);
  return (
    <View>
      <Enunciado>{quem === 'real' ? 'Escute uma pessoa de verdade e escreva' : 'Escute e escreva'}</Enunciado>
      <Linha style={{ justifyContent: 'center', marginBottom: 22 }}>
        <BotaoSom texto={ex.ru} tam={96} quem={quem} />
        <BotaoSom texto={ex.ru} tam={60} lento quem={quem} />
      </Linha>
      <TextInput
        value={txt}
        onChangeText={setTxt}
        editable={!travado}
        showSoftInputOnFocus={false}
        placeholder={vira('Digite em russo')}
        placeholderTextColor={cor.fraco}
        autoCorrect={false}
        autoCapitalize="none"
        accessibilityLabel="Resposta em russo"
        style={{ minHeight: 64, borderRadius: raio.m, borderWidth: 2, borderColor: txt ? cor.ambarBeira : cor.borda, backgroundColor: cor.cartao, color: cor.texto, fontFamily: fonte.m, fontSize: 20, paddingHorizontal: 16, marginBottom: 16 }}
      />
      {!travado ? <TecladoRu onTecla={c => setTxt(t => t + c)} onApagar={() => setTxt(t => t.slice(0, -1))} /> : null}
    </View>
  );
}
