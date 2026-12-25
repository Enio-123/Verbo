// Xadrez em russo: 12 lições, 8 partidas ditadas e o jogo contra a Gota.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Captions, Lightbulb, Mic, Volume2 } from 'lucide-react-native';
import { casaRu, lanceRu, licoesXadrez, notacaoRu, partidas, PECA, PECA_PT, type PassoX } from '../conteudo/xadrez';
import { comAcento, embaralhar } from '../motor/texto';
import { aberta } from '../motor/progresso';
import { useNav } from '../nav';
import { podeOuvir, useOuvinte } from '../ouvinte';
import { useEstado } from '../store';
import { cor, fonte, raio } from '../theme';
import { Botao } from '../ui/Botao';
import { Fim } from '../ui/Fim';
import { Gota } from '../ui/Gota';
import { FalaCorrigida } from '../ui/Microfone';
import { Quadro, TOM, type Rolagem } from '../ui/Quadro';
import { Ru } from '../ui/Ru';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';
import { falar, pararFala } from '../voz';
import { casa, escolherLance, Jogo, nomeCasa, type Lance, type Nivel } from '../xadrez/motor';
import { PecaX, Tabuleiro, type Realce } from '../xadrez/Tabuleiro';
import { coresDoLance, entenderLance } from '../xadrez/ditado';
import { dizerLance, textoLance } from '../xadrez/voz';
import { BotaoSom, Cartao } from '../exercicios/comum';
import { Lista } from './Lista';
import { falarAteOFim } from './papo';

const VAZIO = '8/8/8/8/8/8/8/8 w - - 0 1', LETRA = ' PNBRQK';
const som = (come: boolean) => falar(come ? 'som captura' : 'som peca', { quem: 'l' });
const vibra = (ok: boolean) => Haptics.notificationAsync(ok ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {});

export function TelaXadrez() {
  const { estado } = useEstado(), { voltar, ir } = useNav(), ls = licoesXadrez();
  const pode = aberta(estado, 'a1u6');
  return (
    <Quadro titulo="Xadrez em russo" sair={voltar} guarda>
      <Pressable accessibilityRole="button" disabled={!pode} onPress={() => ir({ k: 'jogo' })} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: raio.g, backgroundColor: cor.ambarEscuro, marginBottom: 22, opacity: !pode ? 0.5 : pressed ? 0.85 : 1 })}>
        <View style={{ width: 60, height: 60, borderRadius: 14, backgroundColor: '#C79A63', alignItems: 'center', justifyContent: 'center' }}><PecaX tipo="N" preta tam={54} /></View>
        <View style={{ flex: 1, gap: 2 }}><T v="sub">Jogar com a Gota</T><T v="mini" style={{ color: cor.texto }}>{pode ? 'Ela diz o lance em russo e você move a peça dela' : 'Abre depois da unidade dos números'}</T></View>
      </Pressable>
      <Lista titulo="Lições" itens={ls.map(l => ({ id: l.id, desde: l.desde, titulo: `${l.n}. ${l.titulo}`, sub: l.pt, traducao: true, feito: !!estado.feito[`xadrez:${l.id}`], abrir: () => ir({ k: 'licaox', id: l.id }) }))} />
      <Lista titulo="Partidas ditadas" itens={partidas.map(p => ({ id: p.id, desde: p.desde, titulo: p.titulo, sub: `${p.pt}. ${p.quem}, ${Math.ceil(p.lances.split(' ').length / 2)} lances`, feito: !!estado.feito[`xadrez:${p.id}`], abrir: () => ir({ k: 'partida', id: p.id }) }))} />
    </Quadro>
  );
}

// ---- lições
type Leitura = Extract<PassoX, { t: 'v' | 't' | 'l' }>;
type Pergunta = { t: 'peca'; certa: string; ops: string[]; ouvir: boolean } | { t: 'casa'; certa: string } | Extract<PassoX, { t: 'p' | 'm' | 'c' }>;
type Pagina = { t: 'ler'; itens: Leitura[] } | Pergunta;
function paginas(ps: PassoX[]): Pagina[] {
  const r: Pagina[] = [];
  for (const p of ps) {
    if (p.t === 'v' || p.t === 't' || p.t === 'l') { const u = r[r.length - 1]; if (u?.t === 'ler') u.itens.push(p); else r.push({ t: 'ler', itens: [p] }); }
    else if (p.t === 'a' && p.que === 'pecas') { const todas = Object.keys(PECA); let fila = embaralhar(todas); while (fila.length < p.n) fila = [...fila, ...embaralhar(todas)]; fila.slice(0, p.n).forEach((c, i) => r.push({ t: 'peca', certa: c, ouvir: i % 2 === 0, ops: embaralhar([c, ...embaralhar(todas.filter(x => x !== c)).slice(0, 3)]) })); }
    else if (p.t === 'a') { const c = embaralhar([...'abcdefgh'].flatMap(x => [...'12345678'].map(y => x + y))); for (const x of c.slice(0, p.n)) r.push({ t: 'casa', certa: x }); }
    else r.push(p);
  }
  return r;
}
const pecaDe = (ru: string) => Object.keys(PECA).find(k => PECA[k] === ru);

export function TelaLicaoX({ id }: { id: string }) {
  const l = licoesXadrez().find(x => x.id === id)!, { voltar } = useNav(), { fazer } = useEstado();
  const ps = useMemo(() => paginas(l.passos), [id]);
  const [i, setI] = useState(0);
  const [res, setRes] = useState<{ ok: boolean; porque?: string } | null>(null);
  useEffect(() => () => pararFala(), []);
  const p = ps[i];
  if (!p) return <Fim quadro={comAcento(l.titulo)} titulo={comAcento(l.titulo)} texto={`Lição ${l.n} de ${licoesXadrez().length} feita`} sair={voltar} guardar={() => fazer(`xadrez:${l.id}`)} />;
  const seguir = () => { setRes(null); setI(n => n + 1); };
  return (
    <Quadro
      sair={voltar} fechar progresso={i / ps.length} chaveTopo={i} tomRodape={res ? (res.ok ? TOM.certo : TOM.errado) : undefined}
      rodape={
        <View style={{ gap: 10 }}>
          {res ? <><T v="sub" style={{ color: res.ok ? cor.certo : cor.errado }}>{res.ok ? 'Isso' : 'Era outra coisa'}</T>{res.porque ? <T>{comAcento(res.porque)}</T> : null}</> : null}
          <Botao titulo="Continuar" desativado={p.t !== 'ler' && !res} tipo={res ? (res.ok ? 'certo' : 'errado') : 'principal'} onPress={seguir} />
        </View>
      }
    >
      {p.t === 'ler' ? <Ler itens={p.itens} titulo={i === 0 ? l.titulo : undefined} pt={l.pt} /> : <Questao key={i} p={p} aoFim={(ok, porque) => { vibra(ok); setRes({ ok, porque }); }} />}
    </Quadro>
  );
}
function Ler({ itens, titulo, pt }: { itens: Leitura[]; titulo?: string; pt: string }) {
  return (
    <View style={{ gap: 12 }}>
      {titulo ? <View style={{ marginBottom: 6 }}><T v="titulo">{comAcento(titulo)}</T><T style={{ color: cor.mudo }}>{pt}</T></View> : null}
      {itens.map((x, k) => {
        if (x.t === 't') return <T key={k} style={{ fontSize: 17, lineHeight: 25, marginVertical: 6 }}>{comAcento(x.pt)}</T>;
        const pc = x.t === 'v' ? pecaDe(x.ru) : undefined;
        return (
          <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderRadius: raio.m, backgroundColor: cor.material, borderWidth: 1, borderColor: cor.linha }}>
            {pc ? <View style={{ width: 52, height: 52, borderRadius: 12, backgroundColor: '#C79A63', alignItems: 'center', justifyContent: 'center' }}><PecaX tipo={pc} tam={46} /></View> : null}
            <View style={{ flex: 1 }}><Ru texto={x.ru} tam={20} peso="s" /><T tela={false} v="mini">{x.pt}</T></View>
            <BotaoSom texto={x.ru} tam={46} />
          </View>
        );
      })}
    </View>
  );
}
function Questao({ p, aoFim }: { p: Pergunta; aoFim: (ok: boolean, porque?: string) => void }) {
  const [sel, setSel] = useState<string | null>(null);
  const [realce, setRealce] = useState<Realce>({});
  const [errou, setErrou] = useState(0);
  const [v, setV] = useState(0);
  const jogo = useMemo(() => new Jogo('fen' in p && p.fen ? p.fen : VAZIO), [p]);
  const dito = p.t === 'peca' ? PECA[p.certa] : p.t === 'casa' ? casaRu(p.certa) : p.t === 'c' ? (/[А-Яа-я]/.test(p.q) ? p.q.replace(/\s*\([^)]*\)/, '') : '') : p.ru;
  const falaJa = p.t !== 'c' && !(p.t === 'peca' && !p.ouvir);
  useEffect(() => { if (!falaJa) return; const t = setTimeout(() => falar(dito), 350); return () => clearTimeout(t); }, [p]);
  const ops = useMemo(() => (p.t === 'c' ? embaralhar([p.certa, ...p.erradas.map(e => e.op)]) : []), [p]);
  const pergunta = (ru: string, pt?: string) => (
    <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center', marginBottom: 18 }}>
      {/[А-Яа-я]/.test(ru) ? <BotaoSom texto={dito || ru} tam={50} /> : null}
      <View style={{ flex: 1 }}>{/[А-Яа-я]/.test(ru) ? <Ru texto={ru} tam={22} peso="s" cores="nao" /> : <T v="sub">{ru}</T>}{pt ? <T v="mini">{pt}</T> : null}</View>
    </View>
  );
  if (p.t === 'peca') {
    const fecha = (k: string) => { if (sel) return; setSel(k); aoFim(k === p.certa, k === p.certa ? undefined : `${PECA[k]} é ${PECA_PT[k]}. ${PECA[p.certa]} é ${PECA_PT[p.certa]}.`); };
    return p.ouvir ? (
      <View>{pergunta(dito, 'Toque na peça')}<View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{p.ops.map(k => <Cartao key={k} rotulo={PECA_PT[k]} estado={sel ? (k === p.certa ? 'certo' : k === sel ? 'errado' : undefined) : undefined} onPress={() => fecha(k)} style={{ width: '47%', flexGrow: 1, alignItems: 'center', padding: 10 }}><View style={{ borderRadius: 14, backgroundColor: '#C79A63', padding: 4 }}><PecaX tipo={k} tam={76} /></View></Cartao>)}</View></View>
    ) : (
      <View><T v="sub" style={{ marginBottom: 16 }}>Como se chama esta peça?</T><View style={{ alignSelf: 'center', width: 130, height: 130, borderRadius: 26, backgroundColor: '#C79A63', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}><PecaX tipo={p.certa} preta tam={112} /></View><View style={{ gap: 10 }}>{p.ops.map(k => <Cartao key={k} rotulo={comAcento(PECA[k])} estado={sel ? (k === p.certa ? 'certo' : k === sel ? 'errado' : undefined) : undefined} onPress={() => { falar(PECA[k]); fecha(k); }}><T style={{ fontFamily: fonte.m, fontSize: 20 }}>{comAcento(PECA[k])}</T></Cartao>)}</View></View>
    );
  }
  if (p.t === 'c') {
    return (
      <View>
        {pergunta(p.q, p.pt)}
        {p.fen ? <View style={{ marginBottom: 18 }}><Tabuleiro jogo={jogo} tam={300} /></View> : null}
        <View style={{ gap: 10 }}>{ops.map(o => <Cartao key={o} rotulo={comAcento(o)} estado={sel ? (o === p.certa ? 'certo' : o === sel ? 'errado' : undefined) : undefined} onPress={sel ? undefined : () => { setSel(o); if (/[А-Яа-я]/.test(o)) falar(o); aoFim(o === p.certa, p.erradas.find(e => e.op === o)?.porque); }}><T style={{ fontFamily: fonte.m, fontSize: 19 }}>{comAcento(o)}</T></Cartao>)}</View>
      </View>
    );
  }
  if (p.t === 'm') {
    const legais = jogo.legais(), aceita = (l: Lance) => (p.peca ? LETRA[l.peca] === p.peca : p.lances.some(u => { const x = jogo.deUci(u); return x && x.de === l.de && x.para === l.para && (!x.vira || x.vira === l.vira); }));
    const mover = (l: Lance) => {
      if (sel) return;
      if (aceita(l)) { som(!!l.come); jogo.mover(l); setRealce({ [l.de]: 'de', [l.para]: 'certo' }); setSel('ok'); setV(n => n + 1); aoFim(true, errou ? p.porque : undefined); return; }
      setErrou(n => n + 1); setRealce({ [l.para]: 'errado' }); vibra(false);
      if (errou >= 1) { const c = legais.find(aceita)!; setRealce({ [c.de]: 'dica', [c.para]: 'dica' }); setSel('mostrou'); aoFim(false, p.porque ?? `${p.ru} ${p.pt}`); } else falar(p.ru);
    };
    return <View>{pergunta(p.ru, errou || sel ? p.pt : 'Faça o lance')}<Tabuleiro jogo={jogo} versao={v} virado={jogo.vez < 0 && !sel} realce={realce} livres={sel ? undefined : legais} aoMover={mover} /></View>;
  }
  // p: onde está a peça; casa: qual é a casa dita
  const tocar = (s: number) => {
    if (sel) return;
    const ok = nomeCasa(s) === (p.t === 'casa' ? p.certa : p.casa), alvo = casa(p.t === 'casa' ? p.certa : p.casa);
    if (ok) { setSel('ok'); setRealce({ [s]: 'certo' }); aoFim(true); return; }
    setErrou(n => n + 1); vibra(false);
    if (errou >= 1) { setSel('mostrou'); setRealce({ [s]: 'errado', [alvo]: 'dica' }); aoFim(false, p.t === 'casa' ? `${casaRu(p.certa)} é ${p.certa}. Você tocou em ${nomeCasa(s)}, ${casaRu(nomeCasa(s))}.` : p.pt); } else { setRealce({ [s]: 'errado' }); falar(dito); }
  };
  return <View>{p.t === 'casa' ? (errou || sel ? pergunta(dito, 'Toque nesta casa') : <View style={{ alignItems: 'center', gap: 10, marginBottom: 18 }}><BotaoSom texto={dito} tam={72} /><T v="mini">Toque na casa que você ouviu</T></View>) : pergunta(p.ru, errou || sel ? p.pt : undefined)}<Tabuleiro jogo={jogo} realce={realce} aoTocar={sel ? undefined : tocar} /></View>;
}

// ---- folha de lances
/** Durante a partida mostra os últimos lances; depois dela (`inteira`), todos. */
function Folha({ sans, altura = 96, inteira }: { sans: string[]; altura?: number; inteira?: boolean }) {
  const sv = useRef<Rolagem>(null);
  const lances = (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 10, rowGap: 2 }}>
        {sans.map((s, i) => <T key={i} style={{ fontFamily: i === sans.length - 1 ? fonte.b : fonte.m, fontSize: 15, color: i === sans.length - 1 ? cor.ambar : cor.mudo }}>{i % 2 === 0 ? `${i / 2 + 1}. ` : ''}{notacaoRu(s)}</T>)}
      </View>
  );
  if (inteira) return <View style={{ marginTop: 12 }}>{lances}</View>;
  return <ScrollView ref={sv} style={{ maxHeight: altura, marginTop: 12 }} onContentSizeChange={() => sv.current?.scrollToEnd({ animated: true })}>{lances}</ScrollView>;
}
/** Faixa em cima do tabuleiro. A altura é sempre a mesma, pro tabuleiro não pular quando o texto muda. */
function Faixa({ children, alta }: { children: React.ReactNode; alta?: boolean }) {
  return <View style={{ minHeight: alta ? 104 : 66, marginBottom: 10, justifyContent: 'center' }}>{children}</View>;
}
/** O lance dito: só na voz, até a pessoa pedir o texto ou errar. */
function Dito({ san, ver, ativa, repetir }: { san: string; ver: boolean; ativa?: number; repetir: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 58 }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Ouvir o lance de novo" onPress={repetir} style={({ pressed }) => ({ width: 54, height: 54, borderRadius: 18, backgroundColor: cor.ambar, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.8 : 1 })}><Volume2 size={26} color={cor.ambarTexto} /></Pressable>
      <View style={{ flex: 1 }}>{ver ? <><Ru texto={textoLance(san)} tam={20} peso="s" cores="nao" ativa={ativa} /><T v="mini">{notacaoRu(san)}</T></> : <T style={{ color: cor.mudo }}>Ouça e faça o lance que ela disse</T>}</View>
    </View>
  );
}

export function TelaPartida({ id }: { id: string }) {
  const g = partidas.find(x => x.id === id)!, { voltar } = useNav(), { fazer } = useEstado();
  const sans = useMemo(() => g.lances.split(' '), [id]);
  const [jogo, setJogo] = useState(() => new Jogo());
  const [n, setN] = useState(0);
  const [ver, setVer] = useState(false);
  const [erros, setErros] = useState(0);
  const [total, setTotal] = useState(0);
  const [realce, setRealce] = useState<Realce>({});
  const [ativa, setAtiva] = useState<number | undefined>();
  const vivo = useRef(true);
  const san = sans[n];
  const dizer = useCallback(() => { if (san) dizerLance(san, 'gota', i => { if (vivo.current) setAtiva(i < 0 ? undefined : i); }); }, [san]);
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; pararFala(); }; }, []);
  useEffect(() => { if (!san) { fazer(`xadrez:${g.id}`); return; } const t = setTimeout(dizer, n ? 450 : 300); return () => clearTimeout(t); }, [n, jogo]);
  const legais = useMemo(() => (san ? jogo.legais() : []), [n, jogo]);
  const mover = (l: Lance) => {
    const certo = jogo.deSan(san);
    if (certo && l.de === certo.de && l.para === certo.para && (!certo.vira || l.vira === certo.vira)) { som(!!l.come); jogo.mover(certo); setRealce({ [l.de]: 'de', [l.para]: 'para' }); setErros(0); setN(k => k + 1); return; }
    vibra(false); setTotal(t => t + 1); setErros(e => e + 1);
    const dica: Realce = erros >= 1 && certo ? { [certo.de]: 'dica', [certo.para]: 'dica' } : {};
    setRealce({ ...dica, [l.para]: 'errado' });
    falarAteOFim('Э`то не то.', { quem: 'gota' }).then(() => { if (vivo.current) dizer(); });
  };
  const recomecar = () => { setJogo(new Jogo()); setN(0); setErros(0); setTotal(0); setRealce({}); };
  return (
    <Quadro
      sair={voltar} fechar progresso={n / sans.length}
      direita={<Pressable accessibilityRole="button" accessibilityLabel={ver ? 'Esconder o texto dos lances' : 'Mostrar o texto dos lances'} hitSlop={10} onPress={() => setVer(v => !v)}><Captions size={24} color={ver ? cor.ambar : cor.mudo} /></Pressable>}
      rodape={!san ? <View style={{ flexDirection: 'row', gap: 10 }}><Botao tipo="secundario" titulo="De novo" style={{ flex: 1 }} onPress={recomecar} /><Botao titulo="Terminar" style={{ flex: 1 }} onPress={voltar} /></View> : undefined}
    >
      {san ? <Faixa><Dito san={san} ver={ver || erros > 0} ativa={ativa} repetir={dizer} /></Faixa> : <View style={{ marginBottom: 14, gap: 2 }}><T v="titulo">{comAcento(g.titulo)}</T><T tela style={{ color: cor.mudo }}>{g.quem}. {total === 0 ? 'Você moveu tudo só de ouvido.' : `${total} ${total === 1 ? 'erro' : 'erros'} pelo caminho.`}</T></View>}
      <Tabuleiro jogo={jogo} versao={n * 100 + erros} realce={realce} livres={san ? legais : undefined} aoMover={mover} />
      <Folha sans={sans.slice(0, n)} altura={110} inteira={!san} />
    </Quadro>
  );
}

// ---- jogar com a Gota
const NIVEL: [Nivel, string, string][] = [[1, 'Aprendendo', 'Ela erra bastante'], [2, 'Jogando', 'Não deixa peça de graça'], [3, 'Pra valer', 'Pensa alguns segundos por lance']];
const FIM: Record<string, [string, string]> = { afogado: ['Empate', 'Rei afogado: quem joga não tem lance.'], repeticao: ['Empate', 'A mesma posição apareceu três vezes.'], material: ['Empate', 'Não sobrou peça pra dar mate.'], cinquenta: ['Empate', 'Cinquenta lances sem captura nem peão.'] };
export function TelaJogo() {
  const { voltar } = useNav(), { estado, fazer } = useEstado(), fem = estado.ajustes.falo === 'f';
  const [nivel, setNivel] = useState<Nivel>(1);
  const [eu, setEu] = useState<1 | -1 | 0>(0);
  const [jogo, setJogo] = useState(() => new Jogo());
  const [v, setV] = useState(0);
  const [sans, setSans] = useState<string[]>([]);
  const [dela, setDela] = useState<{ l: Lance; san: string } | null>(null); // o lance que ela disse e a pessoa ainda não moveu
  const [pensa, setPensa] = useState(false);
  const [realce, setRealce] = useState<Realce>({});
  const [ver, setVer] = useState(false);
  const [erros, setErros] = useState(0);
  const [aviso, setAviso] = useState('');
  const [dito, setDito] = useState<ReturnType<typeof coresDoLance> | null>(null); // o lance que a pessoa falou, com cor em cada palavra
  const [fim, setFim] = useState<{ t: string; s: string; venceu?: boolean } | null>(null);
  const [ativa, setAtiva] = useState<number | undefined>();
  const vivo = useRef(true), partida = useRef(0);
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; pararFala(); }; }, []);
  const ouv = useOuvinte(alts => {
    if (!alts.length || dela || jogo.vez !== eu) return;
    const { lances: r, texto } = entenderLance(alts, jogo);
    if (r.length === 1) meu(r[0]);
    setDito(coresDoLance(texto));
    if (r.length === 1) return;
    if (r.length > 1) { setRealce(Object.fromEntries(r.map(l => [l.de, 'dica']))); setAviso('Duas peças chegam lá. Toque na que você quer mover.'); return; }
    setAviso('Esse lance não existe agora. Tente de novo ou toque na peça.'); vibra(false);
  });
  const acaba = async (j: Jogo) => {
    const f = j.fim(); if (!f) return false;
    fazer('xadrez:jogo');
    if (f === 'mate') { const venceu = j.vez !== eu; setFim({ t: venceu ? 'Você ganhou' : 'Ela ganhou', s: venceu ? 'Мат! Mate.' : 'Мат! Mate. Peça revanche.', venceu }); await falarAteOFim(venceu ? (fem ? 'Ты вы`играла!' : 'Ты вы`играл!') : 'Я вы`играла!', { quem: 'gota' }); }
    else { setFim({ t: FIM[f][0], s: FIM[f][1] }); await falarAteOFim('Ничья`!', { quem: 'gota' }); }
    return true;
  };
  async function vezDela(j: Jogo) {
    const n = partida.current; setPensa(true); setVer(false); setErros(0);
    await new Promise(ok => setTimeout(ok, 350));
    const l = await escolherLance(j, nivel);
    if (!vivo.current || n !== partida.current || !l) return;
    const san = j.san(l); setPensa(false); setDito(null); setDela({ l, san });
    dizerLance(san, 'gota', i => { if (vivo.current) setAtiva(i < 0 ? undefined : i); });
  }
  function comecar(c: 1 | -1) {
    partida.current++; const j = new Jogo(); setJogo(j); setV(x => x + 1); setSans([]); setRealce({}); setFim(null); setDela(null); setAviso(''); setDito(null); setEu(c);
    if (c < 0) vezDela(j);
  }
  async function meu(l: Lance) {
    const san = jogo.san(l); setAviso(''); setDito(null); som(!!l.come); jogo.mover(l); setRealce({ [l.de]: 'de', [l.para]: 'para' }); setSans(s => [...s, san]); setV(x => x + 1);
    // o app diz em russo o lance que a pessoa fez, na outra voz
    await falarAteOFim(textoLance(san));
    if (!vivo.current) return;
    if (!(await acaba(jogo))) vezDela(jogo);
  }
  function moverDela(l: Lance) {
    if (!dela) return;
    if (l.de === dela.l.de && l.para === dela.l.para) { som(!!l.come); jogo.mover(dela.l); setRealce({ [l.de]: 'de', [l.para]: 'para' }); setSans(s => [...s, dela.san]); setDela(null); setV(x => x + 1); acaba(jogo); return; }
    vibra(false); setErros(e => e + 1); setRealce({ ...(erros >= 1 ? { [dela.l.de]: 'dica', [dela.l.para]: 'dica' } : {}), [l.para]: 'errado' });
    falarAteOFim('Э`то не то.', { quem: 'gota' }).then(() => { if (vivo.current) dizerLance(dela.san); });
  }
  if (!eu) {
    return (
      <Quadro titulo="Jogar com a Gota" sair={voltar}>
        <View style={{ alignItems: 'center', marginVertical: 14 }}><Gota tam={110} /></View>
        <T style={{ marginBottom: 20 }}>Ela diz o lance em russo e quem move a peça dela é você. No seu lance, toque na peça ou fale: «Конь эф три».</T>
        <T v="rotulo" style={{ color: cor.mudo, marginBottom: 8 }}>Força dela</T>
        <View style={{ gap: 8, marginBottom: 22 }}>{NIVEL.map(([k, t, s]) => <Cartao key={k} rotulo={`${t}. ${s}`} selecionado={nivel === k} onPress={() => setNivel(k)}><T style={{ fontFamily: fonte.s, fontSize: 17 }}>{t}</T><T v="mini">{s}</T></Cartao>)}</View>
        <View style={{ flexDirection: 'row', gap: 10 }}><Botao titulo="Jogar de brancas" style={{ flex: 1 }} onPress={() => comecar(1)} /><Botao tipo="secundario" titulo="De pretas" style={{ flex: 1 }} onPress={() => comecar(-1)} /></View>
      </Quadro>
    );
  }
  const minhaVez = !fim && !dela && !pensa && jogo.vez === eu, mic = podeOuvir();
  const livres = dela ? jogo.legais() : minhaVez ? jogo.legais() : undefined;
  return (
    <Quadro
      titulo={fim ? fim.t : dela ? 'Mova a peça dela' : minhaVez ? 'Sua vez' : 'Vez da Gota'} sair={voltar} fechar
      direita={<Gota tam={34} humor={fim ? (fim.venceu ? 'triste' : 'feliz') : pensa ? 'pensa' : dela ? 'fala' : 'normal'} />}
      rodape={fim ? <View style={{ flexDirection: 'row', gap: 10 }}><Botao tipo="secundario" titulo="Outra partida" style={{ flex: 1 }} onPress={() => setEu(0)} /><Botao titulo="Terminar" style={{ flex: 1 }} onPress={voltar} /></View> : minhaVez && mic ? (
        <Pressable accessibilityRole="button" accessibilityLabel={ouv.ouvindo ? 'Parar de ouvir' : 'Falar o lance'} onPress={() => { setAviso(''); setDito(null); if (ouv.ouvindo) ouv.parar(); else ouv.ouvir(['конь', 'слон', 'ладья', 'ферзь', 'король', 'пешка', 'рокировка', ...[...'abcdefgh'].flatMap(c => [1, 4, 8].map(k => casaRu(`${c}${k}`)))]); }} style={({ pressed }) => ({ height: 54, borderRadius: 27, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: ouv.ouvindo ? cor.ambarEscuro : cor.materialForte, borderWidth: 1.5, borderColor: ouv.ouvindo ? cor.ambar : cor.linha, opacity: pressed ? 0.85 : 1 })}><Mic size={21} color={cor.ambar} /><T style={{ fontFamily: fonte.s }}>{ouv.ouvindo ? ouv.parcial || 'Pode falar' : 'Falar o lance'}</T></Pressable>
      ) : undefined}
    >
      <Faixa alta>
        {fim ? <T>{fim.s}</T> : dela ? (
          <View>
            <Dito san={dela.san} ver={ver || erros > 0} ativa={ativa} repetir={() => dizerLance(dela.san)} />
            {!ver && !erros ? <Pressable accessibilityRole="button" onPress={() => setVer(true)} style={{ flexDirection: 'row', gap: 6, alignItems: 'center', alignSelf: 'flex-start', minHeight: 44, paddingRight: 16 }}><Lightbulb size={16} color={cor.mudo} /><T v="mini">Ver por escrito</T></Pressable> : null}
          </View>
        ) : (
          <View style={{ gap: 4 }}>
            {dito ? <FalaCorrigida a={dito} /> : null}
            {aviso || ouv.erro ? <T style={{ color: '#FFD166' }}>{aviso || ouv.erro}</T> : dito ? null : <T tela style={{ color: cor.mudo }}>{pensa ? 'Думаю...' : sans.length ? comAcento(lanceRu(sans[sans.length - 1])) : 'Toque numa peça pra ver aonde ela vai'}</T>}
          </View>
        )}
      </Faixa>
      <Tabuleiro jogo={jogo} versao={v * 100 + erros} virado={eu < 0} realce={realce} livres={livres} aoMover={dela ? moverDela : meu} />
      <Folha sans={sans} inteira={!!fim} />
    </Quadro>
  );
}
