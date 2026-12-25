// Por onde começar: escolher a língua na primeira vez e, no inglês, fazer o teste rápido ou partir do zero.
import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { curso } from '../curso';
import { puladas } from '../motor/progresso';
import { acabou, andamento, proxima, resultado, type Pergunta, type Ponto, type Resposta } from '../motor/teste';
import { useNav } from '../nav';
import { useEstado } from '../store';
import { cor, fonte, peca } from '../theme';
import { Escolha } from '../exercicios/Escolha';
import { Lacuna } from '../exercicios/Lacuna';
import { Montar } from '../exercicios/Montar';
import { Cartao, type Resultado } from '../exercicios/comum';
import { Balao } from '../ui/Balao';
import { Botao } from '../ui/Botao';
import { Gota } from '../ui/Gota';
import { Linguas } from '../ui/Linguas';
import { Quadro } from '../ui/Quadro';
import { Simbolo, type NomeSimbolo } from '../ui/Simbolo';
import { T } from '../ui/Texto';
import { pararFala } from '../voz';

const Meio = ({ children, vao = 16 }: { children: React.ReactNode; vao?: number }) => {
  const ins = useSafeAreaInsets();
  return <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 20, paddingTop: ins.top + 20, paddingBottom: ins.bottom + 20, gap: vao }}>{children}</ScrollView>;
};
/** Primeira vez no app: qual das duas línguas. Dá pra trocar quando quiser, tocando na bandeira. */
export function PrimeiraVez() {
  const { mudar } = useEstado();
  return (
    <Meio vao={20}>
      <Balao tam={120} humor="feliz"><T v="sub">Oi! Eu sou a Gota. O que você quer aprender primeiro?</T></Balao>
      <Linguas aoEscolher={l => mudar(e => ({ ...e, ajustes: { ...e.ajustes, lingua: l } }))} />
      <T style={{ color: cor.mudo, textAlign: 'center' }}>Dá pra trocar quando quiser, tocando na bandeira. Cada língua guarda o progresso dela.</T>
    </Meio>
  );
}

const PONTOS: { k: Ponto | null; nome: NomeSimbolo; rot: string; sub: string }[] = [
  { k: null, nome: 'mudinha', rot: 'Nada, vou do zero', sub: 'Começa no "Hi, I\'m..."' },
  { k: 'basico', nome: 'mochila', rot: 'O básico da escola', sub: 'Cores, números, verbo to be' },
  { k: 'medio', nome: 'videogame', rot: 'Me viro', sub: 'Entendo boa parte de jogo, música e série' },
  { k: 'bom', nome: 'fala', rot: 'Converso', sub: 'Falo e quero chegar no avançado' },
];
/** `sair` só existe quando a tela foi aberta de propósito, pelo Perfil. */
export function Comeco({ sair }: { sair?: () => void }) {
  const { mudar } = useEstado(), [ponto, setPonto] = useState<Ponto | null>(null);
  const entrar = (pular: number) => { mudar(e => ({ ...e, pulou: { ...e.pulou, en: Math.max(e.pulou.en ?? 0, pular) }, ajustes: { ...e.ajustes, comecou: true } })); sair?.(); };
  if (ponto) return <Teste ponto={ponto} sair={() => setPonto(null)} entrar={entrar} />;
  const corpo = (
    <>
      <Balao tam={112} humor="feliz"><T v="sub">{sair ? 'Quanto de inglês você já sabe?' : 'Você já sabe alguma coisa de inglês?'}</T></Balao>
      <View style={{ gap: 12 }}>
        {PONTOS.filter(p => p.k || !sair).map(p => (
          <Cartao key={p.rot} rotulo={`${p.rot}. ${p.sub}`} onPress={() => (p.k ? setPonto(p.k) : entrar(0))} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: 14, paddingHorizontal: 16, paddingVertical: 13 }}>
            <Simbolo nome={p.nome} tam={48} />
            <View style={{ flex: 1 }}><T style={{ fontFamily: fonte.b, fontSize: 18, lineHeight: 23 }}>{p.rot}</T><T v="mini">{p.sub}</T></View>
          </Cartao>
        ))}
      </View>
      <T style={{ color: cor.mudo, textAlign: 'center' }}>Se você já sabe um pouco, um teste de uns 4 minutos acha a sua parada.</T>
    </>
  );
  return sair ? <Quadro titulo="Teste rápido" sair={sair}><View style={{ gap: 16 }}>{corpo}</View></Quadro> : <Meio>{corpo}</Meio>;
}

/** Aberta pelo Perfil, pra quem começou do zero e achou fácil demais. */
export function TelaComeco() { const { voltar } = useNav(); return <Comeco sair={voltar} />; }

function Teste({ ponto, sair, entrar }: { ponto: Ponto; sair: () => void; entrar: (pular: number) => void }) {
  const { estado } = useEstado(), usadas = useRef(new Set<string>()), rs = useRef<Resposta[]>([]);
  const [abriu, setAbriu] = useState(false), [q, setQ] = useState<Pergunta | null>(null), [pronto, setPronto] = useState(false), ver = useRef<(() => Resultado | null) | null>(null);
  useEffect(() => () => pararFala(), []);
  const seguir = () => { pararFala(); ver.current = null; setPronto(false); setQ(acabou(ponto, rs.current) ? null : proxima(ponto, rs.current, usadas.current)); };
  const responder = (certo: boolean) => { if (!q) return; Haptics.selectionAsync().catch(() => {}); rs.current = [...rs.current, { u: q.u, tipo: q.tipo, certo }]; seguir(); };
  if (!abriu) {
    return (
      <Quadro titulo="Teste rápido" sair={sair} fechar rodape={<Botao titulo="Começar o teste" onPress={() => { setAbriu(true); seguir(); }} />}>
        <View style={{ alignItems: 'center', marginVertical: 18 }}><Gota tam={150} humor="pensa" /></View>
        <T v="titulo" style={{ marginBottom: 14 }}>Vou achar a sua parada</T>
        <View style={{ ...peca(), padding: 18, gap: 14 }}>
          {([['relogio', 'De 9 a 16 perguntas, uns 4 minutos'], ['grafico', 'Elas ficam mais fáceis ou mais difíceis conforme você responde'], ['pare', 'Não sabe? Toque em «Não sei». Chutar só te coloca longe demais']] as [NomeSimbolo, string][]).map(([n, t]) => (
            <View key={n} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}><Simbolo nome={n} tam={38} /><T style={{ flex: 1 }}>{t}</T></View>
          ))}
        </View>
      </Quadro>
    );
  }
  if (!q) {
    const k = Math.max(resultado(ponto, rs.current), puladas(estado)), u = curso[k], certas = rs.current.filter(r => r.certo).length;
    return (
      <Quadro titulo="Teste rápido" sair={sair} fechar chaveTopo="fim" rodape={<View style={{ gap: 10 }}>{k ? <Botao tipo="secundario" titulo="Prefiro começar do zero" onPress={() => entrar(0)} /> : null}<Botao titulo={k ? 'Começar daqui' : 'Começar'} onPress={() => entrar(k)} /></View>}>
        <View style={{ alignItems: 'center', gap: 12, paddingTop: 26 }}>
          <Gota tam={150} humor="feliz" />
          <T v="titulo" style={{ textAlign: 'center' }}>{k ? `Você começa na parada\u00a0${k + 1}` : 'Vamos do começo'}</T>
          <View style={{ ...peca(), alignSelf: 'stretch', padding: 18, gap: 4 }}>
            <T style={{ fontFamily: fonte.b, fontSize: 19, lineHeight: 25 }}>{u.titulo}</T>
            <T style={{ color: cor.mudo }}>{`Nível ${u.nivel}, de ${curso.length} paradas até o avançado`}</T>
          </View>
          <T style={{ textAlign: 'center' }}>{k ? `As ${k} de antes já ficam abertas. Se alguma parecer estranha, volte nela.` : 'As primeiras paradas são curtas, e na segunda você já conversa com a Gota.'}</T>
          <T v="mini" style={{ textAlign: 'center' }}>{`Você acertou ${certas} de ${rs.current.length}. O teste sobe até achar o seu limite, então errar metade é normal.`}</T>
        </View>
      </Quadro>
    );
  }
  const C = { escolha: Escolha, lacuna: Lacuna, montar: Montar }[q.ex.t as 'escolha'] as React.ComponentType<any>;
  return (
    <Quadro
      sair={sair} fechar progresso={andamento(rs.current)} chaveTopo={rs.current.length}
      rodape={<View style={{ flexDirection: 'row', gap: 10 }}><Botao tipo="secundario" titulo="Não sei" style={{ flex: 1 }} onPress={() => responder(false)} /><Botao titulo="Responder" desativado={!pronto} style={{ flex: 1.4 }} onPress={() => { const r = ver.current?.(); if (r) responder(r.v !== 'errado'); }} /></View>}
    >
      <C key={q.ex.id} ex={q.ex} travado={false} onPronto={(f: (() => Resultado | null) | null) => { ver.current = f; setPronto(!!f); }} onAuto={() => {}} onPular={() => {}} />
    </Quadro>
  );
}
