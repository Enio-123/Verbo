import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ex } from '../motor/gerador';
import { normalizar, normalizarPt } from '../motor/texto';
import { cor, fonte, raio } from '../theme';
import { T } from '../ui/Texto';
import { falar } from '../voz';
import { BotaoSom, Enunciado, Linha, PropsEx } from './comum';

function Ficha({ texto, onPress, vazia }: { texto: string; onPress?: () => void; vazia?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={texto}
      disabled={vazia || !onPress}
      onPress={() => { Haptics.selectionAsync().catch(() => {}); onPress?.(); }}
      style={({ pressed }) => ({ paddingHorizontal: 14, paddingVertical: 10, minHeight: 44, justifyContent: 'center', borderRadius: raio.p, borderWidth: 1, borderColor: vazia ? 'transparent' : cor.linha, backgroundColor: vazia ? 'rgba(255,255,255,0.04)' : cor.materialForte, opacity: pressed ? 0.8 : 1 })}
    >
      <T style={{ fontFamily: fonte.m, fontSize: 18, color: vazia ? 'transparent' : cor.texto }}>{texto}</T>
    </Pressable>
  );
}

export function Montar({ ex, travado, onPronto }: PropsEx<Extract<Ex, { t: 'montar' }>>) {
  const [usadas, setUsadas] = useState<number[]>([]);
  useEffect(() => { if (ex.audio) setTimeout(() => falar(ex.audio!), 250); }, [ex]);
  useEffect(() => {
    const resp = usadas.map(i => ex.fichas[i]).join(' ');
    onPronto(usadas.length === 0 ? null : () => {
      const n = ex.para === 'ru' ? normalizar : normalizarPt;
      const ok = ex.aceitas.some(a => n(a) === n(resp));
      return { v: ok ? 'certo' : 'errado', certa: ex.aceitas[0], notas: [{ id: ex.id, nota: ok ? 4 : 1 }] };
    });
  }, [usadas]);

  return (
    <View>
      <Enunciado>{ex.para === 'ru' ? 'Monte a frase em russo' : 'Monte a frase em português'}</Enunciado>
      <Linha style={{ marginBottom: 18, alignItems: 'flex-start' }}>
        {ex.audio ? <BotaoSom texto={ex.audio} tam={52} /> : null}
        <T v={ex.para === 'pt' ? 'ru' : 'sub'} style={{ flex: 1, fontFamily: fonte.m }}>{ex.mostrar}</T>
      </Linha>
      <View style={{ minHeight: 120, borderTopWidth: 1, borderBottomWidth: 1, borderColor: cor.linha, paddingVertical: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignContent: 'flex-start' }}>
        {usadas.map((i, k) => (
          <Ficha key={k} texto={ex.fichas[i]} onPress={travado ? undefined : () => setUsadas(u => u.filter((_, j) => j !== k))} />
        ))}
      </View>
      <View style={{ marginTop: 22, flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        {ex.fichas.map((f, i) => (
          <Ficha key={i} texto={f} vazia={usadas.includes(i)} onPress={travado ? undefined : () => { setUsadas(u => [...u, i]); if (ex.para === 'ru') falar(f); }} />
        ))}
      </View>
    </View>
  );
}
