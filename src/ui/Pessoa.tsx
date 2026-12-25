import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Path, Rect } from 'react-native-svg';
import { cor, tema } from '../theme';

// Gente das missões, desenhada com poucas formas e a mesma paleta do app.
export type Quem = 'mercado' | 'cafe' | 'farmacia' | 'medico' | 'medico2' | 'nina' | 'pavel';
const PELE = '#F0BE90', SOMBRA = '#D99E6C', TINTA = '#1A1203', CREME = '#F5F1EA', AMBAR = '#FFB020', VERDE = '#5BD08A';

function Cabeca({ fala, triste, bochecha }: { fala?: boolean; triste?: boolean; bochecha?: boolean }) {
  return (
    <G>
      <Path d="M-11 104h22v20q-11 9-22 0z" fill={SOMBRA} />
      <Path d="M-27 76c0-20 11-31 27-31s27 11 27 31c0 21-12 36-27 36s-27-15-27-36z" fill={PELE} />
      <Circle cx={-10} cy={80} r={3.2} fill={TINTA} /><Circle cx={10} cy={80} r={3.2} fill={TINTA} />
      <Path d={triste ? 'M-15 71l9-2M15 71l-9-2' : 'M-15 70q5-3 9-1M15 70q-5-3-9-1'} stroke={TINTA} strokeWidth={2.2} strokeLinecap="round" fill="none" />
      <Path d="M0 82q3 5-1 7" stroke={SOMBRA} strokeWidth={2.4} strokeLinecap="round" fill="none" />
      {bochecha ? <><Circle cx={-17} cy={90} r={4.6} fill="#E5836B" opacity={0.5} /><Circle cx={17} cy={90} r={4.6} fill="#E5836B" opacity={0.5} /></> : null}
      {fala ? <Path d="M-6 95q6-2 12 0-1 9-6 9t-6-9z" fill={TINTA} /> : <Path d={triste ? 'M-6 99q6-4 12 0' : 'M-7 96q7 6 14 0'} stroke={TINTA} strokeWidth={2.4} strokeLinecap="round" fill="none" />}
    </G>
  );
}
const Jaleco = () => (
  <G>
    <Path d="M-52 186c0-44 14-62 52-66 38 4 52 22 52 66z" fill={CREME} />
    <Path d="M-14 121L0 150l14-29-14 6z" fill="#7CC4FF" />
    <Path d="M-15 120L-1 151l-14 6-10-31zM15 120L1 151l14 6 10-31z" fill="#DCD5CA" />
    <Path d="M0 152v34" stroke="#CFC8BC" strokeWidth={2} />
  </G>
);
/** Do peito pra cima. O desenho fica centrado em x = 0. */
export function Figura({ quem, fala, triste }: { quem: Quem; fala?: boolean; triste?: boolean }) {
  if (quem === 'mercado') {
    return (
      <G>
        <Path d="M-52 186c0-44 14-62 52-66 38 4 52 22 52 66z" fill="#7A4A2B" />
        <Path d="M-24 124l6 20h36l6-20 12 6-4 56h-64l-4-56z" fill={CREME} />
        <Cabeca fala={fala} triste={triste} bochecha />
        <Path d="M-28 82c-4-28 10-42 28-42s32 14 28 42c-3-14-12-22-28-22s-25 8-28 22z" fill={AMBAR} />
        <Path d="M-28 78c-2 20 8 36 26 40l-6 12c-18-6-28-26-20-52zM28 78c2 20-8 36-26 40l6 12c18-6 28-26 20-52z" fill="#E39A14" />
        <Path d="M-6 116l6 7 6-7 5 16-11-5-11 5z" fill={AMBAR} />
        <Path d="M-14 50h0M2 47h0M16 53h0M-22 62h0" stroke={CREME} strokeWidth={4.5} strokeLinecap="round" />
      </G>
    );
  }
  if (quem === 'cafe') {
    return (
      <G>
        <Path d="M-52 186c0-44 14-62 52-66 38 4 52 22 52 66z" fill="#2E2620" />
        <Path d="M-20 123l4 23h32l4-23 10 4v59h-60v-59z" fill={AMBAR} />
        <Cabeca fala={fala} triste={triste} />
        <Path d="M-28 76c-4-24 8-37 28-37 21 0 32 13 28 37-3-6-4-11-9-15-9 3-26 3-36-4-6 4-9 11-11 19z" fill="#5B3A22" />
        <Path d="M-9 93q9-6 18 0-4 3-9 1.500-5 1.500-9-1.500z" fill="#5B3A22" />
      </G>
    );
  }
  if (quem === 'farmacia') {
    return (
      <G>
        <Path d="M20 46c14 2 20 20 14 40-3 10-2 18 4 24-12 2-20-6-20-18z" fill="#3A2A20" />
        <Jaleco />
        <Path d="M27 146h6v5h5v6h-5v5h-6v-5h-5v-6h5z" fill={VERDE} />
        <Cabeca fala={fala} triste={triste} />
        <Path d="M-28 80c-5-27 8-41 28-41s33 14 28 41c-4-10-10-17-18-21-10 8-28 6-38 21z" fill="#3A2A20" />
        <Path d="M-18 80a8 8 0 1 0 16 0 8 8 0 1 0-16 0zM2 80a8 8 0 1 0 16 0 8 8 0 1 0-16 0zM-2 79h4" stroke={AMBAR} strokeWidth={2} fill="none" />
      </G>
    );
  }
  if (quem === 'medico') {
    return (
      <G>
        <Jaleco />
        <Path d="M-22 122c-4 22 0 34 14 38M22 122c4 16 2 26-4 32" stroke="#4A4036" strokeWidth={3.4} fill="none" strokeLinecap="round" /><Circle cx={-6} cy={162} r={5.5} fill={AMBAR} />
        <Cabeca fala={fala} triste={triste} />
        <Path d="M-27 84c2 20 12 32 27 32s25-12 27-32c-4 7-7 9-12 9-5-6-25-6-30 0-5 0-8-2-12-9z" fill="#CFC8BC" />
        {fala ? <Path d="M-6 96q6-2 12 0-1 8-6 8t-6-8z" fill={TINTA} /> : <Path d="M-6 98q6 4 12 0" stroke={TINTA} strokeWidth={2.4} strokeLinecap="round" fill="none" />}
        <Path d="M-28 78c-5-26 9-38 28-38s33 12 28 38c-3-10-6-16-12-19-10 3-22 3-32 0-6 3-9 9-12 19z" fill="#CFC8BC" />
      </G>
    );
  }
  if (quem === 'nina') {
    return (
      <G>
        <Path d="M-31 74c-5 18-5 32 0 40 7 3 13 2 17-3zM31 74c5 18 5 32 0 40-7 3-13 2-17-3z" fill="#3A2A20" />
        <Path d="M-52 186c0-44 14-62 52-66 38 4 52 22 52 66z" fill="#8F5E22" />
        <Path d="M-20 122L0 160l20-38-20 8z" fill="#6B4418" /><Path d="M-13 108h26v18q-13 9-26 0z" fill={CREME} />
        <Cabeca fala={fala} triste={triste} bochecha />
        <Path d="M-31 90c-6-34 7-50 31-50s37 16 31 50c-3-12-6-19-11-25-10 3-30 3-40 0-5 6-8 13-11 25z" fill="#3A2A20" />
        <Path d="M-33 56c0-15 16-24 35-23 19 1 33 11 31 22-18-7-46-8-66 1z" fill={AMBAR} /><Path d="M4 34q0-6 5-7" stroke={AMBAR} strokeWidth={4} strokeLinecap="round" fill="none" />
      </G>
    );
  }
  if (quem === 'pavel') {
    return (
      <G>
        <Path d="M-52 186c0-44 14-62 52-66 38 4 52 22 52 66z" fill="#3E4A3A" />
        <Path d="M-38 126L30 186" stroke={CREME} strokeWidth={8} /><Path d="M-32 131l4 4M-18 143l4 4M-4 156l4 4M10 168l4 4" stroke={AMBAR} strokeWidth={4} strokeLinecap="round" />
        <Path d="M-20 116q20 16 40 0l3 12q-23 15-46 0z" fill="#C98A3A" />
        <Cabeca fala={fala} triste={triste} />
        <Path d="M-28 80c-6-27 8-42 28-42s34 15 28 42c-2-8-4-13-8-17l-6 5-6-7-7 6-7-6-6 7-7-5c-4 4-7 9-9 17z" fill="#B5773A" />
      </G>
    );
  }
  return (
    <G>
      <Path d="M-31 74c-3 18-6 30-2 42 8 3 14 1 16-4zM31 74c3 18 6 30 2 42-8 3-14 1-16-4z" fill="#C98A3A" />
      <Jaleco />
      <Cabeca fala={fala} triste={triste} bochecha />
      <Path d="M-30 92c-6-34 6-53 30-53s36 19 30 53c-3-16-8-27-15-33-12 8-32 8-38 12-4 6-6 13-7 21z" fill="#C98A3A" />
    </G>
  );
}
/** Só o rosto, para listas e para a rádio. */
export function Rosto({ quem, tam = 52, fala }: { quem: Quem; tam?: number; fala?: boolean }) {
  return (
    <View style={{ width: tam, height: tam, borderRadius: tam / 2, overflow: 'hidden', backgroundColor: tema.claro ? '#F6E7CE' : '#3B3027' }}>
      <Svg viewBox="-42 34 84 84" width={tam} height={tam}><Figura quem={quem} fala={fala} /></Svg>
    </View>
  );
}

const Pote = ({ x, y, c, a = 16, l = 11 }: { x: number; y: number; c: string; a?: number; l?: number }) => <G><Rect x={x} y={y - a} width={l} height={a} rx={2.5} fill={c} /><Rect x={x + 2} y={y - a - 4} width={l - 4} height={5} rx={1.5} fill="#6E6255" /></G>;
const Prateleira = ({ x, y, l }: { x: number; y: number; l: number }) => <Rect x={x} y={y} width={l} height={4} rx={2} fill="#5C4A36" />;
function Fundo({ quem }: { quem: Quem }) {
  if (quem === 'mercado') {
    return (
      <G>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => <Path key={i} d={`M${i * 36} 0h36v18q-18 14-36 0z`} fill={i % 2 ? CREME : AMBAR} opacity={i % 2 ? 0.8 : 0.85} />)}
        <Prateleira x={14} y={78} l={82} /><Prateleira x={14} y={122} l={82} /><Prateleira x={224} y={78} l={82} /><Prateleira x={224} y={122} l={82} />
        <Path d="M20 78c0-12 6-17 16-17s16 5 16 17zM56 78c0-12 6-17 16-17s16 5 16 17z" fill="#C98A3A" /><Path d="M29 66l4 6M36 64l4 6M65 66l4 6M72 64l4 6" stroke="#8F5E22" strokeWidth={2.4} strokeLinecap="round" />
        {[26, 42, 58, 74].map((x, i) => <Circle key={x} cx={x} cy={114} r={7.5} fill={i % 2 ? '#8FB95A' : '#E5836B'} />)}
        <Pote x={232} y={78} c={CREME} a={22} /><Pote x={248} y={78} c={CREME} a={22} /><Pote x={266} y={78} c={AMBAR} /><Pote x={282} y={78} c={AMBAR} />
        <Path d="M230 122c0-9 5-13 10-13s10 4 10 13zM252 122c0-9 5-13 10-13s10 4 10 13zM274 122c0-9 5-13 10-13s10 4 10 13z" fill="#F2E3CC" />
      </G>
    );
  }
  if (quem === 'cafe') {
    return (
      <G>
        <Rect x={18} y={26} width={76} height={58} rx={6} fill="#211C17" stroke="#6E6255" strokeWidth={3} />
        <Path d="M30 42h34M30 54h44M30 66h28" stroke={CREME} strokeWidth={3.4} strokeLinecap="round" opacity={0.75} /><Path d="M74 42h8M80 54h2M70 66h12" stroke={AMBAR} strokeWidth={3.4} strokeLinecap="round" />
        <Prateleira x={226} y={62} l={78} />
        {[232, 250, 268, 286].map(x => <Path key={x} d={`M${x} 48h12v8a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM${x + 12} 50h3v5h-3`} fill={CREME} stroke={CREME} strokeWidth={1.4} />)}
        <Rect x={232} y={90} width={66} height={42} rx={6} fill="#6E6255" /><Rect x={240} y={98} width={50} height={9} rx={3} fill="#211C17" /><Path d="M252 112v7M278 112v7" stroke="#211C17" strokeWidth={5} /><Circle cx={292} cy={102.500} r={2.5} fill={AMBAR} />
      </G>
    );
  }
  if (quem === 'farmacia') {
    const c = [CREME, AMBAR, '#7CC4FF', CREME, '#C592FF', AMBAR];
    return (
      <G>
        <Path d="M48 18h18v14h14v18H66v14H48V50H34V32h14z" fill={VERDE} />
        <Prateleira x={14} y={124} l={82} />{[18, 32, 46, 60, 74].map((x, i) => <Pote key={x} x={x} y={124} c={c[i]} a={18 + (i % 2) * 6} />)}
        <Prateleira x={224} y={52} l={82} /><Prateleira x={224} y={88} l={82} /><Prateleira x={224} y={124} l={82} />
        {[52, 88, 124].map((y, k) => [228, 244, 260, 276, 290].map((x, i) => <Pote key={`${y}${x}`} x={x} y={y} c={c[(i + k * 2) % 6]} a={14 + ((i + k) % 3) * 4} />))}
      </G>
    );
  }
  return (
    <G>
      <Rect x={22} y={22} width={66} height={84} rx={5} fill={CREME} opacity={0.92} />
      <Path d="M44 34h22M44 34v12M66 34v12" stroke={TINTA} strokeWidth={4} fill="none" /><Path d="M36 60h8M52 60h8M68 60h8M36 74h6M50 74h6M64 74h6M74 74h3M36 86h4M46 86h4M56 86h4M66 86h4M76 86h2" stroke={TINTA} strokeWidth={4} />
      <Rect x={232} y={26} width={66} height={62} rx={5} fill="#22344A" /><Path d="M265 26v62M232 57h66" stroke="#6E6255" strokeWidth={4} /><Circle cx={282} cy={42} r={6} fill={CREME} opacity={0.85} />
      <Rect x={230} y={86} width={70} height={5} rx={2.5} fill="#5C4A36" /><Path d="M286 86c-2-12 2-18 8-20-1 8-1 14-4 20z" fill="#8FB95A" /><Path d="M283 78h13l-2 9h-9z" fill="#C98A3A" />
    </G>
  );
}
/** O lugar da missão com o personagem atrás do balcão. */
export function Lugar({ quem, fala, triste, altura = 170 }: { quem: Quem; fala?: boolean; triste?: boolean; altura?: number }) {
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={{ mercado: 'Vendedora no mercado', cafe: 'Garçom no café', farmacia: 'Farmacêutica', medico: 'Médico', medico2: 'Recepcionista da clínica', nina: 'Nina', pavel: 'Pavel' }[quem]} style={{ height: altura, borderRadius: 24, overflow: 'hidden', backgroundColor: '#1D1813', borderWidth: 1, borderColor: cor.linha }}>
      <Svg viewBox="0 0 320 170" width="100%" height="100%" preserveAspectRatio="xMidYMax slice">
        <Defs><ClipPath id="balcao"><Rect x={0} y={0} width={320} height={146} /></ClipPath></Defs>
        <Fundo quem={quem} />
        <Ellipse cx={160} cy={150} rx={78} ry={12} fill="rgba(0,0,0,0.35)" />
        <G clipPath="url(#balcao)"><G transform="translate(160 6)"><Figura quem={quem} fala={fala} triste={triste} /></G></G>
        <Rect x={0} y={144} width={320} height={26} fill="#3A2F24" /><Rect x={0} y={140} width={320} height={7} fill="#6B543B" />
      </Svg>
    </View>
  );
}
