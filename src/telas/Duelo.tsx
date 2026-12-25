// Duelo de um minuto, ao vivo: as mesmas perguntas nos dois celulares e um cabo de guerra no meio.
// Sem ponto e sem ranking: no fim, o que um acertou e o outro errou vira explicação de um pro outro.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { UserMinus } from 'lucide-react-native';
import { DURACAO, grade, ateOnde, perguntasDuelo, versaoDuelo, type Pergunta } from '../motor/duelo';
import { ingles, jeito } from '../lingua';
import { comAcento } from '../motor/texto';
import { useNav } from '../nav';
import * as nuvem from '../nuvem';
import type { Pessoa, Sala } from '../nuvem';
import { useEstado } from '../store';
import { cor, fonte, peca, raio } from '../theme';
import { Simbolo } from '../ui/Simbolo';
import { BotaoSom, Cartao } from '../exercicios/comum';
import { FraseComBuraco } from '../exercicios/Lacuna';
import { Botao } from '../ui/Botao';
import { Folha, caixa } from '../ui/Folha';
import { Gota, type Humor } from '../ui/Gota';
import { Quadro } from '../ui/Quadro';
import { Ru } from '../ui/Ru';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';
import { falar, pararFala } from '../voz';
import { esperar } from './papo';

const primeiro = (nome: string) => nome.trim().split(/\s+/)[0];
const codigoDe = (e: unknown) => (e as { codigo?: string })?.codigo;
const msgDe = (e: unknown) => (codigoDe(e) === 'versao_diferente' ? `Os dois celulares precisam estar na mesma língua e com o Verbo atualizado. Aqui está no ${jeito().nome}.` : (e as Error)?.message || 'Não deu certo. Tente de novo.');

export function TelaDuelo() {
  const { estado, modo, sairConta } = useEstado(), { voltar } = useNav();
  const token = modo?.tipo === 'conta' ? modo.sessao.token : null, ate = ateOnde(estado);
  const [sala, setSala] = useState<Sala | null>(null), [ini, setIni] = useState<{ parceiros: Pessoa[]; convite: Pessoa | null } | null>(null);
  const [dizer, setDizer] = useState(false), [erro, setErro] = useState(''), [ocupado, setOcupado] = useState(false), [tirar, setTirar] = useState<Pessoa | null>(null), viva = useRef(true);
  useEffect(() => { viva.current = true; return () => { viva.current = false; }; }, []);
  // enquanto a tela está aberta, olha se alguém está chamando
  useEffect(() => {
    if (!token || sala) return;
    let v = true;
    (async () => {
      while (v) {
        try { const r = await nuvem.dueloInicio(token); if (!v) return; setIni(r); setErro(x => (x === SEM_REDE ? '' : x)); } catch (e) { if (!v) return; setErro(codigoDe(e) ? msgDe(e) : SEM_REDE); if (codigoDe(e) === 'PGRST202') return; }
        await esperar(2500);
      }
    })();
    return () => { v = false; };
  }, [token, !sala]);
  const abrir = async (f: () => Promise<Sala>) => {
    if (ocupado) return false;
    setErro(''); setOcupado(true);
    try { const s = await f(); if (viva.current) { setSala(s); setDizer(false); } else nuvem.dueloSair(token!, s.id); return true; } catch (e) { if (viva.current) setErro(msgDe(e)); return false; } finally { if (viva.current) setOcupado(false); }
  };
  const chamar = (p: Pessoa) => abrir(() => nuvem.dueloChamar(token!, p.usuario, ate, versaoDuelo()));

  if (!token) {
    return (
      <Quadro titulo="Duelo de um minuto" sair={voltar} rodape={<Botao titulo="Entrar ou criar conta" onPress={() => { voltar(); sairConta(); }} />}>
        <View style={{ alignItems: 'center', gap: 14, paddingTop: 30 }}><Par /><T v="sub" style={{ textAlign: 'center' }}>O duelo junta dois celulares</T><T style={{ color: cor.mudo, textAlign: 'center' }}>Pra um achar o outro, cada um precisa da própria conta. O que você já fez neste aparelho vai junto quando você cria a sua.</T></View>
      </Quadro>
    );
  }
  if (sala) return <NaSala key={sala.id} token={token} primeira={sala} sair={motivo => { setSala(null); setErro(motivo ?? ''); }} fechar={voltar} deNovo={chamar} />;
  if (dizer) return <Digitar erro={erro} ocupado={ocupado} sair={() => { setErro(''); setDizer(false); }} enviar={c => abrir(() => nuvem.dueloEntrar(token, c, ate, versaoDuelo()))} />;
  const conv = ini?.convite;
  const esquecer = (p: Pessoa) => { setTirar(null); setIni(x => x && { ...x, parceiros: x.parceiros.filter(y => y.usuario !== p.usuario) }); nuvem.dueloEsquecer(token, p.usuario).catch(() => {}); };
  return (
    <Quadro titulo="Duelo de um minuto" sair={voltar} rodape={<View style={{ gap: 10 }}><Botao titulo="Abrir uma sala" desativado={ocupado || !ini} onPress={() => abrir(() => nuvem.dueloCriar(token, ate, versaoDuelo()))} /><Botao tipo="secundario" titulo="Entrar numa sala" desativado={ocupado || !ini} onPress={() => setDizer(true)} /></View>}>
      <View style={{ alignItems: 'center', gap: 12, marginTop: 6, marginBottom: 26 }}><Par /><T style={{ color: cor.mudo, textAlign: 'center' }}>Os dois respondem as mesmas perguntas ao mesmo tempo, só com o que os dois já estudaram.</T></View>
      {conv ? (
        <View style={{ ...peca({ fundo: cor.marcaFundo }), padding: 18, gap: 12, marginBottom: 18 }}><T tela v="sub">{primeiro(conv.nome)} está chamando</T><Botao titulo="Aceitar" desativado={ocupado} onPress={() => chamar(conv)} /></View>
      ) : null}
      {ini?.parceiros.length ? (
        <View style={{ gap: 10, marginBottom: 18 }}>
          <T v="rotulo" style={{ color: cor.mudo, marginLeft: 4 }}>Quem já jogou com você</T>
          {ini.parceiros.map(p => (
            <View key={p.usuario} style={{ ...caixa(), flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 12 }}>
              <View style={{ flex: 1 }}><T tela={false} numberOfLines={1} style={{ fontFamily: fonte.s, fontSize: 17 }}>{p.nome}</T><T tela={false} numberOfLines={1} v="mini">@{p.usuario}</T></View>
              <Pressable accessibilityRole="button" accessibilityLabel={`Tirar ${p.nome} da lista`} onPress={() => setTirar(p)} style={{ width: 46, height: 46, alignItems: 'center', justifyContent: 'center' }}><UserMinus size={20} color={cor.mudo} /></Pressable>
              <Botao titulo="Chamar" desativado={ocupado} onPress={() => chamar(p)} style={{ minHeight: 46 }} />
            </View>
          ))}
        </View>
      ) : null}
      {!ini && !erro ? <ActivityIndicator color={cor.destaque} /> : null}
      {erro ? <T accessibilityLiveRegion="polite" style={{ color: cor.errado, textAlign: 'center' }}>{erro}</T> : null}
      <Folha aberta={!!tirar} fechar={() => setTirar(null)}>
        <T tela={false} v="sub" style={{ fontFamily: fonte.b, fontSize: 22 }}>Tirar {primeiro(tirar?.nome ?? '')} da lista?</T>
        <T tela={false} style={{ color: cor.mudo }}>Um deixa de aparecer na lista do outro. Pra jogar de novo, é só um abrir uma sala e o outro entrar com as três palavras.</T>
        <Botao titulo="Deixar na lista" onPress={() => setTirar(null)} />
        <Botao tipo="secundario" titulo="Tirar da lista" onPress={() => tirar && esquecer(tirar)} />
      </Folha>
    </Quadro>
  );
}
const SEM_REDE = 'Sem internet. O duelo precisa dela pra ligar os dois celulares.';

function Par() {
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}><Gota tam={84} parada /><Simbolo nome="raio" tam={44} /><Gota tam={84} parada gelo /></View>;
}

/** As três palavras que o outro está dizendo em voz alta, tocadas na ordem. */
function Digitar({ sair, enviar, erro, ocupado }: { sair: () => void; enviar: (codigo: string) => Promise<boolean>; erro: string; ocupado: boolean }) {
  const [sel, setSel] = useState<number[]>([]);
  async function tocar(i: number) {
    if (ocupado) return;
    const s = sel.includes(i) ? sel.filter(x => x !== i) : [...sel, i];
    setSel(s);
    if (s.length === 3 && !(await enviar(s.join('-')))) setSel([]);
  }
  return (
    <Quadro titulo="Entrar numa sala" sair={sair}>
      <T v="sub" style={{ marginBottom: 6 }}>Que palavras você está ouvindo?</T>
      <T style={{ color: cor.mudo, marginBottom: 20 }}>Quem abriu a sala lê três palavras em voz alta. Toque nelas na mesma ordem.</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
        {grade().map((g, i) => {
          const k = sel.indexOf(i);
          return (
            <Pressable key={g.ru} accessibilityRole="button" accessibilityLabel={comAcento(g.ru)} accessibilityState={{ selected: k >= 0 }} onPress={() => { Haptics.selectionAsync().catch(() => {}); tocar(i); }} style={({ pressed }) => ({ width: '22%', flexGrow: 1, height: 64, borderRadius: raio.m, alignItems: 'center', justifyContent: 'center', borderWidth: k >= 0 ? 1.5 : 1, borderColor: k >= 0 ? cor.marca : cor.linha, backgroundColor: k >= 0 ? cor.marcaFundo : cor.cartao, opacity: pressed ? 0.8 : 1 })}>
              <T style={{ fontFamily: fonte.m, fontSize: 17 }}>{comAcento(g.ru)}</T>
              {k >= 0 ? <T style={{ position: 'absolute', top: 4, right: 9, fontFamily: fonte.b, fontSize: 13, lineHeight: 17, color: cor.destaque }}>{k + 1}</T> : null}
            </Pressable>
          );
        })}
      </View>
      <View style={{ minHeight: 60, justifyContent: 'center', marginTop: 12 }}>{ocupado ? <ActivityIndicator color={cor.destaque} /> : erro ? <T accessibilityLiveRegion="polite" style={{ color: cor.errado, textAlign: 'center' }}>{erro}</T> : null}</View>
    </Quadro>
  );
}

/** Cabo de guerra: a corda corre pro lado de quem acertou mais até agora. */
function Cabo({ d, nome, eu, outro }: { d: number; nome: string; eu: Humor; outro: Humor }) {
  const x = useRef(new Animated.Value(0)).current, [l, setL] = useState(372), folga = Math.max(20, (l - 236) / 2);
  useEffect(() => { Animated.spring(x, { toValue: Math.max(-1, Math.min(1, -d / 6)), friction: 7, tension: 50, useNativeDriver: true }).start(); }, [d]);
  return (
    <View accessible accessibilityLabel={d > 0 ? 'Você está puxando mais' : d < 0 ? `${nome} está puxando mais` : 'Empatado'} onLayout={e => setL(e.nativeEvent.layout.width)} style={{ height: 104, marginBottom: 14 }}>
      <View style={{ position: 'absolute', left: l / 2 - 1, top: 6, width: 2, height: 62, borderRadius: 1, backgroundColor: cor.borda }} />
      <Animated.View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', transform: [{ translateX: x.interpolate({ inputRange: [-1, 1], outputRange: [-folga, folga] }) }] }}>
        <View style={{ alignItems: 'center' }}><Gota tam={64} humor={eu} /><T v="mini" style={{ color: cor.destaque, fontFamily: fonte.s }}>Você</T></View>
        <View style={{ width: 108, height: 5, borderRadius: 3, backgroundColor: '#8C7752', marginHorizontal: -6, marginBottom: 14, alignItems: 'center', justifyContent: 'center' }}><View style={{ width: 13, height: 22, borderRadius: 4, backgroundColor: cor.texto }} /></View>
        <View style={{ alignItems: 'center' }}><Gota tam={64} humor={outro} gelo /><T v="mini" numberOfLines={1} style={{ maxWidth: 90, fontFamily: fonte.s }}>{nome}</T></View>
      </Animated.View>
    </View>
  );
}

const soma = (a: number[]) => a.reduce((s, x) => s + x, 0);
const conta3 = () => (ingles() ? ['one', 'two', 'three'] : ['оди`н', 'два', 'три']);
function NaSala({ token, primeira, sair, fechar, deNovo }: { token: string; primeira: Sala; /** com o motivo, quando não foi a pessoa que quis */ sair: (motivo?: string) => void; fechar: () => void; deNovo: (p: Pessoa) => Promise<boolean> }) {
  useKeepAwake();
  const { estado, registrar, fazer } = useEstado();
  const [s, setS] = useState(primeira), [rede, setRede] = useState(true), [agora, setAgora] = useState(primeira.agora), [fim, setFim] = useState(false), [quer, setQuer] = useState(false);
  const [i, setI] = useState(0), [sel, setSel] = useState<string | null>(null), [humor, setHumor] = useState<Humor>('normal'), [dele, setDele] = useState<Humor>('normal');
  const minhas = useRef<number[]>([]), relogio = useRef({ rtt: Infinity, dif: primeira.agora - Date.now() }), saiu = useRef(false), visto = useRef(0), t = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hora = () => Date.now() + relogio.current.dif, comeca = s.comeca, falta = comeca === null ? null : comeca + DURACAO - agora, antes = comeca === null ? null : comeca - agora;
  const qs = useMemo(() => (comeca === null ? [] : perguntasDuelo(s.semente, s.ate)), [comeca !== null]), q = qs[i], nome = s.outro ? primeiro(s.outro.nome) : '';

  // uma ida ao servidor a cada 0,7 segundo: leva as minhas respostas e traz as do outro
  useEffect(() => {
    let v = true;
    (async () => {
      let depois = 0;
      while (v) {
        const t0 = Date.now();
        try {
          const r = await nuvem.dueloPasso(token, s.id, minhas.current);
          if (!v) return;
          const t1 = Date.now(); if (t1 - t0 <= relogio.current.rtt + 60) relogio.current = { rtt: t1 - t0, dif: r.agora - (t0 + t1) / 2 };
          setS(r); setRede(true);
        } catch (e) { if (!v) return; if (codigoDe(e) === 'sala_fechou') { if (minhas.current.length) setFim(true); else sair(s.codigo ? 'Ninguém entrou a tempo e a sala fechou. Abra outra.' : `${primeiro(s.outro?.nome ?? '')} não abriu o Duelo a tempo.`); return; } setRede(false); }
        // depois do apito ainda busca as últimas respostas do outro
        if (comecou.current !== null && hora() > comecou.current + DURACAO && ++depois > 3) { setFim(true); return; }
        await esperar(700);
      }
    })();
    return () => { v = false; };
  }, []);
  const comecou = useRef<number | null>(primeira.comeca); comecou.current = comeca;
  useEffect(() => { if (comeca === null || fim) return; const iv = setInterval(() => setAgora(hora()), 100); return () => clearInterval(iv); }, [comeca, fim]);
  // sem rede no fim, o que chegou até aqui vale
  useEffect(() => { if (falta !== null && falta < -9000) setFim(true); }, [falta !== null && falta < -9000]);
  useEffect(() => () => { pararFala(); if (t.current) clearTimeout(t.current); if (!saiu.current) { saiu.current = true; nuvem.dueloSair(token, s.id); } }, []);
  const conta = antes !== null && antes > 0 && antes <= 3000 ? Math.ceil(antes / 1000) : 0, valendo = falta !== null && falta > 0 && antes! <= 0;
  useEffect(() => { if (conta) falar(conta3()[conta - 1], { quem: 'gota' }); }, [conta]);
  // a Gota do outro reage a cada resposta que chega
  useEffect(() => { if (s.dele.length <= visto.current) return; visto.current = s.dele.length; setDele(s.dele[s.dele.length - 1] ? 'feliz' : 'triste'); const x = setTimeout(() => setDele('normal'), 700); return () => clearTimeout(x); }, [s.dele.length]);

  const registrou = useRef(false);
  useEffect(() => {
    if (!fim || registrou.current) return;
    registrou.current = true;
    if (!minhas.current.length) return;
    // o que errou volta logo na Revisão, se já estava lá
    registrar(qs.slice(0, minhas.current.length).flatMap((x, k) => (!minhas.current[k] && estado.cartoes[x.id] ? [{ id: x.id, nota: 1 }] : [])));
    fazer('duelo');
  }, [fim]);

  function responder(o: string) {
    if (sel !== null || !valendo) return;
    const certo = o === q.certa;
    minhas.current = [...minhas.current, certo ? 1 : 0];
    setSel(o); setHumor(certo ? 'feliz' : 'triste');
    Haptics.notificationAsync(certo ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {});
    t.current = setTimeout(() => { setSel(null); setHumor('normal'); setI(n => n + 1); }, certo ? 260 : 1100);
  }

  if (fim) return <Fim qs={qs} minhas={minhas.current} dele={s.dele} outro={s.outro!} token={token} sair={() => sair()} fechar={fechar} deNovo={deNovo} />;
  const parar = () => setQuer(true);
  if (comeca === null) {
    const ps = s.codigo?.split('-').map(k => grade()[+k]);
    return (
      <Quadro titulo={ps ? 'Sala aberta' : `Chamando ${nome}`} sair={() => sair()} fechar>
        {ps ? (
          <View style={{ gap: 22 }}>
            <View style={{ gap: 6 }}><T v="sub">Diga estas três palavras em voz alta</T><T style={{ color: cor.mudo }}>No outro celular, abra o duelo e entre numa sala. Lá é só tocar nas palavras que ouvir, na ordem.</T></View>
            {ps.map((p, k) => (
              <View key={k} style={{ ...caixa(), flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                <T style={{ fontFamily: fonte.b, fontSize: 17, color: cor.destaque, width: 14 }}>{k + 1}</T>
                <View style={{ flex: 1 }}><Ru texto={p.ru} tam={30} peso="s" /><T tela={false} v="mini">{p.pt}</T></View>
                <BotaoSom texto={p.ru} tam={52} />
              </View>
            ))}
            <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={cor.destaque} /><T style={{ color: cor.mudo }}>Esperando</T></View>
          </View>
        ) : <View style={{ alignItems: 'center', gap: 16, paddingTop: 50 }}><Gota tam={120} gelo humor="dorme" /><T tela v="sub" style={{ textAlign: 'center' }}>Esperando {nome} abrir o Duelo</T><T style={{ color: cor.mudo, textAlign: 'center' }}>O convite aparece na tela do Duelo, no outro celular.</T><ActivityIndicator color={cor.destaque} /></View>}
        {!rede ? <T style={{ color: cor.errado, textAlign: 'center', marginTop: 16 }}>Sem internet. Tentando de novo.</T> : null}
      </Quadro>
    );
  }
  const folha = (
    <Folha aberta={quer} fechar={() => setQuer(false)}>
      <T v="sub" style={{ fontFamily: fonte.b, fontSize: 22 }}>Parar no meio?</T>
      <T tela style={{ color: cor.mudo }}>{`O relógio não para, e ${nome} termina sem você.`}</T>
      <Botao titulo="Continuar jogando" onPress={() => setQuer(false)} />
      <Botao tipo="secundario" titulo="Parar" onPress={() => sair()} />
    </Folha>
  );
  if (antes! > 0) {
    return (
      <Quadro titulo={`Você e ${nome}`} sair={parar} fechar>
        {folha}
        <Cabo d={0} nome={nome} eu="normal" outro="normal" />
        <View style={{ alignItems: 'center', paddingTop: 70, gap: 6 }}>{conta ? <><T style={{ fontFamily: fonte.b, fontSize: 64, lineHeight: 80, color: cor.destaque }}>{comAcento(conta3()[conta - 1])}</T></> : <T v="titulo" style={{ textAlign: 'center' }}>Tudo pronto</T>}<T style={{ color: cor.mudo }}>Um minuto, uma resposta por toque</T></View>
      </Quadro>
    );
  }
  const seg = Math.max(0, Math.ceil(falta! / 1000)), caiu = (s.sumiu ?? 0) > 9000;
  return (
    <Quadro sair={parar} fechar rola={false} progresso={Math.max(0, falta! / DURACAO)} direita={<T style={{ fontFamily: fonte.b, fontSize: 17, minWidth: 26, textAlign: 'right', fontVariant: ['tabular-nums'], color: seg <= 10 ? cor.marca : cor.texto }}>{seg}</T>}>
      {folha}
      <Cabo d={soma(minhas.current) - soma(s.dele)} nome={nome} eu={humor} outro={caiu ? 'dorme' : dele} />
      {caiu || !rede ? <T tela v="mini" style={{ textAlign: 'center', marginBottom: 12 }}>{!rede ? 'Sem internet agora. Suas respostas vão quando ela voltar.' : `${nome} saiu ou ficou sem internet. Dá pra terminar o minuto assim mesmo.`}</T> : null}
      {!valendo ? <View style={{ alignItems: 'center', gap: 10, paddingTop: 40 }}><T v="titulo">Tempo</T><ActivityIndicator color={cor.destaque} /></View> : <Rodada q={q} sel={sel} responder={responder} />}
    </Quadro>
  );
}

const Rodada = React.memo(function Rodada({ q, sel, responder }: { q: Pergunta; sel: string | null; responder: (o: string) => void }) {
  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1, justifyContent: 'center', paddingBottom: 16 }}>
        {q.tipo === 'lacuna' ? <><FraseComBuraco ru={q.frente} sel={sel === null ? null : q.certa} tam={24} /><T tela={false} v="mini" style={{ marginTop: 6 }}>{q.sub}</T></> : (
          <><T tela={false} style={{ fontFamily: fonte.b, fontSize: q.tipo === 'letra' ? 64 : 34, lineHeight: q.tipo === 'letra' ? 76 : 44, textAlign: 'center' }}>{comAcento(q.frente)}</T><T v="mini" style={{ textAlign: 'center' }}>{q.tipo === 'pt' ? 'O que quer dizer?' : q.tipo === 'letra' ? 'Que som tem?' : `Como é em ${jeito().nome}?`}</T></>
        )}
      </View>
      <View style={{ gap: 10 }}>
        {q.op.map(o => <Cartao key={o} rotulo={comAcento(o)} estado={sel === null ? undefined : o === q.certa ? 'certo' : o === sel ? 'errado' : 'apagado'} onPress={() => responder(o)} style={{ minHeight: 60 }}><T tela={false} style={{ fontFamily: fonte.m, fontSize: 19, textAlign: 'center' }}>{comAcento(o)}</T></Cartao>)}
      </View>
    </View>
  );
}, (a, b) => a.q === b.q && a.sel === b.sel);

function Fim({ qs, minhas, dele, outro, token, sair, fechar, deNovo }: { qs: Pergunta[]; minhas: number[]; dele: number[]; outro: Pessoa; token: string; sair: () => void; fechar: () => void; deNovo: (p: Pessoa) => Promise<boolean> }) {
  const nome = primeiro(outro.nome), d = soma(minhas) - soma(dele), juntos = soma(minhas) + soma(dele), [chamou, setChamou] = useState(false), [vai, setVai] = useState(false), [erro, setErro] = useState('');
  const ate = Math.min(minhas.length, dele.length), k = [...Array(ate).keys()];
  const eu = k.filter(i => minhas[i] && !dele[i]), ela = k.filter(i => !minhas[i] && dele[i]), ninguem = k.filter(i => !minhas[i] && !dele[i]);
  // só eu cheguei nessas perguntas: os erros também precisam aparecer
  const resto = minhas.flatMap((x, i) => (i >= ate && !x ? [i] : []));
  useEffect(() => {
    let v = true;
    (async () => { for (let n = 0; v && n < 40; n++) { await esperar(2500); if (!v) return; try { const r = await nuvem.dueloInicio(token); if (v) setChamou(r.convite?.usuario === outro.usuario); } catch {} } })();
    return () => { v = false; };
  }, []);
  const lote = (titulo: string, is: number[], sub?: string) => (!is.length ? null : (
    <View style={{ gap: 10, marginBottom: 24 }}>
      <View style={{ gap: 2 }}><T tela v="sub">{titulo}</T>{sub ? <T tela v="mini">{sub}</T> : null}</View>
      {is.slice(0, 5).map(i => <View key={i} style={{ ...caixa(), flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}><BotaoSom texto={qs[i].ru} tam={42} /><View style={{ flex: 1 }}><Ru texto={qs[i].ru} tam={19} /><T tela={false} v="mini">{comAcento(qs[i].pt)}</T></View></View>)}
    </View>
  ));
  return (
    <Quadro
      titulo="Duelo" sair={sair} fechar chaveTopo="fim"
      rodape={<View style={{ gap: 10 }}>{chamou ? <T tela style={{ textAlign: 'center', fontFamily: fonte.m }}>{nome} quer jogar de novo</T> : erro ? <T style={{ textAlign: 'center', color: cor.errado }}>{erro}</T> : null}<View style={{ flexDirection: 'row', gap: 10 }}><Botao tipo="secundario" titulo="Terminar" style={{ flex: 1 }} onPress={fechar} /><Botao titulo={chamou ? 'Aceitar' : 'Jogar de novo'} desativado={vai} style={{ flex: 1.3 }} onPress={async () => { setVai(true); setErro(''); if (!(await deNovo(outro))) { setVai(false); setErro('Não consegui chamar agora. Tente de novo.'); } }} /></View></View>}
    >
      <View style={{ alignItems: 'center', gap: 8, marginBottom: 26 }}>
        <View style={{ flexDirection: 'row', gap: 18 }}><Gota tam={92} humor={d >= 0 ? 'feliz' : 'normal'} /><Gota tam={92} gelo humor={d <= 0 ? 'feliz' : 'normal'} /></View>
        <T tela v="titulo" style={{ textAlign: 'center' }}>{!dele.length ? `${nome} não chegou a responder` : d > 0 ? 'Você puxou mais' : d < 0 ? `${nome} puxou mais` : 'Deu empate'}</T>
        <T style={{ color: cor.mudo, textAlign: 'center' }}>{!dele.length ? `Você acertou ${soma(minhas)} de ${minhas.length}.` : juntos === 1 ? 'Juntos vocês acertaram uma em um minuto.' : `Juntos vocês acertaram ${juntos} em um minuto.`}</T>
      </View>
      {lote(`Explique pra ${nome}`, eu, `Você acertou, ${nome} errou`)}
      {lote(`Peça pra ${nome} explicar`, ela, `${nome} acertou, você errou`)}
      {lote('Escapou dos dois', ninguem)}
      {lote(dele.length ? `Você errou, e ${nome} não chegou nestas` : 'O que você errou', resto)}
      {!eu.length && !ela.length && !ninguem.length && !resto.length && minhas.length ? <T style={{ textAlign: 'center' }}>Nenhum erro pra explicar.</T> : null}
    </Quadro>
  );
}
