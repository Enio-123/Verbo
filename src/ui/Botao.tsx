import React, { useRef } from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { cor, fonte, peca, pecaCheia } from '../theme';
import { T } from './Texto';
import { Pressable, PRESSA } from './Toque';

type Tipo = 'principal' | 'secundario' | 'certo' | 'quase' | 'errado' | 'fantasma';
type Props = { titulo: string; onPress: () => void; tipo?: Tipo; desativado?: boolean; style?: StyleProp<ViewStyle>; /** desenho na frente do nome */ icone?: React.ReactNode; baixo?: boolean };
/** cara e letra de cada tipo de botão */
const caras = (): Record<Tipo, [string, string]> => ({
  principal: [cor.marca, cor.marcaTexto],
  certo: [cor.certo, cor.certoTexto],
  quase: [cor.quase, cor.quaseTexto],
  errado: [cor.errado, cor.erradoTexto],
  secundario: [cor.cartao, cor.texto],
  fantasma: ['transparent', cor.destaque],
});

/** Botão estufado, que amassa no toque. */
export function Botao({ titulo, onPress, tipo = 'principal', desativado, style, icone, baixo }: Props) {
  const ultimo = useRef(-PRESSA); // toque duplo não vale por dois: o botão pode já ter virado outra coisa
  const [cara, letra] = desativado ? [cor.desligado, cor.fraco] : caras()[tipo], r = baixo ? 22 : 28;
  return (
    <Pressable
      massa={0.955}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!desativado }}
      disabled={desativado}
      onPress={() => { const t = performance.now(); if (t - ultimo.current < PRESSA) return; ultimo.current = t; Haptics.selectionAsync().catch(() => {}); onPress(); }}
      style={[tipo === 'fantasma' ? { borderRadius: r } : desativado || tipo === 'secundario' ? peca({ fundo: cara, raio: r }) : pecaCheia({ fundo: cara, raio: r }), { minHeight: baixo ? 44 : 56, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: baixo ? 18 : 24, paddingVertical: 8 }, style]}
    >
      {icone}
      <T tela style={{ flexShrink: 1, fontFamily: fonte.b, fontSize: baixo ? 16 : 18, lineHeight: baixo ? 21 : 24, color: letra, textAlign: 'center' }}>{titulo}</T>
    </Pressable>
  );
}
