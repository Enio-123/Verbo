// Folha de escrever com o dedo: linhas do caderno, o modelo por baixo e a tinta por cima.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import type { Desenho } from '../motor/mao';
import { cor } from '../theme';

const linha = (t: [number, number][]) => t.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
export type ModoCaderno = 'guia' | 'pontos' | 'livre' | 'ver';

export function Caderno({ modelo, larg, modo, limpo, travado, cobre, faltou, tinta = cor.ambar, animar, aoMudar, largura, alturaMax = 300 }: {
  modelo: Desenho; /** largura do modelo, em unidades da letra */ larg: number; modo: ModoCaderno;
  /** muda para apagar tudo */ limpo?: number; travado?: boolean; /** mostra o modelo inteiro por baixo (depois de conferir) */ cobre?: boolean; faltou?: [number, number][]; tinta?: string;
  /** muda para tocar a animação de novo */ animar?: number; aoMudar?: (d: Desenho) => void; largura: number; alturaMax?: number;
}) {
  const g = useMemo(() => {
    const ys = modelo.flat().map(p => p[1]), y1 = Math.max(118, ...ys) + 22, y0 = Math.min(-14, ...ys) - 22;
    // o rabo de algumas letras (х, с, п) passa da largura da palavra: conta de ponta a ponta
    const xs = modelo.flat().map(p => p[0]), xa = Math.min(0, ...xs), xb = Math.max(larg, ...xs);
    const s = Math.min(largura / (xb - xa + 60), alturaMax / (y1 - y0)), x0 = (largura / s - (xb - xa)) / 2 - xa;
    return { y1, y0, s, x0, alt: (y1 - y0) * s, px: ([x, y]: [number, number]): [number, number] => [(x + x0) * s, (y1 - y) * s], un: (x: number, y: number): [number, number] => [x / s - x0, y1 - y / s] };
  }, [modelo, larg, largura, alturaMax]);
  const feitos = useRef<Desenho>([]), atual = useRef<[number, number][] | null>(null), pede = useRef(0);
  const [, setN] = useState(0), pinta = () => { if (!pede.current) pede.current = requestAnimationFrame(() => { pede.current = 0; setN(n => n + 1); }); };
  useEffect(() => { feitos.current = []; atual.current = null; setN(n => n + 1); }, [limpo, modelo]);
  useEffect(() => () => cancelAnimationFrame(pede.current), []);
  // animação do modelo, traço por traço
  const total = useMemo(() => modelo.reduce((n, t) => n + t.length, 0), [modelo]);
  const [ate, setAte] = useState<number | null>(null);
  useEffect(() => {
    if (!animar) { setAte(null); return; }
    let vivo = true, q = 0; const t0 = Date.now(), dura = 700 + total * 9;
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then(r => {
      if (!vivo) return; if (r) { setAte(null); return; }
      const passo = () => { if (!vivo) return; const f = (Date.now() - t0) / dura; if (f >= 1.12) { setAte(null); return; } setAte(Math.min(total, Math.floor(f * total))); q = requestAnimationFrame(passo); };
      passo();
    });
    return () => { vivo = false; cancelAnimationFrame(q); };
  }, [animar, modelo]);
  const guia = useMemo(() => modelo.map(t => linha(t.map(g.px))), [g]);
  const animada = useMemo(() => { if (ate === null) return []; let k = ate; return modelo.map(t => { const n = Math.max(0, Math.min(t.length, k)); k -= t.length; return n > 1 ? linha(t.slice(0, n).map(g.px)) : ''; }); }, [ate, g]);
  const [, by] = g.px([0, 0]), [, ty] = g.px([0, 100]);
  const espessura = Math.max(5, Math.min(11, 11 * g.s)), escreve = !travado && modo !== 'ver' && ate === null;
  const pega = (e: { nativeEvent: { locationX: number; locationY: number } }) => g.un(e.nativeEvent.locationX, e.nativeEvent.locationY);
  return (
    <View
      accessible accessibilityLabel={modo === 'ver' ? 'Letra de mão' : 'Folha para escrever com o dedo'}
      style={{ width: largura, height: g.alt, borderRadius: 22, backgroundColor: cor.fundo2, borderWidth: 1, borderColor: cor.linha, overflow: 'hidden' }}
      onStartShouldSetResponder={() => escreve} onMoveShouldSetResponder={() => escreve} onResponderTerminationRequest={() => false}
      onResponderGrant={e => { atual.current = [pega(e)]; pinta(); }}
      onResponderMove={e => { const t = atual.current; if (!t) return; const p = pega(e), u = t[t.length - 1]; if (Math.hypot(p[0] - u[0], p[1] - u[1]) > 2) { t.push(p); pinta(); } }}
      onResponderRelease={() => { const t = atual.current; atual.current = null; if (t) { if (t.length === 1) t.push([t[0][0] + 1, t[0][1] - 1]); feitos.current = [...feitos.current, t]; aoMudar?.(feitos.current); } pinta(); }}
    >
      <Svg width={largura} height={g.alt} pointerEvents="none">
        <Path d={`M0 ${by}H${largura}`} stroke="rgba(255,255,255,0.22)" strokeWidth={1.2} /><Path d={`M0 ${ty}H${largura}`} stroke="rgba(255,255,255,0.12)" strokeWidth={1.2} strokeDasharray="5 6" />
        {modo === 'guia' || cobre ? guia.map((d, i) => <Path key={i} d={d} stroke={cobre ? 'rgba(92,172,255,0.72)' : 'rgba(245,241,234,0.20)'} strokeWidth={espessura * 1.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />) : null}
        {modo === 'ver' ? guia.map((d, i) => <Path key={i} d={d} stroke={cor.texto} strokeWidth={espessura * 0.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />) : null}
        {(modo === 'guia' || modo === 'pontos') && !cobre ? modelo.map((t, i) => { const [x, y] = g.px(t[0]); return <Circle key={`c${i}`} cx={x} cy={y} r={Math.max(4.5, 7 * Math.min(1, g.s * 1.3))} fill={i === 0 ? cor.ambar : 'transparent'} stroke={cor.ambar} strokeWidth={2.4} />; }) : null}
        {animada.map((d, i) => (d ? <Path key={`a${i}`} d={d} stroke={cor.ambar} strokeWidth={espessura} strokeLinecap="round" strokeLinejoin="round" fill="none" /> : null))}
        {feitos.current.concat(atual.current ? [atual.current] : []).map((t, i) => <Path key={`t${i}`} d={linha(t.map(g.px))} stroke={tinta} strokeWidth={espessura} strokeLinecap="round" strokeLinejoin="round" fill="none" />)}
        {faltou?.filter((_, i) => i % 2 === 0).map((p, i) => { const [x, y] = g.px(p); return <Circle key={`f${i}`} cx={x} cy={y} r={espessura * 0.55} fill={cor.errado} />; })}
      </Svg>
    </View>
  );
}
