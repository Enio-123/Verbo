import React from 'react';
import { Modal, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cor, raio, peca } from '../theme';
import { Pressable } from './Toque';

/** Folha que sobe de baixo. Toque fora ou no botão voltar do celular para fechar. */
export function Folha({ aberta, fechar, chave, children }: { aberta: boolean; fechar: () => void; /** quando muda, a folha volta pro topo */ chave?: string; children: React.ReactNode }) {
  const ins = useSafeAreaInsets();
  return (
    <Modal visible={aberta} transparent animationType="slide" onRequestClose={fechar} statusBarTranslucent navigationBarTranslucent>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable accessibilityLabel="Fechar" onPress={fechar} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: cor.veu }} />
        <View style={{ maxHeight: '86%', borderTopLeftRadius: 30, borderTopRightRadius: 30, backgroundColor: cor.fundo2, borderTopWidth: 2, borderColor: cor.borda }}>
          <View style={{ alignSelf: 'center', width: 48, height: 6, borderRadius: 3, backgroundColor: cor.borda, marginTop: 12 }} />
          <ScrollView key={chave} contentContainerStyle={{ padding: 22, paddingTop: 16, paddingBottom: ins.bottom + 24, gap: 16 }}>{children}</ScrollView>
        </View>
      </View>
    </Modal>
  );
}
/** O cartão mais usado dentro das telas e das folhas. */
export const caixa = () => ({ ...peca({ raio: raio.m }), padding: 16 }) as const;
