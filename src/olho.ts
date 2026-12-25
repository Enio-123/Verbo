// O olho do Verbo. O celular transforma a foto em números (modules/olho) e aqui a gente acha a palavra mais parecida.
// Nada é enviado: nem a foto, nem os números.
import { requireOptionalNativeModule } from 'expo';
import { coisaVista, quantasNoModelo, type Coisa } from './conteudo/camera';
import { DIM, DONO, ESCALA, NUMEROS } from './dados/olho';

export type Lido = { numeros: ArrayLike<number>; cores: number[]; foto: string };
type Nativo = { preparar(): Promise<boolean>; olhar(uri: string, x: number, y: number, parte: number): Promise<Lido>; soltar(): Promise<boolean> };
const nativo = requireOptionalNativeModule<Nativo>('VerboOlho');
const M = (): Nativo | null => nativo ?? (globalThis as { __olho?: Nativo }).__olho ?? null;

export const temOlho = () => !!M();
export const prepararOlho = () => M()?.preparar().catch(() => false);
export const soltarOlho = () => { M()?.soltar().catch(() => false); };

const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
let tabela: Int8Array | null = null;
function palavras(): Int8Array {
  if (tabela) return tabela;
  const v = new Uint8Array(128); for (let i = 0; i < 64; i++) v[LETRAS.charCodeAt(i)] = i;
  const s = NUMEROS, b = new Uint8Array(DONO.length * DIM);
  for (let i = 0, o = 0; o < b.length; i += 4) {
    const n = (v[s.charCodeAt(i)] << 18) | (v[s.charCodeAt(i + 1)] << 12) | (v[s.charCodeAt(i + 2)] << 6) | v[s.charCodeAt(i + 3)];
    b[o++] = n >> 16; if (o < b.length) b[o++] = n >> 8; if (o < b.length) b[o++] = n;
  }
  return (tabela = new Int8Array(b.buffer));
}

/** certeza: fala o nome. duvida: mostra as opções. nada: não é coisa que o app ensina, ou a foto não ajudou. */
export type Visto = { estado: 'certeza' | 'duvida' | 'nada'; coisas: Coisa[]; nota: number; folga: number };
// Limites medidos em 1.156 fotos reais (ferramentas-ru/scripts/olho_palavras.py explica de onde vêm os números).
const MIN_CERTEZA = 0.055, MIN_FOLGA = 0.012, MIN_DUVIDA = 0.036;
export function julgar(n: ArrayLike<number>): Visto {
  const t = palavras(), nota = new Float32Array(quantasNoModelo).fill(-1), qual = new Int32Array(quantasNoModelo);
  let fora = -1;
  for (let j = 0; j < DONO.length; j++) {
    let s = 0; const o = j * DIM;
    for (let k = 0; k < DIM; k++) s += t[o + k] * n[k];
    s *= ESCALA[j];
    const d = DONO[j]; if (d < 0) { if (s > fora) fora = s; } else if (s > nota[d]) { nota[d] = s; qual[d] = j; }
  }
  const ordem = Array.from(nota.keys()).sort((a, b) => nota[b] - nota[a]).slice(0, 4), a = nota[ordem[0]], folga = a - Math.max(nota[ordem[1]], fora);
  const estado = fora > a || a < MIN_DUVIDA ? 'nada' : a >= MIN_CERTEZA && folga >= MIN_FOLGA ? 'certeza' : 'duvida';
  return { estado, coisas: ordem.map(i => coisaVista(i, qual[i] - DONO.indexOf(i))), nota: a, folga };
}

/** Lê a foto tirada. (x, y) é onde a pessoa tocou, de 0 a 1; parte é o tamanho do quadrado. */
export async function olhar(uri: string, x: number, y: number, parte: number): Promise<{ visto: Visto; cores: number[]; foto: string }> {
  const r = await M()!.olhar(uri, x, y, parte);
  return { visto: julgar(r.numeros), cores: r.cores, foto: r.foto };
}
