// Prévia no navegador: pega só o pedaço da fala dentro do pacote e toca com o tocador da página.
import { Asset } from 'expo-asset';
import { ARQUIVOS_VOZES } from '../dados/vozes';
import type { Clipe } from './indice';

const inteiros: (Promise<ArrayBuffer> | undefined)[] = [];
const cortes = new Map<string, string>();
export function prepararVozes() {}

export async function arquivoDe(c: Clipe): Promise<string> {
  const pronto = cortes.get(c.id);
  if (pronto) return pronto;
  const uri = Asset.fromModule(ARQUIVOS_VOZES[c.arq]).uri;
  let b: ArrayBuffer;
  if (inteiros[c.arq]) b = (await inteiros[c.arq]!).slice(c.ini, c.ini + c.tam);
  else {
    const r = await fetch(uri, { headers: { Range: `bytes=${c.ini}-${c.ini + c.tam - 1}` } });
    if (!r.ok) throw new Error('sem pacote de vozes');
    if (r.status === 206) b = await r.arrayBuffer();
    else { inteiros[c.arq] = r.arrayBuffer(); b = (await inteiros[c.arq]!).slice(c.ini, c.ini + c.tam); }
  }
  const url = URL.createObjectURL(new Blob([b], { type: 'audio/ogg' }));
  cortes.set(c.id, url);
  return url;
}

let audio: HTMLAudioElement | null = null;
let vez = 0;
let relogio: ReturnType<typeof setInterval> | null = null;
export async function tocar(c: Clipe, op: { velocidade?: number; aoTempo?: (ms: number) => void; aoFim?: () => void } = {}): Promise<void> {
  const eu = ++vez;
  if (relogio) clearInterval(relogio);
  const uri = await arquivoDe(c);
  if (eu !== vez) return;
  audio?.pause();
  audio = new Audio(uri);
  audio.playbackRate = op.velocidade ?? 1;
  audio.onended = () => { if (relogio) clearInterval(relogio); if (eu === vez) op.aoFim?.(); };
  const este = audio;
  if (op.aoTempo) relogio = setInterval(() => { if (eu === vez) op.aoTempo!(este.currentTime * 1000); }, 40);
  await audio.play();
}
export function parar() { vez++; if (relogio) clearInterval(relogio); audio?.pause(); }
