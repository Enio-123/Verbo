import React, { useCallback, useMemo, useRef, useState } from 'react';
import { FlatList, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { Check, GraduationCap, Lightbulb, Lock, Star } from 'lucide-react-native';
import { curso } from '../curso';
import { Unidade } from '../curso/tipos';
import { KM_TOTAL, kmAte, paradaDe } from '../conteudo/transiberiana';
import { metodoDe } from '../metodo';
import { licoesDaUnidade, regraId, type Ex } from '../motor/gerador';
import { partesFeitas, PASSA } from '../motor/notas';
import { glosarCasos } from '../motor/porque';
import { provaAberta } from '../motor/prova';
import { ineditasLivres, META_REGRA, regraDe, unidadeAtual, unidadeFeita } from '../motor/progresso';
import { comAcento, embaralhar } from '../motor/texto';
import { Pontos } from '../exercicios/Metodo';
import { useNav } from '../nav';
import { useEstado, type Estado } from '../store';
import { cor, fonte, raio } from '../theme';
import { falar } from '../voz';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';
import { Botao } from '../ui/Botao';
import { Folha } from '../ui/Folha';

export type Abrir = (u: Unidade, n: number) => void;
const NIVEIS = ['Alfabeto', 'A1', 'A2', 'B1', 'B2', 'C1'] as const;
const NIVEL_TXT: Record<string, string> = { Alfabeto: 'Alfabeto cirílico', A1: 'Nível A1, iniciante', A2: 'Nível A2, básico', B1: 'Nível B1, intermediário', B2: 'Nível B2, avançado', C1: 'Nível C1, fluente' };

// Lista linear de todas as lições na ordem do curso.
let ordem: string[] | null = null;
export const ordemLicoes = () => (ordem ??= curso.flatMap(u => Array.from({ length: licoesDaUnidade(u) }, (_, n) => `${u.id}#${n}`)));

/** Treino só da regra: sentido, lacunas e até três frases inéditas. */
export function treinoDaRegra(e: Estado, u: Unidade): Ex[] {
  const m = metodoDe(u.id);
  if (!m) return [];
  const livres = ineditasLivres(e, u.id), id = regraId(u.id);
  return [
    ...embaralhar(m.sentidos.map((_, i): Ex => ({ t: 'sentido', id, unidade: u.id, i }))).slice(0, 3),
    ...embaralhar(u.lacunas ?? []).slice(0, 4).map((l): Ex => { const i = u.lacunas!.indexOf(l), pq = m.porques[i] ?? []; return { t: 'lacuna', id: `${u.id}:d${i}`, ru: l.ru, pt: l.pt, opcoes: embaralhar(l.op.map((o, k) => ({ texto: o, porque: k ? pq[k - 1] : undefined }))), certa: l.op[0] }; }),
    ...embaralhar(livres.itens).slice(0, 3).map((item): Ex => ({ t: 'inedita', id, unidade: u.id, item, nova: livres.novas })),
  ];
}

/** O trecho da linha de trem deste nível: o que já rodou fica âmbar, o trem para na estação de agora. */
function Linha({ us, feitas, atual }: { us: Unidade[]; feitas: number; atual: number }) {
  const L = 340, A = 96, n = us.length, passo = (L - 40) / Math.max(1, n - 1);
  const pt = (i: number): [number, number] => [20 + i * passo, 52 + Math.sin(i * (Math.PI * 2 / Math.max(6, n / 2.2))) * 16];
  const d = (a: number, b: number) => { let s = ''; for (let k = a; k <= b + 1e-6; k += 0.25) { const [x, y] = pt(k); s += `${s ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; } return s; };
  const aqui = Math.max(0, Math.min(n - 1, atual)), [tx, ty] = pt(aqui), dentro = atual >= 0 && atual < n;
  return (
    <Svg viewBox={`0 0 ${L} ${A}`} width="100%" height={A} accessibilityLabel="Trecho da Transiberiana deste nível">
      <Path d={d(0, n - 1)} stroke="rgba(255,255,255,0.18)" strokeWidth={4} fill="none" strokeLinecap="round" />
      {feitas > 0 ? <Path d={d(0, Math.min(n - 1, feitas))} stroke={cor.ambar} strokeWidth={4} fill="none" strokeLinecap="round" /> : null}
      {us.map((u, i) => { const [x, y] = pt(i), ok = i < feitas; return <Circle key={u.id} cx={x} cy={y} r={i === 0 || i === n - 1 ? 6 : 4} fill={ok ? cor.ambar : cor.fundo2} stroke={ok ? cor.ambar : 'rgba(255,255,255,0.42)'} strokeWidth={2} />; })}
      {dentro ? (
        <G transform={`translate(${tx - 20} ${ty - 34})`}>
          <Path d="M1 2h15v3.5h-1.5V10H25l-1-7h7l-1 7h1.5a4 4 0 0 1 4 4v4.5l4.5 4.5H2.5V5.5H1z" fill={cor.ambar} stroke={cor.fundo} strokeWidth={2} strokeLinejoin="round" />
          <Rect x={5.5} y={8} width={6} height={5.5} rx={1} fill={cor.ambarTexto} />
          {[[9, 24, 4.5], [20.5, 25, 3.5], [30, 25, 3.5]].map(([x, y, r]) => <Circle key={x} cx={x} cy={y} r={r} fill={cor.texto} stroke={cor.fundo} strokeWidth={1.5} />)}
        </G>
      ) : null}
    </Svg>
  );
}

function Licoes({ u, estado, proxima, abrir }: { u: Unidade; estado: Estado; proxima?: string; abrir: Abrir }) {
  const total = licoesDaUnidade(u);
  return (
    <View style={{ marginTop: 18, gap: 14 }}>
      {Array.from({ length: total }, (_, n) => {
        const id = `${u.id}#${n}`, feita = !!estado.feitas[id], atual = id === proxima, livre = feita || atual || estado.liberarTudo, final = n === total - 1;
        return (
          <View key={id} style={{ alignItems: 'center', transform: [{ translateX: [0, 48, 72, 48, 0, -48, -72, -48][n % 8] }] }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${final ? 'Revisão da unidade' : `Lição ${n + 1}`}${feita ? ', concluída' : livre ? '' : ', bloqueada'}`}
              disabled={!livre}
              onPress={() => abrir(u, n)}
              style={({ pressed }) => ({ alignItems: 'center', opacity: pressed ? 0.8 : 1 })}
            >
              <View style={{ width: atual ? 76 : 64, height: atual ? 76 : 64, borderRadius: atual ? 38 : 32, alignItems: 'center', justifyContent: 'center', backgroundColor: feita ? cor.ambar : atual ? cor.ambarEscuro : 'rgba(255,255,255,0.06)', borderWidth: atual ? 3 : 1, borderColor: atual ? cor.ambar : cor.linha }}>
                {feita ? <Check size={28} color={cor.ambarTexto} strokeWidth={2.6} /> : !livre ? <Lock size={22} color={cor.mudo} /> : final ? <Star size={28} color={cor.ambar} /> : <T style={{ fontFamily: fonte.b, fontSize: 22, color: cor.ambar }}>{n + 1}</T>}
              </View>
              {atual ? <T v="mini" style={{ color: cor.ambar, marginTop: 6, paddingHorizontal: 12, fontFamily: fonte.s }}>Começar</T> : null}
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

const Parada = React.memo(function Parada({ u, estado, proxima, abrir, verRegra }: { u: Unidade; estado: Estado; proxima?: string; abrir: Abrir; verRegra: (u: Unidade) => void }) {
  const total = licoesDaUnidade(u), feitas = Array.from({ length: total }, (_, n) => +!!estado.feitas[`${u.id}#${n}`]).reduce((a, b) => a + b, 0);
  const p = paradaDe(u.id), r = regraDe(estado, u.id), luz = !!r.acesa, chegou = feitas === total;
  return (
    <View style={{ borderRadius: raio.g, backgroundColor: cor.material, borderWidth: 1, borderColor: cor.linha, padding: 18, marginBottom: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Pressable accessibilityRole="button" accessibilityLabel={`Estação ${comAcento(p.nome)}. Ouvir`} hitSlop={{ top: 16, bottom: 10, left: 16, right: 24 }} onPress={() => falar(p.nome)} style={{ alignSelf: 'flex-start' }}>
            <T tela v="mini" style={{ color: chegou ? cor.ambar : cor.mudo, fontFamily: fonte.s }}>{comAcento(p.nome)}{p.km !== undefined ? `, km ${p.km.toLocaleString('pt-BR')}` : ''}</T>
          </Pressable>
          <T v="sub">{u.titulo}</T>
          <T tela v="mini">{feitas} de {total} lições{u.letras ? `, ${u.letras.map(l => l.l).join(' ')}` : ''}</T>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={`Regra da unidade ${u.titulo}, ${luz ? 'acesa' : `${r.certas.length} de ${META_REGRA}`}`} onPress={() => verRegra(u)} style={{ width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: luz ? cor.ambar : cor.materialForte }}>
          <Lightbulb size={22} color={luz ? cor.ambarTexto : cor.ambar} fill={luz ? cor.ambarTexto : 'transparent'} />
        </Pressable>
      </View>
      {chegou && p.fato ? <T v="mini" style={{ marginTop: 10 }}>{comAcento(p.fato)}</T> : null}
      <Licoes u={u} estado={estado} proxima={proxima} abrir={abrir} />
    </View>
  );
});

/** A parada em que a pessoa mexeu por último. Na volta a trilha abre nela, a não ser que ela já tenha terminado. */
let mexida = '';
/** Do começo do cartão da parada até o meio da lição n, na tela. */
const ateLicao = (n: number) => 126 + 80 * n;

export function Trilha({ abrir: abrirLicao, topo, baixo }: { abrir: Abrir; topo: number; baixo: number }) {
  const { estado } = useEstado(), { ir } = useNav(), { height } = useWindowDimensions();
  const abrir = useCallback<Abrir>((u, n) => { mexida = u.id; abrirLicao(u, n); }, [abrirLicao]);
  const proxima = ordemLicoes().find(id => !estado.feitas[id]);
  const aqui = unidadeAtual(estado), uProx = proxima ? curso.findIndex(u => u.id === proxima.split('#')[0]) : curso.length - 1;
  const [alvo] = useState(() => { const i = curso.findIndex(u => u.id === mexida); return i >= 0 && !unidadeFeita(estado, curso[i]) ? i : uProx; });
  const [nivel, setNivel] = useState<string>(() => curso[alvo].nivel);
  const [regra, setRegra] = useState<Unidade | null>(null);
  const [mostrar, setMostrar] = useState(false);
  const lista = useRef<FlatList<Unidade>>(null);
  const us = useMemo(() => curso.filter(u => u.nivel === nivel), [nivel]);
  // abre na lição da vez, e não no topo do nível
  const doNivel = curso[alvo].nivel === nivel ? alvo : curso[uProx].nivel === nivel ? uProx : -1, vai = Math.max(0, us.indexOf(curso[doNivel]));
  const nVez = doNivel < 0 ? 0 : Math.max(0, Array.from({ length: licoesDaUnidade(us[vai]) }, (_, n) => n).findIndex(n => !estado.feitas[`${us[vai].id}#${n}`])), rolar = vai > 0 || nVez > 1;
  const [posto, setPosto] = useState(''), falhou = useRef(false), tentativas = useRef(0);
  const irNaVez = () => lista.current?.scrollToIndex({ index: vai, viewOffset: height * 0.45 - ateLicao(nVez), animated: true });
  const chegar = () => {
    if (posto === nivel) return;
    falhou.current = false;
    if (rolar) lista.current?.scrollToIndex({ index: vai, viewOffset: height * 0.45 - ateLicao(nVez), animated: false });
    // a parada ainda não foi medida: espera a próxima medida
    if (falhou.current && tentativas.current++ < 12) setTimeout(chegar, 30); else setPosto(nivel);
  };
  const primeira = curso.indexOf(us[0]), feitasNivel = us.filter(u => unidadeFeita(estado, u)).length, parada = paradaDe(curso[aqui].id), km = kmAte(aqui);
  const m = regra ? metodoDe(regra.id) : undefined, r = regra ? regraDe(estado, regra.id) : undefined, sabe = !!(r && (r.dec || r.acesa)) || mostrar;
  const p = estado.provas[nivel];

  const cabeca = (
    <View style={{ gap: 14, marginBottom: 16 }}>
      <View>
        <T v="mini">Transiberiana, de Moscou a Vladivostok</T>
        <T v="sub" style={{ fontFamily: fonte.b, fontSize: 24, lineHeight: 32 }}>{comAcento(parada.nome)}</T>
        <T v="mini">{km ? `${km.toLocaleString('pt-BR')} de ${KM_TOTAL.toLocaleString('pt-BR')} km` : `${KM_TOTAL.toLocaleString('pt-BR')} km pela frente`}</T>
      </View>
      <Linha us={us} feitas={feitasNivel} atual={uProx - primeira} />
      <View style={{ flexDirection: 'row', gap: 5 }}>
        {NIVEIS.map(n => {
          const on = n === nivel, tudo = curso.filter(u => u.nivel === n).every(u => unidadeFeita(estado, u));
          return (
            <Pressable key={n} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={NIVEL_TXT[n]} onPress={() => (on ? rolar && irNaVez() : setNivel(n))} style={{ height: 44, flexGrow: 1, paddingHorizontal: 8, alignItems: 'center', borderRadius: raio.total, justifyContent: 'center', borderWidth: 1, borderColor: on ? cor.ambar : cor.linha, backgroundColor: on ? 'rgba(255,176,32,0.14)' : cor.material }}>
              <T style={{ fontFamily: fonte.s, fontSize: 15, color: on ? cor.ambar : tudo ? cor.texto : cor.mudo }}>{n}</T>
            </Pressable>
          );
        })}
      </View>
      <T v="mini">{NIVEL_TXT[nivel]}: {feitasNivel} de {us.length} paradas</T>
    </View>
  );
  const pe = nivel === 'Alfabeto' ? null : (() => {
    const pode = provaAberta(estado, nivel), feitas = p ? partesFeitas(p.partes) : 0;
    return (
      <View style={{ borderRadius: raio.g, backgroundColor: cor.material, borderWidth: 1, borderColor: p?.ok ? cor.ambar : cor.linha, padding: 18, gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <GraduationCap size={26} color={cor.ambar} />
          <T v="sub" style={{ flex: 1 }}>Prova do {nivel}</T>
          {feitas === 5 ? <T style={{ fontFamily: fonte.b, fontSize: 20, color: p.ok ? cor.certo : cor.mudo }}>{p.nota}%</T> : feitas ? <T v="mini">{feitas} de 5 partes</T> : null}
        </View>
        <T style={{ color: cor.mudo }}>{!pode ? 'Abre quando você passar por todas as paradas deste nível.' : p?.ok ? 'Você passou nas cinco partes.' : `Cinco partes, no formato da prova oficial russa (ТРКИ). Passa com ${PASSA}% em cada uma.`}</T>
        <Botao titulo={!feitas ? 'Fazer a prova' : p.ok ? 'Ver as notas' : 'Continuar a prova'} tipo={p?.ok ? 'secundario' : 'principal'} desativado={!pode} onPress={() => ir({ k: 'prova', nivel })} style={{ marginTop: 6 }} />
      </View>
    );
  })();

  return (
    <>
      <FlatList
        key={nivel} ref={lista} data={us} keyExtractor={u => u.id} extraData={estado}
        onContentSizeChange={chegar} onScrollToIndexFailed={() => { falhou.current = true; }}
        style={{ opacity: !rolar || posto === nivel ? 1 : 0 }}
        renderItem={({ item }) => <Parada u={item} estado={estado} proxima={proxima} abrir={abrir} verRegra={u => { setMostrar(false); setRegra(u); }} />}
        ListHeaderComponent={cabeca} ListFooterComponent={pe ?? undefined}
        initialNumToRender={Math.max(4, vai + 2)} maxToRenderPerBatch={4} windowSize={7}
        contentContainerStyle={{ paddingTop: topo + 16, paddingBottom: baixo + 24, paddingHorizontal: 20 }}
      />
      <Folha aberta={!!regra} fechar={() => setRegra(null)}>
        {regra ? <>
          <T v="sub" style={{ fontFamily: fonte.b, fontSize: 22 }}>{regra.titulo}</T>
          {m && sabe ? <>
            <T style={{ fontFamily: fonte.m, fontSize: 18, lineHeight: 26 }}>{comAcento(m.regra)}</T>
            <View style={{ gap: 2 }}><T v="mini" style={{ color: cor.ambar, fontFamily: fonte.s }}>Você já faz isso em português</T><T>{comAcento(m.ponte)}</T></View>
          </> : m ? <T style={{ color: cor.mudo }}>Esta regra você descobre por conta própria, no primeiro exercício da parada.</T> : null}
          {m ? <View style={{ gap: 6 }}><Pontos uid={regra.id} /><T v="mini">{r?.acesa ? 'Regra acesa: você acertou três frases que nunca tinha visto.' : 'Acende depois de três acertos em frases que você nunca viu.'}</T></View> : null}
          {sabe || !m ? <T style={{ color: cor.mudo }}>{comAcento(glosarCasos(regra.dica))}</T> : null}
          {regra.letras ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {regra.letras.map(l => <Pressable key={l.l} accessibilityRole="button" accessibilityLabel={`Ouvir ${l.l}`} onPress={() => falar(l.ex)} style={{ paddingHorizontal: 12, height: 40, borderRadius: raio.p, backgroundColor: cor.materialForte, justifyContent: 'center' }}><T style={{ fontFamily: fonte.s, fontSize: 15 }}>{l.l} = {l.som}</T></Pressable>)}
            </View>
          ) : null}
          {m && sabe ? <Botao titulo="Treinar a regra" onPress={() => { const u = regra; mexida = u.id; setRegra(null); ir({ k: 'licao', titulo: u.titulo, ex: treinoDaRegra(estado, u), atividade: 'regra' }); }} />
            : m ? <Botao tipo="secundario" titulo="Mostrar agora" onPress={() => setMostrar(true)} /> : null}
        </> : null}
      </Folha>
    </>
  );
}
