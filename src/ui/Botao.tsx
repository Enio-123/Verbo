import React, { useRef } from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { BEIRA, cor, fonte } from '../theme';
import { T } from './Texto';
import { Pressable, PRESSA } from './Toque';

type Tipo = 'principal' | 'secundario' | 'certo' | 'quase' | 'errado' | 'fantasma';
type Props = { titulo: string; onPress: () => void; tipo?: Tipo; desativado?: boolean; style?: StyleProp<ViewStyle>; /** desenho na frente do nome */ icone?: React.ReactNode; baixo?: boolean };
/** cara, beirada e letra de cada tipo de botão */
const caras = (): Record<Tipo, [string, string, string]> => ({
  principal: [cor.ambar, cor.ambarBeira, cor.ambarTexto],
  certo: [cor.certo, cor.certoBeira, cor.certoTexto],
  quase: [cor.quase, cor.quaseBeira, cor.quaseTexto],
  errado: [cor.errado, cor.erradoBeira, cor.erradoTexto],
  secundario: [cor.cartao, cor.borda, cor.texto],
  fantasma: ['transparent', 'transparent', cor.destaque],
});

/** Botão grosso: a beirada aparece embaixo e some quando o dedo aperta. */
export function Botao({ titulo, onPress, tipo = 'principal', desativado, style, icone, baixo }: Props) {
  const ultimo = useRef(-PRESSA); // toque duplo não vale por dois: o botão pode já ter virado outra coisa
  const [cara, beira, letra] = desativado ? [cor.desligado, cor.desligado, cor.fraco] : caras()[tipo];
  const r = baixo ? 14 : 18, contorno = tipo === 'secundario' && !desativado, solto = desativado || tipo === 'fantasma';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!desativado }}
      disabled={desativado}
      onPress={() => { const t = performance.now(); if (t - ultimo.current < PRESSA) return; ultimo.current = t; Haptics.selectionAsync().catch(() => {}); onPress(); }}
      style={style}
    >
      {({ pressed }) => (
        <>
          {solto ? null : <View style={{ position: 'absolute', left: 0, right: 0, top: BEIRA + 6, bottom: 0, borderRadius: r, backgroundColor: beira }} />}
          <View style={{ minHeight: baixo ? 42 : 52, marginBottom: solto ? 0 : BEIRA, borderRadius: r, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: baixo ? 16 : 22, paddingVertical: 8, backgroundColor: cara, borderWidth: contorno ? 2 : 0, borderColor: cor.borda, opacity: tipo === 'fantasma' && pressed ? 0.6 : 1, transform: [{ translateY: pressed && !solto ? BEIRA : 0 }] }}>
            {icone}
            <T tela style={{ flexShrink: 1, fontFamily: fonte.b, fontSize: baixo ? 16 : 17, lineHeight: baixo ? 21 : 23, color: letra, textAlign: 'center' }}>{titulo}</T>
          </View>
        </>
      )}
    </Pressable>
  );
}
