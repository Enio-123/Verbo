import React, { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { ArrowBigUp, Delete } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { ingles } from '../lingua';
import { anel, cor, fonte, mistura, peca } from '../theme';
import { T } from './Texto';
import { Pressable } from './Toque';

// Teclado próprio, para não depender do teclado do celular: no russo ele nem sempre tem as letras, e no inglês o corretor entregaria a resposta.
// ё e ъ ficam na linha do espaço: com onze letras por linha a tecla cabe no dedo num celular estreito.
const RUSSO = { linhas: ['йцукенгшщзх', 'фывапролджэ', 'ячсмитьбю'], antes: 'ё', depois: 'ъ' };
const INGLES = { linhas: ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], antes: "'", depois: '-' };

/** `segura`: continua repetindo enquanto o dedo estiver em cima. */
function Tecla({ r, onPress, flex = 1, children, ligada, segura }: { r: string; onPress: () => void; flex?: number; children?: React.ReactNode; ligada?: boolean; segura?: boolean }) {
  const cb = useRef(onPress), t = useRef<ReturnType<typeof setTimeout> | null>(null);
  cb.current = onPress;
  const soltar = () => { if (t.current) clearTimeout(t.current); t.current = null; };
  useEffect(() => soltar, []);
  const repetir = () => { cb.current(); t.current = setTimeout(repetir, 70); };
  return (
    <Pressable
      massa={0.88}
      accessibilityRole="button"
      accessibilityLabel={r === "'" ? 'apóstrofo' : r}
      accessibilityState={ligada === undefined ? undefined : { selected: ligada }}
      delayLongPress={380}
      onLongPress={segura ? repetir : undefined}
      onPressOut={segura ? soltar : undefined}
      onPress={() => { Haptics.selectionAsync().catch(() => {}); onPress(); }}
      style={[peca({ raio: 13, fundo: ligada ? mistura(cor.marca, cor.cartao, 0.25) : cor.cartao }), ligada ? anel(cor.marca, 2) : null, { flex, height: 50, alignItems: 'center', justifyContent: 'center' }]}
    >
      {children ?? <T style={{ fontFamily: fonte.s, fontSize: 20, lineHeight: 27 }}>{r}</T>}
    </Pressable>
  );
}

type Props = {
  onTecla: (c: string) => void; onApagar: () => void;
  /** Para escrever um texto: pontuação e letra maiúscula. */ texto?: boolean;
  /** A próxima letra começa uma frase. */ maiuscula?: boolean;
  /** quanto o teclado avança pra fora da margem de cada lado */ avanca?: number;
};
export function Teclado({ onTecla, onApagar, texto, maiuscula = false, avanca = 13 }: Props) {
  const [troca, setTroca] = useState(false), sobe = !!texto && maiuscula !== troca, en = ingles(), { linhas, antes, depois } = en ? INGLES : RUSSO;
  const letra = (c: string) => { onTecla(c); setTroca(false); };
  const deLetra = (c: string) => { const x = sobe ? c.toUpperCase() : c; return <Tecla key={c} r={x} onPress={() => letra(x)} />; };
  return (
    <View style={{ gap: 7, marginHorizontal: -avanca }}>
      {linhas.map((l, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 5, paddingHorizontal: en && i === 1 ? '4.5%' : 0 }}>
          {[...l].map(deLetra)}
          {i === 2 ? <Tecla r="apagar" flex={2.1} segura onPress={onApagar}><Delete size={21} color={cor.texto} /></Tecla> : null}
        </View>
      ))}
      <View style={{ flexDirection: 'row', gap: 5 }}>
        {texto ? <Tecla r="maiúscula" flex={1.3} ligada={sobe} onPress={() => setTroca(x => !x)}><ArrowBigUp size={22} color={sobe ? cor.destaque : cor.texto} fill={sobe ? cor.destaque : 'none'} /></Tecla> : null}
        {texto ? (en ? [','] : ['-', ',']).map(c => <Tecla key={c} r={c} onPress={() => onTecla(c)} />) : null}
        {deLetra(antes)}
        <Tecla r="espaço" flex={texto ? 2.4 : 8} onPress={() => onTecla(' ')}><T v="mini" style={{ color: cor.mudo }}>espaço</T></Tecla>
        {deLetra(depois)}
        {texto ? ['.', '?', '!'].map(c => <Tecla key={c} r={c} onPress={() => onTecla(c)} />) : null}
      </View>
    </View>
  );
}
