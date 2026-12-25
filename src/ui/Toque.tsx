import React, { useCallback, useContext, useRef, useState } from 'react';
import { Animated, Pressable as Nativo, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import type { Virou } from '../motor/tela';
import { TelaCtx, ToqueCtx } from './telaCtx';

/** Ninguém lê um botão novo em um terço de segundo: esse toque era do botão que estava ali antes. */
export const PRESSA = 350;
const Mole = Animated.createAnimatedComponent(Nativo);
type Props = PressableProps & { /** amassa até este tamanho no toque e volta com um pulinho, feito massinha */ massa?: number };
/** O Pressable do app. Igual ao do React Native, e segurar mostra em português o que está escrito em russo nele. */
export function Pressable({ onPress, onLongPress, delayLongPress, children, massa, onPressIn, onPressOut, style, ...p }: Props) {
  const tela = useContext(TelaCtx), nasceu = useRef(0), escala = useRef<Animated.Value | null>(null);
  nasceu.current ||= performance.now();
  const [itens, setItens] = useState<Virou[]>([]);
  const registrar = useCallback((v: Virou) => { setItens(l => [...l, v]); return () => setItens(l => l.filter(x => x !== v)); }, []);
  const espia: PressableProps['onLongPress'] = tela && itens.length && !onLongPress ? e => tela.espiar(itens, e.nativeEvent.pageY) : undefined;
  const comum = { ...p, onPress: onPress ? (e: Parameters<NonNullable<PressableProps['onPress']>>[0]) => { if (performance.now() - nasceu.current >= PRESSA) onPress(e); } : undefined, onLongPress: onLongPress ?? espia, delayLongPress: espia ? 350 : delayLongPress };
  if (massa && !escala.current) escala.current = new Animated.Value(1);
  const vai = (para: number, pulo: number) => Animated.spring(escala.current!, { toValue: para, speed: pulo ? 22 : 60, bounciness: pulo, useNativeDriver: true }).start();
  return (
    <ToqueCtx.Provider value={registrar}>
      {massa ? <Mole {...comum} onPressIn={e => { vai(massa, 0); onPressIn?.(e); }} onPressOut={e => { vai(1, 12); onPressOut?.(e); }} style={[style as StyleProp<ViewStyle>, { transform: [{ scale: escala.current! }] }]}>{children}</Mole>
        : <Nativo {...comum} onPressIn={onPressIn} onPressOut={onPressOut} style={style}>{children}</Nativo>}
    </ToqueCtx.Provider>
  );
}
