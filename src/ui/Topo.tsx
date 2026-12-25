import React, { useId } from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { cor } from '../theme';

/** O que sobe na rolagem apaga antes de chegar no relógio e na bateria. `barra`: onde a barra de vidro começa. */
export function Topo({ barra }: { barra: number }) {
  const id = useId().replace(/:/g, ''), alto = barra + 28;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: alto }}>
      <Svg width="100%" height={alto}>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            {[[0, 0.96], [0.4, 0.9], [0.62, 0.68], [0.82, 0.3], [1, 0]].map(([o, a]) => <Stop key={o} offset={o} stopColor={cor.fundo} stopOpacity={a} />)}
          </LinearGradient>
        </Defs>
        <Rect width="100%" height={alto} fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}
