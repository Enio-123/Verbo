import React from 'react';
import { Pressable, View } from 'react-native';
import { Delete } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { cor, fonte } from '../theme';
import { T } from './Texto';

// Teclado cirílico próprio (layout ЙЦУКЕН), para não depender do teclado do celular.
const LINHAS = ['йцукенгшщзхъ', 'фывапролджэ', 'ячсмитьбюё'];

function Tecla({ r, onPress, flex = 1, children }: { r: string; onPress: () => void; flex?: number; children?: React.ReactNode }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={r}
      onPress={() => { Haptics.selectionAsync().catch(() => {}); onPress(); }}
      style={({ pressed }) => ({ flex, height: 46, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: pressed ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.10)' })}
    >
      {children ?? <T style={{ fontFamily: fonte.m, fontSize: 18 }}>{r}</T>}
    </Pressable>
  );
}

export function TecladoRu({ onTecla, onApagar }: { onTecla: (c: string) => void; onApagar: () => void }) {
  return (
    <View style={{ gap: 6 }}>
      {LINHAS.map((l, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 5, paddingHorizontal: i === 1 ? 10 : 0 }}>
          {[...l].map(c => <Tecla key={c} r={c} onPress={() => onTecla(c)} />)}
          {i === 2 ? <Tecla r="apagar" flex={1.5} onPress={onApagar}><Delete size={20} color={cor.texto} /></Tecla> : null}
        </View>
      ))}
      <View style={{ flexDirection: 'row', gap: 4 }}>
        <Tecla r="espaço" flex={1} onPress={() => onTecla(' ')}><T v="mini" style={{ color: cor.texto }}>espaço</T></Tecla>
      </View>
    </View>
  );
}
