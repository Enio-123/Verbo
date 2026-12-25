// Conversar com a Gota. A guiada funciona em qualquer celular; a livre usa a IA que já vem no aparelho.
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Sparkles } from 'lucide-react-native';
import { conversas, comGenero, type Ramo, type Turno } from '../conteudo/conversas';
import { gotaDiz } from '../conteudo/falasGota';
import { curso } from '../curso';
import { avaliarLivre, reconhecer } from '../motor/conversa';
import { causaComum } from '../motor/corretor';
import { avaliarFala, type Avaliacao } from '../motor/fala';
import { lema } from '../motor/lexico';
import { guardarFala, palavrasSabidas, unidadeAtual } from '../motor/progresso';
import { embaralhar } from '../motor/texto';
import type { Tema } from '../ingles/corretor';
import { ingles } from '../lingua';
import type { Papel } from '../metodo/tipos';
import { useNav } from '../nav';
import { estadoIA, falaDaGota, prepararIA, traduzirIA, type Dito, type EstadoIA } from '../ia';
import { useOuvinte, podeOuvir } from '../ouvinte';
import { useEstado, type FalaErrada } from '../store';
import { cor, fonte, peca } from '../theme';
import { desenho } from '../ui/desenhos';
import { Cartaz } from '../ui/Cartaz';
import { Simbolo, type NomeSimbolo } from '../ui/Simbolo';
import { Botao } from '../ui/Botao';
import { BalaoGota, BalaoMeu, Entrada } from '../ui/Chat';
import { ComoFala } from '../ui/ComoFala';
import { ListaConsertos, quantas, type ItemConserto } from '../ui/Consertos';
import { Gota } from '../ui/Gota';
import { Quadro } from '../ui/Quadro';
import { Ru } from '../ui/Ru';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';
import { BotaoSom } from '../exercicios/comum';
import { Lista } from './Lista';
import { usePapo } from './papo';

export type Erro = ItemConserto & { papel?: Papel; tema?: Tema };

/** Junta a análise da fala livre com a comparação da resposta modelo, quando a pessoa disse quase a mesma coisa. */
export function analisarResposta(alternativas: string[], texto: string, fem: boolean, modelo?: string): { a: Avaliacao; erros: Erro[]; porque: string } {
  const l = avaliarLivre(alternativas, fem, texto);
  const erros = l.consertos.length ? [{ ru: l.certa, dito: texto, porque: l.consertos.map(c => c.porque).join(' '), papel: l.consertos[0].papel, tema: l.consertos[0].tema }] : [];
  let porque = l.consertos.map(c => c.porque)[0] ?? '';
  // palavra que não existe na língua: se a fala é quase a resposta modelo, dá pra dizer qual som escapou
  if (!porque && !l.limpa && modelo) { const f = avaliarFala([texto, ...alternativas], modelo); if (f.taxa >= 0.6) porque = f.porque; }
  return { a: l, erros, porque };
}

/**
 * O erro que vira lição amanhã. Dentro do roteiro ela usa a resposta modelo, que tem voz gravada e tradução.
 * Fora dele usa a própria frase da pessoa consertada, e só se depois do conserto não sobrou nada em dúvida.
 */
export function paraAmanha(x: { erros: Erro[]; porque: string }, dito: string, modelo?: string, pt = ''): FalaErrada | null {
  if (!x.erros.length) return null;
  const ru = modelo ?? x.erros[0].ru;
  return modelo || avaliarLivre([ru], false).limpa ? { ru, pt: modelo ? pt : '', dito, porque: x.porque, em: Date.now() } : null;
}

/** Respostas que servem, para quem travou. */
export function Ajuda({ ramos, fem }: { ramos: Ramo[]; fem: boolean }) {
  return (
    <View style={{ ...peca(), gap: 10, marginBottom: 14, padding: 16 }}>
      <T v="mini">Diga uma destas, ou do seu jeito</T>
      {ramos.slice(0, 3).map((r, i) => {
        const ru = comGenero(r.ru, fem);
        return (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <BotaoSom texto={ru} tam={46} />
            <View style={{ flex: 1 }}><Ru texto={ru} tam={18} /><T tela={false} v="mini">{comGenero(r.pt, fem)}</T></View>
          </View>
        );
      })}
    </View>
  );
}

export function FimDaConversa({ erros, titulo, sub, feito }: { erros: Erro[]; titulo: string; sub?: string; feito?: boolean }) {
  const unicos = erros.filter((e, i) => erros.findIndex(x => x.ru === e.ru) === i);
  return (
    <View style={{ alignItems: 'center', gap: 14, paddingTop: 24 }}>
      <Gota tam={112} humor="feliz" />
      <T v="titulo" style={{ textAlign: 'center' }}>{titulo}</T>
      {sub ? <T style={{ color: cor.mudo, textAlign: 'center' }}>{sub}</T> : null}
      {unicos.length ? <ListaConsertos itens={unicos} titulo={`${quantas(unicos.length)} pra consertar`} comum={causaComum(erros)} /> : feito ? <T style={{ textAlign: 'center' }}>Nada pra consertar no que você falou.</T> : null}
    </View>
  );
}

export function TelaConversa({ id }: { id: string }) {
  const c = conversas().find(x => x.id === id)!;
  const { estado, mudar, fazer } = useEstado(), { voltar } = useNav();
  const falo = estado.ajustes.falo, fem = falo === 'f';
  const papo = usePapo();
  const [fim, setFim] = useState(false);
  const [turno, setTurno] = useState<Turno | null>(null);
  const [ajuda, setAjuda] = useState(false);
  const [falhas, setFalhas] = useState(0);
  const [erros, setErros] = useState<Erro[]>([]);
  const [passo, setPasso] = useState(0);
  const semMic = !podeOuvir();
  const ouv = useOuvinte(alts => { if (alts.length) responder(alts); });

  async function abrir(i: number) {
    if (!papo.vivo.current) return;
    const t = c.turnos[i];
    setTurno(null); setAjuda(false); setFalhas(0);
    if (!t) { fazer(`conversa:${c.id}`); setFim(true); return; }
    setPasso(i);
    if (t.gota) await papo.dizer(comGenero(t.gota.ru, fem), comGenero(t.gota.pt, fem));
    if (!papo.vivo.current) return;
    if (t.ramos.length) setTurno(t); else abrir(i + 1);
  }
  useEffect(() => { if (falo || ingles()) abrir(0); }, [falo]);

  async function responder(alts: string[]) {
    const t = turno; if (!t) return;
    const r = reconhecer(alts, t.ramos, fem), texto = r?.texto ?? alts[0], modelo = r ? comGenero(r.ramo.ru, fem) : undefined;
    const x = analisarResposta(alts, texto, fem, modelo);
    papo.por({ de: 'eu', ru: texto, a: x.a, porque: x.porque });
    const f = paraAmanha(x, texto, modelo, r ? comGenero(r.ramo.pt, fem) : '');
    if (x.erros.length) setErros(e => [...e, ...x.erros]);
    if (f) mudar(e => guardarFala(e, f));
    setTurno(null);
    if (!r) { setFalhas(f => f + 1); const d = gotaDiz('denovo'); await papo.dizer(d.ru, d.pt); if (papo.vivo.current) { setTurno(t); setAjuda(true); } return; }
    setAjuda(false); setFalhas(0);
    if (r.ramo.reacao) await papo.dizer(comGenero(r.ramo.reacao, fem), comGenero(r.ramo.reacaoPt, fem));
    if (!papo.vivo.current) return;
    if (r.ramo.depois) setTurno(r.ramo.depois); else abrir(passo + 1);
  }
  const contexto = () => (turno?.ramos ?? []).flatMap(r => comGenero(r.ru, fem).replace(/[`.!?,—]/g, '').split(/\s+/)).filter(Boolean);

  if (!falo && !ingles()) return <Quadro titulo={c.titulo} sair={voltar} fechar><ComoFala /></Quadro>;
  if (fim) {
    return (
      <Quadro titulo={c.titulo} sair={voltar} fechar chaveTopo="fim" rodape={<View style={{ flexDirection: 'row', gap: 10 }}><Botao tipo="secundario" titulo="Repetir" style={{ flex: 1 }} onPress={() => { papo.limpar(); setErros([]); setFim(false); abrir(0); }} /><Botao titulo="Terminar" style={{ flex: 1 }} onPress={voltar} /></View>}>
        <FimDaConversa erros={erros} titulo="Fim da conversa" sub={c.titulo} feito />
      </Quadro>
    );
  }
  return (
    <Quadro
      sair={voltar} fechar progresso={passo / c.turnos.length} segueFim
      rodape={turno ? (
        <View style={{ gap: 10 }}>
          <Entrada ouvindo={ouv.ouvindo} parcial={ouv.parcial} erro={ouv.erro} pedido={turno.pedido} semMic={semMic} ajuda={ajuda} aoAjuda={() => setAjuda(x => !x)} aoMic={() => (ouv.ouvindo ? ouv.parar() : ouv.ouvir(contexto()))} aoEscrever={t => responder([t])} />
          {falhas >= 2 ? <Botao tipo="fantasma" titulo="Pular esta" style={{ minHeight: 40 }} onPress={() => { ouv.cancelar(); abrir(passo + 1); }} /> : null}
        </View>
      ) : undefined}
    >
      <View>
        {papo.ms.map(m => (m.de === 'gota' ? <BalaoGota key={m.id} m={m} ativa={papo.ativa?.id === m.id ? papo.ativa.i : undefined} humor={papo.ativa?.id === m.id ? 'fala' : 'normal'} /> : <BalaoMeu key={m.id} m={m} />))}
        {ajuda && turno ? <Ajuda ramos={turno.ramos} fem={fem} /> : null}
      </View>
    </Quadro>
  );
}

// ---- conversa livre, com a IA do celular
type Assunto = { rot: string; ru: string; nome: NomeSimbolo; abre: string; pt: string };
const TEMAS: Assunto[] = [
  { rot: 'Como foi o seu dia', ru: 'как прошёл день', nome: 'calendario', abre: 'Как прошёл твой день?', pt: 'Como foi o seu dia?' },
  { rot: 'Comida', ru: 'еда', nome: 'sopa', abre: 'Что ты любишь есть?', pt: 'O que você gosta de comer?' },
  { rot: 'Família e amigos', ru: 'семья и друзья', nome: 'familia', abre: 'Расскажи о своей семье!', pt: 'Conte sobre a sua família!' },
  { rot: 'Jogos e música', ru: 'игры и музыка', nome: 'videogame', abre: 'Какая музыка тебе нравится?', pt: 'Que música você curte?' },
  { rot: 'Planos', ru: 'планы на неделю', nome: 'mapa', abre: 'Что ты делаешь завтра?', pt: 'O que você vai fazer amanhã?' },
];
const TEMAS_EN: Assunto[] = [
  { rot: 'Como foi o seu dia', ru: 'how their day went', nome: 'calendario', abre: 'How was your day?', pt: 'Como foi o seu dia?' },
  { rot: 'Comida', ru: 'food', nome: 'hamburguer', abre: 'What do you like to eat?', pt: 'O que você gosta de comer?' },
  { rot: 'Família e amigos', ru: 'family and friends', nome: 'familia', abre: 'Tell me about your family!', pt: 'Conte sobre a sua família!' },
  { rot: 'Jogos e música', ru: 'games and music', nome: 'videogame', abre: 'What kind of music do you like?', pt: 'Que tipo de música você curte?' },
  { rot: 'Planos', ru: 'plans for the week', nome: 'mapa', abre: 'What are you doing tomorrow?', pt: 'O que você vai fazer amanhã?' },
];
export function Livre() {
  const { estado, mudar, fazer } = useEstado(), { voltar } = useNav();
  const falo = estado.ajustes.falo, fem = falo === 'f';
  const papo = usePapo();
  const [tema, setTema] = useState<Assunto | null>(null);
  const [vez, setVez] = useState(false);
  const [pensa, setPensa] = useState(false);
  const [aviso, setAviso] = useState('');
  const [erros, setErros] = useState<Erro[]>([]);
  const [fim, setFim] = useState(false);
  const hist = useRef<Dito[]>([]);
  const nivel = curso[unidadeAtual(estado)].nivel;
  // palavras que a pessoa já sabe, para a Gota puxar assunto com elas
  const sabe = useRef<string[]>([]);
  if (!sabe.current.length) { const { firmes, entrando, antes } = palavrasSabidas(estado); sabe.current = embaralhar([...firmes, ...entrando, ...antes]).slice(0, 40).map(i => lema(i)?.dic.replace(/`/g, '')).filter((x): x is string => !!x); }
  const ouv = useOuvinte(alts => { if (alts.length) responder(alts); });
  async function comecar(t: Assunto) {
    setTema(t); hist.current = [{ de: 'gota', ru: t.abre }];
    await papo.dizer(t.abre, t.pt);
    if (papo.vivo.current) setVez(true);
  }
  async function responder(alts: string[]) {
    const x = analisarResposta(alts, alts[0], fem);
    papo.por({ de: 'eu', ru: alts[0], a: x.a, porque: x.porque });
    const f = paraAmanha(x, alts[0]);
    if (x.erros.length) setErros(e => [...e, ...x.erros]);
    if (f) mudar(e => guardarFala(e, f));
    hist.current.push({ de: 'eu', ru: x.a.dito || alts[0] });
    setVez(false); setPensa(true); setAviso('');
    const r = await falaDaGota(tema!.ru, nivel === 'Alfabeto' ? 'A1' : nivel, sabe.current, hist.current, fem);
    if (!papo.vivo.current) return;
    setPensa(false);
    if (!r) { setAviso('A IA do celular não respondeu desta vez. Fale de novo ou encerre.'); setVez(true); return; }
    hist.current.push({ de: 'gota', ru: r });
    await papo.dizer(r);
    if (papo.vivo.current) setVez(true);
  }
  if (!falo && !ingles()) return <Quadro titulo="Conversa livre" sair={voltar} fechar><ComoFala /></Quadro>;
  if (fim) return <Quadro titulo="Conversa livre" sair={voltar} fechar chaveTopo="fim" rodape={<Botao titulo="Terminar" onPress={voltar} />}><FimDaConversa erros={erros} titulo="Fim da conversa" sub={tema?.rot} feito={hist.current.length > 2} /></Quadro>;
  if (!tema) {
    return (
      <Quadro titulo="Conversa livre" sair={voltar}>
        <T style={{ marginBottom: 18 }}>Ela responde o que você falar, sem roteiro. A IA roda dentro do seu celular e nada sai dele. Ela pode errar: na dúvida, vale o que as lições ensinam.</T>
        <Lista titulo="Sobre o quê?" itens={(ingles() ? TEMAS_EN : TEMAS).map(t => ({ id: t.ru, nome: t.nome, titulo: t.rot, sub: t.abre, sempre: true, abrir: () => comecar(t) }))} />
      </Quadro>
    );
  }
  return (
    <Quadro
      titulo={tema.rot} sair={voltar} fechar segueFim
      direita={hist.current.length > 2 ? <Pressable accessibilityRole="button" onPress={() => { ouv.cancelar(); fazer('conversa:livre'); setFim(true); }} hitSlop={10}><T style={{ fontFamily: fonte.s, color: cor.destaque }}>Encerrar</T></Pressable> : null}
      rodape={vez ? <Entrada ouvindo={ouv.ouvindo} parcial={ouv.parcial} erro={ouv.erro || aviso} pedido="Responda do seu jeito" semMic={!podeOuvir()} aoMic={() => (ouv.ouvindo ? ouv.parar() : ouv.ouvir(sabe.current))} aoEscrever={t => responder([t])} /> : undefined}
    >
      <View>
        {papo.ms.map(m => (m.de === 'gota' ? <BalaoGota key={m.id} m={m} ativa={papo.ativa?.id === m.id ? papo.ativa.i : undefined} humor={papo.ativa?.id === m.id ? 'fala' : 'normal'} traduzir={traduzirIA} /> : <BalaoMeu key={m.id} m={m} />))}
        {pensa ? <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}><Gota tam={44} humor="pensa" /><ActivityIndicator color={cor.destaque} /></View> : null}
      </View>
    </Quadro>
  );
}

const NIVEIS = ['A1', 'A2', 'B1', 'B2', 'C1'];
export function TelaConversas() {
  const { estado } = useEstado(), { voltar, ir } = useNav();
  const [ia, setIa] = useState<EstadoIA | null>(null);
  useEffect(() => { let v = true; estadoIA().then(x => { if (v) setIa(x); }); return () => { v = false; }; }, []);
  const cs = conversas(), nivelDe = (d: string) => curso.find(u => u.id === d)?.nivel ?? 'A1';
  return (
    <Quadro titulo="Conversar com a Gota" sair={voltar} guarda>
      <View style={{ marginBottom: 16 }}><Cartaz titulo="Ligar pra Gota" sub="Um minuto só na voz, sem ler nada" onPress={() => ir({ k: 'ligacao' })}><Simbolo nome="ligar" tam={72} /></Cartaz></View>
      {ia === 'pronta' || ia === 'baixar' || ia === 'baixando' ? (
        <Pressable accessibilityRole="button" disabled={ia === 'baixando'} onPress={() => (ia === 'pronta' ? ir({ k: 'livre' }) : (setIa('baixando'), prepararIA().then(ok => setIa(ok ? 'pronta' : 'baixar'))))} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, ...peca(), marginBottom: 14, opacity: pressed ? 0.85 : 1 })}>
          <Sparkles size={24} color={cor.destaque} />
          <View style={{ flex: 1, gap: 2 }}><T v="sub">Conversa livre</T><T v="mini">{ia === 'pronta' ? 'Sem roteiro, com a IA do seu celular' : ia === 'baixar' ? 'Toque pra ligar a IA que já vem no seu celular' : 'O celular está preparando a IA. Pode sair desta tela.'}</T></View>
          {ia === 'baixando' ? <ActivityIndicator color={cor.destaque} /> : null}
        </Pressable>
      ) : null}
      <View style={{ height: 8 }} />
      {NIVEIS.map(n => { const l = cs.filter(c => nivelDe(c.desde) === n); return l.length ? <Lista key={n} titulo={n} itens={l.map(c => ({ id: c.id, nome: desenho('conversa', c.id), desde: c.desde, titulo: c.titulo, sub: c.resumo, feito: !!estado.feito[`conversa:${c.id}`], abrir: () => ir({ k: 'conversa', id: c.id }) }))} /> : null; })}
      {ia === 'nao' ? <T v="mini">As conversas daqui seguem um caminho, mas aceitam vários jeitos de responder. A conversa sem roteiro só aparece em celular que já vem com IA própria.</T> : null}
    </Quadro>
  );
}
