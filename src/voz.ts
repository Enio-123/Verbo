// Fala um texto na língua que a pessoa estuda. Quase tudo já vem gravado dentro do app; o que é montado na hora usa a voz do celular.
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import { acharClipe, type Quem } from './audio/indice';
import { parar, tocar } from './audio/tocar';
import { jeito } from './lingua';
import { semAcento } from './motor/texto';

export type Fala = { lento?: boolean; quem?: Quem; velocidade?: number; aoPalavra?: (i: number) => void; /** ms desde o começo da fala */ aoTempo?: (ms: number) => void; aoFim?: () => void };

const vozes: Record<string, string | undefined> = {};
let procurou = false;
async function acharVoz() {
  if (procurou) return;
  procurou = true;
  try {
    const todas = await Speech.getAvailableVoicesAsync();
    for (const l of ['ru-RU', 'en-US']) {
      const vs = todas.filter(v => v.language?.replace('_', '-').toLowerCase().startsWith(l === 'ru-RU' ? 'ru' : 'en-us'));
      vozes[l] = (vs.find(v => v.quality === Speech.VoiceQuality.Enhanced) ?? vs[0])?.identifier;
    }
  } catch {}
}
if (Platform.OS === 'web') acharVoz();

let vez = 0, fecharMic = () => {};
/** O microfone aberto ouviria a voz do próprio app: quem escuta diz aqui como fechar. */
export const aoFalar = (fechar: () => void) => { fecharMic = fechar; };
function vozDoCelular(texto: string, f: Fala, lingua = jeito().voz) {
  acharVoz();
  Speech.stop();
  Speech.speak(semAcento(texto), { language: lingua, voice: vozes[lingua], rate: f.lento ? 0.6 : 0.92, onDone: f.aoFim, onError: f.aoFim });
}

export function falar(texto: string, op: boolean | Fala = {}) {
  const f: Fala = typeof op === 'boolean' ? { lento: op } : op, eu = ++vez;
  fecharMic(); Speech.stop();
  const c = acharClipe(texto, f.quem, f.lento);
  if (!c) { parar(); vozDoCelular(texto, f); return; }
  const jaLento = c.voz === 'R' || c.voz === 'M';
  let ultima = -1;
  tocar(c, {
    velocidade: f.velocidade ?? (f.lento && !jaLento ? 0.68 : 1),
    aoFim: () => { f.aoPalavra?.(-1); f.aoFim?.(); },
    aoTempo: (f.aoPalavra && c.palavras.length) || f.aoTempo ? ms => {
      f.aoTempo?.(ms);
      if (!f.aoPalavra) return;
      let k = -1;
      for (let i = 0; i < c.palavras.length && c.palavras[i][0] <= ms + 30; i++) k = i;
      if (k !== ultima) { ultima = k; f.aoPalavra(k); }
    } : undefined,
  }).catch(() => { if (eu === vez) vozDoCelular(texto, f); });
}
/** Português, para a aula no fone e para quem não quer olhar a tela. */
export function falarPt(texto: string, f: Fala = {}) {
  const c = acharClipe(`pt ${texto}`, 'p');
  fecharMic(); Speech.stop();
  if (c?.voz === 'p') { tocar(c, { aoFim: f.aoFim }).catch(() => vozDoCelular(texto, f, 'pt-BR')); return; }
  parar(); vozDoCelular(texto, f, 'pt-BR');
}
/** Tem gravação deste texto dentro do app? */
export const temClipe = (texto: string) => !!acharClipe(texto);
export const pararFala = () => { vez++; Speech.stop(); parar(); };
