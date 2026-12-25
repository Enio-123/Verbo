// Os exercícios do método: Decifrar, O final decide, Frase inédita e Vogal forte.
import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Lightbulb } from 'lucide-react-native';
import { Ex } from '../motor/gerador';
import { explicaForca, vogaisDe } from '../motor/som';
import { META_REGRA, regraDe } from '../motor/progresso';
import { comAcento, embaralhar } from '../motor/texto';
import { metodoDe } from '../metodo';
import { textoLiso } from '../metodo/ler';
import type { Papel, Pedaco } from '../metodo/tipos';
import { useEstado } from '../store';
import { cor, fonte, raio } from '../theme';
import { Cena, descreveCena } from '../ui/Cena';
import { COR_PAPEL } from '../ui/cores';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';
import { Palavra, Ru, RUSSA } from '../ui/Ru';
import { falar } from '../voz';
import { FraseComBuraco } from './Lacuna';
import { papeisDe } from './Montar';
import { BotaoSom, Cartao, Enunciado, Linha, PropsEx } from './comum';

/** Frase com os pedaços marcados pintados: pela cor do papel, ou âmbar quando não é um final. */
export function Pedacos({ ps, tam = 21, pintar = true, aoTocar }: { ps: Pedaco[]; tam?: number; pintar?: boolean; /** no lugar de ouvir só a palavra tocada */ aoTocar?: () => void }) {
  const frase = textoLiso(ps), est = { fontSize: tam, lineHeight: Math.round(tam * 1.4) };
  const palavras = ps.reduce<Pedaco[][]>((r, p) => {
    p.t.split(/(\s+)/).forEach(x => { if (/^\s+$/.test(x)) { if (r[r.length - 1].length) r.push([]); } else if (x) r[r.length - 1].push({ ...p, t: x }); });
    return r;
  }, [[]]).filter(x => x.length);
  let k = 0;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: Math.round(tam * 0.26) }}>
      {palavras.map((w, j) => {
        const liso = w.map(p => p.t).join('');
        const txt = <T style={{ ...est, fontFamily: fonte.m }}>{w.map((p, i) => <T key={i} style={{ ...est, fontFamily: p.destaque && pintar ? fonte.b : fonte.m, color: p.destaque && pintar ? (p.papel ? COR_PAPEL[p.papel] : cor.ambar) : cor.texto }}>{comAcento(p.t)}</T>)}</T>;
        return RUSSA.test(liso) ? <Palavra key={j} ru={liso} frase={frase} i={k++} onPress={aoTocar}>{txt}</Palavra> : <View key={j}>{txt}</View>;
      })}
    </View>
  );
}

/** Três pontos que acendem a cada acerto em frase nunca vista. */
export function Pontos({ uid, extra = 0 }: { uid: string; extra?: number }) {
  const { estado } = useEstado();
  const r = regraDe(estado, uid), n = Math.min(META_REGRA, (r.acesa ? META_REGRA : r.certas.length) + extra);
  return (
    <View accessible accessibilityLabel={`${n} de ${META_REGRA} acertos em frase inédita`} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Lightbulb size={17} color={n >= META_REGRA ? cor.ambar : cor.fraco} fill={n >= META_REGRA ? cor.ambar : 'transparent'} />
      {[0, 1, 2].map(k => <View key={k} style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: k < n ? cor.ambar : 'rgba(255,255,255,0.14)' }} />)}
    </View>
  );
}

export function Decifrar({ ex, travado, onPronto }: PropsEx<Extract<Ex, { t: 'decifrar' }>>) {
  const m = metodoDe(ex.unidade)!;
  const ops = useMemo(() => embaralhar([{ op: m.certa, porque: '' }, ...m.erradas]), [ex]);
  const [sel, setSel] = useState<number | null>(null);
  const [erro, setErro] = useState<number | null>(null);
  useEffect(() => {
    onPronto(sel === null ? null : () => {
      const ok = ops[sel].op === m.certa;
      if (!ok && erro === null) { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {}); setErro(sel); setSel(null); return null; }
      return { v: ok ? 'certo' : 'errado', certa: m.certa, esconderCerta: true, titulo: ok ? 'Você achou a regra' : 'Olha a regra', porque: `${ok ? '' : `${ops[sel].porque} `}${m.regra}`, ponte: m.ponte, notas: [{ id: ex.id, nota: ok ? (erro === null ? 4 : 3) : 1 }], regra: { unidade: ex.unidade, tipo: 'decifrar' } };
    });
  }, [sel, erro]);
  return (
    <View>
      <T v="mini" style={{ color: cor.ambar, fontFamily: fonte.s, marginBottom: 8 }}>Descubra antes de alguém explicar</T>
      <Enunciado conteudo>{comAcento(m.pergunta)}</Enunciado>
      <View style={{ gap: 8, marginBottom: 20 }}>
        {m.pares.map((p, i) => (
          <View key={i} style={{ flexDirection: 'row', borderRadius: raio.m, backgroundColor: cor.material, borderWidth: 1, borderColor: cor.linha, overflow: 'hidden' }}>
            {([[p.a, p.aPt], [p.b, p.bPt]] as [Pedaco[], string][]).map(([ps, pt], k) => (
              <Pressable key={k} accessibilityRole="button" accessibilityLabel={`Ouvir: ${comAcento(textoLiso(ps))}`} onPress={() => falar(textoLiso(ps))} style={({ pressed }) => ({ flex: 1, padding: 12, gap: 3, borderLeftWidth: k ? 1 : 0, borderColor: cor.linha, backgroundColor: pressed ? 'rgba(255,255,255,0.06)' : 'transparent' })}>
                <Pedacos ps={ps} tam={18} aoTocar={() => falar(textoLiso(ps))} />
                <T tela={false} v="mini">{comAcento(pt)}</T>
              </Pressable>
            ))}
          </View>
        ))}
      </View>
      <View style={{ gap: 10 }}>
        {ops.map((o, i) => (
          <Cartao key={i} rotulo={comAcento(o.op)} selecionado={sel === i} estado={travado ? (o.op === m.certa ? 'certo' : i === sel ? 'errado' : 'apagado') : erro === i ? 'apagado' : undefined} onPress={travado || erro === i ? undefined : () => setSel(i)}>
            <T tela={false} style={{ fontFamily: fonte.m, fontSize: 17, lineHeight: 23 }}>{comAcento(o.op)}</T>
          </Cartao>
        ))}
      </View>
      {erro !== null && !travado ? (
        <View style={{ marginTop: 14, padding: 16, borderRadius: raio.m, backgroundColor: cor.ambarEscuro, gap: 4 }}>
          <T v="rotulo" style={{ color: cor.ambar }}>Dica</T>
          <T>{comAcento(`${ops[erro].porque} ${m.dica}`)}</T>
        </View>
      ) : null}
    </View>
  );
}

export function Sentido({ ex, travado, onPronto }: PropsEx<Extract<Ex, { t: 'sentido' }>>) {
  const s = metodoDe(ex.unidade)!.sentidos[ex.i], ru = textoLiso(s.ru);
  const ops = useMemo(() => embaralhar([0, 1]), [ex]); // 0 é a certa
  const [sel, setSel] = useState<number | null>(null);
  useEffect(() => { const t = setTimeout(() => falar(ru), 300); return () => clearTimeout(t); }, [ex]);
  useEffect(() => {
    onPronto(sel === null ? null : () => ({ v: sel === 0 ? 'certo' : 'errado', certa: ru, esconderCerta: true, porque: s.porque, notas: [{ id: ex.id, nota: sel === 0 ? 4 : 1 }], papeis: [...new Set(s.ru.flatMap(p => (p.papel ? [p.papel] : [])))] as Papel[] }));
  }, [sel]);
  return (
    <View>
      <Enunciado conteudo>{comAcento(s.q)}</Enunciado>
      <Linha style={{ marginBottom: 20 }}>
        <BotaoSom texto={ru} tam={52} />
        <View style={{ flex: 1 }}>{travado ? <Pedacos ps={s.ru} tam={24} /> : <Ru texto={ru} cores="nao" />}</View>
      </Linha>
      <View style={{ gap: 12 }}>
        {ops.map(k => {
          const txt = k === 0 ? s.certo : s.errado, cena = s.cenas?.[k];
          return (
            <Cartao key={k} rotulo={cena ? descreveCena(cena) : comAcento(txt)} selecionado={sel === k} estado={travado ? (k === 0 ? 'certo' : sel === k ? 'errado' : undefined) : undefined} onPress={travado ? undefined : () => setSel(k)} style={cena ? { padding: 10 } : undefined}>
              {cena ? <Cena cena={cena} /> : null}
              {!cena || travado ? <T tela={false} style={{ fontFamily: fonte.m, fontSize: 17, lineHeight: 23, textAlign: cena ? 'center' : 'left', marginTop: cena ? 6 : 0 }}>{comAcento(txt)}</T> : null}
            </Cartao>
          );
        })}
      </View>
    </View>
  );
}

export function Inedita({ ex, travado, onPronto }: PropsEx<Extract<Ex, { t: 'inedita' }>>) {
  const m = metodoDe(ex.unidade)!, n = Number(ex.item.slice(1)), ler = ex.item[0] === 'q';
  const x: { ru: string; pt?: string; certa: string; erradas: { op: string; porque: string }[] } = ler ? m.leituras[n] : m.ineditas[n];
  const ru = ler ? x.ru : x.ru.replace('___', x.certa);
  const ops = useMemo(() => embaralhar([{ op: x.certa, porque: '' }, ...x.erradas]), [ex]);
  const [sel, setSel] = useState<number | null>(null);
  useEffect(() => {
    onPronto(sel === null ? null : () => {
      // o título do acerto sai na lição, que sabe se a frase era nova e se a regra acendeu
      const ok = ops[sel].op === x.certa;
      return { v: ok ? 'certo' : 'errado', certa: ler ? `${x.ru} = ${x.certa}` : ru, titulo: ok ? 'Certo' : 'Essa não acende', porque: ok ? undefined : ops[sel].porque, notas: [{ id: ex.id, nota: ok ? 4 : 1 }], regra: { unidade: ex.unidade, tipo: 'inedita', item: ex.item }, papeis: ler ? undefined : papeisDe(ru).slice(0, 1) };
    });
  }, [sel]);
  useEffect(() => { if (travado) falar(ru); }, [travado]);
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <T v="mini" style={{ color: cor.ambar, fontFamily: fonte.s }}>{ler ? 'Leia sem ouvir' : ex.nova ? 'Você nunca viu esta frase' : 'Prove de novo'}</T>
        <Pontos uid={ex.unidade} />
      </View>
      <Enunciado conteudo={!ler}>{ler ? 'O que está escrito?' : x.pt}</Enunciado>
      <View style={{ marginBottom: 24 }}>
        {!ler ? <FraseComBuraco ru={x.ru} sel={sel === null ? null : ops[sel].op} certa={travado ? x.certa : undefined} /> : travado ? <Ru texto={x.ru} tam={40} peso="s" /> : <T style={{ fontFamily: fonte.s, fontSize: 40, lineHeight: 55 }}>{comAcento(x.ru)}</T>}
      </View>
      <View style={{ gap: 10 }}>
        {ops.map((o, i) => (
          <Cartao key={i} rotulo={comAcento(o.op)} raiox={travado && !ler ? o.op : undefined} selecionado={sel === i} estado={travado ? (o.op === x.certa ? 'certo' : i === sel ? 'errado' : undefined) : undefined} onPress={travado ? undefined : () => setSel(i)}>
            <T tela={false} style={{ fontFamily: fonte.m, fontSize: ler ? 18 : 20 }}>{comAcento(o.op)}</T>
          </Cartao>
        ))}
      </View>
    </View>
  );
}

export function Acento({ ex, travado, onPronto }: PropsEx<Extract<Ex, { t: 'acento' }>>) {
  const { ls, forte } = useMemo(() => vogaisDe(ex.ru), [ex]);
  const [sel, setSel] = useState<number | null>(null);
  useEffect(() => {
    onPronto(sel === null ? null : () => ({ v: sel === forte ? 'certo' : 'errado', certa: ex.ru, titulo: sel === forte ? undefined : 'A força está na outra', porque: explicaForca(ex.ru), notas: [] }));
  }, [sel]);
  useEffect(() => { if (travado) falar(ex.ru); }, [travado]);
  const VOG = 'аеёиоуыэюя', tam = ls.length > 9 ? 30 : 38;
  return (
    <View>
      <Enunciado>Toque na vogal que puxa a voz</Enunciado>
      <T style={{ color: cor.mudo, marginBottom: 26 }}>Quer dizer "{ex.pt}". Uma vogal é longa e forte. As outras passam rápido e mudam de som.</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 3 }}>
        {ls.map((l, i) => {
          if (!VOG.includes(l.c)) return <T key={i} style={{ fontFamily: fonte.s, fontSize: tam, lineHeight: tam * 1.4, color: cor.texto }}>{l.c}</T>;
          const c = travado ? (i === forte ? cor.certo : i === sel ? cor.errado : cor.linha) : sel === i ? cor.ambar : 'rgba(255,255,255,0.22)';
          return (
            <Pressable key={i} accessibilityRole="button" accessibilityLabel={`${l.c}, letra ${i + 1}`} disabled={travado} onPress={() => { Haptics.selectionAsync().catch(() => {}); setSel(i); }} style={{ minWidth: 46, height: 60, borderRadius: 14, borderWidth: 1.5, borderColor: c, alignItems: 'center', justifyContent: 'center', backgroundColor: sel === i && !travado ? 'rgba(255,176,32,0.12)' : 'transparent' }}>
              <T style={{ fontFamily: fonte.s, fontSize: tam, lineHeight: tam * 1.4, color: travado && i === forte ? cor.certo : cor.texto }}>{l.c}{travado && i === forte ? '\u0301' : ''}</T>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
