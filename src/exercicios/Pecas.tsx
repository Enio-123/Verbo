// Peças, Mapa do movimento e Pedra e areia.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, ScrollView, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Svg, { Circle, Path } from 'react-native-svg';
import { blocosAspecto, type ItemAspecto, type Quando } from '../conteudo/aspecto';
import { grupos, TRAJETO, type Caminho, type Grupo, type Movimento } from '../conteudo/mapa';
import { familias } from '../conteudo/pecas';
import { Ex } from '../motor/gerador';
import { simples } from '../motor/lexico';
import { comAcento, embaralhar, semAcento } from '../motor/texto';
import { cor, fonte, raio } from '../theme';
import { FundoMapa } from '../ui/Cena';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';
import { Ru } from '../ui/Ru';
import { falar } from '../voz';
import { BotaoSom, Cartao, Enunciado, Linha, PropsEx, tinta } from './comum';

const AREIA = '#D9C08F';

/** Placa azul de rua, como as da Rússia. */
export function Placa({ texto, vazia }: { texto: string; vazia?: boolean }) {
  return (
    <View style={{ alignSelf: 'center', minWidth: 190, paddingHorizontal: 26, paddingVertical: 16, borderRadius: 12, borderWidth: 3, borderColor: vazia ? 'rgba(255,255,255,0.25)' : '#F5F1EA', borderStyle: vazia ? 'dashed' : 'solid', backgroundColor: vazia ? 'transparent' : '#1F5FBF', marginVertical: 18 }}>
      <T style={{ fontFamily: fonte.b, fontSize: 28, lineHeight: 38, textAlign: 'center', letterSpacing: 1, color: vazia ? cor.fraco : '#FFFFFF' }}>{texto}</T>
    </View>
  );
}

export function Peca({ ex, travado, onPronto }: PropsEx<Extract<Ex, { t: 'peca' }>>) {
  const f = familias().find(x => x.id === ex.familia)!, item = f.itens[ex.i];
  const [ler] = useState(() => Math.random() < 0.45 && f.itens.length >= 3);
  // ---- ler a placa
  const ops = useMemo(() => embaralhar([item, ...embaralhar(f.itens.filter(x => x.pt !== item.pt)).slice(0, 2)]), [ex]);
  // ---- montar com as peças
  const pool = useMemo(() => {
    const tem = new Set(item.p.map(p => simples(p.t)));
    const outras = embaralhar(f.itens.flatMap(x => x.p)).filter(p => !tem.has(simples(p.t)) && tem.add(simples(p.t))).slice(0, 3);
    return embaralhar([...item.p, ...outras]);
  }, [ex]);
  const [sel, setSel] = useState<number | null>(null);
  const [usadas, setUsadas] = useState<number[]>([]);
  const montada = usadas.map(i => pool[i].t).join('');
  const soma = item.p.filter(p => p.s).map(p => `${p.t} (${p.s})`).join(' + ');
  useEffect(() => {
    const pronto = ler ? sel !== null : usadas.length > 0;
    onPronto(!pronto ? null : () => {
      const ok = ler ? ops[sel!] === item : simples(montada) === simples(item.p.map(p => p.t).join(''));
      const outra = !ler && !ok ? f.itens.find(x => simples(x.p.map(p => p.t).join('')) === simples(montada)) : undefined;
      const erro = ok ? '' : ler ? `"${ops[sel!].pt}" é ${ops[sel!].palavra}. ` : outra ? `Você montou ${outra.palavra}: ${outra.pt}. ` : '';
      return { v: ok ? 'certo' : 'errado', certa: `${item.palavra} = ${item.pt}`, titulo: ok ? (ler ? 'Você leu sem decorar' : 'Isso') : undefined, porque: `${erro}${soma}.${item.nota ? ` ${item.nota}` : ''}`, notas: [{ id: ex.id, nota: ok ? 4 : 1 }] };
    });
  }, [sel, usadas]);
  useEffect(() => { if (travado) falar(item.palavra); }, [travado]);
  const alto = (s: string) => semAcento(s).toUpperCase(); // placa de rua de verdade não leva o sinal da força
  return (
    <View>
      <Enunciado>{ler ? 'O que diz a placa?' : `Monte a palavra pra "${item.pt}"`}</Enunciado>
      <T style={{ color: cor.mudo }}>{comAcento(`${f.raiz}: ${f.s}`)}</T>
      <Placa texto={ler || travado ? alto(item.palavra) : montada ? alto(montada) : '?'} vazia={!ler && !travado && !montada} />
      {ler ? (
        <View style={{ gap: 10 }}>
          {ops.map((o, i) => (
            <Cartao key={i} rotulo={o.pt} selecionado={sel === i} estado={travado ? (o === item ? 'certo' : i === sel ? 'errado' : undefined) : undefined} onPress={travado ? undefined : () => setSel(i)}>
              <T tela={false} style={{ fontFamily: fonte.m, fontSize: 18 }}>{o.pt}</T>
            </Cartao>
          ))}
        </View>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
          {pool.map((p, i) => {
            const on = usadas.includes(i), certa = item.p.some(x => x.t === p.t), est = !travado ? undefined : certa ? 'certo' : on ? 'errado' : undefined;
            return (
              <Pressable key={i} accessibilityRole="button" accessibilityLabel={`${comAcento(p.t)}${p.s ? `, ${p.s}` : ''}`} accessibilityState={{ selected: on }} disabled={travado} onPress={() => { Haptics.selectionAsync().catch(() => {}); setUsadas(u => (on ? u.filter(x => x !== i) : [...u, i])); }} style={{ minWidth: 92, paddingHorizontal: 14, paddingVertical: 12, borderRadius: raio.m, ...tinta(est, on), alignItems: 'center' }}>
                <T style={{ fontFamily: fonte.b, fontSize: 21, lineHeight: 28 }}>{comAcento(p.t)}</T>
                {p.s ? <T v="mini" style={{ textAlign: 'center' }}>{p.s}</T> : null}
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

/** A bolinha anda pelo caminho do verbo. */
export function MapaAnimado({ c, vez = 0, carro }: { c: Caminho | null; vez?: number; carro?: boolean }) {
  const [larg, setLarg] = useState(0);
  const v = useRef(new Animated.Value(0)).current;
  const pts = c ? TRAJETO[c] : [[76, 197] as [number, number]];
  useEffect(() => {
    if (!c) return;
    v.setValue(0);
    const total = pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
    const a = Animated.timing(v, { toValue: 1, duration: 700 + total * 4, easing: Easing.inOut(Easing.quad), useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [c, vez]);
  const e = larg / 320, dist = pts.map((_, i) => pts.slice(1, i + 1).reduce((s, p, k) => s + Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1]), 0)), fim = dist[dist.length - 1] || 1;
  const faixa = pts.length > 1 ? dist.map(d => d / fim) : [0, 1];
  const eixo = (k: 0 | 1) => v.interpolate({ inputRange: faixa, outputRange: (pts.length > 1 ? pts : [pts[0], pts[0]]).map(p => (p[k] - 13) * e) });
  return (
    <View accessible accessibilityRole="image" accessibilityLabel="Mapa com uma casa, a calçada e a rua" onLayout={x => setLarg(x.nativeEvent.layout.width)} style={{ width: '100%', aspectRatio: 320 / 212, borderRadius: raio.m, overflow: 'hidden', backgroundColor: cor.material, borderWidth: 1, borderColor: cor.linha }}>
      <Svg viewBox="0 0 320 212" width="100%" height="100%">
        <FundoMapa />
        {c ? <Path d={`M${pts.map(p => p.join(' ')).join('L')}`} stroke={cor.ambar} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="2 9" fill="none" /> : null}
      </Svg>
      {larg ? (
        <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: 26 * e, height: 26 * e, transform: [{ translateX: eixo(0) }, { translateY: eixo(1) }] }}>
          <Svg viewBox="0 0 26 26" width="100%" height="100%">
            {carro
              ? <><Path d="M2 13h3l3-6h10l3 6h3v7H2z" fill={cor.ambar} stroke="#110F0D" strokeWidth={2} /><Circle cx={8} cy={20} r={3} fill="#1A1203" /><Circle cx={19} cy={20} r={3} fill="#1A1203" /></>
              : <><Circle cx={13} cy={13} r={11} fill={cor.ambar} stroke="#110F0D" strokeWidth={3} /><Circle cx={13} cy={10.5} r={3.5} fill="#1A1203" /><Path d="M8 18.5a5 4 0 0 1 10 0z" fill="#1A1203" /></>}
          </Svg>
        </Animated.View>
      ) : null}
    </View>
  );
}

const diz = (x: Movimento) => `${x.verbo}: ${x.s.replace(`${x.verbo} é `, '')}`;
export function Mapa({ ex, travado, onPronto }: PropsEx<Extract<Ex, { t: 'mapa' }>>) {
  const g = grupos.find(x => x.id === ex.grupo)!, it = g.itens[ex.i];
  const ops = useMemo(() => embaralhar([it, ...embaralhar(g.itens.filter(x => x.c !== it.c && x.verbo !== it.verbo)).slice(0, 2)]), [ex]);
  const [sel, setSel] = useState<number | null>(null);
  const [vez, setVez] = useState(0);
  useEffect(() => {
    onPronto(sel === null ? null : () => {
      const ok = ops[sel] === it;
      return { v: ok ? 'certo' : 'errado', certa: it.frase, aviso: it.pt, titulo: ok ? undefined : 'Repare no caminho', porque: ok ? `${it.s}.` : `Você marcou ${diz(ops[sel])}. Aqui é ${diz(it)}.`, notas: [{ id: ex.id, nota: ok ? 4 : 1 }] };
    });
  }, [sel]);
  useEffect(() => { if (travado) falar(it.frase); }, [travado]);
  return (
    <View>
      <Enunciado>{`O que ${it.meio === 'carro' ? 'o carro' : 'ele'} ${it.verbo.endsWith('т') ? 'faz' : 'fez'}?`}</Enunciado>
      <MapaAnimado c={it.c} vez={vez} carro={it.meio === 'carro'} />
      <Pressable accessibilityRole="button" onPress={() => setVez(v => v + 1)} style={{ minHeight: 44, justifyContent: 'center', alignItems: 'center' }}><T v="rotulo" style={{ color: cor.ambar }}>Ver o caminho de novo</T></Pressable>
      <View style={{ gap: 10, marginTop: 4 }}>
        {ops.map((o, i) => (
          <Cartao key={i} rotulo={comAcento(o.verbo)} raiox={travado ? o.verbo : undefined} selecionado={sel === i} estado={travado ? (o === it ? 'certo' : i === sel ? 'errado' : undefined) : undefined} onPress={travado ? undefined : () => { setSel(i); falar(o.verbo); }}>
            <T style={{ fontFamily: fonte.m, fontSize: 20 }}><T style={{ fontFamily: fonte.b, fontSize: 20, color: cor.ambar }}>{comAcento(o.peca)}</T>{comAcento(o.verbo.slice(o.peca.length))}</T>
          </Cartao>
        ))}
      </View>
    </View>
  );
}

/** Toque num verbo e veja o caminho mudar. É pra explorar: aqui não tem certo nem errado. */
export function MapaVivo({ gs }: { gs: Grupo[] }) {
  const [id, setId] = useState(gs[0].id), [it, setIt] = useState<Movimento | null>(null), [vez, setVez] = useState(0);
  const g = gs.find(x => x.id === id) ?? gs[0];
  const ver = (x: Movimento) => { Haptics.selectionAsync().catch(() => {}); setIt(x); setVez(v => v + 1); falar(x.frase); };
  const ficha = (on: boolean) => ({ minHeight: 46, paddingHorizontal: 14, justifyContent: 'center' as const, borderRadius: raio.p, ...tinta(undefined, on) });
  return (
    <View style={{ gap: 14, marginBottom: 28 }}>
      {gs.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
          {gs.map(x => (
            <Pressable key={x.id} accessibilityRole="tab" accessibilityState={{ selected: x === g }} accessibilityLabel={x.titulo} onPress={() => { setId(x.id); setIt(null); }} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 4, marginRight: 10, borderBottomWidth: 2, borderColor: x === g ? cor.ambar : 'transparent' }}>
              <T style={{ fontFamily: fonte.s, color: x === g ? cor.texto : cor.mudo }}>{comAcento(x.curto)}</T>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}
      <MapaAnimado c={it?.c ?? null} vez={vez} carro={g.itens[0].meio === 'carro'} />
      <View style={{ minHeight: 92, justifyContent: 'center', gap: 4 }}>
        {it ? <><Ru texto={it.frase} tam={22} /><T tela={false}>{it.pt}</T><T tela={false} v="mini">{comAcento(it.s)}</T></> : <T style={{ color: cor.mudo, textAlign: 'center' }}>Toque num verbo e veja o caminho mudar.</T>}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {g.itens.map(x => (
          <Pressable key={x.verbo} accessibilityRole="button" accessibilityState={{ selected: it === x }} accessibilityLabel={comAcento(x.verbo)} onPress={() => ver(x)} style={ficha(it === x)}>
            <T style={{ fontFamily: fonte.m, fontSize: 18 }}><T style={{ fontFamily: fonte.b, fontSize: 18, color: cor.ambar }}>{comAcento(x.peca)}</T>{comAcento(x.verbo.slice(x.peca.length))}</T>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const ZONAS: { q: Quando; rot: string; x: number }[] = [{ q: 'antes', rot: 'Antes', x: 60 }, { q: 'agora', rot: 'Agora', x: 160 }, { q: 'depois', rot: 'Depois', x: 260 }];
// grãos sempre no mesmo lugar, para a areia não pular a cada toque
const GRAOS = Array.from({ length: 34 }, (_, i) => { const a = (i * 137.5 * Math.PI) / 180, r = Math.sqrt(i / 34); return [Math.cos(a) * r * 40, -Math.abs(Math.sin(a)) * r * 26 - 3] as const; });
export function LinhaDoTempo({ p, q, tocar }: { p: 'pedra' | 'areia' | null; q: Quando | null; tocar?: (q: Quando) => void }) {
  return (
    <View style={{ borderRadius: raio.m, backgroundColor: cor.material, borderWidth: 1, borderColor: cor.linha, overflow: 'hidden' }}>
      <Svg viewBox="0 0 320 120" width="100%" height={130}>
        <Path d="M12 84h296" stroke="rgba(255,255,255,0.25)" strokeWidth={2} /><Path d="M300 78l10 6-10 6" stroke="rgba(255,255,255,0.25)" strokeWidth={2} fill="none" />
        <Path d="M110 72v24M210 72v24" stroke="rgba(255,255,255,0.18)" strokeWidth={2} strokeDasharray="3 4" />
        {p && q ? (() => {
          const x = ZONAS.find(z => z.q === q)!.x;
          return p === 'pedra' ? <Path d={`M${x - 24} 84l6-26 16-10 18 4 10 16 -4 16z`} fill={cor.ambar} stroke="#1A1203" strokeWidth={1.5} strokeLinejoin="round" /> : <>{GRAOS.map(([a, b], i) => <Circle key={i} cx={x + a} cy={81 + b} r={2.4} fill={AREIA} />)}</>;
        })() : null}
      </Svg>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, flexDirection: 'row' }}>
        {ZONAS.map(z => (
          <Pressable key={z.q} accessibilityRole="button" accessibilityLabel={`Colocar em «${z.rot}»`} accessibilityState={{ selected: q === z.q }} disabled={!tocar} onPress={() => { Haptics.selectionAsync().catch(() => {}); tocar?.(z.q); }} style={{ flex: 1, justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 8, backgroundColor: q === z.q ? 'rgba(255,176,32,0.07)' : 'transparent' }}>
            <T v="mini" style={{ color: q === z.q ? cor.ambar : cor.mudo, fontFamily: fonte.s }}>{z.rot}</T>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
export const fraseAspecto = (it: ItemAspecto) => it.ru.replace(/[[\]]/g, '');

export function Aspecto({ ex, travado, onPronto }: PropsEx<Extract<Ex, { t: 'aspecto' }>>) {
  const it = blocosAspecto[ex.bloco].itens[ex.i], ru = fraseAspecto(it), verbo = it.ru.match(/\[(.+?)\]/)?.[1] ?? '';
  const [p, setP] = useState<'pedra' | 'areia' | null>(null);
  const [q, setQ] = useState<Quando | null>(null);
  useEffect(() => { const t = setTimeout(() => falar(ru), 300); return () => clearTimeout(t); }, [ex]);
  useEffect(() => {
    onPronto(!p || !q ? null : () => {
      const ok = p === it.p && q === it.q, oque = it.p === 'pedra' ? 'É pedra' : 'É areia', onde = ({ antes: 'no «Antes»', agora: 'no «Agora»', depois: 'no «Depois»' })[it.q];
      return { v: ok ? 'certo' : 'errado', certa: ru, esconderCerta: true, titulo: ok ? undefined : p !== it.p ? oque : `${oque}, mas ${onde}`, porque: it.porque, aviso: it.pt, notas: [{ id: ex.id, nota: ok ? 4 : 1 }] };
    });
  }, [p, q]);
  const escolha = (k: 'pedra' | 'areia', nome: string, d: string) => (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: p === k }} accessibilityLabel={`${nome}, ${d}`} disabled={travado} onPress={() => { Haptics.selectionAsync().catch(() => {}); setP(k); }} style={{ flex: 1, borderRadius: raio.m, ...tinta(!travado ? undefined : k === it.p ? 'certo' : p === k ? 'errado' : undefined, p === k), padding: 14, alignItems: 'center', gap: 4 }}>
      <Svg viewBox="0 0 80 44" width={80} height={44}>{k === 'pedra' ? <Path d="M16 42l6-26 16-10 18 4 10 16-4 16z" fill={cor.ambar} /> : <>{GRAOS.map(([a, b], i) => <Circle key={i} cx={40 + a * 0.8} cy={40 + b} r={2.3} fill={AREIA} />)}</>}</Svg>
      <T v="rotulo">{nome}</T>
      <T v="mini" style={{ textAlign: 'center' }}>{d}</T>
    </Pressable>
  );
  const vp = travado ? it.p : p, vq = travado ? it.q : q;
  return (
    <View>
      <Enunciado>A ação acabou ou ainda corre?</Enunciado>
      <Linha style={{ marginBottom: 6, alignItems: 'flex-start' }}>
        <BotaoSom texto={ru} tam={52} />
        <Ru texto={ru} cores="nao" style={{ flex: 1 }} marcas={ru.split(/\s+/).filter(w => /[А-Яа-яЁё]/.test(w)).map(w => (verbo.split(' ').some(v => simples(w.replace(/[.,!?]/g, '')) === simples(v)) ? 'quase' : undefined))} />
      </Linha>
      <T v="mini" style={{ marginBottom: 16 }}>Pegue a pedra ou a areia e toque no lugar da linha do tempo.</T>
      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 14 }}>
        {escolha('pedra', 'Pedra', 'acabou, uma vez só')}
        {escolha('areia', 'Areia', 'corre ou se repete')}
      </View>
      <LinhaDoTempo p={vp} q={vq} tocar={travado ? undefined : setQ} />
    </View>
  );
}
