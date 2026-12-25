// Desenho da voz: as mesmas palavras viram pergunta ou afirmação só pela melodia. O app desenha a voz da pessoa em cima da certa.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Volume2 } from 'lucide-react-native';
import { useGravador } from '../audio/microfone';
import { comPalavra, focos, frasesCurva, type Foco } from '../conteudo/curva';
import { curvaDe } from '../motor/curvas';
import { analisar, AoVivo, comparar, type Veredito } from '../motor/melodia';
import { aberta } from '../motor/progresso';
import { comAcento, embaralhar } from '../motor/texto';
import { useNav } from '../nav';
import { useEstado } from '../store';
import { cor, fonte, raio } from '../theme';
import { Botao } from '../ui/Botao';
import { Fim } from '../ui/Fim';
import { Melodia } from '../ui/Melodia';
import { Quadro, TOM, type Rolagem } from '../ui/Quadro';
import { Ru } from '../ui/Ru';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';
import { falar, pararFala } from '../voz';
import { Cartao } from '../exercicios/comum';
import { Lista } from './Lista';

/** Uma frase e os jeitos de dizer: cada jeito é uma gravação com a sua melodia. */
type Jeito = { k: string; nome: string; ru: string; pt: string; dica: string };
type Treino = { id: string; desde: string; titulo: string; escolha?: string; jeitos: Jeito[] };
const alvo = (k: string) => { const c = curvaDe(k); return `«${comAcento(c.sil[c.alvo][0])}»`; };
const cai = (k: string) => { const c = curvaDe(k); return c.alvo < c.sil.length - 1 ? ' e logo cai' : ''; };
const treinos = {
  pares: frasesCurva.map((f): Treino => ({ id: f.id, desde: f.desde, titulo: f.ru, jeitos: [{ k: `${f.id}a`, nome: 'Afirmando', ru: `${f.ru}.`, pt: f.afirma, dica: `A voz desce no ${alvo(`${f.id}a`)}.` }, { k: `${f.id}p`, nome: 'Perguntando', ru: `${f.ru}?`, pt: f.pergunta, dica: `A voz sobe no ${alvo(`${f.id}p`)}${cai(`${f.id}p`)}.` }] })),
  palavra: comPalavra.map((f): Treino => ({ id: f.id, desde: f.desde, titulo: f.ru, jeitos: [{ k: f.id, nome: '', ru: f.ru, pt: f.pt, dica: `Já tem palavra de pergunta: força no ${alvo(f.id)} e a voz desce até o fim.` }] })),
  foco: focos.map((f): Treino => ({ id: f.id, desde: f.desde, titulo: `${f.ru}?`, escolha: 'O que você quer saber?', jeitos: f.focos.map((x, j) => ({ k: `${f.id}${'abc'[j]}`, nome: x.pt, ru: `${f.ru}?`, pt: `${f.pt}? ${x.pt}.`, dica: `A voz sobe no ${alvo(`${f.id}${'abc'[j]}`)}${cai(`${f.id}${'abc'[j]}`)}.` })) })),
};

export function TelaCurva() {
  const { estado, fazer } = useEstado(), { voltar } = useNav(), [t, setT] = useState<Treino | 'ouvido' | null>(null);
  const todos = useMemo(() => [...treinos.pares, ...treinos.palavra, ...treinos.foco], []);
  if (t === 'ouvido') return <SoDeOuvido sair={() => setT(null)} aoFim={() => fazer('curva:ouvido')} />;
  if (t) { const livres = todos.filter(x => aberta(estado, x.desde)), i = livres.findIndex(x => x.id === t.id); return <Dizer key={t.id} t={t} sair={() => setT(null)} aoAcertar={() => fazer(`curva:${t.id}`)} proxima={livres[i + 1] ? () => setT(livres[i + 1]) : undefined} />; }
  const item = (x: Treino) => ({ id: x.id, desde: x.desde, titulo: x.titulo, sub: x.jeitos[0].pt, traducao: true, feito: !!estado.feito[`curva:${x.id}`], abrir: () => setT(x) });
  return (
    <Quadro titulo="Desenho da voz" sair={voltar} guarda>
      <T style={{ color: cor.mudo, marginBottom: 18 }}>Em russo, a pergunta e a afirmação têm as mesmas palavras. Só a melodia muda. O app desenha a sua voz em cima da certa.</T>
      <Lista titulo="Só de ouvido" itens={[{ id: 'ouvido', desde: 'a1u1', titulo: 'Afirmou ou perguntou?', sub: 'Dez falas, sem ler nada', feito: !!estado.feito['curva:ouvido'], abrir: () => setT('ouvido') }]} />
      <Lista titulo="Afirmar e perguntar" itens={treinos.pares.map(item)} />
      <Lista titulo="Com palavra de pergunta" itens={treinos.palavra.map(item)} />
      <Lista titulo="A mesma pergunta, três sentidos" itens={treinos.foco.map(x => ({ ...item(x), sub: 'A voz sobe na palavra que você quer saber', traducao: false }))} />
    </Quadro>
  );
}

function Dizer({ t, sair, aoAcertar, proxima }: { t: Treino; sair: () => void; aoAcertar: () => void; proxima?: () => void }) {
  const { width } = useWindowDimensions(), largura = Math.min(width - 40, 480);
  const [j, setJ] = useState(0), g = t.jeitos[j], curva = curvaDe(g.k), [ms, setMs] = useState(-1), [vivo, setVivo] = useState<number[]>([]), [res, setRes] = useState<Record<string, Veredito>>({}), [nota, setNota] = useState('');
  const pcm = useRef<Float32Array[]>([]), taxa = useRef(16000), av = useRef(new AoVivo()), silencio = useRef({ falou: 0, quieto: 0, total: 0, piso: 0.01, pico: 0 }), fim = useRef<() => void>(() => {});
  const grav = useGravador((b, tx) => {
    pcm.current.push(b); taxa.current = tx;
    let e = 0; for (let i = 0; i < b.length; i += 2) e += b[i] * b[i]; e = Math.sqrt((2 * e) / b.length);
    const s = silencio.current, dur = (b.length / tx) * 1000; s.total += dur; s.pico = Math.max(s.pico, e);
    if (s.total < 260) s.piso = Math.max(0.003, Math.min(s.piso, e * 1.6)); const alto = e > Math.max(s.piso * 2, s.pico * 0.12, 0.006);
    if (alto) { s.falou += dur; s.quieto = 0; } else s.quieto += dur;
    const novos = av.current.entra(b, tx); if (s.falou) setVivo(v => [...v, ...novos]);
    if ((s.falou > 150 && s.quieto > 750) || s.total > Math.max(5000, curva.ms * 3) || (!s.falou && s.total > 4500)) fim.current();
  });
  const tocar = useCallback((k = g.k) => { grav.parar(); setMs(0); falar(`curva ${k}`, { aoTempo: setMs, aoFim: () => setMs(-1) }); }, [g.k]);
  useEffect(() => { setVivo([]); setNota(''); const q = setTimeout(() => tocar(g.k), 350); return () => clearTimeout(q); }, [g.k]);
  useEffect(() => () => pararFala(), []);
  fim.current = () => {
    grav.parar(); let n = 0; pcm.current.forEach(b => { n += b.length; }); const x = new Float32Array(n); n = 0; pcm.current.forEach(b => { x.set(b, n); n += b.length; }); pcm.current = [];
    const tr = analisar(x, taxa.current); setVivo([]);
    if (!tr) { setNota('Não ouvi nada. Fale um pouco mais perto.'); return; }
    if (tr.ms > curva.ms * 3.2) { setNota('Ficou longo demais. Diga só a frase, de uma vez.'); return; }
    const v = comparar(curva, tr); setRes(r => ({ ...r, [g.k]: v }));
    Haptics.notificationAsync(v.ok ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning).catch(() => {});
  };
  const gravar = async () => {
    if (grav.gravando) { fim.current(); return; }
    setMs(-1); setNota(''); setVivo([]); pcm.current = []; av.current = new AoVivo(); silencio.current = { falou: 0, quieto: 0, total: 0, piso: 0.01, pico: 0 };
    setRes(r => { const q = { ...r }; delete q[g.k]; return q; }); await grav.comecar();
  };
  const v = res[g.k], feitos = t.jeitos.filter(x => res[x.k]?.ok).length, tudo = feitos === t.jeitos.length, marcou = useRef(false);
  useEffect(() => { if (tudo && !marcou.current) { marcou.current = true; aoAcertar(); } }, [tudo]);
  // o resultado ocupa mais espaço embaixo: sobe a tela pra o desenho continuar à vista
  const sv = useRef<Rolagem>(null);
  useEffect(() => { if (!v) return; const q = setTimeout(() => sv.current?.scrollToEnd({ animated: true }), 120); return () => clearTimeout(q); }, [v]);
  const outro = t.jeitos.findIndex(x => !res[x.k]?.ok), foco = t.id[0] === 'o' ? focos.find(f => f.id === t.id)!.focos[j] : null;
  return (
    <Quadro
      titulo="Desenho da voz" sair={sair} fechar chaveTopo={t.id} rolagem={sv} tomRodape={v ? (v.ok ? TOM.certo : TOM.quase) : undefined}
      rodape={
        <View style={{ gap: 10 }}>
          {v ? <View><T v="sub" style={{ color: v.ok ? cor.certo : '#FFD166' }}>{comAcento(v.txt)}</T>{v.dica ? <T>{comAcento(v.dica)}</T> : v.ok && foco ? <T>{`Agora a resposta é ${comAcento(foco.ru)} ${foco.respPt}`}</T> : null}</View> : null}
          {v?.ok ? (tudo ? <Botao tipo="certo" titulo={proxima ? 'Próxima frase' : 'Terminar'} onPress={proxima ?? sair} /> : <Botao tipo="certo" titulo={t.escolha ? 'Perguntar outra coisa' : `Agora ${t.jeitos[outro].nome.toLowerCase()}`} onPress={() => setJ(outro)} />) : <Botao titulo={grav.gravando ? 'Parar' : v ? 'Tentar de novo' : 'Falar'} onPress={gravar} />}
        </View>
      }
    >
      <View style={{ gap: 16 }}>
        <View style={{ gap: 4 }}>
          <Ru texto={g.ru} tam={27} peso="b" />
          <T tela={false} style={{ color: cor.mudo }}>{g.pt}</T>
        </View>
        {t.jeitos.length > 1 ? (
          <View style={{ gap: 8 }}>
            {t.escolha ? <T v="mini">{t.escolha}</T> : null}
            <View style={{ flexDirection: t.escolha ? 'column' : 'row', gap: 6, padding: 4, borderRadius: t.escolha ? raio.m + 4 : raio.total, backgroundColor: cor.material }}>
              {t.jeitos.map((x, i) => (
                <Pressable key={x.k} accessibilityRole="tab" accessibilityState={{ selected: i === j }} accessibilityLabel={`${x.nome}${res[x.k]?.ok ? ', feito' : ''}`} onPress={() => { if (!grav.gravando) { Haptics.selectionAsync().catch(() => {}); if (i === j) tocar(); else setJ(i); } }} style={{ flex: t.escolha ? undefined : 1, minHeight: 46, paddingHorizontal: 14, borderRadius: t.escolha ? raio.m : raio.total, alignItems: 'center', justifyContent: 'center', backgroundColor: i === j ? cor.ambarEscuro : 'transparent' }}>
                  <T style={{ fontFamily: fonte.s, color: res[x.k]?.ok ? cor.certo : i === j ? cor.ambar : cor.mudo }}>{x.nome}</T>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}
        <Melodia curva={curva} linha={grav.gravando ? undefined : v?.linha} vivo={grav.gravando ? vivo : undefined} ms={ms} largura={largura} tinta={v?.ok ? cor.certo : cor.ambar} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Ouvir a certa" onPress={() => tocar()} style={({ pressed }) => ({ width: 52, height: 52, borderRadius: 18, backgroundColor: cor.ambar, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.8 : 1 })}><Volume2 size={24} color={cor.ambarTexto} strokeWidth={2.3} /></Pressable>
          <T tela style={{ flex: 1 }}>{grav.erro || nota || (grav.gravando ? 'Pode falar. Eu paro sozinha quando você terminar.' : comAcento(g.dica))}</T>
        </View>
      </View>
    </Quadro>
  );
}

// ---- só de ouvido
type Caso = { k: string; ops: string[]; certa: string; ru: string; pt: string; pergunta: string; resposta?: string };
function casos(livre: (d: string) => boolean): Caso[] {
  const a = embaralhar(frasesCurva.filter(f => livre(f.desde))).slice(0, 8).map((f): Caso => { const p = Math.random() < 0.5; return { k: `${f.id}${p ? 'p' : 'a'}`, ops: ['Afirmou', 'Perguntou'], certa: p ? 'Perguntou' : 'Afirmou', ru: `${f.ru}${p ? '?' : '.'}`, pt: p ? f.pergunta : f.afirma, pergunta: 'Afirmou ou perguntou?' }; });
  const b = embaralhar(focos.filter(f => livre(f.desde))).slice(0, 4).map((f: Foco): Caso => { const i = Math.floor(Math.random() * f.focos.length); return { k: `${f.id}${'abc'[i]}`, ops: f.focos.map(x => x.pt), certa: f.focos[i].pt, ru: `${f.ru}?`, pt: `${f.pt}?`, pergunta: 'O que a pessoa quer saber?', resposta: f.focos[i].ru }; });
  const r = [...a.slice(0, 10 - b.length), ...b]; // no começo há poucas frases abertas: repete com a outra melodia
  for (const c of a) { if (r.length >= 10) break; const f = frasesCurva.find(x => c.k.startsWith(x.id) && c.k.length === x.id.length + 1)!, p = c.certa === 'Afirmou'; r.push({ ...c, k: `${f.id}${p ? 'p' : 'a'}`, certa: p ? 'Perguntou' : 'Afirmou', ru: `${f.ru}${p ? '?' : '.'}`, pt: p ? f.pergunta : f.afirma }); }
  return r;
}
function SoDeOuvido({ sair, aoFim }: { sair: () => void; aoFim: () => void }) {
  const { width } = useWindowDimensions(), largura = Math.min(width - 40, 480), { estado } = useEstado();
  const lista = useMemo(() => casos(d => aberta(estado, d)), []), [i, setI] = useState(0), [sel, setSel] = useState<string | null>(null), [ms, setMs] = useState(-1), [certas, setCertas] = useState(0), c = lista[i];
  const tocar = () => { setMs(0); falar(`curva ${c.k}`, { aoTempo: setMs, aoFim: () => setMs(-1) }); };
  useEffect(() => { if (!c) return; const q = setTimeout(tocar, 400); return () => clearTimeout(q); }, [i]);
  useEffect(() => () => pararFala(), []);
  if (!c) return <Fim quadro="Só de ouvido" titulo={`${certas} de ${lista.length}`} humor={certas >= 8 ? 'feliz' : 'normal'} texto={certas >= 8 ? 'Você já pega a pergunta só pela melodia.' : 'Escute onde a voz sobe. É ali que está a pergunta.'} sair={sair} guardar={aoFim} />;
  const ok = sel === c.certa, responder = (o: string) => { setSel(o); if (o === c.certa) setCertas(n => n + 1); Haptics.notificationAsync(o === c.certa ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {}); if (c.resposta) falar(c.resposta); };
  return (
    <Quadro sair={sair} fechar progresso={i / lista.length} chaveTopo={i} tomRodape={sel ? (ok ? TOM.certo : TOM.errado) : undefined}
      rodape={<View style={{ gap: 10 }}>{sel ? <View><T v="sub" style={{ color: ok ? cor.certo : cor.errado }}>{ok ? 'Isso' : c.certa}</T><T tela>{c.resposta ? `Por isso a resposta é ${comAcento(c.resposta)}` : `A voz ${c.certa === 'Perguntou' ? 'sobe' : 'desce'} no ${alvo(c.k)}.`}</T></View> : null}<Botao titulo="Continuar" desativado={!sel} tipo={sel ? (ok ? 'certo' : 'errado') : 'principal'} onPress={() => { setSel(null); setMs(-1); setI(n => n + 1); }} /></View>}
    >
      <View style={{ gap: 18 }}>
        <T v="sub">{c.pergunta}</T>
        {sel ? <><View style={{ gap: 2 }}><Ru texto={c.ru} tam={23} peso="b" /><T tela={false} style={{ color: cor.mudo }}>{c.pt}</T></View><Melodia curva={curvaDe(c.k)} ms={ms} largura={largura} altura={170} tinta={cor.certo} /><Pressable accessibilityRole="button" accessibilityLabel="Ouvir de novo" onPress={tocar} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'flex-start', paddingVertical: 6 }}><Volume2 size={20} color={cor.ambar} /><T style={{ color: cor.ambar, fontFamily: fonte.s }}>Ouvir de novo</T></Pressable></>
          : <Pressable accessibilityRole="button" accessibilityLabel="Ouvir" onPress={tocar} style={({ pressed }) => ({ alignSelf: 'center', width: 132, height: 132, borderRadius: 66, backgroundColor: cor.ambar, alignItems: 'center', justifyContent: 'center', marginVertical: 22, opacity: pressed ? 0.85 : 1 })}><Volume2 size={52} color={cor.ambarTexto} strokeWidth={2.2} /></Pressable>}
        <View style={{ gap: 10 }}>{c.ops.map(o => <Cartao key={o} rotulo={o} estado={sel ? (o === c.certa ? 'certo' : o === sel ? 'errado' : undefined) : undefined} onPress={sel ? undefined : () => responder(o)}><T style={{ fontFamily: fonte.s, fontSize: 18, lineHeight: 26 }}>{o}</T></Cartao>)}</View>
      </View>
    </Quadro>
  );
}
