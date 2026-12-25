import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft, X } from 'lucide-react-native';
import { useSaida } from '../nav';
import { usePosicao } from './posicao';
import { cor, fonte, raio } from '../theme';
import { Fundo } from './Fundo';
import { T } from './Texto';
import { Base, Topo } from './Topo';
import { Pressable } from './Toque';
import { ComVidro, Vidro } from './Vidro';

export function Barra({ valor }: { valor: number }) {
  const v = useRef(new Animated.Value(valor)).current;
  useEffect(() => { Animated.timing(v, { toValue: valor, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: false }).start(); }, [valor]);
  return (
    <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(valor * 100) }} style={{ flex: 1, height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.12)', overflow: 'hidden' }}>
      <Animated.View style={{ width: v.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }), height: '100%', backgroundColor: cor.ambar, borderRadius: 5 }} />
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
export const TOM = { certo: 'rgba(20,66,45,0.72)', quase: 'rgba(84,66,20,0.72)', errado: 'rgba(88,34,28,0.72)' };

/** Moldura das atividades: barra de vidro em cima, conteúdo rolando e botões de vidro embaixo. */
export function Quadro({ titulo, sair, fechar, progresso, direita, rodape, tomRodape, children, rola = true, rolagem, chaveTopo, semMargem, segueFim, guarda }: Props) {
  const ins = useSafeAreaInsets(), [alt, setAlt] = useState(0), dentro = useRef<Rolagem>(null), sv = rolagem ?? dentro;
  useSaida(sair);
  const posicao = usePosicao(guarda ? titulo : undefined, sv);
  useEffect(() => { sv.current?.scrollTo({ y: 0, animated: false }); }, [chaveTopo]);
  const topo = ins.top + 84, baixo = (rodape ? alt : 0) + ins.bottom + 28, Voltar = fechar ? X : ChevronLeft, lado = semMargem ? 0 : 20;
  return (
    <ComVidro
      barras={
        <>
          <Vidro raio={raio.total} style={{ position: 'absolute', top: ins.top + 10, left: 16, right: 16, height: 56, flexDirection: 'row', alignItems: 'center', paddingLeft: 6, paddingRight: 18, gap: 8 }}>
            <Pressable accessibilityRole="button" accessibilityLabel={fechar ? 'Sair' : 'Voltar'} onPress={sair} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
              <Voltar size={25} color={cor.mudo} />
            </Pressable>
            {progresso === undefined ? <T tela numberOfLines={1} style={{ flex: 1, fontFamily: fonte.s, fontSize: 17 }}>{titulo}</T> : <Barra valor={progresso} />}
            {direita}
          </Vidro>
          {rodape ? (
            <View onLayout={e => setAlt(e.nativeEvent.layout.height)} style={{ position: 'absolute', left: 16, right: 16, bottom: ins.bottom + 12 }}>
              <Vidro raio={raio.g} tom={tomRodape} style={{ padding: 12 }}>{rodape}</Vidro>
            </View>
          ) : null}
        </>
      }
    >
      <Fundo />
      {rola ? (
        <ScrollView ref={sv} onContentSizeChange={segueFim ? () => sv.current?.scrollToEnd({ animated: true }) : undefined} {...posicao} contentContainerStyle={{ paddingTop: topo, paddingHorizontal: lado, paddingBottom: baixo }} keyboardShouldPersistTaps="handled">{children}</ScrollView>
      ) : (
        <View style={{ flex: 1, paddingTop: topo, paddingHorizontal: lado, paddingBottom: baixo }}>{children}</View>
      )}
      {rola ? <><Topo barra={ins.top + 10} /><Base margem={ins.bottom} /></> : null}
    </ComVidro>
  );
}
