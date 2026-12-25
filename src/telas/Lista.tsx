import React from 'react';
import { View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { aberta, ondeAbre } from '../motor/progresso';
import { comAcento } from '../motor/texto';
import { useEstado } from '../store';
import { cor, fonte, peca, pecaCheia, raio } from '../theme';
import { Glifo, Simbolo, type NomeSimbolo } from '../ui/Simbolo';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';

export type Linha = { id: string; desde?: string; titulo: string; sub?: string; /** o sub é a tradução do título: fica sempre em português */ traducao?: boolean; feito?: boolean; abrir: () => void; /** desenho da linha */ nome?: NomeSimbolo; esquerda?: React.ReactNode; direita?: React.ReactNode; sempre?: boolean; /** o que falta pra abrir, quando não é uma parada da trilha */ fechado?: string };
/** A bolinha verde de quem já foi feito. */
export const Feito = ({ tam = 28 }: { tam?: number }) => <View style={{ ...pecaCheia({ fundo: cor.certo, raio: tam / 2 }), width: tam, height: tam, alignItems: 'center', justifyContent: 'center' }}><Glifo nome="certo" cor={cor.certoTexto} tam={tam * 0.68} /></View>;
/** Lista de atividades: cada uma é um cartão fofo. O que ainda não abriu diz em que parada da trilha abre. */
export function Lista({ itens, titulo }: { itens: Linha[]; titulo?: string }) {
  const { estado } = useEstado();
  return (
    <View style={{ marginBottom: 26 }}>
      {titulo ? <T v="sub" style={{ marginBottom: 12 }}>{titulo}</T> : null}
      <View style={{ gap: 11 }}>
        {itens.map(i => {
          const ok = !i.fechado && (i.sempre || !i.desde || aberta(estado, i.desde)), sub = ok ? i.sub : i.fechado ?? ondeAbre(i.desde!);
          return (
            <Pressable key={i.id} massa={0.97} accessibilityRole="button" accessibilityLabel={`${comAcento(i.titulo)}${i.feito ? ', feito' : ''}${sub ? `. ${sub}` : ''}`} disabled={!ok} onPress={() => { Haptics.selectionAsync().catch(() => {}); i.abrir(); }} style={[peca({ raio: raio.m, fundo: ok ? cor.cartao : cor.trancado }), { flexDirection: 'row', alignItems: 'center', gap: 13, paddingLeft: 14, paddingRight: 16, paddingVertical: 12, minHeight: 74 }]}>
              {i.nome ? <Simbolo nome={i.nome} tam={44} apagado={!ok} /> : i.esquerda ? <View style={{ opacity: ok ? 1 : 0.4 }}>{i.esquerda}</View> : null}
              <View style={{ flex: 1, gap: 1 }}><T tela style={{ fontFamily: fonte.b, fontSize: 17, lineHeight: 22, color: ok ? cor.texto : cor.mudo }}>{comAcento(i.titulo)}</T>{sub ? <T tela={!(ok && i.traducao)} v="mini">{sub}</T> : null}</View>
              {i.direita ?? (!ok ? <Glifo nome="cadeado" cor={cor.fraco} tam={20} /> : i.feito ? <Feito /> : <Glifo nome="vai" cor={cor.fraco} tam={24} />)}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
