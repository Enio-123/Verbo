import React from 'react';
import { StyleProp, View, ViewStyle, type PressableProps } from 'react-native';
import * as Haptics from 'expo-haptics';
import { BEIRA, cor } from '../theme';
import { Pressable } from './Toque';

type Tipo = 'principal' | 'claro' | 'ligado' | 'certo' | 'errado' | 'parado';
const caras = (): Record<Tipo, [string, string]> => ({ principal: [cor.ambar, cor.ambarBeira], claro: [cor.cartao, cor.borda], ligado: [cor.ambarEscuro, cor.ambarBeira], certo: [cor.certo, cor.certoBeira], errado: [cor.errado, cor.erradoBeira], parado: [cor.desligado, cor.desligado] });
/** Botão redondo de um desenho só, com a beirada que afunda. */
export function Redondo({ rot, tam = 54, tipo = 'claro', onPress, children, style, ...p }: { rot: string; tam?: number; tipo?: Tipo; onPress: () => void; children: React.ReactNode; style?: StyleProp<ViewStyle> } & Omit<PressableProps, 'onPress' | 'children' | 'style'>) {
  const [cara, beira] = caras()[p.disabled ? 'parado' : tipo], b = tam >= 84 ? BEIRA + 3 : BEIRA, contorno = !p.disabled && (tipo === 'claro' || tipo === 'ligado');
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={rot} {...p} onPress={() => { Haptics.selectionAsync().catch(() => {}); onPress(); }} style={[{ width: tam, height: tam }, style]}>
      {({ pressed }) => (
        <>
          <View style={{ position: 'absolute', left: 0, right: 0, top: b, bottom: 0, borderRadius: tam, backgroundColor: beira }} />
          <View style={{ height: tam - b, borderRadius: tam, borderWidth: contorno ? 2 : 0, borderColor: beira, backgroundColor: cara, alignItems: 'center', justifyContent: 'center', transform: [{ translateY: pressed ? b : 0 }] }}>{children}</View>
        </>
      )}
    </Pressable>
  );
}
