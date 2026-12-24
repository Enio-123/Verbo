// A sala das ordens: 14 lugares e 12 objetos desenhados. O objeto fica onde a pessoa colocou, mesmo que seja o lugar errado.
import React from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';
import { lugares, objetos } from '../conteudo/ordens';
import { cor } from '../theme';

/** ponto onde o objeto apoia (centro da base), quando é desenhado e a área de toque [x, y, largura, altura] */
const L: Record<string, { x: number; y: number; atras?: boolean; dentro?: string; zona: [number, number, number, number] }> = {
  janela: { x: 92, y: 118, zona: [48, 40, 88, 88] }, parede: { x: 188, y: 104, zona: [146, 44, 80, 78] }, prateleira: { x: 266, y: 112, zona: [230, 62, 60, 62] },
  mesa: { x: 186, y: 196, zona: [142, 146, 90, 58] }, sobmesa: { x: 186, y: 286, zona: [146, 214, 82, 78] }, cadeira: { x: 263, y: 236, zona: [240, 176, 48, 66] }, sobcadeira: { x: 263, y: 290, zona: [240, 246, 48, 50] },
  sofa: { x: 92, y: 240, zona: [44, 192, 94, 60] }, armario: { x: 325, y: 226, dentro: 'armario', zona: [294, 74, 62, 214] }, porta: { x: 32, y: 288, atras: true, zona: [0, 130, 42, 164] },
  caixa: { x: 80, y: 340, dentro: 'caixa', zona: [46, 326, 70, 44] }, atrascaixa: { x: 80, y: 312, atras: true, zona: [40, 282, 84, 42] }, chao: { x: 184, y: 352, zona: [134, 312, 100, 60] }, bolsa: { x: 288, y: 336, dentro: 'bolsa', zona: [254, 306, 70, 66] },
};
export const LARG = 360, ALT = 380;

/** Um objeto, apoiado no ponto (0,0), com uns 38 de altura. */
export function Coisa({ id }: { id: string }) {
  switch (id) {
    case 'livro': return <G><Path d="M-17 -4L-12 -31Q-11 -34 -8 -34H16L11 -4Z" fill="#FFB020" /><Path d="M-17 -4Q-17 0 -13 0H11V-4Z" fill="#F5F1EA" /><Path d="M-4 -26H9M-5 -20H5" stroke="#3A2A08" strokeWidth={2.4} strokeLinecap="round" /></G>;
    case 'xicara': return <G><Path d="M-15 -24H11V-10Q11 0 1 0H-5Q-15 0 -15 -10Z" fill="#F5F1EA" /><Path d="M11 -20H15Q20 -20 20 -14.5T14 -8H11" stroke="#F5F1EA" strokeWidth={3.4} fill="none" /><Path d="M-7 -30Q-10 -34 -7 -38M2 -30Q-1 -34 2 -38" stroke="rgba(245,241,234,0.55)" strokeWidth={2.2} fill="none" strokeLinecap="round" /></G>;
    case 'chave': return <G><Circle cx={-10} cy={-10} r={7.5} stroke="#E8C66A" strokeWidth={4.6} fill="none" /><Path d="M-2.5 -10H20M12 -10V-2M18 -10V-4" stroke="#E8C66A" strokeWidth={4.4} strokeLinecap="round" /></G>;
    case 'telefone': return <G><Rect x={-10} y={-36} width={20} height={36} rx={4} fill="#D9D3C8" /><Rect x={-7.5} y={-32} width={15} height={26} rx={1.5} fill="#1E3142" /><Circle cx={0} cy={-3} r={1.5} fill="#6E685F" /></G>;
    case 'maca': return <G><Path d="M0 -24C-6 -29 -16 -26 -16 -14C-16 -5 -9 1 -4 0Q0 -1.5 4 0C9 1 16 -5 16 -14C16 -26 6 -29 0 -24Z" fill="#E5533F" /><Path d="M0 -24Q0 -31 4 -34" stroke="#7B5A3A" strokeWidth={2.6} fill="none" strokeLinecap="round" /><Path d="M3 -29Q10 -35 15 -30Q9 -25 3 -29Z" fill="#5FB36A" /></G>;
    case 'gorro': return <G><Path d="M-16 -9C-16 -28 -8 -31 0 -31S16 -28 16 -9Z" fill="#5B8FC7" /><Rect x={-18} y={-11} width={36} height={11} rx={4} fill="#CFE0F2" /><Circle cx={0} cy={-33} r={5} fill="#CFE0F2" /></G>;
    case 'abajur': return <G><Path d="M-9 -38H9L17 -17H-17Z" fill="#FFD166" /><Path d="M0 -17V-3" stroke="#B3ACA1" strokeWidth={4} /><Path d="M-10 0Q-10 -5 0 -5T10 0Z" fill="#B3ACA1" /></G>;
    case 'flor': return <G><Path d="M0 -13V-26" stroke="#5FB36A" strokeWidth={3} /><Path d="M0 -17Q-9 -20 -10 -26Q-2 -26 0 -17Z" fill="#5FB36A" />{[0, 72, 144, 216, 288].map(a => <Circle key={a} cx={6 * Math.sin((a * Math.PI) / 180)} cy={-32 - 6 * Math.cos((a * Math.PI) / 180)} r={5} fill="#F08CB4" />)}<Circle cx={0} cy={-32} r={3.8} fill="#FFD166" /><Path d="M-10 -14H10L7.5 0H-7.5Z" fill="#C77B4A" /></G>;
    case 'quadro': return <G><Rect x={-21} y={-33} width={42} height={33} rx={2} fill="#9A7445" /><Rect x={-17} y={-29} width={34} height={25} fill="#8FC1DE" /><Path d="M-17 -4L-6 -18L2 -9L8 -15L17 -4Z" fill="#4C8A5B" /><Circle cx={9} cy={-23} r={3.2} fill="#FFD166" /></G>;
    case 'bola': return <G><Circle cx={0} cy={-15} r={15} fill="#F5F1EA" /><Path d="M-14.3 -19.5A15 15 0 0 1 14.3 -19.5Q0 -11 -14.3 -19.5Z" fill="#E5533F" /><Path d="M-13 -7.5A15 15 0 0 0 13 -7.5Q0 -1 -13 -7.5Z" fill="#5B8FC7" /></G>;
    case 'gato': return <G><Path d="M12 -4Q24 -6 21 -19" stroke="#8C8478" strokeWidth={5} fill="none" strokeLinecap="round" /><Path d="M-13 0C-16 -14 -9 -21 0 -21S16 -14 13 0Z" fill="#8C8478" /><Path d="M-11 -36L-9.5 -27H-2L-11 -36ZM11 -36L9.5 -27H2Z" fill="#8C8478" /><Circle cx={0} cy={-24} r={10.5} fill="#A39B8E" /><Circle cx={-4} cy={-25.5} r={1.7} fill="#1A1203" /><Circle cx={4} cy={-25.5} r={1.7} fill="#1A1203" /><Path d="M-2 -21.5H2L0 -19.5Z" fill="#F08CB4" /></G>;
    default: return <G><Rect x={-18} y={-25} width={36} height={25} rx={2.5} fill="#F5F1EA" /><Path d="M-17 -24L0 -11L17 -24" stroke="#B3ACA1" strokeWidth={2.4} fill="none" /><Circle cx={0} cy={-10} r={3.6} fill="#E5533F" /></G>;
  }
}
/** Objeto sozinho, para a bandeja. */
export const ObjetoSolto = ({ id, tam = 48 }: { id: string; tam?: number }) => <Svg width={tam} height={tam} viewBox="-25 -43 50 48"><Coisa id={id} /></Svg>;

export function Sala({ pos, largura, aoTocar, acesos, dentro }: { pos: Record<string, string>; largura: number; aoTocar?: (lugar: string) => void; /** objetos que também servem de lugar nesta ordem */ dentro?: string[]; acesos?: Record<string, string> }) {
  const s = largura / LARG;
  // onde está cada coisa; uma coisa pode estar dentro de outra
  const ponto = (lug: string): { x: number; y: number } => { if (L[lug]) return L[lug]; const d = pos[lug]; return d ? { x: ponto(d).x + 3, y: ponto(d).y - 12 } : { x: 184, y: 352 }; };
  const em = (f: (l: string) => boolean) => Object.entries(pos).filter(([, l]) => f(l)).map(([o, l]) => { const irmaos = Object.entries(pos).filter(([, k]) => k === l).map(([k]) => k), d = (irmaos.indexOf(o) - (irmaos.length - 1) / 2) * 30, p = ponto(l); return <G key={o} transform={`translate(${p.x + d} ${p.y + (l === 'parede' ? 6 : 0)})`}><Coisa id={o} /></G>; });
  const luz = (l: string) => acesos?.[l];
  return (
    <View style={{ width: largura, height: ALT * s, borderRadius: 22, overflow: 'hidden', borderWidth: 1, borderColor: cor.linha }}>
      <Svg width={largura} height={ALT * s} viewBox={`0 0 ${LARG} ${ALT}`}>
        <Rect width={LARG} height={288} fill="#1B1713" /><Rect y={288} width={LARG} height={92} fill="#2A221B" /><Path d={`M0 288H${LARG}`} stroke="#3A3027" strokeWidth={3} />
        {/* janela */}
        <Rect x={50} y={34} width={84} height={84} rx={4} fill="#4A3C30" /><Rect x={56} y={40} width={72} height={74} fill="#22384B" /><Circle cx={112} cy={56} r={8} fill="#F5E6B8" /><Path d="M56 114V96L70 84L84 98L98 88L128 114Z" fill="#1A2B39" /><Path d="M92 40V114M56 77H128" stroke="#4A3C30" strokeWidth={4} /><Rect x={44} y={116} width={96} height={8} rx={3} fill="#6A5746" />
        {/* prego na parede */}
        <Circle cx={188} cy={66} r={2.5} fill="#6E685F" />
        {/* prateleira */}
        <Rect x={232} y={112} width={58} height={7} rx={2} fill="#6A5746" /><Path d="M240 119V128M282 119V128" stroke="#6A5746" strokeWidth={4} />
        {/* atrás da porta e atrás da caixa */}
        {em(l => l === 'porta')}
        <Path d="M0 134L22 142V296L0 304Z" fill="#7A6450" /><Path d="M4 150L17 154V204L4 206ZM4 218L17 217V276L4 282Z" fill="#655241" /><Circle cx={17.5} cy={212} r={2.8} fill="#E8C66A" />
        {/* sofá */}
        <Rect x={42} y={190} width={98} height={66} rx={14} fill="#33506B" /><Rect x={36} y={222} width={18} height={62} rx={8} fill="#3D5F7E" /><Rect x={128} y={222} width={18} height={62} rx={8} fill="#3D5F7E" /><Rect x={50} y={238} width={82} height={38} rx={7} fill="#456C8E" /><Path d="M91 240V274" stroke="#33506B" strokeWidth={2.5} /><Path d="M48 284V292M134 284V292" stroke="#4A3C30" strokeWidth={5} />
        {/* mesa */}
        {em(l => l === 'sobmesa')}
        <Rect x={138} y={196} width={96} height={10} rx={3} fill="#8A6D50" /><Path d="M147 206V292M225 206V292" stroke="#6A5340" strokeWidth={8} />
        {/* cadeira */}
        {em(l => l === 'sobcadeira')}
        <Path d="M243 178V292M283 178V292" stroke="#7A5C40" strokeWidth={6} strokeLinecap="round" /><Rect x={240} y={180} width={46} height={9} rx={4} fill="#94724F" /><Rect x={240} y={200} width={46} height={7} rx={3} fill="#94724F" /><Rect x={238} y={236} width={50} height={9} rx={3} fill="#A88259" />
        {/* armário aberto */}
        <Rect x={296} y={72} width={60} height={220} rx={4} fill="#5C4838" /><Rect x={302} y={80} width={48} height={204} fill="#14100D" /><Path d="M302 96H350" stroke="#8A6D50" strokeWidth={3} /><Path d="M312 96L306 122H322L316 96" fill="#7A3E3A" /><Path d="M336 96L330 126H346L340 96" fill="#4C6A57" /><Rect x={302} y={226} width={48} height={6} fill="#7A6450" />
        {em(l => l === 'armario')}
        {em(l => l === 'janela' || l === 'parede' || l === 'prateleira' || l === 'mesa' || l === 'cadeira' || l === 'sofa')}
        {em(l => l === 'atrascaixa')}
        {/* caixa: fundo, objeto, frente */}
        <Path d="M46 322H114V332H46Z" fill="#5E4527" />{em(l => l === 'caixa')}<Path d="M44 330H116L112 368H48Z" fill="#B08A55" /><Path d="M80 330V346" stroke="#8D6C40" strokeWidth={9} /><Path d="M44 330L34 322M116 330L126 322" stroke="#C79F67" strokeWidth={4} strokeLinecap="round" />
        {/* tapete */}
        <Ellipse cx={184} cy={350} rx={52} ry={15} fill="#4B3340" /><Ellipse cx={184} cy={350} rx={42} ry={11} fill="none" stroke="#6E4B5C" strokeWidth={2.5} />
        {em(l => l === 'chao')}
        {/* bolsa */}
        <Path d="M270 330C270 300 306 300 306 330" stroke="#8C4A42" strokeWidth={5} fill="none" /><Path d="M258 326H318V334H258Z" fill="#4C2723" />{em(l => l === 'bolsa')}<Path d="M256 330H320L314 366Q313 370 308 370H268Q263 370 262 366Z" fill="#A5574D" /><Rect x={282} y={338} width={12} height={9} rx={2} fill="#E8C66A" />
        {em(l => !L[l])}
        {Object.keys(acesos ?? {}).map(l => { const z = L[l]?.zona ?? (() => { const p = ponto(l); return [p.x - 24, p.y - 40, 48, 44]; })(); return <Rect key={l} x={z[0]} y={z[1]} width={z[2]} height={z[3]} rx={12} fill={luz(l)} fillOpacity={0.14} stroke={luz(l)} strokeWidth={2.5} />; })}
      </Svg>
      {aoTocar ? [...lugares.map(l => ({ id: l.id, pt: l.pt, z: L[l.id].zona })), ...objetos.filter(o => pos[o.id] && dentro?.includes(o.id)).map(o => { const p = ponto(pos[o.id]); return { id: o.id, pt: `onde está ${o.pt}`, z: [p.x - 20, p.y - 38, 40, 40] as [number, number, number, number] }; })].map(l => <Pressable key={l.id} accessibilityRole="button" accessibilityLabel={l.pt} onPress={() => aoTocar(l.id)} style={{ position: 'absolute', left: l.z[0] * s, top: l.z[1] * s, width: l.z[2] * s, height: l.z[3] * s }} />) : null}
    </View>
  );
}
