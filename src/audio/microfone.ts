// Som cru do microfone, em blocos, para desenhar a voz. No celular usa a captura do expo-audio.
import { useCallback, useEffect, useRef, useState } from 'react';
import { requestRecordingPermissionsAsync, useAudioStream } from 'expo-audio';
import { pararFala } from '../voz';

export type Gravador = { gravando: boolean; erro: string; comecar: () => Promise<boolean>; parar: () => void };
export const SEM_MICROFONE = 'Libere o microfone nas configurações do celular pra usar isto.', FALHOU = 'Não consegui abrir o microfone. Tente de novo.';

export function useGravador(aoBloco: (pcm: Float32Array, taxa: number) => void): Gravador {
  const cb = useRef(aoBloco), ligado = useRef(false), vivo = useRef(true), [erro, setErro] = useState(''), [gravando, setGravando] = useState(false);
  cb.current = aoBloco;
  const { stream } = useAudioStream({ sampleRate: 16000, channels: 1, encoding: 'float32', onBuffer: b => { if (ligado.current) cb.current(new Float32Array(b.data), b.sampleRate); } });
  const parar = useCallback(() => { if (!ligado.current) return; ligado.current = false; setGravando(false); try { stream.stop(); } catch {} }, [stream]);
  const comecar = useCallback(async () => {
    pararFala(); setErro('');
    const p = await requestRecordingPermissionsAsync().catch(() => ({ granted: false }));
    if (!vivo.current || ligado.current) return false;
    if (!p.granted) { setErro(SEM_MICROFONE); return false; }
    try {
      ligado.current = true; await stream.start();
      if (!ligado.current) { try { stream.stop(); } catch {} return false; } // saiu da tela enquanto abria
      setGravando(true); return true;
    } catch { ligado.current = false; setErro(FALHOU); return false; }
  }, [stream]);
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; parar(); }; }, [parar]);
  return { gravando, erro, comecar, parar };
}
