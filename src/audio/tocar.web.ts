// Prévia no navegador: pega só o pedaço da fala dentro do pacote e toca com o tocador da página.
import { Asset } from 'expo-asset';
import { ARQUIVOS_VOZES } from '../dados/vozes';
import type { Clipe } from './indice';

const inteiros: (Promise<ArrayBuffer> | undefined)[] = [];
const cortes = new Map<string, string>();
export function prepararVozes() {}

export async function bytesDe(c: Clipe): Promise<Uint8Array> {
  const corta = async (b: Promise<ArrayBuffer>) => new Uint8Array((await b).slice(c.ini, c.ini + c.tam));
  if (inteiros[c.arq]) return corta(inteiros[c.arq]!);
  const r = await fetch(Asset.fromModule(ARQUIVOS_VOZES[c.arq]).uri, { headers: { Range: `bytes=${c.ini}-${c.ini + c.tam - 1}` } });
  if (!r.ok) throw new Error('sem pacote de vozes');
  if (r.status === 206) return new Uint8Array(await r.arrayBuffer());
  return corta(inteiros[c.arq] = r.arrayBuffer());
}
export async function arquivoDe(c: Clipe): Promise<string> {
  const pronto = cortes.get(c.id);
  if (pronto) return pronto;
  const url = URL.createObjectURL(new Blob([(await bytesDe(c)) as BlobPart], { type: 'audio/ogg' }));
  cortes.set(c.id, url);
  return url;
}
const faixas = new Map<string, string>();
export async function guardarFaixa(nome: string, b: Uint8Array): Promise<string> {
  const velha = faixas.get(nome);
  if (velha) URL.revokeObjectURL(velha);
  const url = URL.createObjectURL(new Blob([b as BlobPart], { type: 'audio/ogg' }));
  faixas.set(nome, url);
  return url;
}
export async function modoDeAudio(_fundo: boolean) {}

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
