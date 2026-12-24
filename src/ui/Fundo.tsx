import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Stop, Rect } from 'react-native-svg';
import { cor } from '../theme';

// Fundo escuro com duas manchas de luz suaves. Dá ao vidro algo para refratar.
export function Fundo() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={[StyleSheet.absoluteFill, { backgroundColor: cor.fundo }]} />
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="a" cx="85%" cy="8%" r="60%">
            <Stop offset="0" stopColor="#FFB020" stopOpacity="0.12" />
            <Stop offset="1" stopColor="#FFB020" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#a)" />
      </Svg>
    </View>
  );
}
