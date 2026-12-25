import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ex } from '../motor/gerador';
import { analisar } from '../motor/lexico';
import { ordemVale, palavraPorPalavra, porqueMontar } from '../motor/porque';
import { tenta } from '../motor/tenta';
import { comAcento, normalizar, normalizarPt } from '../motor/texto';
import type { Papel } from '../metodo/tipos';
import { cor, fonte, raio } from '../theme';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';
import { useRaioX } from '../ui/raioxCtx';
import { Ru } from '../ui/Ru';
import { falar, type Fala } from '../voz';
import { BotaoSom, Enunciado, Linha, PropsEx } from './comum';

function Ficha({ texto, onPress, vazia, ru }: { texto: string; onPress?: () => void; vazia?: boolean; ru?: boolean }) {
  const raiox = useRaioX();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={comAcento(texto)}
      disabled={vazia || (!onPress && !ru)}
      delayLongPress={320}
      onLongPress={ru ? () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {}); raiox(texto); } : undefined}
      onPress={() => { Haptics.selectionAsync().catch(() => {}); if (onPress) onPress(); else falar(texto); }}
      style={({ pressed }) => ({ paddingHorizontal: 14, paddingVertical: 10, minHeight: 44, justifyContent: 'center', borderRadius: raio.p, borderWidth: 1, borderColor: vazia ? 'transparent' : cor.linha, backgroundColor: vazia ? 'rgba(255,255,255,0.04)' : cor.materialForte, opacity: pressed ? 0.8 : 1 })}
    >
      <T tela={false} style={{ fontFamily: fonte.m, fontSize: 18, color: vazia ? 'transparent' : cor.texto }}>{comAcento(texto)}</T>
    </Pressable>
  );
}
/** Finais que esta frase treina, sem repetir. */
export const papeisDe = (ru: string) => [...new Set(analisar(ru).filter(t => t.papel && t.fim > 0).map(t => t.papel!))] as Papel[];

export function Montar({ ex, travado, onPronto }: PropsEx<Extract<Ex, { t: 'montar' }>>) {
  const [usadas, setUsadas] = useState<number[]>([]);
  const quem = ex.voz as Fala['quem'];
  useEffect(() => {
    if (!ex.audio) return;
    const t = setTimeout(() => falar(ex.audio!, { quem }), 250);
    return () => clearTimeout(t);
  }, [ex]);
  useEffect(() => {
    onPronto(usadas.length === 0 ? null : () => {
      const fichas = usadas.map(i => ex.fichas[i]), resp = fichas.join(' '), n = ex.para === 'ru' ? normalizar : normalizarPt;
      const ok = ex.aceitas.some(a => n(a) === n(resp)), papeis = ex.para === 'ru' ? papeisDe(ex.ru) : undefined;
      if (ok) return { v: 'certo', certa: ex.aceitas[0], notas: [{ id: ex.id, nota: 4 }], papeis };
      if (ex.para === 'ru') {
        if (ex.aceitas.some(a => ordemVale(fichas, a))) return { v: 'quase', certa: ex.aceitas[0], notas: [{ id: ex.id, nota: 4 }], titulo: 'Certo, em outra ordem', aviso: 'Em russo a ordem é mais livre, porque é o final que diz o papel de cada palavra. O jeito mais comum é este.', papeis };
        // explica pela frase aceita que mais se parece com a resposta
        const r = new Set(normalizar(resp).split(' ')), perto = [...ex.aceitas].sort((a, b) => normalizar(b).split(' ').filter(w => r.has(w)).length - normalizar(a).split(' ').filter(w => r.has(w)).length)[0];
        const p = tenta(() => porqueMontar(fichas, perto));
        return { v: 'errado', certa: perto, notas: [{ id: ex.id, nota: 1 }], porque: p?.texto, papeis: p?.papel ? [p.papel] : undefined };
      }
      return { v: 'errado', certa: ex.aceitas[0], notas: [{ id: ex.id, nota: 1 }], porque: tenta(() => palavraPorPalavra(ex.ru)) };
    });
  }, [usadas]);

  return (
    <View>
      <Enunciado>{ex.para === 'ru' ? 'Monte a frase em russo' : 'Monte a frase em português'}</Enunciado>
      <Linha style={{ marginBottom: 18, alignItems: 'flex-start' }}>
        {ex.audio ? <BotaoSom texto={ex.audio} tam={52} quem={quem} /> : null}
        {ex.para === 'pt' ? <Ru texto={ex.mostrar} style={{ flex: 1 }} /> : <T tela={false} v="sub" style={{ flex: 1, fontFamily: fonte.m }}>{ex.mostrar}</T>}
      </Linha>
      <View style={{ minHeight: 120, borderTopWidth: 1, borderBottomWidth: 1, borderColor: cor.linha, paddingVertical: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignContent: 'flex-start' }}>
        {usadas.map((i, k) => (
          <Ficha key={k} texto={ex.fichas[i]} ru={ex.para === 'ru'} onPress={travado ? undefined : () => setUsadas(u => u.filter((_, j) => j !== k))} />
        ))}
      </View>
      <View style={{ marginTop: 22, flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        {ex.fichas.map((f, i) => (
          <Ficha key={i} texto={f} ru={ex.para === 'ru'} vazia={usadas.includes(i)} onPress={travado ? undefined : () => { setUsadas(u => [...u, i]); if (ex.para === 'ru') falar(f); }} />
        ))}
      </View>
    </View>
  );
}
