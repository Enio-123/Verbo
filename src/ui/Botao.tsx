import React, { useRef } from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { cor, fonte, raio } from '../theme';
import { T } from './Texto';
import { Pressable, PRESSA } from './Toque';

type Props = { titulo: string; onPress: () => void; tipo?: 'principal' | 'secundario' | 'certo' | 'errado' | 'fantasma'; desativado?: boolean; style?: StyleProp<ViewStyle> };

export function Botao({ titulo, onPress, tipo = 'principal', desativado, style }: Props) {
  const fundo = desativado ? 'rgba(255,255,255,0.08)' : tipo === 'principal' ? cor.ambar : tipo === 'certo' ? cor.certo : tipo === 'errado' ? cor.errado : tipo === 'secundario' ? cor.materialForte : 'transparent';
  const ultimo = useRef(-PRESSA); // toque duplo não vale por dois: o botão pode já ter virado outra coisa
  const texto = desativado ? cor.fraco : tipo === 'secundario' || tipo === 'fantasma' ? cor.texto : cor.ambarTexto;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!desativado }}
      disabled={desativado}
      onPress={() => { const t = performance.now(); if (t - ultimo.current < PRESSA) return; ultimo.current = t; Haptics.selectionAsync().catch(() => {}); onPress(); }}
      style={({ pressed }) => [{ minHeight: 54, borderRadius: raio.total, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22, backgroundColor: fundo, opacity: pressed ? 0.85 : 1, borderWidth: tipo === 'secundario' ? 1 : 0, borderColor: cor.linha }, style]}
    >
      <T tela style={{ fontFamily: fonte.b, fontSize: 16, color: texto, textAlign: 'center' }}>{titulo}</T>
    </Pressable>
  );
}
