import React, { useId } from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { cor } from '../theme';

const APAGA = [[0, 0.96], [0.4, 0.9], [0.62, 0.68], [0.82, 0.3], [1, 0]];
function Beirada({ alto, embaixo }: { alto: number; embaixo?: boolean }) {
  const id = useId().replace(/:/g, '');
  return (
    <View pointerEvents="none" style={[{ position: 'absolute', left: 0, right: 0, height: alto }, embaixo ? { bottom: 0 } : { top: 0 }]}>
      <Svg width="100%" height={alto}>
        <Defs>
          <LinearGradient id={id} x1="0" y1={embaixo ? '1' : '0'} x2="0" y2={embaixo ? '0' : '1'}>
            {APAGA.map(([o, a]) => <Stop key={o} offset={o} stopColor={cor.fundo} stopOpacity={a} />)}
          </LinearGradient>
        </Defs>
        <Rect width="100%" height={alto} fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}
/** O que sobe na rolagem apaga antes de chegar no relógio e na bateria. `barra`: onde a barra de vidro começa. */
export const Topo = ({ barra }: { barra: number }) => <Beirada alto={barra + 28} />;
/** O que desce apaga antes de chegar nos botões do Android. `margem`: a altura que eles ocupam. */
export const Base = ({ margem }: { margem: number }) => (margem ? <Beirada alto={margem + 22} embaixo /> : null);
