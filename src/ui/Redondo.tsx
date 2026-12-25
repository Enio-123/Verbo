import React from 'react';
import { StyleProp, ViewStyle, type PressableProps } from 'react-native';
import * as Haptics from 'expo-haptics';
import { anel, cor, mistura, peca, pecaCheia } from '../theme';
import { Pressable } from './Toque';

type Tipo = 'principal' | 'claro' | 'ligado' | 'certo' | 'errado' | 'parado';
const caras = (r: number): Record<Tipo, ViewStyle> => ({
  principal: pecaCheia({ raio: r }),
  claro: peca({ raio: r }),
  ligado: { ...peca({ fundo: mistura(cor.marca, cor.cartao, 0.22), raio: r }), ...anel(cor.marca) },
  certo: pecaCheia({ fundo: cor.certo, raio: r }),
  errado: pecaCheia({ fundo: cor.errado, raio: r }),
  parado: peca({ fundo: cor.desligado, raio: r }),
});
/** Botão redondo de um desenho só, estufado como os outros. */
export function Redondo({ rot, tam = 54, tipo = 'claro', onPress, children, style, ...p }: { rot: string; tam?: number; tipo?: Tipo; onPress: () => void; children: React.ReactNode; style?: StyleProp<ViewStyle> } & Omit<PressableProps, 'onPress' | 'children' | 'style'>) {
  return (
    <Pressable massa={0.93} accessibilityRole="button" accessibilityLabel={rot} {...p} onPress={() => { Haptics.selectionAsync().catch(() => {}); onPress(); }} style={[caras(tam / 2)[p.disabled ? 'parado' : tipo], { width: tam, height: tam, alignItems: 'center', justifyContent: 'center' }, style]}>
      {children}
    </Pressable>
  );
}
