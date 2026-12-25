import React, { useCallback, useContext, useRef, useState } from 'react';
import { Pressable as Nativo, type PressableProps } from 'react-native';
import type { Virou } from '../motor/tela';
import { TelaCtx, ToqueCtx } from './telaCtx';

/** Ninguém lê um botão novo em um terço de segundo: esse toque era do botão que estava ali antes. */
export const PRESSA = 350;
/** O Pressable do app. Igual ao do React Native, e segurar mostra em português o que está escrito em russo nele. */
export function Pressable({ onPress, onLongPress, delayLongPress, children, ...p }: PressableProps) {
  const tela = useContext(TelaCtx), nasceu = useRef(0);
  nasceu.current ||= performance.now();
  const [itens, setItens] = useState<Virou[]>([]);
  const registrar = useCallback((v: Virou) => { setItens(l => [...l, v]); return () => setItens(l => l.filter(x => x !== v)); }, []);
  const espia: PressableProps['onLongPress'] = tela && itens.length && !onLongPress ? e => tela.espiar(itens, e.nativeEvent.pageY) : undefined;
  return (
    <ToqueCtx.Provider value={registrar}>
      <Nativo {...p} onPress={onPress ? e => { if (performance.now() - nasceu.current >= PRESSA) onPress(e); } : undefined} onLongPress={onLongPress ?? espia} delayLongPress={espia ? 350 : delayLongPress}>{children}</Nativo>
    </ToqueCtx.Provider>
  );
}
