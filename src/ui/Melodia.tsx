// O desenho da voz: a melodia certa como uma faixa clara e a voz da pessoa por cima, com as sílabas embaixo.
import React, { useMemo } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { PASSO, type Curva } from '../motor/melodia';
import { comAcento } from '../motor/texto';
import { cor, fonte } from '../theme';
import { T } from './Texto';

/** Junta os pontos em curvas lisas e abre um espaço onde não há voz. */
function caminho(st: ArrayLike<number>, x: (i: number) => number, y: (v: number) => number, desvio = 0) {
  let d = '', seg: [number, number][] = [];
  const solta = () => {
    if (seg.length > 1) { d += `M${seg[0][0].toFixed(1)} ${seg[0][1].toFixed(1)}`; for (let i = 0; i < seg.length - 1; i++) { const a = seg[Math.max(0, i - 1)], b = seg[i], c = seg[i + 1], e = seg[Math.min(seg.length - 1, i + 2)]; d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`; } }
    seg = [];
  };
  let vazio = 0;
  for (let i = 0; i < st.length; i++) { const v = st[i]; if (v === v) { if (vazio > 2) solta(); vazio = 0; seg.push([x(i), y(v + desvio)]); } else vazio++; }
  solta(); return d;
}
const meio = (v: number[]) => { const o = v.sort((a, b) => a - b); return o.length ? o[o.length >> 1] : 0; };

export function Melodia({ curva, linha, vivo, ms = -1, largura, altura = 210, tinta = cor.ambar }: { curva: Curva; /** a voz da pessoa, já no tempo da gravação */ linha?: Float32Array; /** pontos chegando enquanto ela fala */ vivo?: number[]; /** onde a gravação está tocando */ ms?: number; largura: number; altura?: number; tinta?: string }) {
  const [ALTO, BAIXO] = useMemo(() => { let a = 7, b = -5; curva.st.forEach(v => { if (v > a) a = v; if (v < b) b = v; }); return [Math.min(a, 15) + 1.6, Math.max(b, -10) - 1.6]; }, [curva]);
  const L = largura - 28, n = curva.st.length, x = (i: number) => 14 + ((i + 0.5) * PASSO * L) / curva.ms, y = (v: number) => 12 + ((ALTO - Math.max(BAIXO, Math.min(ALTO, v))) * (altura - 24)) / (ALTO - BAIXO);
  const certa = useMemo(() => caminho(curva.st, x, y), [curva, largura, altura]);
  const voce = useMemo(() => {
    if (!linha) return '';
    const dif: number[] = []; for (let i = 0; i < n; i++) if (linha[i] === linha[i] && curva.st[i] === curva.st[i]) dif.push(curva.st[i] - linha[i]);
    return caminho(linha, x, y, meio(dif));
  }, [linha, curva, largura, altura]);
  const aoVivo = useMemo(() => {
    if (!vivo?.length) return '';
    const v = vivo.filter(a => a === a); if (!v.length) return ''; const m = meio(v), ini = vivo.findIndex(a => a === a), pts = vivo.slice(ini).map(a => a - m), k = Math.max(1, pts.length / n);
    return caminho(pts, i => x(i / k), y);
  }, [vivo, curva, largura, altura]);
  const c = curva.sil[curva.alvo], bola = ms >= 0 ? (() => { const i = Math.min(n - 1, Math.floor(ms / PASSO)); for (let d = 0; d < 6; d++) for (const j of [i - d, i + d]) if (j >= 0 && j < n && curva.st[j] === curva.st[j]) return [x(ms / PASSO - 0.5), y(curva.st[j])]; return null; })() : null;
  return (
    <View accessible accessibilityLabel={`Desenho da melodia. Sílaba principal: ${c[0].replace('`', '')}`}>
      <View style={{ width: largura, height: altura, borderRadius: 22, backgroundColor: cor.fundo2, borderWidth: 1, borderColor: cor.linha, overflow: 'hidden' }}>
        <Svg width={largura} height={altura}>
          <Path d={`M${x(c[1] / PASSO - 0.5)} 0H${x(c[2] / PASSO - 0.5)}V${altura}H${x(c[1] / PASSO - 0.5)}Z`} fill="rgba(255,176,32,0.09)" />
          <Line x1={14} x2={largura - 14} y1={y(0)} y2={y(0)} stroke="rgba(255,255,255,0.10)" strokeWidth={1} strokeDasharray="4 6" />
          <Path d={certa} stroke="rgba(245,241,234,0.24)" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {aoVivo ? <Path d={aoVivo} stroke={cor.ambar} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" /> : null}
          {voce ? <Path d={voce} stroke={tinta} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" /> : null}
          {bola ? <Circle cx={bola[0]} cy={bola[1]} r={8} fill={cor.texto} /> : null}
        </Svg>
      </View>
      <View style={{ height: 30, marginTop: 6 }}>
        {curva.sil.map((s, i) => { const a = x(s[1] / PASSO - 0.5), b = x(s[2] / PASSO - 0.5); return <T key={i} numberOfLines={1} style={{ position: 'absolute', left: (a + b) / 2 - 40, width: 80, textAlign: 'center', fontFamily: i === curva.alvo ? fonte.b : fonte.m, fontSize: curva.sil.length > 7 ? 14 : 17, lineHeight: 26, color: i === curva.alvo ? cor.ambar : cor.mudo }}>{comAcento(s[0])}</T>; })}
      </View>
    </View>
  );
}
