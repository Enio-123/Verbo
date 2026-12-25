import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { ingles } from '../lingua';
import { metodoDe } from '../metodo';
import { Ex, outraDaMesmaRegra } from '../motor/gerador';
import { exNoSeuGenero } from '../motor/genero';
import { acesa, guardarFala, ineditasLivres, marcarDecifrada, marcarInedita, marcarPapel, regraDe, terminaParada } from '../motor/progresso';
import { novosNaTela } from '../motor/tela';
import { comAcento } from '../motor/texto';
import { Saida } from '../nav';
import { useEstado } from '../store';
import { anel, cor, fonte, mistura, peca } from '../theme';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';
import { Botao } from '../ui/Botao';
import { Gota } from '../ui/Gota';
import { Quadro, TOM } from '../ui/Quadro';
import { Glifo, Simbolo, type NomeSimbolo } from '../ui/Simbolo';
import { ListaConsertos } from '../ui/Consertos';
import { Ru } from '../ui/Ru';
import { Resultado } from '../exercicios/comum';
import { Escolha } from '../exercicios/Escolha';
import { Nova } from '../exercicios/Nova';
import { Montar } from '../exercicios/Montar';
import { Pares } from '../exercicios/Pares';
import { Ouvir } from '../exercicios/Ouvir';
import { Falar } from '../exercicios/Falar';
import { Lacuna } from '../exercicios/Lacuna';
import { Acento, Decifrar, Inedita, Sentido } from '../exercicios/Metodo';
import { Batida, Conserto, Emendado, Ouvido, Particula, Tempo } from '../exercicios/Brasil';
import { Aspecto, Mapa, Peca } from '../exercicios/Pecas';
import { falar, pararFala } from '../voz';
import { temOuvido, TreinoOuvido } from './Ouvido';

const ELOGIOS = ['Muito bem', 'Isso', 'Perfeito', 'Mandou bem', 'Certo'];
const EXERCICIO: Record<Ex['t'], React.ComponentType<any>> = { nova: Nova, decifrar: Decifrar, escolha: Escolha, imagem: Escolha, pares: Pares, montar: Montar, ouvir: Ouvir, falar: Falar, lacuna: Lacuna, sentido: Sentido, inedita: Inedita, acento: (p: any) => (ingles() ? <Batida {...p} /> : <Acento {...p} />), peca: Peca, mapa: Mapa, aspecto: Aspecto, ouvido: Ouvido, particula: Particula, emendado: Emendado, tempo: Tempo, conserto: Conserto };
const RUSSO = /[А-Яа-яЁё]/;

/** A resposta certa está na língua estudada, e não em português. */
const noIdioma = (r: Resultado) => (r.certaPt === undefined ? ingles() || RUSSO.test(r.certa) : !r.certaPt);

export type Notas = { id: string; nota: number }[];
type Conserto = { ru: string; dito: string; porque: string };
type Props = { /** só as lições da trilha têm */ id?: string; titulo: string; exercicios: Ex[]; ofensiva: number; ouvido?: boolean; /** grava assim que a lição acaba */ onFim: (notas: Notas) => void; onSair: (notas: Notas) => void; onFechar: () => void };

/** O app vira russo aos poucos: o que muda de idioma na tela com a parada que terminou. */
function Viraram({ itens }: { itens: { pt: string; ru: string }[] }) {
  const mostra = itens.slice(0, 5), resto = itens.length - mostra.length;
  return (
    <View style={{ ...peca(), alignSelf: 'stretch', padding: 16, gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Simbolo nome="telefone" tam={36} /><T v="sub" style={{ flex: 1 }}>Na sua tela, agora em russo</T></View>
      <View style={{ gap: 2 }}>
        {mostra.map(i => (
          <Pressable key={i.pt} accessibilityRole="button" accessibilityLabel={`Ouvir ${comAcento(i.ru)}, ${i.pt}`} onPress={() => falar(i.ru, { quem: 'gota' })} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 36 }}>
            <Glifo nome="som" cor={cor.mudo} tam={19} />
            <T tela={false} style={{ flex: 1, fontFamily: fonte.s }}>{comAcento(i.ru)}</T>
            <T tela={false} style={{ flex: 1, color: cor.mudo }}>{i.pt}</T>
          </Pressable>
        ))}
      </View>
      <T v="mini">{resto > 0 ? `E mais ${resto}. ` : ''}Segure qualquer texto em russo pra ver em português.</T>
    </View>
  );
}

export function Licao({ id, titulo, exercicios, ofensiva, ouvido, onFim, onSair, onFechar }: Props) {
  const ins = useSafeAreaInsets();
  const { estado, mudar } = useEstado();
  const [aquecendo, setAquecendo] = useState(() => !!ouvido && temOuvido(estado));
  const [fila, setFila] = useState<Ex[]>(exercicios);
  const [pos, setPos] = useState(0);
  const [pronto, setPronto] = useState(false);
  const [res, setRes] = useState<Resultado | null>(null);
  const [fim, setFim] = useState(false);
  const verificar = useRef<(() => Resultado | null) | null>(null);
  const notas = useRef(new Map<string, number>());
  const extras = useRef(new Set<Ex>()); // repetidos e "outra frase": não geram mais repetição
  const acertos = useRef(0), avaliados = useRef(0), pontes = useRef(new Set<string>());
  const [consertos, setConsertos] = useState<Conserto[]>([]);
  const [regraAntes] = useState(() => new Set(Object.keys(estado.regras).filter(u => acesa(estado, u))));
  const [prova, setProva] = useState(false); // a próxima é outra frase da mesma regra
  const ex = fila[pos], chave = `${pos}-${ex?.id}`, falo = estado.ajustes.falo;
  const mostrado = useMemo(() => ex && exNoSeuGenero(ex, falo), [ex, falo]);
  const lista = (): Notas => [...notas.current].map(([id, nota]) => ({ id, nota }));

  function aplicar(r: Resultado) {
    const extra = extras.current.has(ex), certo = r.v !== 'errado', novas: Ex[] = [];
    if (certo && r.regra?.tipo === 'inedita' && r.regra.item) {
      const { unidade, item } = r.regra, nova = !regraDe(estado, unidade).vistas.includes(item);
      const acendeu = !extra && !acesa(estado, unidade) && acesa(marcarInedita(estado, unidade, item, true), unidade);
      r = { ...r, titulo: acendeu ? 'A regra acendeu' : nova ? 'Certo, e era inédita' : 'Certo', porque: !acendeu ? undefined : nova ? 'Você acertou em três frases que nunca tinha visto. Isso não é decorar, é entender.' : 'Você acertou três frases diferentes, e nesta você já tinha errado. Agora sabe por quê.' };
    }
    // "Você já faz isso em português" aparece uma vez por regra em cada lição
    const uid = r.regra?.unidade ?? ex.id.split(':')[0], ponte = r.ponte ?? (!certo && !pontes.current.has(uid) && ['lacuna', 'sentido', 'inedita'].includes(ex.t) ? metodoDe(uid)?.ponte : undefined);
    if (ponte) pontes.current.add(uid);
    // na primeira frase com cor, uma linha explica o que a cor quer dizer
    const cor1 = !estado.ajustes.viuCor && ex.t === 'montar' && !!r.papeis?.length;
    setRes({ ...r, ponte, aviso: cor1 ? 'A cor do final mostra o papel da palavra na frase. Segure uma palavra pra ver qual é.' : r.aviso });
    if (!extra) for (const n of r.notas) if (n.id.includes(':')) notas.current.set(n.id, Math.min(notas.current.get(n.id) ?? 9, n.nota));
    if (ex.t !== 'nova' && !extra) { avaliados.current += 1; if (certo) acertos.current += 1; }
    mudar(e => {
      let s = e;
      for (const p of r.papeis ?? []) s = marcarPapel(s, p, certo);
      if (r.regra?.tipo === 'decifrar') s = marcarDecifrada(s, r.regra.unidade);
      if (r.regra?.tipo === 'inedita' && r.regra.item && !extra) s = marcarInedita(s, r.regra.unidade, r.regra.item, certo);
      if (cor1) s = { ...s, ajustes: { ...s.ajustes, viuCor: true } };
      if (r.fala) s = guardarFala(s, { ...r.fala, em: Date.now() });
      return s;
    });
    if (r.fala) setConsertos(c => (c.some(x => x.ru === r.fala!.ru) ? c : [...c, r.fala!]));
    let outra: Ex | null = null;
    if (!certo) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      if (!extra && ex.t !== 'nova' && ex.t !== 'decifrar') {
        if ([...extras.current].filter(x => fila.includes(x)).length < 8) outra = outraDaMesmaRegra(ex, fila);
        let volta: Ex = ex;
        if (ex.t === 'inedita') { const l = ineditasLivres(estado, ex.unidade), it = l.novas && fila.filter(f => f.t === 'inedita').length < exercicios.filter(f => f.t === 'inedita').length + 2 ? l.itens.find(i => i !== ex.item && !fila.some(f => f.t === 'inedita' && f.item === i)) : undefined; volta = it ? { ...ex, item: it, nova: true } : { ...ex, nova: false }; if (!it) extras.current.add(volta); }
        else { volta = { ...ex }; extras.current.add(volta); }
        novas.push(volta);
      }
    } else Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (outra) extras.current.add(outra);
    if (outra || novas.length) setFila(f => [...f.slice(0, pos + 1), ...(outra ? [outra] : []), ...f.slice(pos + 1), ...novas]);
    setProva(!!outra);
  }
  function avancar() {
    pararFala();
    setRes(null); setPronto(false); setProva(false); verificar.current = null;
    if (pos + 1 >= fila.length) setFim(true); else setPos(p => p + 1);
  }
  const props = {
    ex: mostrado, travado: !!res,
    onPronto: (f: (() => Resultado | null) | null) => { verificar.current = f; setPronto(!!f); },
    onAuto: (r: Resultado) => aplicar(r),
    onPular: () => { setFila(f => f.filter((x, i) => i <= pos || x.t !== 'falar')); pararFala(); setRes(null); setPronto(false); verificar.current = null; if (!fila.some((x, i) => i > pos && x.t !== 'falar')) setFim(true); else setPos(p => p + 1); },
  };
  const sobe = useRef(new Animated.Value(0)).current;
  useEffect(() => { if (!res) return; sobe.setValue(24); Animated.timing(sobe, { toValue: 0, duration: 200, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(); }, [res]);
  const acendeu = useMemo(() => (fim ? Object.keys(estado.regras).filter(u => acesa(estado, u) && !regraAntes.has(u)) : []), [fim]);
  // terminou a parada: estes textos do app passam a aparecer em russo. Os curtos primeiro, na ordem das telas principais
  const viraram = useMemo(() => { const u = fim && !estado.ajustes.semRusso ? terminaParada(estado, id) : null; return u === null ? [] : novosNaTela(u).sort((a, b) => +(a.pt.length > 34) - +(b.pt.length > 34)); }, [fim]);
  // os dois cálculos de cima precisam do progresso de antes: só depois deles a lição é gravada
  useEffect(() => { if (fim) onFim(lista()); }, [fim]);

  if (aquecendo) return <TreinoOuvido dentroDaLicao sair={() => onSair([])} onFim={() => { pararFala(); setAquecendo(false); }} />;

  if (fim) {
    const pct = Math.round((acertos.current / Math.max(1, avaliados.current)) * 100);
    const placar = (rot: string, nome: NomeSimbolo, valor: string) => (
      <View accessible accessibilityLabel={`${rot}: ${valor}`} style={{ ...peca(), flex: 1, alignItems: 'center', paddingVertical: 16, gap: 4 }}>
        <Simbolo nome={nome} tam={50} />
        <T style={{ fontFamily: fonte.b, fontSize: 28, lineHeight: 36 }}>{valor}</T>
        <T v="mini" style={{ fontFamily: fonte.s }}>{rot}</T>
      </View>
    );
    return (
      <View style={{ flex: 1, paddingTop: ins.top + 12, paddingBottom: ins.bottom + 16, paddingHorizontal: 20 }}>
        <Saida sair={onFechar} />
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center', gap: 14, paddingVertical: 24, paddingHorizontal: 4 }}>
          <Gota tam={184} humor="feliz" />
          <T v="titulo" style={{ textAlign: 'center' }}>Lição concluída</T>
          <T tela style={{ color: cor.mudo, textAlign: 'center' }}>{titulo}</T>
          <View style={{ flexDirection: 'row', gap: 12, marginTop: 10, alignSelf: 'stretch' }}>
            {placar('Acertos', 'alvo', `${pct}%`)}
            {placar('Ofensiva', 'fogo', `${ofensiva}`)}
          </View>
          {acendeu.map(u => (
            <View key={u} style={{ ...peca({ fundo: mistura(cor.marca, cor.cartao, 0.16) }), ...anel(cor.marca, 2), alignSelf: 'stretch', padding: 16, flexDirection: 'row', gap: 12 }}>
              <Simbolo nome="lampada" tam={44} />
              <View style={{ flex: 1, gap: 2 }}><T v="sub" style={{ color: cor.destaque }}>Uma regra acendeu</T><T>{comAcento(metodoDe(u)?.regra ?? '')}</T></View>
            </View>
          ))}
          {viraram.length ? <Viraram itens={viraram} /> : null}
          {consertos.length ? <ListaConsertos itens={consertos} /> : null}
        </ScrollView>
        <Botao titulo="Continuar" onPress={onFechar} />
      </View>
    );
  }

  const Comp = EXERCICIO[ex.t], errado = res?.v === 'errado', mostraCerta = res && !res.esconderCerta && res.certa && (res.v !== 'certo' || ['montar', 'ouvir', 'inedita', 'mapa', 'peca', 'acento'].includes(ex.t));
  const rodape = res ? (
    <Animated.View style={{ transform: [{ translateY: sobe }] }}>
      <ScrollView style={{ maxHeight: 320 }} contentContainerStyle={{ gap: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 2 }}>
          <Gota tam={60} humor={errado ? 'triste' : 'feliz'} />
          <T accessibilityLiveRegion="polite" style={{ flex: 1, color: errado ? cor.errado : res.v === 'quase' ? cor.quase : cor.certo, fontFamily: fonte.b, fontSize: 23, lineHeight: 29 }}>{res.titulo ?? (errado ? 'Por que não é essa' : res.v === 'quase' ? 'Quase' : ELOGIOS[pos % ELOGIOS.length])}</T>
        </View>
        {mostraCerta ? (noIdioma(res) ? <Ru texto={res.certa} tam={20} cores="cheia" /> : <T style={{ fontFamily: fonte.m, fontSize: 19, lineHeight: 26 }}>{res.certa}</T>) : null}
        {res.aviso ? <T v="mini">{comAcento(res.aviso)}</T> : null}
        {res.porque ? <T>{comAcento(res.porque)}</T> : null}
        {res.ponte ? <View style={{ marginTop: 6, gap: 2 }}><T v="mini" style={{ color: cor.destaque, fontFamily: fonte.b }}>Você já faz isso em português</T><T>{comAcento(res.ponte)}</T></View> : null}
      </ScrollView>
      <Botao titulo={errado && prova ? 'Provar em outra frase' : 'Continuar'} tipo={errado ? 'errado' : res.v === 'quase' ? 'quase' : 'certo'} onPress={avancar} style={{ marginTop: 14 }} />
    </Animated.View>
  ) : ex.t === 'pares' ? undefined : (
    <Botao titulo={ex.t === 'nova' ? 'Continuar' : 'Verificar'} desativado={!pronto} onPress={() => { if (ex.t === 'nova') { avancar(); return; } const r = verificar.current?.(); if (r) aplicar(r); }} />
  );
  return (
    <Quadro fechar sair={() => { pararFala(); onSair(lista()); }} progresso={Math.min(1, pos / Math.max(1, fila.length))} chaveTopo={chave} rodape={rodape} tomRodape={!res ? undefined : errado ? TOM.errado : res.v === 'quase' ? TOM.quase : TOM.certo}>
      <Comp key={chave} {...props} />
    </Quadro>
  );
}
