import React, { useState } from 'react';
import { TextInput, View } from 'react-native';
import { Keyboard, Languages, Lightbulb, Mic, Send, Volume2 } from 'lucide-react-native';
import type { Quem } from '../audio/indice';
import type { Avaliacao } from '../motor/fala';
import { comAcento } from '../motor/texto';
import { cor, fonte, raio } from '../theme';
import { falar } from '../voz';
import { FalaCorrigida } from './Microfone';
import { Gota, type Humor } from './Gota';
import { Ru } from './Ru';
import { useTela } from './telaCtx';
import { T } from './Texto';
import { Pressable } from './Toque';

export type Mensagem = { id: number; de: 'gota' | 'eu' | 'nota'; ru: string; pt?: string; a?: Avaliacao; porque?: string };

/** Fala da Gota: toque na palavra para ouvir, segure para o raio-x, e a tradução só aparece se a pessoa pedir. */
export function BalaoGota({ m, ativa, humor = 'normal', nome, avatar, quem = 'gota', traduzir }: { m: Mensagem; ativa?: number; humor?: Humor; nome?: string; avatar?: React.ReactNode; quem?: Quem; traduzir?: (ru: string) => Promise<string | null> }) {
  const [pt, setPt] = useState(false);
  const [trad, setTrad] = useState<string | undefined>(m.pt);
  const ver = () => { setPt(x => !x); if (!trad && traduzir) { setTrad('Traduzindo'); traduzir(m.ru).then(t => setTrad(t ?? 'Não consegui traduzir esta. Segure uma palavra pra ver o que ela significa.')); } };
  return (
    <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-end', marginBottom: 14, paddingRight: 26 }}>
      {avatar ?? <Gota tam={44} humor={humor} parada={humor === 'normal'} />}
      <View style={{ flexShrink: 1, borderRadius: raio.m, borderBottomLeftRadius: 6, backgroundColor: cor.materialForte, borderWidth: 1, borderColor: cor.linha, paddingHorizontal: 14, paddingVertical: 10, gap: 6 }}>
        {nome ? <T v="mini" style={{ color: cor.ambar, fontFamily: fonte.s }}>{nome}</T> : null}
        <Ru texto={m.ru} tam={19} ativa={ativa} />
        {pt && trad ? <T tela={trad === 'Traduzindo' ? undefined : false} v="mini">{trad}</T> : null}
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Ouvir de novo" hitSlop={8} onPress={() => falar(m.ru, { quem })} style={{ width: 36, height: 30, justifyContent: 'center' }}><Volume2 size={19} color={cor.mudo} /></Pressable>
          {m.pt || traduzir ? <Pressable accessibilityRole="button" accessibilityLabel={pt ? 'Esconder tradução' : 'Ver tradução'} hitSlop={8} onPress={ver} style={{ width: 36, height: 30, justifyContent: 'center' }}><Languages size={19} color={pt ? cor.ambar : cor.mudo} /></Pressable> : null}
        </View>
      </View>
    </View>
  );
}
/** Fala da pessoa, com a cor de cada palavra e o conserto escrito em cima. */
export function BalaoMeu({ m }: { m: Mensagem }) {
  return (
    <View style={{ alignSelf: 'flex-end', maxWidth: '86%', borderRadius: raio.m, borderBottomRightRadius: 6, backgroundColor: cor.ambarEscuro, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 14, gap: 4 }}>
      {m.a ? <FalaCorrigida a={m.a} tam={19} /> : <T style={{ fontFamily: fonte.m, fontSize: 19, lineHeight: 26 }}>{comAcento(m.ru)}</T>}
      {m.porque ? <T v="mini" style={{ color: cor.texto }}>{comAcento(m.porque)}</T> : null}
    </View>
  );
}

/** Quem está num lugar em que não dá pra falar escolhe o teclado uma vez só, até abrir o app de novo. */
let prefereEscrever = false;
/** Linha de baixo da conversa: ajuda, microfone e teclado. */
export function Entrada({ ouvindo, parcial, erro, pedido, semMic, discreto, aoMic, aoEscrever, aoAjuda, ajuda }: { /** já há outro botão principal embaixo: o microfone fica de lado */ discreto?: boolean; ouvindo: boolean; parcial: string; erro: string; pedido?: string; semMic?: boolean; aoMic: () => void; aoEscrever: (t: string) => void; aoAjuda?: () => void; ajuda?: boolean }) {
  const [escreve, setEscreve] = useState(semMic || prefereEscrever), vira = useTela();
  const trocar = (x: boolean) => { prefereEscrever = x; setEscreve(x); };
  const [txt, setTxt] = useState('');
  const mandar = () => { const t = txt.trim(); if (!t) return; setTxt(''); aoEscrever(t); };
  const redondo = (on?: boolean) => ({ width: 52, height: 52, borderRadius: 26, alignItems: 'center' as const, justifyContent: 'center' as const, backgroundColor: on ? 'rgba(255,176,32,0.16)' : cor.materialForte });
  const verAjuda = aoAjuda ? <Pressable accessibilityRole="button" accessibilityLabel="Ver respostas possíveis" accessibilityState={{ expanded: !!ajuda }} onPress={aoAjuda} style={redondo(ajuda)}><Lightbulb size={23} color={cor.ambar} /></Pressable> : null;
  const pede = <T style={{ flex: escreve ? 1 : undefined, textAlign: 'center', fontFamily: fonte.m, color: ouvindo ? cor.ambar : cor.texto }}>{ouvindo ? parcial || 'Pode falar' : erro || pedido || ''}</T>;
  return (
    <View style={{ gap: 10 }}>
      {/* escrevendo, o campo precisa da largura toda: a ajuda e o microfone sobem pra linha do pedido */}
      {escreve ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>{verAjuda}{pede}{!semMic ? <Pressable accessibilityRole="button" accessibilityLabel="Usar o microfone" onPress={() => trocar(false)} style={redondo()}><Mic size={22} color={cor.texto} /></Pressable> : null}</View> : pede}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        {escreve ? (
          <>
            <TextInput value={txt} onChangeText={setTxt} onSubmitEditing={mandar} placeholder={vira('Escreva em russo')} placeholderTextColor={cor.fraco} autoCapitalize="none" returnKeyType="send" style={{ flex: 1, minWidth: 0, height: 52, borderRadius: 26, paddingHorizontal: 18, backgroundColor: cor.materialForte, color: cor.texto, fontFamily: fonte.m, fontSize: 17 }} />
            <Pressable accessibilityRole="button" accessibilityLabel="Enviar" onPress={mandar} style={{ ...redondo(), backgroundColor: txt.trim() ? cor.ambar : cor.materialForte }}><Send size={21} color={txt.trim() ? cor.ambarTexto : cor.fraco} /></Pressable>
          </>
        ) : (
          <>
            {verAjuda}
            <Pressable accessibilityRole="button" accessibilityLabel={ouvindo ? 'Parar de ouvir' : 'Falar'} onPress={aoMic} style={({ pressed }) => ({ flex: 1, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10, backgroundColor: ouvindo ? cor.ambarEscuro : discreto ? cor.materialForte : cor.ambar, borderWidth: ouvindo ? 2 : 0, borderColor: cor.ambar, opacity: pressed ? 0.85 : 1 })}>
              <Mic size={24} color={ouvindo ? cor.ambar : discreto ? cor.texto : cor.ambarTexto} strokeWidth={2.3} /><T style={{ fontFamily: fonte.b, fontSize: 17, color: ouvindo ? cor.ambar : discreto ? cor.texto : cor.ambarTexto }}>{ouvindo ? 'Ouvindo' : 'Falar'}</T>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Escrever em vez de falar" onPress={() => trocar(true)} style={redondo()}><Keyboard size={22} color={cor.texto} /></Pressable>
          </>
        )}
      </View>
    </View>
  );
}
