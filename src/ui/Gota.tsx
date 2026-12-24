import React, { useEffect, useId, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';
import Svg, { Circle, Defs, G, Path, RadialGradient, Stop } from 'react-native-svg';

export type Humor = 'normal' | 'feliz' | 'pensa' | 'fala' | 'triste' | 'dorme';
const TINTA = '#1A1203', CLARO = '#F5F1EA', AMBAR = '#FFB020';

function Olho({ x, y = 106, humor }: { x: number; y?: number; humor: Humor }) {
  if (humor === 'feliz') return <Path d={`M${x - 7.5} ${y + 2} Q${x} ${y - 7.5} ${x + 7.5} ${y + 2}`} stroke={TINTA} strokeWidth={4} fill="none" strokeLinecap="round" />;
  if (humor === 'dorme') return <Path d={`M${x - 7} ${y} Q${x} ${y + 6} ${x + 7} ${y}`} stroke={TINTA} strokeWidth={4} fill="none" strokeLinecap="round" />;
  const dx = humor === 'pensa' ? 2.5 : 0, dy = humor === 'pensa' ? -4 : humor === 'triste' ? 2 : 0;
  return <><Circle cx={x + dx} cy={y + dy} r={7.5} fill={TINTA} /><Circle cx={x + dx + 2} cy={y + dy - 2.5} r={2.7} fill={CLARO} /></>;
}
const BOCA: Record<Humor, string> = {
  normal: 'M75 124 Q81 128 87 124', feliz: 'M70 122 Q81 134 92 122', pensa: 'M76 126 L86 124', fala: 'M74 121 Q81 119 88 121 Q87 132 81 132 Q75 132 74 121 Z', triste: 'M74 128 Q81 121 88 128', dorme: 'M77 125 Q81 127 85 125',
};

/** A Gota, o vidro vivo: respira devagar, estica quando fica feliz e balança quando fala. */
export function Gota({ tam = 96, humor = 'normal', parada, fone, gelo }: { tam?: number; humor?: Humor; parada?: boolean; /** com fone de ouvido */ fone?: boolean; /** vidro claro: a Gota da outra pessoa no duelo */ gelo?: boolean }) {
  const id = useId().replace(/:/g, '');
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (parada) return;
    let vivo = true, anim: Animated.CompositeAnimation | null = null;
    AccessibilityInfo.isReduceMotionEnabled().then(r => {
      if (r || !vivo) return;
      const ms = humor === 'fala' ? 260 : humor === 'feliz' ? 420 : 1700;
      const ida = Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.inOut(Easing.sin), useNativeDriver: true });
      const volta = Animated.timing(v, { toValue: 0, duration: ms, easing: Easing.inOut(Easing.sin), useNativeDriver: true });
      anim = Animated.loop(Animated.sequence([ida, volta]), { iterations: humor === 'feliz' ? 3 : -1 });
      anim.start();
    }).catch(() => {});
    return () => { vivo = false; anim?.stop(); v.setValue(0); };
  }, [humor, parada]);
  const f = humor === 'feliz' ? 0.09 : humor === 'fala' ? 0.05 : 0.025;
  const feliz = humor === 'feliz';
  return (
    <Animated.View accessible accessibilityRole="image" accessibilityLabel="Gota" style={{ width: tam, height: tam, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -tam * f] }) }, { scaleY: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1 + f] }) }, { scaleX: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1 - f * 0.7] }) }] }}>
      <Svg viewBox="0 0 160 160" width={tam} height={tam}>
        <Defs>
          <RadialGradient id={id} cx="40%" cy="35%" r="70%">
            <Stop offset="0" stopColor={gelo ? '#FFFFFF' : '#FFD37A'} /><Stop offset="0.6" stopColor={gelo ? '#CDD3D8' : AMBAR} /><Stop offset="1" stopColor={gelo ? '#7F8990' : '#C77800'} />
          </RadialGradient>
        </Defs>
        <Path d={feliz ? 'M80 14 C110 54 132 84 132 104 C132 132 108 148 80 148 C52 148 28 132 28 104 C28 84 50 54 80 14Z' : 'M80 20 C104 60 132 84 132 104 C132 132 108 148 80 148 C52 148 28 132 28 104 C28 84 56 60 80 20Z'} fill={`url(#${id})`} />
        <Path d="M52 92 Q54 74 68 66" stroke="rgba(255,255,255,0.7)" strokeWidth={7} fill="none" strokeLinecap="round" />
        <G><Olho x={66} humor={humor} /><Olho x={96} humor={humor} /></G>
        <Path d={BOCA[humor]} stroke={TINTA} strokeWidth={feliz ? 4 : 3.5} fill={humor === 'fala' ? TINTA : 'none'} strokeLinecap="round" strokeLinejoin="round" />
        {fone ? <><Path d="M27 100C27 66 50 50 80 50S133 66 133 100" stroke={CLARO} strokeWidth={7} fill="none" strokeLinecap="round" /><Path d="M22 88h10a5 5 0 0 1 5 5v26a5 5 0 0 1-5 5H27a10 10 0 0 1-10-10V93a5 5 0 0 1 5-5zM138 88h-10a5 5 0 0 0-5 5v26a5 5 0 0 0 5 5h5a10 10 0 0 0 10-10V93a5 5 0 0 0-5-5z" fill={CLARO} /></> : null}
        {feliz ? <Path d="M20 70 l-10 -6 M140 70 l10 -6" stroke={gelo ? '#CDD3D8' : AMBAR} strokeWidth={4} strokeLinecap="round" /> : null}
      </Svg>
    </Animated.View>
  );
}
