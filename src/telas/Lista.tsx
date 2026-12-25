import React from 'react';
import { View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { aberta, ondeAbre } from '../motor/progresso';
import { comAcento } from '../motor/texto';
import { useEstado } from '../store';
import { cor, fonte, peca } from '../theme';
import { Glifo } from '../ui/Simbolo';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';

export type Linha = { id: string; desde?: string; titulo: string; sub?: string; /** o sub é a tradução do título: fica sempre em português */ traducao?: boolean; feito?: boolean; abrir: () => void; esquerda?: React.ReactNode; direita?: React.ReactNode; sempre?: boolean; /** o que falta pra abrir, quando não é uma parada da trilha */ fechado?: string };
/** A bolinha verde de quem já foi feito. */
export const Feito = ({ tam = 28 }: { tam?: number }) => <View style={{ width: tam, height: tam, borderRadius: tam / 2, backgroundColor: cor.certo, alignItems: 'center', justifyContent: 'center' }}><Glifo nome="certo" cor={cor.certoTexto} tam={tam * 0.68} /></View>;
/** Lista de atividades: o que ainda não abriu diz em que parada da trilha abre. */
export function Lista({ itens, titulo }: { itens: Linha[]; titulo?: string }) {
  const { estado } = useEstado();
  return (
    <View style={{ marginBottom: 24 }}>
      {titulo ? <T v="sub" style={{ marginBottom: 10 }}>{titulo}</T> : null}
      <View style={{ ...peca(), overflow: 'hidden' }}>
        {itens.map((i, k) => {
          const ok = !i.fechado && (i.sempre || !i.desde || aberta(estado, i.desde)), sub = ok ? i.sub : i.fechado ?? ondeAbre(i.desde!);
          return (
            <Pressable key={i.id} accessibilityRole="button" accessibilityLabel={`${comAcento(i.titulo)}${i.feito ? ', feito' : ''}${sub ? `. ${sub}` : ''}`} disabled={!ok} onPress={() => { Haptics.selectionAsync().catch(() => {}); i.abrir(); }} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 13, paddingHorizontal: 15, paddingVertical: 13, minHeight: 72, borderTopWidth: k ? 2 : 0, borderColor: cor.linha, backgroundColor: pressed ? cor.cartao2 : 'transparent' })}>
              {i.esquerda ? <View style={{ opacity: ok ? 1 : 0.4 }}>{i.esquerda}</View> : null}
              <View style={{ flex: 1, gap: 2 }}><T tela style={{ fontFamily: fonte.s, fontSize: 17, lineHeight: 23, color: ok ? cor.texto : cor.mudo }}>{comAcento(i.titulo)}</T>{sub ? <T tela={!(ok && i.traducao)} v="mini">{sub}</T> : null}</View>
              {i.direita ?? (!ok ? <Glifo nome="cadeado" cor={cor.fraco} tam={20} /> : i.feito ? <Feito /> : <Glifo nome="vai" cor={cor.fraco} tam={24} />)}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
