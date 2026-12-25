// Ouvido russo e inglês: um minuto separando sons que para brasileiro parecem iguais.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { acharClipe, clipes, type Voz } from '../audio/indice';
import { contrastes } from '../conteudo/sons';
import { paresReais, PESSOAS } from '../conteudo/reais';
import { paresDeSom } from '../ingles/treinos';
import { daLingua, ingles, jeito } from '../lingua';
import { aberta } from '../motor/progresso';
import { comAcento, embaralhar } from '../motor/texto';
import { useEstado, type Estado } from '../store';
import { cor, fonte } from '../theme';
import { useNav } from '../nav';
import { Som } from '../ui/Som';
import { Botao } from '../ui/Botao';
import { Gota } from '../ui/Gota';
import { Quadro } from '../ui/Quadro';
import { T } from '../ui/Texto';
import { falar, pararFala } from '../voz';
import { Cartao } from '../exercicios/comum';

type Lado = { ru: string; pt: string; audio: string; vozes: Voz[] };
type Treino = { id: string; titulo: string; dica: string; iguais?: boolean; pares: [Lado, Lado][]; de?: string };
const vozesDe = (ru: string) => clipes(ru).map(c => c.voz).filter(v => 'xebkarmg'.includes(v));
/** Os dois lados do par. Gente de verdade só entra se gravou os dois: senão a voz entregaria a resposta. Quando entra, fala metade das vezes. */
function lados(a: [string, string], b: [string, string]): [Lado, Lado] {
  const va = vozesDe(a[0]), vb = vozesDe(b[0]), gente = va.filter(v => 'rmg'.includes(v) && vb.includes(v));
  const l = ([ru, pt]: [string, string], vs: Voz[]): Lado => { const n = vs.filter(v => !'rmg'.includes(v)); return { ru, pt, audio: ru, vozes: [...n, ...gente.flatMap(g => Array<Voz>(Math.max(1, n.length)).fill(g))] }; };
  return [l(a, va), l(b, vb)];
}
function treinos(e: Estado): Treino[] {
  if (ingles()) return paresDeSom().filter(g => aberta(e, g.desde)).map(g => ({ id: g.id, titulo: g.titulo, dica: `${g.pares[0][0].ru}: ${g.como[0]} ${g.pares[0][1].ru}: ${g.como[1]}`, pares: g.pares.map(([a, b]) => lados([a.ru, a.pt], [b.ru, b.pt])) }));
  const r: Treino[] = contrastes.filter(c => aberta(e, c.desde)).map(c => ({ id: c.id, titulo: c.titulo, dica: c.dica, iguais: c.iguais, pares: c.pares.map(p => lados([p.a, p.aPt], [p.b, p.bPt])) }));
  if (aberta(e, 'alf2')) {
    const real = (l: string, h: string): Lado => ({ ru: l, pt: '', audio: `par ${h}`, vozes: ['r'] });
    r.push({ id: 'gente', titulo: 'Duro ou mole, com gente de verdade', dica: 'Antes de Я, Ё, Ю, Е e И a consoante amolece, como no "nh" e no "lh". Sozinha, a vogal ganha um "i" curto na frente.', pares: paresReais.map(p => [real(p.a, p.ha), real(p.b, p.hb)]), de: PESSOAS.ana });
  }
  return r;
}
/** O som em que a pessoa mais erra, ou o que treinou menos, vem primeiro. */
export function proximoTreino(e: Estado, menos?: string): Treino | undefined {
  const nota = (t: Treino) => { const x = e.ouvido[t.id]; return x ? (x.ok + 1) / (x.n + 2) + Math.min(x.n, 60) / 200 : 0.3; };
  return embaralhar(treinos(e)).filter(t => t.id !== menos).sort((a, b) => nota(a) - nota(b))[0];
}

type Vez = { par: [Lado, Lado]; certa: number; iguais?: boolean };
function sortear(t: Treino, todos: Treino[], antes?: Vez): Vez {
  let par = t.pares[Math.floor(Math.random() * t.pares.length)];
  for (let k = 0; k < 6 && par === antes?.par; k++) par = t.pares[Math.floor(Math.random() * t.pares.length)];
  if (!t.iguais) return { par, certa: Math.random() < 0.5 ? 0 : 1 };
  // "Soam iguais?": metade das vezes vem um par que soa diferente mesmo
  const outros = todos.filter(x => !x.iguais && x.id !== 'gente' && x.id !== 'forca');
  const iguais = Math.random() < 0.55 || !outros.length;
  if (!iguais) { const o = outros[Math.floor(Math.random() * outros.length)]; par = o.pares[Math.floor(Math.random() * o.pares.length)]; }
  return { par, certa: iguais ? 0 : 1, iguais: true };
}
const vozDe = (l: Lado) => l.vozes[Math.floor(Math.random() * l.vozes.length)];
const tocarLado = (l: Lado, v?: Voz, aoFim?: () => void) => falar(l.audio, { quem: v ?? vozDe(l), aoFim });

export function TreinoOuvido({ onFim, sair, aoAcabar, segundos = 60, dentroDaLicao }: { onFim: () => void; sair: () => void; /** o minuto terminou, antes de a pessoa tocar no botão */ aoAcabar?: () => void; segundos?: number; dentroDaLicao?: boolean }) {
  const { estado, mudar } = useEstado();
  const [treino] = useState(() => proximoTreino(estado));
  const todos = useMemo(() => treinos(estado), []);
  const [vez, setVez] = useState<Vez | null>(null);
  const [resp, setResp] = useState<number | null>(null);
  const [resta, setResta] = useState(segundos);
  const [placar, setPlacar] = useState({ ok: 0, n: 0 });
  const [acabou, setAcabou] = useState(false);
  const voz = useRef<Voz | undefined>(undefined), vivo = useRef(true), t = useRef<ReturnType<typeof setTimeout> | null>(null);

  const tocar = (v: Vez) => {
    if (v.iguais) { const a = vozDe(v.par[0]), b = v.par[1].vozes.includes(a) ? a : undefined; tocarLado(v.par[0], a, () => { if (vivo.current) t.current = setTimeout(() => tocarLado(v.par[1], b), 250); }); return; }
    const l = v.par[v.certa]; voz.current = vozDe(l); tocarLado(l, voz.current);
  };
  const proxima = (antes?: Vez) => { if (!treino) return; const v = sortear(treino, todos, antes); setResp(null); setVez(v); tocar(v); };
  useEffect(() => { vivo.current = true; if (!treino) { onFim(); return; } const p = setTimeout(() => proxima(), 400); return () => { vivo.current = false; clearTimeout(p); if (t.current) clearTimeout(t.current); pararFala(); }; }, []);
  useEffect(() => { if (acabou) aoAcabar?.(); }, [acabou]);
  useEffect(() => { if (acabou || !treino) return; const i = setInterval(() => setResta(r => Math.max(0, r - 1)), 1000); return () => clearInterval(i); }, [acabou]);
  if (!treino) return null;

  function responder(k: number) {
    if (!vez || resp !== null) return;
    const ok = k === vez.certa;
    setResp(k); setPlacar(p => ({ ok: p.ok + (ok ? 1 : 0), n: p.n + 1 }));
    mudar(e => { const x = e.ouvido[treino!.id] ?? { ok: 0, n: 0 }; return { ...e, ouvido: { ...e.ouvido, [treino!.id]: { ok: x.ok + (ok ? 1 : 0), n: x.n + 1 } } }; });
    Haptics.notificationAsync(ok ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {});
    if (ok) t.current = setTimeout(seguir, 650);
    else if (!vez.iguais) { const [a, b] = vez.par; t.current = setTimeout(() => tocarLado(a, undefined, () => { if (vivo.current) t.current = setTimeout(() => tocarLado(b), 350); }), 300); }
  }
  function seguir() { if (t.current) clearTimeout(t.current); if (resta <= 0) { pararFala(); setAcabou(true); return; } proxima(vez ?? undefined); }

  if (acabou) {
    return (
      <Quadro sair={sair} fechar titulo={`Ouvido ${jeito().nome}`} rodape={<Botao titulo={dentroDaLicao ? 'Ir pra lição' : 'Terminar'} onPress={onFim} />}>
        <View style={{ alignItems: 'center', gap: 14, paddingTop: 40 }}>
          <Gota tam={120} humor="feliz" />
          <T v="titulo" style={{ textAlign: 'center' }}>{placar.ok} de {placar.n}</T>
          <T style={{ color: cor.mudo, textAlign: 'center' }}>{treino.titulo}. {treino.dica}</T>
        </View>
      </Quadro>
    );
  }
  const errou = resp !== null && vez && resp !== vez.certa;
  const op = (l: string, sub: string, k: number, som?: Lado) => (
    <Cartao key={k} rotulo={comAcento(l)} estado={resp === null || !vez ? undefined : k === vez.certa ? 'certo' : k === resp ? 'errado' : undefined} onPress={resp === null ? () => responder(k) : som ? () => tocarLado(som) : undefined} style={{ minHeight: 92, alignItems: 'center' }}>
      <T style={{ fontFamily: fonte.b, fontSize: vez?.iguais ? 20 : 28, lineHeight: vez?.iguais ? 28 : 40, textAlign: 'center' }}>{comAcento(l)}</T>
      {sub ? <T v="mini" style={{ textAlign: 'center' }}>{sub}</T> : null}
    </Cartao>
  );
  return (
    <Quadro
      sair={sair} fechar progresso={1 - resta / segundos}
      direita={<T style={{ fontFamily: fonte.b, fontSize: 16, color: cor.mudo, minWidth: 30, textAlign: 'right' }}>{resta}s</T>}
      rodape={errou ? <Botao titulo="Próximo" onPress={seguir} /> : dentroDaLicao ? (
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Botao tipo="secundario" titulo="Pular" onPress={onFim} style={{ flex: 1 }} />
          <Botao tipo="secundario" titulo="Pular hoje" onPress={() => { mudar(e => ({ ...e, ajustes: { ...e.ajustes, ouvidoPulado: new Date().toDateString() } })); onFim(); }} style={{ flex: 1 }} />
        </View>
      ) : undefined}
    >
      <T v="mini" style={{ color: cor.destaque, fontFamily: fonte.s, marginBottom: 6 }}>Ouvido {jeito().nome}</T>
      <T v="sub" style={{ fontFamily: fonte.b, fontSize: 22, marginBottom: 6 }}>{vez?.iguais ? 'As duas soam iguais?' : 'Qual você ouviu?'}</T>
      <T tela v="mini" style={{ marginBottom: 22 }}>{treino.titulo}{treino.de ? `, na voz de ${comAcento(treino.de)}` : ''}</T>
      <View style={{ alignItems: 'center', marginBottom: 26 }}>
        <Som rot="Ouvir de novo" tam={112} onPress={() => vez && (vez.iguais ? tocar(vez) : tocarLado(vez.par[vez.certa], voz.current))} />
      </View>
      {vez ? (
        <View style={{ gap: 12 }}>
          {vez.iguais ? <>
            {op('Soam iguais', '', 0)}{op('Soam diferentes', '', 1)}
            {resp !== null ? <T style={{ textAlign: 'center', color: cor.mudo }}>{comAcento(`${vez.par[0].ru} (${vez.par[0].pt}), ${vez.par[1].ru} (${vez.par[1].pt})`)}</T> : null}
          </> : vez.par.map((l, k) => op(l.ru, l.pt, k, l))}
        </View>
      ) : null}
      {errou ? <T style={{ marginTop: 18, color: cor.mudo, textAlign: 'center' }}>{treino.dica}{vez?.iguais ? '' : ' Toque nas duas pra comparar.'}</T> : null}
    </Quadro>
  );
}
/** Dá pra treinar agora? Só depois das primeiras letras e se a pessoa não pulou hoje. */
export const temOuvido = (e: Estado) => e.ajustes.ouvidoPulado !== new Date().toDateString() && Object.keys(e.feitas).filter(daLingua).length >= 2 && treinos(e).length > 0;

export function TelaOuvido() {
  const { voltar } = useNav(), { fazer } = useEstado();
  return <TreinoOuvido sair={voltar} onFim={voltar} aoAcabar={() => fazer('ouvido')} />;
}
export { acharClipe };
