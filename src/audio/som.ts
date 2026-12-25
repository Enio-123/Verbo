// Tocador de faixas longas: aula do fone, rádio e canções. Pode seguir tocando com a tela apagada.
import { useCallback, useEffect, useRef, useState } from 'react';
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { pararFala } from '../voz';
import { modoDeAudio } from './tocar';

export type Som = { pronto: boolean; tocando: boolean; pos: number; ms: number; acabou: boolean; tocar: () => void; pausar: () => void; ir: (ms: number) => void; velocidade: (v: number) => void };

export function useSom(uri: string | null, ms: number, op: { titulo: string; sub?: string; aoTempo?: (ms: number) => void; aoFim?: () => void }): Som {
  const player = useRef<AudioPlayer | null>(null), opr = useRef(op);
  opr.current = op;
  const [tocando, setTocando] = useState(false), [pos, setPos] = useState(0), [acabou, setAcabou] = useState(false);
  useEffect(() => {
    if (!uri) return;
    let vivo = true;
    pararFala();
    const p = createAudioPlayer({ uri }, { updateInterval: 250 });
    player.current = p; setPos(0); setAcabou(false);
    let ultima = -1000, fim = false;
    const relogio = setInterval(() => {
      if (!vivo) return;
      const t = p.currentTime * 1000;
      if (p.playing) fim = false;
      setTocando(p.playing);
      opr.current.aoTempo?.(t);
      if (Math.abs(t - ultima) >= 240) { ultima = t; setPos(t); }
      // o fim vem pela posição: nem todo aparelho avisa que acabou
      if (!fim && ms > 0 && t >= ms - 350 && !p.playing) { fim = true; setAcabou(true); setPos(ms); opr.current.aoFim?.(); }
    }, 60);
    return () => { vivo = false; clearInterval(relogio); try { p.clearLockScreenControls(); } catch {} p.remove(); player.current = null; modoDeAudio(false); setTocando(false); };
  }, [uri]);
  const tocar = useCallback(async () => {
    const p = player.current; if (!p) return;
    pararFala(); // um verso falado não toca por cima da música
    await modoDeAudio(true);
    if (player.current !== p) return;
    if (p.currentTime * 1000 >= ms - 350) await p.seekTo(0).catch(() => {});
    setAcabou(false); p.play();
    try { p.setActiveForLockScreen(true, { title: opr.current.titulo, artist: 'Verbo', albumTitle: opr.current.sub }, { showSeekForward: true, showSeekBackward: true }); } catch {}
  }, [ms]);
  const pausar = useCallback(() => player.current?.pause(), []);
  const ir = useCallback((t: number) => { const p = player.current; if (!p) return; const x = Math.max(0, Math.min(ms - 50, t)); setAcabou(false); setPos(x); p.seekTo(x / 1000).catch(() => {}); }, [ms]);
  const velocidade = useCallback((v: number) => { try { player.current?.setPlaybackRate(v, 'high'); } catch {} }, []);
  return { pronto: !!uri, tocando, pos, ms, acabou, tocar, pausar, ir, velocidade };
}
export const relogio = (ms: number) => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
