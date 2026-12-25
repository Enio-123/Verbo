import React, { useContext, useEffect } from 'react';
import { Text, TextProps, TextStyle } from 'react-native';
import { cor, fonte } from '../theme';
import { TelaCtx, ToqueCtx } from './telaCtx';

type V = 'titulo' | 'sub' | 'corpo' | 'rotulo' | 'mini' | 'ru';
const est = (): Record<V, TextStyle> => ({
  titulo: { fontFamily: fonte.b, fontSize: 28, lineHeight: 36, color: cor.texto },
  sub: { fontFamily: fonte.b, fontSize: 20, lineHeight: 27, color: cor.texto },
  corpo: { fontFamily: fonte.r, fontSize: 16.5, lineHeight: 24, color: cor.texto },
  rotulo: { fontFamily: fonte.s, fontSize: 16, lineHeight: 22, color: cor.texto },
  mini: { fontFamily: fonte.m, fontSize: 14, lineHeight: 19, color: cor.mudo },
  ru: { fontFamily: fonte.m, fontSize: 24, lineHeight: 34, color: cor.texto },
});

/** O texto puro de um T. Com outro T no meio não dá pra trocar, então devolve null. */
function textoDe(c: React.ReactNode): string | null {
  if (typeof c === 'string') return c;
  if (!Array.isArray(c)) return null;
  let s = '';
  for (const x of c) { if (typeof x === 'string' || typeof x === 'number') s += x; else if (x !== null && x !== undefined && typeof x !== 'boolean') return null; }
  return s;
}
const LATINO = /[A-Za-zÀ-ú]/;

type Props = TextProps & {
  v?: V;
  /** O app vira russo aos poucos. true: texto de interface com nome no meio também troca. false: nunca troca (conteúdo). */
  tela?: boolean;
};
export function T({ v = 'corpo', style, tela, children, onLongPress, ...p }: Props) {
  const ctx = useContext(TelaCtx), avisar = useContext(ToqueCtx);
  const pt = ctx && tela !== false ? textoDe(children) : null, vale = !!pt && LATINO.test(pt);
  const r = vale ? ctx!.vira(pt!, tela) : null;
  useEffect(() => (r && avisar ? avisar(r) : undefined), [r?.ru, avisar]);
  const segura: TextProps['onLongPress'] = r && !avisar ? e => ctx!.espiar([r], e.nativeEvent.pageY) : undefined;
  return <Text {...p} onLongPress={onLongPress ?? segura} style={[est()[v], style]}>{r ? r.ru : vale && pt!.includes('«') ? ctx!.nomes(pt!) : children}</Text>;
}
