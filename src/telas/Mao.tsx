// Letra de mão: ler e escrever com o dedo. Primeiro por cima do modelo, depois só com o ponto de partida, depois sem nada.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Eraser, Play } from 'lucide-react-native';
import { armadilhas, bilhetes, palavrasMao, type Escrito } from '../conteudo/letras';
import { curso } from '../curso';
import { conferirLivre, conferirNoGuia, outraPorCima, modeloDe, pedacos, type Desenho } from '../motor/mao';
import { comAcento, embaralhar, semAcento } from '../motor/texto';
import { palavraMao } from '../conteudo/letras';
import { useNav } from '../nav';
import { useEstado } from '../store';
import { cor, fonte, raio } from '../theme';
import { Botao } from '../ui/Botao';
import { Caderno } from '../ui/Caderno';
import { Gota } from '../ui/Gota';
import { Quadro, TOM } from '../ui/Quadro';
import { Ru } from '../ui/Ru';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';
import { falar, pararFala } from '../voz';
import { BotaoSom, Cartao } from '../exercicios/comum';
import { Lista } from './Lista';

type Passo =
  | { t: 'escreve'; alvo: string; modo: 'guia' | 'pontos' | 'livre'; letra?: boolean; ru: string; pt: string; nota?: string }
  | { t: 'le'; texto: string; certa: string; ops: string[]; pergunta: string; ru?: string }
  | { t: 'papel'; b: Escrito };
type Sessao = { id: string; titulo: string; passos: Passo[] };

const alfabeto = curso.filter(u => u.letras?.length);
const usada = (c: string) => alfabeto.flatMap(u => u.letras!).find(l => l.l.toLowerCase() === c);
function sessaoDeLetras(uid: string): Sessao {
  const cs = curso.find(u => u.id === uid)!.letras!.map(l => l.l.toLowerCase()), todas = alfabeto.flatMap(u => u.letras!.map(l => l.l.toLowerCase())), passos: Passo[] = [];
  const escreve = (c: string, modo: 'guia' | 'pontos' | 'livre'): Passo => { const l = usada(c)!, a = armadilhas.find(x => x.c === c); return { t: 'escreve', alvo: c, modo, letra: true, ru: l.ex, pt: l.exPt, nota: a?.dica ?? l.nota }; };
  for (let i = 0; i < cs.length; i += 2) {
    const par = cs.slice(i, i + 2);
    for (const c of par) passos.push(escreve(c, 'guia'), escreve(c, 'pontos'));
    for (const c of par) passos.push(escreve(c, 'livre'));
    for (const c of par) passos.push({ t: 'le', texto: c, certa: c, ops: embaralhar([c, ...embaralhar(todas.filter(x => x !== c)).slice(0, 3)]), pergunta: 'Que letra é esta?' });
  }
  return { id: `letras-${uid}`, titulo: 'Letras', passos };
}
function sessaoDePalavras(id: string, ws: typeof palavrasMao): Sessao {
  const passos: Passo[] = [];
  for (const w of ws) {
    passos.push({ t: 'le', texto: semAcento(w.ru), certa: semAcento(w.ru), ru: w.ru, ops: embaralhar([semAcento(w.ru), ...embaralhar(palavrasMao.filter(x => x !== w)).sort((a, b) => Math.abs(a.ru.length - w.ru.length) - Math.abs(b.ru.length - w.ru.length)).slice(0, 3).map(x => semAcento(x.ru))]), pergunta: 'Que palavra é esta?' });
    for (const modo of ['guia', 'livre'] as const) for (const p of pedacos(semAcento(w.ru))) passos.push({ t: 'escreve', alvo: p, modo, ru: w.ru, pt: w.pt });
  }
  return { id, titulo: 'Palavras', passos };
}
// de cinco em cinco, na ordem em que as unidades abrem
const grupos = Array.from({ length: Math.ceil(palavrasMao.length / 5) }, (_, i) => palavrasMao.slice(i * 5, i * 5 + 5));
const ONDE = { bilhete: 'Bilhete', quadro: 'Quadro do café', receita: 'Receita' } as const;

export function TelaMao() {
  const { estado, fazer } = useEstado(), { voltar } = useNav(), [s, setS] = useState<Sessao | null>(null);
  if (s) return <Treino s={s} sair={() => setS(null)} aoFim={() => { fazer(`mao:${s.id}`); setS(null); }} />;
  const feito = (id: string) => !!estado.feito[`mao:${id}`];
  return (
    <Quadro titulo="Letra de mão" sair={voltar}>
      <T style={{ color: cor.mudo, marginBottom: 18 }}>Russo escrito à mão é quase outro alfabeto: т parece m, д parece g. Aqui você lê e escreve com o dedo.</T>
      <Lista titulo="Letras" itens={alfabeto.map(u => { const cs = u.letras!.map(l => l.l.toLowerCase()); return { id: u.id, desde: u.id, titulo: cs.join('  '), sub: `${cs.length} letras`, feito: feito(`letras-${u.id}`), abrir: () => setS(sessaoDeLetras(u.id)) }; })} />
      <Lista titulo="Palavras" itens={grupos.map((g, i) => ({ id: `p${i}`, desde: g[g.length - 1].desde, titulo: g.map(w => semAcento(w.ru)).join(', '), feito: feito(`p${i}`), abrir: () => setS(sessaoDePalavras(`p${i}`, g)) }))} />
      <Lista titulo="Ler no papel" itens={bilhetes.map(b => ({ id: b.id, desde: b.desde, titulo: `${ONDE[b.onde]} ${bilhetes.filter(x => x.onde === b.onde).indexOf(b) + 1}`, feito: feito(b.id), abrir: () => setS({ id: b.id, titulo: ONDE[b.onde], passos: [{ t: 'papel', b }] }) }))} />
    </Quadro>
  );
}

function Treino({ s, sair, aoFim }: { s: Sessao; sair: () => void; aoFim: () => void }) {
  const [i, setI] = useState(0), [res, setRes] = useState<{ ok: boolean; txt: string; sub?: string } | null>(null);
  const p = s.passos[i];
  useEffect(() => () => pararFala(), []);
  const responder = (ok: boolean, txt: string, sub?: string) => { Haptics.notificationAsync(ok ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {}); setRes({ ok, txt, sub }); };
  if (!p) return <Quadro titulo={s.titulo} sair={sair} fechar rodape={<Botao titulo="Terminar" onPress={aoFim} />}><View style={{ alignItems: 'center', gap: 14, paddingTop: 60 }}><Gota tam={130} humor="feliz" /><T v="titulo">Pronto</T><T style={{ color: cor.mudo, textAlign: 'center' }}>Sua mão já sabe esse caminho. Amanhã tente de novo sem olhar o modelo.</T></View></Quadro>;
  const seguir = () => { setRes(null); setI(n => n + 1); };
  if (p.t === 'escreve') return <Escrever key={i} p={p} progresso={i / s.passos.length} sair={sair} seguir={seguir} />;
  return (
    <Quadro
      sair={sair} fechar progresso={i / s.passos.length} chaveTopo={i} tomRodape={res ? (res.ok ? TOM.certo : TOM.errado) : undefined}
      rodape={<View style={{ gap: 10 }}>{res ? <View><T tela v="sub" style={{ color: res.ok ? cor.certo : cor.errado }}>{res.txt}</T>{res.sub ? <T>{res.sub}</T> : null}</View> : null}<Botao titulo="Continuar" desativado={!res} tipo={res ? (res.ok ? 'certo' : 'errado') : 'principal'} onPress={seguir} /></View>}
    >
      {p.t === 'le' ? <Ler key={i} p={p} aoResponder={responder} /> : <Papel key={i} b={p.b} aoResponder={responder} />}
    </Quadro>
  );
}

function Escrever({ p, progresso, sair, seguir }: { p: Extract<Passo, { t: 'escreve' }>; progresso: number; sair: () => void; seguir: () => void }) {
  const { width } = useWindowDimensions(), largura = Math.min(width - 40, 480);
  const w = useMemo(() => palavraMao(p.alvo), [p.alvo]), modelo = useMemo(() => modeloDe(p.alvo), [p.alvo]);
  const desenho = useRef<Desenho>([]), tentou = useRef(0);
  const [tem, setTem] = useState(false), [limpo, setLimpo] = useState(0), [animar, setAnimar] = useState(p.modo === 'guia' ? 1 : 0);
  const [res, setRes] = useState<{ ok: boolean; txt: string; sub?: string; faltou?: [number, number][] } | null>(null);
  useEffect(() => { if (p.modo === 'guia') { const t = setTimeout(() => falar(p.ru), 500); return () => clearTimeout(t); } }, []);
  const apagar = () => { desenho.current = []; setTem(false); setRes(null); setLimpo(n => n + 1); };
  const conferir = () => {
    tentou.current++;
    let r: { ok: boolean; txt: string; sub?: string; faltou?: [number, number][] };
    if (p.modo === 'livre') {
      const n = conferirLivre(desenho.current, modelo, p.letra ? p.alvo : undefined), a = n.parece ? armadilhas.find(x => x.c === p.alvo) : undefined;
      r = n.ok && (p.letra || n.d < 9.5) ? { ok: true, txt: 'Dá pra ler certinho' } : { ok: false, txt: n.parece ? `Saiu parecido com «${n.parece}»` : 'Ainda não dá pra ler', sub: a?.dica ?? 'Compare com o modelo em azul e tente de novo.' };
    } else {
      const n = conferirNoGuia(desenho.current, modelo), segue = n.nota >= (p.modo === 'guia' ? 0.8 : 0.72), outra = segue ? outraPorCima(desenho.current, modelo, p.alvo, !!p.letra, p.modo === 'guia') : null;
      r = n.contrario ? { ok: false, txt: 'O caminho está ao contrário', sub: 'Comece no ponto cheio e siga até o fim da linha.' } : segue ? (outra === null ? { ok: true, txt: 'Isso' } : { ok: false, txt: outra ? `Saiu parecido com «${outra}»` : 'Ainda não dá pra ler', sub: (outra && armadilhas.find(x => x.c === p.alvo)?.dica) || 'Compare com o modelo em azul e tente de novo.' }) : n.cobre < n.dentro ? { ok: false, txt: 'Faltou um pedaço', sub: 'Os pontos vermelhos mostram onde.', faltou: n.faltou } : { ok: false, txt: 'Saiu da linha', sub: 'Vá mais devagar, por cima do modelo.' };
    }
    Haptics.notificationAsync(r.ok ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning).catch(() => {});
    if (r.ok && p.modo !== 'guia') falar(p.ru);
    setRes(r);
  };
  const instrucao = { guia: 'Passe o dedo por cima', pontos: 'Agora só com o ponto de partida', livre: 'Agora sem modelo' }[p.modo];
  return (
    <Quadro
      sair={sair} fechar progresso={progresso} chaveTopo={p.alvo + p.modo} rola={false} tomRodape={res ? (res.ok ? TOM.certo : TOM.quase) : undefined}
      rodape={
        <View style={{ gap: 10 }}>
          {res ? <View><T tela v="sub" style={{ color: res.ok ? cor.certo : '#FFD166' }}>{res.txt}</T>{res.sub ? <T>{res.sub}</T> : null}</View> : null}
          {res && !res.ok ? <View style={{ flexDirection: 'row', gap: 10 }}>{tentou.current > 1 ? <Botao tipo="secundario" titulo="Seguir" style={{ flex: 1 }} onPress={seguir} /> : null}<Botao titulo="Tentar de novo" style={{ flex: 2 }} onPress={apagar} /></View> : <Botao titulo={res ? 'Continuar' : 'Conferir'} tipo={res ? 'certo' : 'principal'} desativado={!res && !tem} onPress={res ? seguir : conferir} />}
        </View>
      }
    >
      <View style={{ flex: 1, justifyContent: 'center', gap: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ minWidth: 64, height: 64, paddingHorizontal: 14, borderRadius: 18, backgroundColor: cor.ambarEscuro, alignItems: 'center', justifyContent: 'center' }}><T style={{ fontFamily: fonte.b, fontSize: 32, lineHeight: 40, color: cor.ambar }}>{p.alvo}</T></View>
          <View style={{ flex: 1 }}><T v="sub">{instrucao}</T><T v="mini">{comAcento(p.ru)}, {p.pt}</T></View>
          <BotaoSom texto={p.ru} tam={46} />
        </View>
        <Caderno modelo={modelo} larg={w.larg - 30} modo={p.modo} largura={largura} limpo={limpo} animar={animar} travado={!!res} cobre={!!res && p.modo !== 'guia'} faltou={res && !res.ok ? res.faltou : undefined} tinta={res?.ok ? cor.certo : cor.ambar} aoMudar={d => { desenho.current = d; setTem(d.flat().length > 3); }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', minHeight: 40 }}>
          {p.modo !== 'livre' || res ? <Atalho I={Play} rotulo="Ver como se escreve" onPress={() => { apagar(); setAnimar(n => n + 1); }} /> : <View />}
          {tem && !res ? <Atalho I={Eraser} rotulo="Apagar" onPress={apagar} /> : null}
        </View>
        {p.modo === 'guia' && p.nota ? <T style={{ color: cor.mudo }}>{p.nota}</T> : null}
      </View>
    </Quadro>
  );
}
const Atalho = ({ I, rotulo, onPress }: { I: typeof Play; rotulo: string; onPress: () => void }) => <Pressable accessibilityRole="button" accessibilityLabel={rotulo} hitSlop={8} onPress={onPress} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, opacity: pressed ? 0.6 : 1 })}><I size={18} color={cor.mudo} /><T style={{ color: cor.mudo }}>{rotulo}</T></Pressable>;

function Ler({ p, aoResponder }: { p: Extract<Passo, { t: 'le' }>; aoResponder: (ok: boolean, txt: string, sub?: string) => void }) {
  const { width } = useWindowDimensions(), w = useMemo(() => palavraMao(p.texto), [p.texto]), m = useMemo(() => modeloDe(p.texto), [p.texto]), [sel, setSel] = useState<string | null>(null);
  return (
    <View style={{ gap: 18 }}>
      <T v="sub">{p.pergunta}</T>
      <Caderno modelo={m} larg={w.larg - 30} modo="ver" largura={Math.min(width - 40, 480)} alturaMax={190} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {p.ops.map(o => <Cartao key={o} rotulo={o} estado={sel ? (o === p.certa ? 'certo' : o === sel ? 'errado' : undefined) : undefined} style={{ width: '47%', flexGrow: 1, alignItems: 'center' }} onPress={sel ? undefined : () => { setSel(o); if (p.ru) falar(p.ru); aoResponder(o === p.certa, o === p.certa ? 'Isso' : `É «${p.certa}»`, o === p.certa ? undefined : armadilhas.find(a => a.c === p.certa)?.dica); }}><T style={{ fontFamily: fonte.s, fontSize: p.texto.length > 1 ? 20 : 30, lineHeight: p.texto.length > 1 ? 28 : 38 }}>{o}</T></Cartao>)}
      </View>
    </View>
  );
}

const PAPEL = { bilhete: { fundo: '#F3E9D4', tinta: '#27407A', gira: '-1.4deg' }, quadro: { fundo: '#20302A', tinta: '#F2F0E6', gira: '0deg' }, receita: { fundo: '#F6EEDD', tinta: '#5A2F1B', gira: '0.9deg' } } as const;
function Papel({ b, aoResponder }: { b: Escrito; aoResponder: (ok: boolean, txt: string, sub?: string) => void }) {
  const [sel, setSel] = useState<string | null>(null), ops = useMemo(() => embaralhar([b.pt, ...b.erradas]), [b]), k = PAPEL[b.onde];
  const linhas = b.onde === 'bilhete' ? [semAcento(b.ru)] : semAcento(b.ru).split(/(?<=[:.]) |(?<=,) /);
  return (
    <View style={{ gap: 20 }}>
      <View accessible accessibilityLabel={`${ONDE[b.onde]} escrito à mão`} style={{ alignSelf: 'center', width: '96%', minHeight: 170, justifyContent: 'center', padding: 24, borderRadius: b.onde === 'quadro' ? 14 : 6, backgroundColor: k.fundo, borderWidth: b.onde === 'quadro' ? 6 : 0, borderColor: '#6B4A2B', transform: [{ rotate: k.gira }], marginTop: 10 }}>
        {linhas.map((l, i) => <T key={i} style={{ fontFamily: 'MarckScript_400Regular', fontSize: 30, lineHeight: 42, color: k.tinta }}>{l}</T>)}
      </View>
      {sel ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: raio.m, backgroundColor: cor.material }}><BotaoSom texto={b.ru} tam={46} /><View style={{ flex: 1 }}><Ru texto={b.ru} tam={19} /></View></View> : <T v="sub">O que está escrito?</T>}
      <View style={{ gap: 10 }}>
        {ops.map(o => <Cartao key={o} rotulo={o} estado={sel ? (o === b.pt ? 'certo' : o === sel ? 'errado' : undefined) : undefined} onPress={sel ? undefined : () => { setSel(o); falar(b.ru); aoResponder(o === b.pt, o === b.pt ? 'Você leu certo' : 'Não é isso', o === b.pt ? undefined : b.pt); }}><T style={{ fontSize: 17, lineHeight: 24 }}>{o}</T></Cartao>)}
      </View>
    </View>
  );
}
