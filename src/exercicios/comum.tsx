import React from 'react';
import { useWindowDimensions, View, ViewStyle } from 'react-native';
import { Snail } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { anel, cor, fonte, mistura, peca, pecaCheia, raio } from '../theme';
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
  certaPt?: boolean; // a certa está em português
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

/** Tela alta ganha cartão mais alto e mais respiro, pra não sobrar um buraco embaixo. */
export function useMedida() {
  const { height } = useWindowDimensions(), f = Math.max(0, Math.min(1, (height - 640) / 220));
  return { opcao: Math.round(56 + 18 * f), vao: Math.round(10 + 4 * f), respiro: Math.round(18 + 16 * f) };
}
/** Fundo e anel de uma ficha: marcada, certa ou errada. */
export const tinta = (estado?: 'certo' | 'errado', marcada?: boolean, canto = raio.m) => {
  const c = estado === 'certo' ? cor.certo : estado === 'errado' ? cor.errado : marcada ? cor.marca : null;
  return { ...peca({ fundo: estado === 'certo' ? cor.certoFundo : estado === 'errado' ? cor.erradoFundo : marcada ? mistura(cor.marca, cor.cartao, 0.2) : cor.cartao, raio: canto }), ...(c ? anel(c) : null) };
};
/** Cartão de resposta: amassa no toque e pinta quando é o marcado, o certo ou o errado. */
/** `onPress` vazio trava o cartão, mas ele continua com a cor da resposta. */
export function Cartao({ selecionado, estado, onPress, children, style, rotulo, raiox }: { raiox?: string; selecionado?: boolean; estado?: 'certo' | 'errado' | 'apagado'; onPress?: () => void; children: React.ReactNode; style?: ViewStyle; rotulo?: string }) {
  const abrirRaioX = useRaioX(), apagado = estado === 'apagado', { opcao } = useMedida();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityState={{ selected: !!selecionado, disabled: apagado }}
      disabled={apagado || (!onPress && !raiox)}
      delayLongPress={320}
      onLongPress={raiox ? () => abrirRaioX(raiox) : undefined}
      onPress={() => { if (!onPress) return; Haptics.selectionAsync().catch(() => {}); onPress(); }}
      massa={onPress ? 0.965 : undefined}
      style={[tinta(apagado ? undefined : estado as 'certo', selecionado), { paddingHorizontal: 20, paddingVertical: 11, minHeight: opcao, justifyContent: 'center', opacity: apagado ? 0.3 : 1 }, style]}
    >
      {children}
    </Pressable>
  );
}

/** Botão de ouvir. O devagar é o caracol, claro, pra não competir com o principal. */
export function BotaoSom({ texto, tam = 64, lento, quem }: { texto: string; tam?: number; lento?: boolean; quem?: Fala['quem'] }) {
  const r = Math.round(tam * 0.36);
  return (
    <Pressable massa={0.92} accessibilityRole="button" accessibilityLabel={lento ? 'Ouvir devagar' : 'Ouvir'} onPress={() => falar(texto, { lento, quem })} style={[lento ? peca({ raio: r }) : pecaCheia({ raio: r }), { width: tam, height: tam, alignItems: 'center', justifyContent: 'center' }]}>
      {lento ? <Snail size={tam * 0.5} color={cor.texto} strokeWidth={2.4} /> : <Glifo nome="som" cor={cor.marcaTexto} tam={tam * 0.56} />}
    </Pressable>
  );
}

/** conteudo: o enunciado é a própria frase a traduzir, então fica em português. */
export function Enunciado({ children, conteudo }: { children: React.ReactNode; conteudo?: boolean }) {
  return <T tela={!conteudo} style={{ marginBottom: 18, fontFamily: fonte.b, fontSize: 24, lineHeight: 31 }}>{children}</T>;
}
/** A linha pequena de cima do exercício: o que ele tem de especial. */
export const Selo = ({ nome, tom, children }: { nome: NomeSimbolo; tom?: string; children: string }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}><Simbolo nome={nome} tam={24} /><T tela style={{ fontFamily: fonte.b, fontSize: 15.5, lineHeight: 21, color: tom ?? cor.destaque }}>{children}</T></View>
);

export const Linha = ({ children, style }: { children: React.ReactNode; style?: ViewStyle }) => (
  <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 12 }, style]}>{children}</View>
);
