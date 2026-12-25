import React, { useState } from 'react';
import { TextInput, View } from 'react-native';
import { Keyboard, Languages, Send } from 'lucide-react-native';
import type { Quem } from '../audio/indice';
import type { Avaliacao } from '../motor/fala';
import { comAcento } from '../motor/texto';
import { BEIRA, cor, fonte, raio } from '../theme';
import { falar } from '../voz';
import { FalaCorrigida } from './Microfone';
import { Gota, type Humor } from './Gota';
import { Ru } from './Ru';
import { useTela } from './telaCtx';
import { Redondo } from './Redondo';
import { Glifo } from './Simbolo';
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
      {avatar ?? <Gota tam={56} humor={humor} parada={humor === 'normal'} />}
      <View style={{ flexShrink: 1, borderRadius: raio.m, borderBottomLeftRadius: 5, backgroundColor: cor.cartao, borderWidth: 2, borderColor: cor.borda, paddingHorizontal: 14, paddingVertical: 10, gap: 6 }}>
        {nome ? <T v="mini" style={{ color: cor.destaque, fontFamily: fonte.b }}>{nome}</T> : null}
        <Ru texto={m.ru} tam={19} ativa={ativa} />
        {pt && trad ? <T tela={trad === 'Traduzindo' ? undefined : false} v="mini">{trad}</T> : null}
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Ouvir de novo" hitSlop={8} onPress={() => falar(m.ru, { quem })} style={{ width: 36, height: 30, justifyContent: 'center' }}><Glifo nome="som" cor={cor.mudo} tam={21} /></Pressable>
          {m.pt || traduzir ? <Pressable accessibilityRole="button" accessibilityLabel={pt ? 'Esconder tradução' : 'Ver tradução'} hitSlop={8} onPress={ver} style={{ width: 36, height: 30, justifyContent: 'center' }}><Languages size={20} color={pt ? cor.destaque : cor.mudo} strokeWidth={2.4} /></Pressable> : null}
        </View>
      </View>
    </View>
  );
}
/** Fala da pessoa, com a cor de cada palavra e o conserto escrito em cima. */
export function BalaoMeu({ m }: { m: Mensagem }) {
  return (
    <View style={{ alignSelf: 'flex-end', maxWidth: '86%', borderRadius: raio.m, borderBottomRightRadius: 5, backgroundColor: cor.ambarEscuro, borderWidth: 2, borderColor: cor.ambarBeira, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 14, gap: 4 }}>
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
  const verAjuda = aoAjuda ? <Redondo rot="Ver respostas possíveis" tam={56} tipo={ajuda ? 'ligado' : 'claro'} accessibilityState={{ expanded: !!ajuda }} onPress={aoAjuda}><Glifo nome="lampada" cor={cor.destaque} tam={26} /></Redondo> : null;
  const pede = <T style={{ flex: escreve ? 1 : undefined, textAlign: 'center', fontFamily: fonte.m, color: ouvindo ? cor.destaque : cor.texto }}>{ouvindo ? parcial || 'Pode falar' : erro || pedido || ''}</T>;
  return (
    <View style={{ gap: 10 }}>
      {/* escrevendo, o campo precisa da largura toda: a ajuda e o microfone sobem pra linha do pedido */}
      {escreve ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>{verAjuda}{pede}{!semMic ? <Redondo rot="Usar o microfone" onPress={() => trocar(false)}><Glifo nome="mic" cor={cor.texto} tam={24} /></Redondo> : null}</View> : pede}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        {escreve ? (
          <>
            <TextInput value={txt} onChangeText={setTxt} onSubmitEditing={mandar} placeholder={vira('Escreva em russo')} placeholderTextColor={cor.fraco} autoCapitalize="none" returnKeyType="send" style={{ flex: 1, minWidth: 0, height: 54, borderRadius: 20, paddingHorizontal: 16, backgroundColor: cor.cartao, borderWidth: 2, borderColor: cor.borda, color: cor.texto, fontFamily: fonte.m, fontSize: 17 }} />
            <Redondo rot="Enviar" tipo={txt.trim() ? 'principal' : 'claro'} onPress={mandar}><Send size={22} color={txt.trim() ? cor.ambarTexto : cor.fraco} strokeWidth={2.5} /></Redondo>
          </>
        ) : (
          <>
            {verAjuda}
            <Pressable accessibilityRole="button" accessibilityLabel={ouvindo ? 'Parar de ouvir' : 'Falar'} onPress={aoMic} style={{ flex: 1, height: 60 }}>
              {({ pressed }) => (
                <>
                  <View style={{ position: 'absolute', left: 0, right: 0, top: BEIRA + 6, bottom: 0, borderRadius: 22, backgroundColor: discreto && !ouvindo ? cor.borda : cor.ambarBeira }} />
                  <View style={{ height: 60 - BEIRA, borderRadius: 22, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: ouvindo ? cor.ambarEscuro : discreto ? cor.cartao : cor.ambar, borderWidth: ouvindo || discreto ? 2 : 0, borderColor: ouvindo ? cor.ambarBeira : cor.borda, transform: [{ translateY: pressed ? BEIRA : 0 }] }}>
                    <Glifo nome="mic" cor={ouvindo ? cor.destaque : discreto ? cor.texto : cor.ambarTexto} tam={26} /><T style={{ fontFamily: fonte.b, fontSize: 18, color: ouvindo ? cor.destaque : discreto ? cor.texto : cor.ambarTexto }}>{ouvindo ? 'Ouvindo' : 'Falar'}</T>
                  </View>
                </>
              )}
            </Pressable>
            <Redondo rot="Escrever em vez de falar" tam={56} onPress={() => trocar(true)}><Keyboard size={25} color={cor.texto} strokeWidth={2.4} /></Redondo>
          </>
        )}
      </View>
    </View>
  );
}
