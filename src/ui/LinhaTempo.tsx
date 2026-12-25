// A linha do tempo do inglês: cada tempo do verbo é um desenho em cima da mesma estrada.
import React from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import type { Desenho } from '../ingles/treinos';
import { cor, mistura } from '../theme';

/** O que cada desenho quer dizer, numa linha. */
export const DIZ: Record<Desenho, string> = {
  rotina: 'Se repete sempre', agora: 'Está acontecendo', ponto: 'Um ponto que já acabou', durante: 'Durou um tempo e acabou', cortado: 'Uma cortou a outra no meio', quando: 'Já aconteceu, sem dizer quando', ate: 'Começou e vem até hoje',
  antes: 'O passado do passado', costume: 'Era sempre, não é mais', depois: 'Vai acontecer', plano: 'Já era plano', marcado: 'Está marcado na agenda', prazo: 'Até lá, já terminou',
};
/** Como o verbo fica em cada desenho, pra explicar o erro. */
export const FORMA: Record<Desenho, string> = {
  rotina: 'I work', agora: "I'm working", ponto: 'I worked', durante: 'I was working', cortado: 'I was working when you called', quando: 'I have seen it', ate: 'I have worked here since May',
  antes: 'I had left', costume: 'I used to work', depois: 'I will work', plano: "I'm going to work", marcado: "I'm meeting Ana at six", prazo: 'I will have finished',
};

const Y = 52, HOJE = 176;
export function LinhaTempo({ d, alto = 74 }: { d?: Desenho; alto?: number }) {
  const m = cor.marca, claro = mistura(cor.marca, cor.cartao, 0.42), outro = cor.novo, chao = mistura(cor.fraco, cor.cartao, 0.5);
  const faixa = (a: number, b: number, c = m) => <Path d={`M${a} ${Y}H${b}`} stroke={c} strokeWidth={17} strokeLinecap="round" />;
  const bola = (x: number, r = 11, c = m) => <Circle cx={x} cy={Y} r={r} fill={c} stroke={cor.cartao} strokeWidth={3} />;
  return (
    <Svg viewBox="0 10 320 76" width="100%" height={alto}>
      <Path d={`M16 ${Y}H298`} stroke={chao} strokeWidth={9} strokeLinecap="round" />
      <Path d={`M293 ${Y - 11}l13 11-13 11`} stroke={chao} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* o pino de hoje */}
      <Path d={`M${HOJE} 30V72`} stroke={cor.fraco} strokeWidth={4} strokeLinecap="round" />
      <Path d={`M${HOJE} 34c-9-9-11-12-11-16a11 11 0 0 1 22 0c0 4-2 7-11 16z`} fill={cor.fraco} transform="translate(0 4)" />
      {d === 'rotina' ? [40, 74, 108, 142, 210, 244, 278].map(x => <G key={x}>{bola(x, 9)}</G>) : null}
      {d === 'agora' ? <>{faixa(152, 200)}{bola(HOJE, 6, cor.marcaTexto)}</> : null}
      {d === 'ponto' ? bola(88, 13) : null}
      {d === 'durante' ? faixa(52, 128) : null}
      {d === 'cortado' ? <>{faixa(44, 136, claro)}{bola(98, 13, outro)}</> : null}
      {d === 'quando' ? <><Rect x={36} y={Y - 19} width={106} height={38} rx={19} fill={cor.cartao} stroke={m} strokeWidth={4} strokeDasharray="9 7" /><Path d={`M83 ${Y - 5}a7 6 0 1 1 10 5c-3 2-4 3-4 6`} stroke={m} strokeWidth={4.5} strokeLinecap="round" fill="none" /><Circle cx={89} cy={Y + 13} r={2.8} fill={m} /></> : null}
      {d === 'ate' ? <>{faixa(66, HOJE)}{bola(66, 7, cor.marcaTexto)}</> : null}
      {d === 'antes' ? <>{bola(58, 13)}{bola(128, 9, outro)}<Path d={`M120 ${Y - 17}C108 24 82 24 68 ${Y - 18}`} stroke={cor.fraco} strokeWidth={3.5} strokeLinecap="round" fill="none" /><Path d={`M78 ${Y - 20}l-10 3 1-10`} stroke={cor.fraco} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" /></> : null}
      {d === 'costume' ? <>{[36, 62, 88, 114].map(x => <G key={x}>{bola(x, 9)}</G>)}<Path d={`M136 ${Y - 10}l14 20m0-20l-14 20`} stroke={cor.errado} strokeWidth={5} strokeLinecap="round" /></> : null}
      {d === 'depois' ? bola(244, 13) : null}
      {d === 'plano' ? <><Path d={`M${HOJE + 10} ${Y - 14}C196 18 226 18 240 ${Y - 8}`} stroke={m} strokeWidth={4} strokeLinecap="round" strokeDasharray="2 9" fill="none" /><Path d={`M246 ${Y + 6}V20`} stroke={m} strokeWidth={5} strokeLinecap="round" /><Path d="M246 20h24l-7 8 7 8h-24z" fill={m} /></> : null}
      {d === 'marcado' ? <><Rect x={226} y={Y - 20} width={42} height={38} rx={9} fill={cor.cartao} stroke={m} strokeWidth={4} /><Path d={`M226 ${Y - 9}h42`} stroke={m} strokeWidth={7} /><Path d={`M237 ${Y - 26}v8m20-8v8`} stroke={m} strokeWidth={5} strokeLinecap="round" /><Path d={`M239 ${Y + 4}l6 6 11-10`} stroke={m} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" fill="none" /></> : null}
      {d === 'prazo' ? <>{faixa(HOJE + 22, 250)}<Path d={`M264 ${Y + 20}V22`} stroke={outro} strokeWidth={5} strokeLinecap="round" /><Path d={`M213 ${Y}l7 7 14-13`} stroke={cor.marcaTexto} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" /></> : null}
    </Svg>
  );
}
