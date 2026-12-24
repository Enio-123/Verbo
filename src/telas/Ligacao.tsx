// Ligar pra Gota: um minuto só na voz. Só acontece quando a pessoa liga.
import React, { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Phone, PhoneOff, Captions, CaptionsOff, Lightbulb } from 'lucide-react-native';
import { comGenero, conversas, type Turno } from '../conteudo/conversas';
import { reconhecer } from '../motor/conversa';
import { aberta, guardarFala } from '../motor/progresso';
import { embaralhar } from '../motor/texto';
import { useNav } from '../nav';
import { podeOuvir, useOuvinte } from '../ouvinte';
import { useEstado } from '../store';
import { cor, fonte } from '../theme';
import { Botao } from '../ui/Botao';
import { ComoFala } from '../ui/ComoFala';
import { Gota } from '../ui/Gota';
import { Quadro } from '../ui/Quadro';
import { Ru } from '../ui/Ru';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';
import { pararFala } from '../voz';
import { Ajuda, analisarResposta, FimDaConversa, type Erro } from './Conversa';
import { esperar, falarAteOFim } from './papo';

const MINUTO = 60;
type Fase = 'antes' | 'chamando' | 'gota' | 'eu' | 'fim';

export function TelaLigacao() {
  const { estado, mudar, fazer } = useEstado(), { voltar } = useNav(), ins = useSafeAreaInsets();
  const falo = estado.ajustes.falo, fem = falo === 'f';
  const [fase, setFase] = useState<Fase>('antes');
  const [seg, setSeg] = useState(0);
  const [texto, setTexto] = useState<{ ru: string; pt: string } | null>(null);
  const [ativa, setAtiva] = useState<number | undefined>();
  const [ver, setVer] = useState(false);
  const [ajuda, setAjuda] = useState(false);
  const [turno, setTurno] = useState<Turno | null>(null);
  const [erros, setErros] = useState<Erro[]>([]);
  const [respondeu, setRespondeu] = useState(0);
  const vivo = useRef(true), ligada = useRef(0), quieto = useRef(0), confuso = useRef(0), fila = useRef<Turno[]>([]), comecou = useRef(0), atual = useRef<Turno | null>(null);
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; ligada.current = 0; pararFala(); }; }, []);
  useEffect(() => { if (fase !== 'gota' && fase !== 'eu') return; const i = setInterval(() => setSeg(Math.round((Date.now() - comecou.current) / 1000)), 500); return () => clearInterval(i); }, [fase]);
  const naLinha = (n: number) => vivo.current && ligada.current === n;
  const ouv = useOuvinte(alts => { aoOuvir(alts); });

  async function dizer(n: number, ru: string, pt: string) {
    if (!naLinha(n)) return;
    setFase('gota'); setTexto({ ru, pt });
    await falarAteOFim(ru, { quem: 'gota', aoPalavra: i => { if (vivo.current) setAtiva(i < 0 ? undefined : i); } });
    if (vivo.current) setAtiva(undefined);
  }
  async function ligar() {
    const n = Date.now(); ligada.current = n;
    quieto.current = confuso.current = 0; setErros([]); setRespondeu(0); setSeg(0); setTexto(null); setAjuda(false);
    // perguntas das conversas já abertas; as que ela perguntou na última ligação vão para o fim
    const abertas = conversas().filter(c => aberta(estado, c.desde)).flatMap(c => c.turnos.filter(t => t.ligacao));
    fila.current = embaralhar(abertas);
    setFase('chamando');
    await esperar(300);
    for (let k = 0; k < 2 && naLinha(n); k++) await falarAteOFim('som chamando', { quem: 'l' });
    if (!naLinha(n)) return;
    comecou.current = Date.now();
    await dizer(n, 'Алло`!', 'Alô!');
    await dizer(n, 'Приве`т! Э`то Го`та.', 'Oi! É a Gota.');
    perguntar(n);
  }
  async function perguntar(n: number) {
    if (!naLinha(n)) return;
    const t = fila.current.shift();
    if (!t?.gota || (Date.now() - comecou.current) / 1000 > MINUTO - 8) { encerrar(n, true); return; }
    atual.current = t; setTurno(t); setAjuda(false);
    await dizer(n, comGenero(t.gota.ru, fem), comGenero(t.gota.pt, fem));
    escutar(n);
  }
  async function escutar(n: number) {
    if (!naLinha(n)) return;
    setFase('eu');
    const g = atual.current?.gota;
    if (g) setTexto({ ru: comGenero(g.ru, fem), pt: comGenero(g.pt, fem) });
    const ctx = (atual.current?.ramos ?? []).flatMap(r => comGenero(r.ru, fem).replace(/[`.!?,—]/g, '').split(/\s+/)).filter(Boolean);
    await ouv.ouvir(ctx);
  }
  async function aoOuvir(alts: string[]) {
    const n = ligada.current, t = atual.current;
    if (!naLinha(n) || !t) return;
    if (!alts.length) {
      if (++quieto.current >= 3) { encerrar(n, true); return; }
      await dizer(n, 'Не слы`шу. Гро`мче!', 'Não estou ouvindo. Mais alto!');
      escutar(n); return;
    }
    quieto.current = 0;
    const r = reconhecer(alts, t.ramos, fem), dito = r?.texto ?? alts[0], modelo = r ? comGenero(r.ramo.ru, fem) : undefined;
    const x = analisarResposta(alts, dito, fem, modelo);
    if (x.erros.length) { setErros(e => [...e, ...x.erros]); if (r) mudar(e => guardarFala(e, { ru: modelo!, pt: comGenero(r.ramo.pt, fem), dito, porque: x.porque, em: Date.now() })); }
    if (!r && confuso.current < 1) { confuso.current++; await dizer(n, 'Я не поняла`. Скажи` ещё раз!', 'Não entendi. Diga de novo!'); escutar(n); return; }
    confuso.current = 0; setRespondeu(k => k + 1);
    if (r?.ramo.reacao) await dizer(n, comGenero(r.ramo.reacao, fem), comGenero(r.ramo.reacaoPt, fem));
    perguntar(n);
  }
  async function encerrar(n: number, tchau: boolean) {
    if (!naLinha(n)) return;
    ouv.cancelar(); pararFala();
    if (tchau) await dizer(n, 'Ну, пока`!', 'Bom, tchau!');
    if (!vivo.current) return;
    ligada.current = 0; atual.current = null;
    falarAteOFim('som desligou', { quem: 'l' });
    fazer('ligacao'); setFase('fim');
  }

  if (!falo) return <Quadro titulo="Ligar pra Gota" sair={voltar} fechar><ComoFala /></Quadro>;
  if (fase === 'fim') {
    return (
      <Quadro titulo="Ligar pra Gota" sair={voltar} fechar chaveTopo="fim" rodape={<View style={{ flexDirection: 'row', gap: 10 }}><Botao tipo="secundario" titulo="Ligar de novo" style={{ flex: 1 }} onPress={ligar} /><Botao titulo="Terminar" style={{ flex: 1 }} onPress={voltar} /></View>}>
        <FimDaConversa erros={erros} titulo="Fim da ligação" sub={`${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, '0')}, ${respondeu === 1 ? 'uma resposta' : `${respondeu} respostas`}`} feito={respondeu > 0} />
      </Quadro>
    );
  }
  const falando = fase === 'gota' || fase === 'eu', mic = podeOuvir();
  const redondo = (fundo: string) => ({ width: 76, height: 76, borderRadius: 38, alignItems: 'center' as const, justifyContent: 'center' as const, backgroundColor: fundo });
  return (
    <View style={{ flex: 1, paddingTop: ins.top + 56, paddingBottom: ins.bottom + 28, paddingHorizontal: 24 }}>
      <View style={{ alignItems: 'center', gap: 4 }}>
        <T v="titulo">Гота</T>
        <T accessibilityLiveRegion="polite" style={{ color: cor.mudo }}>{fase === 'antes' ? 'Uma ligação de um minuto' : fase === 'chamando' ? 'Chamando' : `${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, '0')}`}</T>
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 22 }}>
        <Gota tam={196} humor={fase === 'gota' ? 'fala' : 'normal'} />
        {falando ? <T style={{ fontFamily: fonte.s, color: fase === 'eu' ? cor.ambar : cor.mudo, textAlign: 'center' }}>{fase === 'gota' ? 'Ela está falando' : ouv.ouvindo ? ouv.parcial || 'Sua vez, pode falar' : ouv.erro || 'Sua vez'}</T> : null}
        {ver && texto && falando ? <View style={{ gap: 4, alignItems: 'center' }}><Ru texto={texto.ru} tam={22} ativa={ativa} centro /><T tela={false} v="mini" style={{ textAlign: 'center' }}>{texto.pt}</T></View> : null}
        {ajuda && turno && fase === 'eu' ? <Ajuda ramos={turno.ramos.slice(0, 2)} fem={fem} /> : null}
        {fase === 'antes' ? <T style={{ color: cor.mudo, textAlign: 'center', maxWidth: 320 }}>{mic ? 'Ela atende, pergunta e espera você responder falando. Não precisa tocar em nada durante a ligação.' : 'Este aparelho não tem reconhecimento de voz, então a ligação não funciona aqui. As conversas por escrito funcionam.'}</T> : null}
      </View>
      {fase === 'antes' ? (
        <View style={{ flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' }}>
          <View style={{ alignItems: 'center', gap: 8 }}><Pressable accessibilityRole="button" accessibilityLabel="Voltar" onPress={voltar} style={redondo(cor.materialForte)}><PhoneOff size={28} color={cor.texto} /></Pressable><T v="mini">Agora não</T></View>
          <View style={{ alignItems: 'center', gap: 8 }}><Pressable accessibilityRole="button" accessibilityLabel="Ligar" disabled={!mic} onPress={ligar} style={redondo(mic ? cor.certo : cor.materialForte)}><Phone size={30} color={mic ? cor.ambarTexto : cor.fraco} fill={mic ? cor.ambarTexto : 'none'} /></Pressable><T v="mini">Ligar</T></View>
        </View>
      ) : (
        <View style={{ flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' }}>
          <View style={{ alignItems: 'center', gap: 8 }}><Pressable accessibilityRole="button" accessibilityLabel={ver ? 'Esconder texto' : 'Mostrar texto'} onPress={() => setVer(v => !v)} style={redondo(ver ? 'rgba(255,176,32,0.18)' : cor.materialForte)}>{ver ? <Captions size={27} color={cor.ambar} /> : <CaptionsOff size={27} color={cor.texto} />}</Pressable><T v="mini">Texto</T></View>
          <View style={{ alignItems: 'center', gap: 8 }}><Pressable accessibilityRole="button" accessibilityLabel="Desligar" onPress={() => (falando ? encerrar(ligada.current, false) : (ligada.current = 0, pararFala(), setFase('antes')))} style={redondo(cor.errado)}><PhoneOff size={30} color={cor.ambarTexto} /></Pressable><T v="mini">Desligar</T></View>
          {fase === 'eu' && !ouv.ouvindo ? (
            <View style={{ alignItems: 'center', gap: 8 }}><Pressable accessibilityRole="button" accessibilityLabel="Falar de novo" onPress={() => escutar(ligada.current)} style={redondo(cor.ambar)}><Phone size={27} color={cor.ambarTexto} /></Pressable><T v="mini">Falar</T></View>
          ) : (
            <View style={{ alignItems: 'center', gap: 8 }}><Pressable accessibilityRole="button" accessibilityLabel="Ver respostas possíveis" onPress={() => setAjuda(a => !a)} style={redondo(ajuda ? 'rgba(255,176,32,0.18)' : cor.materialForte)}><Lightbulb size={27} color={ajuda ? cor.ambar : cor.texto} /></Pressable><T v="mini">Ajuda</T></View>
          )}
        </View>
      )}
    </View>
  );
}
