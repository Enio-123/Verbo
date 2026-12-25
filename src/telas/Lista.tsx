import React from 'react';
import { View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Check, ChevronRight, Lock } from 'lucide-react-native';
import { aberta, ondeAbre } from '../motor/progresso';
import { comAcento } from '../motor/texto';
import { useEstado } from '../store';
import { cor, fonte, raio } from '../theme';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';

export type Linha = { id: string; desde?: string; titulo: string; sub?: string; /** o sub é a tradução do título: fica sempre em português */ traducao?: boolean; feito?: boolean; abrir: () => void; esquerda?: React.ReactNode; direita?: React.ReactNode; sempre?: boolean; /** o que falta pra abrir, quando não é uma parada da trilha */ fechado?: string };
/** Lista de atividades: o que ainda não abriu diz em que parada da trilha abre. */
export function Lista({ itens, titulo }: { itens: Linha[]; titulo?: string }) {
  const { estado } = useEstado();
  return (
    <View style={{ marginBottom: 20 }}>
      {titulo ? <T v="rotulo" style={{ color: cor.mudo, marginBottom: 8, marginLeft: 4 }}>{titulo}</T> : null}
      <View style={{ borderRadius: raio.g, backgroundColor: cor.material, borderWidth: 1, borderColor: cor.linha, overflow: 'hidden' }}>
        {itens.map((i, k) => {
          const ok = !i.fechado && (i.sempre || !i.desde || aberta(estado, i.desde)), sub = ok ? i.sub : i.fechado ?? ondeAbre(i.desde!);
          return (
            <Pressable key={i.id} accessibilityRole="button" accessibilityLabel={`${comAcento(i.titulo)}${i.feito ? ', feito' : ''}${sub ? `. ${sub}` : ''}`} disabled={!ok} onPress={() => { Haptics.selectionAsync().catch(() => {}); i.abrir(); }} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14, minHeight: 68, borderTopWidth: k ? 1 : 0, borderColor: cor.linha, backgroundColor: pressed ? 'rgba(255,255,255,0.05)' : 'transparent' })}>
              {i.esquerda ? <View style={{ opacity: ok ? 1 : 0.4 }}>{i.esquerda}</View> : null}
              <View style={{ flex: 1, gap: 2 }}><T tela style={{ fontFamily: fonte.s, fontSize: 17, lineHeight: 23, color: ok ? cor.texto : cor.mudo }}>{comAcento(i.titulo)}</T>{sub ? <T tela={!(ok && i.traducao)} v="mini">{sub}</T> : null}</View>
              {i.direita ?? (!ok ? <Lock size={18} color={cor.mudo} /> : i.feito ? <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: cor.ambar, alignItems: 'center', justifyContent: 'center' }}><Check size={16} color={cor.ambarTexto} strokeWidth={3} /></View> : <ChevronRight size={20} color={cor.fraco} />)}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
