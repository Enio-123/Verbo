import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, BackHandler, KeyboardAvoidingView, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurTargetView } from 'expo-blur';
import { MarckScript_400Regular } from '@expo-google-fonts/marck-script';
import { useFonts } from 'expo-font';
import { Dumbbell, Flame, Route, RotateCcw, User } from 'lucide-react-native';
import { prepararVozes } from './src/audio/tocar';
import { curso } from './src/curso';
import { gerarLicao, regraId } from './src/motor/gerador';
import { ineditasLivres, regraDe } from './src/motor/progresso';
import { NavCtx, sairDaTela, type Tela } from './src/nav';
import { cor, fonte, raio } from './src/theme';
import { Fundo } from './src/ui/Fundo';
import { AlvoDesfoque, Vidro } from './src/ui/Vidro';
import { Botao } from './src/ui/Botao';
import { Folha } from './src/ui/Folha';
import { ProvedorRaioX } from './src/ui/RaioX';
import { ProvedorTela } from './src/ui/ProvedorTela';
import { Rede } from './src/ui/Rede';
import { T } from './src/ui/Texto';
import { Topo } from './src/ui/Topo';
import { Pressable } from './src/ui/Toque';
import { ProvedorEstado, hojeLocal, ofensivaAtual, ofensivaAoConcluir, useEstado } from './src/store';
import { Trilha } from './src/telas/Trilha';
import { Praticar } from './src/telas/Praticar';
import { Revisao, itensVencidos, montarRevisao } from './src/telas/Revisao';
import { Perfil } from './src/telas/Perfil';
import { Licao } from './src/telas/Licao';
import { Entrar } from './src/telas/Entrar';
import { TELAS } from './src/telas';
import { pararFala } from './src/voz';

// Inter Tight com âncoras de acento nas vogais russas, para o sinal da sílaba forte ficar no meio da letra e solto da maiúscula (ferramentas-ru/scripts/fontes.py).
const INTER = {
  InterTight_400Regular: require('./assets/fontes/InterTight_400Regular.ttf'),
  InterTight_500Medium: require('./assets/fontes/InterTight_500Medium.ttf'),
  InterTight_600SemiBold: require('./assets/fontes/InterTight_600SemiBold.ttf'),
  InterTight_700Bold: require('./assets/fontes/InterTight_700Bold.ttf'),
};

type Aba = 'trilha' | 'praticar' | 'revisao' | 'perfil';
const ABAS: { k: Aba; rot: string; I: any }[] = [
  { k: 'trilha', rot: 'Trilha', I: Route },
  { k: 'praticar', rot: 'Praticar', I: Dumbbell },
  { k: 'revisao', rot: 'Revisão', I: RotateCcw },
  { k: 'perfil', rot: 'Perfil', I: User },
];

function Raiz() {
  const ins = useSafeAreaInsets();
  const alvo = useRef<React.ComponentRef<typeof View>>(null);
  const { estado, carregado, modo, registrar, concluirLicao, fazer, mudar, oferta, responderOferta } = useEstado();
  const [aba, setAba] = useState<Aba>('trilha');
  const [pilha, setPilha] = useState<Tela[]>([]);
  const aberta = pilha[pilha.length - 1];
  const of = ofensivaAtual(estado);
  const nav = useMemo(() => ({
    ir: (t: Tela) => setPilha(p => [...p, t]),
    voltar: () => { pararFala(); setPilha(p => p.slice(0, -1)); },
    trocar: (t: Tela) => { pararFala(); setPilha(p => [...p.slice(0, -1), t]); },
  }), []);
  useEffect(() => { prepararVozes(); }, []);
  // passou da meia-noite com o app aberto: a ofensiva é a do dia novo
  const [, setDia] = useState(hojeLocal);
  useEffect(() => {
    const ver = () => setDia(hojeLocal()), i = setInterval(ver, 60000), s = AppState.addEventListener('change', ver);
    return () => { clearInterval(i); s.remove(); };
  }, []);
  useEffect(() => { if (!modo) { setAba('trilha'); setPilha([]); } }, [modo]);
  // botão voltar do Android: faz o que o X da tela faz, depois volta para a trilha, e só então sai do app
  useEffect(() => {
    const s = BackHandler.addEventListener('hardwareBackPress', () => {
      if (aberta) { if (!sairDaTela()) nav.voltar(); return true; }
      if (modo && aba !== 'trilha') { setAba('trilha'); return true; }
      return false;
    });
    return () => s.remove();
  }, [aberta, aba, modo]);
  const topo = ins.top + 72, baixo = ins.bottom + 92;
  const abrirLicao = useCallback((u: Parameters<typeof gerarLicao>[0], n: number) => {
    const l = gerarLicao(u, n, { revisao: montarRevisao(itensVencidos(estado.cartoes).filter(id => id !== regraId(u.id)), uid => regraDe(estado, uid).vistas, 3), inedita: uid => ineditasLivres(estado, uid), visto: id => !!estado.cartoes[id] });
    nav.ir({ k: 'licao', id: l.id, titulo: `${u.titulo}, ${l.titulo.toLowerCase()}`, ex: l.ex, ouvido: true });
  }, [estado]);

  const soltas = Object.keys(oferta?.feitas ?? {}).length;
  if (!carregado) return <View style={{ flex: 1, backgroundColor: cor.fundo }} />;

  let conteudo: React.ReactNode;
  if (!modo) conteudo = <Entrar />;
  else if (aberta?.k === 'licao') {
    const l = aberta;
    conteudo = (
      <Licao
        key={`${pilha.length}-${l.id ?? l.titulo}`} id={l.id} titulo={l.titulo} exercicios={l.ex} ouvido={l.ouvido} ofensiva={ofensivaAoConcluir(estado)}
        onSair={notas => { registrar(notas); nav.voltar(); }} onFechar={nav.voltar}
        onFim={notas => {
          registrar(notas); concluirLicao(l.id); if (l.atividade) fazer(l.atividade);
          if (l.falas) mudar(e => ({ ...e, falas: e.falas.map(f => (l.falas!.includes(f.ru) && !f.feito ? { ...f, feito: Date.now() } : f)) }));
        }}
      />
    );
  } else if (aberta) {
    const C = TELAS[aberta.k];
    conteudo = <C key={`${pilha.length}-${aberta.k}`} {...aberta} />;
  } else conteudo = aba === 'trilha' ? <Trilha topo={topo} baixo={baixo} abrir={abrirLicao} /> : aba === 'praticar' ? <Praticar topo={topo} baixo={baixo} /> : aba === 'revisao' ? <Revisao topo={topo} baixo={baixo} comecar={() => abrirLicao(curso[0], 0)} /> : <Perfil topo={topo} baixo={baixo} />;

  return (
    <NavCtx.Provider value={nav}>
      <AlvoDesfoque.Provider value={alvo}>
        <ProvedorRaioX>
          <View style={{ flex: 1, backgroundColor: cor.fundo }}>
            <BlurTargetView ref={alvo} style={{ flex: 1 }}>
              <Fundo />
              <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>{conteudo}</KeyboardAvoidingView>
            </BlurTargetView>

            {modo && !aberta ? (
              <>
                <Topo barra={ins.top + 10} />
                <Vidro raio={raio.total} style={{ position: 'absolute', top: ins.top + 10, left: 16, right: 16, height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20 }}>
                  <T style={{ fontFamily: fonte.b, fontSize: 22, lineHeight: 28, letterSpacing: -0.4, flex: 1 }}>Verbo</T>
                  <View accessible accessibilityLabel={`Ofensiva de ${of} ${of === 1 ? 'dia' : 'dias'}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Flame size={22} color={of ? cor.ambar : cor.fraco} fill={of ? cor.ambar : 'transparent'} />
                    <T style={{ fontFamily: fonte.b, fontSize: 18, color: of ? cor.ambar : cor.fraco }}>{of}</T>
                  </View>
                </Vidro>
                <Vidro raio={raio.total} interativo style={{ position: 'absolute', bottom: ins.bottom + 14, left: 16, right: 16, maxWidth: 420, marginHorizontal: 'auto', height: 66, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6 }}>
                  {ABAS.map(({ k, rot, I }) => {
                    const on = aba === k;
                    return (
                      <Pressable key={k} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={rot} onPress={() => setAba(k)} style={{ flex: 1, height: 54, borderRadius: raio.total, alignItems: 'center', justifyContent: 'center', gap: 2, backgroundColor: on ? 'rgba(255,255,255,0.10)' : 'transparent' }}>
                        <I size={22} color={on ? cor.ambar : cor.mudo} strokeWidth={on ? 2.4 : 2} />
                        <T style={{ fontFamily: on ? fonte.s : fonte.m, fontSize: 12, lineHeight: 16, color: on ? cor.ambar : cor.mudo }}>{rot}</T>
                      </Pressable>
                    );
                  })}
                </Vidro>
              </>
            ) : null}
            <Folha aberta={!!oferta && modo?.tipo === 'conta'} fechar={() => responderOferta(false)}>
              <T v="sub" style={{ fontFamily: fonte.b, fontSize: 22 }}>Juntar com esta conta?</T>
              <T style={{ color: cor.mudo }}>{`Este celular tem ${soltas === 1 ? '1 lição feita' : `${soltas} lições feitas`} sem conta. Dá pra levar pra conta de ${modo?.tipo === 'conta' ? modo.sessao.nome : ''}, junto com o que ela já tem.`}</T>
              <Botao titulo="Juntar" onPress={() => responderOferta(true)} />
              <Botao tipo="secundario" titulo="Deixar separado" onPress={() => responderOferta(false)} />
            </Folha>
          </View>
        </ProvedorRaioX>
      </AlvoDesfoque.Provider>
    </NavCtx.Provider>
  );
}

export default function App() {
  const [ok] = useFonts({ ...INTER, MarckScript_400Regular });
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Rede><ProvedorEstado><ProvedorTela>{ok ? <Rede><Raiz /></Rede> : <View style={{ flex: 1, backgroundColor: cor.fundo }} />}</ProvedorTela></ProvedorEstado></Rede>
    </SafeAreaProvider>
  );
}
