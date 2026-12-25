import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import { tema } from '../theme';

export type Humor = 'normal' | 'feliz' | 'pensa' | 'fala' | 'triste' | 'dorme';
export type Chapeu = 'ru' | 'us' | 'uk';
type Corpo = { cheio: string; sombra: string; braco: string; pe: string; brilho: string; bochecha: string };
const AMBAR: Corpo = { cheio: '#FFB324', sombra: '#F39A0A', braco: '#EE9300', pe: '#C96F00', brilho: '#FFDD94', bochecha: '#FF7A45' };
/** A Gota da outra pessoa no duelo. */
const GELO: Corpo = { cheio: '#CFE6F5', sombra: '#A9CCE3', braco: '#94BBD6', pe: '#6B95B4', brilho: '#FFFFFF', bochecha: '#FF9DB8' };
const TINTA = '#33180A', BRANCO = '#FFFFFF';

function Olho({ x, humor }: { x: number; humor: Humor }) {
  if (humor === 'feliz') return <Path d={`M${x - 9} 107Q${x} 94 ${x + 9} 107`} stroke={TINTA} strokeWidth={5} fill="none" strokeLinecap="round" />;
  if (humor === 'dorme') return <Path d={`M${x - 9} 103Q${x} 111 ${x + 9} 103`} stroke={TINTA} strokeWidth={5} fill="none" strokeLinecap="round" />;
  const [dx, dy] = humor === 'pensa' ? [2.5, -4] : humor === 'triste' ? [0, 3] : [0, 0], b = humor === 'triste';
  return (
    <>
      <Ellipse cx={x + dx} cy={104 + dy} rx={b ? 8.5 : 9.5} ry={b ? 10.5 : 12} fill={TINTA} />
      <Circle cx={x + dx + (humor === 'pensa' ? 2.5 : -3)} cy={(b ? 110 : 99.5) + dy * (b ? 0 : 1)} r={b ? 3.2 : 4.2} fill={BRANCO} />
      {b ? null : <Circle cx={x + dx + (humor === 'pensa' ? -3 : 3.5)} cy={108.5 + dy} r={2} fill={BRANCO} />}
    </>
  );
}
const ABERTA = 'M69 119Q80 122.5 91 119Q90.5 134 80 134T69 119Z', FALANDO = 'M71 121Q80 118 89 121Q89 135 80 135T71 121Z';
function Boca({ humor }: { humor: Humor }) {
  if (humor === 'triste') return <Path d="M72 131Q80 124 88 131" stroke={TINTA} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
  if (humor === 'pensa') return <Path d="M74 127L86 124.5" stroke={TINTA} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
  if (humor === 'dorme') return <Ellipse cx={80} cy={126} rx={4} ry={4.6} fill="#7C2B12" />;
  return <><Path d={humor === 'fala' ? FALANDO : ABERTA} fill="#7C2B12" /><Path d="M73.5 130Q80 124.5 86.5 130Q84 134 80 134T73.5 130Z" fill="#FF8A7A" /></>;
}
/** Onde ficam as mãos em cada humor: [esquerda, direita]. */
const BRACOS: Record<Humor, [string, string]> = {
  normal: ['M27 122Q8 118 9 98', 'M133 122Q150 126 151 138'], fala: ['M27 122Q8 118 9 98', 'M133 120Q150 118 152 104'], feliz: ['M27 118Q8 108 10 86', 'M133 118Q152 108 150 86'],
  pensa: ['M27 122Q10 126 9 138', 'M133 124Q142 140 110 138'], triste: ['M27 122Q10 126 9 140', 'M133 122Q150 126 151 140'], dorme: ['M27 122Q10 126 9 138', 'M133 122Q150 126 151 138'],
};
function Cabeca({ chapeu }: { chapeu: Chapeu }) {
  if (chapeu === 'us') return <><Path d="M41 57C41 27 57 11 80 11s39 16 39 46z" fill="#3C8BEF" /><Path d="M80 11c-9 9-13 26-13 46h26c0-20-4-37-13-46z" fill="#5BA3FA" /><Path d="M39 55c26-7 68-8 108 6 5 3 3 9-3 9-38-7-73-7-103-3-6 0-8-10-2-12z" fill="#2465BE" /><Circle cx={80} cy={11} r={5.5} fill="#2465BE" /></>;
  if (chapeu === 'uk') return <><Path d="M46 50C46 21 58 9 80 9s34 12 34 41z" fill="#3B3A45" /><Path d="M45 42h70v10H45z" fill="#D0404A" /><Path d="M31 49h98a7 7 0 0 1 0 14H31a7 7 0 0 1 0-14z" fill="#2B2A32" /></>;
  return (
    <>
      <Path d="M37 46C20 50 15 72 20 94c3 13 20 14 25 2l5-46zM123 46c17 4 22 26 17 48-3 13-20 14-25 2l-5-46z" fill="#8A5A3E" />
      <Path d="M21 96c3 11 19 12 23 1l1-9c-8 6-17 6-26 1zM139 96c-3 11-19 12-23 1l-1-9c8 6 17 6 26 1z" fill="#F7E7CF" />
      <Path d="M41 46C38 18 57 6 80 6s42 12 39 40z" fill="#8A5A3E" /><Path d="M80 6c-6 9-8 22-8 38h16c0-16-2-29-8-38z" fill="#754A32" />
      <Path d="M42 31q9-5 19-2 9-4 19-1 10-3 19 1 10-3 19 2a16 16 0 0 1 4 30q-11 5-22 2-10 4-20 1-10 3-20-1-11 3-22-2a16 16 0 0 1 4-30z" fill="#FBEEDB" />
      <Path d="M50 41q4 4 9 1M66 50q4 4 9 1M88 41q4 4 9 1M103 50q4 4 9 1" stroke="#E3CDAE" strokeWidth={3.5} fill="none" strokeLinecap="round" />
    </>
  );
}

/** A Gota: respira devagar, pula quando fica feliz e balança quando fala. O chapéu é o da língua que a pessoa está aprendendo. */
export function Gota({ tam = 96, humor = 'normal', parada, fone, gelo, chapeu = tema.lingua === 'en' ? 'us' : 'ru' }: { tam?: number; humor?: Humor; parada?: boolean; /** com fone de ouvido, no lugar do chapéu */ fone?: boolean; /** a Gota da outra pessoa no duelo */ gelo?: boolean; chapeu?: Chapeu | null }) {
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
  const f = humor === 'feliz' ? 0.09 : humor === 'fala' ? 0.05 : 0.025, c = gelo ? GELO : AMBAR, [be, bd] = BRACOS[humor];
  const mao = (d: string) => <Path d={d} stroke={c.braco} strokeWidth={12} fill="none" strokeLinecap="round" />;
  return (
    <Animated.View accessible accessibilityRole="image" accessibilityLabel="Gota" style={{ width: tam, height: tam, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -tam * f] }) }, { scaleY: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1 + f] }) }, { scaleX: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1 - f * 0.7] }) }] }}>
      <Svg viewBox="-3 3 166 166" width={tam} height={tam}>
        <Ellipse cx={61} cy={160} rx={15} ry={8} fill={c.pe} /><Ellipse cx={99} cy={160} rx={15} ry={8} fill={c.pe} />
        {mao(be)}{humor === 'pensa' ? null : mao(bd)}
        <Path d="M80 14C90 14 95 26 107 44C123 68 138 86 138 110C138 140 112 158 80 158S22 140 22 110C22 86 37 68 53 44C65 26 70 14 80 14Z" fill={c.cheio} />
        <Path d="M23 100C28 130 52 144 80 144S132 130 137 100C141 134 116 158 80 158S19 134 23 100Z" fill={c.sombra} />
        <Path d="M48 66C42 74 37 81 35 90" stroke={c.brilho} strokeWidth={9} fill="none" strokeLinecap="round" />
        {fone ? (
          <G><Path d="M29 100C29 62 50 44 80 44S131 62 131 100" stroke="#5B4CC4" strokeWidth={9} fill="none" strokeLinecap="round" /><Path d="M24 88h9a7 7 0 0 1 7 7v24a7 7 0 0 1-7 7h-4a13 13 0 0 1-13-13v-11a14 14 0 0 1 8-14zM136 88h-9a7 7 0 0 0-7 7v24a7 7 0 0 0 7 7h4a13 13 0 0 0 13-13v-11a14 14 0 0 0-8-14z" fill="#8E7DFF" /></G>
        ) : chapeu ? <Cabeca chapeu={chapeu} /> : null}
        <Olho x={62} humor={humor} /><Olho x={98} humor={humor} />
        <Ellipse cx={44} cy={121} rx={8.5} ry={5.8} fill={c.bochecha} opacity={0.6} /><Ellipse cx={116} cy={121} rx={8.5} ry={5.8} fill={c.bochecha} opacity={0.6} />
        <Boca humor={humor} />
        {humor === 'pensa' ? <>{mao(bd)}<Circle cx={110} cy={138} r={7} fill={c.braco} /></> : null}
      </Svg>
    </Animated.View>
  );
}
