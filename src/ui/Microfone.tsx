import React, { useEffect, useRef, useState } from 'react';
import { Animated, View } from 'react-native';
import { avaliarFala, type Avaliacao, type Trecho } from '../motor/fala';
import { comAcento } from '../motor/texto';
import { faltaRusso } from '../ouvinte';
import { useEstado } from '../store';
import { cor, fonte } from '../theme';
import { BaixarRusso } from './BaixarRusso';
import { Botao } from './Botao';
import { Folha } from './Folha';
import { Palavra } from './Ru';
import { T } from './Texto';
import { Redondo } from './Redondo';
import { Glifo } from './Simbolo';

/** Botão do microfone. O anel cresce com a altura da voz, para a pessoa saber que está sendo ouvida. */
export function Microfone({ ouvindo, volume = 0, onPress, tam = 104, desativado }: { ouvindo: boolean; volume?: number; onPress: () => void; tam?: number; desativado?: boolean }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: ouvindo ? 0.25 + volume : 0, duration: 120, useNativeDriver: true }).start(); }, [ouvindo, volume]);
  // na primeira vez que a pessoa vai falar, o app conta que dá pra usar sem internet
  const { estado, mudar } = useEstado(), [aviso, setAviso] = useState(false);
  const tocar = async () => {
    if (ouvindo || estado.ajustes.viuPacote || !(await faltaRusso())) return onPress();
    mudar(e => ({ ...e, ajustes: { ...e.ajustes, viuPacote: true } })); setAviso(true);
  };
  const seguir = () => { setAviso(false); onPress(); };
  return (
    <View style={{ width: tam * 1.4, height: tam * 1.4, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', width: tam, height: tam, borderRadius: tam / 2, borderWidth: 5, borderColor: cor.ambar, opacity: v.interpolate({ inputRange: [0, 0.2, 1.25], outputRange: [0, 0.6, 0.9] }), transform: [{ scale: v.interpolate({ inputRange: [0, 1.25], outputRange: [1, 1.38] }) }] }} />
      <Redondo rot={ouvindo ? 'Parar de ouvir' : 'Falar'} tam={tam} tipo={ouvindo ? 'ligado' : 'principal'} disabled={desativado} onPress={tocar}>
        {ouvindo ? <View style={{ width: tam * 0.28, height: tam * 0.28, borderRadius: 8, backgroundColor: cor.ambar }} /> : <Glifo nome="mic" cor={desativado ? cor.fraco : cor.ambarTexto} tam={tam * 0.46} />}
      </Redondo>
      <Folha aberta={aviso} fechar={seguir}>
        <T v="sub">Falar sem internet</T>
        <T>O celular usa a internet pra entender o seu russo. Baixe o russo uma vez e a correção da fala funciona até sem sinal.</T>
        <BaixarRusso />
        <Botao titulo="Falar agora" onPress={seguir} />
      </Folha>
    </View>
  );
}

const COR: Record<Trecho['marca'], string> = { certo: cor.certo, quase: cor.quase, errado: cor.errado, apagado: cor.fraco };
/** A fala da pessoa com a correção escrita em cima de cada palavra que saiu diferente. */
export function FalaCorrigida({ a, tam = 20 }: { a: Pick<Avaliacao, 'trechos' | 'dito'>; tam?: number }) {
  return (
    <View accessible accessibilityLabel={`Você disse: ${a.dito || 'nada'}`} style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: Math.round(tam * 0.28), rowGap: 4, alignItems: 'flex-end' }}>
      {a.trechos.map((t, i) => (
        <Palavra key={i} ru={t.certo ?? t.dito ?? ''} style={{ alignItems: 'center' }}>
          {t.certo ? <T style={{ fontFamily: fonte.b, fontSize: tam * 0.86, lineHeight: tam * 1.2, color: cor.destaque }}>{comAcento(t.certo)}</T> : null}
          <T style={{ fontFamily: fonte.m, fontSize: tam, lineHeight: tam * 1.38, color: COR[t.marca], textDecorationLine: t.certo && t.dito ? 'line-through' : 'none' }}>{t.dito ? comAcento(t.dito) : '–'}</T>
        </Palavra>
      ))}
    </View>
  );
}
export { avaliarFala };
