// Câmera: a pessoa aponta pra uma coisa de verdade e o app diz o nome em russo. Tudo acontece dentro do celular.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Image, Linking, ScrollView, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Flashlight, FlashlightOff, Images, Lightbulb, Trash2 } from 'lucide-react-native';
import { apagarFoto, fotoDe, guardarFoto } from '../album';
import { cacas, coisas, GRUPOS, MEU, QUE, type Caca, type Coisa } from '../conteudo/camera';
import { curso } from '../curso';
import { ingles, jeito } from '../lingua';
import { COR_EN, COR_RU, coresDe, temCor, type Cor } from '../motor/cores';
import { aberta } from '../motor/progresso';
import { comAcento, embaralhar, semAcento } from '../motor/texto';
import { useNav } from '../nav';
import { olhar, prepararOlho, soltarOlho, temOlho, type Visto } from '../olho';
import { useEstado, type Estado } from '../store';
import { cor, fonte, raio, peca } from '../theme';
import { desenho } from '../ui/desenhos';
import { Abertura } from '../ui/Balao';
import { Som } from '../ui/Som';
import { Botao } from '../ui/Botao';
import { Fim } from '../ui/Fim';
import { Gota } from '../ui/Gota';
import { Quadro, TOM } from '../ui/Quadro';
import { Ru } from '../ui/Ru';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';
import { falar, pararFala } from '../voz';
import { BotaoSom, Cartao } from '../exercicios/comum';
import { Lista } from './Lista';
import { Redondo } from '../ui/Redondo';

const chaveCam = (c: Coisa) => `cam:${semAcento(c.ru)}`;
const achadas = (e: Estado) => coisas().filter(c => e.feito[chaveCam(c)]);
/** O cartão de revisão da palavra, se ela é de uma unidade que a pessoa já abriu. */
const cartaoDe = (e: Estado, c: Coisa) => { for (const u of curso) { if (!aberta(e, u.id)) return; const i = u.palavras.findIndex(p => p.ru.toLowerCase() === c.ru.toLowerCase()); if (i >= 0) return `${u.id}:p${i}`; } };
const servePra = (k: Caca, c: Coisa) => !!k.cor || ((k.palavras.includes(c.ru) || k.grupos.includes(c.grupo)) && !k.fora.includes(c.ru));
/** Pro russo azul-claro é outra cor. Pro inglês é tudo blue. */
const corServe = (pontos: number[], c: Cor) => temCor(pontos, c) || (ingles() && c === 'azul' && temCor(pontos, 'azul-claro'));
const vibra = (ok: boolean) => Haptics.notificationAsync(ok ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {});

type Achado = { c: Coisa; foto: string };
type Onde = null | { t: 'livre' } | { t: 'caca'; k: Caca } | { t: 'album' } | { t: 'rever' };

export function TelaCamera() {
  const { estado } = useEstado(), { voltar } = useNav(), [onde, setOnde] = useState<Onde>(null), fim = () => setOnde(null);
  if (onde?.t === 'livre') return <Visor sair={fim} album={() => setOnde({ t: 'album' })} />;
  if (onde?.t === 'caca') return <FazCaca k={onde.k} sair={fim} />;
  if (onde?.t === 'album') return <Album sair={fim} rever={() => setOnde({ t: 'rever' })} />;
  const minhas = achadas(estado).reverse();
  if (onde?.t === 'rever') return <Rever itens={embaralhar(minhas).slice(0, 8).map(c => ({ c, foto: fotoDe(c.ru) ?? '' }))} sair={fim} />;
  return (
    <Quadro titulo="Câmera" sair={voltar} guarda>
      <Abertura>Aponte pra uma coisa e ouça o nome dela em {jeito().nome}. A foto não sai do celular.</Abertura>
      <Botao titulo="Apontar a câmera" onPress={() => setOnde({ t: 'livre' })} />
      <View style={{ marginTop: 24, marginBottom: 24, gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4 }}>
          <T v="rotulo" style={{ color: cor.mudo }}>Suas coisas</T>
          {minhas.length ? <Pressable accessibilityRole="button" hitSlop={12} onPress={() => setOnde({ t: 'album' })}><T v="rotulo" style={{ color: cor.destaque }}>{`Ver ${minhas.length === 1 ? 'a única' : `as ${minhas.length}`}`}</T></Pressable> : null}
        </View>
        {minhas.length ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ gap: 10, paddingHorizontal: 20 }}>
            {minhas.slice(0, 12).map(c => <Miniatura key={c.ru} c={c} tam={92} abrir={() => falar(c.ru)} />)}
          </ScrollView>
        ) : <T style={{ color: cor.mudo, paddingHorizontal: 4 }}>O que você achar aparece aqui, com a sua foto.</T>}
        {minhas.length >= 4 ? <Botao tipo="secundario" titulo="Rever com as suas fotos" onPress={() => setOnde({ t: 'rever' })} /> : null}
      </View>
      <Lista titulo="Caça ao tesouro" itens={cacas().map(k => ({ id: k.id, nome: desenho('caca', k.id), desde: k.desde, titulo: k.ru, sub: k.pt, traducao: true, feito: !!estado.feito[`caca:${k.id}`], abrir: () => setOnde({ t: 'caca', k }) }))} />
    </Quadro>
  );
}

function Miniatura({ c, tam, abrir }: { c: Coisa; tam: number; abrir: () => void }) {
  const f = fotoDe(c.ru);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${comAcento(c.ru)}, ${c.pt}`} onPress={abrir} style={({ pressed }) => ({ width: tam, gap: 6, opacity: pressed ? 0.8 : 1 })}>
      {f ? <Image source={{ uri: f }} style={{ width: tam, height: tam, borderRadius: raio.m, backgroundColor: cor.cartao }} /> : <View style={{ width: tam, height: tam, ...peca({ raio: raio.m }), alignItems: 'center', justifyContent: 'center', padding: 6 }}><T tela={false} v="mini" style={{ textAlign: 'center' }}>{c.pt}</T></View>}
      <T numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={{ fontFamily: fonte.s, fontSize: 14, lineHeight: 19, textAlign: 'center' }}>{comAcento(c.ru)}</T>
    </Pressable>
  );
}

/** Cantos do quadrado que marca o que vai ser reconhecido. */
function Cantos({ lado, x, y }: { lado: number; x: number; y: number }) {
  const l = lado, c = l * 0.16, r = 16, p = 2;
  const canto = (a: number, b: number, dx: number, dy: number) => `M${a} ${b + dy * (c + r)} V${b + dy * r} Q${a} ${b} ${a + dx * r} ${b} H${a + dx * (c + r)}`;
  return <Svg pointerEvents="none" width={l} height={l} style={{ position: 'absolute', left: x - l / 2, top: y - l / 2 }}><Path d={[canto(p, p, 1, 1), canto(l - p, p, -1, 1), canto(p, l - p, 1, -1), canto(l - p, l - p, -1, -1)].join(' ')} stroke={cor.marca} strokeWidth={3.5} strokeLinecap="round" fill="none" /></Svg>;
}

const PARTE = 0.8;
type Fase =
  | { f: 'mira' } | { f: 'tirando' } | { f: 'olhando'; foto: string }
  | { f: 'opcoes'; foto: string; visto: Visto; cores: number[] } | { f: 'nada'; foto: string; visto: Visto; cores: number[] }
  | { f: 'achou'; foto: string; c: Coisa; cores: number[] };

function Visor({ sair, album, caca, ja = [], aoAchar }: { sair: () => void; album?: () => void; caca?: Caca; ja?: Achado[]; aoAchar?: (a: Achado) => void }) {
  const { width, height } = useWindowDimensions(), { estado, registrar, mudar } = useEstado();
  const alt = Math.min((width - 32) * (4 / 3), Math.max(300, height - 330)), larg = alt * 0.75;
  const [perm, pedir] = useCameraPermissions(), cam = useRef<CameraView>(null), [pronta, setPronta] = useState(false), [luz, setLuz] = useState(false);
  const [fase, setFase] = useState<Fase>({ f: 'mira' }), [foco, setFoco] = useState({ x: 0.5, y: 0.5 }), [falhou, setFalhou] = useState(''), [dica, setDica] = useState(false), [escolha, setEscolha] = useState<string | null>(null);
  const viva = useRef(true);
  useEffect(() => { prepararOlho(); return () => { viva.current = false; soltarOlho(); pararFala(); }; }, []);
  useEffect(() => { if (caca) { const t = setTimeout(() => falar(caca.ru, { quem: 'gota' }), 500); return () => clearTimeout(t); } }, []);

  const tirar = async (x = 0.5, y = 0.5) => {
    if (fase.f !== 'mira' || !pronta || !cam.current) return;
    setFoco({ x, y }); setFalhou(''); setDica(false); pararFala(); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    try {
      setFase({ f: 'tirando' });
      // câmera que trava não pode deixar a pessoa olhando pra um botão parado
      const p = await Promise.race([cam.current.takePictureAsync({ quality: 0.8, skipProcessing: true, shutterSound: false }), new Promise<never>((_, nao) => setTimeout(() => nao(new Error('a câmera demorou')), 12000))]);
      if (!viva.current) return;
      setFase({ f: 'olhando', foto: p.uri });
      const r = await olhar(p.uri, x, y, PARTE);
      if (!viva.current) return;
      if (r.visto.estado === 'certeza') achou(r.visto.coisas[0], r.foto, r.cores); else { setFase({ f: r.visto.estado === 'nada' ? 'nada' : 'opcoes', foto: r.foto, visto: r.visto, cores: r.cores }); if (r.visto.estado === 'nada') vibra(false); }
    } catch { if (viva.current) { setFalhou('A foto não abriu. Tente de novo.'); setFase({ f: 'mira' }); } }
  };
  const achou = (c: Coisa, foto: string, cores: number[]) => { setEscolha(null); setFase({ f: 'achou', c, foto, cores }); vibra(!caca || serve(c, cores)); setTimeout(() => falar(c.ru), 250); };
  const repetida = (c: Coisa) => ja.some(a => a.c.ru === c.ru);
  const serve = (c: Coisa, cores: number[]) => !!caca && servePra(caca, c) && !repetida(c) && (!caca.cor || corServe(cores, caca.cor as Cor));
  const mirar = () => { pararFala(); setFoco({ x: 0.5, y: 0.5 }); setFase({ f: 'mira' }); };
  const guardar = async (c: Coisa, foto: string) => {
    const onde = await guardarFoto(c.ru, foto), id = cartaoDe(estado, c);
    mudar(e => ({ ...e, feito: { ...e.feito, [chaveCam(c)]: (e.feito[chaveCam(c)] ?? 0) + 1 } }));
    if (id) registrar([{ id, nota: 4 }]);
    return onde ?? foto;
  };

  const titulo = caca ? undefined : 'Câmera', progresso = caca ? ja.length / caca.n : undefined;
  if (!temOlho()) return <Aviso sair={sair} titulo="Só no celular" texto="O reconhecimento das coisas roda dentro do app instalado no Android. Aqui na prévia do navegador ele não existe." />;
  if (!perm) return <Quadro titulo={titulo} sair={sair} fechar><View /></Quadro>;
  if (!perm.granted) return <Aviso sair={sair} titulo="O app precisa da câmera" texto="Ela só liga nesta tela. A foto é reconhecida dentro do celular e não vai pra internet." botao={perm.canAskAgain ? 'Permitir a câmera' : 'Abrir os ajustes'} acao={() => (perm.canAskAgain ? pedir() : Linking.openSettings())} />;

  const c = fase.f === 'achou' ? fase.c : null, serviu = fase.f === 'achou' && serve(fase.c, fase.cores), treino = c && (!caca || (serviu && caca.cor)) ? perguntaDe(estado, c, caca?.cor as Cor | undefined) : null;
  const certo = !!treino && escolha === treino.certa;
  const responder = (f: string) => { if (escolha || !treino) return; setEscolha(f); vibra(f === treino.certa); setTimeout(() => { const [a, b] = treino.dizer; falar(a, b ? { aoFim: () => falar(b) } : {}); }, 300); };
  const seguir = async () => { if (fase.f !== 'achou') return; const { foto, c: k } = fase; if (caca && !serviu) { mirar(); return; } const f = await guardar(k, foto); if (aoAchar) aoAchar({ c: k, foto: f }); if (viva.current) mirar(); };

  const rodape = fase.f === 'mira' ? (
    <View style={{ gap: 8 }}>
      {falhou || dica ? <T tela v="mini" style={{ textAlign: 'center', color: falhou ? cor.errado : cor.texto }}>{falhou || `Procure, por exemplo: ${sugestoes(caca!, ja).map(comAcento).join(', ')}`}</T> : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14 }}>
        <Acao rot={luz ? 'Apagar a luz' : 'Acender a luz'} I={luz ? Flashlight : FlashlightOff} ligado={luz} onPress={() => setLuz(v => !v)} />
        <Pressable accessibilityRole="button" accessibilityLabel="Reconhecer o que está no quadro" accessibilityState={{ disabled: !pronta }} disabled={!pronta} onPress={() => tirar()} style={({ pressed }) => ({ width: 76, height: 76, borderRadius: 38, borderWidth: 4, borderColor: cor.marca, padding: 5, opacity: pronta ? 1 : 0.4, transform: [{ scale: pressed ? 0.94 : 1 }] })}><View style={{ flex: 1, borderRadius: 33, backgroundColor: cor.marca }} /></Pressable>
        {caca ? (caca.cor ? <View style={{ width: 52 }} /> : <Acao rot="Dica" I={Lightbulb} ligado={dica} onPress={() => setDica(v => !v)} />) : <Acao rot="Suas coisas" I={Images} onPress={() => album?.()} />}
      </View>
    </View>
  ) : fase.f === 'tirando' || fase.f === 'olhando' ? (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, height: 76 }}><ActivityIndicator color={cor.destaque} /><T style={{ color: cor.mudo }}>Olhando</T></View>
  ) : fase.f === 'nada' ? (
    <View style={{ gap: 12 }}>
      <View style={{ gap: 2 }}><T v="sub">Não reconheci</T><T style={{ color: cor.mudo }}>{caca?.cor && corServe(fase.cores, caca.cor as Cor) ? 'A cor está certa, mas não sei o nome dessa coisa. Tente outra.' : 'Chegue mais perto, com luz, e deixe só uma coisa no quadro. Tem coisa que ainda não sei o nome.'}</T></View>
      <Botao titulo="Tentar de novo" onPress={mirar} />
    </View>
  ) : fase.f === 'opcoes' ? (
    <View style={{ gap: 10 }}>
      <T v="sub">É um destes?</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {fase.visto.coisas.map(o => <Cartao key={o.ru} rotulo={`${comAcento(o.ru)}, ${o.pt}`} onPress={() => achou(o, fase.foto, fase.cores)} style={{ width: '48.6%', paddingVertical: 10, paddingHorizontal: 12 }}><T numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: fonte.s, fontSize: 18, lineHeight: 24 }}>{comAcento(o.ru)}</T><T tela={false} v="mini" numberOfLines={1}>{o.pt}</T></Cartao>)}
      </View>
      <Botao tipo="secundario" titulo="Nenhum destes" onPress={mirar} />
    </View>
  ) : (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <BotaoSom texto={fase.c.ru} tam={54} />
        <View style={{ flex: 1 }}><Ru texto={escolha && treino ? treino.frase : fase.c.ru} tam={26} peso="b" cores="cheia" /><T tela={false} style={{ color: cor.mudo }}>{fase.c.pt}</T></View>
        <BotaoSom texto={fase.c.ru} tam={46} lento />
      </View>
      {caca && !serviu ? <T>{porqueNao(caca, fase.c, repetida(fase.c), fase.cores)}</T> : null}
      {treino ? (
        <View style={{ gap: 8 }}>
          <T v="mini" style={{ color: escolha ? (certo ? cor.certo : cor.errado) : cor.mudo }}>{!escolha ? treino.titulo : certo ? treino.isso : treino.porque(escolha)}</T>
          <View style={{ flexDirection: 'row', gap: 6 }}>{treino.ops.map(o => <Cartao key={o} rotulo={comAcento(o)} estado={escolha ? (o === treino.certa ? 'certo' : o === escolha ? 'errado' : 'apagado') : undefined} onPress={escolha ? undefined : () => responder(o)} style={{ flex: 1, paddingHorizontal: 4, paddingVertical: 10, minHeight: 48, alignItems: 'center' }}><T numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: fonte.s, fontSize: 17, lineHeight: 23 }}>{comAcento(o)}</T></Cartao>)}</View>
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Botao tipo="secundario" titulo="Não é isso" style={{ flex: 1, paddingHorizontal: 10 }} onPress={mirar} />
        <Botao tipo={caca ? (serviu ? 'certo' : 'errado') : 'principal'} titulo={caca ? (serviu ? 'Guardar' : 'Procurar outra') : 'Guardar'} desativado={serviu && !!caca?.cor && !!treino && !escolha} style={{ flex: 1.4, paddingHorizontal: 10 }} onPress={seguir} />
      </View>
    </View>
  );
  const parada = fase.f === 'mira' || fase.f === 'tirando' ? null : fase.foto;
  return (
    <Quadro titulo={titulo} sair={sair} fechar progresso={progresso} semMargem rodape={rodape} tomRodape={fase.f === 'achou' && caca ? (serviu ? TOM.certo : TOM.errado) : undefined}>
      <View style={{ paddingHorizontal: 16, gap: 12, alignItems: 'center' }}>
        {caca ? (
          <View style={{ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Som rot="Ouvir o pedido" tam={48} onPress={() => falar(caca.ru, { quem: 'gota' })} />
            <View style={{ flex: 1 }}><Ru texto={caca.ru} tam={18} /></View>
            {caca.n > 1 ? <T style={{ fontFamily: fonte.b, fontSize: 18, color: cor.destaque }}>{`${ja.length} de ${caca.n}`}</T> : null}
          </View>
        ) : null}
        <View style={{ width: larg, height: alt, borderRadius: raio.g, overflow: 'hidden', backgroundColor: cor.fundo2 }}>
          <CameraView ref={cam} style={{ width: larg, height: alt }} facing="back" ratio="4:3" animateShutter={false} enableTorch={luz && (fase.f === 'mira' || fase.f === 'tirando')} onCameraReady={() => setPronta(true)} onMountError={() => setFalhou('A câmera não abriu. Feche outro app que esteja usando ela.')} />
          {parada ? <Image source={{ uri: parada }} resizeMode="cover" style={{ position: 'absolute', left: 0, top: 0, width: larg, height: alt }} /> : null}
          {fase.f === 'mira' ? <Pressable accessibilityLabel="Toque na coisa que você quer saber o nome" onPress={e => { const n = e.nativeEvent as any, x = (n.locationX ?? n.offsetX) / larg, y = (n.locationY ?? n.offsetY) / alt; tirar(Number.isFinite(x) ? x : 0.5, Number.isFinite(y) ? y : 0.5); }} style={{ position: 'absolute', left: 0, top: 0, width: larg, height: alt }} /> : null}
          {fase.f === 'mira' || fase.f === 'tirando' || fase.f === 'olhando' ? <Cantos lado={larg * PARTE} x={limite(foco.x, larg) * larg} y={limite(foco.y, alt, larg) * alt} /> : null}
        </View>
        {fase.f === 'mira' ? <T v="mini" style={{ textAlign: 'center' }}>Uma coisa de cada vez dentro do quadro</T> : null}
      </View>
    </Quadro>
  );
}
/** O quadrado nunca sai da foto, igual ao recorte que o celular faz. */
const limite = (v: number, total: number, larg = total) => { const m = (larg * PARTE) / 2 / total; return Math.min(1 - m, Math.max(m, v)); };
const Acao = ({ rot, I, onPress, ligado }: { rot: string; I: any; onPress: () => void; ligado?: boolean }) => <Redondo rot={rot} tipo={ligado ? 'ligado' : 'claro'} onPress={onPress}><I size={24} color={ligado ? cor.destaque : cor.texto} strokeWidth={2.4} /></Redondo>;
const Aviso = ({ sair, titulo, texto, botao, acao }: { sair: () => void; titulo: string; texto: string; botao?: string; acao?: () => void }) => <Quadro titulo="Câmera" sair={sair} fechar rodape={<Botao titulo={botao ?? 'Voltar'} onPress={acao ?? sair} />}><View style={{ alignItems: 'center', gap: 14, paddingTop: 60 }}><Gota tam={120} /><T v="sub" style={{ textAlign: 'center' }}>{titulo}</T><T style={{ color: cor.mudo, textAlign: 'center' }}>{texto}</T></View></Quadro>;

function sugestoes(k: Caca, ja: Achado[]) { const tem = ja.map(a => a.c.ru); return coisas().filter(c => servePra(k, c) && !tem.includes(c.ru)).slice(0, 4).map(c => c.ru); }
const COMO: Record<string, string> = { vermelho: 'vermelho', azul: 'azul', verde: 'verde', 'azul-claro': 'azul-claro', amarelo: 'amarelo', laranja: 'laranja', rosa: 'rosa', roxo: 'roxo', marrom: 'marrom', preto: 'preto', branco: 'branco', cinza: 'cinza' };
function porqueNao(k: Caca, c: Coisa, repetida: boolean, pontos: number[]) {
  if (repetida) return 'Essa você já achou. Procure outra coisa.';
  if (k.cor) {
    const cs = Object.entries(coresDe(pontos)).sort((a, b) => b[1] - a[1]), viu = cs[0]?.[0] ?? 'cinza';
    if (!ingles() && k.cor === 'azul' && temCor(pontos, 'azul-claro')) return `Quase. Em russo azul-claro é outra cor, «${comAcento('голубо`й')}». Ela pediu «${comAcento('си`ний')}», azul escuro.`;
    return `A cor mais forte aqui é ${COMO[viu]}. Ela pediu ${k.cor}.`;
  }
  // pedido de grupo inteiro: diz de que grupo a coisa é. Pedido de lista: repete o que ela quer.
  return k.palavras.length || k.fora.includes(c.ru) || k.grupos.length > 2 ? `Isso não entra. O pedido foi: ${k.pt[0].toLowerCase()}${k.pt.slice(1)}` : `Isso é de «${GRUPOS[c.grupo]}». Ela pediu coisas de «${k.grupos.map(g => GRUPOS[g]).join('» ou «')}».`;
}
/** Depois do nome, uma pergunta curta com o que ele tem de difícil: o final no russo, a palavrinha da frente ou a ordem no inglês. */
type Treino = { titulo: string; ops: string[]; certa: string; frase: string; dizer: string[]; isso: string; porque: (escolhida: string) => string };
function perguntaDe(e: Estado, c: Coisa, daCor?: Cor): Treino | null {
  const dela = comAcento(c.ru);
  if (ingles()) {
    if (daCor) {
      const k = COR_EN[daCor]!, certa = `${k} ${c.ru}`;
      return { titulo: 'Agora a cor. Qual está na ordem certa?', ops: [...(c.ru.length % 2 ? [certa, `${c.ru} ${k}`] : [`${c.ru} ${k}`, certa]), ...(c.plural ? [`${k}s ${c.ru}`] : [])], certa, frase: certa, dizer: [certa], isso: 'Isso! A cor vem antes da coisa.', porque: o => (o.startsWith(`${k}s `) ? `Em inglês a cor nunca vai pro plural: «${certa}».` : `Em inglês a cor vem antes da coisa: «${certa}».`) };
    }
    const conta = c.art === 'a' || c.art === 'an';
    if (!aberta(e, conta ? 'e-a1u5' : 'e-a1u11')) return null;
    return {
      titulo: 'Qual palavrinha vai na frente?', ops: aberta(e, 'e-a1u11') ? ['a', 'an', 'some', 'the'] : ['a', 'an'], certa: c.art!, frase: c.frase, dizer: [c.frase],
      isso: { a: 'Isso! É uma só, e a palavra começa com som de consoante.', an: 'Isso! A palavra começa com som de vogal.', some: c.plural ? 'Isso! São várias.' : 'Isso! Em inglês isso não se conta.', the: 'Isso! Só existe um.' }[c.art!],
      porque: o => {
        if (c.art === 'the') return `Só existe um, então todo mundo sabe qual é: «the ${dela}».`;
        if (c.art === 'some') return c.plural ? `«${dela}» está no plural, e a/an é só pra uma coisa: «some ${dela}».` : `Em inglês isso não se conta, então «a ${dela}» não existe: «some ${dela}».`;
        if (o === 'the') return `«The» é pra quando a outra pessoa já sabe qual é. Aqui você está mostrando agora: «${c.art} ${dela}».`;
        return c.art === 'an' ? `«${dela}» começa com som de vogal: «an ${dela}».` : `É uma só, e «${dela}» começa com som de consoante: «a ${dela}».`;
      },
    };
  }
  if (!daCor && !aberta(e, c.dono ? 'a1u3' : 'a1u10')) return null;
  // o final que a palavra pede: «моя` ча`шка», «кака`я соба`ка», «кра`сная ча`шка»
  const finais = daCor ? COR_RU[daCor]! : c.dono ? MEU : QUE, certa = finais[c.gen];
  return { titulo: daCor ? 'Agora a cor. Qual final combina?' : c.dono ? 'É seu? Escolha o «meu» que combina' : 'Que bonito! Escolha o «que» que combina', ops: (['m', 'f', 'n', 'p'] as const).map(g => finais[g]), certa, frase: daCor ? `${certa} ${c.ru}` : c.frase, dizer: daCor ? [certa, c.ru] : [c.frase], isso: 'Isso! O final copia a palavra.', porque: () => porqueFinal(c, certa) };
}
const PQ: Record<string, string> = { m: 'termina em consoante e é masculina', f: 'é feminina', n: 'é neutra', p: 'está no plural' };
const porqueFinal = (c: Coisa, certo: string) => { const ult = semAcento(c.ru).slice(-1); return `«${comAcento(c.ru)}» ${c.gen === 'f' && 'ая'.includes(ult) ? `termina em -${ult}, feminina` : c.gen === 'n' && 'оеё'.includes(ult) ? `termina em -${ult}, neutra` : c.gen === 'm' && !/[бвгджзйклмнпрстфхцчшщ]/.test(ult) ? 'é masculina' : PQ[c.gen]}. Por isso «${comAcento(certo)}».`; };

function FazCaca({ k, sair }: { k: Caca; sair: () => void }) {
  const { fazer } = useEstado(), [ja, setJa] = useState<Achado[]>([]), [rever, setRever] = useState(false);
  const achou = ja.length >= k.n;
  useEffect(() => { if (achou) fazer(`caca:${k.id}`); }, [achou]);
  if (!achou) return <Visor key={ja.length} caca={k} ja={ja} sair={sair} aoAchar={a => setJa(l => [...l, a])} />;
  if (rever) return <Rever itens={ja} sair={sair} />;
  return (
    <Quadro titulo="Caça ao tesouro" sair={sair} fechar rodape={<Botao titulo={ja.length > 1 ? 'Rever o que achei' : 'Terminar'} onPress={() => (ja.length > 1 ? setRever(true) : sair())} />}>
      <View style={{ alignItems: 'center', gap: 10, marginBottom: 22 }}><Gota tam={110} humor="feliz" /><T v="titulo">{k.n > 1 ? 'Achou tudo' : 'Achou'}</T><Ru texto={k.ru} tam={18} centro /></View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, justifyContent: 'center' }}>{ja.map(a => <Miniatura key={a.c.ru} c={a.c} tam={100} abrir={() => falar(a.c.ru)} />)}</View>
    </Quadro>
  );
}

/** Revisão com as fotos da própria pessoa: vê a foto e escolhe a palavra, ou ouve a palavra e escolhe a foto. */
function Rever({ itens, sair }: { itens: Achado[]; sair: () => void }) {
  const { estado, registrar } = useEstado(), { width } = useWindowDimensions(), [i, setI] = useState(0), [sel, setSel] = useState<string | null>(null);
  const comFoto = itens.filter(a => a.foto).length;
  const rodadas = useMemo(() => itens.map((a, n) => {
    const outras = embaralhar(itens.filter(x => x !== a)), doGrupo = embaralhar(coisas().filter(c => c.grupo === a.c.grupo && !itens.some(x => x.c.ru === c.ru)));
    const ouvir = n % 2 === 1 && comFoto >= 4 && !!a.foto, ops = ouvir ? embaralhar([a, ...outras.filter(x => x.foto).slice(0, 3)]) : embaralhar([a, ...[...outras.map(x => x.c), ...doGrupo].slice(0, 3).map(c => ({ c, foto: '' }))]);
    return { a, ouvir, ops };
  }), []);
  const r = rodadas[i];
  useEffect(() => { if (r?.ouvir) { const t = setTimeout(() => falar(r.a.c.ru), 350); return () => clearTimeout(t); } }, [i]);
  useEffect(() => () => pararFala(), []);
  if (!r) return <Fim quadro="Suas coisas" texto="Agora, quando você olhar pra essas coisas de verdade, tente lembrar o nome antes do português." sair={sair} />;
  const certa = r.a.c.ru, acertou = sel === certa, lado = Math.min(width - 40, 300), q = (Math.min(width - 40, 420) - 12) / 2;
  const tocar = (ru: string) => { if (sel) return; setSel(ru); vibra(ru === certa); const id = cartaoDe(estado, r.a.c); if (id) registrar([{ id, nota: ru === certa ? 4 : 1 }]); setTimeout(() => falar(certa), 250); };
  return (
    <Quadro
      sair={sair} fechar progresso={i / rodadas.length} chaveTopo={i} tomRodape={sel ? (acertou ? TOM.certo : TOM.errado) : undefined}
      rodape={sel ? <View style={{ gap: 10 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><BotaoSom texto={certa} tam={48} /><View style={{ flex: 1 }}><Ru texto={certa} tam={20} peso="s" /><T tela={false}>{r.a.c.pt}</T></View></View><Botao tipo={acertou ? 'certo' : 'errado'} titulo="Continuar" onPress={() => { setSel(null); setI(n => n + 1); }} /></View> : undefined}
    >
      <T v="sub" style={{ marginBottom: 16 }}>{r.ouvir ? 'Qual é a foto?' : 'Como se chama?'}</T>
      {r.ouvir ? <View style={{ alignItems: 'center', marginBottom: 20 }}><BotaoSom texto={certa} tam={72} /></View> : r.a.foto ? <Image source={{ uri: r.a.foto }} style={{ width: lado, height: lado, borderRadius: raio.g, alignSelf: 'center', marginBottom: 20, backgroundColor: cor.cartao }} /> : <T tela={false} v="titulo" style={{ textAlign: 'center', marginVertical: 40 }}>{r.a.c.pt}</T>}
      {r.ouvir ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>{r.ops.map(o => <Cartao key={o.c.ru} rotulo={o.c.pt} estado={sel ? (o.c.ru === certa ? 'certo' : o.c.ru === sel ? 'errado' : 'apagado') : undefined} onPress={sel ? undefined : () => tocar(o.c.ru)} style={{ padding: 6, width: q, height: q }}><Image source={{ uri: o.foto }} style={{ width: '100%', height: '100%', borderRadius: raio.p }} /></Cartao>)}</View>
      ) : (
        <View style={{ gap: 10 }}>{r.ops.map(o => <Cartao key={o.c.ru} rotulo={comAcento(o.c.ru)} estado={sel ? (o.c.ru === certa ? 'certo' : o.c.ru === sel ? 'errado' : 'apagado') : undefined} onPress={sel ? undefined : () => tocar(o.c.ru)}><T style={{ fontFamily: fonte.s, fontSize: 19 }}>{comAcento(o.c.ru)}</T></Cartao>)}</View>
      )}
    </Quadro>
  );
}

function Album({ sair, rever }: { sair: () => void; rever: () => void }) {
  const { estado } = useEstado(), { width } = useWindowDimensions(), minhas = achadas(estado), [ver, setVer] = useState<Coisa | null>(null), [, redesenha] = useState(0), tam = (width - 40 - 24) / 3;
  if (ver) {
    const f = fotoDe(ver.ru), lado = Math.min(width - 40, 360);
    return (
      <Quadro titulo="Suas coisas" sair={() => { pararFala(); setVer(null); }}>
        {f ? <Image source={{ uri: f }} style={{ width: lado, height: lado, borderRadius: raio.g, alignSelf: 'center', backgroundColor: cor.cartao }} /> : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginVertical: 22 }}>
          <BotaoSom texto={ver.ru} tam={58} /><View style={{ flex: 1 }}><Ru texto={ver.ru} tam={28} peso="b" /><T tela={false} style={{ color: cor.mudo }}>{ver.pt}</T></View><BotaoSom texto={ver.ru} tam={48} lento />
        </View>
        <View style={{ padding: 16, ...peca({ raio: raio.m }), marginBottom: 22, flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ flex: 1 }}><Ru texto={ver.frase} tam={20} cores="cheia" /></View><BotaoSom texto={ver.frase} tam={44} lento={false} /></View>
        {f ? <Pressable accessibilityRole="button" onPress={() => { apagarFoto(ver.ru); redesenha(n => n + 1); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'center', padding: 12 }}><Trash2 size={19} color={cor.errado} /><T style={{ color: cor.errado, fontFamily: fonte.s }}>Apagar esta foto</T></Pressable> : <T v="mini" style={{ textAlign: 'center' }}>Sem foto. Aponte a câmera de novo pra essa coisa e guarde.</T>}
      </Quadro>
    );
  }
  return (
    <Quadro titulo="Suas coisas" sair={sair} rodape={minhas.length >= 4 ? <Botao titulo="Rever com as suas fotos" onPress={rever} /> : undefined}>
      <Abertura>{minhas.length ? `${minhas.length} de ${coisas().length} coisas que o app reconhece. As fotos ficam só neste celular.` : 'Nada ainda. Aponte a câmera pra uma coisa e guarde.'}</Abertura>
      {Object.entries(GRUPOS).map(([g, nome]) => { const l = minhas.filter(c => c.grupo === g); return l.length ? <View key={g} style={{ marginBottom: 22, gap: 10 }}><T v="rotulo" style={{ color: cor.mudo }}>{nome}</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{l.map(c => <Miniatura key={c.ru} c={c} tam={tam} abrir={() => { falar(c.ru); setVer(c); }} />)}</View></View> : null; })}
    </Quadro>
  );
}
