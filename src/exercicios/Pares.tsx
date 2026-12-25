import React, { useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ex } from '../motor/gerador';
import { comAcento, embaralhar } from '../motor/texto';
import { fonte } from '../theme';
import { T } from '../ui/Texto';
import { falar } from '../voz';
import { Cartao, Enunciado, PropsEx } from './comum';

export function Pares({ ex, onAuto }: PropsEx<Extract<Ex, { t: 'pares' }>>) {
  const esq = useMemo(() => embaralhar(ex.itens.map((x, i) => ({ i, txt: x.ru }))), [ex]);
  const dir = useMemo(() => embaralhar(ex.itens.map((x, i) => ({ i, txt: x.pt }))), [ex]);
  const [a, setA] = useState<number | null>(null);
  const [b, setB] = useState<number | null>(null);
  const [feitos, setFeitos] = useState<number[]>([]);
  const [erroPar, setErroPar] = useState<[number, number] | null>(null);
  const errados = useRef(new Set<number>());

  function tentar(na: number | null, nb: number | null) {
    if (na === null || nb === null) return;
    if (na === nb) {
      const f = [...feitos, na];
      setFeitos(f); setA(null); setB(null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      if (f.length === ex.itens.length) {
        setTimeout(() => onAuto({ v: 'certo', certa: '', notas: ex.itens.map((x, i) => ({ id: x.id, nota: errados.current.has(i) ? 3 : 4 })) }), 350);
      }
    } else {
      errados.current.add(na); errados.current.add(nb);
      const par: [number, number] = [na, nb];
      setErroPar(par); setA(null); setB(null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      setTimeout(() => setErroPar(e => (e === par ? null : e)), 450);
    }
  }

  const estado = (i: number, lado: 'a' | 'b') => feitos.includes(i) ? 'apagado' as const : erroPar && erroPar[lado === 'a' ? 0 : 1] === i ? 'errado' as const : undefined;
  return (
    <View>
      <Enunciado>Ligue os pares</Enunciado>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1, gap: 10 }}>
          {esq.map(x => (
            <Cartao key={x.i} rotulo={comAcento(x.txt)} raiox={x.txt} selecionado={a === x.i} estado={estado(x.i, 'a')} onPress={() => { setA(x.i); falar(x.txt); tentar(x.i, b); }} style={{ minHeight: 60 }}>
              <T tela={false} style={{ fontFamily: fonte.m, fontSize: 18, textAlign: 'center' }}>{comAcento(x.txt)}</T>
            </Cartao>
          ))}
        </View>
        <View style={{ flex: 1, gap: 10 }}>
          {dir.map(x => (
            <Cartao key={x.i} rotulo={x.txt} selecionado={b === x.i} estado={estado(x.i, 'b')} onPress={() => { setB(x.i); tentar(a, x.i); }} style={{ minHeight: 60 }}>
              <T tela={false} style={{ fontFamily: fonte.m, fontSize: 18, textAlign: 'center' }}>{x.txt}</T>
            </Cartao>
          ))}
        </View>
      </View>
    </View>
  );
}
