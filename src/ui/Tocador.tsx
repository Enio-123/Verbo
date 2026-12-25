import React, { useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Pause, Play, RotateCcw, RotateCw } from 'lucide-react-native';
import { relogio, type Som } from '../audio/som';
import { cor, fonte } from '../theme';
import { Redondo } from './Redondo';
import { T } from './Texto';
import { Pressable } from './Toque';

/** Barra de tempo e os botões de tocar, voltar e avançar dez segundos. */
export function Tocador({ som, compacto }: { som: Som; compacto?: boolean }) {
  const [larg, setLarg] = useState(1);
  const [arrasta, setArrasta] = useState<number | null>(null);
  const x0 = useRef(0), g = compacto ? 64 : 88;
  const f = arrasta ?? (som.ms ? Math.min(1, som.pos / som.ms) : 0);
  const pulo = (s: number) => (
    <Pressable accessibilityRole="button" accessibilityLabel={s < 0 ? 'Voltar 10 segundos' : 'Avançar 10 segundos'} hitSlop={10} onPress={() => { Haptics.selectionAsync().catch(() => {}); som.ir(som.pos + s * 1000); }} style={({ pressed }) => ({ width: 52, height: 52, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
      {s < 0 ? <RotateCcw size={32} color={cor.texto} strokeWidth={2.4} /> : <RotateCw size={32} color={cor.texto} strokeWidth={2.4} />}
      <T style={{ position: 'absolute', fontFamily: fonte.b, fontSize: 10, lineHeight: 12, color: cor.texto }}>10</T>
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
        <View pointerEvents="none" style={{ height: 12, borderRadius: 6, backgroundColor: cor.desligado }}><View style={{ width: `${f * 100}%`, height: 12, borderRadius: 6, backgroundColor: cor.ambar }} /></View>
        <View pointerEvents="none" style={{ position: 'absolute', left: Math.max(0, Math.min(larg - 24, f * larg - 12)), width: 24, height: 24, borderRadius: 12, backgroundColor: cor.ambar, borderWidth: 4, borderColor: cor.texto }} />
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: compacto ? -8 : -10 }}><T v="mini" style={{ fontVariant: ['tabular-nums'] }}>{relogio(arrasta === null ? som.pos : arrasta * som.ms)}</T><T v="mini" style={{ fontVariant: ['tabular-nums'] }}>{relogio(som.ms)}</T></View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 26, marginTop: compacto ? -20 : 0 }}>
        {pulo(-10)}
        <Redondo rot={som.tocando ? 'Pausar' : 'Tocar'} tam={g} tipo="principal" onPress={() => { if (!som.pronto) return; if (som.tocando) som.pausar(); else som.tocar(); }}>
          {!som.pronto ? <ActivityIndicator color={cor.ambarTexto} /> : som.tocando ? <Pause size={g * 0.42} color={cor.ambarTexto} fill={cor.ambarTexto} /> : <Play size={g * 0.42} color={cor.ambarTexto} fill={cor.ambarTexto} strokeLinejoin="round" style={{ marginLeft: 4 }} />}
        </Redondo>
        {pulo(10)}
      </View>
    </View>
  );
}
