import React from 'react';
import { Text, TextProps } from 'react-native';
import { cor, fonte } from '../theme';

type V = 'titulo' | 'sub' | 'corpo' | 'rotulo' | 'mini' | 'ru';
const est: Record<V, any> = {
  titulo: { fontFamily: fonte.b, fontSize: 30, lineHeight: 34, color: cor.texto, letterSpacing: -0.5 },
  sub: { fontFamily: fonte.s, fontSize: 20, lineHeight: 26, color: cor.texto },
  corpo: { fontFamily: fonte.r, fontSize: 16, lineHeight: 23, color: cor.texto },
  rotulo: { fontFamily: fonte.s, fontSize: 15, lineHeight: 20, color: cor.texto },
  mini: { fontFamily: fonte.m, fontSize: 14, lineHeight: 19, color: cor.mudo },
  ru: { fontFamily: fonte.m, fontSize: 24, lineHeight: 32, color: cor.texto },
};
export function T({ v = 'corpo', style, ...p }: TextProps & { v?: V }) {
  return <Text {...p} style={[est[v], style]} />;
}
