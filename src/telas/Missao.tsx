// Missões do dia a dia: se a pessoa fala errado, não aparece um X. Quem atende entende outra coisa, e ela conserta falando.
import React, { useMemo, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { ArrowRight, Check } from 'lucide-react-native';
import type { Voz } from '../audio/indice';
import { comGenero } from '../conteudo/conversas';
import { gotaDiz } from '../conteudo/falasGota';
import { missoes, type Errada, type Missao } from '../conteudo/missoes';
import { ingles, jeito } from '../lingua';
import { qualFala } from '../motor/conversa';
import { avaliarFala } from '../motor/fala';
import { guardarFala } from '../motor/progresso';
import { comAcento, embaralhar, semAcento } from '../motor/texto';
import { useNav } from '../nav';
import { podeOuvir, useOuvinte } from '../ouvinte';
import { useEstado } from '../store';
import { cor, fonte, raio } from '../theme';
import { Abertura } from '../ui/Balao';
import { Botao } from '../ui/Botao';
import { BalaoGota, BalaoMeu, Entrada } from '../ui/Chat';
import { ComoFala } from '../ui/ComoFala';
import { Lugar, Rosto, type Quem } from '../ui/Pessoa';
import { Quadro, type Rolagem } from '../ui/Quadro';
import { T } from '../ui/Texto';
import { BotaoSom, Cartao } from '../exercicios/comum';
import { FimDaConversa, type Erro } from './Conversa';
import { Lista } from './Lista';
import { usePapo } from './papo';

export const quemAtende = (m: Missao): Quem => (m.id.endsWith('medico2') ? 'medico2' : (m.lugar as Quem));
const VOZ: Partial<Record<Quem, Voz>> = { mercado: 'k', cafe: 'e', farmacia: 'x', medico: 'a', medico2: 'k' };
const HOMEM = new Set<Quem>(['cafe', 'medico']);
type Efeito = { txt: string; torto?: boolean };

/** Frases possíveis, sem dizer qual é a certa. Tocar em uma vale como falar. */
function Opcoes({ falas, dizer }: { falas: string[]; dizer: (i: number) => void }) {
  return (
    <View style={{ gap: 8, marginBottom: 14 }}>
      <T v="mini">Escolha uma, ouça e fale. Se não der pra falar agora, toque nela.</T>
      {falas.map((f, i) => (
        <View key={f} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <BotaoSom texto={f} tam={46} lento />
          <Cartao rotulo={comAcento(f)} raiox={f} onPress={() => dizer(i)} style={{ flex: 1, paddingVertical: 11, minHeight: 48 }}><T style={{ fontFamily: fonte.m, fontSize: 17, lineHeight: 24 }}>{comAcento(f)}</T></Cartao>
        </View>
      ))}
    </View>
  );
}

export function TelaMissao({ id }: { id: string }) {
  const m = missoes().find(x => x.id === id)!, quem = quemAtende(m), voz = VOZ[quem];
  const { estado, mudar, fazer } = useEstado(), { voltar } = useNav();
  const falo = estado.ajustes.falo, fem = falo === 'f', g = (s: string) => comGenero(s, fem);
  const papo = usePapo(), sv = useRef<Rolagem>(null);
  const [comecou, setComecou] = useState(false);
  const [i, setI] = useState(0);
  const [minha, setMinha] = useState(false);
  const [torta, setTorta] = useState<Errada | null>(null); // o que foi entendido errado e falta consertar
  const [efeitos, setEfeitos] = useState<Efeito[]>([]);
  const [ops, setOps] = useState(false);
  const [falhas, setFalhas] = useState(0);
  const [erros, setErros] = useState<Erro[]>([]);
  const [fim, setFim] = useState(false);
  const p = m.passos[i];
  const falas = useMemo(() => (torta ? [torta.conserto] : embaralhar([p.certa, ...p.erradas.map(e => e.ru)])).map(g), [i, torta, fem]);
  const ouv = useOuvinte(alts => { if (alts.length) responder(alts); });

  async function passo(k: number) {
    if (!papo.vivo.current) return;
    setMinha(false); setOps(false); setTorta(null); setFalhas(0);
    const x = m.passos[k];
    if (!x) {
      fazer(`missao:${m.id}`);
      if (m.fim) await papo.dizer(g(m.fim), g(m.fimPt), voz);
      if (papo.vivo.current) setFim(true);
      return;
    }
    setI(k);
    await papo.dizer(g(x.fala), g(x.falaPt), voz);
    if (papo.vivo.current) setMinha(true);
  }
  /** A lição de amanhã mostra a tradução da frase, e não o objetivo da missão. */
  const anotar = (ru: string, pt: string | undefined, dito: string, porque: string) => { setErros(e => [...e, { ru, dito, porque }]); if (pt) mudar(e => guardarFala(e, { ru, pt, dito, porque, em: Date.now() })); };

  async function responder(alts: string[]) {
    const certa = g(p.certa), certas = [certa, ...p.outras.map(g)], lista = torta ? [g(torta.conserto), certas, g(torta.ru)] : [certas, ...p.erradas.map(e => g(e.ru))];
    const r = qualFala(alts, lista);
    setMinha(false);
    if (r.k < 0) {
      const a = avaliarFala([r.texto], torta ? g(torta.conserto) : certa);
      papo.por({ de: 'eu', ru: r.texto, a: { ...a, trechos: r.texto.split(/\s+/).map(w => ({ dito: w, marca: 'quase' as const })) } });
      setFalhas(f => f + 1);
      const d = gotaDiz(HOMEM.has(quem) ? 'perdaoEle' : 'perdaoEla'); await papo.dizer(d.ru, d.pt, voz);
      if (papo.vivo.current) { setMinha(true); setOps(true); }
      return;
    }
    // dito de outro jeito certo, a frase não tem tradução guardada e fica só na lista do fim
    const alvo = r.frase, alvoPt = torta && r.k === 0 ? g(torta.consertoPt) : alvo === certa ? g(p.certaPt) : undefined, a = avaliarFala([r.texto, ...alts.filter(x => x !== r.texto)], alvo);
    papo.por({ de: 'eu', ru: r.texto, a, porque: a.limpa ? undefined : a.porque });
    if (torta && r.k === 2) { // repetiu a mesma fala: quem atende continua entendendo a mesma coisa
      setFalhas(f => f + 1);
      await papo.dizer(g(torta.reacao), g(torta.reacaoPt), voz);
      if (papo.vivo.current) { setMinha(true); setOps(true); }
      return;
    }
    // entendeu, mas algum final ou som saiu diferente
    if (a.marcas.includes('errado') && a.porque && (torta || r.k === 0)) anotar(alvo, alvoPt, r.texto, a.porque);
    if (torta) { setEfeitos(e => [...e.slice(0, -1), { txt: g(p.efeito) }]); passo(i + 1); return; }
    if (r.k === 0) { setEfeitos(e => [...e, { txt: g(p.efeito) }]); passo(i + 1); return; }
    const e = p.erradas[r.k - 1];
    setEfeitos(x => [...x, { txt: g(e.efeito), torto: true }]);
    anotar(certa, g(p.certaPt), semAcento(g(e.ru)), g(e.porque));
    await papo.dizer(g(e.reacao), g(e.reacaoPt), voz);
    if (!papo.vivo.current) return;
    papo.por({ de: 'nota', ru: '', pt: g(e.porque) });
    setTorta(e); setFalhas(0); setOps(false); setMinha(true);
  }
  const contexto = () => (torta ? [torta.conserto, p.certa] : [p.certa, ...p.erradas.map(e => e.ru)]).flatMap(s => semAcento(g(s)).replace(/[.!?,—]/g, '').split(/\s+/)).filter(Boolean);

  if (!falo && !ingles()) return <Quadro titulo={g(m.titulo)} sair={voltar} fechar><ComoFala /></Quadro>;
  if (fim) {
    return (
      <Quadro titulo={g(m.titulo)} sair={voltar} fechar chaveTopo="fim" rodape={<View style={{ flexDirection: 'row', gap: 10 }}><Botao tipo="secundario" titulo="Repetir" style={{ flex: 1 }} onPress={() => { papo.limpar(); setErros([]); setEfeitos([]); setFim(false); passo(0); }} /><Botao titulo="Terminar" style={{ flex: 1 }} onPress={voltar} /></View>}>
        <FimDaConversa erros={erros} titulo="Missão cumprida" sub={efeitos.map(e => e.txt).join(', ')} feito />
      </Quadro>
    );
  }
  if (!comecou) {
    return (
      <Quadro titulo={g(m.titulo)} sair={voltar} fechar rodape={<Botao titulo="Começar" onPress={() => { setComecou(true); passo(0); }} />}>
        <Lugar quem={quem} altura={210} />
        <T v="titulo" style={{ marginTop: 24, marginBottom: 10 }}>{g(m.titulo)}</T>
        <T style={{ fontSize: 18, lineHeight: 26 }}>{g(m.objetivo)}</T>
        <T style={{ color: cor.mudo, marginTop: 14 }}>Fale em {jeito().nome}. Se quem atende entender outra coisa, conserte falando, como na vida real.</T>
      </Quadro>
    );
  }
  const falando = papo.ativa !== null || !minha;
  return (
    <Quadro
      sair={voltar} fechar progresso={i / m.passos.length} rola={false}
      rodape={minha ? (
        <View style={{ gap: 10 }}>
          <Entrada ouvindo={ouv.ouvindo} parcial={ouv.parcial} erro={ouv.erro} pedido={torta ? 'Conserte: diga que não era isso' : g(p.quer)} semMic={!podeOuvir()} ajuda={ops} aoAjuda={() => setOps(x => !x)} aoMic={() => (ouv.ouvindo ? ouv.parar() : ouv.ouvir(contexto()))} aoEscrever={t => responder([t])} />
          {falhas >= 2 ? <Botao tipo="fantasma" titulo="Pular esta" style={{ minHeight: 40 }} onPress={() => { ouv.cancelar(); setEfeitos(e => [...(torta ? e.slice(0, -1) : e), { txt: g(p.efeito) }]); passo(i + 1); }} /> : null}
        </View>
      ) : undefined}
    >
      <Lugar quem={quem} fala={falando && papo.ms[papo.ms.length - 1]?.de === 'gota'} triste={!!torta} altura={158} />
      <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginVertical: 10, minHeight: 30 }}>
        {efeitos.map((e, k) => (
          <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 11, paddingVertical: 5, borderRadius: raio.total, backgroundColor: e.torto ? 'rgba(255,209,102,0.14)' : cor.certoFundo }}>
            {e.torto ? <ArrowRight size={14} color={cor.quase} /> : <Check size={14} color={cor.certo} strokeWidth={3} />}
            <T v="mini" style={{ color: e.torto ? cor.quase : cor.certo }}>{e.txt}</T>
          </View>
        ))}
      </View>
      <ScrollView ref={sv} style={{ flex: 1, marginBottom: -14 }} contentContainerStyle={{ paddingBottom: 14 }} onContentSizeChange={() => sv.current?.scrollToEnd({ animated: true })} onLayout={() => sv.current?.scrollToEnd({ animated: false })} keyboardShouldPersistTaps="handled">
        {papo.ms.map(x => x.de === 'gota' ? <BalaoGota key={x.id} m={x} quem={voz} ativa={papo.ativa?.id === x.id ? papo.ativa.i : undefined} avatar={<View />} />
          : x.de === 'nota' ? <View key={x.id} style={{ borderLeftWidth: 3, borderColor: cor.quase, paddingLeft: 12, marginBottom: 14, gap: 2 }}><T v="mini" style={{ color: cor.quase, fontFamily: fonte.s }}>Por que {HOMEM.has(quem) ? 'ele' : 'ela'} entendeu isso</T><T>{comAcento(x.pt ?? '')}</T></View>
            : <BalaoMeu key={x.id} m={x} />)}
        {ops && minha ? <Opcoes falas={falas} dizer={k => responder([semAcento(falas[k])])} /> : null}
      </ScrollView>
    </Quadro>
  );
}

const LUGARES: [string, string][] = [['mercado', 'No mercado'], ['cafe', 'No café'], ['farmacia', 'Na farmácia'], ['medico', 'No médico']];
export function TelaMissoes() {
  const { estado } = useEstado(), { voltar, ir } = useNav(), ms = missoes(), fem = estado.ajustes.falo === 'f';
  return (
    <Quadro titulo="Missões do dia a dia" sair={voltar} guarda>
      <Abertura>Você tem um objetivo e fala com quem atende. Errou? A pessoa entende outra coisa, e você conserta.</Abertura>
      {LUGARES.map(([l, rot]) => <Lista key={l} titulo={rot} itens={ms.filter(m => m.lugar === l).map(m => ({ id: m.id, desde: m.desde, titulo: comGenero(m.titulo, fem), sub: comGenero(m.objetivo, fem), feito: !!estado.feito[`missao:${m.id}`], esquerda: <Rosto quem={quemAtende(m)} />, abrir: () => ir({ k: 'missao', id: m.id }) }))} />)}
    </Quadro>
  );
}
