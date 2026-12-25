import React from 'react';
import { Modal, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cor, raio } from '../theme';
import { Pressable } from './Toque';

/** Folha que sobe de baixo. Toque fora ou no botão voltar do celular para fechar. */
export function Folha({ aberta, fechar, chave, children }: { aberta: boolean; fechar: () => void; /** quando muda, a folha volta pro topo */ chave?: string; children: React.ReactNode }) {
  const ins = useSafeAreaInsets();
  return (
    <Modal visible={aberta} transparent animationType="slide" onRequestClose={fechar} statusBarTranslucent navigationBarTranslucent>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable accessibilityLabel="Fechar" onPress={fechar} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)' }} />
        <View style={{ maxHeight: '86%', borderTopLeftRadius: raio.g + 4, borderTopRightRadius: raio.g + 4, backgroundColor: '#1B1815', borderTopWidth: 1, borderColor: 'rgba(255,255,255,0.16)' }}>
          <View style={{ alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.22)', marginTop: 10 }} />
          <ScrollView key={chave} contentContainerStyle={{ padding: 22, paddingTop: 16, paddingBottom: ins.bottom + 24, gap: 16 }}>{children}</ScrollView>
        </View>
      </View>
    </Modal>
  );
}
export const caixa = { padding: 16, borderRadius: raio.m, backgroundColor: cor.material, borderWidth: 1, borderColor: cor.linha } as const;
