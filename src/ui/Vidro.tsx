import React, { createContext, useContext, useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { GlassView, isLiquidGlassAvailable, isGlassEffectAPIAvailable } from 'expo-glass-effect';
import { cor } from '../theme';

// Vidro só na camada de navegação e controles (regra da Apple para Liquid Glass).
// iOS 26+: GlassView nativo. Android 12+: desfoque real com BlurTargetView. Web: backdrop-filter.
export const AlvoDesfoque = createContext<React.RefObject<React.ComponentRef<typeof View> | null> | null>(null);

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
      <BlurView
        intensity={60}
        tint="systemChromeMaterialDark"
        blurMethod="dimezisBlurViewSdk31Plus"
        blurTarget={alvo ?? undefined}
        blurReductionFactor={3}
        style={StyleSheet.absoluteFill}
      />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: tom ?? 'rgba(30,26,22,0.35)', borderRadius: raio, borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.18)' }]} />
      {children}
    </View>
  );
}
