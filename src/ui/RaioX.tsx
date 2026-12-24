import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Snail, Users, Volume2 } from 'lucide-react-native';
import { familias } from '../conteudo/pecas';
import { temGenteDeVerdade } from '../audio/indice';
import { analisar, foraDoDicionario, nucleo, simples, type Lema } from '../motor/lexico';
import { explicaForma, ORDEM_PAPEL, PAPEL } from '../motor/porque';
import { explicaForca } from '../motor/som';
import { comAcento } from '../motor/texto';
import type { Papel } from '../metodo/tipos';
import { cor, fonte, raio } from '../theme';
import { falar } from '../voz';
import { COR_PAPEL } from './cores';
import { caixa, Folha } from './Folha';
import { T } from './Texto';
import { Pressable } from './Toque';

type Alvo = { texto: string; k: number } | null;
const Ctx = createContext<(texto: string, k?: number) => void>(() => {});
export const useRaioX = () => useContext(Ctx);

const CLASSE: Record<string, string> = { n: 'substantivo', a: 'adjetivo', v: 'verbo', o: 'palavra que não muda', r: 'pronome ou número', d: 'advérbio, não muda' };
const GENERO: Record<string, string> = { m: 'masculino', f: 'feminino', n: 'neutro' };
export function resumoClasse(l: Lema) {
  if (l.cl === 'n') return [CLASSE.n, l.genero && GENERO[l.genero], l.soPlural ? 'só no plural' : '', l.naoMuda ? 'não muda' : ''].filter(Boolean).join(', ');
  if (l.cl === 'v') return `verbo${l.aspecto === 'p' ? ', ação terminada (pedra)' : l.aspecto === 'i' ? ', ação correndo (areia)' : ''}`;
  return CLASSE[l.cl];
}

type Linha = { rot: string; papel?: Papel; cels: { t: string; f: number }[] };
function tabela(l: Lema): { cols: string[]; linhas: Linha[] } | null {
  const c = (f: number) => ({ t: l.formas[f] ?? '', f });
  if (l.formas.length < 2 || l.naoMuda) return null;
  if (l.cl === 'n') {
    const pl = l.formas.slice(6, 12).some(Boolean), sg = !l.soPlural;
    return { cols: [...(sg ? ['um'] : []), ...(pl ? ['mais de um'] : [])], linhas: ORDEM_PAPEL.map((p, i) => ({ rot: PAPEL[p].nome, papel: p, cels: [...(sg ? [c(i)] : []), ...(pl ? [c(i + 6)] : [])] })) };
  }
  if (l.cl === 'a') return { cols: ['masculino', 'feminino', 'neutro', 'plural'], linhas: ORDEM_PAPEL.map((p, i) => ({ rot: PAPEL[p].nome, papel: p, cels: [0, 6, 12, 18].map(b => c(b + i)) })) };
  if (l.cl === 'v') {
    const tempo = l.aspecto === 'p' ? 'futuro' : 'presente';
    return {
      cols: [tempo], linhas: [
        ...['я', 'ты', 'он, она`', 'мы', 'вы', 'они`'].map((p, i) => ({ rot: p, cels: [c(i + 1)] })),
        ...['он fez', 'она` fez', 'оно` fez', 'они` fizeram'].map((p, i) => ({ rot: p, cels: [c(i + 7)] })),
        ...['pedido a ты', 'pedido a вы'].map((p, i) => ({ rot: p, cels: [c(i + 11)] })),
      ].filter(x => x.cels[0].t),
    };
  }
  return { cols: ['forma'], linhas: ORDEM_PAPEL.map((p, i) => ({ rot: PAPEL[p].nome, papel: p, cels: [c(i)] })).filter(x => x.cels[0].t) };
}

function BotaoVoz({ I, rot, onPress, forte }: { I: any; rot: string; onPress: () => void; forte?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={rot} onPress={onPress} style={({ pressed }) => ({ width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: forte ? cor.ambar : cor.materialForte, opacity: pressed ? 0.8 : 1 })}>
      <I size={21} color={forte ? cor.ambarTexto : cor.texto} strokeWidth={2.2} />
    </Pressable>
  );
}

function Conteudo({ texto, k }: { texto: string; k: number }) {
  const ts = analisar(texto), t = ts[k];
  const w = nucleo(t?.w ?? texto).replace(/\u0301/g, '`'), l = t?.lema, fora = foraDoDicionario(w);
  const [todas, setTodas] = useState(false);
  const tab = useMemo(() => (l ? tabela(l) : null), [l]);
  const peca = useMemo(() => familias().flatMap(f => f.itens).find(i => simples(i.palavra) === simples(l?.dic ?? w)), [l, w]);
  const porque = ts.length > 1 && l ? explicaForma(ts, k) : '';
  const dic = l?.dic ?? fora?.dic ?? w, pt = l?.pt || fora?.pt || 'Nome próprio ou palavra que não está no dicionário do app.';
  const vis = tab ? (todas || tab.linhas.length <= 6 ? tab.linhas : tab.linhas.slice(0, 6)) : [];
  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <T accessibilityRole="header" style={{ flex: 1, fontFamily: fonte.b, fontSize: 32, lineHeight: 42 }}>{comAcento(w)}</T>
        <BotaoVoz I={Volume2} rot="Ouvir" forte onPress={() => falar(w)} />
        <BotaoVoz I={Snail} rot="Ouvir devagar" onPress={() => falar(w, true)} />
        {temGenteDeVerdade(w) ? <BotaoVoz I={Users} rot="Ouvir uma pessoa de verdade" onPress={() => falar(w, { quem: 'real' })} /> : null}
      </View>
      <View style={{ gap: 4 }}>
        <T tela={false} style={{ fontFamily: fonte.s, fontSize: 18, lineHeight: 25 }}>{pt}</T>
        <T v="mini">{simples(dic) !== simples(w) ? `vem de ${comAcento(dic)}` : 'é a forma de dicionário'}{l ? `, ${resumoClasse(l)}` : ''}</T>
      </View>
      {porque ? (
        <View style={{ ...caixa, gap: 8 }}>
          {t.papel ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: COR_PAPEL[t.papel] }} />
              <T v="rotulo" style={{ color: COR_PAPEL[t.papel] }}>{PAPEL[t.papel].nome}</T>
              <T v="mini">{PAPEL[t.papel].caso}</T>
            </View>
          ) : <T v="rotulo">Nesta frase</T>}
          <T>{porque}</T>
          <T v="mini">{comAcento(texto)}</T>
        </View>
      ) : null}
      <View style={{ ...caixa, gap: 6 }}>
        <T v="rotulo">Como soa</T>
        <T>{explicaForca(w)}</T>
      </View>
      {peca ? (
        <View style={{ ...caixa, gap: 10 }}>
          <T tela v="rotulo">Peças de {comAcento(peca.palavra)}</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {peca.p.map((p, i) => (
              <View key={i} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: raio.p, backgroundColor: cor.materialForte }}>
                <T style={{ fontFamily: fonte.b, fontSize: 18 }}>{comAcento(p.t)}</T>
                {p.s ? <T v="mini">{p.s}</T> : null}
              </View>
            ))}
          </View>
          {peca.nota ? <T v="mini" style={{ color: cor.texto }}>{comAcento(peca.nota)}</T> : null}
        </View>
      ) : null}
      {l?.cl === 'v' && l.par ? (
        <View style={{ ...caixa, gap: 6 }}>
          <T v="rotulo">Par do verbo</T>
          <T>{comAcento(l.aspecto === 'p' ? `${l.dic} é a ação terminada. Correndo ou repetida é ${l.par}.` : `${l.dic} é a ação correndo ou repetida. Terminada é ${l.par}.`)}</T>
        </View>
      ) : null}
      {tab ? (
        <View style={{ ...caixa, gap: 10 }}>
          <T v="rotulo">Todas as formas</T>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ minWidth: '100%' }}>
            <View style={{ flexGrow: 1 }}>
              {tab.cols.length > 1 ? (
                <View style={{ flexDirection: 'row', paddingBottom: 6 }}>
                  <View style={{ width: 118 }} />
                  {tab.cols.map(x => <T key={x} v="mini" style={{ minWidth: 118, flexGrow: 1, flexBasis: 0 }}>{x}</T>)}
                </View>
              ) : null}
              {vis.map((r, i) => (
                <View key={i} style={{ flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderColor: cor.linha }}>
                  <T v="mini" style={{ width: 118, paddingRight: 8, color: r.papel ? COR_PAPEL[r.papel] : cor.mudo }}>{comAcento(r.rot)}</T>
                  {r.cels.map((x, j) => {
                    const aqui = x.f === t?.forma && !!x.t;
                    return (
                      <Pressable key={j} disabled={!x.t} accessibilityLabel={x.t ? `Ouvir ${comAcento(x.t)}` : undefined} onPress={() => falar(x.t)} style={{ minWidth: 118, flexGrow: 1, flexBasis: 0, minHeight: 42, justifyContent: 'center' }}>
                        <T style={{ fontFamily: aqui ? fonte.b : fonte.m, fontSize: 17, color: aqui ? cor.ambar : cor.texto }}>{x.t ? comAcento(x.t) : ''}</T>
                      </Pressable>
                    );
                  })}
                </View>
              ))}
            </View>
          </ScrollView>
          {tab.linhas.length > 6 ? (
            <Pressable accessibilityRole="button" onPress={() => setTodas(x => !x)} style={{ minHeight: 40, justifyContent: 'center' }}>
              <T v="rotulo" style={{ color: cor.ambar }}>{todas ? 'Mostrar menos' : 'Passado e pedidos'}</T>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </>
  );
}

/** Raio-x: segure qualquer palavra russa, em qualquer tela. */
export function ProvedorRaioX({ children }: { children: React.ReactNode }) {
  const [alvo, setAlvo] = useState<Alvo>(null);
  const abrir = useCallback((texto: string, k = 0) => setAlvo({ texto, k }), []);
  return (
    <Ctx.Provider value={abrir}>
      {children}
      <Folha aberta={!!alvo} fechar={() => setAlvo(null)}>{alvo ? <Conteudo key={`${alvo.texto}${alvo.k}`} texto={alvo.texto} k={alvo.k} /> : null}</Folha>
    </Ctx.Provider>
  );
}
