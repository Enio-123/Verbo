// Rádio da Gota: novela de 12 episódios e canções antigas. Primeiro só o áudio, depois as perguntas, depois o texto acendendo.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Languages, RadioTower } from 'lucide-react-native';
import { montarFaixa, type Faixa, type Parte } from '../audio/faixa';
import { acharClipe, type Clipe } from '../audio/indice';
import { useSom } from '../audio/som';
import { gotaDiz } from '../conteudo/falasGota';
import { cancoes, episodios } from '../conteudo/radio';
import { ingles } from '../lingua';
import { comAcento } from '../motor/texto';
import { useNav } from '../nav';
import { useEstado } from '../store';
import { desenho } from '../ui/desenhos';
import { corCheia } from '../ui/cores';
import { cor, fonte, raio } from '../theme';
import { Botao } from '../ui/Botao';
import { Rosto } from '../ui/Pessoa';
import { Quadro, TOM, type Rolagem } from '../ui/Quadro';
import { Ru } from '../ui/Ru';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';
import { Tocador } from '../ui/Tocador';
import { falar } from '../voz';
import { Pergunta } from './Historia';
import { Lista } from './Lista';

const nomes = () => (ingles() ? { N: 'Nora', P: 'Pete' } : { N: 'Ни`на', P: 'Па`вел' });
const ehLetra = (w: string) => /\p{L}/u.test(w);
/** Quem escreveu a letra, ou que ninguém sabe quem foi. */
const popular = (origem: string) => /^(наро|tradicional)/.test(origem);
const autoria = (origem: string) => (popular(origem) ? (ingles() ? 'Canção popular americana' : 'Canção popular russa') : `Letra: ${comAcento(origem)}`);
export function TelaRadio() {
  const { estado } = useEstado(), { voltar, ir } = useNav();
  return (
    <Quadro titulo="Rádio da Gota" sair={voltar} guarda>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 22 }}>
        <View style={{ flexDirection: 'row' }}><Rosto quem="nina" tam={58} /><View style={{ marginLeft: -14 }}><Rosto quem="pavel" tam={58} /></View></View>
        <T style={{ flex: 1, color: cor.mudo }}>{ingles() ? 'Nora e Pete dividem um carro velho de Chicago até a Califórnia.' : 'Nina e Pavel se conhecem no trem de Moscou a Vladivostok.'} Ouça primeiro, sem texto, e depois responda.</T>
      </View>
      <Lista titulo="Episódios" itens={episodios().map(e => ({ id: e.id, nome: desenho('radio', e.id), desde: e.desde, titulo: `${e.n}. ${e.titulo}`, traducao: true, sub: `${e.pt}${/[.?!…]$/.test(e.pt) ? '' : '.'} ${comAcento(e.cidade)}`, feito: !!estado.feito[`radio:${e.id}`], abrir: () => ir({ k: 'episodio', id: e.id }) }))} />
      <Lista titulo="Canções antigas" itens={cancoes().map(c => ({ id: c.id, desde: c.desde, titulo: c.titulo, sub: `${c.pt}. ${popular(c.origem) && !ingles() ? 'Canção popular' : comAcento(c.origem)}`, feito: !!estado.feito[`radio:${c.id}`], nome: desenho('cancao', c.id), abrir: () => ir({ k: 'cancao', id: c.id }) }))} />
    </Quadro>
  );
}

/** Onde a voz está agora: linha e palavra. */
type Ponto = { l: number; w: number };
type Trecho = { l: number; de: number; ate: number; palavras: [number, number][] };
const acharPonto = (ts: Trecho[], ms: number): Ponto => {
  const t = ts.find(x => ms >= x.de - 20 && ms < x.ate + 150);
  if (!t) return { l: -1, w: -1 };
  let w = -1; for (let i = 0; i < t.palavras.length && t.palavras[i][0] <= ms - t.de + 30; i++) w = i;
  return { l: t.l, w };
};

function LinhaKaraoke({ ru, pt, nome, dela, agora, w, trad, aoTocar, pausar }: { ru: string; pt: string; nome?: string; dela?: boolean; agora: boolean; w: number; trad: boolean; aoTocar: () => void; pausar: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Ouvir: ${comAcento(ru)}`} onPress={() => { Haptics.selectionAsync().catch(() => {}); aoTocar(); }} style={({ pressed }) => ({ paddingVertical: 9, paddingHorizontal: 14, borderRadius: raio.m, backgroundColor: agora ? cor.marcaFundo : 'transparent', opacity: pressed ? 0.75 : 1 })}>
      {nome ? <T v="mini" style={{ color: dela ? cor.marca : corCheia('o'), fontFamily: fonte.s }}>{comAcento(nome)}</T> : null}
      <Ru texto={ru} tam={20} peso={agora ? 's' : 'm'} cor={agora ? cor.texto : cor.mudo} ativa={agora ? w : undefined} aoTocar={aoTocar} antesDoRaioX={pausar} cores="nao" />
      {trad ? <T v="mini">{pt}</T> : null}
    </Pressable>
  );
}
const BotaoTrad = ({ on, aoMudar }: { on: boolean; aoMudar: () => void }) => <Pressable accessibilityRole="button" accessibilityLabel={on ? 'Esconder a tradução' : 'Mostrar a tradução'} hitSlop={12} onPress={aoMudar}><Languages size={22} color={on ? cor.marca : cor.mudo} /></Pressable>;
const BotaoVel = ({ v, aoMudar }: { v: number; aoMudar: () => void }) => <Pressable accessibilityRole="button" accessibilityLabel={v === 1 ? 'Ouvir mais devagar' : 'Voltar à velocidade normal'} hitSlop={12} onPress={aoMudar} style={{ minWidth: 24, alignItems: 'center' }}><T style={{ fontFamily: fonte.s, fontSize: 15, color: v === 1 ? cor.mudo : cor.marca }}>{v === 1 ? '1x' : '0,8x'}</T></Pressable>;

export function TelaEpisodio({ id }: { id: string }) {
  const e = episodios().find(x => x.id === id)!, { voltar } = useNav(), { fazer } = useEstado();
  const [faixa, setFaixa] = useState<Faixa | null>(null), [falhou, setFalhou] = useState(false);
  const [fase, setFase] = useState<'ouvir' | 'texto' | 'fim' | number>('ouvir');
  const [ouviu, setOuviu] = useState(false), [certas, setCertas] = useState(0), [resp, setResp] = useState<boolean | null>(null), [respondeu, setRespondeu] = useState(false);
  const [ponto, setPonto] = useState<Ponto>({ l: -1, w: -1 }), [trad, setTrad] = useState(false), [vel, setVel] = useState(1);
  const sv = useRef<Rolagem>(null), ys = useRef<number[]>([]), base = useRef(0);
  const { partes, onde } = useMemo(() => {
    const ps: Parte[] = [], onde: { i: number; l: number; c: Clipe }[] = [], poe = (c?: Clipe) => { if (c) ps.push(c); };
    poe(acharClipe(gotaDiz('vinheta').ru, 'gota')); ps.push(500); poe(acharClipe(e.titulo, 'gota')); ps.push(1100);
    e.falas.forEach((f, l) => { const c = acharClipe(f.ru, f.q === 'N' ? 'x' : 'e'); if (!c) return; onde.push({ i: ps.length, l, c }); ps.push(c, l + 1 < e.falas.length && e.falas[l + 1].q === f.q ? 350 : 520); });
    ps.push(500); poe(acharClipe(gotaDiz('fimradio').ru, 'gota')); ps.push(300);
    return { partes: ps, onde };
  }, [id]);
  useEffect(() => { let vivo = true; montarFaixa(`radio-${id}`, partes).then(f => { if (vivo) setFaixa(f); }).catch(() => { if (vivo) setFalhou(true); }); return () => { vivo = false; }; }, [id]);
  const trechos = useMemo<Trecho[]>(() => (faixa ? onde.map(o => ({ l: o.l, de: faixa.ini[o.i], ate: faixa.ini[o.i] + o.c.ms, palavras: o.c.palavras })) : []), [faixa]);
  const ref = useRef<Ponto>({ l: -1, w: -1 });
  const som = useSom(faixa?.uri ?? null, faixa?.ms ?? 0, {
    titulo: comAcento(e.titulo), sub: 'Rádio da Gota',
    aoTempo: ms => { const p = acharPonto(trechos, ms); if (p.l !== ref.current.l || p.w !== ref.current.w) { if (p.l !== ref.current.l && p.l >= 0) sv.current?.scrollTo({ y: Math.max(0, base.current + (ys.current[p.l] ?? 0) - 150), animated: true }); ref.current = p; setPonto(p); } },
    aoFim: () => setOuviu(true),
  });
  useEffect(() => { if (respondeu) fazer(`radio:${e.id}`); }, [respondeu]);
  const velocidade = () => { const v = vel === 1 ? 0.8 : 1; setVel(v); som.velocidade(v); };
  if (typeof fase === 'number') {
    const p = e.perguntas[fase];
    return (
      <Quadro sair={voltar} fechar progresso={(fase + (resp === null ? 0 : 1)) / e.perguntas.length} chaveTopo={fase} tomRodape={resp === null ? undefined : resp ? TOM.certo : TOM.errado} rodape={<View style={{ gap: 10 }}>{resp === null ? null : <T tela v="sub" style={{ color: resp ? cor.certo : cor.errado }}>{resp ? 'Isso' : `Era: ${p.op[0]}`}</T>}<Botao titulo="Continuar" desativado={resp === null} tipo={resp === null ? 'principal' : resp ? 'certo' : 'errado'} onPress={() => { setResp(null); if (fase + 1 < e.perguntas.length) { setFase(fase + 1); return; } setRespondeu(true); setFase('fim'); }} /></View>}>
        <Pergunta key={fase} q={p.q} op={p.op} aoResponder={ok => { setResp(ok); if (ok) setCertas(c => c + 1); }} />
      </Quadro>
    );
  }
  if (fase === 'texto') {
    return (
      <Quadro titulo={comAcento(e.titulo)} sair={() => { som.pausar(); setFase(respondeu ? 'fim' : 'ouvir'); }} rolagem={sv} direita={<View style={{ flexDirection: 'row', gap: 18, alignItems: 'center' }}><BotaoVel v={vel} aoMudar={velocidade} /><BotaoTrad on={trad} aoMudar={() => setTrad(t => !t)} /></View>} rodape={<Tocador som={som} compacto />}>
        <View onLayout={ev => { base.current = ev.nativeEvent.layout.y; }} style={{ marginHorizontal: -8, gap: 2 }}>
          {e.falas.map((f, l) => <View key={l} onLayout={ev => { ys.current[l] = ev.nativeEvent.layout.y; }}><LinhaKaraoke ru={f.ru} pt={f.pt} nome={nomes()[f.q]} dela={f.q === 'N'} agora={ponto.l === l} w={ponto.w} trad={trad} pausar={som.pausar} aoTocar={() => { const t = trechos.find(x => x.l === l); if (t) { som.ir(t.de); som.tocar(); } }} /></View>)}
        </View>
      </Quadro>
    );
  }
  if (fase === 'fim') {
    return (
      <Quadro titulo={`Episódio ${e.n}`} sair={voltar} fechar rodape={<View style={{ gap: 10 }}><Botao tipo="secundario" titulo="Ouvir com o texto" onPress={() => { setFase('texto'); som.ir(0); som.tocar(); }} /><Botao titulo="Terminar" onPress={voltar} /></View>}>
        <View style={{ alignItems: 'center', gap: 12, paddingTop: 40 }}>
          <View style={{ flexDirection: 'row', gap: 14 }}><Rosto quem="nina" tam={96} /><Rosto quem="pavel" tam={96} /></View>
          <T v="titulo" style={{ marginTop: 10 }}>{certas} de {e.perguntas.length}</T>
          <T style={{ color: cor.mudo, textAlign: 'center' }}>{certas === e.perguntas.length ? 'Você entendeu tudo só de ouvir.' : 'Ouça de novo com o texto acendendo. O que escapou aparece rapidinho.'}</T>
        </View>
      </Quadro>
    );
  }
  const quem = ponto.l < 0 ? null : e.falas[ponto.l].q;
  return (
    <Quadro
      titulo={`Episódio ${e.n}`} sair={voltar} fechar rola={false} direita={<BotaoVel v={vel} aoMudar={velocidade} />}
      rodape={<View style={{ gap: 10 }}><Botao titulo={ouviu ? 'Responder' : 'Responder quando acabar'} desativado={!ouviu} onPress={() => { som.pausar(); setFase(0); }} /><Botao tipo="secundario" titulo="Está difícil, quero o texto" onPress={() => setFase('texto')} /></View>}
    >
      <View style={{ flex: 1, justifyContent: 'space-evenly' }}>
        <View style={{ alignItems: 'center', gap: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10, borderWidth: 1.5, borderColor: cor.marca, marginBottom: 10 }}><RadioTower size={18} color={cor.destaque} /><T style={{ fontFamily: fonte.s, color: cor.destaque }}>{comAcento(e.cidade)}</T></View>
          <T v="titulo" style={{ textAlign: 'center' }}>{comAcento(e.titulo)}</T><T style={{ color: cor.mudo }}>{e.pt}</T>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 26 }}>
          {(['N', 'P'] as const).map(q => (
            <View key={q} style={{ alignItems: 'center', gap: 8, opacity: quem && quem !== q ? 0.45 : 1 }}>
              <View style={{ padding: 5, borderRadius: 80, borderWidth: 3, borderColor: quem === q ? cor.marca : 'transparent' }}><Rosto quem={q === 'N' ? 'nina' : 'pavel'} tam={112} fala={quem === q && ponto.w % 2 === 0} /></View>
              <T style={{ fontFamily: fonte.s, color: quem === q ? cor.marca : cor.mudo }}>{comAcento(nomes()[q])}</T>
            </View>
          ))}
        </View>
        {falhou ? <T style={{ color: cor.errado, textAlign: 'center' }}>Não consegui montar o áudio deste episódio. Feche e abra de novo.</T> : <Tocador som={som} />}
      </View>
    </Quadro>
  );
}

export function TelaCancao({ id }: { id: string }) {
  const c = cancoes().find(x => x.id === id)!, { voltar } = useNav(), { fazer } = useEstado();
  const clipe = useMemo(() => acharClipe(`cancao ${id}`, 'c'), [id]);
  const [faixa, setFaixa] = useState<Faixa | null>(null), [ponto, setPonto] = useState<Ponto>({ l: -1, w: -1 }), [trad, setTrad] = useState(true), [vel, setVel] = useState(1);
  const sv = useRef<Rolagem>(null), ys = useRef<number[]>([]), base = useRef(0), ref = useRef<Ponto>({ l: -1, w: -1 });
  useEffect(() => { let vivo = true; if (clipe) montarFaixa(`cancao-${id}`, [clipe]).then(f => { if (vivo) setFaixa(f); }).catch(() => {}); return () => { vivo = false; }; }, [id]);
  // o tempo de cada palavra da letra vem com a gravação, na ordem do texto
  const trechos = useMemo<Trecho[]>(() => { let k = 0; return c.linhas.map(([ru], l) => { const n = ru.split(/\s+/).filter(ehLetra).length, ps = (clipe?.palavras ?? []).slice(k, k + n); k += n; const de = ps[0]?.[0] ?? -1; return { l, de, ate: ps[ps.length - 1]?.[1] ?? -1, palavras: ps.map(([a, b]) => [a - de, b - de] as [number, number]) }; }); }, [id]);
  const som = useSom(faixa?.uri ?? null, faixa?.ms ?? 0, {
    titulo: comAcento(c.titulo), sub: 'Canções antigas',
    aoTempo: ms => { const p = acharPonto(trechos, ms); if (p.l !== ref.current.l || p.w !== ref.current.w) { if (p.l !== ref.current.l && p.l >= 0) sv.current?.scrollTo({ y: Math.max(0, base.current + (ys.current[p.l] ?? 0) - 170), animated: true }); ref.current = p; setPonto(p); } },
    aoFim: () => fazer(`radio:${id}`),
  });
  return (
    <Quadro titulo={comAcento(c.titulo)} sair={voltar} rolagem={sv} direita={<View style={{ flexDirection: 'row', gap: 18, alignItems: 'center' }}><BotaoVel v={vel} aoMudar={() => { const v = vel === 1 ? 0.8 : 1; setVel(v); som.velocidade(v); }} /><BotaoTrad on={trad} aoMudar={() => setTrad(t => !t)} /></View>} rodape={<Tocador som={som} compacto />}>
      <T tela style={{ color: cor.mudo, marginBottom: 14 }}>{c.pt}. {autoria(c.origem)}. Toque num verso pra ouvir falado, devagar.</T>
      <View onLayout={ev => { base.current = ev.nativeEvent.layout.y; }} style={{ marginHorizontal: -8, gap: 2 }}>
        {c.linhas.map(([ru, pt], l) => <View key={l} onLayout={ev => { ys.current[l] = ev.nativeEvent.layout.y; }}><LinhaKaraoke ru={ru} pt={pt} agora={ponto.l === l} w={ponto.w} trad={trad} pausar={som.pausar} aoTocar={() => { som.pausar(); falar(ru, { quem: 'gota', lento: true }); }} /></View>)}
      </View>
    </Quadro>
  );
}
