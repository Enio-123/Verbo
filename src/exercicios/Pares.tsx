import React, { useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ex } from '../motor/gerador';
import { comAcento, embaralhar } from '../motor/texto';
import { fonte } from '../theme';
import { T } from '../ui/Texto';
import { falar } from '../voz';
import { Cartao, Enunciado, PropsEx, useMedida } from './comum';

export function Pares({ ex, onAuto }: PropsEx<Extract<Ex, { t: 'pares' }>>) {
  const esq = useMemo(() => embaralhar(ex.itens.map((x, i) => ({ i, txt: x.ru }))), [ex]);
  const dir = useMemo(() => embaralhar(ex.itens.map((x, i) => ({ i, txt: x.pt }))), [ex]);
  const [a, setA] = useState<number | null>(null);
  const [b, setB] = useState<number | null>(null);
  const [feitos, setFeitos] = useState<number[]>([]);
  const [erroPar, setErroPar] = useState<[number, number] | null>(null);
  const [trocou, setTrocou] = useState<[number, number] | null>(null); // o último par errado, com o que cada um é de verdade
  const errados = useRef(new Set<number>()), { opcao, vao } = useMedida();

  function tentar(na: number | null, nb: number | null) {
    if (na === null || nb === null) return;
    if (na === nb) {
      const f = [...feitos, na];
      setFeitos(f); setA(null); setB(null); setTrocou(null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      if (f.length === ex.itens.length) {
        setTimeout(() => onAuto({ v: 'certo', certa: '', notas: ex.itens.map((x, i) => ({ id: x.id, nota: errados.current.has(i) ? 3 : 4 })) }), 350);
      }
    } else {
      errados.current.add(na); errados.current.add(nb);
      const par: [number, number] = [na, nb];
      setErroPar(par); setTrocou(par); setA(null); setB(null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      setTimeout(() => setErroPar(e => (e === par ? null : e)), 450);
    }
  }

  const estado = (i: number, lado: 'a' | 'b') => feitos.includes(i) ? 'apagado' as const : erroPar && erroPar[lado === 'a' ? 0 : 1] === i ? 'errado' as const : undefined;
  return (
    <View>
      <Enunciado>Ligue os pares</Enunciado>
      <View style={{ gap: vao }}>
        {/* cada linha tem os dois lados, para as colunas ficarem da mesma altura quando um texto quebra */}
        {esq.map((x, k) => {
          const y = dir[k];
          return (
            <View key={k} style={{ flexDirection: 'row', gap: 12 }}>
              <Cartao rotulo={comAcento(x.txt)} raiox={x.txt} selecionado={a === x.i} estado={estado(x.i, 'a')} onPress={() => { setA(x.i); falar(x.txt); tentar(x.i, b); }} style={{ flex: 1, minHeight: opcao + 6, paddingHorizontal: 10 }}>
                <T tela={false} style={{ fontFamily: fonte.s, fontSize: 18, lineHeight: 25, textAlign: 'center' }}>{comAcento(x.txt)}</T>
              </Cartao>
              <Cartao rotulo={y.txt} selecionado={b === y.i} estado={estado(y.i, 'b')} onPress={() => { setB(y.i); tentar(a, y.i); }} style={{ flex: 1, minHeight: opcao + 6, paddingHorizontal: 10 }}>
                <T tela={false} style={{ fontFamily: fonte.s, fontSize: 17, lineHeight: 24, textAlign: 'center' }}>{y.txt}</T>
              </Cartao>
            </View>
          );
        })}
      </View>
      <View accessibilityLiveRegion="polite" style={{ minHeight: 56, justifyContent: 'center', marginTop: 12 }}>
        {trocou ? <T tela={false} style={{ textAlign: 'center' }}>{[trocou[0], trocou[1]].map(i => `${comAcento(ex.itens[i].ru)} é "${ex.itens[i].pt}"`).join(', ')}.</T> : null}
      </View>
    </View>
  );
}
