import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import { semAcento } from './motor/texto';

let vozRu: string | undefined;
let procurou = false;
export let temVozRussa: boolean | null = null;

async function acharVoz() {
  if (procurou) return;
  procurou = true;
  try {
    const vs = await Speech.getAvailableVoicesAsync();
    const ru = vs.filter(v => v.language?.toLowerCase().startsWith('ru'));
    temVozRussa = ru.length > 0 || Platform.OS === 'web' ? ru.length > 0 : false;
    const melhor = ru.find(v => v.quality === Speech.VoiceQuality.Enhanced) ?? ru[0];
    vozRu = melhor?.identifier;
  } catch { temVozRussa = null; }
}
acharVoz();

export function falar(texto: string, lento = false) {
  Speech.stop();
  Speech.speak(semAcento(texto), { language: 'ru-RU', voice: vozRu, rate: lento ? 0.6 : 0.92 });
}
export const pararFala = () => Speech.stop();
