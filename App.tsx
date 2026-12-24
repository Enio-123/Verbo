import React, { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurTargetView } from 'expo-blur';
import { useFonts, InterTight_400Regular, InterTight_500Medium, InterTight_600SemiBold, InterTight_700Bold } from '@expo-google-fonts/inter-tight';
import { Flame, Route, RotateCcw, User } from 'lucide-react-native';
import { cor, fonte, raio } from './src/theme';
import { Fundo } from './src/ui/Fundo';
import { AlvoDesfoque, Vidro } from './src/ui/Vidro';
import { T } from './src/ui/Texto';
import { ProvedorEstado, ofensivaAtual, ofensivaAoConcluir, useEstado } from './src/store';
import { Trilha } from './src/telas/Trilha';
import { Revisao, itensVencidos, montarRevisao } from './src/telas/Revisao';
import { Perfil } from './src/telas/Perfil';
import { Licao } from './src/telas/Licao';
import { Entrar } from './src/telas/Entrar';
import { ctx } from './src/curso';
import { Ex, gerarLicao } from './src/motor/gerador';

type Aba = 'trilha' | 'revisao' | 'perfil';
type Aberta = { id?: string; titulo: string; ex: Ex[] } | null;

const ABAS: { k: Aba; rot: string; I: any }[] = [
  { k: 'trilha', rot: 'Trilha', I: Route },
  { k: 'revisao', rot: 'Revisão', I: RotateCcw },
  { k: 'perfil', rot: 'Perfil', I: User },
];

function Raiz() {
  const ins = useSafeAreaInsets();
  const alvo = useRef<React.ComponentRef<typeof View>>(null);
  const { estado, carregado, modo, registrar, concluirLicao } = useEstado();
  const [aba, setAba] = useState<Aba>('trilha');
  const [aberta, setAberta] = useState<Aberta>(null);
  const of = ofensivaAtual(estado);
  useEffect(() => { if (!modo) { setAba('trilha'); setAberta(null); } }, [modo]);
  const topo = ins.top + 72;
  const baixo = ins.bottom + 92;

  if (!carregado) return <View style={{ flex: 1, backgroundColor: cor.fundo }} />;

  const conteudo = !modo ? (
    <Entrar />
  ) : aberta ? (
    <Licao
      key={aberta.id ?? aberta.titulo}
      titulo={aberta.titulo}
      exercicios={aberta.ex}
      ofensiva={ofensivaAoConcluir(estado)}
      onSair={() => setAberta(null)}
      onFim={notas => { registrar(notas); concluirLicao(aberta.id); setAberta(null); }}
    />
  ) : aba === 'trilha' ? (
    <Trilha topo={topo} baixo={baixo} abrir={(u, n) => {
      const l = gerarLicao(u, n, ctx, montarRevisao(itensVencidos(estado.cartoes), 3));
      setAberta({ id: l.id, titulo: `${u.titulo} · ${l.titulo}`, ex: l.ex });
    }} />
  ) : aba === 'revisao' ? (
    <Revisao topo={topo} baixo={baixo} abrir={(titulo, ex) => setAberta({ titulo, ex })} />
  ) : (
    <Perfil topo={topo} baixo={baixo} />
  );

  return (
    <AlvoDesfoque.Provider value={alvo}>
      <View style={{ flex: 1, backgroundColor: cor.fundo }}>
        <BlurTargetView ref={alvo} style={{ flex: 1 }}>
          <Fundo />
          {conteudo}
        </BlurTargetView>

        {modo && !aberta ? (
          <>
            <Vidro raio={raio.total} style={{ position: 'absolute', top: ins.top + 10, left: 16, right: 16, height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20 }}>
              <T style={{ fontFamily: fonte.b, fontSize: 22, letterSpacing: -0.4, flex: 1 }}>Verbo</T>
              <View accessibilityLabel={`Ofensiva de ${of} ${of === 1 ? 'dia' : 'dias'}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Flame size={22} color={of ? cor.ambar : cor.fraco} fill={of ? cor.ambar : 'transparent'} />
                <T style={{ fontFamily: fonte.b, fontSize: 18, color: of ? cor.ambar : cor.fraco }}>{of}</T>
              </View>
            </Vidro>
            <Vidro raio={raio.total} interativo style={{ position: 'absolute', bottom: ins.bottom + 14, alignSelf: 'center', width: 300, height: 66, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6 }}>
              {ABAS.map(({ k, rot, I }) => {
                const on = aba === k;
                return (
                  <Pressable key={k} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={rot} onPress={() => setAba(k)} style={{ flex: 1, height: 54, borderRadius: raio.total, alignItems: 'center', justifyContent: 'center', gap: 2, backgroundColor: on ? 'rgba(255,255,255,0.10)' : 'transparent' }}>
                    <I size={22} color={on ? cor.ambar : cor.mudo} strokeWidth={on ? 2.4 : 2} />
                    <T style={{ fontFamily: on ? fonte.s : fonte.m, fontSize: 12, color: on ? cor.ambar : cor.mudo }}>{rot}</T>
                  </Pressable>
                );
              })}
            </Vidro>
          </>
        ) : null}
      </View>
    </AlvoDesfoque.Provider>
  );
}

export default function App() {
  const [ok] = useFonts({ InterTight_400Regular, InterTight_500Medium, InterTight_600SemiBold, InterTight_700Bold });
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <ProvedorEstado>{ok ? <Raiz /> : <View style={{ flex: 1, backgroundColor: cor.fundo }} />}</ProvedorEstado>
    </SafeAreaProvider>
  );
}
