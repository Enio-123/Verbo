// Acelerômetro e giroscópio juntos, já no formato que o detector de movimentos usa.
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { Accelerometer, Gyroscope } from 'expo-sensors';
import { Detector, type Estado } from '../motor/corpo';

/** Observa um movimento enquanto `tipo` existir. `tem` fica falso quando o aparelho não tem os sensores. */
export function useMovimento(tipo: string | null, aoMudar: (e: Estado) => void) {
  const cb = useRef(aoMudar), [tem, setTem] = useState(true);
  cb.current = aoMudar;
  useEffect(() => {
    if (!tipo) return;
    let vivo = true, w: [number, number, number] = [0, 0, 0], ultimo = 0; const d = new Detector(tipo), s = Platform.OS === 'ios' ? -1 : 1, soltar: { remove: () => void }[] = [];
    (async () => {
      const ok = (await Accelerometer.isAvailableAsync().catch(() => false)) && (await Gyroscope.isAvailableAsync().catch(() => false));
      if (ok) await Accelerometer.requestPermissionsAsync().catch(() => {});
      if (!vivo) return; if (!ok) { setTem(false); return; }
      Accelerometer.setUpdateInterval(20); Gyroscope.setUpdateInterval(20);
      soltar.push(Gyroscope.addListener(g => { w = [g.x, g.y, g.z]; }), Accelerometer.addListener(a => {
        const t = Date.now(); if (!vivo || t - ultimo < 8) return; ultimo = t;
        const e = d.entra({ t, a: [a.x * s, a.y * s, a.z * s], w }); cb.current(e); if (e.fim) { vivo = false; soltar.forEach(x => x.remove()); }
      }));
    })();
    return () => { vivo = false; soltar.forEach(x => x.remove()); };
  }, [tipo]);
  return tem;
}
