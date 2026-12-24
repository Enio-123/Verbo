// Câmera: a pessoa aponta pra uma coisa de verdade e o app diz o nome em russo. Tudo acontece dentro do celular.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Image, Linking, ScrollView, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Flashlight, FlashlightOff, Images, Lightbulb, Trash2, Volume2 } from 'lucide-react-native';
import { apagarFoto, fotoDe, guardarFoto } from '../album';
import { cacas, COISAS, GRUPOS, MEU, QUE, type Caca, type Coisa } from '../conteudo/camera';
import { curso } from '../curso';
import { COR_RU, coresDe, temCor, type Cor } from '../motor/cores';
import { aberta } from '../motor/progresso';
import { comAcento, embaralhar, semAcento } from '../motor/texto';
import { useNav } from '../nav';
import { olhar, prepararOlho, soltarOlho, temOlho, type Visto } from '../olho';
import { useEstado, type Estado } from '../store';
import { cor, fonte, raio } from '../theme';
import { Botao } from '../ui/Botao';
import { Gota } from '../ui/Gota';
import { Quadro, TOM } from '../ui/Quadro';
import { Ru } from '../ui/Ru';
import { T } from '../ui/Texto';
import { Pressable } from '../ui/Toque';
import { falar, pararFala } from '../voz';
import { BotaoSom, Cartao } from '../exercicios/comum';
import { Lista } from './Lista';

const chaveCam = (c: Coisa) => `cam:${semAcento(c.ru)}`;
const achadas = (e: Estado) => COISAS.filter(c => e.feito[chaveCam(c)]);
/** O cartão de revisão da palavra, se ela é de uma unidade que a pessoa já abriu. */
const cartaoDe = (e: Estado, c: Coisa) => { for (const u of curso) { if (!aberta(e, u.id)) return; const i = u.palavras.findIndex(p => p.ru.toLowerCase() === c.ru); if (i >= 0) return `${u.id}:p${i}`; } };
const servePra = (k: Caca, c: Coisa) => !!k.cor || (k.palavras ? k.palavras.includes(c.ru) : !!k.grupos?.includes(c.grupo));
const vibra = (ok: boolean) => Haptics.notificationAsync(ok ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {});

type Achado = { c: Coisa; foto: string };
type Onde = null | { t: 'livre' } | { t: 'caca'; k: Caca } | { t: 'album' } | { t: 'rever' };

export function TelaCamera() {
  const { estado } = useEstado(), { voltar } = useNav(), [onde, setOnde] = useState<Onde>(null), fim = () => setOnde(null);
  if (onde?.t === 'livre') return <Visor sair={fim} album={() => setOnde({ t: 'album' })} />;
  if (onde?.t === 'caca') return <FazCaca k={onde.k} sair={fim} />;
  if (onde?.t === 'album') return <Album sair={fim} rever={() => setOnde({ t: 'rever' })} />;
  const minhas = achadas(estado).reverse();
  if (onde?.t === 'rever') return <Rever itens={embaralhar(minhas).slice(0, 8).map(c => ({ c, foto: fotoDe(c.ru) ?? '' }))} sair={fim} aoFim={fim} />;
  return (
    <Quadro titulo="Câmera" sair={voltar}>
      <T style={{ color: cor.mudo, marginBottom: 16 }}>Aponte pra uma coisa e ouça o nome dela em russo. A foto não sai do celular.</T>
      <Botao titulo="Apontar a câmera" onPress={() => setOnde({ t: 'livre' })} />
      <View style={{ marginTop: 24, marginBottom: 24, gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4 }}>
          <T v="rotulo" style={{ color: cor.mudo }}>Suas coisas</T>
          {minhas.length ? <Pressable accessibilityRole="button" hitSlop={12} onPress={() => setOnde({ t: 'album' })}><T v="rotulo" style={{ color: cor.ambar }}>{`Ver ${minhas.length === 1 ? 'a única' : `as ${minhas.length}`}`}</T></Pressable> : null}
        </View>
        {minhas.length ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ gap: 10, paddingHorizontal: 20 }}>
            {minhas.slice(0, 12).map(c => <Miniatura key={c.ru} c={c} tam={92} abrir={() => falar(c.ru)} />)}
          </ScrollView>
        ) : <T style={{ color: cor.mudo, paddingHorizontal: 4 }}>O que você achar aparece aqui, com a sua foto.</T>}
        {minhas.length >= 4 ? <Botao tipo="secundario" titulo="Rever com as suas fotos" onPress={() => setOnde({ t: 'rever' })} /> : null}
      </View>
      <Lista titulo="Caça ao tesouro" itens={cacas.map(k => ({ id: k.id, desde: k.desde, titulo: k.ru, sub: k.pt, traducao: true, feito: !!estado.feito[`caca:${k.id}`], abrir: () => setOnde({ t: 'caca', k }) }))} />
    </Quadro>
  );
}

function Miniatura({ c, tam, abrir }: { c: Coisa; tam: number; abrir: () => void }) {
  const f = fotoDe(c.ru);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${comAcento(c.ru)}, ${c.pt}`} onPress={abrir} style={({ pressed }) => ({ width: tam, gap: 6, opacity: pressed ? 0.8 : 1 })}>
      {f ? <Image source={{ uri: f }} style={{ width: tam, height: tam, borderRadius: raio.m, backgroundColor: cor.material }} /> : <View style={{ width: tam, height: tam, borderRadius: raio.m, backgroundColor: cor.material, borderWidth: 1, borderColor: cor.linha, alignItems: 'center', justifyContent: 'center', padding: 6 }}><T tela={false} v="mini" style={{ textAlign: 'center' }}>{c.pt}</T></View>}
      <T numberOfLines={1} style={{ fontFamily: fonte.s, fontSize: 14, lineHeight: 19, textAlign: 'center' }}>{comAcento(c.ru)}</T>
    </Pressable>
  );
}

/** Cantos do quadrado que marca o que vai ser reconhecido. */
function Cantos({ lado, x, y }: { lado: number; x: number; y: number }) {
  const l = lado, c = l * 0.16, r = 16, p = 2;
  const canto = (a: number, b: number, dx: number, dy: number) => `M${a} ${b + dy * (c + r)} V${b + dy * r} Q${a} ${b} ${a + dx * r} ${b} H${a + dx * (c + r)}`;
  return <Svg pointerEvents="none" width={l} height={l} style={{ position: 'absolute', left: x - l / 2, top: y - l / 2 }}><Path d={[canto(p, p, 1, 1), canto(l - p, p, -1, 1), canto(p, l - p, 1, -1), canto(l - p, l - p, -1, -1)].join(' ')} stroke={cor.ambar} strokeWidth={3.5} strokeLinecap="round" fill="none" /></Svg>;
}

const PARTE = 0.8;
type Fase =
  | { f: 'mira' } | { f: 'olhando'; foto: string }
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
      const p = await cam.current.takePictureAsync({ quality: 0.8, skipProcessing: true, shutterSound: false });
      if (!viva.current || !p) return;
      setFase({ f: 'olhando', foto: p.uri });
      const r = await olhar(p.uri, x, y, PARTE);
      if (!viva.current) return;
      if (r.visto.estado === 'certeza') achou(r.visto.coisas[0], r.foto, r.cores); else { setFase({ f: r.visto.estado === 'nada' ? 'nada' : 'opcoes', foto: r.foto, visto: r.visto, cores: r.cores }); if (r.visto.estado === 'nada') vibra(false); }
    } catch { if (viva.current) { setFalhou('A foto não abriu. Tente de novo.'); setFase({ f: 'mira' }); } }
  };
  const achou = (c: Coisa, foto: string, cores: number[]) => { setEscolha(null); setFase({ f: 'achou', c, foto, cores }); vibra(!caca || serve(c, cores)); setTimeout(() => falar(c.ru), 250); };
  const repetida = (c: Coisa) => ja.some(a => a.c.ru === c.ru);
  const serve = (c: Coisa, cores: number[]) => !!caca && servePra(caca, c) && !repetida(c) && (!caca.cor || temCor(cores, caca.cor as Cor));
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

  const c = fase.f === 'achou' ? fase.c : null, serviu = fase.f === 'achou' && serve(fase.c, fase.cores), casada = caca?.cor && c ? COR_RU[caca.cor as Cor]! : null;
  // o final que a palavra pede: «моя` ча`шка», «кака`я соба`ка», «кра`сная ча`шка»
  const finais = !c ? null : casada ? casada : !aberta(estado, c.dono ? 'a1u3' : 'a1u10') ? null : c.dono ? MEU : QUE, pergunta = finais && (caca ? serviu && !!casada : true) ? (casada ? 'Agora a cor. Qual final combina?' : c!.dono ? 'É seu? Escolha o «meu» que combina' : 'Que bonito! Escolha o «que» que combina') : null;
  const certo = !!c && !!finais && escolha === finais[c.gen], frase = !c || !finais ? '' : casada ? `${finais[c.gen]} ${c.ru}` : c.frase;
  const responder = (f: string) => { if (escolha || !c || !finais) return; setEscolha(f); const ok = f === finais[c.gen]; vibra(ok); setTimeout(() => (casada ? falar(finais[c.gen], { aoFim: () => falar(c.ru) }) : falar(c.frase)), 300); };
  const seguir = async () => { if (fase.f !== 'achou') return; const { foto, c: k } = fase; if (caca && !serviu) { mirar(); return; } const f = await guardar(k, foto); if (aoAchar) aoAchar({ c: k, foto: f }); if (viva.current) mirar(); };

  const rodape = fase.f === 'mira' ? (
    <View style={{ gap: 8 }}>
      {falhou || dica ? <T tela v="mini" style={{ textAlign: 'center', color: falhou ? cor.errado : cor.texto }}>{falhou || `Procure, por exemplo: ${sugestoes(caca!, ja).map(comAcento).join(', ')}`}</T> : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14 }}>
        <Redondo rot={luz ? 'Apagar a luz' : 'Acender a luz'} I={luz ? Flashlight : FlashlightOff} ligado={luz} onPress={() => setLuz(v => !v)} />
        <Pressable accessibilityRole="button" accessibilityLabel="Reconhecer o que está no quadro" accessibilityState={{ disabled: !pronta }} disabled={!pronta} onPress={() => tirar()} style={({ pressed }) => ({ width: 76, height: 76, borderRadius: 38, borderWidth: 4, borderColor: cor.ambar, padding: 5, opacity: pronta ? 1 : 0.4, transform: [{ scale: pressed ? 0.94 : 1 }] })}><View style={{ flex: 1, borderRadius: 33, backgroundColor: cor.ambar }} /></Pressable>
        {caca ? (caca.cor ? <View style={{ width: 52 }} /> : <Redondo rot="Dica" I={Lightbulb} ligado={dica} onPress={() => setDica(v => !v)} />) : <Redondo rot="Suas coisas" I={Images} onPress={() => album?.()} />}
      </View>
    </View>
  ) : fase.f === 'olhando' ? (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, height: 76 }}><ActivityIndicator color={cor.ambar} /><T style={{ color: cor.mudo }}>Olhando</T></View>
  ) : fase.f === 'nada' ? (
    <View style={{ gap: 12 }}>
      <View style={{ gap: 2 }}><T v="sub">Não reconheci</T><T style={{ color: cor.mudo }}>{caca?.cor && temCor(fase.cores, caca.cor as Cor) ? 'A cor está certa, mas não sei o nome dessa coisa. Tente outra.' : 'Chegue mais perto, com luz, e deixe só uma coisa no quadro. Tem coisa que ainda não sei o nome.'}</T></View>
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
        <View style={{ flex: 1 }}><Ru texto={escolha ? frase : fase.c.ru} tam={26} peso="b" cores="cheia" /><T tela={false} style={{ color: cor.mudo }}>{fase.c.pt}</T></View>
        <BotaoSom texto={fase.c.ru} tam={46} lento />
      </View>
      {caca && !serviu ? <T>{porqueNao(caca, fase.c, repetida(fase.c), fase.cores)}</T> : null}
      {pergunta && finais ? (
        <View style={{ gap: 8 }}>
          <T v="mini" style={{ color: escolha ? (certo ? cor.certo : cor.errado) : cor.mudo }}>{!escolha ? pergunta : certo ? 'Isso! O final copia a palavra.' : porqueFinal(fase.c, finais[fase.c.gen])}</T>
          <View style={{ flexDirection: 'row', gap: 6 }}>{(['m', 'f', 'n', 'p'] as const).map(g => <Cartao key={g} rotulo={comAcento(finais[g])} estado={escolha ? (g === fase.c.gen ? 'certo' : finais[g] === escolha ? 'errado' : 'apagado') : undefined} onPress={escolha ? undefined : () => responder(finais[g])} style={{ flex: 1, paddingHorizontal: 4, paddingVertical: 10, minHeight: 48, alignItems: 'center' }}><T numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: fonte.s, fontSize: 16 }}>{comAcento(finais[g])}</T></Cartao>)}</View>
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Botao tipo="secundario" titulo="Não é isso" style={{ flex: 1, paddingHorizontal: 10 }} onPress={mirar} />
        <Botao tipo={caca ? (serviu ? 'certo' : 'errado') : 'principal'} titulo={caca ? (serviu ? 'Guardar' : 'Procurar outra') : 'Guardar'} desativado={serviu && !!casada && !escolha} style={{ flex: 1.4, paddingHorizontal: 10 }} onPress={seguir} />
      </View>
    </View>
  );
  const parada = fase.f === 'olhando' ? fase.foto : fase.f === 'mira' ? null : fase.foto;
  return (
    <Quadro titulo={titulo} sair={sair} fechar progresso={progresso} semMargem rodape={rodape} tomRodape={fase.f === 'achou' && caca ? (serviu ? TOM.certo : TOM.errado) : undefined}>
      <View style={{ paddingHorizontal: 16, gap: 12, alignItems: 'center' }}>
        {caca ? (
          <View style={{ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Pressable accessibilityRole="button" accessibilityLabel="Ouvir o pedido" onPress={() => falar(caca.ru, { quem: 'gota' })} style={({ pressed }) => ({ width: 44, height: 44, borderRadius: 15, backgroundColor: cor.ambar, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.8 : 1 })}><Volume2 size={21} color={cor.ambarTexto} strokeWidth={2.3} /></Pressable>
            <View style={{ flex: 1 }}><Ru texto={caca.ru} tam={18} /></View>
            {caca.n > 1 ? <T style={{ fontFamily: fonte.b, fontSize: 18, color: cor.ambar }}>{`${ja.length} de ${caca.n}`}</T> : null}
          </View>
        ) : null}
        <View style={{ width: larg, height: alt, borderRadius: raio.g, overflow: 'hidden', backgroundColor: cor.fundo2 }}>
          <CameraView ref={cam} style={{ width: larg, height: alt }} facing="back" ratio="4:3" animateShutter={false} enableTorch={luz && fase.f === 'mira'} onCameraReady={() => setPronta(true)} onMountError={() => setFalhou('A câmera não abriu. Feche outro app que esteja usando ela.')} />
          {parada ? <Image source={{ uri: parada }} resizeMode="cover" style={{ position: 'absolute', left: 0, top: 0, width: larg, height: alt }} /> : null}
          {fase.f === 'mira' ? <Pressable accessibilityLabel="Toque na coisa que você quer saber o nome" onPress={e => { const n = e.nativeEvent as any, x = (n.locationX ?? n.offsetX) / larg, y = (n.locationY ?? n.offsetY) / alt; tirar(Number.isFinite(x) ? x : 0.5, Number.isFinite(y) ? y : 0.5); }} style={{ position: 'absolute', left: 0, top: 0, width: larg, height: alt }} /> : null}
          {fase.f === 'mira' || fase.f === 'olhando' ? <Cantos lado={larg * PARTE} x={limite(foco.x, larg) * larg} y={limite(foco.y, alt, larg) * alt} /> : null}
        </View>
        {fase.f === 'mira' ? <T v="mini" style={{ textAlign: 'center' }}>Uma coisa de cada vez dentro do quadro</T> : null}
      </View>
    </Quadro>
  );
}
/** O quadrado nunca sai da foto, igual ao recorte que o celular faz. */
const limite = (v: number, total: number, larg = total) => { const m = (larg * PARTE) / 2 / total; return Math.min(1 - m, Math.max(m, v)); };
const Redondo = ({ rot, I, onPress, ligado }: { rot: string; I: any; onPress: () => void; ligado?: boolean }) => <Pressable accessibilityRole="button" accessibilityLabel={rot} onPress={() => { Haptics.selectionAsync().catch(() => {}); onPress(); }} style={({ pressed }) => ({ width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: ligado ? cor.ambarEscuro : cor.materialForte, opacity: pressed ? 0.8 : 1 })}><I size={23} color={ligado ? cor.ambar : cor.texto} strokeWidth={2} /></Pressable>;
const Aviso = ({ sair, titulo, texto, botao, acao }: { sair: () => void; titulo: string; texto: string; botao?: string; acao?: () => void }) => <Quadro titulo="Câmera" sair={sair} fechar rodape={<Botao titulo={botao ?? 'Voltar'} onPress={acao ?? sair} />}><View style={{ alignItems: 'center', gap: 14, paddingTop: 60 }}><Gota tam={120} /><T v="sub" style={{ textAlign: 'center' }}>{titulo}</T><T style={{ color: cor.mudo, textAlign: 'center' }}>{texto}</T></View></Quadro>;

function sugestoes(k: Caca, ja: Achado[]) { const tem = ja.map(a => a.c.ru); return COISAS.filter(c => servePra(k, c) && !tem.includes(c.ru)).slice(0, 6).slice(0, 4).map(c => c.ru); }
const COMO: Record<string, string> = { vermelho: 'vermelho', azul: 'azul', verde: 'verde', 'azul-claro': 'azul-claro', amarelo: 'amarelo', laranja: 'laranja', rosa: 'rosa', roxo: 'roxo', marrom: 'marrom', preto: 'preto', branco: 'branco', cinza: 'cinza' };
function porqueNao(k: Caca, c: Coisa, repetida: boolean, pontos: number[]) {
  if (repetida) return 'Essa você já achou. Procure outra coisa.';
  if (k.cor) {
    const cs = Object.entries(coresDe(pontos)).sort((a, b) => b[1] - a[1]), viu = cs[0]?.[0] ?? 'cinza';
    if (k.cor === 'azul' && temCor(pontos, 'azul-claro')) return `Quase. Em russo azul-claro é outra cor, «${comAcento('голубо`й')}». Ela pediu «${comAcento('си`ний')}», azul escuro.`;
    return `A cor mais forte aqui é ${COMO[viu]}. Ela pediu ${k.cor}.`;
  }
  return k.palavras ? 'Ela pediu comida saudável pro almoço, e isso não entra.' : `Isso é de «${GRUPOS[c.grupo]}». Ela pediu coisas de «${k.grupos!.map(g => GRUPOS[g]).join('» ou «')}».`;
}
const PQ: Record<string, string> = { m: 'termina em consoante e é masculina', f: 'é feminina', n: 'é neutra', p: 'está no plural' };
const porqueFinal = (c: Coisa, certo: string) => { const ult = semAcento(c.ru).slice(-1); return `«${comAcento(c.ru)}» ${c.gen === 'f' && 'ая'.includes(ult) ? `termina em -${ult}, feminina` : c.gen === 'n' && 'оеё'.includes(ult) ? `termina em -${ult}, neutra` : c.gen === 'm' && !/[бвгджзйклмнпрстфхцчшщ]/.test(ult) ? 'é masculina' : PQ[c.gen]}. Por isso «${comAcento(certo)}».`; };

function FazCaca({ k, sair }: { k: Caca; sair: () => void }) {
  const { fazer } = useEstado(), [ja, setJa] = useState<Achado[]>([]), [rever, setRever] = useState(false);
  if (ja.length < k.n) return <Visor key={ja.length} caca={k} ja={ja} sair={sair} aoAchar={a => setJa(l => [...l, a])} />;
  const acabar = () => { fazer(`caca:${k.id}`); sair(); };
  if (rever) return <Rever itens={ja} sair={sair} aoFim={acabar} />;
  return (
    <Quadro titulo="Caça ao tesouro" sair={sair} fechar rodape={<Botao titulo={ja.length > 1 ? 'Rever o que achei' : 'Terminar'} onPress={() => (ja.length > 1 ? setRever(true) : acabar())} />}>
      <View style={{ alignItems: 'center', gap: 10, marginBottom: 22 }}><Gota tam={110} humor="feliz" /><T v="titulo">{k.n > 1 ? 'Achou tudo' : 'Achou'}</T><Ru texto={k.ru} tam={18} centro /></View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, justifyContent: 'center' }}>{ja.map(a => <Miniatura key={a.c.ru} c={a.c} tam={100} abrir={() => falar(a.c.ru)} />)}</View>
    </Quadro>
  );
}

/** Revisão com as fotos da própria pessoa: vê a foto e escolhe a palavra, ou ouve a palavra e escolhe a foto. */
function Rever({ itens, sair, aoFim }: { itens: Achado[]; sair: () => void; aoFim: () => void }) {
  const { estado, registrar } = useEstado(), { width } = useWindowDimensions(), [i, setI] = useState(0), [sel, setSel] = useState<string | null>(null);
  const comFoto = itens.filter(a => a.foto).length;
  const rodadas = useMemo(() => itens.map((a, n) => {
    const outras = embaralhar(itens.filter(x => x !== a)), doGrupo = embaralhar(COISAS.filter(c => c.grupo === a.c.grupo && !itens.some(x => x.c.ru === c.ru)));
    const ouvir = n % 2 === 1 && comFoto >= 4 && !!a.foto, ops = ouvir ? embaralhar([a, ...outras.filter(x => x.foto).slice(0, 3)]) : embaralhar([a, ...[...outras.map(x => x.c), ...doGrupo].slice(0, 3).map(c => ({ c, foto: '' }))]);
    return { a, ouvir, ops };
  }), []);
  const r = rodadas[i];
  useEffect(() => { if (r?.ouvir) { const t = setTimeout(() => falar(r.a.c.ru), 350); return () => clearTimeout(t); } }, [i]);
  useEffect(() => () => pararFala(), []);
  if (!r) return <Quadro titulo="Suas coisas" sair={sair} fechar rodape={<Botao titulo="Terminar" onPress={aoFim} />}><View style={{ alignItems: 'center', gap: 14, paddingTop: 60 }}><Gota tam={130} humor="feliz" /><T v="titulo">Pronto</T><T style={{ color: cor.mudo, textAlign: 'center' }}>Agora, quando você olhar pra essas coisas de verdade, tente lembrar o nome antes do português.</T></View></Quadro>;
  const certa = r.a.c.ru, acertou = sel === certa, lado = Math.min(width - 40, 300), q = (Math.min(width - 40, 420) - 12) / 2;
  const tocar = (ru: string) => { if (sel) return; setSel(ru); vibra(ru === certa); const id = cartaoDe(estado, r.a.c); if (id) registrar([{ id, nota: ru === certa ? 4 : 1 }]); setTimeout(() => falar(certa), 250); };
  return (
    <Quadro
      sair={sair} fechar progresso={i / rodadas.length} chaveTopo={i} tomRodape={sel ? (acertou ? TOM.certo : TOM.errado) : undefined}
      rodape={sel ? <View style={{ gap: 10 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><BotaoSom texto={certa} tam={48} /><View style={{ flex: 1 }}><T v="sub" style={{ color: acertou ? cor.certo : cor.errado }}>{comAcento(certa)}</T><T tela={false}>{r.a.c.pt}</T></View></View><Botao tipo={acertou ? 'certo' : 'errado'} titulo="Continuar" onPress={() => { setSel(null); setI(n => n + 1); }} /></View> : undefined}
    >
      <T v="sub" style={{ marginBottom: 16 }}>{r.ouvir ? 'Qual é a foto?' : 'Como se chama?'}</T>
      {r.ouvir ? <View style={{ alignItems: 'center', marginBottom: 20 }}><BotaoSom texto={certa} tam={72} /></View> : r.a.foto ? <Image source={{ uri: r.a.foto }} style={{ width: lado, height: lado, borderRadius: raio.g, alignSelf: 'center', marginBottom: 20, backgroundColor: cor.material }} /> : <T tela={false} v="titulo" style={{ textAlign: 'center', marginVertical: 40 }}>{r.a.c.pt}</T>}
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
        {f ? <Image source={{ uri: f }} style={{ width: lado, height: lado, borderRadius: raio.g, alignSelf: 'center', backgroundColor: cor.material }} /> : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginVertical: 22 }}>
          <BotaoSom texto={ver.ru} tam={58} /><View style={{ flex: 1 }}><Ru texto={ver.ru} tam={28} peso="b" /><T tela={false} style={{ color: cor.mudo }}>{ver.pt}</T></View><BotaoSom texto={ver.ru} tam={48} lento />
        </View>
        <View style={{ padding: 16, borderRadius: raio.m, backgroundColor: cor.material, borderWidth: 1, borderColor: cor.linha, marginBottom: 22, flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ flex: 1 }}><Ru texto={ver.frase} tam={20} cores="cheia" /></View><BotaoSom texto={ver.frase} tam={44} lento={false} /></View>
        {f ? <Pressable accessibilityRole="button" onPress={() => { apagarFoto(ver.ru); redesenha(n => n + 1); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'center', padding: 12 }}><Trash2 size={19} color={cor.errado} /><T style={{ color: cor.errado, fontFamily: fonte.s }}>Apagar esta foto</T></Pressable> : <T v="mini" style={{ textAlign: 'center' }}>Sem foto. Aponte a câmera de novo pra essa coisa e guarde.</T>}
      </Quadro>
    );
  }
  return (
    <Quadro titulo="Suas coisas" sair={sair} rodape={minhas.length >= 4 ? <Botao titulo="Rever com as suas fotos" onPress={rever} /> : undefined}>
      <T style={{ color: cor.mudo, marginBottom: 18 }}>{minhas.length ? `${minhas.length} de ${COISAS.length} coisas que o app reconhece. As fotos ficam só neste celular.` : 'Nada ainda. Aponte a câmera pra uma coisa e guarde.'}</T>
      {Object.entries(GRUPOS).map(([g, nome]) => { const l = minhas.filter(c => c.grupo === g); return l.length ? <View key={g} style={{ marginBottom: 22, gap: 10 }}><T v="rotulo" style={{ color: cor.mudo }}>{nome}</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{l.map(c => <Miniatura key={c.ru} c={c} tam={tam} abrir={() => { falar(c.ru); setVer(c); }} />)}</View></View> : null; })}
    </Quadro>
  );
}
