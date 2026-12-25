import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { BlurTargetView, BlurView } from 'expo-blur';
import { GlassView, isLiquidGlassAvailable, isGlassEffectAPIAvailable } from 'expo-glass-effect';
import { cor } from '../theme';

// Vidro só na camada de navegação e controles (regra da Apple para Liquid Glass).
// iOS 26+: GlassView nativo. Android 12+: desfoque real com BlurTargetView. Web: backdrop-filter.
type Alvo = React.RefObject<React.ComponentRef<typeof View> | null>;
const AlvoDesfoque = createContext<Alvo | null>(null);

/**
 * O conteúdo passa por baixo e as barras de vidro ficam por cima, fora dele.
 * No Android, vidro dentro do que ele mesmo desfoca vira um laço sem fim no desenho e o app fecha.
 * Por isso quem está dentro do conteúdo não recebe alvo nenhum.
 */
export function ComVidro({ barras, children }: { barras: React.ReactNode; children: React.ReactNode }) {
  const alvo = useRef<React.ComponentRef<typeof View>>(null);
  return (
    <View style={{ flex: 1 }}>
      <BlurTargetView ref={alvo} style={{ flex: 1 }}>
        <AlvoDesfoque.Provider value={null}>{children}</AlvoDesfoque.Provider>
      </BlurTargetView>
      <AlvoDesfoque.Provider value={alvo}>{barras}</AlvoDesfoque.Provider>
    </View>
  );
}

// no Android o desfoque é mais leve que o do navegador: um véu um pouco mais fechado separa o que está por trás das palavras da barra
const VEU = Platform.OS === 'android' ? 'rgba(24,21,18,0.55)' : 'rgba(30,26,22,0.35)';
// antes do Android 12 o desfoque é lento: a barra fica quase fechada, sem desfocar nada
const SEM_DESFOQUE = Platform.OS === 'android' && Number(Platform.Version) < 31;
const nativo = Platform.OS === 'ios' && isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

function useReduzirTransparencia() {
  const [r, setR] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceTransparencyEnabled?.().then(setR).catch(() => {});
  }, []);
  return r;
}

type Props = { style?: StyleProp<ViewStyle>; children?: React.ReactNode; raio?: number; interativo?: boolean; tom?: string };

export function Vidro({ style, children, raio = 26, interativo, tom }: Props) {
  const alvo = useContext(AlvoDesfoque);
  const reduzir = useReduzirTransparencia();
  const base: ViewStyle = { borderRadius: raio, overflow: 'hidden' };

  if (reduzir) {
    return <View style={[base, { backgroundColor: cor.fundo2, borderWidth: 1, borderColor: cor.linha }, style]}>{children}</View>;
  }
  if (nativo) {
    return (
      <GlassView glassEffectStyle="regular" isInteractive={interativo} tintColor={tom} colorScheme="dark" style={[base, style]}>
        {children}
      </GlassView>
    );
  }
  return (
    <View style={[base, style]}>
      {SEM_DESFOQUE ? <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(16,14,12,0.88)' }]} /> : (
        <BlurView
          intensity={60}
          tint="systemChromeMaterialDark"
          blurMethod="dimezisBlurViewSdk31Plus"
          blurTarget={alvo ?? undefined}
          blurReductionFactor={1.8}
          style={StyleSheet.absoluteFill}
        />
      )}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: tom ?? VEU, borderRadius: raio, borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.18)' }]} />
      {children}
    </View>
  );
}
