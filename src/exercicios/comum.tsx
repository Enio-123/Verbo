import React from 'react';
import { View, ViewStyle } from 'react-native';
import { Volume2, Snail } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { cor, fonte, raio } from '../theme';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';
import { falar, type Fala } from '../voz';
import type { Papel } from '../metodo/tipos';
import { Veredito } from '../motor/texto';
import { useRaioX } from '../ui/raioxCtx';
import type { Marca } from '../ui/Ru';

export type Resultado = {
  v: Veredito;
  certa: string; // frase ou palavra certa, com a marca da força (`)
  notas: { id: string; nota: number }[];
  titulo?: string; // no lugar de "Isso!" ou "Por que não é essa"
  aviso?: string;
  porque?: string; // o motivo, em português
  ponte?: string; // "Você já faz isso em português."
  papeis?: Papel[]; // finais que esta resposta treinou (a cor some conforme acerta)
  regra?: { unidade: string; tipo: 'decifrar' | 'inedita'; item?: string };
  fala?: { ru: string; pt: string; dito: string; porque: string }; // erro de fala, vira lição amanhã
  marcas?: (Marca | undefined)[]; // cor de cada palavra falada
  esconderCerta?: boolean;
};
export type PropsEx<E> = { ex: E; travado: boolean; onPronto: (f: (() => Resultado | null) | null) => void; onAuto: (r: Resultado) => void; onPular: () => void };

/** Borda e fundo de uma ficha: marcada, certa ou errada. */
export const tinta = (estado?: 'certo' | 'errado', marcada?: boolean) => ({
  borderWidth: estado || marcada ? 1.5 : 1,
  borderColor: estado === 'certo' ? cor.certo : estado === 'errado' ? cor.errado : marcada ? cor.ambar : cor.linha,
  backgroundColor: estado === 'certo' ? cor.certoFundo : estado === 'errado' ? cor.erradoFundo : marcada ? 'rgba(255,176,32,0.12)' : cor.materialForte,
});
export function Cartao({ selecionado, estado, onPress, children, style, rotulo, raiox }: { raiox?: string; selecionado?: boolean; estado?: 'certo' | 'errado' | 'apagado'; onPress?: () => void; children: React.ReactNode; style?: ViewStyle; rotulo?: string }) {
  const borda = estado === 'certo' ? cor.certo : estado === 'errado' ? cor.errado : selecionado ? cor.ambar : cor.linha;
  const fundo = estado === 'certo' ? cor.certoFundo : estado === 'errado' ? cor.erradoFundo : selecionado ? 'rgba(255,176,32,0.12)' : cor.material;
  const abrirRaioX = useRaioX();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityState={{ selected: !!selecionado, disabled: estado === 'apagado' }}
      disabled={estado === 'apagado' || (!onPress && !raiox)}
      delayLongPress={320}
      onLongPress={raiox ? () => abrirRaioX(raiox) : undefined}
      onPress={() => { if (!onPress) return; Haptics.selectionAsync().catch(() => {}); onPress(); }}
      style={({ pressed }) => [{ borderRadius: raio.m, borderWidth: selecionado || estado ? 1.5 : 1, borderColor: borda, backgroundColor: fundo, padding: 16, opacity: estado === 'apagado' ? 0.25 : pressed ? 0.8 : 1, minHeight: 56, justifyContent: 'center' }, style]}
    >
      {children}
    </Pressable>
  );
}

export function BotaoSom({ texto, tam = 64, lento, quem }: { texto: string; tam?: number; lento?: boolean; quem?: Fala['quem'] }) {
  const I = lento ? Snail : Volume2;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={lento ? 'Ouvir devagar' : 'Ouvir'}
      onPress={() => falar(texto, { lento, quem })}
      style={({ pressed }) => ({ width: tam, height: tam, borderRadius: tam >= 72 ? 24 : 16, backgroundColor: lento ? cor.materialForte : cor.ambar, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.8 : 1 })}
    >
      <I size={tam * 0.45} color={lento ? cor.texto : cor.ambarTexto} strokeWidth={2.2} />
    </Pressable>
  );
}

/** conteudo: o enunciado é a própria frase a traduzir, então fica em português. */
export function Enunciado({ children, conteudo }: { children: React.ReactNode; conteudo?: boolean }) {
  return <T tela={!conteudo} v="sub" style={{ marginBottom: 20, fontFamily: fonte.b, fontSize: 22 }}>{children}</T>;
}

export const Linha = ({ children, style }: { children: React.ReactNode; style?: ViewStyle }) => (
  <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 12 }, style]}>{children}</View>
);
