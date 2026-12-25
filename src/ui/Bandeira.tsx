import React from 'react';
import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from 'react-native-svg';
import { cor, tema } from '../theme';
import type { Chapeu } from './Gota';

/** Bandeira da língua, com o canto redondo. */
export function Bandeira({ pais, tam = 34 }: { pais: Chapeu; tam?: number }) {
  return (
    <Svg viewBox="0 0 30 22" width={tam} height={(tam * 22) / 30}>
      <Defs><ClipPath id="canto"><Rect width={30} height={22} rx={5} /></ClipPath></Defs>
      <G clipPath="url(#canto)">
        {pais === 'ru' ? <><Rect width={30} height={22} fill="#FFFFFF" /><Rect y={7.3} width={30} height={7.4} fill="#2E63D8" /><Rect y={14.7} width={30} height={7.3} fill="#E23B32" /></>
          : pais === 'us' ? <><Rect width={30} height={22} fill="#FFFFFF" />{[0, 2, 4, 6].map(k => <Rect key={k} y={(k * 22) / 7} width={30} height={3.14} fill="#E23B4A" />)}<Rect width={14} height={12.57} fill="#2F55A8" />{[[3, 3], [7, 3], [11, 3], [5, 6.3], [9, 6.3], [3, 9.5], [7, 9.5], [11, 9.5]].map(([x, y]) => <Circle key={`${x}-${y}`} cx={x} cy={y} r={1} fill="#FFFFFF" />)}</>
          : <><Rect width={30} height={22} fill="#2B4C9B" /><Path d="M0 0l30 22M30 0L0 22" stroke="#FFFFFF" strokeWidth={4.6} /><Path d="M0 0l30 22M30 0L0 22" stroke="#DC3545" strokeWidth={1.7} /><Path d="M15 0v22M0 11h30" stroke="#FFFFFF" strokeWidth={7} /><Path d="M15 0v22M0 11h30" stroke="#DC3545" strokeWidth={4} /></>}
      </G>
      {tema.claro ? <Rect x={0.6} y={0.6} width={28.8} height={20.8} rx={4.6} fill="none" stroke={cor.borda} strokeWidth={1.2} /> : null}
    </Svg>
  );
}
