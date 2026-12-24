// Notas da prova de nível, com a regra da prova oficial russa: 66% em cada parte, e uma só pode ficar entre 60% e 66%.
export type Notas = (number | null)[];
export type NotaProva = { nota: number; em: number; ok: boolean; partes: Notas };
export const PASSA = 66, TOLERA = 60;

export const partesFeitas = (p: Notas) => p.filter(x => x !== null).length;
export const passou = (p: Notas) => p.every(x => x !== null && x >= TOLERA) && p.filter(x => x! < PASSA).length <= 1;
/** As que ainda seguram a aprovação: sem nota, abaixo de 60%, ou mais de uma na faixa de tolerância. */
export function faltam(p: Notas): number[] {
  if (passou(p)) return [];
  const baixas = p.flatMap((x, i) => (x === null || x < TOLERA ? [i] : [])), meio = p.flatMap((x, i) => (x !== null && x >= TOLERA && x < PASSA ? [i] : []));
  return (meio.length > 1 ? [...baixas, ...meio] : baixas).sort((a, b) => a - b);
}
export function fechar(partes: Notas, em: number): NotaProva {
  const xs = partes.filter((x): x is number => x !== null);
  return { partes, em, nota: xs.length ? Math.round(xs.reduce((s, x) => s + x, 0) / xs.length) : 0, ok: passou(partes) };
}
/** Vale a melhor nota de cada parte, também quando a pessoa fez pedaços em dois celulares. */
export function juntarNotas(a: NotaProva, b: NotaProva): NotaProva {
  const pa = a.partes ?? [], pb = b.partes ?? [], n = Math.max(pa.length, pb.length);
  const partes = Array.from({ length: n }, (_, i) => { const x = pa[i] ?? null, y = pb[i] ?? null; return x === null ? y : y === null ? x : Math.max(x, y); });
  return fechar(partes, Math.max(a.em, b.em));
}
