// Melodia da fala: acha o tom da voz, encaixa a fala da pessoa em cima da gravação e diz se subiu e desceu no lugar certo.
// Tudo em contas simples (4 kHz para o tom, 8 kHz para o encaixe), porque roda no celular sem parte nativa.

export const PASSO = 20; // ms entre dois pontos da linha
const DIM = 10;
export type Traco = { /** semitons em relação à mediana da voz; NaN onde não há voz */ st: Float32Array; feito: Float32Array; n: number; ms: number; mediana: number };
export type Silaba = [texto: string, ini: number, fim: number, palavra: number, forte: boolean];
export type Tom = 'afirma' | 'pergunta' | 'palavra';
export type Curva = { ms: number; tom: Tom; alvo: number; sil: Silaba[]; st: Float32Array; feito: Float32Array };

/** Muda a taxa com média das amostras vizinhas (filtro simples contra chiado agudo). */
export function reamostrar(x: Float32Array, de: number, para: number): Float32Array {
  if (de === para) return x;
  const r = de / para, n = Math.floor(x.length / r), o = new Float32Array(n), meia = Math.max(0.5, r / 2);
  for (let i = 0; i < n; i++) {
    const c = i * r, a = Math.max(0, Math.ceil(c - meia)), b = Math.min(x.length - 1, Math.floor(c + meia));
    if (b <= a) { const k = Math.min(x.length - 1, Math.floor(c)), f = c - k; o[i] = x[k] * (1 - f) + (x[Math.min(x.length - 1, k + 1)] ?? 0) * f; continue; }
    let s = 0, p = 0; for (let j = a; j <= b; j++) { const w = 1 - Math.abs(j - c) / (meia + 0.5); s += x[j] * w; p += w; } o[i] = s / p;
  }
  return o;
}

/** Tom (Hz) e clareza (0 a 1) num ponto. `x` a 4 kHz; `fino` a 16 kHz refina a medida. */
function tomEm(x: Float32Array, c: number, fino: Float32Array): { v: [number, number][]; e: number } {
  const W = 128, T0 = 8, T1 = 58, ini = c - ((W + T1) >> 1);
  if (ini < 0 || ini + W + T1 >= x.length) return { v: [], e: 0 };
  let e = 0; for (let i = 0; i < W + T1; i++) { const a = x[ini + i]; e += a * a; } e = Math.sqrt(e / (W + T1));
  if (e < 1e-4) return { v: [], e };
  // correlação normalizada em cada atraso
  const r = new Float32Array(T1 + 2); let e0 = 0; for (let i = 0; i < W; i++) e0 += x[ini + i] * x[ini + i];
  let et = 0; for (let i = 0; i < W; i++) et += x[ini + T0 - 1 + i] * x[ini + T0 - 1 + i];
  for (let t = T0 - 1; t <= T1 + 1; t++) {
    let s = 0; for (let i = 0; i < W; i++) s += x[ini + i] * x[ini + i + t];
    r[t] = s / Math.sqrt(e0 * et + 1e-9);
    const sai = x[ini + t], entra = x[ini + W + t] ?? 0; et += entra * entra - sai * sai;
  }
  const v: [number, number][] = [];
  for (let t = T0; t <= T1; t++) if (r[t] > 0.35 && r[t] >= r[t - 1] && r[t] >= r[t + 1]) {
    const d = r[t - 1] - 2 * r[t] + r[t + 1], p = t + (d ? (0.5 * (r[t - 1] - r[t + 1])) / d : 0);
    v.push([4000 / p, r[t]]);
  }
  v.sort((a, b) => b[1] - a[1]); v.length = Math.min(v.length, 5);
  // refina a 16 kHz em volta de cada candidato
  const f0 = ini * 4, WF = 400;
  for (const q of v) {
    const t = 16000 / q[0]; let mt = t, m = -2; const val: number[] = [], base = Math.max(2, Math.round(t) - 4);
    for (let k = base; k <= base + 8; k++) {
      let s = 0, a2 = 0, b2 = 0; for (let i = 0; i < WF; i += 2) { const a = fino[f0 + i] ?? 0, b = fino[f0 + i + k] ?? 0; s += a * b; a2 += a * a; b2 += b * b; }
      const c2 = s / Math.sqrt(a2 * b2 + 1e-9); val.push(c2); if (c2 > m) { m = c2; mt = k; }
    }
    const k = mt - base; if (k > 0 && k < 8) { const d = val[k - 1] - 2 * val[k] + val[k + 1]; if (d) mt += (0.5 * (val[k - 1] - val[k + 1])) / d; }
    q[0] = 16000 / mt; q[1] = Math.max(q[1] * 0.5 + m * 0.5, m * 0.9);
  }
  return { v, e };
}

/** Segue o caminho mais liso entre os candidatos de cada ponto, para não pular de oitava. */
function caminho(cs: { v: [number, number][]; e: number }[], piso: number): Float32Array {
  const n = cs.length, f = new Float32Array(n).fill(NaN), SEM = 0.62; type No = { c: number; de: number; hz: number }[];
  const g: No[] = [];
  for (let i = 0; i < n; i++) {
    const no: No = [{ c: SEM, de: 0, hz: 0 }]; if (cs[i].e > piso) for (const [hz, k] of cs[i].v) no.push({ c: 1 - k + (hz > 420 ? 0.15 : 0), de: 0, hz });
    if (i) for (const a of no) { let m = 1e9, d = 0; g[i - 1].forEach((b, j) => { const salto = a.hz && b.hz ? Math.min(1.2, Math.abs(Math.log2(a.hz / b.hz)) * 1.6) : a.hz || b.hz ? 0.22 : 0; if (b.c + salto < m) { m = b.c + salto; d = j; } }); a.c += m; a.de = d; }
    g.push(no);
  }
  if (!n) return f; let k = 0; g[n - 1].forEach((a, j) => { if (a.c < g[n - 1][k].c) k = j; });
  for (let i = n - 1; i >= 0; i--) { const a = g[i][k]; f[i] = a.hz || NaN; k = a.de; }
  return f;
}

/** Tom enquanto a pessoa fala, bloco por bloco: um ponto a cada 20 ms, em semitons (NaN sem voz). */
export class AoVivo {
  private x16 = new Float32Array(0); private feito = 0; teto = 0;
  entra(pcm: Float32Array, taxa: number): number[] {
    const novo = reamostrar(pcm, taxa, 16000), j = new Float32Array(this.x16.length + novo.length); j.set(this.x16); j.set(novo, this.x16.length); this.x16 = j;
    const x4 = reamostrar(reamostrar(j, 16000, 8000), 8000, 4000), r: number[] = [];
    while ((this.feito + 1) * 80 + 100 < x4.length) { const { v, e } = tomEm(x4, this.feito * 80 + 40, j); this.teto = Math.max(this.teto, e); const m = v.reduce<[number, number] | null>((a, b) => (!a || b[1] > a[1] + 0.03 ? b : a), null); r.push(m && m[1] > 0.6 && e > this.teto * 0.08 && e > 0.003 ? 12 * Math.log2(m[0]) : NaN); this.feito++; }
    // guarda só o fim, para o próximo bloco
    const corta = Math.max(0, this.feito - 6); if (corta) { this.x16 = this.x16.slice(corta * 320); this.feito -= corta; }
    return r;
  }
}

// Espectro em 14 faixas e depois 10 números por ponto, para encaixar uma fala na outra.
const N = 256, cosN = new Float32Array(N / 2), senN = new Float32Array(N / 2), jan = new Float32Array(N), FAIXAS = 14;
for (let i = 0; i < N / 2; i++) { cosN[i] = Math.cos((2 * Math.PI * i) / N); senN[i] = Math.sin((2 * Math.PI * i) / N); }
for (let i = 0; i < N; i++) jan[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1));
const mel = (h: number) => 1127 * Math.log(1 + h / 700), hz = (m: number) => 700 * (Math.exp(m / 1127) - 1);
const bordas = Array.from({ length: FAIXAS + 2 }, (_, i) => (hz(mel(120) + ((mel(3900) - mel(120)) * i) / (FAIXAS + 1)) * N) / 8000);
const re = new Float32Array(N), im = new Float32Array(N);
function espectro(x: Float32Array, c: number, o: Float32Array, at: number) {
  const ini = c - N / 2; for (let i = 0; i < N; i++) { const a = x[ini + i] ?? 0, b = x[ini + i - 1] ?? 0; re[i] = (a - 0.9 * b) * jan[i]; im[i] = 0; }
  for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { const t = re[i]; re[i] = re[j]; re[j] = t; } }
  for (let l = 2; l <= N; l <<= 1) { const m = l >> 1, p = N / l; for (let i = 0; i < N; i += l) for (let k = 0; k < m; k++) { const w = k * p, a = i + k, b = a + m, xr = re[b] * cosN[w] + im[b] * senN[w], xi = im[b] * cosN[w] - re[b] * senN[w]; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; } }
  const b: number[] = [];
  for (let f = 0; f < FAIXAS; f++) { const a = bordas[f], m = bordas[f + 1], z = bordas[f + 2]; let s = 0; for (let k = Math.ceil(a); k < z; k++) s += (re[k] * re[k] + im[k] * im[k]) * (k < m ? (k - a) / (m - a) : (z - k) / (z - m)); b.push(Math.log(s + 1e-6)); }
  for (let d = 0; d < DIM; d++) { let s = 0; for (let f = 0; f < FAIXAS; f++) s += b[f] * Math.cos((Math.PI * d * (f + 0.5)) / FAIXAS); o[at + d] = s; }
}

/** Acha começo e fim da fala pelo volume. */
function pontas(e: Float32Array): [number, number] {
  const o = Array.from(e).sort((a, b) => a - b), piso = o[Math.floor(o.length * 0.1)] ?? 0, teto = o[Math.floor(o.length * 0.97)] ?? 0, lim = Math.max(piso * 2.2, teto * 0.07);
  let a = 0, b = e.length - 1; const forte = (i: number) => e[i] > lim && (e[i + 1] ?? 0) > lim && (e[i + 2] ?? 0) > lim * 0.8;
  while (a < b && !forte(a)) a++; while (b > a && !(e[b] > lim && (e[b - 1] ?? 0) > lim)) b--;
  return [Math.max(0, a - 1), Math.min(e.length - 1, b + 1)];
}

/** Ouve a gravação inteira e devolve a linha do tom. `null` quando não deu para achar voz. */
export function analisar(pcm: Float32Array, taxa: number, aparar = true): Traco | null {
  const x16 = reamostrar(pcm, taxa, 16000), x8 = reamostrar(x16, 16000, 8000), x4 = reamostrar(x8, 8000, 4000), n0 = Math.floor(x16.length / 320);
  if (n0 < 12) return null;
  const vol = new Float32Array(n0); for (let i = 0; i < n0; i++) { let s = 0; for (let j = 0; j < 320; j += 2) s += x16[i * 320 + j] ** 2; vol[i] = Math.sqrt(s / 160); }
  const [a, b] = aparar ? pontas(vol) : [0, n0 - 1], n = b - a + 1; if (n < 10) return null;
  let teto = 0; for (let i = a; i <= b; i++) teto = Math.max(teto, vol[i]); if (teto < 0.004) return null;
  // tom a cada 10 ms, depois junta de dois em dois
  const cs: { v: [number, number][]; e: number }[] = []; for (let i = 0; i < n * 2; i++) cs.push(tomEm(x4, (a * 2 + i) * 40 + 20, x16));
  const f = caminho(cs, teto * 0.04), l = new Float32Array(f.length); for (let i = 0; i < f.length; i++) l[i] = f[i] > 0 ? 12 * Math.log2(f[i]) : NaN;
  // tira trechos soltos muito curtos
  for (let i = 0; i < l.length; ) { if (!(l[i] === l[i])) { i++; continue; } let j = i; while (j < l.length && l[j] === l[j]) j++; if (j - i < 4) l.fill(NaN, i, j); i = j; }
  const vozes = Array.from(l).filter(v => v === v).sort((p, q) => p - q); if (vozes.length < 8) return null;
  const med = vozes[Math.floor(vozes.length / 2)], st = new Float32Array(n).fill(NaN);
  for (let i = 0; i < n; i++) { const p = l[i * 2], q = l[i * 2 + 1], v = p === p && q === q ? (p + q) / 2 : p === p ? p : q; st[i] = v - med; }
  const feito = new Float32Array(n * DIM); for (let i = 0; i < n; i++) espectro(x8, (a + i) * 160 + 80, feito, i * DIM);
  for (let d = 0; d < DIM; d++) { let m = 0, s = 0; for (let i = 0; i < n; i++) m += feito[i * DIM + d]; m /= n; for (let i = 0; i < n; i++) s += (feito[i * DIM + d] - m) ** 2; s = Math.sqrt(s / n) || 1; const peso = d === 0 ? 1.2 : 1 / (1 + d * 0.06); for (let i = 0; i < n; i++) feito[i * DIM + d] = ((feito[i * DIM + d] - m) / s) * peso; }
  return { st, feito, n, ms: n * PASSO, mediana: 2 ** (med / 12) };
}

/** Para cada ponto da gravação certa, qual ponto da fala da pessoa corresponde. */
export function encaixar(ref: Float32Array, voce: Float32Array): { mapa: Float32Array; custo: number } {
  const n = ref.length / DIM, m = voce.length / DIM, C = new Float32Array(n * m).fill(1e9), D = new Uint8Array(n * m);
  const dist = (i: number, j: number) => { let s = 0; for (let d = 0; d < DIM; d++) { const x = ref[i * DIM + d] - voce[j * DIM + d]; s += x * x; } return Math.sqrt(s); };
  const larg = 0.38;
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    if (Math.abs(i / (n - 1) - j / (m - 1)) > larg) continue;
    const d = dist(i, j); if (!i && !j) { C[0] = d; continue; }
    const p = i && j ? C[(i - 1) * m + j - 1] + d : 1e9, q = i ? C[(i - 1) * m + j] + d * 1.05 + 0.35 : 1e9, r = j ? C[i * m + j - 1] + d * 1.05 + 0.35 : 1e9;
    const b = Math.min(p, q, r); C[i * m + j] = b; D[i * m + j] = b === p ? 0 : b === q ? 1 : 2;
  }
  const soma = new Float32Array(n), quant = new Float32Array(n); let i = n - 1, j = m - 1, passos = 0;
  for (;;) { soma[i] += j; quant[i]++; passos++; if (!i && !j) break; const d = D[i * m + j]; if (i && j && d === 0) { i--; j--; } else if ((d === 1 && i) || !j) i--; else j--; }
  const mapa = new Float32Array(n); for (let k = 0; k < n; k++) mapa[k] = soma[k] / quant[k];
  return { mapa, custo: C[n * m - 1] / passos };
}

export type Veredito = { ok: boolean; /** melodia que a voz fez */ fez: 'afirma' | 'pergunta' | 'reta' | 'outra'; txt: string; dica?: string; /** a linha da pessoa no tempo da gravação */ linha: Float32Array; /** sílaba em que a voz mais subiu */ subiu: number; custo: number };
const meio = (v: number[]) => { const o = v.slice().sort((a, b) => a - b); return o.length ? o[o.length >> 1] : NaN; };
const alto = (v: number[]) => { const o = v.slice().sort((a, b) => a - b); return o.length ? o[Math.min(o.length - 1, Math.floor(o.length * 0.88))] : NaN; };

export function comparar(c: Curva, t: Traco): Veredito {
  const { mapa, custo } = encaixar(c.feito, t.feito), n = c.st.length, linha = new Float32Array(n).fill(NaN);
  for (let i = 0; i < n; i++) { const a = Math.floor(mapa[i]), p = t.st[a], q = t.st[Math.min(t.n - 1, a + 1)], f = mapa[i] - a; linha[i] = p === p && q === q ? p * (1 - f) + q * f : p === p ? p : q; }
  // tira pontas soltas de um ponto só
  const lisa = linha.slice(); for (let i = 1; i < n - 1; i++) { const v = [linha[i - 1], linha[i], linha[i + 1]]; if (v.every(x => x === x)) lisa[i] = meio(v); else if (!(v[0] === v[0]) && !(v[2] === v[2])) lisa[i] = NaN; }
  linha.set(lisa);
  const trecho = (a: number, b: number) => { const r: number[] = []; for (let i = Math.max(0, Math.round(a / PASSO)); i <= Math.min(n - 1, Math.floor(b / PASSO)); i++) if (linha[i] === linha[i]) r.push(linha[i]); return r; };
  const ns = c.sil.length, nuc = c.sil[c.alvo], ult = c.sil[ns - 1], tem = (x: number) => x === x, menor = (a: number, b: number) => (tem(a) && tem(b) ? Math.min(a, b) : tem(a) ? a : b);
  // altura de cada sílaba: a parte mais alta dela
  const alt = c.sil.map((s, i) => alto(trecho(s[1] + 10, Math.min(s[2] + (i === c.alvo ? 40 : -10), c.ms)))), pico = alt[c.alvo], antes = meio(trecho(0, nuc[1] - 10));
  // a queda da pergunta vem logo depois do centro, não só no fim da frase
  const logo = c.alvo < ns - 1 ? meio(trecho(nuc[2] + 90, nuc[2] + 480)) : NaN, fim = c.alvo < ns - 1 ? menor(meio(trecho(ult[1], c.ms)), meio(trecho(ult[1] + (ult[2] - ult[1]) * 0.4, c.ms))) : meio(trecho(ult[1] + (ult[2] - ult[1]) * 0.5, c.ms));
  let subiu = 0; alt.forEach((a, i) => { if (tem(a) && (!tem(alt[subiu]) || a > alt[subiu])) subiu = i; });
  const todos = Array.from(linha).filter(tem), faixa = alto(todos) - meio(todos.filter(x => x <= meio(todos))), nome = (i: number) => `«${c.sil[i][0]}»`, base = tem(antes) ? antes : tem(logo) ? logo : 0;
  const mesma = subiu === c.alvo || alt[subiu] - pico < 1.2, sobe = pico - base, cai = tem(logo) ? pico - logo : 9;
  const r = (ok: boolean, fez: Veredito['fez'], txt: string, dica?: string): Veredito => ({ ok, fez, txt, dica, linha, subiu, custo });
  if (todos.length < 6 || !tem(pico)) return r(false, 'outra', 'Quase não ouvi sua voz', 'Fale mais perto do microfone, sem sussurrar.');
  if (c.tom === 'pergunta') {
    if (mesma && sobe >= 2.6 && cai >= 2.2) return r(true, 'pergunta', `Subiu certinho no ${nome(c.alvo)}`);
    if (!mesma && alt[subiu] - base >= 2.4) return r(false, 'outra', `Você subiu no ${nome(subiu)}`, `Aqui a subida é no ${nome(c.alvo)}${c.alvo < ns - 1 ? ', e logo depois a voz já cai' : ''}.`);
    if (faixa < 2.6) return r(false, 'reta', 'Sua voz ficou reta', `Jogue a voz pra cima no ${nome(c.alvo)}, sem medo de exagerar.`);
    if (sobe >= 2.6) return r(false, 'pergunta', 'Subiu, mas não desceu logo', `Depois do ${nome(c.alvo)} a voz já cai.`);
    return r(false, 'afirma', 'Soou como afirmação', `Suba a voz no ${nome(c.alvo)}. É só isso que vira pergunta.`);
  }
  const alturaFim = meio(trecho(nuc[1] + (nuc[2] - nuc[1]) * 0.35, nuc[2]));
  if (c.tom === 'afirma') {
    const de = tem(antes) ? antes : alto(todos), subiuNoFim = tem(alturaFim) && alturaFim - de >= 2;
    if (!subiuNoFim && de - fim >= 1.2) return r(true, 'afirma', 'Desceu no fim, soou como afirmação');
    if (subiuNoFim || fim - de >= 2) return r(false, 'pergunta', 'Soou como pergunta', `No ${nome(c.alvo)} a voz desce, como quem coloca um ponto final.`);
    return r(false, 'reta', 'Faltou descer', `Deixe a voz cair no ${nome(c.alvo)}.`);
  }
  if (!mesma && c.sil[subiu][3] !== nuc[3] && alt[subiu] - pico >= 1.8) return r(false, 'pergunta', `Você subiu no ${nome(subiu)}`, `Com palavra de pergunta a força fica no ${nome(c.alvo)} e a voz desce até o fim.`);
  if (pico - fim >= 2.2) return r(true, 'afirma', 'Começou alto e desceu');
  if (fim - pico >= 1.5) return r(false, 'pergunta', 'Sua voz subiu no fim', `Com palavra de pergunta é o contrário: força no ${nome(c.alvo)} e desce até o fim.`);
  return r(false, 'reta', 'Sua voz ficou reta', `Comece forte e alto no ${nome(c.alvo)} e vá descendo.`);
}

// ---- guardar e ler as curvas certas em texto
const B = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
/** Números pequenos em duas letras cada (12 bits). */
export const escreverNumeros = (v: ArrayLike<number>, escala: number) => { let s = ''; for (let i = 0; i < v.length; i++) { const k = v[i] === v[i] ? Math.max(1, Math.min(4095, Math.round(v[i] * escala) + 2048)) : 0; s += B[k >> 6] + B[k & 63]; } return s; };
export const lerNumeros = (s: string, escala: number) => { const o = new Float32Array(s.length / 2); for (let i = 0; i < o.length; i++) { const k = B.indexOf(s[i * 2]) * 64 + B.indexOf(s[i * 2 + 1]); o[i] = k ? (k - 2048) / escala : NaN; } return o; };
export { DIM };
