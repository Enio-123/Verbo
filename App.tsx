import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AppState, BackHandler, KeyboardAvoidingView, useColorScheme, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MarckScript_400Regular } from '@expo-google-fonts/marck-script';
import { useFonts } from 'expo-font';
import { prepararVozes } from './src/audio/tocar';
import { curso } from './src/curso';
import { gerarLicao, regraId } from './src/motor/gerador';
import { ineditasLivres, regraDe, unidadeAtual } from './src/motor/progresso';
import { NavCtx, sairDaTela, type Tela } from './src/nav';
import { jeito, linguaDoId, trocarLingua } from './src/lingua';
import { anel, cor, fonte, LETRAS, mistura, tema } from './src/theme';
import { Bandeira } from './src/ui/Bandeira';
import { Botao } from './src/ui/Botao';
import { Folha } from './src/ui/Folha';
import { Gota } from './src/ui/Gota';
import { ProvedorRaioX } from './src/ui/RaioX';
import { ProvedorTela } from './src/ui/ProvedorTela';
import { Rede } from './src/ui/Rede';
import { Glifo, Simbolo, type NomeSimbolo } from './src/ui/Simbolo';
import { T } from './src/ui/Texto';
import { Pressable } from './src/ui/Toque';
import { ProvedorEstado, hojeLocal, ofensivaAtual, ofensivaAoConcluir, useEstado } from './src/store';
import { Trilha } from './src/telas/Trilha';
import { Praticar } from './src/telas/Praticar';
import { Revisao, itensVencidos, montarRevisao } from './src/telas/Revisao';
import { Perfil } from './src/telas/Perfil';
import { Licao } from './src/telas/Licao';
import { Entrar } from './src/telas/Entrar';
import { Comeco, PrimeiraVez } from './src/telas/Comeco';
import { TELAS } from './src/telas';
import { pararFala } from './src/voz';

type Aba = 'trilha' | 'praticar' | 'revisao' | 'perfil';
const ABAS: { k: Aba; rot: string; nome?: NomeSimbolo }[] = [
  { k: 'trilha', rot: 'Trilha', nome: 'casa' },
  { k: 'praticar', rot: 'Praticar', nome: 'peca' },
  { k: 'revisao', rot: 'Revisão', nome: 'cerebro' },
  { k: 'perfil', rot: 'Perfil' },
];

/** `ocupado`: avisa se tem atividade aberta, porque trocar a cor do app no meio dela faria a pessoa perder a lição. */
function Raiz({ ocupado }: { ocupado: (sim: boolean) => void }) {
  const ins = useSafeAreaInsets();
  const { estado, carregado, modo, registrar, concluirLicao, fazer, mudar, oferta, responderOferta } = useEstado();
  const [aba, setAba] = useState<Aba>('trilha');
  const [niveis, setNiveis] = useState(false);
  const [pilha, setPilha] = useState<Tela[]>([]);
  const aberta = pilha[pilha.length - 1];
  useEffect(() => { ocupado(!!aberta); return () => ocupado(false); }, [!!aberta]);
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
  const abrirLicao = useCallback((u: Parameters<typeof gerarLicao>[0], n: number) => {
    const l = gerarLicao(u, n, { revisao: montarRevisao(itensVencidos(estado.cartoes).filter(id => id !== regraId(u.id)), uid => regraDe(estado, uid).vistas, 3), inedita: uid => ineditasLivres(estado, uid), visto: id => !!estado.cartoes[id] });
    nav.ir({ k: 'licao', id: l.id, titulo: `${u.titulo}, ${l.titulo.toLowerCase()}`, ex: l.ex, ouvido: true });
  }, [estado]);

  const soltas = Object.keys(oferta?.feitas ?? {}).length;
  const vencidos = useMemo(() => itensVencidos(estado.cartoes).length, [estado.cartoes, aberta, aba]);
  if (!carregado) return <View style={{ flex: 1, backgroundColor: cor.fundo }} />;

  let conteudo: React.ReactNode;
  if (!modo) conteudo = <Entrar />;
  else if (!aberta && !estado.ajustes.lingua && !Object.keys(estado.feitas).length) conteudo = <PrimeiraVez />;
  else if (!aberta && tema.lingua === 'en' && !estado.ajustes.comecou && !Object.keys(estado.feitas).some(k => linguaDoId(k) === 'en')) conteudo = <Comeco />;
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
  } else conteudo = aba === 'trilha' ? <Trilha abrir={abrirLicao} niveis={niveis} fecharNiveis={() => setNiveis(false)} /> : aba === 'praticar' ? <Praticar /> : aba === 'revisao' ? <Revisao comecar={() => abrirLicao(curso[0], 0)} /> : <Perfil />;

  const nivel = curso[unidadeAtual(estado)].nivel, inteira = !modo || !!aberta || (conteudo as React.ReactElement).type === PrimeiraVez || (conteudo as React.ReactElement).type === Comeco;
  const cima = (
    <View style={{ paddingTop: ins.top, backgroundColor: cor.fundo, zIndex: 2 }}>
      <View style={{ height: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={`Idiomas e níveis. Você está no ${jeito().nome}, ${nivel === 'Alfabeto' ? 'alfabeto' : `nível ${nivel}`}`} onPress={() => { setAba('trilha'); setNiveis(true); }} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 9, height: 46, paddingHorizontal: 8, borderRadius: 14, backgroundColor: pressed ? cor.cartao2 : 'transparent' })}>
          <Bandeira pais={jeito().chapeu} tam={40} />
          <Glifo nome="seta" cor={cor.mudo} tam={22} />
        </Pressable>
        <View accessible accessibilityLabel={`Ofensiva de ${of} ${of === 1 ? 'dia' : 'dias'}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, height: 46, paddingHorizontal: 8 }}>
          <Simbolo nome="fogo" tam={32} apagado={!of} />
          <T style={{ fontFamily: fonte.b, fontSize: 18, color: of ? cor.destaque : cor.fraco }}>{of}</T>
        </View>
      </View>
    </View>
  );
  const abas = (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingTop: 8, paddingBottom: ins.bottom + 8, paddingHorizontal: 10, borderTopWidth: 2, borderColor: cor.linha, backgroundColor: cor.fundo }}>
      {ABAS.map(({ k, rot, nome }) => {
        const on = aba === k;
        return (
          <Pressable key={k} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={k === 'revisao' && vencidos ? `${rot}, ${vencidos} pra revisar` : rot} onPress={() => setAba(k)} style={{ flex: 1, alignItems: 'center' }}>
            {/* collapsable: no Android, a peça que nasce invisível e depois ganha cor perde o canto redondo se for juntada com a de fora */}
            <View collapsable={false} style={{ width: 64, height: 54, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? mistura(cor.marca, cor.fundo, 0.18) : 'transparent', ...(on ? anel(cor.marca, 2.5) : null) }}>
              {nome ? <Simbolo nome={nome} tam={36} /> : <Gota tam={40} parada chapeu={null} />}
              {k === 'revisao' && vencidos ? <View style={{ position: 'absolute', right: 9, top: 6, width: 13, height: 13, borderRadius: 7, backgroundColor: cor.errado, borderWidth: 2, borderColor: cor.fundo }} /> : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
  const dentro = <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>{conteudo}</KeyboardAvoidingView>;
  return (
    <NavCtx.Provider value={nav}>
      <ProvedorRaioX>
        <View style={{ flex: 1, backgroundColor: cor.fundo }}>
          {inteira ? dentro : <>{cima}{dentro}{abas}</>}
          <Folha aberta={!!oferta && modo?.tipo === 'conta'} fechar={() => responderOferta(false)}>
            <T v="sub">Juntar com esta conta?</T>
            <T style={{ color: cor.mudo }}>{`Este celular tem ${soltas === 1 ? '1 lição feita' : `${soltas} lições feitas`} sem conta. Dá pra levar pra conta de ${modo?.tipo === 'conta' ? modo.sessao.nome : ''}, junto com o que ela já tem.`}</T>
            <Botao titulo="Juntar" onPress={() => responderOferta(true)} />
            <Botao tipo="secundario" titulo="Deixar separado" onPress={() => responderOferta(false)} />
          </Folha>
        </View>
      </ProvedorRaioX>
    </NavCtx.Provider>
  );
}

/** Veste o app com a língua que a pessoa estuda e com o fundo do celular. Cada troca desenha tudo de novo, e espera a atividade aberta terminar. */
function Vestido() {
  const { estado, carregado } = useEstado(), celular = useColorScheme(), { lingua = 'ru', fundo } = estado.ajustes;
  const claro = fundo ? fundo === 'claro' : celular === 'light', quer = `${claro ? 'claro' : 'escuro'}-${lingua}`;
  const [roupa, setRoupa] = useState(''), [ocupada, setOcupada] = useState(false);
  useEffect(() => {
    if (!carregado || roupa === quer || (ocupada && roupa.endsWith(lingua))) return;
    trocarLingua(claro, lingua); setRoupa(quer);
    SystemUI.setBackgroundColorAsync(cor.fundo).catch(() => {});
  }, [quer, carregado, ocupada]);
  return (
    <>
      <StatusBar style={tema.claro ? 'dark' : 'light'} />
      {roupa ? <ProvedorTela key={roupa}><Rede><Raiz ocupado={setOcupada} /></Rede></ProvedorTela> : null}
    </>
  );
}

export default function App() {
  const [ok] = useFonts({ ...LETRAS, MarckScript_400Regular }), claro = useColorScheme() === 'light';
  return (
    <SafeAreaProvider style={{ backgroundColor: claro ? '#FFFFFF' : '#1B1410' }}>
      <Rede><ProvedorEstado>{ok ? <Vestido /> : null}</ProvedorEstado></Rede>
    </SafeAreaProvider>
  );
}
