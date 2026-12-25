import React from 'react';
import Svg, { Circle, G, Path, Rect, Text as TextoSvg } from 'react-native-svg';
import { cor, fonte, tema } from '../theme';

// Desenhos das perguntas em que o final decide. Cena = "o que acontece:onde".
const A = '#FFB020';
// de noite e de dia
const TONS = { chao: ['#26211C', '#D8C6AC'], parede: ['#4A4036', '#EBDCC6'], telhado: ['#5C5044', '#B97A5F'], fachada: ['#3A322A', '#DEC9AC'], vao: ['#211C17', '#8A7259'], movel: ['#6E6255', '#A08A70'], ceu: ['transparent', '#E3F0F8'], rua: ['#2C2722', '#8D877F'], faixa: ['#6E6255', '#D9D2C8'] };
const tom = (k: keyof typeof TONS) => TONS[k][tema.claro ? 1 : 0];

export const Cao = ({ x = 0, y = 0, e = 1 }) => (
  <G transform={`translate(${x} ${y}) scale(${e})`}>
    <Path d="M21 40C8 34 5 24 11 13" fill="none" stroke="#C98412" strokeWidth={7} strokeLinecap="round" />
    <Path d="M34 50L16 66M78 52l20 12" stroke="#C98412" strokeWidth={9} strokeLinecap="round" />
    <Path d="M18 42c0-11 8-15 20-15h36c9 0 14-3 18-8l12 22c-5 12-14 16-26 16H36c-12 0-18-5-18-15z" fill={A} />
    <Path d="M42 54L30 74M88 48l24 6" stroke={A} strokeWidth={9} strokeLinecap="round" />
    <Path d="M84 22c0-10 7-16 16-16 8 0 13 4 15 10l9 3c4 1 5 5 3 8-2 4-6 5-11 5h-8c-4 5-9 7-14 5-6-2-10-7-10-15z" fill={A} />
    <Path d="M91 8c-9 0-13 8-12 20 1 5 6 6 9 2 4-6 7-13 3-22z" fill="#A9680A" />
    <Circle cx={125} cy={21} r={3.6} fill="#1A1203" /><Circle cx={106} cy={16} r={2.7} fill="#1A1203" />
    <Path d="M88 35l14 5" stroke="#E5484D" strokeWidth={4} strokeLinecap="round" />
  </G>
);
export const Gato = ({ x = 0, y = 0, e = 1 }) => (
  <G transform={`translate(${x} ${y}) scale(${e})`}>
    <Path d="M22 46C6 44 2 30 9 20c4-6 12-6 13 0" fill="none" stroke="#CFC8BC" strokeWidth={6} strokeLinecap="round" />
    <Path d="M34 54L18 70M80 54l19 13" stroke="#CFC8BC" strokeWidth={7} strokeLinecap="round" />
    <Path d="M19 47c0-10 8-14 19-14h36c8 0 13-2 17-6l10 18c-4 10-12 14-23 14H36c-11 0-17-4-17-12z" fill="#F5F1EA" />
    <Path d="M42 57L32 75M88 52l23 6" stroke="#F5F1EA" strokeWidth={7} strokeLinecap="round" />
    <Path d="M84 26L85 5l11 8h10l11-9 2 21c0 9-8 15-18 15-9 0-17-5-17-14z" fill="#F5F1EA" />
    <Path d="M88.5 11l.5 8 5-4zM113.5 10l-6 5 6 4z" fill="#D9A79A" />
    <Circle cx={97} cy={23} r={2.7} fill="#1A1203" /><Circle cx={110} cy={23} r={2.7} fill="#1A1203" />
    <Path d="M101.5 28.5h4l-2 2.5z" fill="#C06C5E" /><Path d="M111 30l13-3M111 32l13 2M94 30l-11-1M94 32l-11 4" stroke="#F5F1EA" strokeWidth={1.3} strokeLinecap="round" />
  </G>
);
const Seta = ({ x, y, esq }: { x: number; y: number; esq?: boolean }) => <Path d={esq ? `M${x + 50} ${y}h-50M${x + 12} ${y - 11}l-12 11 12 11` : `M${x} ${y}h50M${x + 38} ${y - 11}l12 11-12 11`} stroke={cor.texto} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
const Andando = ({ x, esq }: { x: number; esq?: boolean }) => (
  <G transform={esq ? `translate(${x} 0) scale(-1 1)` : `translate(${x} 0)`}>
    <Circle cx={0} cy={70} r={11} fill={A} /><Path d="M-13 98a13 13 0 0 1 26 0v10l-4 20M-8 104l-6 24" stroke={A} strokeWidth={9} strokeLinecap="round" fill={A} />
  </G>
);
const Parado = ({ x, y = 0 }: { x: number; y?: number }) => <G transform={`translate(${x} ${y})`}><Circle cx={0} cy={72} r={11} fill={A} /><Path d="M-14 128V101a14 14 0 0 1 28 0v27z" fill={A} /></G>;

function Predio({ tipo, dentro }: { tipo: string; dentro: boolean }) {
  const px = 168;
  return (
    <G>
      <Path d={`M${px} 40h128v88H${px}z`} fill={tom(dentro ? 'parede' : 'fachada')} />
      <Path d={tipo === 'casa' ? 'M156 42L232 6l76 36z' : 'M160 30h144v16H160z'} fill={tom('telhado')} />
      {tipo === 'farmacia' ? <G><Path d="M226 4h12v26h-12z" fill="#7CC4FF" /><Path d="M219 11h26v12h-26z" fill="#7CC4FF" /></G> : null}
      {tipo === 'escola' ? <G><Path d="M232 30V6" stroke={cor.mudo} strokeWidth={3} /><Path d="M233 6h22l-6 6 6 6h-22z" fill={A} /></G> : null}
      {tipo === 'loja' ? <G><Path d="M164 40h136v16l-11 8-11-8-12 8-11-8-12 8-11-8-12 8-11-8-12 8-11-8-11 8-11-8z" fill={A} opacity={0.85} /></G> : null}
      {dentro ? (
        tipo === 'escola' ? <Path d="M178 58h48v30h-48z" fill={tom('vao')} stroke={tom('movel')} strokeWidth={3} />
          : <G><Path d="M180 76h44M180 98h44" stroke={tom('movel')} strokeWidth={5} /><Path d="M186 66h7v10h-7zM199 66h7v10h-7zM212 66h7v10h-7zM186 88h7v10h-7zM205 88h7v10h-7z" fill="#B3ACA1" /></G>
      ) : <G><Path d="M250 72h32v56h-32z" fill={tom('vao')} /><Path d="M182 70h50v32h-50z" fill={tom('vao')} /></G>}
    </G>
  );
}

export function descreveCena(c: string): string {
  const [que, onde] = c.split(':');
  const L: Record<string, string> = { escola: 'a escola', farmacia: 'a farmácia', loja: 'a loja', casa: 'a casa' }, N: Record<string, string> = { gato: 'o gato', cao: 'o cachorro' };
  if (que === 'caca') { const [a, b] = onde.split('>'); return `${a === 'gato' ? 'Gato' : 'Cachorro'} correndo atrás d${N[b]}`; }
  if (que === 'meio' || que === 'fim') return onde === 'livro' ? (que === 'fim' ? 'Livro lido até o fim' : 'Livro aberto no meio') : que === 'fim' ? 'Carta pronta no envelope' : 'Carta sendo escrita';
  return ({ vai: `Pessoa indo pra ${L[onde]?.slice(2)}`, esta: `Pessoa dentro d${L[onde]}`, sai: `Pessoa saindo d${L[onde]}`, fora: `Pessoa longe d${L[onde]}`, roda: `Pessoa andando em volta d${L[onde]}` } as Record<string, string>)[que] ?? c;
}

export function Cena({ cena, altura = 118 }: { cena: string; altura?: number }) {
  const [que, onde] = cena.split(':');
  let corpo: React.ReactNode;
  if (que === 'caca') {
    const [a, b] = onde.split('>'), Bicho = { gato: Gato, cao: Cao } as Record<string, typeof Gato>;
    const P = Bicho[a], F = Bicho[b];
    corpo = <><Path d="M0 118h320v32H0z" fill={tom('chao')} /><Path d="M14 74h26M8 88h20" stroke="rgba(255,255,255,0.28)" strokeWidth={4} strokeLinecap="round" /><P x={42} y={38} e={0.98} /><F x={184} y={38} e={0.98} /></>;
  } else if (onde === 'livro') {
    const n = que === 'fim' ? 1 : 0.45;
    corpo = <><Path d="M0 128h320v22H0z" fill={tom('chao')} /><Path d="M160 38c-24-14-58-14-88-6v82c30-8 64-8 88 6 24-14 58-14 88-6V32c-30-8-64-8-88 6z" fill="#F5F1EA" /><Path d="M160 38v82" stroke="#B3ACA1" strokeWidth={3} /><Path d="M88 52c20-4 40-4 58 2M88 68c20-4 40-4 58 2M88 84c20-4 40-4 58 2" stroke={A} strokeWidth={5} fill="none" strokeLinecap="round" /><Path d="M174 54c18-6 38-6 58-2M174 70c18-6 38-6 58-2M174 86c18-6 38-6 58-2" stroke={n === 1 ? A : '#CFC8BC'} strokeWidth={5} fill="none" strokeLinecap="round" />{n === 1 ? <Path d="M262 88l12 12 26-30" stroke={cor.certo} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <Path d="M112 128c0-10 6-14 14-14" stroke={cor.fraco} strokeWidth={0} fill="none" />}</>;
  } else if (onde === 'carta') {
    corpo = que === 'fim'
      ? <><Path d="M0 128h320v22H0z" fill={tom('chao')} /><Rect x={84} y={34} width={152} height={94} rx={8} fill="#F5F1EA" /><Path d="M88 40l72 50 72-50" stroke="#B3ACA1" strokeWidth={5} fill="none" strokeLinejoin="round" /><Circle cx={160} cy={92} r={11} fill={A} /></>
      : <><Path d="M0 128h320v22H0z" fill={tom('chao')} /><Rect x={96} y={20} width={112} height={112} rx={6} fill="#F5F1EA" /><Path d="M112 42h78M112 58h78M112 74h40" stroke={A} strokeWidth={5} strokeLinecap="round" /><Path d="M156 78l58-52 12 13-58 52-17 5z" fill="#7CC4FF" /><Path d="M112 94h0" stroke="none" /></>;
  } else {
    const dentro = que === 'esta';
    corpo = (
      <>
        <Path d="M0 128h320v22H0z" fill={tom('chao')} />
        <Predio tipo={onde} dentro={dentro} />
        {que === 'esta' ? <Parado x={258} /> : null}
        {que === 'vai' ? <><Andando x={52} /><Seta x={84} y={96} /></> : null}
        {que === 'sai' ? <><Andando x={134} esq /><Seta x={58} y={96} esq /></> : null}
        {que === 'fora' ? <Parado x={62} /> : null}
        {que === 'roda' ? <><Path d="M150 138c-26-8-22-116 76-134 98 14 92 128 70 134" stroke={cor.texto} strokeWidth={4} strokeDasharray="2 10" fill="none" strokeLinecap="round" /><Andando x={120} /><Seta x={58} y={96} /></> : null}
      </>
    );
  }
  return <Svg viewBox="0 0 320 150" width="100%" height={altura}><Rect width={320} height={150} rx={18} fill={tom('ceu')} />{corpo}</Svg>;
}

/** O mapa do movimento: casa, calçada e rua. O caminho é desenhado por cima. */
export function FundoMapa({ rua = 'у́лица', casa = 'дом' }: { rua?: string; casa?: string }) {
  return (
    <G>
      <Path d="M-20 134h360v56h-360z" fill={tom('rua')} /><Path d="M8 162h32M112 162h204" stroke={tom('faixa')} strokeWidth={3} strokeDasharray="14 12" />
      <Path d="M52 138h48v6H52zM52 151h48v6H52zM52 164h48v6H52zM52 177h48v6H52z" fill="#B3ACA1" />
      <Path d="M138 30h124v62h-46V76h-32v16h-46z" fill={tom('parede')} /><Path d="M130 32L200 6l70 26z" fill={tom('telhado')} />
      <TextoSvg x={150} y={62} fontSize={15} fill={cor.texto} fontFamily={fonte.s}>{casa}</TextoSvg>
      <TextoSvg x={282} y={183} textAnchor="middle" fontSize={13} fill={tema.claro ? '#FFFFFF' : cor.mudo} fontFamily={fonte.m}>{rua}</TextoSvg>
    </G>
  );
}
