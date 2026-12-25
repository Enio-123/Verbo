import React from 'react';
import { View, ViewStyle } from 'react-native';
import { Snail } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { afunda, BEIRA, cor, fonte, raio } from '../theme';
import { Glifo, Simbolo, type NomeSimbolo } from '../ui/Simbolo';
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

/** Contorno, beirada e fundo de uma ficha: marcada, certa ou errada. */
export const tinta = (estado?: 'certo' | 'errado', marcada?: boolean) => ({
  borderWidth: 2,
  borderBottomWidth: 2 + BEIRA,
  borderColor: estado === 'certo' ? cor.certo : estado === 'errado' ? cor.errado : marcada ? cor.ambar : cor.borda,
  backgroundColor: estado === 'certo' ? cor.certoFundo : estado === 'errado' ? cor.erradoFundo : marcada ? cor.ambarEscuro : cor.cartao,
});
/** Cartão de resposta: afunda no toque e pinta quando é o marcado, o certo ou o errado. */
export function Cartao({ selecionado, estado, onPress, children, style, rotulo, raiox }: { raiox?: string; selecionado?: boolean; estado?: 'certo' | 'errado' | 'apagado'; onPress?: () => void; children: React.ReactNode; style?: ViewStyle; rotulo?: string }) {
  const abrirRaioX = useRaioX(), apagado = estado === 'apagado';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityState={{ selected: !!selecionado, disabled: apagado }}
      disabled={apagado || (!onPress && !raiox)}
      delayLongPress={320}
      onLongPress={raiox ? () => abrirRaioX(raiox) : undefined}
      onPress={() => { if (!onPress) return; Haptics.selectionAsync().catch(() => {}); onPress(); }}
      style={({ pressed }) => [{ borderRadius: raio.m, ...tinta(apagado ? undefined : estado as 'certo', selecionado), paddingHorizontal: 16, paddingVertical: 12, minHeight: 60, justifyContent: 'center', opacity: apagado ? 0.3 : 1 }, style, afunda(pressed && !!onPress)]}
    >
      {children}
    </Pressable>
  );
}

/** Botão de ouvir. O devagar é a tartaruga, claro, pra não competir com o principal. */
export function BotaoSom({ texto, tam = 64, lento, quem }: { texto: string; tam?: number; lento?: boolean; quem?: Fala['quem'] }) {
  const r = Math.round(tam * 0.32);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={lento ? 'Ouvir devagar' : 'Ouvir'} onPress={() => falar(texto, { lento, quem })} style={{ width: tam, height: tam }}>
      {({ pressed }) => (
        <>
          <View style={{ position: 'absolute', left: 0, right: 0, top: BEIRA + 6, bottom: 0, borderRadius: r, backgroundColor: lento ? cor.borda : cor.ambarBeira }} />
          <View style={{ height: tam - BEIRA, borderRadius: r, borderWidth: lento ? 2 : 0, borderColor: cor.borda, backgroundColor: lento ? cor.cartao : cor.ambar, alignItems: 'center', justifyContent: 'center', transform: [{ translateY: pressed ? BEIRA : 0 }] }}>
            {lento ? <Snail size={tam * 0.46} color={cor.texto} strokeWidth={2.4} /> : <Glifo nome="som" cor={cor.ambarTexto} tam={tam * 0.56} />}
          </View>
        </>
      )}
    </Pressable>
  );
}

/** conteudo: o enunciado é a própria frase a traduzir, então fica em português. */
export function Enunciado({ children, conteudo }: { children: React.ReactNode; conteudo?: boolean }) {
  return <T tela={!conteudo} style={{ marginBottom: 18, fontFamily: fonte.b, fontSize: 23, lineHeight: 30 }}>{children}</T>;
}
/** A linha pequena de cima do exercício: o que ele tem de especial. */
export const Selo = ({ nome, tom, children }: { nome: NomeSimbolo; tom?: string; children: string }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}><Simbolo nome={nome} tam={24} /><T tela style={{ fontFamily: fonte.b, fontSize: 15.5, lineHeight: 21, color: tom ?? cor.destaque }}>{children}</T></View>
);

export const Linha = ({ children, style }: { children: React.ReactNode; style?: ViewStyle }) => (
  <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 12 }, style]}>{children}</View>
);
