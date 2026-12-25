// Provas de nível: as cinco partes de uma prova oficial (ТРКИ no russo, Cambridge no inglês), feitas uma de cada vez. Nada é corrigido no meio.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useKeepAwake } from 'expo-keep-awake';
import { BookOpen, Check, Eye, Headphones, Keyboard, Mic, PenLine, Puzzle, X } from 'lucide-react-native';
import { prova, type TextoProva } from '../conteudo/provas';
import { curso } from '../curso';
import { ingles, jeito } from '../lingua';
import { causaComum } from '../motor/corretor';
import { fechar, faltam, partesFeitas, PASSA, passou, TOLERA, type Notas } from '../motor/notas';
import { guardarFala, marcarInedita } from '../motor/progresso';
import { achouResposta, avaliarEscrita, avaliarFalaProva, chaveProva, contarPalavras, NIVEIS, oficial, provaAberta, sortear, type ErroProva, type Questao } from '../motor/prova';
import { comAcento, embaralhar } from '../motor/texto';
import { useNav } from '../nav';
import { podeOuvir, useOuvinte } from '../ouvinte';
import { useEstado } from '../store';
import { cor, fonte, raio, peca, pecaFunda } from '../theme';
import { BotaoSom, Cartao } from '../exercicios/comum';
import { FraseComBuraco } from '../exercicios/Lacuna';
import { desenho } from '../ui/desenhos';
import { Abertura } from '../ui/Balao';
import { Som } from '../ui/Som';
import { Botao } from '../ui/Botao';
import { BalaoMeu, Entrada } from '../ui/Chat';
import { ComoFala } from '../ui/ComoFala';
import { ListaConsertos } from '../ui/Consertos';
import { Folha, caixa } from '../ui/Folha';
import { Gota } from '../ui/Gota';
import { FalaCorrigida } from '../ui/Microfone';
import { Barra, Quadro } from '../ui/Quadro';
import { Ru } from '../ui/Ru';
import { Teclado } from '../ui/Teclado';
import { useTela } from '../ui/telaCtx';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';
import { falar, pararFala } from '../voz';
import { Lista } from './Lista';
import { esperar, falarAteOFim } from './papo';
import { treinoDaRegra } from './Trilha';

const SEM_NOTA: Notas = [null, null, null, null, null];
const PARTES = [
  { nome: 'Palavras e gramática', I: Puzzle, sub: () => '20 frases pra completar' },
  { nome: 'Leitura', I: BookOpen, sub: (n: string) => `Um texto e ${prova(n)!.ler.perguntas.length} perguntas` },
  { nome: 'Escuta', I: Headphones, sub: (n: string) => `Um áudio que toca ${oficial(n).vezes === 1 ? 'uma vez só' : 'duas vezes'} e ${prova(n)!.ouvir.perguntas.length} perguntas` },
  { nome: 'Escrita', I: PenLine, sub: (n: string) => `Um texto de pelo menos ${prova(n)!.escrever.min} palavras` },
  { nome: 'Fala', I: Mic, sub: (n: string) => `${prova(n)!.falar.length} perguntas pra responder em voz alta` },
];
const tomDaNota = (x: number) => (x >= PASSA ? cor.certo : x >= TOLERA ? cor.quase : cor.errado);
const frase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Barra da nota com o risco dos 66%. */
function Nota({ valor }: { valor: number }) {
  return (
    <View accessible accessibilityLabel={`${valor}%. Passa com ${PASSA}%`} style={{ height: 14, justifyContent: 'center' }}>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: cor.desligado, overflow: 'hidden' }}><View style={{ width: `${valor}%`, height: 6, backgroundColor: tomDaNota(valor) }} /></View>
      <View style={{ position: 'absolute', left: `${PASSA}%`, width: 2, height: 14, borderRadius: 1, backgroundColor: cor.texto }} />
    </View>
  );
}

export function TelaProvas() {
  const { estado } = useEstado(), { voltar, ir } = useNav();
  return (
    <Quadro titulo="Provas de nível" sair={voltar} guarda>
      <Abertura>{ingles() ? 'Cinco partes, como nas provas de Cambridge: gramática, leitura, escuta, escrita e fala.' : 'As cinco partes da prova oficial russa, a ТРКИ.'} Você passa com {PASSA}% em cada parte, e uma só pode ficar entre {TOLERA}% e {PASSA}%.</Abertura>
      <Lista itens={NIVEIS.map(n => {
        const p = estado.provas[chaveProva(n)], k = p?.partes ? partesFeitas(p.partes) : 0;
        return { id: n, nome: p?.ok ? 'trofeu' : 'diploma', titulo: `Prova do ${n}`, sub: `${ingles() ? frase(oficial(n).nome) : `${oficial(n).sigla}, ${oficial(n).nome}`}. ${!k ? 'Ainda não feita' : k < 5 ? `${k} de 5 partes feitas` : p.ok ? 'Você passou' : 'Falta passar'}`, fechado: provaAberta(estado, n) ? undefined : `Abre quando você passar por todas as paradas do ${n}`, abrir: () => ir({ k: 'prova', nivel: n }), direita: k === 5 ? <T style={{ fontFamily: fonte.b, fontSize: 19, color: p.ok ? cor.certo : cor.mudo }}>{p.nota}%</T> : undefined };
      })} />
    </Quadro>
  );
}

type Correcao = { nota: number; antes: number | null; corpo: React.ReactNode };
let volta: { nivel: string; parte: number; fim: Correcao } | null = null;
type PropsParte = { nivel: string; sair: () => void; acabar: (nota: number, corpo: React.ReactNode) => void };
export function TelaProva({ nivel }: { nivel: string }) {
  const { estado, mudar, fazer } = useEstado(), { voltar } = useNav();
  const [parte, setParte] = useState<number | null>(() => (volta?.nivel === nivel ? volta.parte : null)), [fim, setFim] = useState<Correcao | null>(() => (volta?.nivel === nivel ? volta.fim : null)), [quer, setQuer] = useState(false);
  const notas = estado.provas[chaveProva(nivel)]?.partes ?? SEM_NOTA, k = partesFeitas(notas), ok = passou(notas), pendentes = faltam(notas), of = oficial(nivel);
  const fechou = () => { pararFala(); setQuer(false); setFim(null); setParte(null); };
  // foi treinar uma regra a partir da correção: na volta, a correção ainda está aqui
  const aberta = useRef(volta); aberta.current = parte !== null && fim ? { nivel, parte, fim } : null;
  useEffect(() => { volta = null; return () => { volta = aberta.current; }; }, []);
  const abrir = (i: number) => { setFim(null); setParte(i); };
  function acabar(nota: number, corpo: React.ReactNode) {
    const antes = notas[parte!];
    mudar(e => { const p = [...(e.provas[chaveProva(nivel)]?.partes ?? SEM_NOTA)]; p[parte!] = Math.max(p[parte!] ?? 0, nota); return { ...e, provas: { ...e.provas, [chaveProva(nivel)]: fechar(p, Date.now()) } }; });
    fazer(`prova:${nivel}`); setFim({ nota, antes, corpo });
  }

  if (parte !== null && fim) {
    const prox = pendentes.find(i => i > parte) ?? pendentes.find(i => i !== parte), n = fim.nota;
    return (
      <Quadro titulo={PARTES[parte].nome} sair={fechou} fechar chaveTopo={`fim${parte}`} rodape={prox === undefined ? <Botao titulo="Ver o resultado" onPress={fechou} /> : <Botao titulo={`Próxima: ${PARTES[prox].nome}`} onPress={() => abrir(prox)} />}>
        <View style={{ gap: 10, marginBottom: 26 }}>
          <T style={{ fontFamily: fonte.b, fontSize: 52, lineHeight: 60, color: tomDaNota(n) }}>{n}%</T>
          <Nota valor={n} />
          <T>{n >= PASSA ? 'Você passou nesta parte.' : n >= TOLERA ? `Quase. Só uma parte pode ficar abaixo de ${PASSA}%.` : `Pra passar nesta parte faltou chegar a ${PASSA}%.`}{fim.antes !== null && fim.antes > n ? ` Sua melhor nota aqui continua sendo ${fim.antes}%.` : ''}</T>
        </View>
        {fim.corpo}
      </Quadro>
    );
  }
  if (parte !== null) {
    const P = [Gramatica, Leitura, Escuta, Escrita, Falada][parte];
    return (
      <>
        <P key={parte} nivel={nivel} sair={() => setQuer(true)} acabar={acabar} />
        <Folha aberta={quer} fechar={() => setQuer(false)}>
          <T v="sub" style={{ fontFamily: fonte.b, fontSize: 22 }}>Sair desta parte?</T>
          <T style={{ color: cor.mudo }}>{parte === 3 ? 'O texto fica guardado neste celular até você entregar.' : 'As respostas desta parte se perdem. As partes já entregues ficam.'}</T>
          <Botao titulo="Continuar a prova" onPress={() => setQuer(false)} />
          <Botao tipo="secundario" titulo="Sair" onPress={fechou} />
        </Folha>
      </>
    );
  }
  const prox = pendentes.find(i => notas[i] === null) ?? pendentes[0];
  return (
    <Quadro titulo={`Prova do ${nivel}`} sair={voltar} rodape={ok ? <Botao titulo="Terminar" onPress={voltar} /> : <Botao titulo={!k ? 'Começar' : `${notas[prox] === null ? 'Continuar' : 'Refazer'}: ${PARTES[prox].nome}`} onPress={() => abrir(prox)} />}>
      {k === 5 ? (
        <View style={{ alignItems: 'center', gap: 10, paddingTop: 8, marginBottom: 26 }}>
          <Gota tam={112} humor={ok ? 'feliz' : 'pensa'} />
          <T v="titulo" style={{ textAlign: 'center' }}>{ok ? `Você passou no ${nivel}` : `Falta pouco pro ${nivel}`}</T>
          <T tela style={{ color: cor.mudo, textAlign: 'center' }}>{ok ? `Média de ${estado.provas[chaveProva(nivel)].nota}% nas cinco partes.` : pendentes.length === 1 ? `Você passou nas outras. Refaça só esta: ${PARTES[pendentes[0]].nome}.` : 'Refaça só as partes que faltaram. As outras já valem.'}</T>
        </View>
      ) : (
        <View style={{ gap: 6, marginBottom: 20 }}>
          <T v="titulo">{ingles() ? frase(of.nome) : `${of.sigla}, ${of.nome}`}</T>
          <T style={{ color: cor.mudo }}>{ingles() ? 'O que as provas de Cambridge medem, em cinco partes menores.' : 'As mesmas cinco partes da prova oficial, em tamanho menor.'} Você faz uma de cada vez e a correção aparece quando entrega. Passa com {PASSA}% em cada uma, e uma só pode ficar entre {TOLERA}% e {PASSA}%.</T>
        </View>
      )}
      <View style={{ ...peca(), overflow: 'hidden', marginBottom: 14 }}>
        {PARTES.map((p, i) => {
          const n = notas[i];
          return (
            <Pressable key={p.nome} accessibilityRole="button" accessibilityLabel={`${p.nome}. ${n === null ? p.sub(nivel) : `${n}%`}`} onPress={() => abrir(i)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 14, minHeight: 74, borderTopWidth: i ? 1 : 0, borderColor: cor.linha, backgroundColor: pressed ? cor.cartao2 : 'transparent' })}>
              <p.I size={24} color={cor.destaque} strokeWidth={2} />
              <View style={{ flex: 1, gap: 3 }}><T style={{ fontFamily: fonte.s, fontSize: 17 }}>{p.nome}</T>{n === null ? <T v="mini">{p.sub(nivel)}</T> : <Nota valor={n} />}</View>
              {n === null ? null : <T style={{ fontFamily: fonte.b, fontSize: 18, minWidth: 52, textAlign: 'right', color: tomDaNota(n) }}>{n}%</T>}
            </Pressable>
          );
        })}
      </View>
      <T v="mini">Vale a sua melhor nota em cada parte. Dá pra parar entre uma e outra e continuar outro dia.</T>
    </Quadro>
  );
}

// ---- 1. palavras e gramática
function Gramatica({ nivel, sair, acabar }: PropsParte) {
  const { estado, mudar } = useEstado();
  const qs = useMemo(() => sortear(estado, nivel), []), dadas = useRef<string[]>([]);
  const [i, setI] = useState(0), [sel, setSel] = useState<string | null>(null), q = qs[i];
  function seguir() {
    dadas.current.push(sel!);
    if (i + 1 < qs.length) { setI(i + 1); setSel(null); return; }
    const certo = (n: number) => dadas.current[n] === qs[n].certa;
    // frase nunca vista vale pra acender a regra, igual nas lições
    mudar(e => qs.reduce((x, y, n) => marcarInedita(x, y.uid, y.item, certo(n)), e));
    acabar(Math.round((100 * qs.filter((_, n) => certo(n)).length) / qs.length), <ErrosGramatica erros={qs.flatMap((y, n) => (certo(n) ? [] : [{ q: y, dada: dadas.current[n] }]))} total={qs.length} />);
  }
  return (
    <Quadro sair={sair} fechar progresso={i / qs.length} chaveTopo={i} direita={<T v="mini" style={{ fontVariant: ['tabular-nums'] }}>{i + 1} de {qs.length}</T>} rodape={<Botao titulo={i + 1 < qs.length ? 'Continuar' : 'Entregar'} desativado={sel === null} onPress={seguir} />}>
      <FraseComBuraco ru={q.ru} sel={sel} />
      <T tela={false} v="mini" style={{ marginTop: 8, marginBottom: 26 }}>{q.pt}</T>
      <View style={{ gap: 10 }}>{q.op.map(o => <Cartao key={o} rotulo={comAcento(o)} selecionado={sel === o} onPress={() => setSel(o)}><T style={{ fontFamily: fonte.m, fontSize: 19 }}>{comAcento(o)}</T></Cartao>)}</View>
    </Quadro>
  );
}
function ErrosGramatica({ erros, total }: { erros: { q: Questao; dada: string }[]; total: number }) {
  const { estado } = useEstado(), { ir } = useNav();
  if (!erros.length) return <T>Você acertou as {total} frases.</T>;
  const us = [...new Set(erros.map(e => e.q.uid))].map(id => curso.find(u => u.id === id)!);
  return (
    <View style={{ gap: 26 }}>
      <View style={{ gap: 10 }}>
        <T v="rotulo">{erros.length === 1 ? 'A frase que escapou' : `As ${erros.length} frases que escaparam`}</T>
        {erros.map(({ q, dada }) => {
          const cheia = q.ru.replace('___', q.certa);
          return (
            <View key={q.uid + q.item} style={{ ...caixa(), flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <View style={{ flex: 1, gap: 4 }}>
                <FraseComBuraco ru={q.ru} sel={q.certa} tam={19} />
                <T tela={false} v="mini">{q.pt}</T>
                <T><T style={{ color: cor.errado, textDecorationLine: 'line-through' }}>{comAcento(dada)}</T>{q.porque[dada] ? ` ${comAcento(q.porque[dada])}` : ''}</T>
              </View>
              <BotaoSom texto={cheia} tam={44} />
            </View>
          );
        })}
      </View>
      <Lista titulo="Regras pra treinar" itens={us.map(u => ({ id: u.id, nome: desenho('regra'), titulo: u.titulo, sempre: true, abrir: () => ir({ k: 'licao', titulo: u.titulo, ex: treinoDaRegra(estado, u), atividade: 'regra' }) }))} />
    </View>
  );
}

// ---- 2 e 3. leitura e escuta
type Respostas = Record<number, number>;
function Perguntas({ t, r, por }: { t: TextoProva; r: Respostas; por: (q: number, o: number) => void }) {
  const ordem = useMemo(() => t.perguntas.map(q => embaralhar(q.op.map((_, i) => i))), [t]);
  return (
    <View style={{ gap: 28 }}>
      {t.perguntas.map((q, n) => (
        <View key={n} style={{ gap: 10 }}>
          <T style={{ fontFamily: fonte.s, fontSize: 18, lineHeight: 25 }}>{n + 1}. {comAcento(q.q)}</T>
          {ordem[n].map(o => <Cartao key={o} rotulo={comAcento(q.op[o])} selecionado={r[n] === o} onPress={() => por(n, o)} style={{ paddingVertical: 12, minHeight: 50 }}><T style={{ fontFamily: fonte.m, fontSize: 17, lineHeight: 23 }}>{comAcento(q.op[o])}</T></Cartao>)}
        </View>
      ))}
    </View>
  );
}
const VOZ_DO_AUDIO = { M: 'a', F: 'k' } as const;
/** Depois de entregar: o que errou, e o texto inteiro com som e tradução. */
function RevisaoTexto({ t, r, audio }: { t: TextoProva; r: Respostas; audio?: boolean }) {
  return (
    <View style={{ gap: 26 }}>
      <View style={{ gap: 10 }}>
        {t.perguntas.map((q, n) => {
          const certo = r[n] === 0, I = certo ? Check : X;
          return (
            <View key={n} style={{ ...caixa(), flexDirection: 'row', gap: 12 }}>
              <I size={20} color={certo ? cor.certo : cor.errado} strokeWidth={2.6} style={{ marginTop: 3 }} />
              <View style={{ flex: 1, gap: 4 }}>
                <Ru texto={q.q} tam={17} />
                {certo ? null : <T style={{ color: cor.mudo, textDecorationLine: 'line-through' }}>{comAcento(q.op[r[n]])}</T>}
                <Ru texto={q.op[0]} tam={17} cor={cor.certo} cores="nao" />
              </View>
            </View>
          );
        })}
      </View>
      <View style={{ gap: 14 }}>
        <T v="rotulo">{audio ? 'O que foi dito' : 'O texto, com tradução'}</T>
        {t.linhas.map((l, k) => (
          <View key={k} style={{ flexDirection: 'row', gap: 12 }}>
            <BotaoSom texto={l.ru} tam={40} quem={audio ? VOZ_DO_AUDIO[l.q ?? 'F'] : undefined} />
            <View style={{ flex: 1, gap: 2 }}><Ru texto={l.ru} tam={19} /><T tela={false} v="mini">{l.pt}</T></View>
          </View>
        ))}
      </View>
    </View>
  );
}
const notaDas = (t: TextoProva, r: Respostas) => Math.round((100 * t.perguntas.filter((_, n) => r[n] === 0).length) / t.perguntas.length);
const entregar = (falta: number) => (falta ? `${falta === 1 ? 'Falta 1 resposta' : `Faltam ${falta} respostas`}` : 'Entregar');

function Leitura({ nivel, sair, acabar }: PropsParte) {
  const t = prova(nivel)!.ler, [r, setR] = useState<Respostas>({}), falta = t.perguntas.length - Object.keys(r).length;
  return (
    <Quadro titulo="Leitura" sair={sair} fechar rodape={<Botao titulo={entregar(falta)} desativado={falta > 0} onPress={() => acabar(notaDas(t, r), <RevisaoTexto t={t} r={r} />)} />}>
      <T v="titulo" style={{ marginBottom: 12 }}>{comAcento(t.titulo)}</T>
      <T style={{ fontFamily: fonte.m, fontSize: 19, lineHeight: 29, marginBottom: 30 }}>{comAcento(t.linhas.map(l => l.ru).join(' '))}</T>
      <Perguntas t={t} r={r} por={(q, o) => setR(x => ({ ...x, [q]: o }))} />
    </Quadro>
  );
}

function Escuta({ nivel, sair, acabar }: PropsParte) {
  useKeepAwake();
  const t = prova(nivel)!.ouvir, max = oficial(nivel).vezes, [r, setR] = useState<Respostas>({}), falta = t.perguntas.length - Object.keys(r).length;
  const [vezes, setVezes] = useState(0), [linha, setLinha] = useState<number | null>(null), vivo = useRef(true);
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; pararFala(); }; }, []);
  async function tocar() {
    setVezes(v => v + 1);
    for (let i = 0; i < t.linhas.length; i++) {
      if (!vivo.current) return;
      setLinha(i); await falarAteOFim(t.linhas[i].ru, { quem: VOZ_DO_AUDIO[t.linhas[i].q ?? 'F'] }); await esperar(380);
    }
    if (vivo.current) setLinha(null);
  }
  const resta = max - vezes, tocando = linha !== null;
  return (
    <Quadro titulo="Escuta" sair={sair} fechar rodape={<Botao titulo={!vezes ? 'Ouça primeiro' : entregar(falta)} desativado={falta > 0 || !vezes || tocando} onPress={() => acabar(notaDas(t, r), <RevisaoTexto t={t} r={r} audio />)} />}>
      <T v="titulo" style={{ marginBottom: 14 }}>{comAcento(t.titulo)}</T>
      <View style={{ ...caixa(), flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 28 }}>
        <Som rot="Ouvir o áudio da prova" tam={64} disabled={tocando || !resta} tocando={tocando} onPress={tocar} />
        <View style={{ flex: 1, gap: 8 }}>
          {tocando ? <><T style={{ fontFamily: fonte.s }}>Ouvindo</T><View style={{ height: 10, flexDirection: 'row' }}><Barra valor={(linha + 1) / t.linhas.length} /></View></> : <T>{!vezes ? `Leia as perguntas antes. O áudio toca ${max === 1 ? 'uma vez só' : 'duas vezes'}, como ${ingles() ? 'nas provas de Cambridge' : 'na prova oficial'}.` : resta ? 'Dá pra ouvir mais uma vez.' : 'O áudio acabou. Responda com o que você lembra.'}</T>}
        </View>
      </View>
      <Perguntas t={t} r={r} por={(q, o) => setR(x => ({ ...x, [q]: o }))} />
    </Quadro>
  );
}

// ---- 4. escrita
/** O texto fica guardado no celular enquanto a pessoa não entrega. */
function Escrita(p: PropsParte) {
  const { modo } = useEstado(), chave = `verbo.prova.${chaveProva(p.nivel)}${modo?.tipo === 'conta' ? `.${modo.sessao.usuario}` : ''}`, [guardado, setGuardado] = useState<string | null>(null);
  useEffect(() => { AsyncStorage.getItem(chave).then(s => setGuardado(s ?? '')).catch(() => setGuardado('')); }, []);
  return guardado === null ? null : <Redacao {...p} chave={chave} guardado={guardado} />;
}
function Redacao({ nivel, sair, acabar, chave, guardado }: PropsParte & { chave: string; guardado: string }) {
  const { estado, mudar } = useEstado(), vira = useTela(), falo = estado.ajustes.falo, p = prova(nivel)!.escrever;
  const [txt, setTxt] = useState(guardado), [proprio, setProprio] = useState(true), [sel, setSel] = useState({ start: guardado.length, end: guardado.length });
  // texto e cursor de agora, mesmo com duas teclas no mesmo instante
  const agora = useRef({ txt, sel }), caixaTxt = useRef<React.ComponentRef<typeof TextInput>>(null);
  const por = (t: string) => { agora.current.txt = t; setTxt(t); AsyncStorage.setItem(chave, t).catch(() => {}); };
  const andar = (c: { start: number; end: number }) => { agora.current.sel = c; setSel(c); };
  const troca = (ini: number, ate: number, s: string) => { const a = agora.current.txt; por(a.slice(0, ini) + s + a.slice(ate)); andar({ start: ini + s.length, end: ini + s.length }); };
  const tecla = (c: string) => { const { start, end } = agora.current.sel; troca(start, end, c); };
  const apaga = () => { const { start, end } = agora.current.sel; if (start !== end) troca(start, end, ''); else if (start > 0) troca(start - 1, start, ''); };
  const n = contarPalavras(txt), antes = txt.slice(0, sel.start);
  function entrega() {
    const e = avaliarEscrita(nivel, txt, falo === 'f');
    mudar(x => e.erros.slice(0, 5).reduce((y, r) => guardarFala(y, { ru: r.ru, pt: '', dito: r.dito, porque: r.porque, em: Date.now() }), x));
    AsyncStorage.removeItem(chave).catch(() => {}); acabar(e.nota, <RevisaoEscrita e={e} txt={txt} />);
  }
  if (!falo && !ingles()) return <Quadro titulo="Escrita" sair={sair} fechar><ComoFala /></Quadro>;
  return (
    <Quadro
      titulo="Escrita" sair={sair} fechar direita={<T v="mini" style={{ fontVariant: ['tabular-nums'], color: n >= p.min ? cor.certo : cor.mudo }}>{n} de {p.min} palavras</T>}
      rodape={<View style={{ gap: 10 }}>{proprio ? <Teclado texto avanca={7} onTecla={tecla} onApagar={apaga} maiuscula={/(^|[.!?]\s+)$/.test(antes)} /> : null}<Botao titulo="Entregar" desativado={n < 3} onPress={entrega} /></View>}
    >
      <T style={{ fontFamily: fonte.m, fontSize: 18, lineHeight: 26, marginBottom: 14 }}>{p.pt}</T>
      <TextInput
        ref={caixaTxt} value={txt} multiline autoFocus showSoftInputOnFocus={!proprio} autoCorrect={false} spellCheck={false} selection={proprio ? sel : undefined}
        onChangeText={por} onSelectionChange={e => andar(e.nativeEvent.selection)}
        placeholder={ingles() ? 'Escreva em inglês' : vira('Escreva em russo')} placeholderTextColor={cor.fraco} accessibilityLabel={`Seu texto em ${jeito().nome}`} textAlignVertical="top"
        style={{ minHeight: 190, ...pecaFunda({ raio: raio.g }), color: cor.texto, fontFamily: fonte.m, fontSize: 19, lineHeight: 28, padding: 16 }}
      />
      <Pressable accessibilityRole="button" onPress={() => { caixaTxt.current?.blur(); setProprio(x => !x); setTimeout(() => caixaTxt.current?.focus(), 120); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 14 }}><Keyboard size={19} color={cor.mudo} /><T v="mini">{proprio ? 'Usar o teclado do celular' : `Usar o teclado ${jeito().nome} do app`}</T></Pressable>
    </Quadro>
  );
}
function RevisaoEscrita({ e, txt }: { e: ReturnType<typeof avaliarEscrita>; txt: string }) {
  return (
    <View style={{ gap: 24 }}>
      <View style={{ gap: 10 }}>
        <T v="rotulo">O que o enunciado pediu</T>
        <View style={{ ...caixa(), gap: 10 }}>
          {e.assuntos.map(a => { const I = a.ok ? Check : X; return <View key={a.nome} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}><I size={19} color={a.ok ? cor.certo : cor.errado} strokeWidth={2.6} /><T style={{ flex: 1 }}>{frase(a.nome)}</T></View>; })}
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>{e.palavras >= e.min ? <Check size={19} color={cor.certo} strokeWidth={2.6} /> : <X size={19} color={cor.errado} strokeWidth={2.6} />}<T style={{ flex: 1 }}>{e.palavras} palavras, de {e.min} pedidas</T></View>
        </View>
      </View>
      {e.erros.length ? <ListaConsertos itens={e.erros} titulo={e.erros.length === 1 ? 'Uma frase pra consertar' : `${e.erros.length} frases pra consertar`} comum={causaComum(e.erros)} /> : <T>{ingles() ? 'O app não achou erro de verbo, de ordem nem de palavrinha.' : 'O app não achou erro de final nem de verbo.'}</T>}
      {e.estranhas.length ? <T tela>Estas palavras não estão no dicionário do app, então confira a escrita: {e.estranhas.join(', ')}.</T> : null}
      <View style={{ gap: 8 }}><T v="rotulo">Seu texto</T><T style={{ fontFamily: fonte.m, fontSize: 18, lineHeight: 27 }}>{txt.trim()}</T></View>
      <T v="mini">O app confere os assuntos, o tamanho e os erros que ele sabe achar. Estilo e clareza só um professor avalia.</T>
    </View>
  );
}

// ---- 5. fala
function Falada({ nivel, sair, acabar }: PropsParte) {
  const { estado, mudar } = useEstado(), falo = estado.ajustes.falo, fem = falo === 'f', qs = prova(nivel)!.falar;
  const [i, setI] = useState(0), [tomadas, setTomadas] = useState<string[][]>([]), [ler, setLer] = useState(false), [fala, setFala] = useState(false), [aviso, setAviso] = useState(false), todas = useRef<string[][][]>([]), q = qs[i];
  const mais = (alts: string[]) => { if (!alts.length) return; setAviso(false); setTomadas(t => [...t, alts]); };
  const ouv = useOuvinte(mais), semMic = !podeOuvir();
  const perguntar = () => { setFala(true); falar(q.ru, { quem: 'gota', aoFim: () => setFala(false) }); };
  useEffect(() => { if (!falo && !ingles()) return; const t = setTimeout(perguntar, 500); return () => clearTimeout(t); }, [i, falo]);
  useEffect(() => () => pararFala(), []);
  function seguir() {
    // o celular pode ter entendido outra coisa: avisa uma vez antes de valer
    if (!aviso && !achouResposta(q, tomadas, fem)) { setAviso(true); return; }
    todas.current.push(tomadas); setAviso(false); setTomadas([]); setLer(false);
    if (i + 1 < qs.length) { setI(i + 1); return; }
    const rs = qs.map((x, n) => avaliarFalaProva(x, todas.current[n], nivel, fem));
    mudar(x => rs.flatMap(r => r.erros).slice(0, 5).reduce((y, r) => guardarFala(y, { ru: r.ru, pt: '', dito: r.dito, porque: r.porque, em: Date.now() }), x));
    acabar(Math.round(rs.reduce((s, r) => s + r.nota, 0) / rs.length), <RevisaoFala rs={rs} />);
  }
  if (!falo && !ingles()) return <Quadro titulo="Fala" sair={sair} fechar><ComoFala /></Quadro>;
  return (
    <Quadro
      sair={sair} fechar progresso={i / qs.length} chaveTopo={i} direita={<T v="mini" style={{ fontVariant: ['tabular-nums'] }}>{i + 1} de {qs.length}</T>}
      rodape={
        <View style={{ gap: 10 }}>
          <Entrada ouvindo={ouv.ouvindo} parcial={ouv.parcial} erro={ouv.erro} pedido={tomadas.length ? 'Fale mais ou siga em frente' : oficial(nivel).palavras > 4 ? 'Responda com frases inteiras. Dá pra falar em pedaços.' : 'Responda com uma frase inteira'} semMic={semMic} discreto={tomadas.length > 0 && !aviso} aoMic={() => { setFala(false); if (ouv.ouvindo) ouv.parar(); else ouv.ouvir(); }} aoEscrever={t => mais([t])} />
          {tomadas.length ? <Botao tipo={aviso ? 'secundario' : 'principal'} titulo={aviso ? 'Seguir assim mesmo' : i + 1 < qs.length ? 'Próxima pergunta' : 'Entregar'} desativado={ouv.ouvindo} onPress={seguir} /> : null}
        </View>
      }
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 26 }}>
        <Gota tam={92} humor={fala ? 'fala' : 'normal'} />
        <View style={{ flex: 1, gap: 8 }}>
          {ler ? <Ru texto={q.ru} tam={21} /> : null}
          <View style={{ flexDirection: 'row', gap: 18 }}>
            <Som rot="Ouvir de novo" tam={50} onPress={perguntar} />
            {ler ? null : <Pressable accessibilityRole="button" onPress={() => setLer(true)} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 8 }}><Eye size={20} color={cor.mudo} /><T style={{ color: cor.mudo }}>Ler</T></Pressable>}
          </View>
        </View>
      </View>
      {tomadas.map((t, k) => <BalaoMeu key={k} m={{ id: k, de: 'eu', ru: t[0] }} />)}
      {tomadas.length && !ouv.ouvindo ? <Pressable accessibilityRole="button" onPress={() => { setTomadas([]); setAviso(false); }} hitSlop={8} style={{ alignSelf: 'flex-end', paddingVertical: 4 }}><T v="mini">Apagar e responder de novo</T></Pressable> : null}
      {aviso ? <View style={{ marginTop: 14, padding: 16, borderRadius: raio.m, backgroundColor: cor.marcaFundo, gap: 4 }}><T v="rotulo" style={{ color: cor.destaque }}>Não achei a resposta aqui</T><T>O que o celular entendeu está no balão. Se ele entendeu errado, fale de novo com uma frase inteira.</T></View> : null}
    </Quadro>
  );
}
function RevisaoFala({ rs }: { rs: ReturnType<typeof avaliarFalaProva>[] }) {
  const erros = rs.flatMap(r => r.erros) as ErroProva[];
  return (
    <View style={{ gap: 12 }}>
      {rs.map((r, k) => (
        <View key={k} style={{ ...caixa(), gap: 8 }}>
          <View style={{ flexDirection: 'row', gap: 10 }}><View style={{ flex: 1, gap: 2 }}><Ru texto={r.ru} tam={18} cores="nao" /><T tela={false} v="mini">{r.pt}</T></View><T style={{ fontFamily: fonte.b, fontSize: 17, color: tomDaNota(r.nota) }}>{r.nota}%</T></View>
          {r.a ? <FalaCorrigida a={r.a} tam={18} /> : null}
          {!r.assunto ? <T>O app não achou a resposta pra esta pergunta no que ouviu.</T> : null}
          {r.erros.map((e, n) => <T key={n} v="mini" style={{ color: cor.texto }}>{comAcento(e.porque)}</T>)}
        </View>
      ))}
      {causaComum(erros) ? <T>{causaComum(erros)}</T> : null}
      <T v="mini">Metade da nota é responder ao que foi perguntado. O resto é o tamanho da resposta e os erros que o app sabe achar.{erros.length ? ' Amanhã os erros viram uma lição curta na aba «Praticar».' : ''}</T>
    </View>
  );
}
