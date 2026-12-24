// Ela manda, você faz. Na sala, o objeto vai parar onde a pessoa entendeu. Com o corpo, os sensores do celular conferem.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { Eye, Volume2 } from 'lucide-react-native';
import { useMovimento } from '../audio/sensores';
import { lugar, lugares, objeto, objetos, ordensCorpo, ordensSala, type Ordem, type OrdemCorpo } from '../conteudo/ordens';
import { comAcento, embaralhar } from '../motor/texto';
import { useNav } from '../nav';
import { useEstado } from '../store';
import { cor, fonte, raio } from '../theme';
import { Botao } from '../ui/Botao';
import { Gota } from '../ui/Gota';
import { Quadro, TOM } from '../ui/Quadro';
import { Ru } from '../ui/Ru';
import { ObjetoSolto, Sala } from '../ui/Sala';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';
import { falar, pararFala } from '../voz';
import { Cartao } from '../exercicios/comum';
import { Lista } from './Lista';

const NOMES_SALA: Record<string, [string, string]> = { a1u22: ['Primeiras ordens', 'Uma coisa, um lugar'], a2u17: ['Esconde-esconde', 'Embaixo, atrás, dentro'], b1u9: ['Com pegadinha', 'A ordem muda no meio'] };
const NOMES_CORPO: Record<string, [string, string]> = { a1u21: ['Celular na mão', 'Balança, vira, levanta'], a2u15: ['Esquerda e direita', 'Vira, anda, para'], b1u9: ['Ordens compridas', 'Faz, mas só depois de'] };
const grupos = <X extends { desde: string }>(l: X[]) => [...new Set(l.map(x => x.desde))];

export function TelaOrdens() {
  const { estado, fazer } = useEstado(), { voltar } = useNav(), [t, setT] = useState<{ onde: 'sala' | 'corpo'; desde: string } | null>(null);
  if (t) { const fim = () => { fazer(`ordens:${t.onde}:${t.desde}`); setT(null); }; return t.onde === 'sala' ? <NaSala desde={t.desde} sair={() => setT(null)} aoFim={fim} /> : <ComCorpo desde={t.desde} sair={() => setT(null)} aoFim={fim} />; }
  const item = (onde: 'sala' | 'corpo', d: string, n: [string, string]) => ({ id: d, desde: d, titulo: n[0], sub: n[1], feito: !!estado.feito[`ordens:${onde}:${d}`], abrir: () => setT({ onde, desde: d }) });
  return (
    <Quadro titulo="Ela manda, você faz" sair={voltar}>
      <T style={{ color: cor.mudo, marginBottom: 18 }}>Você ouve a ordem em russo e faz. Se entendeu errado o final ou a palavrinha, a coisa vai parar no lugar errado.</T>
      <Lista titulo="Na sala" itens={grupos(ordensSala()).map(d => item('sala', d, NOMES_SALA[d]))} />
      <Lista titulo="Com o corpo" itens={grupos(ordensCorpo()).map(d => item('corpo', d, NOMES_CORPO[d]))} />
    </Quadro>
  );
}

const Som = ({ ru, tam = 56 }: { ru: string; tam?: number }) => <Pressable accessibilityRole="button" accessibilityLabel="Ouvir a ordem" onPress={() => falar(ru, { quem: 'gota' })} style={({ pressed }) => ({ width: tam, height: tam, borderRadius: tam * 0.34, backgroundColor: cor.ambar, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.8 : 1 })}><Volume2 size={tam * 0.46} color={cor.ambarTexto} strokeWidth={2.3} /></Pressable>;
const Fim = ({ txt, sair, aoFim }: { txt: string; sair: () => void; aoFim: () => void }) => <Quadro titulo="Ela manda, você faz" sair={sair} fechar rodape={<Botao titulo="Terminar" onPress={aoFim} />}><View style={{ alignItems: 'center', gap: 14, paddingTop: 60 }}><Gota tam={130} humor="feliz" /><T v="titulo">Pronto</T><T style={{ color: cor.mudo, textAlign: 'center' }}>{txt}</T></View></Quadro>;
/** Frase de onde a coisa ficou: «Кни`га на столе`.» */
const maiuscula = (s: string) => s[0].toUpperCase() + s.slice(1);
const DENTRO: Record<string, string> = { livro: 'в кни`ге', gorro: 'в ша`пке' }, DENTRO_PT: Record<string, string> = { livro: 'dentro do livro', gorro: 'dentro do gorro' };
const fica = (l: string) => DENTRO[l] ?? lugar(l).fica, ficaPt = (l: string) => DENTRO_PT[l] ?? lugar(l).pt;
export const ondeFicou = (o: string, l: string) => `${maiuscula(objeto(o).nome)} ${fica(l)}.`;

function NaSala({ desde, sair, aoFim }: { desde: string; sair: () => void; aoFim: () => void }) {
  const { width } = useWindowDimensions(), largura = Math.min(width - 32, 440);
  const lista = useMemo(() => embaralhar(ordensSala().filter(o => o.desde === desde)).slice(0, 8), []), [i, setI] = useState(0), o: Ordem | undefined = lista[i];
  const [pos, setPos] = useState<Record<string, string>>({}), [feitos, setFeitos] = useState<Record<string, string>>({}), [mao, setMao] = useState<string | null>(null), [ver, setVer] = useState(false), [res, setRes] = useState<'ok' | 'erro' | null>(null), [erros, setErros] = useState(0), [aviso, setAviso] = useState('');
  // na bandeja: o que a ordem pede e outras coisas que confundem
  const bandeja = useMemo(() => { if (!o) return []; const pede = o.passos.map(p => p[0]), dentro = o.passos.map(p => p[1]); return embaralhar([...pede, ...embaralhar(objetos.map(x => x.id).filter(x => !pede.includes(x) && !dentro.includes(x))).slice(0, 5 - pede.length)]); }, [i]);
  useEffect(() => {
    if (!o) return;
    setPos(p => { const q = { ...p }; for (const b of bandeja) delete q[b]; const resto = Object.keys(q); for (const r of resto.slice(0, Math.max(0, resto.length - 3))) delete q[r]; if (o.passos.some(x => x[1] === 'livro')) q.livro = 'mesa'; if (o.passos.some(x => x[1] === 'gorro')) q.gorro = 'cadeira'; return q; });
    setFeitos({}); setMao(null); setVer(false); setRes(null); setErros(0); setAviso(''); const t = setTimeout(() => falar(o.ru, { quem: 'gota' }), 450); return () => clearTimeout(t);
  }, [i]);
  useEffect(() => () => pararFala(), []);
  if (!o) return <Fim txt="Você entendeu pra onde vai cada coisa sem passar pelo português." sair={sair} aoFim={aoFim} />;
  const faltam = o.passos.filter(p => !feitos[p[0]]);
  const colocar = (l: string) => {
    if (res) return; if (!mao) { setAviso('Primeiro toque na coisa que ela pediu.'); return; }
    if (mao === l) return; const novos = { ...feitos, [mao]: l }; setPos(p => ({ ...p, [mao]: l })); setFeitos(novos); setMao(null); setAviso(''); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    if (Object.keys(novos).length < o.passos.length) return;
    const ok = o.passos.every(p => novos[p[0]] === p[1]); setRes(ok ? 'ok' : 'erro'); Haptics.notificationAsync(ok ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {});
    if (!ok) { setErros(n => n + 1); setVer(true); }
    const mostra = ok ? o.passos[0] : (Object.entries(novos).find(([a, b]) => !o.passos.some(p => p[0] === a && p[1] === b)) as [string, string]); setTimeout(() => falar(ondeFicou(mostra[0], mostra[1]), { quem: 'gota' }), 350);
  };
  const errado = res === 'erro' ? (Object.entries(feitos).find(([a, b]) => !o.passos.some(p => p[0] === a && p[1] === b)) as [string, string]) : null, pediu = errado ? o.passos.find(p => p[0] === errado[0]) : undefined;
  const denovo = () => { setPos(p => { const q = { ...p }; for (const x of Object.keys(feitos)) delete q[x]; return q; }); setFeitos({}); setRes(null); setMao(null); falar(o.ru, { quem: 'gota' }); };
  const acesos: Record<string, string> = {}; if (res === 'ok') for (const p of o.passos) acesos[p[1]] = cor.certo; if (errado) { acesos[errado[1]] = cor.errado; for (const p of o.passos) if (erros > 1 || p[0] === errado[0]) acesos[p[1]] = cor.certo; }
  const vai = (l: string) => (DENTRO[l] ? { livro: 'в кни`гу', gorro: 'в ша`пку' }[l]! : lugar(l).vai);
  return (
    <Quadro
      sair={sair} fechar progresso={i / lista.length} chaveTopo={i} semMargem tomRodape={res ? (res === 'ok' ? TOM.certo : TOM.errado) : undefined}
      rodape={
        res ? (
          <View style={{ gap: 10 }}>
            <View style={{ gap: 2 }}>
              <T v="sub" style={{ color: res === 'ok' ? cor.certo : cor.errado }}>{comAcento(res === 'ok' ? ondeFicou(o.passos[0][0], o.passos[0][1]) : ondeFicou(errado![0], errado![1]))}</T>
              {res === 'ok' ? <T>{`Pra onde: «${comAcento(vai(o.passos[0][1]))}». Onde está agora: «${comAcento(fica(o.passos[0][1]))}».`}</T>
                : pediu ? <T>{`Ela pediu «${comAcento(vai(pediu[1]))}», ${ficaPt(pediu[1])}. Você pôs ${ficaPt(errado![1])}.`}</T> : <T>{`Ela pediu ${o.passos.map(p => objeto(p[0]).pt).join(' e ')}, e você pegou ${objeto(errado![0]).pt}.`}</T>}
            </View>
            {res === 'ok' ? <Botao tipo="certo" titulo="Continuar" onPress={() => setI(n => n + 1)} /> : <Botao tipo="errado" titulo="Pôr no lugar certo" onPress={denovo} />}
          </View>
        ) : (
          <View style={{ gap: 8 }}>
            <T tela v="mini" style={{ textAlign: 'center', color: aviso ? cor.ambar : cor.mudo }}>{aviso || (mao ? `Agora toque onde vai ${objeto(mao).pt}` : faltam.length < o.passos.length ? 'Falta mais uma coisa' : 'Toque na coisa e depois no lugar')}</T>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 6 }}>
              {bandeja.map(b => <Pressable key={b} accessibilityRole="button" accessibilityState={{ selected: mao === b, disabled: !!feitos[b] }} accessibilityLabel={objeto(b).pt} disabled={!!feitos[b]} onPress={() => { Haptics.selectionAsync().catch(() => {}); setAviso(''); setMao(m => (m === b ? null : b)); }} style={{ flex: 1, height: 62, borderRadius: raio.m, alignItems: 'center', justifyContent: 'center', backgroundColor: mao === b ? cor.ambarEscuro : cor.material, borderWidth: 1.5, borderColor: mao === b ? cor.ambar : 'transparent' }}>{feitos[b] ? null : <ObjetoSolto id={b} tam={46} />}</Pressable>)}
            </View>
          </View>
        )
      }
    >
      <View style={{ paddingHorizontal: 16, gap: 14, alignItems: 'center' }}>
        <View style={{ width: '100%', flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64 }}>
          <Som ru={o.ru} />
          <View style={{ flex: 1 }}>{ver ? <><Ru texto={o.ru} tam={20} />{res ? <T tela={false} v="mini">{o.pt}</T> : null}</> : <Pressable accessibilityRole="button" accessibilityLabel="Ver a frase escrita" onPress={() => setVer(true)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10 }}><Eye size={19} color={cor.mudo} /><T style={{ color: cor.mudo }}>Ver a frase escrita</T></Pressable>}</View>
        </View>
        <Sala pos={pos} largura={largura} aoTocar={colocar} acesos={acesos} dentro={o.passos.map(p => p[1])} />
      </View>
    </Quadro>
  );
}

function ComCorpo({ desde, sair, aoFim }: { desde: string; sair: () => void; aoFim: () => void }) {
  useKeepAwake();
  const lista = useMemo(() => embaralhar(ordensCorpo().filter(o => o.desde === desde)).slice(0, 8), []), [i, setI] = useState(-1), o: OrdemCorpo | undefined = lista[i];
  const [fase, setFase] = useState<'faz' | 'pergunta' | 'certo' | 'errado'>('faz'), [p, setP] = useState(0), [msg, setMsg] = useState(''), [sel, setSel] = useState<string | null>(null), [ver, setVer] = useState(false), [vez, setVez] = useState(0), comecou = useRef(0);
  const vigia = o?.sensor && fase === 'faz' && vez > 0 ? `${o.sensor}` : null;
  const tem = useMovimento(vigia && comecou.current === vez ? vigia : null, e => {
    if (Math.abs(e.p - p) > 0.03 || e.fim) setP(e.p);
    if (e.diga === 'stop') falar('Стоп!', { quem: 'gota' });
    if (e.fim) { setMsg(e.msg ?? ''); setFase(e.fim === 'ok' ? 'certo' : 'errado'); Haptics.notificationAsync(e.fim === 'ok' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {}); falar(e.fim === 'ok' ? 'Молоде`ц!' : 'Ещё раз!', { quem: 'gota' }); }
  });
  // fala a ordem e só depois começa a medir, senão o movimento de levantar o celular conta
  const mandar = () => { if (!o) return; setP(0); setMsg(''); setFase('faz'); setSel(null); const v = vez + 1; setVez(v); falar(o.ru, { quem: 'gota', aoFim: () => { comecou.current = v; setVez(x => x); setP(0.001); } }); };
  useEffect(() => { if (!o) return; setVer(false); const t = setTimeout(mandar, 400); return () => clearTimeout(t); }, [i]);
  useEffect(() => () => pararFala(), []);
  const ops = useMemo(() => { if (!o) return []; const outras = embaralhar(ordensCorpo().filter(x => x.desde === desde && x.pt !== o.pt).map(x => x.pt)); return embaralhar([o.pt, ...(o.erradas.length ? o.erradas : outras.slice(0, 2))]); }, [i]);
  if (i < 0) return <Quadro titulo="Ela manda, você faz" sair={sair} fechar rodape={<Botao titulo="Começar" onPress={() => setI(0)} />}><View style={{ alignItems: 'center', gap: 16, paddingTop: 40 }}><Gota tam={130} /><T v="sub" style={{ textAlign: 'center' }}>Fique de pé, com o celular na mão</T><T style={{ color: cor.mudo, textAlign: 'center' }}>Abra um espaço em volta, longe de escada e de quina. Segure firme o celular. Se não puder fazer algum movimento, toque em «Já fiz» e responda o que ela mandou.</T></View></Quadro>;
  if (!o) return <Fim txt="Seu corpo entendeu russo antes de você traduzir." sair={sair} aoFim={aoFim} />;
  const mede = !!o.sensor && tem, r = 74, c = 2 * Math.PI * r, acabou = fase === 'certo' || fase === 'errado';
  return (
    <Quadro
      sair={sair} fechar progresso={i / lista.length} chaveTopo={i} tomRodape={acabou ? (fase === 'certo' ? TOM.certo : TOM.errado) : undefined}
      rodape={
        acabou ? (
          <View style={{ gap: 10 }}>
            <View style={{ gap: 2 }}><T v="sub" style={{ color: fase === 'certo' ? cor.certo : cor.errado }}>{fase === 'certo' ? 'Você entendeu' : 'Não foi isso'}</T><T>{msg ? comAcento(msg) : o.pt}</T></View>
            {fase === 'errado' && mede && !sel ? <View style={{ flexDirection: 'row', gap: 10 }}><Botao tipo="secundario" titulo="Seguir" style={{ flex: 1 }} onPress={() => setI(n => n + 1)} /><Botao tipo="errado" titulo="Fazer de novo" style={{ flex: 2 }} onPress={mandar} /></View> : <Botao tipo={fase === 'certo' ? 'certo' : 'errado'} titulo="Continuar" onPress={() => setI(n => n + 1)} />}
          </View>
        ) : fase === 'faz' ? <Botao tipo={mede ? 'secundario' : 'principal'} titulo="Já fiz" onPress={() => { pararFala(); setFase('pergunta'); }} /> : null
      }
    >
      <View style={{ gap: 20, alignItems: 'center', paddingTop: 8 }}>
        <View style={{ width: 176, height: 176, alignItems: 'center', justifyContent: 'center' }}>
          <Svg width={176} height={176} style={{ position: 'absolute' }}><Circle cx={88} cy={88} r={r} stroke="rgba(255,255,255,0.10)" strokeWidth={8} fill="none" />{p > 0.01 ? <Circle cx={88} cy={88} r={r} stroke={fase === 'errado' ? cor.errado : fase === 'certo' ? cor.certo : cor.ambar} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray={`${c * Math.min(1, p)} ${c}`} transform="rotate(-90 88 88)" /> : null}</Svg>
          <Gota tam={104} humor={fase === 'certo' ? 'feliz' : fase === 'errado' ? 'triste' : 'normal'} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, alignSelf: 'stretch', justifyContent: 'center', minHeight: 60 }}>
          <Som ru={o.ru} />
          {ver || acabou ? <View style={{ flexShrink: 1 }}><Ru texto={o.ru} tam={21} /></View> : <Pressable accessibilityRole="button" accessibilityLabel="Ver a frase escrita" onPress={() => setVer(true)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10 }}><Eye size={19} color={cor.mudo} /><T style={{ color: cor.mudo }}>Ver a frase escrita</T></Pressable>}
        </View>
        {fase === 'faz' ? <T style={{ textAlign: 'center', color: cor.mudo }}>{mede ? 'Ouça e faça agora. O celular sente o movimento.' : 'Ouça, faça e depois toque em «Já fiz».'}</T> : null}
        {fase === 'pergunta' || (sel && acabou) ? (
          <View style={{ gap: 10, alignSelf: 'stretch' }}>
            <T v="sub">O que ela mandou?</T>
            {ops.map(x => <Cartao key={x} rotulo={x} estado={sel ? (x === o.pt ? 'certo' : x === sel ? 'errado' : undefined) : undefined} onPress={sel ? undefined : () => { setSel(x); setFase(x === o.pt ? 'certo' : 'errado'); Haptics.notificationAsync(x === o.pt ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {}); falar(o.ru, { quem: 'gota' }); }}><T style={{ fontSize: 17, lineHeight: 24 }}>{x}</T></Cartao>)}
          </View>
        ) : null}
      </View>
    </Quadro>
  );
}
