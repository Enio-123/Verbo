// Por onde começar: escolher a língua na primeira vez e, no inglês, fazer o teste rápido ou partir do zero.
import React from 'react';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEstado } from '../store';
import { cor } from '../theme';
import { Balao } from '../ui/Balao';
import { Botao } from '../ui/Botao';
import { Linguas } from '../ui/Linguas';
import { T } from '../ui/Texto';

/** Primeira vez no app: qual das duas línguas. Dá pra trocar quando quiser, tocando na bandeira. */
export function PrimeiraVez() {
  const ins = useSafeAreaInsets(), { mudar } = useEstado();
  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 20, paddingTop: ins.top + 20, paddingBottom: ins.bottom + 20, gap: 20 }}>
      <Balao tam={120} humor="feliz"><T v="sub">Oi! Eu sou a Gota. O que você quer aprender primeiro?</T></Balao>
      <Linguas aoEscolher={l => mudar(e => ({ ...e, ajustes: { ...e.ajustes, lingua: l } }))} />
      <T style={{ color: cor.mudo, textAlign: 'center' }}>Dá pra trocar quando quiser, tocando na bandeira. Cada língua guarda o progresso dela.</T>
    </ScrollView>
  );
}

export function Comeco() {
  const ins = useSafeAreaInsets(), { mudar } = useEstado();
  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 20, paddingTop: ins.top + 20, paddingBottom: ins.bottom + 20, gap: 16 }}>
      <Balao tam={120} humor="feliz"><T v="sub">Você já sabe alguma coisa de inglês?</T></Balao>
      <Botao titulo="Começar do zero" onPress={() => mudar(e => ({ ...e, ajustes: { ...e.ajustes, comecou: true } }))} />
    </ScrollView>
  );
}
