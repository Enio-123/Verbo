import type { Estado } from '../store';

const DIA = 86400000;
const revisadoEm = (c: { vence: number; int: number }) => c.vence - c.int * DIA;

// Junta o progresso de dois aparelhos sem perder nada: lições somam pelo maior número,
// cada cartão fica com a revisão mais recente, ofensiva fica com o dia mais recente.
export function mesclar(a: Estado, b: Estado): Estado {
  const za = a.zeradoEm ?? 0, zb = b.zeradoEm ?? 0;
  if (zb > za) return { ...b, liberarTudo: a.liberarTudo };
  if (za > zb) return a;
  const feitas: Record<string, number> = { ...a.feitas };
  for (const [k, v] of Object.entries(b.feitas ?? {})) feitas[k] = Math.max(feitas[k] ?? 0, v);
  const cartoes = { ...a.cartoes };
  for (const [k, c] of Object.entries(b.cartoes ?? {})) {
    const x = cartoes[k];
    if (!x || revisadoEm(c) > revisadoEm(x)) cartoes[k] = c;
  }
  const oa = a.ofensiva, ob = b.ofensiva ?? oa;
  const maisRecente = (ob.ultimo ?? '') > (oa.ultimo ?? '') ? ob : (oa.ultimo ?? '') > (ob.ultimo ?? '') ? oa : (ob.dias > oa.dias ? ob : oa);
  const diasFeitos = [...new Set([...(a.diasFeitos ?? []), ...(b.diasFeitos ?? [])])].sort().slice(-120);
  // Recalcula a sequência pelos dias estudados nos dois aparelhos (um pode ter estudado offline).
  const seq = sequenciaAte(maisRecente.ultimo, new Set(diasFeitos));
  const dias = Math.max(maisRecente.dias ?? 0, seq);
  const ofensiva = { dias, ultimo: maisRecente.ultimo, recorde: Math.max(oa.recorde ?? 0, ob.recorde ?? 0, dias) };
  return { ...a, feitas, cartoes, ofensiva, diasFeitos };
}

function sequenciaAte(ultimo: string | null, feitos: Set<string>) {
  if (!ultimo) return 0;
  const [y, m, d] = ultimo.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  let n = 0;
  while (true) {
    const k = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    if (!feitos.has(k)) break;
    n++; dt.setDate(dt.getDate() - 1);
  }
  return n;
}
