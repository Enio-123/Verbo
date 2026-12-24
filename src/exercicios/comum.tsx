import React from 'react';
import { Pressable, View, ViewStyle } from 'react-native';
import { Volume2, Snail } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { cor, fonte, raio } from '../theme';
import { T } from '../ui/Texto';
import { falar } from '../voz';
import { Veredito } from '../motor/texto';

export type Resultado = { v: Veredito; certa: string; notas: { id: string; nota: number }[]; aviso?: string };
export type PropsEx<E> = { ex: E; travado: boolean; onPronto: (f: (() => Resultado) | null) => void; onAuto: (r: Resultado) => void; onPular: () => void };

export function Cartao({ selecionado, estado, onPress, children, style, rotulo }: { selecionado?: boolean; estado?: 'certo' | 'errado' | 'apagado'; onPress?: () => void; children: React.ReactNode; style?: ViewStyle; rotulo?: string }) {
  const borda = estado === 'certo' ? cor.certo : estado === 'errado' ? cor.errado : selecionado ? cor.ambar : cor.linha;
  const fundo = estado === 'certo' ? cor.certoFundo : estado === 'errado' ? cor.erradoFundo : selecionado ? 'rgba(255,176,32,0.12)' : cor.material;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityState={{ selected: !!selecionado, disabled: estado === 'apagado' }}
      disabled={estado === 'apagado' || !onPress}
      onPress={() => { Haptics.selectionAsync().catch(() => {}); onPress?.(); }}
      style={({ pressed }) => [{ borderRadius: raio.m, borderWidth: selecionado || estado ? 1.5 : 1, borderColor: borda, backgroundColor: fundo, padding: 16, opacity: estado === 'apagado' ? 0.25 : pressed ? 0.8 : 1, minHeight: 56, justifyContent: 'center' }, style]}
    >
      {children}
    </Pressable>
  );
}

export function BotaoSom({ texto, tam = 64, lento }: { texto: string; tam?: number; lento?: boolean }) {
  const I = lento ? Snail : Volume2;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={lento ? 'Ouvir devagar' : 'Ouvir'}
      onPress={() => falar(texto, lento)}
      style={({ pressed }) => ({ width: tam, height: tam, borderRadius: tam >= 72 ? 24 : 16, backgroundColor: lento ? cor.materialForte : cor.ambar, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.8 : 1 })}
    >
      <I size={tam * 0.45} color={lento ? cor.texto : cor.ambarTexto} strokeWidth={2.2} />
    </Pressable>
  );
}

export function Enunciado({ children }: { children: React.ReactNode }) {
  return <T v="sub" style={{ marginBottom: 20, fontFamily: fonte.b, fontSize: 22 }}>{children}</T>;
}

export const Linha = ({ children, style }: { children: React.ReactNode; style?: ViewStyle }) => (
  <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 12 }, style]}>{children}</View>
);
