import React, { useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Pause, Play, RotateCcw, RotateCw } from 'lucide-react-native';
import { relogio, type Som } from '../audio/som';
import { cor } from '../theme';
import { T } from './Texto';
import { Pressable } from './Toque';

/** Barra de tempo e os botões de tocar, voltar e avançar dez segundos. */
export function Tocador({ som, compacto }: { som: Som; compacto?: boolean }) {
  const [larg, setLarg] = useState(1);
  const [arrasta, setArrasta] = useState<number | null>(null);
  const x0 = useRef(0), g = compacto ? 58 : 76;
  const f = arrasta ?? (som.ms ? Math.min(1, som.pos / som.ms) : 0);
  const Pulo = ({ s }: { s: number }) => (
    <Pressable accessibilityRole="button" accessibilityLabel={s < 0 ? 'Voltar 10 segundos' : 'Avançar 10 segundos'} hitSlop={10} onPress={() => { Haptics.selectionAsync().catch(() => {}); som.ir(som.pos + s * 1000); }} style={({ pressed }) => ({ width: 52, height: 52, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
      {s < 0 ? <RotateCcw size={28} color={cor.texto} /> : <RotateCw size={28} color={cor.texto} />}
      <T style={{ position: 'absolute', fontSize: 9, lineHeight: 11, color: cor.texto }}>10</T>
    </Pressable>
  );
  return (
    <View style={{ gap: compacto ? 6 : 14 }}>
      <View
        accessibilityRole="adjustable" accessibilityLabel="Tempo" accessibilityValue={{ min: 0, max: Math.round(som.ms / 1000), now: Math.round(som.pos / 1000), text: `${relogio(som.pos)} de ${relogio(som.ms)}` }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]} onAccessibilityAction={e => som.ir(som.pos + (e.nativeEvent.actionName === 'increment' ? 10000 : -10000))}
        onLayout={e => setLarg(Math.max(1, e.nativeEvent.layout.width))}
        onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true} onResponderTerminationRequest={() => false}
        onResponderGrant={e => { x0.current = e.nativeEvent.pageX - e.nativeEvent.locationX; setArrasta(Math.max(0, Math.min(1, e.nativeEvent.locationX / larg))); }}
        onResponderMove={e => setArrasta(Math.max(0, Math.min(1, (e.nativeEvent.pageX - x0.current) / larg)))}
        onResponderRelease={() => { if (arrasta !== null) som.ir(arrasta * som.ms); setArrasta(null); }}
        style={{ height: 30, justifyContent: 'center' }}
      >
        <View pointerEvents="none" style={{ height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.12)' }}><View style={{ width: `${f * 100}%`, height: 6, borderRadius: 3, backgroundColor: cor.ambar }} /></View>
        <View pointerEvents="none" style={{ position: 'absolute', left: Math.max(0, f * larg - 8), width: 16, height: 16, borderRadius: 8, backgroundColor: cor.ambar }} />
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: compacto ? -8 : -10 }}><T v="mini" style={{ fontVariant: ['tabular-nums'] }}>{relogio(arrasta === null ? som.pos : arrasta * som.ms)}</T><T v="mini" style={{ fontVariant: ['tabular-nums'] }}>{relogio(som.ms)}</T></View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 26, marginTop: compacto ? -20 : 0 }}>
        <Pulo s={-10} />
        <Pressable accessibilityRole="button" accessibilityLabel={som.tocando ? 'Pausar' : 'Tocar'} disabled={!som.pronto} onPress={() => { Haptics.selectionAsync().catch(() => {}); if (som.tocando) som.pausar(); else som.tocar(); }} style={({ pressed }) => ({ width: g, height: g, borderRadius: g / 2, backgroundColor: cor.ambar, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.85 : 1 })}>
          {!som.pronto ? <ActivityIndicator color={cor.ambarTexto} /> : som.tocando ? <Pause size={g * 0.42} color={cor.ambarTexto} fill={cor.ambarTexto} /> : <Play size={g * 0.42} color={cor.ambarTexto} fill={cor.ambarTexto} style={{ marginLeft: 4 }} />}
        </Pressable>
        <Pulo s={10} />
      </View>
    </View>
  );
}
