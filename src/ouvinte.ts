// Microfone: ouve em russo com o reconhecedor do celular. Só uma tela escuta por vez.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { ExpoSpeechRecognitionModule as Modulo, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { semAcento } from './motor/texto';
import { aoFalar, pararFala } from './voz';

let dono = 0, contador = 0, noAparelho: boolean | null = null, fechar: (() => void) | null = null;
aoFalar(() => fechar?.());
export function podeOuvir() { try { return Modulo.isRecognitionAvailable(); } catch { return false; } }

const SERVICO = 'com.google.android.as';
/** O russo está baixado no celular? Aí o reconhecimento funciona sem internet. */
export async function russoNoAparelho(): Promise<boolean> {
  if (Platform.OS !== 'android') return false;
  try { const r = await Modulo.getSupportedLocales({ androidRecognitionServicePackage: SERVICO }); noAparelho = r.installedLocales.some(l => l.toLowerCase().startsWith('ru')); } catch { noAparelho = false; }
  return noAparelho!;
}
/** Vale avisar que dá pra baixar o russo? Só no Android que ouve voz e ainda não tem o idioma. */
export const faltaRusso = async () => Platform.OS === 'android' && Number(Platform.Version) >= 33 && podeOuvir() && !(await russoNoAparelho());
export async function baixarRusso(): Promise<'pronto' | 'agendado' | 'falhou'> {
  try {
    const { status } = await Modulo.androidTriggerOfflineModelDownload({ locale: 'ru-RU' });
    return status === 'download_success' && (await russoNoAparelho()) ? 'pronto' : 'agendado';
  } catch { return 'falhou'; }
}
const MOTIVO: Record<string, string> = {
  'not-allowed': 'Libere o microfone nas configurações do celular pra usar isto.',
  'service-not-allowed': 'O reconhecimento de voz do celular está desligado.',
  network: 'Sem internet o celular não entendeu a fala. Em «Perfil» dá pra baixar o russo e usar sem internet.',
  'language-not-supported': 'O celular ainda não tem o russo. Baixe em «Perfil».',
  'no-speech': 'Não ouvi nada. Fale um pouco mais perto.',
  'speech-timeout': 'Não ouvi nada. Fale um pouco mais perto.',
  busy: 'O microfone estava ocupado. Tente de novo.',
};

/** `aoFim` recebe o que o celular entendeu, da opção mais provável para a menos. Lista vazia quando não entendeu nada. */
export function useOuvinte(aoFim: (alternativas: string[]) => void) {
  const eu = useRef(0), pedido = useRef(0), alts = useRef<string[]>([]), cb = useRef(aoFim);
  cb.current = aoFim;
  const [ouvindo, setOuvindo] = useState(false);
  const [parcial, setParcial] = useState('');
  const [erro, setErro] = useState('');
  const [volume, setVolume] = useState(0);
  const meu = () => eu.current !== 0 && dono === eu.current;
  useSpeechRecognitionEvent('result', e => {
    if (!meu()) return;
    const a = e.results.map(r => r.transcript.trim()).filter(Boolean);
    if (!a.length) return;
    // o final às vezes vem com menos opções que o parcial: junta as duas, sem repetir
    alts.current = e.isFinal ? [...new Set([...a, ...alts.current.filter(x => x.split(' ').length === a[0].split(' ').length)])] : a;
    setParcial(a[0]);
  });
  useSpeechRecognitionEvent('volumechange', e => { if (meu()) setVolume(Math.max(0, Math.min(1, (e.value + 2) / 12))); });
  useSpeechRecognitionEvent('error', e => { if (meu() && e.error !== 'aborted') setErro(MOTIVO[e.error] ?? 'Não entendi. Tente de novo.'); });
  useSpeechRecognitionEvent('end', () => {
    if (!meu()) return;
    dono = 0; eu.current = 0;
    setOuvindo(false); setVolume(0);
    cb.current(alts.current);
  });
  const parar = useCallback(() => { if (meu()) Modulo.stop(); }, []);
  const cancelar = useCallback(() => { pedido.current++; if (!meu()) return; dono = 0; eu.current = 0; setOuvindo(false); setVolume(0); try { Modulo.abort(); } catch {} }, []);
  /** `contexto`: palavras que podem aparecer, para o reconhecedor acertar mais. */
  const ouvir = useCallback(async (contexto: string[] = []) => {
    const este = ++pedido.current;
    pararFala();
    alts.current = []; setParcial(''); setErro('');
    if (!podeOuvir()) { setErro('Este aparelho não tem reconhecimento de voz.'); return false; }
    const p = await Modulo.requestPermissionsAsync().catch(() => ({ granted: false }));
    if (!p.granted) { setErro(MOTIVO['not-allowed']); return false; }
    if (noAparelho === null) await russoNoAparelho();
    // enquanto o celular pedia a permissão, a pessoa pode ter saído da tela ou tocado de novo
    if (pedido.current !== este) return false;
    if (dono) { try { Modulo.abort(); } catch {} }
    eu.current = dono = ++contador; fechar = cancelar;
    setOuvindo(true);
    try {
      Modulo.start({ lang: 'ru-RU', interimResults: true, maxAlternatives: 5, continuous: false, contextualStrings: contexto.map(semAcento).slice(0, 60), requiresOnDeviceRecognition: !!noAparelho, volumeChangeEventOptions: { enabled: true, intervalMillis: 120 } });
    } catch { dono = 0; eu.current = 0; setOuvindo(false); setErro('Não consegui abrir o microfone. Tente de novo.'); return false; }
    return true;
  }, []);
  useEffect(() => () => { pedido.current++; if (meu()) { dono = 0; eu.current = 0; try { Modulo.abort(); } catch {} } }, []);
  return { ouvindo, parcial, erro, volume, ouvir, parar, cancelar, setErro };
}
