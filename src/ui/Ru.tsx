import React, { useMemo } from 'react';
import { Pressable, StyleProp, View, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { ingles } from '../lingua';
import { analisar, nucleo, type Token } from '../motor/lexico';
import { forcaDaCor } from '../motor/progresso';
import { comAcento } from '../motor/texto';
import { useEstado } from '../store';
import { cor, fonte } from '../theme';
import { falar, type Fala } from '../voz';
import { corDoPapel } from './cores';
import { useRaioX } from './raioxCtx';
import { T } from './Texto';

/** Separa a palavra em começo, final pintado e pontuação. O final conta letras, sem contar o risquinho da força. */
export function partes(w: string, fim: number): [string, string, string] {
  const n = nucleo(w), ini = w.indexOf(n), corpo = w.slice(ini, ini + n.length);
  let i = corpo.length, k = 0;
  while (i > 0 && k < fim) { i--; if (!/[`\u0301]/.test(corpo[i])) k++; }
  return [w.slice(0, ini) + corpo.slice(0, i), corpo.slice(i), w.slice(ini + n.length)];
}
export const RUSSA = /[А-Яа-яЁё]/;
/** O pedaço da frase tem palavra da língua estudada, e não só pontuação. */
export const temPalavra = (w: string) => (ingles() ? /[A-Za-z0-9]/ : RUSSA).test(w);
export type Marca = 'certo' | 'quase' | 'errado' | 'apagado';
const corDaMarca = (m: Marca) => ({ certo: cor.certo, quase: cor.quase, errado: cor.errado, apagado: cor.fraco })[m];

type Props = {
  texto: string; tam?: number; peso?: keyof typeof fonte; cor?: string; centro?: boolean; style?: StyleProp<ViewStyle>;
  /** auto: a cor some conforme a pessoa acerta. cheia: sempre pintada. nao: sem cor. */
  cores?: 'auto' | 'cheia' | 'nao';
  ativa?: number; marcas?: (Marca | undefined)[]; /** palavras novas, com fundo âmbar */ destaque?: Set<number>; semToque?: boolean; voz?: Fala; aoTocar?: (i: number, t: Token) => void; /** roda antes de abrir o raio-x, por exemplo para pausar o som */ antesDoRaioX?: () => void;
};

/** Palavra russa fora de uma frase inteira, como numa ficha ou num conserto: toque para ouvir, segure para o raio-x. */
export function Palavra({ ru, frase, i = 0, onPress, children, style }: { ru: string; /** a frase em que ela está, para o raio-x explicar o final */ frase?: string; i?: number; onPress?: () => void; children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const raiox = useRaioX();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={comAcento(nucleo(ru) || ru)} accessibilityHint="Toque pra ouvir, segure pra ver o raio-x" hitSlop={{ top: 6, bottom: 6, left: 2, right: 2 }} delayLongPress={320}
      onPress={onPress ?? (() => falar(nucleo(ru).toLowerCase()))}
      onLongPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {}); raiox(frase ?? nucleo(ru), frase ? i : 0); }}
      style={({ pressed }) => [{ borderRadius: 6, backgroundColor: pressed ? cor.cartao2 : 'transparent' }, style]}>
      {children}
    </Pressable>
  );
}

/** Frase em russo. Toque numa palavra para ouvir, segure para abrir o raio-x dela. */
export const Ru = React.memo(function Ru({ texto, tam = 24, peso = 'm', cor: base = cor.texto, centro, style, cores = 'auto', ativa, marcas, destaque, semToque, voz, aoTocar, antesDoRaioX }: Props) {
  const { estado } = useEstado();
  const raiox = useRaioX();
  const ts = useMemo(() => analisar(texto), [texto]);
  // palavra solta não tem papel: a cor só entra em frase
  const solta = ts.length < 2;
  let k = -1;
  const est = { fontFamily: fonte[peso], fontSize: tam, lineHeight: Math.round(tam * 1.38) };
  return (
    <View accessible={semToque} accessibilityLabel={semToque ? comAcento(texto) : undefined} style={[{ flexDirection: 'row', flexWrap: 'wrap', columnGap: Math.round(tam * 0.26), justifyContent: centro ? 'center' : 'flex-start' }, style]}>
      {texto.split(/\s+/).filter(Boolean).map((w, j) => {
        if (!temPalavra(w)) return <T key={j} style={[est, { color: base }]}>{w}</T>;
        const i = ++k, t = ts[i], m = marcas?.[i], c = m ? corDaMarca(m) : ativa === i ? cor.destaque : base;
        const pinta = !solta && !m && ativa !== i && cores !== 'nao' && t?.papel && t.fim > 0 ? (cores === 'cheia' ? 1 : forcaDaCor(estado, t.papel)) : 0;
        const [a, b, d] = pinta > 0 ? partes(w, t.fim) : [w, '', ''];
        const txt = (
          <T style={[est, { color: c, textDecorationLine: m === 'errado' ? 'underline' : 'none' }]}>
            {comAcento(a)}{b ? <T style={[est, { fontFamily: fonte.b, color: corDoPapel(t.papel!, pinta, base) }]}>{comAcento(b)}</T> : null}{comAcento(d)}
          </T>
        );
        if (semToque) return <View key={j}>{txt}</View>;
        return (
          <Pressable
            key={j}
            accessibilityRole="button"
            accessibilityLabel={comAcento(nucleo(w))}
            accessibilityHint="Toque pra ouvir, segure pra ver o raio-x"
            hitSlop={{ top: 6, bottom: 6, left: 2, right: 2 }}
            delayLongPress={320}
            onPress={() => (aoTocar ? aoTocar(i, t) : falar(nucleo(w).toLowerCase(), voz))}
            onLongPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {}); antesDoRaioX?.(); raiox(texto, i); }}
            style={({ pressed }) => ({ borderRadius: 6, backgroundColor: pressed ? cor.desligado : destaque?.has(i) ? cor.marcaFundo : 'transparent' })}
          >
            {txt}
          </Pressable>
        );
      })}
    </View>
  );
});
