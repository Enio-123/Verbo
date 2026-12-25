// Prévia no navegador: pega só o pedaço da fala dentro do pacote e toca com o tocador da página.
import { Asset } from 'expo-asset';
import { ARQUIVOS_VOZES } from '../dados/vozes';
import type { Clipe } from './indice';

const inteiros: (Promise<ArrayBuffer> | undefined)[] = [];
const cortes = new Map<string, string>();
export function prepararVozes() {}

// A página da prévia não serve um pedaço de arquivo grande: lá o pacote vem cortado em blocos (v/<começo do hash>.<número>.bin) e a página diz o tamanho deles.
const BLOCO = Number((globalThis as any).__BLOCO_VOZES) || 0, blocos = new Map<string, Promise<Uint8Array>>();
function bloco(arq: number, k: number): Promise<Uint8Array> {
  const u = `./v/${Asset.fromModule(ARQUIVOS_VOZES[arq]).uri.match(/\.([0-9a-f]{4})[0-9a-f]*\.bin/)![1]}.${k}.bin`, ja = blocos.get(u);
  if (ja) return ja;
  const novo = fetch(u).then(async r => { if (!r.ok) throw new Error('sem pacote de vozes'); return new Uint8Array(await r.arrayBuffer()); });
  novo.catch(() => blocos.delete(u));
  blocos.set(u, novo); if (blocos.size > 24) blocos.delete(blocos.keys().next().value!);
  return novo;
}
async function dosBlocos(c: Clipe): Promise<Uint8Array> {
  const de = Math.floor(c.ini / BLOCO), ate = Math.floor((c.ini + c.tam - 1) / BLOCO), r = new Uint8Array(c.tam);
  for (let k = de; k <= ate; k++) { const i = k * BLOCO; r.set((await bloco(c.arq, k)).subarray(Math.max(0, c.ini - i), c.ini + c.tam - i), Math.max(0, i - c.ini)); }
  return r;
}

export async function bytesDe(c: Clipe): Promise<Uint8Array> {
  if (BLOCO) return dosBlocos(c);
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
