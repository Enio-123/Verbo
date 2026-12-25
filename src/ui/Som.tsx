import React from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';
import { cor } from '../theme';
import { Redondo } from './Redondo';
import { Glifo } from './Simbolo';

/** O alto-falante do app: toca o que `onPress` mandar. */
export const Som = ({ rot = 'Ouvir', tam = 54, disabled, tocando, onPress, style }: { rot?: string; tam?: number; disabled?: boolean; tocando?: boolean; onPress: () => void; style?: StyleProp<ViewStyle> }) => (
  <Redondo rot={rot} tam={tam} tipo="principal" disabled={disabled} onPress={onPress} style={[{ borderRadius: Math.round(tam * 0.36) }, style]}><Glifo nome="som" tam={tam * 0.48} cor={tocando ? cor.destaque : disabled ? cor.fraco : cor.marcaTexto} /></Redondo>
);
