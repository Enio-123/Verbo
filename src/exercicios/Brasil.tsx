// Os exercícios do que brasileiro erra em inglês: ouvido, partícula, fala emendada, linha do tempo, conserto e batida forte.
import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { batidas, explicaForca, soa, sons } from '../ingles/som';
import { escritaEngana } from '../ingles/pistas';
import { simples } from '../ingles/lexico';
import type { Ex } from '../motor/gerador';
import { embaralhar, normalizar } from '../motor/texto';
import { cor, fonte, peca, raio } from '../theme';
import { Balao } from '../ui/Balao';
import { DIZ, FORMA, LinhaTempo } from '../ui/LinhaTempo';
import { Ru } from '../ui/Ru';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';
import { falar } from '../voz';
import { FraseComBuraco } from './Lacuna';
import { BotaoSom, Cartao, Enunciado, Linha, PropsEx, Selo, tinta, useMedida } from './comum';

const Grande = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function Ouvido({ ex, travado, onPronto }: PropsEx<Extract<Ex, { t: 'ouvido' }>>) {
  const [sel, setSel] = useState<number | null>(null), { respiro } = useMedida(), certo = ex.par[ex.certa], outro = ex.par[1 - ex.certa];
  useEffect(() => { const t = setTimeout(() => falar(certo.ru), 300); return () => clearTimeout(t); }, [ex]);
  useEffect(() => {
    onPronto(sel === null ? null : () => {
      const ok = sel === ex.certa;
      return { v: ok ? 'certo' : 'errado', certa: certo.ru, esconderCerta: true, titulo: ok ? undefined : `Era ${certo.ru}, "${certo.pt}"`, porque: `${Grande(certo.ru)}: ${certo.como}${ok ? '' : ` ${Grande(outro.ru)}: ${outro.como} Toque nas duas pra comparar.`}`, notas: [{ id: ex.id, nota: ok ? 4 : 1 }] };
    });
  }, [sel]);
  return (
    <View>
      <Selo nome="orelha">{ex.titulo}</Selo>
      <Enunciado>Qual você ouviu?</Enunciado>
      <Linha style={{ justifyContent: 'center', gap: 16, marginTop: 6, marginBottom: respiro + 8 }}><BotaoSom texto={certo.ru} tam={112} /><BotaoSom texto={certo.ru} tam={68} lento /></Linha>
      <View style={{ flexDirection: 'row', gap: 13 }}>
        {ex.par.map((l, k) => (
          <Cartao key={k} rotulo={`${l.ru}, ${l.pt}`} selecionado={sel === k} estado={travado ? (k === ex.certa ? 'certo' : k === sel ? 'errado' : undefined) : undefined} onPress={() => (travado ? falar(l.ru) : setSel(k))} style={{ flex: 1, minHeight: 116, alignItems: 'center', gap: 2, paddingHorizontal: 10 }}>
            <T adjustsFontSizeToFit numberOfLines={1} style={{ fontFamily: fonte.b, fontSize: 27, lineHeight: 36 }}>{l.ru}</T>
            <T tela={false} v="mini" style={{ textAlign: 'center' }}>{l.pt}</T>
            {travado ? <T v="mini" style={{ textAlign: 'center', color: cor.destaque }}>{soa(l.ru)}</T> : null}
          </Cartao>
        ))}
      </View>
    </View>
  );
}

export function Particula({ ex, travado, onPronto }: PropsEx<Extract<Ex, { t: 'particula' }>>) {
  const [sel, setSel] = useState<string | null>(null), cheia = ex.ru.replace('___', ex.certa);
  useEffect(() => {
    onPronto(sel === null ? null : () => {
      const ok = sel === ex.certa;
      return { v: ok ? 'certo' : 'errado', certa: `${ex.verbo} ${ex.certa} = ${ex.quer}`, esconderCerta: ok, porque: `${ok ? '' : `${ex.porques[sel]} `}${ex.ideia}`.trim(), notas: [{ id: ex.id, nota: ok ? 4 : 1 }] };
    });
  }, [sel]);
  useEffect(() => { if (travado) falar(cheia); }, [travado]);
  const bloco = (t: string, cheio: boolean) => (
    <View style={[cheio ? peca({ fundo: cor.marca, raio: raio.m }) : { borderRadius: raio.m, borderWidth: 3, borderStyle: 'dashed', borderColor: cor.borda }, { minWidth: 84, minHeight: 66, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center' }]}>
      <T style={{ fontFamily: fonte.b, fontSize: 26, lineHeight: 34, color: cheio ? cor.marcaTexto : cor.fraco }}>{t}</T>
    </View>
  );
  return (
    <View>
      <Selo nome="peca">Verbo com partícula</Selo>
      <Enunciado conteudo>{Grande(ex.quer)}</Enunciado>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginBottom: 20 }}>{bloco(ex.verbo, true)}{sel ? bloco(sel, true) : bloco('?', false)}</View>
      <Balao gota={false}><FraseComBuraco ru={ex.ru} sel={sel} tam={21} certa={travado ? ex.certa : undefined} /><T tela={false} v="mini" style={{ marginTop: 4, fontSize: 15, lineHeight: 20 }}>{ex.pt}</T></Balao>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 4 }}>
        {ex.ops.map(o => (
          <Cartao key={o} rotulo={o} selecionado={sel === o} estado={travado ? (o === ex.certa ? 'certo' : o === sel ? 'errado' : undefined) : undefined} onPress={travado ? undefined : () => { setSel(o); falar(`${ex.verbo} ${o}`); }} style={{ width: '46%', flexGrow: 1, alignItems: 'center' }}>
            <T style={{ fontFamily: fonte.b, fontSize: 22, lineHeight: 29 }}>{o}</T>
          </Cartao>
        ))}
      </View>
    </View>
  );
}

export function Emendado({ ex, travado, onPronto }: PropsEx<Extract<Ex, { t: 'emendado' }>>) {
  const [sel, setSel] = useState<string | null>(null), { vao, respiro } = useMedida();
  useEffect(() => { const t = setTimeout(() => falar(ex.dito, { quem: 'E' }), 300); return () => clearTimeout(t); }, [ex]);
  useEffect(() => {
    onPronto(sel === null ? null : () => ({ v: sel === ex.inteiro ? 'certo' : 'errado', certa: ex.inteiro, esconderCerta: sel === ex.inteiro, aviso: ex.pt, porque: ex.regra, notas: [{ id: ex.id, nota: sel === ex.inteiro ? 4 : 1 }] }));
  }, [sel]);
  return (
    <View>
      <Selo nome="raio">Do jeito que se fala</Selo>
      <Enunciado>O que a pessoa disse?</Enunciado>
      <Linha style={{ justifyContent: 'center', gap: 16, marginTop: 4, marginBottom: travado ? 14 : respiro + 4 }}><BotaoSom texto={ex.dito} quem="E" tam={112} /><BotaoSom texto={ex.dito} quem="E" tam={68} lento /></Linha>
      {travado ? <View style={{ alignItems: 'center', gap: 2, marginBottom: 18 }}><Ru texto={ex.dito} tam={24} peso="b" centro cores="nao" /><T style={{ color: cor.destaque, fontFamily: fonte.s, textAlign: 'center' }}>{ex.soa}</T></View> : null}
      <View style={{ gap: vao }}>
        {ex.ops.map(o => (
          <Cartao key={o} rotulo={o} selecionado={sel === o} estado={travado ? (o === ex.inteiro ? 'certo' : o === sel ? 'errado' : undefined) : undefined} raiox={travado ? o : undefined} onPress={travado ? undefined : () => setSel(o)}>
            <T style={{ fontFamily: fonte.s, fontSize: 19, lineHeight: 26 }}>{o}</T>
          </Cartao>
        ))}
      </View>
    </View>
  );
}

export function Tempo({ ex, travado, onPronto }: PropsEx<Extract<Ex, { t: 'tempo' }>>) {
  const [sel, setSel] = useState<number | null>(null), { vao } = useMedida();
  useEffect(() => { const t = setTimeout(() => falar(ex.ru), 300); return () => clearTimeout(t); }, [ex]);
  useEffect(() => {
    onPronto(sel === null ? null : () => {
      const d = ex.ops[sel], ok = d === ex.certa;
      return { v: ok ? 'certo' : 'errado', certa: ex.ru, esconderCerta: true, titulo: ok ? undefined : DIZ[ex.certa], aviso: ok ? DIZ[ex.certa] : undefined, porque: `${ok ? '' : `"${DIZ[d]}" seria com o jeito de "${FORMA[d]}". `}${ex.regra}`, notas: [{ id: ex.id, nota: ok ? 4 : 1 }] };
    });
  }, [sel]);
  return (
    <View>
      <Selo nome="ampulheta">Linha do tempo</Selo>
      <Enunciado>Qual desenho conta esta frase?</Enunciado>
      <Balao><Linha><BotaoSom texto={ex.ru} tam={46} /><View style={{ flex: 1, gap: 2 }}><Ru texto={ex.ru} tam={20} /><T tela={false} v="mini">{ex.pt}</T></View></Linha></Balao>
      <View style={{ gap: vao }}>
        {ex.ops.map((d, k) => (
          <Cartao key={d} rotulo={DIZ[d]} selecionado={sel === k} estado={travado ? (d === ex.certa ? 'certo' : k === sel ? 'errado' : undefined) : undefined} onPress={travado ? undefined : () => setSel(k)} style={{ paddingHorizontal: 12, paddingTop: 8, paddingBottom: 9 }}>
            <LinhaTempo d={d} alto={64} />
            <T style={{ fontFamily: fonte.s, fontSize: 15.5, lineHeight: 20, textAlign: 'center' }}>{DIZ[d]}</T>
          </Cartao>
        ))}
      </View>
    </View>
  );
}

type Peca = { w: string; k: number };
/** A frase errada já vem montada: a pessoa tira o que está sobrando e põe o que falta no lugar do cursor. */
export function Conserto({ ex, travado, onPronto }: PropsEx<Extract<Ex, { t: 'conserto' }>>) {
  const inicio = useMemo(() => ex.errada.map((w, k): Peca => ({ w, k })), [ex]);
  const [frase, setFrase] = useState(inicio);
  const [fora, setFora] = useState<Peca[]>(() => embaralhar(ex.extras.map((w, k): Peca => ({ w, k: 100 + k }))));
  const [cursor, setCursor] = useState(ex.errada.length);
  const mexeu = frase.length !== inicio.length || frase.some((p, i) => p !== inicio[i]);
  useEffect(() => {
    onPronto(!mexeu || !frase.length ? null : () => {
      const r = normalizar(frase.map(p => p.w).join(' ')), ok = ex.aceitas.some(a => normalizar(a) === r);
      return { v: ok ? 'certo' : 'errado', certa: ex.certa, titulo: ok ? 'Consertou' : undefined, porque: ex.porque, notas: [{ id: ex.id, nota: ok ? 4 : 1 }] };
    });
  }, [frase]);
  useEffect(() => { if (travado) falar(ex.certa); }, [travado]);
  const toque = () => Haptics.selectionAsync().catch(() => {});
  const tira = (i: number) => { toque(); setFora(f => [...f, frase[i]]); setFrase(f => f.filter((_, j) => j !== i)); setCursor(i); };
  const poe = (p: Peca) => { toque(); falar(p.w); setFora(f => f.filter(x => x !== p)); setFrase(f => [...f.slice(0, cursor), p, ...f.slice(cursor)]); setCursor(c => c + 1); };
  const ficha = (p: Peca, onPress?: () => void) => (
    <Pressable key={p.k} massa={0.93} accessibilityRole="button" accessibilityLabel={p.w} disabled={!onPress} onPress={onPress} style={[tinta(undefined, false, raio.p), { paddingHorizontal: 14, minHeight: 50, justifyContent: 'center' }]}>
      <T tela={false} style={{ fontFamily: fonte.s, fontSize: 18.5, lineHeight: 25 }}>{p.w}</T>
    </Pressable>
  );
  const vao = (i: number) => (
    <Pressable key={`v${i}`} accessibilityRole="button" accessibilityLabel={`Pôr a próxima palavra na posição ${i + 1}`} disabled={travado} onPress={() => { toque(); setCursor(i); }} hitSlop={{ top: 4, bottom: 4, left: 5, right: 5 }} style={{ width: 13, minHeight: 50, alignItems: 'center', justifyContent: 'center' }}>
      <View collapsable={false} style={{ width: 5, height: 34, borderRadius: 3, backgroundColor: !travado && cursor === i ? cor.marca : 'transparent' }} />
    </Pressable>
  );
  return (
    <View>
      <Selo nome="martelo">Traduziram ao pé da letra</Selo>
      <Enunciado>Conserte a frase</Enunciado>
      <Balao><T tela={false} style={{ fontFamily: fonte.s, fontSize: 19, lineHeight: 26 }}>{ex.pt}</T></Balao>
      <View style={{ ...peca({ fundo: cor.cartao2, raio: raio.m }), flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', rowGap: 10, padding: 12, minHeight: 74 }}>
        {frase.flatMap((p, i) => [vao(i), ficha(p, travado ? undefined : () => tira(i))])}{vao(frase.length)}
      </View>
      <T v="mini" style={{ marginTop: 12, marginBottom: 18, textAlign: 'center' }}>{ex.extras.length ? 'Toque numa palavra pra tirar. Toque entre duas pra mudar o risquinho de lugar.' : 'Aqui não falta palavra. Toque numa pra tirar e, se for o caso, ponha em outro lugar.'}</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center', minHeight: 50 }}>{fora.map(p => ficha(p, travado ? undefined : () => poe(p)))}</View>
    </View>
  );
}

/** Em inglês: qual batida é a mais forte, ou quantas batidas a palavra tem de verdade (worked tem uma só). */
export function Batida({ ex, travado, onPronto }: PropsEx<Extract<Ex, { t: 'acento' }>>) {
  const bs = useMemo(() => batidas(sons(ex.ru)), [ex]), contar = bs.length < 2 || escritaEngana(ex.ru);
  const forte = bs.findIndex(b => b.forte), ops = contar ? [1, 2, 3, 4].slice(0, Math.max(3, Math.min(4, bs.length + 1))) : [];
  /** com quatro peças ou mais elas ficam menores, pra caber na mesma linha */
  const muitas = (contar ? ops : bs).length > 3;
  const [sel, setSel] = useState<number | null>(null), certa = contar ? bs.length - 1 : forte;
  useEffect(() => { const t = setTimeout(() => falar(ex.ru), 300); return () => clearTimeout(t); }, [ex]);
  useEffect(() => {
    onPronto(sel === null ? null : () => ({ v: sel === certa ? 'certo' : 'errado', certa: ex.ru, titulo: sel === certa ? undefined : contar ? (bs.length === 1 ? 'É uma batida só' : `São ${bs.length} batidas`) : 'A força está na outra', porque: explicaForca(ex.ru), notas: [] }));
  }, [sel]);
  useEffect(() => { if (travado) falar(ex.ru); }, [travado]);
  const marca = (k: number) => (travado ? (k === certa ? 'certo' as const : k === sel ? 'errado' as const : undefined) : undefined);
  return (
    <View>
      <Enunciado>{contar ? 'Quantas batidas você ouve?' : 'Toque na batida mais forte'}</Enunciado>
      <Balao><Linha><BotaoSom texto={ex.ru} tam={48} /><View style={{ flex: 1 }}><Ru texto={simples(ex.ru)} tam={27} peso="b" cores="nao" /><T tela={false} v="mini">{ex.pt}</T></View></Linha></Balao>
      <T style={{ color: cor.mudo, marginBottom: 22 }}>{contar ? 'Conte pelo som, batendo palma. A escrita engana: tem letra que ninguém fala.' : 'Uma batida é mais alta e mais comprida. As outras passam rápido.'}</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: muitas ? 8 : 12, justifyContent: 'center' }}>
        {(contar ? ops.map(String) : bs.map(b => b.txt)).map((t, k) => (
          <Pressable key={k} massa={0.92} accessibilityRole="button" accessibilityLabel={contar ? `${t} ${t === '1' ? 'batida' : 'batidas'}` : `Batida ${k + 1}: ${t}`} disabled={travado} onPress={() => { Haptics.selectionAsync().catch(() => {}); setSel(k); }} style={[tinta(marca(k), sel === k && !travado), { minWidth: muitas ? 58 : 76, minHeight: 74, paddingHorizontal: muitas ? 11 : 18, alignItems: 'center', justifyContent: 'center' }]}>
            <T tela={false} style={{ fontFamily: fonte.b, fontSize: muitas ? 22 : 25, lineHeight: 33 }}>{simples(t)}</T>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
