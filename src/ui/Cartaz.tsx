import React from 'react';
import { View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { cor, fonte, peca, pecaCheia } from '../theme';
import { T } from './Texto';
import { frases } from '../motor/texto';
import { Pressable } from './Toque';

/** O cartão grande, cheio da cor da língua, com o convite principal da tela. */
export function Cartaz({ titulo, sub, onPress, fechado, children }: { titulo: string; sub: string; onPress: () => void; fechado?: boolean; /** o desenho da direita */ children?: React.ReactNode }) {
  const letra = fechado ? cor.mudo : cor.marcaTexto;
  return (
    <Pressable massa={0.965} accessibilityRole="button" accessibilityLabel={frases(titulo, sub)} disabled={fechado} onPress={() => { Haptics.selectionAsync().catch(() => {}); onPress(); }} style={[fechado ? peca({ fundo: cor.trancado, raio: 30 }) : pecaCheia({ raio: 30 }), { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 104, paddingLeft: 20, paddingRight: 12, paddingVertical: 10 }]}>
      <View style={{ flex: 1, gap: 2 }}>
        <T style={{ fontFamily: fonte.b, fontSize: 20, lineHeight: 26, color: letra }}>{titulo}</T>
        <T tela style={{ fontFamily: fonte.s, fontSize: 14.5, lineHeight: 19, color: letra, opacity: 0.92 }}>{sub}</T>
      </View>
      <View style={{ opacity: fechado ? 0.4 : 1 }}>{children}</View>
    </Pressable>
  );
}
