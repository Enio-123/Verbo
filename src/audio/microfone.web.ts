// Som cru do microfone no navegador (prévia).
import { useCallback, useEffect, useRef, useState } from 'react';
import { pararFala } from '../voz';
import type { Gravador } from './microfone';

export function useGravador(aoBloco: (pcm: Float32Array, taxa: number) => void): Gravador {
  const cb = useRef(aoBloco), aberto = useRef<(() => void) | null>(null), [erro, setErro] = useState(''), [gravando, setGravando] = useState(false);
  cb.current = aoBloco;
  const parar = useCallback(() => { aberto.current?.(); aberto.current = null; setGravando(false); }, []);
  const comecar = useCallback(async () => {
    pararFala(); setErro('');
    try {
      const som = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const ctx = new AudioContext(), fonte = ctx.createMediaStreamSource(som), no = ctx.createScriptProcessor(4096, 1, 1);
      no.onaudioprocess = e => cb.current(new Float32Array(e.inputBuffer.getChannelData(0)), ctx.sampleRate);
      fonte.connect(no); no.connect(ctx.destination);
      aberto.current = () => { no.disconnect(); fonte.disconnect(); som.getTracks().forEach(t => t.stop()); ctx.close(); };
      setGravando(true); return true;
    } catch { setErro('Libere o microfone no navegador pra usar isto.'); return false; }
  }, []);
  useEffect(() => parar, [parar]);
  return { gravando, erro, comecar, parar };
}
