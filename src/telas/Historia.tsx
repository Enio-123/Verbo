// Histórias da Gota: textos curtos com palavras já estudadas e uma ou duas novas.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { ChevronDown, ChevronUp, Languages, Pause, Play } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { curso } from '../curso';
import { historias } from '../conteudo/historias';
import { textoDoItem } from '../motor/gerador';
import { leituraDasHistorias, novidades, type PalavraNova } from '../motor/historia';
import { analisar } from '../motor/lexico';
import { palavrasSabidas } from '../motor/progresso';
import { comAcento, embaralhar, normalizar } from '../motor/texto';
import { useNav } from '../nav';
import { useEstado } from '../store';
import { cor, fonte, raio } from '../theme';
import { Botao } from '../ui/Botao';
import { Gota } from '../ui/Gota';
import { Quadro, type Rolagem } from '../ui/Quadro';
import { Ru } from '../ui/Ru';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';
import { pararFala } from '../voz';
import { BotaoSom, Cartao } from '../exercicios/comum';
import { Lista } from './Lista';
import { falarAteOFim } from './papo';

const NIVEIS = ['A1', 'A2', 'B1', 'B2', 'C1'];
export function TelaHistorias() {
  const { estado } = useEstado(), { voltar, ir } = useNav(), hs = historias();
  const taxas = useMemo(() => { const { firmes, entrando } = palavrasSabidas(estado); return new Map(leituraDasHistorias(i => firmes.has(i) || entrando.has(i)).map(x => [x.id, x.sabe])); }, []);
  const nivel = (d: string) => curso.find(u => u.id === d)?.nivel ?? 'A1';
  return (
    <Quadro titulo="Histórias da Gota" sair={voltar} guarda>
      <T style={{ color: cor.mudo, marginBottom: 18 }}>Cada uma traz duas ou três palavras novas, que entram na sua revisão. Tudo que você ainda não viu vem marcado em âmbar.</T>
      {NIVEIS.map(n => (
        <Lista key={n} titulo={n} itens={hs.filter(h => nivel(h.desde) === n).map(h => ({ id: h.id, desde: h.desde, titulo: h.titulo, sub: (taxas.get(h.id) ?? 0) > 0.05 ? `${h.pt}\n${Math.round(taxas.get(h.id)! * 100)}% das palavras você já estudou` : h.pt, traducao: (taxas.get(h.id) ?? 0) <= 0.05, feito: !!estado.feito[`historia:${h.id}`], abrir: () => ir({ k: 'historia', id: h.id }) }))} />
      ))}
    </Quadro>
  );
}

export function Pergunta({ q, op, aoResponder }: { q: string; op: string[]; aoResponder: (certa: boolean) => void }) {
  const [sel, setSel] = useState<number | null>(null);
  const ordem = useMemo(() => embaralhar(op.map((_, i) => i)), [q]);
  return (
    <View style={{ gap: 12 }}>
      <T tela={false} v="sub" style={{ fontFamily: fonte.b, fontSize: 22, marginBottom: 8 }}>{q}</T>
      {ordem.map(i => (
        <Cartao key={i} rotulo={op[i]} estado={sel === null ? undefined : i === 0 ? 'certo' : i === sel ? 'errado' : undefined} onPress={sel === null ? () => { setSel(i); Haptics.notificationAsync(i === 0 ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {}); aoResponder(i === 0); } : undefined}>
          <T tela={false} style={{ fontFamily: fonte.m, fontSize: 18 }}>{op[i]}</T>
        </Cartao>
      ))}
    </View>
  );
}

export function TelaHistoria({ id }: { id: string }) {
  const h = historias().find(x => x.id === id)!;
  const { estado, registrar, fazer } = useEstado(), { voltar } = useNav();
  const [ativa, setAtiva] = useState<{ l: number; i: number } | null>(null);
  const [tocando, setTocando] = useState(false);
  const [trad, setTrad] = useState(false);
  const [fase, setFase] = useState<'ler' | number | 'fim'>('ler');
  const [resp, setResp] = useState<boolean | null>(null);
  const [certas, setCertas] = useState(0);
  const sv = useRef<Rolagem>(null), ys = useRef<number[]>([]), vez = useRef(0), base = useRef(0);
  // o que a pessoa sabia ao abrir: a lista não muda no meio da leitura
  const [sabia] = useState(() => { const { firmes, entrando } = palavrasSabidas(estado); return new Set([...firmes, ...entrando]); });
  const { marcas: destaques, outras } = useMemo(() => novidades(h, sabia), [h]);
  const [entraram, setEntraram] = useState<PalavraNova[]>([]);
  const [guardou, setGuardou] = useState(false);
  useEffect(() => () => { vez.current = -1; pararFala(); }, []);

  async function tocar(de: number) {
    const eu = ++vez.current; setTocando(true);
    for (let l = de; l < h.linhas.length; l++) {
      if (vez.current !== eu) return;
      setAtiva({ l, i: -1 }); sv.current?.scrollTo({ y: Math.max(0, base.current + (ys.current[l] ?? 0) - 120), animated: true });
      await falarAteOFim(h.linhas[l].ru, { aoPalavra: i => { if (vez.current === eu) setAtiva({ l, i }); } });
    }
    if (vez.current === eu) { setTocando(false); setAtiva(null); }
  }
  const pausar = () => { vez.current++; pararFala(); setTocando(false); };
  function acabar() {
    // as palavras novas entram na revisão, menos as que já estão lá por causa de uma lição ou de outra história
    const la = new Set(Object.keys(estado.cartoes).map(id => normalizar(textoDoItem(id) ?? '')));
    const vao = h.novas.map((n, i) => ({ n, id: `hi:${h.id}.${i}` })).filter(x => !la.has(normalizar(x.n.ru)) && !analisar(x.n.ru).every(t => t.lema && sabia.has(t.lema.i)));
    registrar(vao.map(x => ({ id: x.id, nota: 3 }))); setEntraram(vao.map(x => x.n));
    fazer(`historia:${h.id}`); setFase('fim');
  }

  if (fase === 'fim') {
    return (
      <Quadro titulo={comAcento(h.titulo)} sair={voltar} fechar chaveTopo="fim" rodape={<Botao titulo="Terminar" onPress={voltar} />}>
        <View style={{ alignItems: 'center', gap: 12, paddingTop: 30, marginBottom: 26 }}>
          <Gota tam={116} humor="feliz" />
          <T v="titulo" style={{ textAlign: 'center' }}>História lida</T>
          <T style={{ color: cor.mudo, textAlign: 'center' }}>{certas} de {h.perguntas.length} {h.perguntas.length === 1 ? 'pergunta' : 'perguntas'}</T>
        </View>
        {entraram.length ? <><T v="rotulo" style={{ marginBottom: 10 }}>{entraram.length === 1 ? 'Uma palavra nova entrou na sua revisão' : `${entraram.length} palavras novas entraram na sua revisão`}</T><Novas novas={entraram} /></> : null}
        {outras.length ? (
          <View style={{ marginTop: 22, gap: 12 }}>
            <Outras ps={outras} />
            <Botao tipo="secundario" titulo={guardou ? 'Guardadas na revisão' : outras.length === 1 ? 'Guardar essa também' : 'Guardar essas também'} desativado={guardou} onPress={() => { setGuardou(true); registrar(outras.map(x => ({ id: `lx:${x.ru}`, nota: 3 })).filter(x => !estado.cartoes[x.id])); }} />
          </View>
        ) : null}
      </Quadro>
    );
  }
  if (typeof fase === 'number') {
    const p = h.perguntas[fase], ultima = fase === h.perguntas.length - 1;
    return (
      <Quadro sair={voltar} fechar progresso={(fase + 0.5) / h.perguntas.length} chaveTopo={fase} rodape={<Botao titulo={ultima ? 'Terminar' : 'Continuar'} desativado={resp === null} onPress={() => { setResp(null); if (ultima) acabar(); else setFase(fase + 1); }} />}>
        <Pergunta key={fase} q={p.q} op={p.op} aoResponder={c => { setResp(c); if (c) setCertas(n => n + 1); }} />
      </Quadro>
    );
  }
  return (
    <Quadro
      titulo={h.pt} sair={voltar} rolagem={sv}
      direita={<Pressable accessibilityRole="button" accessibilityLabel={trad ? 'Esconder tradução' : 'Mostrar tradução'} accessibilityState={{ selected: trad }} hitSlop={10} onPress={() => setTrad(t => !t)}><Languages size={23} color={trad ? cor.ambar : cor.mudo} /></Pressable>}
      rodape={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Pressable accessibilityRole="button" accessibilityLabel={tocando ? 'Pausar' : 'Ouvir a história'} onPress={() => (tocando ? pausar() : tocar(ativa?.l ?? 0))} style={({ pressed }) => ({ width: 58, height: 54, borderRadius: 27, backgroundColor: cor.materialForte, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.8 : 1 })}>{tocando ? <Pause size={24} color={cor.texto} fill={cor.texto} /> : <Play size={24} color={cor.texto} fill={cor.texto} />}</Pressable>
          <Botao titulo="Responder as perguntas" style={{ flex: 1 }} onPress={() => { pausar(); setFase(0); }} />
        </View>
      }
    >
      <T v="titulo" style={{ marginBottom: 14 }}>{comAcento(h.titulo)}</T>
      {h.novas.length ? <Novas novas={h.novas} /> : null}
      {outras.length ? <View style={{ marginTop: 8 }}><Outras ps={outras} /></View> : null}
      <View style={{ marginTop: 18, gap: 4 }} onLayout={e => { base.current = e.nativeEvent.layout.y; }}>
        {h.linhas.map((l, k) => {
          const on = ativa?.l === k;
          return (
            <View key={k} onLayout={e => { ys.current[k] = e.nativeEvent.layout.y; }} style={{ flexDirection: 'row', gap: 6, paddingVertical: 8, paddingRight: 8, borderRadius: raio.p, backgroundColor: on ? 'rgba(255,255,255,0.05)' : 'transparent' }}>
              <Pressable accessibilityRole="button" accessibilityLabel={`Ouvir a partir da frase ${k + 1}`} onPress={() => { pausar(); tocar(k); }} hitSlop={6} style={{ width: 30, paddingTop: 8, alignItems: 'center' }}><Play size={13} color={on ? cor.ambar : cor.fraco} fill={on ? cor.ambar : cor.fraco} /></Pressable>
              <View style={{ flex: 1, gap: 2 }}>
                <Ru texto={l.ru} tam={21} ativa={on && ativa!.i >= 0 ? ativa!.i : undefined} destaque={destaques[k]} />
                {trad ? <T tela={false} v="mini">{l.pt}</T> : null}
              </View>
            </View>
          );
        })}
      </View>
    </Quadro>
  );
}

export function Novas({ novas }: { novas: { ru: string; pt: string }[] }) {
  return (
    <View style={{ gap: 8 }}>
      {novas.map(n => (
        <View key={n.ru} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, paddingRight: 14, borderRadius: raio.m, backgroundColor: 'rgba(255,176,32,0.10)' }}>
          <BotaoSom texto={n.ru} tam={42} />
          <View style={{ flex: 1 }}><Ru texto={n.ru} tam={19} peso="s" cor={cor.ambar} /><T tela={false} v="mini" style={{ color: cor.texto }}>{n.pt}</T></View>
        </View>
      ))}
    </View>
  );
}
/** O resto que a trilha ainda não mostrou: fechado, pra história não começar por uma lista. */
function Outras({ ps }: { ps: PalavraNova[] }) {
  const [abre, setAbre] = useState(false), Seta = abre ? ChevronUp : ChevronDown;
  return (
    <View style={{ borderRadius: raio.m, borderWidth: 1, borderColor: cor.linha, overflow: 'hidden' }}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: abre }} onPress={() => setAbre(a => !a)} style={({ pressed }) => ({ minHeight: 48, paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: pressed ? cor.materialForte : cor.material })}>
        <T style={{ flex: 1 }}>{ps.length === 1 ? 'Mais uma palavra que a trilha ainda não mostrou' : `Mais ${ps.length} palavras que a trilha ainda não mostrou`}</T>
        <Seta size={20} color={cor.mudo} />
      </Pressable>
      {abre ? (
        <View style={{ paddingHorizontal: 14, paddingTop: 6, paddingBottom: 12, gap: 6 }}>
          {ps.map(x => <View key={x.ru} style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 10 }}><Ru texto={x.ru} tam={18} peso="s" cor={cor.ambar} /><T tela={false} v="mini" style={{ flexShrink: 1, color: cor.texto }}>{x.pt}</T></View>)}
        </View>
      ) : null}
    </View>
  );
}
