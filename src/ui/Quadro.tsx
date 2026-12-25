import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import { useSaida } from '../nav';
import { usePosicao } from './posicao';
import { cor, fonte } from '../theme';
import { Glifo } from './Simbolo';
import { T } from './Texto';
import { Pressable } from './Toque';

/** Barra grossa com um brilho em cima, que enche devagar. */
export function Barra({ valor, alto = 17, tom }: { valor: number; alto?: number; tom?: string }) {
  const v = useRef(new Animated.Value(valor)).current;
  useEffect(() => { Animated.timing(v, { toValue: valor, duration: 320, easing: Easing.out(Easing.quad), useNativeDriver: false }).start(); }, [valor]);
  return (
    <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(valor * 100) }} style={{ flex: 1, height: alto, borderRadius: alto / 2, backgroundColor: cor.desligado, overflow: 'hidden' }}>
      <Animated.View style={{ width: v.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }), minWidth: valor > 0 ? alto : 0, height: '100%', backgroundColor: tom ?? cor.ambar, borderRadius: alto / 2 }}>
        {valor > 0 ? <View style={{ position: 'absolute', left: alto / 2, right: alto / 2, top: alto * 0.24, height: alto * 0.26, borderRadius: alto, backgroundColor: 'rgba(255,255,255,0.38)' }} /> : null}
      </Animated.View>
    </View>
  );
}

export type Rolagem = React.ComponentRef<typeof ScrollView>;
type Props = {
  titulo?: string; sair: () => void; fechar?: boolean; progresso?: number; direita?: React.ReactNode;
  rodape?: React.ReactNode; tomRodape?: string; children: React.ReactNode;
  /** false: o conteúdo ocupa a tela toda, sem rolar (câmera, tabuleiro, escrever com o dedo). */
  rola?: boolean; rolagem?: React.RefObject<Rolagem | null>; chaveTopo?: string | number; semMargem?: boolean;
  /** Conversa: a tela acompanha a última fala. */
  segueFim?: boolean;
  /** Lista: na volta, abre onde a pessoa estava. */
  guarda?: boolean;
};
/** Fundo do rodapé depois de responder. */
export const TOM = { get certo() { return cor.certoFundo; }, get quase() { return cor.quaseFundo; }, get errado() { return cor.erradoFundo; } };
export const ALTO_BARRA = 56;

/** Moldura das atividades: barra em cima, conteúdo rolando e os botões embaixo. Depois da resposta, o rodapé vira uma folha colorida. */
export function Quadro({ titulo, sair, fechar, progresso, direita, rodape, tomRodape, children, rola = true, rolagem, chaveTopo, semMargem, segueFim, guarda }: Props) {
  const ins = useSafeAreaInsets(), [alt, setAlt] = useState(0), dentro = useRef<Rolagem>(null), sv = rolagem ?? dentro;
  useSaida(sair);
  const posicao = usePosicao(guarda ? titulo : undefined, sv);
  useEffect(() => { sv.current?.scrollTo({ y: 0, animated: false }); }, [chaveTopo]);
  const baixo = rodape ? alt + 16 : ins.bottom + 24, lado = semMargem ? 0 : 18;
  return (
    <View style={{ flex: 1, backgroundColor: cor.fundo }}>
      <View style={{ paddingTop: ins.top, zIndex: 2, backgroundColor: cor.fundo, borderBottomWidth: progresso === undefined ? 2 : 0, borderColor: cor.linha }}>
        <View style={{ height: ALTO_BARRA, flexDirection: 'row', alignItems: 'center', paddingLeft: 6, paddingRight: 18, gap: 8 }}>
          <Pressable accessibilityRole="button" accessibilityLabel={fechar ? 'Sair' : 'Voltar'} onPress={sair} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
            {fechar ? <Glifo nome="xis" cor={cor.mudo} tam={26} /> : <ChevronLeft size={30} color={cor.mudo} strokeWidth={3} />}
          </Pressable>
          {progresso === undefined ? <T tela numberOfLines={1} style={{ flex: 1, fontFamily: fonte.b, fontSize: 20, lineHeight: 27 }}>{titulo}</T> : <Barra valor={progresso} />}
          {direita}
        </View>
      </View>
      <View style={{ flex: 1 }}>
        {rola ? (
          <ScrollView ref={sv} onContentSizeChange={segueFim ? () => sv.current?.scrollToEnd({ animated: true }) : undefined} {...posicao} contentContainerStyle={{ paddingTop: 16, paddingHorizontal: lado, paddingBottom: baixo }} keyboardShouldPersistTaps="handled">{children}</ScrollView>
        ) : (
          <View style={{ flex: 1, paddingTop: semMargem ? 0 : 16, paddingHorizontal: lado, paddingBottom: baixo }}>{children}</View>
        )}
        {rodape ? (
          <View onLayout={e => setAlt(e.nativeEvent.layout.height)} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 18, paddingTop: 14, paddingBottom: ins.bottom + 14, backgroundColor: tomRodape ?? cor.fundo, borderTopLeftRadius: tomRodape ? 26 : 0, borderTopRightRadius: tomRodape ? 26 : 0, borderTopWidth: tomRodape ? 0 : 2, borderColor: cor.linha }}>{rodape}</View>
        ) : null}
      </View>
    </View>
  );
}
