import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { ingles, jeito } from '../lingua';
import { Ex } from '../motor/gerador';
import { analisar } from '../motor/lexico';
import { ordemVale, palavraPorPalavra, porqueMontar } from '../motor/porque';
import { tenta } from '../motor/tenta';
import { comAcento, normalizar, normalizarPt } from '../motor/texto';
import type { Papel } from '../metodo/tipos';
import { cor, fonte, raio } from '../theme';
import { Balao } from '../ui/Balao';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';
import { useRaioX } from '../ui/raioxCtx';
import { Ru } from '../ui/Ru';
import { falar, type Fala } from '../voz';
import { BotaoSom, Enunciado, Linha, PropsEx, tinta } from './comum';

const ALTO = 52, VAO = 10;

function Ficha({ texto, onPress, vazia, ru }: { texto: string; onPress?: () => void; vazia?: boolean; ru?: boolean }) {
  const raiox = useRaioX();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={comAcento(texto)}
      disabled={vazia || (!onPress && !ru)}
      delayLongPress={320}
      onLongPress={ru ? () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {}); raiox(texto); } : undefined}
      massa={onPress ? 0.93 : undefined}
      onPress={() => { Haptics.selectionAsync().catch(() => {}); if (onPress) onPress(); else falar(texto); }}
      style={[vazia ? { borderRadius: raio.p, backgroundColor: cor.desligado, opacity: 0.55 } : tinta(undefined, false, raio.p), { paddingHorizontal: 15, minHeight: ALTO, justifyContent: 'center' }]}
    >
      <T tela={false} style={{ fontFamily: fonte.s, fontSize: 18.5, lineHeight: 25, color: vazia ? 'transparent' : cor.texto }}>{comAcento(texto)}</T>
    </Pressable>
  );
}
/** Finais que esta frase treina, sem repetir. */
export const papeisDe = (ru: string) => [...new Set(analisar(ru).filter(t => t.papel && t.fim > 0).map(t => t.papel!))] as Papel[];

export function Montar({ ex, travado, onPronto }: PropsEx<Extract<Ex, { t: 'montar' }>>) {
  const [usadas, setUsadas] = useState<number[]>([]);
  const [linhas, setLinhas] = useState(2);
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
      if (ok) return { v: 'certo', certa: ex.aceitas[0], certaPt: ex.para === 'pt', notas: [{ id: ex.id, nota: 4 }], papeis };
      if (ex.para === 'ru') {
        if (ex.aceitas.some(a => ordemVale(fichas, a))) return { v: 'quase', certa: ex.aceitas[0], notas: [{ id: ex.id, nota: 4 }], titulo: 'Certo, em outra ordem', aviso: ingles() ? 'Em inglês só o "quando" pode mudar de lugar assim. O jeito mais comum é este.' : 'Em russo a ordem é mais livre, porque é o final que diz o papel de cada palavra. O jeito mais comum é este.', papeis };
        // explica pela frase aceita que mais se parece com a resposta
        const r = new Set(normalizar(resp).split(' ')), perto = [...ex.aceitas].sort((a, b) => normalizar(b).split(' ').filter(w => r.has(w)).length - normalizar(a).split(' ').filter(w => r.has(w)).length)[0];
        const p = tenta(() => porqueMontar(fichas, perto));
        return { v: 'errado', certa: perto, notas: [{ id: ex.id, nota: 1 }], porque: p?.texto, papeis: p?.papel ? [p.papel] : undefined };
      }
      return { v: 'errado', certa: ex.aceitas[0], certaPt: true, notas: [{ id: ex.id, nota: 1 }], porque: tenta(() => palavraPorPalavra(ex.ru)) };
    });
  }, [usadas]);

  return (
    <View>
      <Enunciado>{ex.para === 'ru' ? `Monte a frase em ${jeito().nome}` : 'Monte a frase em português'}</Enunciado>
      <Balao>
        <Linha style={{ alignItems: 'center' }}>
          {ex.audio ? <BotaoSom texto={ex.audio} tam={46} quem={quem} /> : null}
          {ex.para === 'pt' ? <Ru texto={ex.mostrar} tam={21} style={{ flex: 1 }} /> : <T tela={false} style={{ flex: 1, fontFamily: fonte.s, fontSize: 19, lineHeight: 26 }}>{ex.mostrar}</T>}
        </Linha>
      </Balao>
      {/* a resposta vai em cima de linhas de caderno */}
      <View onLayout={e => setLinhas(Math.max(2, Math.round((e.nativeEvent.layout.height + VAO) / (ALTO + VAO))))} style={{ minHeight: 2 * ALTO + VAO, flexDirection: 'row', flexWrap: 'wrap', gap: VAO, alignContent: 'flex-start' }}>
        {Array.from({ length: linhas }, (_, k) => <View key={`l${k}`} pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: (k + 1) * ALTO + k * VAO + 3, height: 2, borderRadius: 1, backgroundColor: cor.linha }} />)}
        {usadas.map((i, k) => (
          <Ficha key={k} texto={ex.fichas[i]} ru={ex.para === 'ru'} onPress={travado ? undefined : () => setUsadas(u => u.filter((_, j) => j !== k))} />
        ))}
      </View>
      <View style={{ marginTop: 26, flexDirection: 'row', flexWrap: 'wrap', gap: VAO, justifyContent: 'center' }}>
        {ex.fichas.map((f, i) => (
          <Ficha key={i} texto={f} ru={ex.para === 'ru'} vazia={usadas.includes(i)} onPress={travado ? undefined : () => { setUsadas(u => [...u, i]); if (ex.para === 'ru') falar(f); }} />
        ))}
      </View>
    </View>
  );
}
