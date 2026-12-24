// Sensores no navegador (prévia): o evento de movimento da página já traz aceleração e giro juntos.
import { useEffect, useRef, useState } from 'react';
import { Detector, type Estado } from '../motor/corpo';

export function useMovimento(tipo: string | null, aoMudar: (e: Estado) => void) {
  const cb = useRef(aoMudar), [tem, setTem] = useState(true);
  cb.current = aoMudar;
  useEffect(() => {
    if (!tipo) return;
    const d = new Detector(tipo), g = Math.PI / 180; let veio = false;
    const ouvir = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity, w = e.rotationRate; if (a?.x == null || a.y == null || a.z == null) return; veio = true;
      const r = d.entra({ t: Date.now(), a: [a.x / 9.81, a.y / 9.81, a.z / 9.81], w: [(w?.alpha ?? 0) * g, (w?.beta ?? 0) * g, (w?.gamma ?? 0) * g] }); cb.current(r); if (r.fim) window.removeEventListener('devicemotion', ouvir);
    };
    window.addEventListener('devicemotion', ouvir); const t = setTimeout(() => { if (!veio) setTem(false); }, 900);
    return () => { clearTimeout(t); window.removeEventListener('devicemotion', ouvir); };
  }, [tipo]);
  return tem;
}
