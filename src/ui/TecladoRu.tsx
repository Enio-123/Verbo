import React, { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { ArrowBigUp, Delete } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { cor, fonte } from '../theme';
import { T } from './Texto';

// Teclado cirílico próprio (layout ЙЦУКЕН), para não depender do teclado do celular.
// ё e ъ ficam na linha do espaço: com onze letras por linha a tecla cabe no dedo num celular estreito.
const LINHAS = ['йцукенгшщзх', 'фывапролджэ', 'ячсмитьбю'];

/** `segura`: continua repetindo enquanto o dedo estiver em cima. */
function Tecla({ r, onPress, flex = 1, children, ligada, segura }: { r: string; onPress: () => void; flex?: number; children?: React.ReactNode; ligada?: boolean; segura?: boolean }) {
  const cb = useRef(onPress), t = useRef<ReturnType<typeof setTimeout> | null>(null);
  cb.current = onPress;
  const soltar = () => { if (t.current) clearTimeout(t.current); t.current = null; };
  useEffect(() => soltar, []);
  const repetir = () => { cb.current(); t.current = setTimeout(repetir, 70); };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={r}
      accessibilityState={ligada === undefined ? undefined : { selected: ligada }}
      delayLongPress={380}
      onLongPress={segura ? repetir : undefined}
      onPressOut={segura ? soltar : undefined}
      onPress={() => { Haptics.selectionAsync().catch(() => {}); onPress(); }}
      style={({ pressed }) => ({ flex, height: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderBottomWidth: pressed ? 0 : 3, borderColor: ligada ? cor.ambarBeira : cor.borda, backgroundColor: ligada ? cor.ambarEscuro : cor.cartao2, transform: [{ translateY: pressed ? 2 : 0 }] })}
    >
      {children ?? <T style={{ fontFamily: fonte.s, fontSize: 19, lineHeight: 26 }}>{r}</T>}
    </Pressable>
  );
}

type Props = {
  onTecla: (c: string) => void; onApagar: () => void;
  /** Para escrever um texto: pontuação e letra maiúscula. */ texto?: boolean;
  /** A próxima letra começa uma frase. */ maiuscula?: boolean;
  /** quanto o teclado avança pra fora da margem de cada lado */ avanca?: number;
};
export function TecladoRu({ onTecla, onApagar, texto, maiuscula = false, avanca = 14 }: Props) {
  const [troca, setTroca] = useState(false), sobe = !!texto && maiuscula !== troca;
  const letra = (c: string) => { onTecla(c); setTroca(false); };
  const deLetra = (c: string) => { const x = sobe ? c.toUpperCase() : c; return <Tecla key={c} r={x} onPress={() => letra(x)} />; };
  return (
    <View style={{ gap: 6, marginHorizontal: -avanca }}>
      {LINHAS.map((l, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 4 }}>
          {[...l].map(deLetra)}
          {i === 2 ? <Tecla r="apagar" flex={2.1} segura onPress={onApagar}><Delete size={20} color={cor.texto} /></Tecla> : null}
        </View>
      ))}
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {texto ? <Tecla r="maiúscula" flex={1.3} ligada={sobe} onPress={() => setTroca(x => !x)}><ArrowBigUp size={22} color={sobe ? cor.ambar : cor.texto} fill={sobe ? cor.ambar : 'none'} /></Tecla> : null}
        {texto ? ['-', ','].map(c => <Tecla key={c} r={c} onPress={() => onTecla(c)} />) : null}
        {deLetra('ё')}
        <Tecla r="espaço" flex={texto ? 2.2 : 8} onPress={() => onTecla(' ')}><T v="mini" style={{ color: cor.texto }}>espaço</T></Tecla>
        {deLetra('ъ')}
        {texto ? ['.', '?', '!'].map(c => <Tecla key={c} r={c} onPress={() => onTecla(c)} />) : null}
      </View>
    </View>
  );
}
