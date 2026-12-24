// Junta gravações Ogg Opus numa faixa só, sem decodificar: copia os pacotes de áudio e escreve um arquivo novo.
// Assim a aula do fone e a rádio são um arquivo inteiro, que toca com a tela apagada.
export type Ogg = { cabeca: Uint8Array; pacotes: Uint8Array[] };

/** Duração de um pacote Opus, em amostras a 48 kHz (RFC 6716, seção 3.1). */
export function duracaoDoPacote(p: Uint8Array): number {
  const c = p[0] >> 3, k = p[0] & 3;
  const quadro = c < 12 ? [480, 960, 1920, 2880][c & 3] : c < 16 ? [480, 960][c & 1] : [120, 240, 480, 960][c & 3];
  return quadro * (k === 0 ? 1 : k === 3 ? p[1] & 63 : 2);
}
/** Vinte milissegundos de silêncio. */
export const SILENCIO = new Uint8Array([0xf8, 0xff, 0xfe]);

export function lerOgg(b: Uint8Array): Ogg {
  const ps: Uint8Array[] = [];
  let resto: Uint8Array | null = null, i = 0;
  while (i + 27 <= b.length) {
    const n = b[i + 26];
    let p = i + 27 + n, ini = p;
    for (let s = 0; s < n; s++) {
      const l = b[i + 27 + s]; p += l;
      if (l < 255) { const x: Uint8Array = b.subarray(ini, p); if (resto) { const j: Uint8Array = new Uint8Array(resto.length + x.length); j.set(resto); j.set(x, resto.length); ps.push(j); resto = null; } else ps.push(x); ini = p; }
    }
    if (p > ini) { const x: Uint8Array = b.subarray(ini, p); if (resto) { const j: Uint8Array = new Uint8Array(resto.length + x.length); j.set(resto); j.set(x, resto.length); resto = j; } else resto = x; }
    i = p;
  }
  return { cabeca: ps[0], pacotes: ps.slice(2) }; // o primeiro é OpusHead e o segundo é OpusTags
}

let tabela: Uint32Array | null = null;
function crc(b: Uint8Array, de: number, ate: number): number {
  if (!tabela) { tabela = new Uint32Array(256); for (let i = 0; i < 256; i++) { let r = i << 24; for (let k = 0; k < 8; k++) r = r & 0x80000000 ? (r << 1) ^ 0x04c11db7 : r << 1; tabela[i] = r >>> 0; } }
  let c = 0;
  for (let i = de; i < ate; i++) c = ((c << 8) ^ tabela[((c >>> 24) ^ b[i]) & 255]) >>> 0;
  return c;
}

export function escreverOgg(cabeca: Uint8Array, pacotes: Uint8Array[]): Uint8Array {
  const tags = new Uint8Array([...'OpusTags'].map(c => c.charCodeAt(0)).concat([5, 0, 0, 0], [...'Verbo'].map(c => c.charCodeAt(0)), [0, 0, 0, 0]));
  // cada página leva no máximo 255 pedaços e mais ou menos um segundo, para o tocador achar o ponto quando a pessoa pula
  const paginas: { ps: Uint8Array[]; grao: number; seg: number; bytes: number }[] = [{ ps: [cabeca], grao: 0, seg: 1, bytes: cabeca.length }, { ps: [tags], grao: 0, seg: 1, bytes: tags.length }];
  let atual = { ps: [] as Uint8Array[], grao: 0, seg: 0, bytes: 0 }, grao = 0, comeco = 0;
  for (const p of pacotes) {
    const s = Math.floor(p.length / 255) + 1;
    if (atual.ps.length && (atual.seg + s > 255 || grao - comeco >= 48000)) { paginas.push(atual); atual = { ps: [], grao: 0, seg: 0, bytes: 0 }; comeco = grao; }
    grao += duracaoDoPacote(p);
    atual.ps.push(p); atual.seg += s; atual.bytes += p.length; atual.grao = grao;
  }
  if (atual.ps.length) paginas.push(atual);
  const b = new Uint8Array(paginas.reduce((t, p) => t + 27 + p.seg + p.bytes, 0)), v = new DataView(b.buffer);
  let o = 0;
  paginas.forEach((p, n) => {
    const ini = o;
    b.set([0x4f, 0x67, 0x67, 0x53, 0, n === 0 ? 2 : n === paginas.length - 1 ? 4 : 0], o);
    v.setUint32(o + 6, p.grao >>> 0, true); v.setUint32(o + 10, Math.floor(p.grao / 4294967296), true);
    v.setUint32(o + 14, 0x5645524f, true); v.setUint32(o + 18, n, true); b[o + 26] = p.seg;
    o += 27;
    for (const x of p.ps) { let l = x.length; while (l >= 255) { b[o++] = 255; l -= 255; } b[o++] = l; }
    for (const x of p.ps) { b.set(x, o); o += x.length; }
    v.setUint32(ini + 22, crc(b, ini, o), true);
  });
  return b;
}
