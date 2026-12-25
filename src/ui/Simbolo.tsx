import React from 'react';
import { Image, ImageStyle, StyleProp } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { SIMBOLOS, type NomeSimbolo } from './simbolos';

export type { NomeSimbolo };
/** Desenho colorido do app (fogo, livro, fone...). Só enfeita: quem fala o que é é o texto do lado. */
export const Simbolo = ({ nome, tam = 40, apagado, style }: { nome: NomeSimbolo; tam?: number; apagado?: boolean; style?: StyleProp<ImageStyle> }) => (
  <Image source={SIMBOLOS[nome]} accessible={false} fadeDuration={0} resizeMode="contain" style={[{ width: tam, height: tam, opacity: apagado ? 0.38 : 1 }, style]} />
);

const TRACO = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
/** Desenho de uma cor só, para dentro das pedras da trilha e dos botões. */
export type NomeGlifo = 'estrela' | 'lampada' | 'trofeu' | 'certo' | 'xis' | 'seta' | 'cadeado' | 'som' | 'mic' | 'vai';
export function Glifo({ nome, tam = 24, cor: c }: { nome: NomeGlifo; tam?: number; cor: string }) {
  return (
    <Svg viewBox="0 0 24 24" width={tam} height={tam}>
      {nome === 'estrela' ? <Path d="M12 2.3c.6 0 1.1.3 1.4.9l2.2 4.6 5 .7c1.2.2 1.7 1.7.8 2.6l-3.6 3.5.9 5.1c.2 1.2-1.1 2.1-2.1 1.5L12 18.8l-4.6 2.4c-1 .6-2.3-.3-2.1-1.5l.9-5.1-3.6-3.5c-.9-.9-.4-2.4.8-2.6l5-.7 2.2-4.6c.3-.6.8-.9 1.4-.9z" fill={c} />
        : nome === 'lampada' ? <><Path d="M12 2a7.2 7.2 0 0 0-4.3 13c.8.6 1.3 1.5 1.3 2.5h6c0-1 .5-1.9 1.3-2.5A7.2 7.2 0 0 0 12 2z" fill={c} /><Rect x={9} y={18.6} width={6} height={3.4} rx={1.7} fill={c} /></>
        : nome === 'trofeu' ? <><Path d="M6.5 3h11v6.5a5.5 5.5 0 0 1-11 0z" fill={c} /><Path d="M6.5 5H3.3c0 4 1.5 5.8 4 6M17.5 5h3.2c0 4-1.5 5.8-4 6" stroke={c} strokeWidth={2.2} {...TRACO} /><Path d="M12 14v4M8.3 20.5h7.4" stroke={c} strokeWidth={3} {...TRACO} /></>
        : nome === 'certo' ? <Path d="M5 12.8l4.6 4.5L19.3 7.2" stroke={c} strokeWidth={4} {...TRACO} />
        : nome === 'xis' ? <Path d="M6 6l12 12M18 6L6 18" stroke={c} strokeWidth={3.4} {...TRACO} />
        : nome === 'cadeado' ? <><Path d="M7.5 11V8a4.5 4.5 0 0 1 9 0v3" stroke={c} strokeWidth={2.8} {...TRACO} /><Rect x={4.5} y={10.5} width={15} height={11} rx={3.4} fill={c} /></>
        : nome === 'som' ? <><Path d="M12.6 4.3v15.4c0 1-1.1 1.6-1.9 1L6.4 17H4.2A2.2 2.2 0 0 1 2 14.8V9.2A2.2 2.2 0 0 1 4.2 7h2.2l4.3-3.7c.8-.6 1.9 0 1.9 1z" fill={c} /><Path d="M16.2 9.2a4 4 0 0 1 0 5.6M19 6.4a8 8 0 0 1 0 11.2" stroke={c} strokeWidth={2.5} {...TRACO} /></>
        : nome === 'mic' ? <><Rect x={8} y={2} width={8} height={13} rx={4} fill={c} /><Path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V22M8.5 22h7" stroke={c} strokeWidth={2.5} {...TRACO} /></>
        : nome === 'vai' ? <Path d="M9.5 6.5L15 12l-5.5 5.5" stroke={c} strokeWidth={3.4} {...TRACO} />
        : <Path d="M7 9.5l5 5 5-5" stroke={c} strokeWidth={3.2} {...TRACO} />}
    </Svg>
  );
}
