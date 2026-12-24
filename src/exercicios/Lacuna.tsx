import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Ex } from '../motor/gerador';
import { cor, fonte } from '../theme';
import { T } from '../ui/Texto';
import { falar } from '../voz';
import { Cartao, Enunciado, PropsEx } from './comum';

export function Lacuna({ ex, travado, onPronto }: PropsEx<Extract<Ex, { t: 'lacuna' }>>) {
  const [sel, setSel] = useState<string | null>(null);
  useEffect(() => {
    onPronto(sel === null ? null : () => {
      const ok = sel === ex.certa;
      return { v: ok ? 'certo' : 'errado', certa: ex.ru.replace('___', ex.certa), notas: [{ id: ex.id, nota: ok ? 4 : 1 }] };
    });
  }, [sel]);
  const [antes, depois] = ex.ru.split('___');
  return (
    <View>
      <Enunciado>Complete a frase</Enunciado>
      <T v="ru" style={{ fontSize: 26, lineHeight: 38 }}>
        {antes}
        <T v="ru" style={{ fontSize: 26, color: sel ? cor.ambar : cor.fraco, textDecorationLine: 'underline' }}>{sel ?? '\u2003\u2003\u2003'}</T>
        {depois}
      </T>
      <T v="mini" style={{ marginTop: 8, marginBottom: 26 }}>{ex.pt}</T>
      <View style={{ gap: 10 }}>
        {ex.opcoes.map(o => (
          <Cartao key={o} rotulo={o} selecionado={sel === o} estado={travado ? (o === ex.certa ? 'certo' : o === sel ? 'errado' : undefined) : undefined} onPress={travado ? undefined : () => { setSel(o); falar(o); }}>
            <T style={{ fontFamily: fonte.m, fontSize: 20 }}>{o}</T>
          </Cartao>
        ))}
      </View>
    </View>
  );
}
