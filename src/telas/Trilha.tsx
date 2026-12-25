import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, FlatList, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { curso } from '../curso';
import { Unidade } from '../curso/tipos';
import { cenarioDa, kmAte, paradaDe, viagem } from '../conteudo/viagem';
import { ingles, porLingua } from '../lingua';
import { metodoDe } from '../metodo';
import { focoDa, licoesDaUnidade, regraId, type Ex, type Foco } from '../motor/gerador';
import { partesFeitas, PASSA } from '../motor/notas';
import { glosarCasos } from '../motor/porque';
import { chaveProva, provaAberta } from '../motor/prova';
import { ineditasLivres, licaoFeita, META_REGRA, regraDe, unidadeAtual, unidadeFeita } from '../motor/progresso';
import { comAcento, embaralhar, semAcento } from '../motor/texto';
import { Pontos } from '../exercicios/Metodo';
import { useNav } from '../nav';
import { useEstado, type Estado } from '../store';
import { anel, cor, fonte, peca, pecaCheia, raio, tema } from '../theme';
import { falar } from '../voz';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';
import { Barra } from '../ui/Quadro';
import { Botao } from '../ui/Botao';
import { Folha } from '../ui/Folha';
import { Gota } from '../ui/Gota';
import { Linguas } from '../ui/Linguas';
import { Redondo } from '../ui/Redondo';
import { Glifo, Simbolo, type NomeSimbolo } from '../ui/Simbolo';

export type Abrir = (u: Unidade, n: number) => void;
const NIVEIS = ['Alfabeto', 'A1', 'A2', 'B1', 'B2', 'C1'] as const;
const NIVEL_TXT: Record<string, string> = { Alfabeto: 'Alfabeto cirílico', A1: 'Nível A1, iniciante', A2: 'Nível A2, básico', B1: 'Nível B1, intermediário', B2: 'Nível B2, avançado', C1: 'Nível C1, fluente' };

// Lista linear de todas as lições na ordem do curso.
export const ordemLicoes = porLingua(() => curso.flatMap(u => Array.from({ length: licoesDaUnidade(u) }, (_, n) => `${u.id}#${n}`)));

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

// ---- medidas: tudo tem altura conhecida, então a lista sabe onde fica cada parada sem medir nada
const FAIXA = 84, PASSO = 98, COMECO = 62, FIM = 74, ANTES = 48, DEPOIS = 34, PROVA = 214, PEDRA = 70;
type Item = { k: string; t: 'faixa' | 'trecho'; u: Unidade; i: number; alto: number } | { k: string; t: 'prova'; nivel: string; alto: number };
type Ponto = { x: number; y: number };

/** Onde fica cada pedra da parada. O caminho entra e sai pelo meio, e faz uma curva pra um lado de cada vez. Em volta da lição da vez sobra lugar pro chamado e pro trem. */
function pedrasDa(i: number, total: number, largura: number, vez: number): Ponto[] {
  const meio = largura / 2, abre = Math.min(80, largura * 0.215) * (i % 2 ? -1 : 1);
  return Array.from({ length: total }, (_, k) => ({ x: meio + abre * Math.sin((Math.PI * (k + 0.5)) / total), y: COMECO + k * PASSO + (vez >= 0 && k >= vez ? ANTES : 0) + (vez >= 0 && k > vez ? DEPOIS : 0) }));
}
const altoDoTrecho = (total: number, vez: number) => COMECO + (total - 1) * PASSO + FIM + (vez >= 0 ? ANTES : 0) + (vez >= 0 && vez < total - 1 ? DEPOIS : 0);

/** O x do caminho em qualquer altura: uma curva macia que passa por todas as pedras. */
function caminho(ps: Ponto[], largura: number, alto: number) {
  const q = [{ x: largura / 2, y: -20 }, ...ps, { x: largura / 2, y: alto + 20 }];
  const m = q.map((p, k) => (k === 0 || k === q.length - 1 ? 0 : (q[k + 1].x - q[k - 1].x) / (q[k + 1].y - q[k - 1].y)));
  return (y: number) => {
    let k = 0; while (k < q.length - 2 && y > q[k + 1].y) k++;
    const h = q[k + 1].y - q[k].y, t = (y - q[k].y) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * q[k].x + (t3 - 2 * t2 + t) * h * m[k] + (-2 * t3 + 3 * t2) * q[k + 1].x + (t3 - t2) * h * m[k + 1];
  };
}
function linha(fx: (y: number) => number, de: number, ate: number, lado = 0) {
  let d = '';
  for (let y = de; ; y = Math.min(ate, y + 9)) {
    const x = fx(y), dx = (fx(y + 1) - fx(y - 1)) / 2, n = Math.hypot(1, dx);
    d += `${d ? 'L' : 'M'}${(x + (lado / n)).toFixed(1)} ${(y - (lado * dx) / n).toFixed(1)}`;
    if (y >= ate) return d;
  }
}
/** O trilho do trem ou o asfalto da estrada. A parte já viajada ganha cor. */
const Caminho = React.memo(function Caminho({ ps, largura, alto, feito }: { ps: Ponto[]; largura: number; alto: number; /** até que altura a pessoa já foi */ feito: number }) {
  const trem = viagem().via === 'trem', xs = ps.map(p => p.x), esq = Math.floor(Math.min(largura / 2, ...xs) - 40), dir = Math.ceil(Math.max(largura / 2, ...xs) + 40), S = 20;
  const { cama, trilhos, ido } = useMemo(() => {
    const fx = caminho(ps, largura, alto), a = -S, b = alto + S;
    return { cama: linha(fx, a, b), trilhos: trem ? [linha(fx, a, b, -9), linha(fx, a, b, 9)] : [], ido: feito > a ? (trem ? [linha(fx, a, feito, -9), linha(fx, a, feito, 9)] : [linha(fx, a, feito)]) : [] };
  }, [ps, largura, alto, feito, trem]);
  const fio = { fill: 'none', strokeLinejoin: 'round' as const };
  return (
    <Svg pointerEvents="none" viewBox={`${esq} ${-S} ${dir - esq} ${alto + 2 * S}`} width={dir - esq} height={alto + 2 * S} style={{ position: 'absolute', left: esq, top: -S }}>
      {trem ? <>
        <Path d={cama} stroke={cor.cartao2} strokeWidth={48} {...fio} />
        <Path d={cama} stroke={tema.claro ? '#B98A63' : '#94653F'} strokeWidth={34} strokeDasharray={[7, 12]} {...fio} />
        {trilhos.map((d, k) => <Path key={k} d={d} stroke={tema.claro ? '#9C948B' : '#B5AEA6'} strokeWidth={4.5} {...fio} />)}
        {ido.map((d, k) => <Path key={k} d={d} stroke={cor.marca} strokeWidth={4.5} {...fio} />)}
      </> : <>
        <Path d={cama} stroke={tema.claro ? '#E3D5C1' : '#CDBDA6'} strokeWidth={50} {...fio} /><Path d={cama} stroke={tema.claro ? '#5E5853' : '#4A4541'} strokeWidth={43} {...fio} />
        <Path d={cama} stroke={tema.claro ? '#A9A29B' : '#8F877F'} strokeWidth={4.5} strokeDasharray={[13, 13]} {...fio} />
        {ido.map((d, k) => <Path key={k} d={d} stroke="#FFD24A" strokeWidth={4.5} strokeDasharray={[13, 13]} {...fio} />)}
      </>}
    </Svg>
  );
});

/** O chamado em cima da lição da vez, subindo e descendo devagar. */
function Chamado({ x, y, tocar }: Ponto & { tocar: () => void }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let vivo = true, a: Animated.CompositeAnimation | null = null;
    AccessibilityInfo.isReduceMotionEnabled().then(r => {
      if (r || !vivo) return;
      const vai = (toValue: number) => Animated.timing(v, { toValue, duration: 700, easing: Easing.inOut(Easing.sin), useNativeDriver: true });
      a = Animated.loop(Animated.sequence([vai(1), vai(0)])); a.start();
    }).catch(() => {});
    return () => { vivo = false; a?.stop(); };
  }, []);
  return (
    <Animated.View style={{ position: 'absolute', left: x - 75, width: 150, top: y, alignItems: 'center', transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -6] }) }] }}>
      <Pressable accessibilityElementsHidden importantForAccessibility="no" onPress={tocar} style={{ ...peca({ raio: 17 }), paddingHorizontal: 16, height: 42, justifyContent: 'center' }}>
        <View style={{ position: 'absolute', alignSelf: 'center', bottom: -5, width: 14, height: 14, backgroundColor: cor.cartao, borderBottomRightRadius: 4, transform: [{ rotate: '45deg' }] }} />
        <T style={{ fontFamily: fonte.b, fontSize: 16, lineHeight: 21, color: cor.destaque }}>Começar</T>
      </Pressable>
    </Animated.View>
  );
}

/** O desenho de cada lição diz o que ela treina mais. */
const DESENHO: Record<Foco, NomeSimbolo> = { regra: 'estrela', ouvir: 'fones', escrever: 'escrever', falar: 'microfone', ler: 'livroaberto', revisar: 'trofeu' };
const CINZA: Partial<Record<NomeSimbolo, NomeSimbolo>> = { estrela: 'estrelaCinza', fones: 'fonesCinza', escrever: 'escreverCinza', microfone: 'microfoneCinza', livroaberto: 'livroabertoCinza', trofeu: 'trofeuCinza' };
/** Uma lição: a pedra redonda e fofa. */
const Pedra = React.memo(function Pedra({ p, n, total, estado, u, abrir }: { p: Ponto; n: number; total: number; estado: 'feita' | 'vez' | 'livre' | 'fechada'; u: Unidade; abrir: Abrir }) {
  const foco = focoDa(n, total), fechada = estado === 'fechada', vez = estado === 'vez', nome = DESENHO[foco], A = 92;
  return (
    <>
      {vez ? (
        <Svg pointerEvents="none" width={A} height={A} viewBox="0 0 92 92" style={{ position: 'absolute', left: p.x - A / 2, top: p.y - A / 2 }}>
          <Circle cx={46} cy={46} r={42} fill={cor.fundo} stroke={cor.desligado} strokeWidth={6.5} />
          <Path d="M46 4a42 42 0 0 1 34 66.700" fill="none" stroke={cor.marca} strokeWidth={6.5} strokeLinecap="round" />
        </Svg>
      ) : null}
      <Pressable
        massa={0.92} accessibilityRole="button" disabled={fechada} onPress={() => abrir(u, n)} hitSlop={6}
        accessibilityLabel={`${foco === 'revisar' ? 'Revisão da unidade' : `Lição ${n + 1}`}${estado === 'feita' ? ', concluída' : fechada ? ', bloqueada' : ''}`}
        style={[fechada ? peca({ fundo: cor.desligado, raio: PEDRA / 2 }) : estado === 'livre' ? peca({ raio: PEDRA / 2 }) : pecaCheia({ raio: PEDRA / 2 }), { position: 'absolute', left: p.x - PEDRA / 2, top: p.y - PEDRA / 2, width: PEDRA, height: PEDRA, alignItems: 'center', justifyContent: 'center' }]}
      >
        <Simbolo nome={fechada ? CINZA[nome]! : nome} tam={42} style={fechada ? { opacity: 0.72 } : undefined} />
      </Pressable>
    </>
  );
});

const Chao = ({ x, y, l }: { x: number; y: number; l: number }) => <Svg pointerEvents="none" width={l} height={l * 0.26} viewBox="0 0 100 26" style={{ position: 'absolute', left: x - l / 2, top: y - l * 0.13 }}><Ellipse cx={50} cy={13} rx={50} ry={13} fill={cor.marca} opacity={0.17} /></Svg>;
const SEM_CHAO = new Set<NomeSimbolo>(['floco', 'nuvem', 'dia', 'aviao', 'deserto', 'montanha', 'praia', 'onda']);
/** A placa da cidade: a branca das estações russas ou a verde das estradas americanas. */
function Placa({ nome, km }: { nome: string; km?: number }) {
  const eua = viagem().via === 'carro', letra = eua ? '#FFFFFF' : '#41342A';
  return (
    <>
      <View style={{ backgroundColor: eua ? '#1E7A4C' : '#FFF8EC', borderRadius: 13, borderWidth: 2.5, borderColor: eua ? '#E9F6EE' : cor.marca, paddingHorizontal: 10, paddingVertical: 4, boxShadow: '0px 4px 10px rgba(0,0,0,0.18)' }}>
        <T tela={false} style={{ fontFamily: fonte.b, fontSize: 14, lineHeight: 19, color: letra, textAlign: 'center' }}>{comAcento(nome)}</T>
        {km !== undefined ? <T tela={false} style={{ fontFamily: fonte.s, fontSize: 12, lineHeight: 15, color: letra, opacity: 0.8, textAlign: 'center' }}>km {km.toLocaleString('pt-BR')}</T> : null}
      </View>
      <View style={{ alignSelf: 'center', width: 6, height: 18, backgroundColor: eua ? '#9AA0A6' : '#8A6D50', borderBottomLeftRadius: 3, borderBottomRightRadius: 3 }} />
    </>
  );
}

/** Um trecho da viagem: a placa da cidade, o caminho, as lições e o que se vê em volta. */
const Trecho = React.memo(function Trecho({ u, i, estados, vez, largura, alto, abrir }: { u: Unidade; i: number; /** f feita, v da vez, l livre, x fechada */ estados: string; /** qual lição é a da vez, ou -1 */ vez: number; largura: number; alto: number; abrir: Abrir }) {
  const total = estados.length, p = paradaDe(u.id), ps = useMemo(() => pedrasDa(i, total, largura, vez), [i, total, largura, vez]);
  const lado = i % 2 ? -1 : 1, livre = (x: number) => (lado > 0 ? x : largura - x); // o lado de dentro da curva é o que tem lugar
  const feitas = estados.lastIndexOf('f'), chegou = !/[^f]/.test(estados), ate = vez >= 0 ? ps[vez].y : feitas >= 0 ? (chegou ? alto + 20 : ps[feitas].y) : -40;
  const cena = cenarioDa(i), perto = (y: number) => vez >= 0 && Math.abs(y - ps[vez].y) < 112;
  const fim = ps[total - 1].y, meio = ps[Math.floor((total - 1) / 2)].y + PASSO / 2;
  const vista: { n: NomeSimbolo; x: number; y: number; t: number }[] = [
    { n: cena[0], x: livre(62), y: chegou && p.fato ? meio + 78 : meio + 6, t: 82 },
    { n: cena[1], x: livre(largura - 40), y: ps[0].y + 2, t: 56 },
    { n: cena[2], x: livre(48), y: fim + 2, t: 60 },
    { n: cena[3], x: livre(largura - 44), y: fim + 10, t: 62 },
  ].filter(v => !perto(v.y) || livre(v.x) > largura / 2).filter(v => v.y < alto - 18);
  const carro = vez >= 0 && vez < total - 1 ? (ps[vez].y + ps[vez + 1].y) / 2 + 6 : 0;
  // na primeira lição a Gota fica debaixo da placa: quanto mais linhas a placa tem, mais ela desce
  const desce = vez === 0 ? Math.max(0, 37 + 19 * (semAcento(p.nome).length > 13 ? 2 : 1) + (p.km === undefined ? 0 : 15) - (ps[0].y - 62)) : 0;
  return (
    <View style={{ height: alto, width: largura, alignSelf: 'center' }}>
      <Caminho ps={ps} largura={largura} alto={alto} feito={ate} />
      {vista.map((v, k) => <React.Fragment key={k}>{SEM_CHAO.has(v.n) ? null : <Chao x={v.x} y={v.y + v.t * 0.45} l={v.t * 1.36} />}<Simbolo nome={v.n} tam={v.t} style={{ position: 'absolute', left: v.x - v.t / 2, top: v.y - v.t / 2 }} /></React.Fragment>)}
      <Pressable accessibilityRole="button" accessibilityLabel={`${viagem().lugar} ${comAcento(p.nome)}. Ouvir`} hitSlop={10} onPress={() => falar(p.nome)} style={{ position: 'absolute', top: 18, maxWidth: largura / 2 - 62, ...(lado > 0 ? { left: 14 } : { right: 14 }) }}><Placa nome={p.nome} km={p.km} /></Pressable>
      {chegou && p.fato ? <T v="mini" style={{ position: 'absolute', top: meio - 66, width: largura / 2 - 66, ...(lado > 0 ? { left: 16 } : { right: 16, textAlign: 'right' }) }}>{comAcento(p.fato)}</T> : null}
      {vez >= 0 ? <><Chao x={livre(68)} y={ps[vez].y + 52 + desce} l={132} /><View pointerEvents="none" style={{ position: 'absolute', left: livre(68) - 60, top: ps[vez].y - 62 + desce }}><Gota tam={120} /></View></> : null}
      {ps.map((q, n) => <Pedra key={n} p={q} n={n} total={total} u={u} abrir={abrir} estado={estados[n] === 'f' ? 'feita' : estados[n] === 'v' ? 'vez' : estados[n] === 'l' ? 'livre' : 'fechada'} />)}
      {carro ? <Simbolo nome={viagem().veiculo} tam={54} style={{ position: 'absolute', left: caminho(ps, largura, alto)(carro) - 27 - lado * 5, top: carro - 27 }} /> : null}
      {vez >= 0 ? <Chamado x={ps[vez].x} y={ps[vez].y - 98} tocar={() => abrir(u, vez)} /> : null}
    </View>
  );
});

/** A faixa colorida da parada. Fica presa em cima enquanto a pessoa anda por ela. */
const Faixa = React.memo(function Faixa({ u, n, largura, acesa, pontos, verRegra }: { u: Unidade; /** número da parada no nível */ n: number; largura: number; acesa: boolean; pontos: number; verRegra: (u: Unidade) => void }) {
  const longo = u.titulo.length > 24;
  return (
    <View style={{ height: FAIXA, width: largura, alignSelf: 'center', paddingHorizontal: 14, paddingTop: 6 }}>
      <View style={{ ...pecaCheia({ raio: 24 }), height: 68, flexDirection: 'row' }}>
        <View style={{ flex: 1, paddingLeft: 18, paddingRight: 8, justifyContent: 'center' }}>
          <T tela maxFontSizeMultiplier={1.15} style={{ fontFamily: fonte.s, fontSize: 13.5, lineHeight: 18, color: cor.marcaTexto, opacity: 0.88 }}>{`${u.nivel}, parada ${n}`}</T>
          <T maxFontSizeMultiplier={1.15} numberOfLines={longo ? 2 : 1} style={{ fontFamily: fonte.b, fontSize: longo ? 16.5 : 20, lineHeight: longo ? 20 : 26, color: cor.marcaTexto }}>{u.titulo}</T>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={`Regra da unidade ${u.titulo}, ${acesa ? 'acesa' : `${pontos} de ${META_REGRA}`}`} onPress={() => verRegra(u)} style={({ pressed }) => ({ width: 68, borderLeftWidth: 2, borderColor: 'rgba(0,0,0,0.13)', alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}>
          <Simbolo nome={acesa ? 'lampada' : 'lampadaCinza'} tam={38} />
        </Pressable>
      </View>
    </View>
  );
});

function CartaoProva({ nivel, estado, largura }: { nivel: string; estado: Estado; largura: number }) {
  const { ir } = useNav(), p = estado.provas[chaveProva(nivel)], pode = provaAberta(estado, nivel), feitas = p ? partesFeitas(p.partes) : 0;
  return (
    <View style={{ height: PROVA, width: largura, alignSelf: 'center', paddingHorizontal: 14, paddingVertical: 14, backgroundColor: cor.fundo }}>
      <View style={{ ...peca(), ...(p?.ok ? anel(cor.marca) : null), flex: 1, padding: 16, justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Simbolo nome={pode ? 'medalha' : 'medalhaCinza'} tam={52} style={pode ? undefined : { opacity: 0.6 }} />
          <View style={{ flex: 1, gap: 2 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}><T v="sub" style={{ flex: 1 }}>Prova do {nivel}</T>{feitas === 5 ? <T style={{ fontFamily: fonte.b, fontSize: 20, color: p.ok ? cor.certo : cor.mudo }}>{p.nota}%</T> : feitas ? <T v="mini">{feitas} de 5 partes</T> : null}</View>
            <T v="mini">{!pode ? 'Abre quando você passar por todas as paradas deste nível.' : p?.ok ? 'Você passou nas cinco partes.' : ingles() ? `Cinco partes: ouvir, ler, gramática, escrever e falar. Passa com ${PASSA}% em cada uma.` : `Cinco partes, no formato da prova oficial russa (ТРКИ). Passa com ${PASSA}% em cada uma.`}</T>
          </View>
        </View>
        <Botao titulo={!feitas ? 'Fazer a prova' : p.ok ? 'Ver as notas' : 'Continuar a prova'} tipo={p?.ok ? 'secundario' : 'principal'} desativado={!pode} onPress={() => ir({ k: 'prova', nivel })} />
      </View>
    </View>
  );
}

/** A parada em que a pessoa mexeu por último. Na volta a trilha abre nela, a não ser que ela já tenha terminado. */
let mexida = '';
const paradaNoNivel = porLingua(() => { const m = new Map<string, number>(); for (const n of NIVEIS) curso.filter(u => u.nivel === n).forEach((u, k) => m.set(u.id, k + 1)); return m; });

export function Trilha({ abrir: abrirLicao, niveis, fecharNiveis }: { abrir: Abrir; /** a folha dos níveis está aberta */ niveis: boolean; fecharNiveis: () => void }) {
  const { estado } = useEstado(), { ir } = useNav(), { width, height } = useWindowDimensions(), largura = Math.min(width, 460);
  const abrir = useCallback<Abrir>((u, n) => { mexida = u.id; abrirLicao(u, n); }, [abrirLicao]);
  const [regra, setRegra] = useState<Unidade | null>(null), [mostrar, setMostrar] = useState(false);
  const verRegra = useCallback((u: Unidade) => { setMostrar(false); setRegra(u); }, []);
  const lista = useRef<FlatList<Item>>(null);
  const proxima = useMemo(() => ordemLicoes().find(id => !licaoFeita(estado, id)), [estado.feitas, estado.pulou]);
  const [uProx, nProx] = proxima ? [proxima.split('#')[0], +proxima.split('#')[1]] : ['', -1];

  const { itens, comeco, grudam } = useMemo(() => {
    const itens: Item[] = [], comeco: number[] = [], grudam: number[] = []; let y = 0;
    const poe = (x: Item) => { comeco.push(y); y += x.alto; itens.push(x); };
    curso.forEach((u, i) => {
      grudam.push(itens.length);
      poe({ k: `f${u.id}`, t: 'faixa', u, i, alto: FAIXA });
      poe({ k: `t${u.id}`, t: 'trecho', u, i, alto: altoDoTrecho(licoesDaUnidade(u), u.id === uProx ? nProx : -1) });
      if (u.nivel !== 'Alfabeto' && curso[i + 1]?.nivel !== u.nivel) poe({ k: `p${u.nivel}`, t: 'prova', nivel: u.nivel, alto: PROVA });
    });
    return { itens, comeco, grudam };
  }, [uProx, nProx]);
  /** A altura da lista em que a parada fica no lugar bom da tela: a lição da vez um pouco abaixo do meio. */
  const ondeFica = useCallback((uid: string) => {
    const k = itens.findIndex(x => x.t === 'trecho' && x.u.id === uid); if (k < 0) return 0;
    return uid === uProx && nProx > 0 ? Math.max(comeco[k - 1], comeco[k] + COMECO + nProx * PASSO + ANTES - height * 0.42) : comeco[k - 1];
  }, [itens, comeco, uProx, nProx, height]);
  const [inicio] = useState(() => { const u = curso.find(x => x.id === mexida); return ondeFica(u && !unidadeFeita(estado, u) ? mexida : uProx || curso[curso.length - 1].id); });
  const irPara = (uid: string, animado = true) => lista.current?.scrollToOffset({ offset: ondeFica(uid), animated: animado });
  const [longe, setLonge] = useState(0), casa = uProx ? ondeFica(uProx) : 0; // -1 a lição da vez ficou pra cima, 1 ficou pra baixo
  const primeiro = useMemo(() => Math.max(0, comeco.findIndex((c, k) => c + itens[k].alto > inicio)), []);

  const desenha = useCallback(({ item }: { item: Item }) => {
    if (item.t === 'prova') return <CartaoProva nivel={item.nivel} estado={estado} largura={largura} />;
    const { u, i } = item, n = paradaNoNivel().get(u.id)!;
    if (item.t === 'faixa') { const r = regraDe(estado, u.id); return <Faixa u={u} n={n} largura={largura} acesa={!!r.acesa} pontos={r.certas.length} verRegra={verRegra} />; }
    const estados = Array.from({ length: licoesDaUnidade(u) }, (_, k) => { const id = `${u.id}#${k}`; return licaoFeita(estado, id) ? 'f' : id === proxima ? 'v' : estado.liberarTudo ? 'l' : 'x'; }).join('');
    return <Trecho u={u} i={i} estados={estados} vez={estados.indexOf('v')} largura={largura} alto={item.alto} abrir={abrir} />;
  }, [estado, largura, proxima, abrir, verRegra]);

  const m = regra ? metodoDe(regra.id) : undefined, r = regra ? regraDe(estado, regra.id) : undefined, sabe = !!(r && (r.dec || r.acesa)) || mostrar;
  const aqui = unidadeAtual(estado), parada = paradaDe(curso[aqui].id), km = kmAte(aqui), total = viagem().km.toLocaleString('pt-BR');
  return (
    <View style={{ flex: 1 }}>
      <FlatList
        ref={lista} data={itens} keyExtractor={x => x.k} extraData={estado} renderItem={desenha} stickyHeaderIndices={grudam}
        getItemLayout={(_, k) => ({ length: itens[k].alto, offset: comeco[k], index: k })}
        contentOffset={{ x: 0, y: inicio }} initialScrollIndex={primeiro || undefined} onLayout={() => irPara(mexida && !unidadeFeita(estado, curso.find(u => u.id === mexida)!) ? mexida : uProx || curso[curso.length - 1].id, false)}
        onScroll={e => { const y = e.nativeEvent.contentOffset.y; setLonge(uProx ? (y > casa + height * 0.55 ? -1 : y < casa - height * 0.62 ? 1 : 0) : 0); }} scrollEventThrottle={64}
        initialNumToRender={5} maxToRenderPerBatch={4} windowSize={5} showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      />
      {longe ? (
        <Redondo rot="Voltar pra lição da vez" onPress={() => irPara(uProx)} style={{ position: 'absolute', right: 16, bottom: 16 }}>
          <View style={{ transform: [{ rotate: longe < 0 ? '180deg' : '0deg' }] }}><Glifo nome="seta" cor={cor.destaque} tam={30} /></View>
        </Redondo>
      ) : null}
      <Folha aberta={niveis} fechar={fecharNiveis}>
        <Linguas />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 4 }}>
          <Simbolo nome={viagem().veiculo} tam={56} />
          <View style={{ flex: 1 }}><T v="sub" style={{ fontFamily: fonte.b }}>{comAcento(parada.nome)}</T><T v="mini">{km ? `${km.toLocaleString('pt-BR')} de ${total} km da ${viagem().nome}` : `${total} km de ${viagem().nome} pela frente`}</T></View>
        </View>
        {NIVEIS.map(n => {
          const us = curso.filter(u => u.nivel === n), feitas = us.filter(u => unidadeFeita(estado, u)).length, agora = curso[aqui].nivel === n;
          return us.length ? (
            <Pressable key={n} massa={0.97} accessibilityRole="button" accessibilityLabel={`${NIVEL_TXT[n]}, ${feitas} de ${us.length} paradas`} onPress={() => { fecharNiveis(); irPara(agora && uProx ? uProx : us[0].id, false); }} style={[peca({ raio: raio.m }), agora ? anel(cor.marca) : null, { padding: 14, gap: 10 }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><T style={{ flex: 1, fontFamily: fonte.b, fontSize: 17 }}>{NIVEL_TXT[n]}</T><T v="mini">{feitas} de {us.length}</T></View>
              <View style={{ flexDirection: 'row' }}><Barra valor={feitas / us.length} alto={13} /></View>
            </Pressable>
          ) : null;
        })}
      </Folha>
      <Folha aberta={!!regra} fechar={() => setRegra(null)}>
        {regra ? <>
          <T v="sub" style={{ fontFamily: fonte.b, fontSize: 22 }}>{regra.titulo}</T>
          {m && sabe ? <>
            <T style={{ fontFamily: fonte.m, fontSize: 18, lineHeight: 26 }}>{comAcento(m.regra)}</T>
            <View style={{ gap: 2 }}><T v="mini" style={{ color: cor.destaque, fontFamily: fonte.s }}>Você já faz isso em português</T><T>{comAcento(m.ponte)}</T></View>
          </> : m ? <T style={{ color: cor.mudo }}>Esta regra você descobre por conta própria, no primeiro exercício da parada.</T> : null}
          {m ? <View style={{ gap: 6 }}><Pontos uid={regra.id} /><T v="mini">{r?.acesa ? 'Regra acesa: você acertou três frases que nunca tinha visto.' : 'Acende depois de três acertos em frases que você nunca viu.'}</T></View> : null}
          {sabe || !m ? <T style={{ color: cor.mudo }}>{comAcento(glosarCasos(regra.dica))}</T> : null}
          {regra.letras ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {regra.letras.map(l => <Pressable key={l.l} accessibilityRole="button" accessibilityLabel={`Ouvir ${l.l}`} onPress={() => falar(l.ex)} style={{ ...peca({ raio: raio.p }), paddingHorizontal: 13, height: 42, justifyContent: 'center' }}><T style={{ fontFamily: fonte.s, fontSize: 15 }}>{l.l} = {l.som}</T></Pressable>)}
            </View>
          ) : null}
          {m && sabe ? <Botao titulo="Treinar a regra" onPress={() => { const u = regra; mexida = u.id; setRegra(null); ir({ k: 'licao', titulo: u.titulo, ex: treinoDaRegra(estado, u), atividade: 'regra' }); }} />
            : m ? <Botao tipo="secundario" titulo="Mostrar agora" onPress={() => setMostrar(true)} /> : null}
        </> : null}
      </Folha>
    </View>
  );
}
