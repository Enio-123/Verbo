import React, { useCallback, useMemo, useRef, useState } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { Snail, Users } from 'lucide-react-native';
import { familias } from '../conteudo/pecas';
import { temGenteDeVerdade } from '../audio/indice';
import { analisar, foraDoDicionario, nucleo, simples, type Lema, type Token } from '../motor/lexico';
import { ehNumero, explicaForma, ORDEM_PAPEL, PAPEL } from '../motor/porque';
import { explicaForca } from '../motor/som';
import * as somEn from '../ingles/som';
import { ingles } from '../lingua';
import { comAcento } from '../motor/texto';
import type { Papel } from '../metodo/tipos';
import { cor, fonte, raio } from '../theme';
import { falar } from '../voz';
import { corCheia } from './cores';
import { Folha, caixa } from './Folha';
import { RaioXCtx, useRaioX } from './raioxCtx';
import { Ru } from './Ru';
import { T } from './Texto';
import { Pressable } from './Toque';
import { Redondo } from './Redondo';
import { Glifo } from './Simbolo';

type Alvo = { texto: string; k: number } | null;

const CLASSE: Record<string, string> = { n: 'substantivo', a: 'adjetivo', v: 'verbo', o: 'palavra que não muda', r: 'pronome', d: 'advérbio, não muda' };
const COMO_ADJETIVO = /^(мой|твой|свой|наш|ваш|его|этот|тот|весь|какой|который|чей|такой|никакой|какой-то|какой-нибудь|сам|самый)$/;
const GENERO: Record<string, string> = { m: 'masculino', f: 'feminino', n: 'neutro' };
const CLASSE_EN: Record<string, string> = { a: 'adjetivo, nunca ganha -s', o: 'palavra que não muda', r: 'pronome', d: 'advérbio, não muda', m: 'ajudante: igual pra todo mundo, nunca ganha -s', c: 'palavras coladas', p: 'nome próprio' };
function resumoEn(l: Lema) {
  if (l.cl === 'n') return l.formas.length > 1 ? 'substantivo' : 'substantivo que não se conta: sem a, sem -s';
  if (l.cl === 'v') return l.dic === 'be' ? 'verbo ser e estar' : /ed$/.test(l.formas[2] ?? '') && l.formas[2] === l.formas[3] ? 'verbo que segue a regra do -ed' : 'verbo que não segue a regra no passado';
  return CLASSE_EN[l.cl];
}
export function resumoClasse(l: Lema) {
  if (ingles()) return resumoEn(l);
  if (l.cl === 'n') return [CLASSE.n, l.genero && GENERO[l.genero], l.soPlural ? 'só no plural' : '', l.naoMuda ? 'não muda' : ''].filter(Boolean).join(', ');
  if (l.cl === 'v') return `verbo${l.aspecto === 'p' ? ', ação terminada (pedra)' : l.aspecto === 'i' ? ', ação correndo (areia)' : ''}`;
  const d = simples(l.dic);
  if (d === 'один') return 'número que muda igual a adjetivo';
  if (l.cl === 'a' && COMO_ADJETIVO.test(d)) return 'pronome que muda igual a adjetivo';
  return l.cl === 'r' && ehNumero(l.dic) ? 'número' : d === 'учёный' ? 'substantivo que muda igual a adjetivo' : CLASSE[l.cl];
}

type Linha = { rot: string; papel?: Papel; cels: { t: string; f: number; /** nas tabelas de adjetivo: é esta a forma da frase */ aqui?: boolean }[] };
type Bloco = { titulo?: string; cols?: string[]; linhas: Linha[] };
/** As formas de uma palavra inglesa cabem numa tabela só, com o uso de cada uma do lado. */
function tabelaEn(l: Lema): Bloco[] {
  const c = (f: number) => ({ t: l.formas[f] ?? '', f }), linhas = (r: [string, number, Papel?][]) => [{ linhas: r.map(([rot, f, papel]) => ({ rot, papel, cels: [c(f)] })).filter(x => x.cels[0].t) }];
  if (l.cl === 'v' && l.dic === 'be') return linhas([['I', 5], ['he, she, it', 1], ['you, we, they', 6], ['ontem: I, he, she', 2, 'v'], ['ontem: you, we', 7, 'v'], ['depois de have', 3, 'v'], ['com -ing', 4, 'i']]);
  if (l.cl === 'v') return linhas([['I, you, we, they', 0], ['he, she, it', 1, 's'], ['já passou', 2, 'v'], ['depois de have', 3, 'v'], ['acontecendo', 4, 'i']]);
  if (l.cl === 'n' && l.formas[1]) return linhas([['um', 0], ['mais de um', 1, 'm']]);
  if (l.cl === 'a' && l.formas[1]) return linhas([['comum', 0], ['compara', 1, 'k'], ['o mais de todos', 2, 'k']]);
  if (l.cl === 'r' && l.formas.length === 2) return linhas([['um', 0], ['mais de um', 1]]);
  if (l.cl === 'r' && l.formas.length >= 4) return linhas([['quem faz', 0], ['recebe a ação', 1], ['é dono de', 2], ['o meu, o seu…', 3], ['a si mesmo', 4]]);
  return [];
}
function tabela(l: Lema, t?: Token): Bloco[] {
  if (ingles()) return tabelaEn(l);
  const c = (f: number) => ({ t: l.formas[f] ?? '', f });
  if (l.formas.length < 2 || l.naoMuda) return [];
  if (l.cl === 'n') {
    const pl = l.formas.slice(6, 12).some(Boolean), sg = !l.soPlural;
    return [{ cols: [...(sg ? ['um'] : []), ...(pl ? ['mais de um'] : [])], linhas: ORDEM_PAPEL.map((p, i) => ({ rot: PAPEL[p].nome, papel: p, cels: [...(sg ? [c(i)] : []), ...(pl ? [c(i + 6)] : [])] })) }];
  }
  if (l.cl === 'a') {
    const curtas = [24, 25, 26, 27].map(c), f = t?.forma ?? -1, papel = t?.papel || ORDEM_PAPEL[f % 6], dita = simples(nucleo(t?.w ?? ''));
    const cel = (p: Papel, i: number, b: number) => ({ ...c(i), aqui: f >= 0 && f < 24 && p === papel && b === Math.floor(f / 6) * 6 && simples(l.formas[i] ?? '') === dita });
    return [
      { cols: ['masculino', 'feminino', 'neutro', 'plural'], linhas: ORDEM_PAPEL.flatMap((p, i) => (p === 'r' ? RECEBE : [{ rot: PAPEL[p].nome, m: i }]).map(x => ({ rot: x.rot, papel: p, cels: [0, 6, 12, 18].map(b => cel(p, p === 'r' && b === 6 ? 9 : p === 'r' && b === 12 ? 12 : b + x.m, b)) }))) },
      ...(curtas.some(x => x.t) ? [{ titulo: 'Forma curta', linhas: ['ele', 'ela', 'isso', 'eles'].map((rot, i) => ({ rot, cels: [curtas[i]] })).filter(x => x.cels[0].t) }] : []),
      ...(l.formas[28] ? [{ titulo: 'Comparação', linhas: [{ rot: 'mais', cels: [c(28)] }] }] : []),
    ].filter(b => b.linhas.some(r => r.cels.some(x => x.t)));
  }
  if (l.cl === 'v') {
    const bloco = (titulo: string, rots: string[], de: number) => ({ titulo, linhas: rots.map((rot, i) => ({ rot, cels: [c(de + i)] })).filter(x => x.cels[0].t) });
    return [
      bloco(l.aspecto === 'p' || simples(l.dic) === 'быть' ? 'Futuro' : 'Presente', ['я', 'ты', 'он, она`', 'мы', 'вы', 'они`'], 1),
      bloco('Passado', ['он', 'она`', 'оно`', 'они`'], 7),
      bloco('Pedido', ['ты', 'вы'], 11),
    ].filter(b => b.linhas.length);
  }
  return [{ linhas: ORDEM_PAPEL.map((p, i) => ({ rot: PAPEL[p].nome, papel: p, cels: [c(i)] })).filter(x => x.cels[0].t) }];
}

/** Adjetivo de coisa masculina ou no plural fica igual ao dicionário quando recebe a ação; de gente e bicho, muda. */
const RECEBE = [{ rot: 'recebe (coisa)', m: 0 }, { rot: 'recebe (vivo)', m: 1 }];
const ROTULO = 98, ALTURA = 44;
/** A coluna do nome fica parada e só as formas rolam pro lado, já abertas na forma que a frase usa. */
function Tabela({ b, forma }: { b: Bloco; forma?: number }) {
  const { width } = useWindowDimensions(), sv = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const n = b.linhas[0].cels.length, livre = width - 76 - ROTULO;
  const maior = Math.max(4, ...b.linhas.flatMap(r => r.cels.map(x => simples(x.t).length)), ...(b.cols ?? []).map(x => x.length * 0.8));
  const min = Math.max(Math.ceil(maior * 9.8) + 12, Math.floor(livre / n)), rola = min * n > livre + 1;
  // quando rola, a última coluna que aparece fica cortada no meio, pra mostrar que tem mais pro lado
  const cabem = livre / min, larg = rola && (cabem % 1 < 0.15 || cabem % 1 > 0.85) ? Math.ceil(livre / (Math.max(2, Math.round(cabem)) - 0.5)) : min;
  const marca = (x: Linha['cels'][number]) => x.aqui ?? (x.f === forma && !!x.t);
  const col = b.linhas[0].cels.findIndex((_, j) => b.linhas.some(r => marca(r.cels[j])));
  const celulas = (
    <View>
      {b.cols && n > 1 ? <View style={{ flexDirection: 'row', height: 26 }}>{b.cols.map(x => <T key={x} v="mini" style={{ width: larg }}>{x}</T>)}</View> : null}
      {b.linhas.map((r, i) => (
        <View key={i} style={{ flexDirection: 'row', height: ALTURA, borderTopWidth: 1, borderColor: cor.linha }}>
          {r.cels.map((x, j) => {
            const aqui = marca(x);
            return (
              <Pressable key={j} disabled={!x.t} accessibilityRole="button" accessibilityLabel={x.t ? `Ouvir ${comAcento(x.t)}` : undefined} onPress={() => falar(x.t)} style={{ width: larg, justifyContent: 'center' }}>
                <T numberOfLines={1} style={{ fontFamily: aqui ? fonte.b : fonte.m, fontSize: 17, color: aqui ? cor.marca : cor.texto }}>{x.t ? comAcento(x.t) : ''}</T>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
  return (
    <View style={{ flexDirection: 'row' }}>
      <View style={{ width: ROTULO }}>
        {b.cols && n > 1 ? <View style={{ height: 26 }} /> : null}
        {b.linhas.map((r, i) => (
          <View key={i} style={{ height: ALTURA, justifyContent: 'center', borderTopWidth: 1, borderColor: cor.linha, paddingRight: 8 }}>
            <T v="mini" numberOfLines={2} style={{ lineHeight: 17, color: r.papel ? corCheia(r.papel) : cor.mudo }}>{comAcento(r.rot)}</T>
          </View>
        ))}
      </View>
      {rola ? <ScrollView ref={sv} horizontal showsHorizontalScrollIndicator={false} onContentSizeChange={() => { if (col > 0) sv.current?.scrollTo({ x: Math.max(0, col * larg - (livre - larg) / 2), animated: false }); }}>{celulas}</ScrollView> : celulas}
    </View>
  );
}

function BotaoVoz({ I, rot, onPress, forte }: { /** sem desenho: o alto-falante */ I?: any; rot: string; onPress: () => void; forte?: boolean }) {
  return (
    <Redondo rot={rot} tam={50} tipo={forte ? 'principal' : 'claro'} onPress={onPress}>{I ? <I size={23} color={cor.texto} strokeWidth={2.4} /> : <Glifo nome="som" cor={cor.marcaTexto} tam={27} />}</Redondo>
  );
}

function Conteudo({ texto, k }: { texto: string; k: number }) {
  const ts = analisar(texto), t = ts[k];
  const w = nucleo(t?.w ?? texto).replace(/\u0301/g, '`'), l = t?.lema, fora = foraDoDicionario(w);
  const tab = useMemo(() => (l ? tabela(l, t) : []), [l, t]);
  // se a forma da frase está no passado ou no pedido, a tabela já abre inteira
  const [todas, setTodas] = useState(() => tab.slice(1).some(b => b.linhas.some(r => r.cels.some(x => x.f === t?.forma && x.t))));
  const en = ingles(), cola = en && l?.cl === 'c' && l.dic.includes(' ') ? (t?.forma ?? 0) : -1;
  const peca = useMemo(() => en ? undefined : familias().flatMap(f => f.itens).find(i => simples(i.palavra) === simples(l?.dic ?? w)), [l, w]);
  const abrir = useRaioX();
  const porque = ts.length > 1 && l ? explicaForma(ts, k) : '';
  const lado = (s: string) => (cola < 0 ? s : s.split('/')[cola] ?? s); // she's é she is ou she has: a frase diz qual
  const dic = lado(l?.dic ?? fora?.dic ?? w), pt = lado(l?.pt ?? '') || fora?.pt || 'Nome próprio ou palavra que não está no dicionário do app.';
  return (
    <>
      {/* palavra comprida desce os botões pra linha de baixo */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 10, rowGap: 8 }}>
        <T accessibilityRole="header" style={{ flexGrow: 1, maxWidth: '100%', fontFamily: fonte.b, fontSize: simples(w).length > 15 ? 25 : 32, lineHeight: 42 }}>{comAcento(w)}</T>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <BotaoVoz rot="Ouvir" forte onPress={() => falar(w)} />
          <BotaoVoz I={Snail} rot="Ouvir devagar" onPress={() => falar(w, true)} />
          {temGenteDeVerdade(w) ? <BotaoVoz I={Users} rot="Ouvir uma pessoa de verdade" onPress={() => falar(w, { quem: 'real' })} /> : null}
        </View>
      </View>
      <View style={{ gap: 4 }}>
        <T tela={false} style={{ fontFamily: fonte.s, fontSize: 18, lineHeight: 25 }}>{pt}</T>
        <T v="mini">{l && cola >= 0 ? `${dic}, dito de uma vez só` : l && (en && l.cl !== 'v' && l.cl !== 'n' && l.cl !== 'a') ? resumoClasse(l) : l && (l.cl === 'o' || l.cl === 'd' || l.naoMuda) ? resumoClasse(l) : `${simples(dic) !== simples(w) ? `vem de ${comAcento(dic)}` : 'é a forma de dicionário'}${l ? `, ${resumoClasse(l)}` : ''}`}</T>
      </View>
      {porque ? (
        <View style={{ ...caixa(), gap: 8 }}>
          {t.papel ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ width: 13, height: 13, borderRadius: 7, backgroundColor: corCheia(t.papel) }} />
              <T v="rotulo" style={{ color: corCheia(t.papel) }}>{PAPEL[t.papel].nome}</T>
              <T v="mini">{PAPEL[t.papel].caso}</T>
            </View>
          ) : <T v="rotulo">Nesta frase</T>}
          {/* o que não muda já está dito embaixo da palavra */}
          {porque === 'Esta palavra não muda nunca.' ? null : <T>{porque}</T>}
          <Ru texto={texto} tam={17} cores="cheia" destaque={new Set([k])} aoTocar={i => abrir(texto, i)} style={{ marginTop: 4 }} />
        </View>
      ) : null}
      <View style={{ ...caixa(), gap: 6 }}>
        <T v="rotulo">Como soa</T>
        <T>{en ? somEn.explicaForca(w, l?.cl, t?.forma) || 'Toque no botão de ouvir.' : explicaForca(w)}</T>
      </View>
      {peca ? (
        <View style={{ ...caixa(), gap: 10 }}>
          <T tela v="rotulo">Peças de {comAcento(peca.palavra)}</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {peca.p.map((p, i) => (
              <View key={i} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: raio.p, backgroundColor: cor.cartao2 }}>
                <T style={{ fontFamily: fonte.b, fontSize: 18 }}>{comAcento(p.t)}</T>
                {p.s ? <T v="mini">{p.s}</T> : null}
              </View>
            ))}
          </View>
          {peca.nota ? <T v="mini" style={{ color: cor.texto }}>{comAcento(peca.nota)}</T> : null}
        </View>
      ) : null}
      {l?.cl === 'v' && l.par ? (
        <View style={{ ...caixa(), gap: 6 }}>
          <T v="rotulo">Par do verbo</T>
          <T>{comAcento(l.aspecto === 'p' ? `${l.dic} é a ação terminada. Correndo ou repetida é ${l.par}.` : `${l.dic} é a ação correndo ou repetida. Terminada é ${l.par}.`)}</T>
        </View>
      ) : null}
      {tab.length ? (
        <View style={{ ...caixa(), gap: 14 }}>
          <T v="rotulo">Todas as formas</T>
          {(todas ? tab : tab.slice(0, 1)).map((b, i) => (
            <View key={i} style={{ gap: 6 }}>
              {b.titulo ? <T v="mini" style={{ fontFamily: fonte.s, color: cor.texto }}>{b.titulo}</T> : null}
              <Tabela b={b} forma={t?.forma} />
            </View>
          ))}
          {tab.length > 1 ? (
            <Pressable accessibilityRole="button" onPress={() => setTodas(x => !x)} style={{ minHeight: 44, justifyContent: 'center' }}>
              <T v="rotulo" style={{ color: cor.destaque }}>{todas ? 'Mostrar menos' : l?.cl === 'v' ? 'Passado e pedidos' : 'Forma curta e comparação'}</T>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </>
  );
}

/** Raio-x: segure qualquer palavra da língua estudada, em qualquer tela. */
export function ProvedorRaioX({ children }: { children: React.ReactNode }) {
  const [alvo, setAlvo] = useState<Alvo>(null);
  const abrir = useCallback((texto: string, k = 0) => setAlvo({ texto, k }), []);
  return (
    <RaioXCtx.Provider value={abrir}>
      {children}
      <Folha aberta={!!alvo} fechar={() => setAlvo(null)} chave={alvo ? `${alvo.texto}${alvo.k}` : ''}>{alvo ? <Conteudo key={`${alvo.texto}${alvo.k}`} texto={alvo.texto} k={alvo.k} /> : null}</Folha>
    </RaioXCtx.Provider>
  );
}
