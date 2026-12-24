// O vai e vem de uma conversa: balões na tela e a fala tocando com a palavra acesa.
import { useCallback, useEffect, useRef, useState } from 'react';
import { acharClipe } from '../audio/indice';
import type { Quem } from '../audio/indice';
import type { Mensagem } from '../ui/Chat';
import { falar, pararFala } from '../voz';

/** Fala e avisa quando acabou, mesmo que o celular não avise. */
export function falarAteOFim(ru: string, op: { quem?: Quem; aoPalavra?: (i: number) => void } = {}): Promise<void> {
  return new Promise(ok => {
    let fim = false;
    const acabar = () => { if (fim) return; fim = true; clearTimeout(t); ok(); };
    const c = acharClipe(ru, op.quem), t = setTimeout(acabar, c ? c.ms + 1500 : 2500 + ru.length * 110);
    falar(ru, { ...op, aoFim: acabar });
  });
}
export const esperar = (ms: number) => new Promise<void>(ok => setTimeout(ok, ms));

export function usePapo() {
  const [ms, setMs] = useState<Mensagem[]>([]);
  const [ativa, setAtiva] = useState<{ id: number; i: number } | null>(null);
  const n = useRef(0), vivo = useRef(true);
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; pararFala(); }; }, []);
  const por = useCallback((m: Omit<Mensagem, 'id'>) => { const id = ++n.current; if (vivo.current) setMs(a => [...a, { ...m, id }]); return id; }, []);
  /** Põe o balão e fala. Termina quando a fala termina. */
  const dizer = useCallback(async (ru: string, pt?: string, quem: Quem = 'gota') => {
    if (!vivo.current) return;
    const id = por({ de: 'gota', ru, pt });
    await falarAteOFim(ru, { quem, aoPalavra: i => { if (vivo.current) setAtiva(i < 0 ? null : { id, i }); } });
    if (vivo.current) setAtiva(null);
  }, []);
  const limpar = useCallback(() => { n.current = 0; setMs([]); setAtiva(null); }, []);
  return { ms, ativa, por, dizer, vivo, limpar };
}
