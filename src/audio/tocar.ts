// Toca um pedaço do pacote de vozes no celular. O pacote sai do APK uma vez só e fica guardado no aparelho.
import { Asset } from 'expo-asset';
import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { Directory, File, FileMode, Paths } from 'expo-file-system';
import { ARQUIVOS_VOZES, TAMANHO_VOZES, VERSAO_VOZES } from '../dados/vozes';
import type { Clipe } from './indice';

type Punho = ReturnType<File['open']>;
const abertos: (Promise<Punho> | undefined)[] = [];
const pasta = () => { const d = new Directory(Paths.document, 'vozes'); if (!d.exists) d.create({ intermediates: true, idempotent: true }); return d; };
const cortes = () => { const d = new Directory(Paths.cache, 'falas'); if (!d.exists) d.create({ intermediates: true, idempotent: true }); return d; };

async function abrir(i: number): Promise<Punho> {
  const destino = new File(pasta(), `${VERSAO_VOZES}-${i}.bin`);
  if (!destino.exists || destino.size !== TAMANHO_VOZES[i]) {
    if (destino.exists) destino.delete();
    // apaga pacotes de versões antigas do app
    for (const x of pasta().list()) if (x instanceof File && !x.name.startsWith(VERSAO_VOZES)) x.delete();
    const a = Asset.fromModule(ARQUIVOS_VOZES[i]);
    await a.downloadAsync();
    const origem = new File(a.localUri ?? a.uri);
    await origem.move(destino);
  }
  return new File(pasta(), `${VERSAO_VOZES}-${i}.bin`).open(FileMode.ReadOnly);
}
/** Deixa os pacotes prontos logo que o app abre, para a primeira fala não esperar. */
export function prepararVozes() { ARQUIVOS_VOZES.forEach((_, i) => { abertos[i] ??= abrir(i).catch(e => { abertos[i] = undefined; throw e; }); abertos[i]!.catch(() => {}); }); }

/** Corta a fala do pacote e devolve o endereço de um arquivo que qualquer tocador abre. */
export async function arquivoDe(c: Clipe): Promise<string> {
  const f = new File(cortes(), `${VERSAO_VOZES}-${c.id}.opus`);
  if (f.exists && f.size === c.tam) return f.uri;
  prepararVozes();
  const p = await abertos[c.arq]!;
  p.offset = c.ini;
  const b = p.readBytesSync(c.tam);
  f.writeSync(b);
  return f.uri;
}

/** Os bytes de uma fala, para montar uma faixa longa. */
export async function bytesDe(c: Clipe): Promise<Uint8Array> {
  prepararVozes();
  const p = await abertos[c.arq]!;
  p.offset = c.ini;
  return p.readBytesSync(c.tam);
}
/** Guarda uma faixa montada na hora. Só a última de cada nome fica no aparelho. */
export async function guardarFaixa(nome: string, b: Uint8Array): Promise<string> {
  const d = new Directory(Paths.cache, 'faixas');
  if (!d.exists) d.create({ intermediates: true, idempotent: true });
  const f = new File(d, `${nome}.opus`);
  if (f.exists) f.delete();
  f.create(); f.writeSync(b);
  return f.uri;
}
/** Aula do fone e rádio continuam com a tela apagada; o resto do app abaixa a música de quem está ouvindo e para ao sair. */
export async function modoDeAudio(fundo: boolean) {
  modo = !fundo;
  await setAudioModeAsync({ playsInSilentMode: true, interruptionMode: fundo ? 'doNotMix' : 'duckOthers', allowsRecording: false, shouldPlayInBackground: fundo }).catch(() => {});
}

let tocador: AudioPlayer | null = null;
let modo = false;
let vez = 0;
let relogio: ReturnType<typeof setInterval> | null = null;
const limpar = () => { if (relogio) clearInterval(relogio); relogio = null; };

export async function tocar(c: Clipe, op: { velocidade?: number; aoTempo?: (ms: number) => void; aoFim?: () => void } = {}): Promise<void> {
  const eu = ++vez;
  limpar();
  const uri = await arquivoDe(c);
  if (eu !== vez) return;
  if (!modo) await modoDeAudio(false);
  if (eu !== vez) return;
  if (!tocador) tocador = createAudioPlayer({ uri }, { updateInterval: 100 }); else tocador.replace({ uri });
  tocador.setPlaybackRate(op.velocidade ?? 1, 'high');
  await tocador.seekTo(0).catch(() => {});
  if (eu !== vez) return;
  tocador.play();
  const comecou = Date.now(), dura = c.ms / (op.velocidade ?? 1);
  relogio = setInterval(() => {
    if (eu !== vez) { return; }
    op.aoTempo?.((tocador?.currentTime ?? 0) * 1000);
    if (Date.now() - comecou > dura + 120) { limpar(); op.aoFim?.(); }
  }, op.aoTempo ? 40 : 120);
}
export function parar() { vez++; limpar(); try { tocador?.pause(); } catch {} }
