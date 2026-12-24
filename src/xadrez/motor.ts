// Regras do xadrez e o jogo da Gota. Tabuleiro 0x88: casa = linha * 16 + coluna, com a1 = 0.
export type Cor = 1 | -1; // 1 brancas, -1 pretas
export type Lance = { de: number; para: number; peca: number; come: number; vira: number; tipo: 0 | 1 | 2 | 3 }; // tipo: 1 en passant, 2 roque pequeno, 3 roque grande
export const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
const LETRA = ' PNBRQK';
const SALTOS = [33, 31, 18, 14, -33, -31, -18, -14], DIAG = [17, 15, -17, -15], RETO = [16, 1, -16, -1], TODOS = [...DIAG, ...RETO];
export const casa = (s: string) => (s.charCodeAt(1) - 49) * 16 + s.charCodeAt(0) - 97;
export const nomeCasa = (c: number) => String.fromCharCode(97 + (c & 7)) + ((c >> 4) + 1);
export const INICIO = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
type Volta = { l: Lance; roque: number; ep: number; meio: number };

export class Jogo {
  t = new Int8Array(128); // peça com sinal: positiva branca, negativa preta
  vez: Cor = 1;
  roque = 0; // 1 K, 2 Q, 4 k, 8 q
  ep = -1;
  meio = 0;
  numero = 1;
  rei: Record<string, number> = { '1': 4, '-1': 116 };
  feitos: Volta[] = [];
  chaves: string[] = [];

  constructor(fen = INICIO) {
    const [pos, vez, roque, ep, meio, n] = fen.split(' ');
    pos.split('/').forEach((l, i) => { let c = 0; for (const x of l) { if (/\d/.test(x)) { c += +x; continue; } const p = LETRA.indexOf(x.toUpperCase()), s = (7 - i) * 16 + c, cor = x === x.toUpperCase() ? 1 : -1; this.t[s] = p * cor; if (p === K) this.rei[cor] = s; c++; } });
    this.vez = vez === 'b' ? -1 : 1;
    this.roque = (roque?.includes('K') ? 1 : 0) | (roque?.includes('Q') ? 2 : 0) | (roque?.includes('k') ? 4 : 0) | (roque?.includes('q') ? 8 : 0);
    this.ep = ep && ep !== '-' ? casa(ep) : -1;
    this.meio = +(meio ?? 0); this.numero = +(n ?? 1);
    this.chaves.push(this.chave());
  }
  private posicao() {
    const ls: string[] = [];
    for (let r = 7; r >= 0; r--) { let s = '', v = 0; for (let c = 0; c < 8; c++) { const p = this.t[r * 16 + c]; if (!p) { v++; continue; } if (v) { s += v; v = 0; } s += p > 0 ? LETRA[p] : LETRA[-p].toLowerCase(); } ls.push(s + (v || '')); }
    return ls.join('/');
  }
  chave() { return `${this.posicao()} ${this.vez} ${this.roque} ${this.ep >= 0 && this.podeEp() ? this.ep : '-'}`; }
  fen() { const r = (this.roque & 1 ? 'K' : '') + (this.roque & 2 ? 'Q' : '') + (this.roque & 4 ? 'k' : '') + (this.roque & 8 ? 'q' : ''); return `${this.posicao()} ${this.vez > 0 ? 'w' : 'b'} ${r || '-'} ${this.ep >= 0 ? nomeCasa(this.ep) : '-'} ${this.meio} ${this.numero}`; }
  private podeEp() { return [15, 17].some(d => { const s = this.ep - d * this.vez; return !(s & 0x88) && this.t[s] === P * this.vez; }); }

  atacada(s: number, por: Cor): boolean {
    const t = this.t;
    for (const d of [15, 17]) { const x = s - d * por; if (!(x & 0x88) && t[x] === P * por) return true; }
    for (const d of SALTOS) { const x = s + d; if (!(x & 0x88) && t[x] === N * por) return true; }
    for (let i = 0; i < 8; i++) {
      const d = TODOS[i], reta = i > 3;
      for (let x = s + d, k = 0; !(x & 0x88); x += d, k++) { const p = t[x] * por; if (!t[x]) continue; if (p > 0 && (p === Q || p === (reta ? R : B) || (p === K && k === 0))) return true; break; }
    }
    return false;
  }
  xeque(c: Cor = this.vez) { return this.atacada(this.rei[c], -c as Cor); }

  /** Lances possíveis sem conferir se o rei fica em xeque. */
  gerar(soCaptura = false): Lance[] {
    const r: Lance[] = [], t = this.t, v = this.vez;
    const poe = (de: number, para: number, peca: number, come = 0, vira = 0, tipo: Lance['tipo'] = 0) => r.push({ de, para, peca, come, vira, tipo });
    for (let s = 0; s < 120; s++) {
      if (s & 0x88) { s += 7; continue; }
      const p = t[s] * v;
      if (p <= 0) continue;
      if (p === P) {
        const fim = v > 0 ? 7 : 0, peao = (para: number, come: number, tipo: Lance['tipo'] = 0) => { if (para >> 4 === fim) { for (const q of soCaptura && !come ? [Q] : [Q, R, B, N]) poe(s, para, P, come, q, tipo); } else poe(s, para, P, come, 0, tipo); };
        const f = s + 16 * v;
        if (!t[f] && !(f & 0x88)) { if (!soCaptura || f >> 4 === fim) peao(f, 0); if (!soCaptura && s >> 4 === (v > 0 ? 1 : 6) && !t[f + 16 * v]) poe(s, f + 16 * v, P); }
        for (const d of [15, 17]) { const x = s + d * v; if (x & 0x88) continue; if (t[x] * v < 0) peao(x, Math.abs(t[x])); else if (x === this.ep) peao(x, P, 1); }
        continue;
      }
      if (p === N || p === K) {
        for (const d of p === N ? SALTOS : TODOS) { const x = s + d; if (x & 0x88 || t[x] * v > 0) continue; if (t[x]) poe(s, x, p, Math.abs(t[x])); else if (!soCaptura) poe(s, x, p); }
        if (p === K && !soCaptura) {
          const [pq, gr, base] = v > 0 ? [1, 2, 4] : [4, 8, 116];
          if (s === base && this.roque & (pq | gr) && !this.xeque()) {
            const rival = -v as Cor;
            if (this.roque & pq && !t[base + 1] && !t[base + 2] && !this.atacada(base + 1, rival)) poe(s, base + 2, K, 0, 0, 2);
            if (this.roque & gr && !t[base - 1] && !t[base - 2] && !t[base - 3] && !this.atacada(base - 1, rival)) poe(s, base - 2, K, 0, 0, 3);
          }
        }
        continue;
      }
      for (const d of p === B ? DIAG : p === R ? RETO : TODOS) for (let x = s + d; !(x & 0x88); x += d) { if (!t[x]) { if (!soCaptura) poe(s, x, p); continue; } if (t[x] * v < 0) poe(s, x, p, Math.abs(t[x])); break; }
    }
    return r;
  }
  /** Joga sem conferir. Devolve false quando deixa o próprio rei em xeque (e o lance já foi desfeito). */
  jogar(l: Lance): boolean {
    const t = this.t, v = this.vez;
    this.feitos.push({ l, roque: this.roque, ep: this.ep, meio: this.meio });
    t[l.de] = 0; t[l.para] = (l.vira || l.peca) * v;
    if (l.tipo === 1) t[l.para - 16 * v] = 0;
    else if (l.tipo === 2) { t[l.para + 1] = 0; t[l.para - 1] = R * v; }
    else if (l.tipo === 3) { t[l.para - 2] = 0; t[l.para + 1] = R * v; }
    if (l.peca === K) { this.rei[v] = l.para; this.roque &= v > 0 ? 12 : 3; }
    for (const s of [l.de, l.para]) { if (s === 7) this.roque &= ~1; else if (s === 0) this.roque &= ~2; else if (s === 119) this.roque &= ~4; else if (s === 112) this.roque &= ~8; }
    this.ep = l.peca === P && Math.abs(l.para - l.de) === 32 ? (l.de + l.para) / 2 : -1;
    this.meio = l.peca === P || l.come ? 0 : this.meio + 1;
    if (v < 0) this.numero++;
    this.vez = -v as Cor;
    if (this.xeque(v)) { this.desfazer(); return false; }
    return true;
  }
  desfazer() {
    const u = this.feitos.pop(); if (!u) return;
    const t = this.t, l = u.l, v = -this.vez as Cor;
    this.vez = v; this.roque = u.roque; this.ep = u.ep; this.meio = u.meio; if (v < 0) this.numero--;
    t[l.de] = l.peca * v; t[l.para] = l.tipo === 1 ? 0 : -l.come * v;
    if (l.tipo === 1) t[l.para - 16 * v] = -P * v;
    else if (l.tipo === 2) { t[l.para + 1] = R * v; t[l.para - 1] = 0; }
    else if (l.tipo === 3) { t[l.para - 2] = R * v; t[l.para + 1] = 0; }
    if (l.peca === K) this.rei[v] = l.de;
  }
  legais(): Lance[] { return this.gerar().filter(l => { if (!this.jogar(l)) return false; this.desfazer(); return true; }); }
  /** Joga de verdade, guardando a posição para contar repetição. */
  mover(l: Lance) { if (this.jogar(l)) this.chaves.push(this.chave()); }
  voltar() { if (this.feitos.length) { this.desfazer(); this.chaves.pop(); } }

  san(l: Lance): string {
    const outros = this.legais();
    let s = '';
    if (l.tipo === 2) s = 'O-O'; else if (l.tipo === 3) s = 'O-O-O';
    else if (l.peca === P) s = (l.come ? `${nomeCasa(l.de)[0]}x` : '') + nomeCasa(l.para) + (l.vira ? `=${LETRA[l.vira]}` : '');
    else {
      const iguais = outros.filter(o => o.peca === l.peca && o.para === l.para && o.de !== l.de);
      const d = nomeCasa(l.de), col = iguais.some(o => (o.de & 7) === (l.de & 7)), lin = iguais.some(o => o.de >> 4 === l.de >> 4);
      s = LETRA[l.peca] + (!iguais.length ? '' : !col ? d[0] : !lin ? d[1] : d) + (l.come ? 'x' : '') + nomeCasa(l.para);
    }
    this.jogar(l); const x = this.xeque(), acaba = !this.legais().length; this.desfazer();
    return s + (x ? (acaba ? '#' : '+') : '');
  }
  deSan(san: string): Lance | undefined { const s = san.replace(/[+#!?]/g, ''); return this.legais().find(l => this.san(l).replace(/[+#]/g, '') === s); }
  deUci(u: string): Lance | undefined { const de = casa(u), para = casa(u.slice(2)), v = u[4] ? LETRA.indexOf(u[4].toUpperCase()) : 0; return this.legais().find(l => l.de === de && l.para === para && (!v || l.vira === v)); }

  fim(): 'mate' | 'afogado' | 'repeticao' | 'material' | 'cinquenta' | null {
    if (!this.legais().length) return this.xeque() ? 'mate' : 'afogado';
    if (this.meio >= 100) return 'cinquenta';
    const k = this.chaves[this.chaves.length - 1];
    if (this.chaves.filter(c => c === k).length >= 3) return 'repeticao';
    let leves = 0;
    for (let s = 0; s < 120; s++) { if (s & 0x88) continue; const p = Math.abs(this.t[s]); if (p === P || p === R || p === Q) return null; if (p === N || p === B) leves++; }
    return leves <= 1 ? 'material' : null;
  }
}

// ---- como a Gota escolhe o lance
const VALE = [0, 100, 320, 330, 500, 900, 20000];
const tab = (s: string) => { const l = s.trim().split(/\s+/).map(Number), r = new Int16Array(128); l.forEach((v, i) => { r[(7 - (i >> 3)) * 16 + (i & 7)] = v; }); return r; };
const LUGAR = [
  new Int16Array(128),
  tab('0 0 0 0 0 0 0 0 50 50 50 50 50 50 50 50 10 10 20 30 30 20 10 10 5 5 10 25 25 10 5 5 0 0 0 20 20 0 0 0 5 -5 -10 0 0 -10 -5 5 5 10 10 -20 -20 10 10 5 0 0 0 0 0 0 0 0'),
  tab('-50 -40 -30 -30 -30 -30 -40 -50 -40 -20 0 0 0 0 -20 -40 -30 0 10 15 15 10 0 -30 -30 5 15 20 20 15 5 -30 -30 0 15 20 20 15 0 -30 -30 5 10 15 15 10 5 -30 -40 -20 0 5 5 0 -20 -40 -50 -40 -30 -30 -30 -30 -40 -50'),
  tab('-20 -10 -10 -10 -10 -10 -10 -20 -10 0 0 0 0 0 0 -10 -10 0 5 10 10 5 0 -10 -10 5 5 10 10 5 5 -10 -10 0 10 10 10 10 0 -10 -10 10 10 10 10 10 10 -10 -10 5 0 0 0 0 5 -10 -20 -10 -10 -10 -10 -10 -10 -20'),
  tab('0 0 0 0 0 0 0 0 5 10 10 10 10 10 10 5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 0 0 0 5 5 0 0 0'),
  tab('-20 -10 -10 -5 -5 -10 -10 -20 -10 0 0 0 0 0 0 -10 -10 0 5 5 5 5 0 -10 -5 0 5 5 5 5 0 -5 0 0 5 5 5 5 0 -5 -10 5 5 5 5 5 0 -10 -10 0 5 0 0 0 0 -10 -20 -10 -10 -5 -5 -10 -10 -20'),
  tab('-30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -20 -30 -30 -40 -40 -30 -30 -20 -10 -20 -20 -20 -20 -20 -20 -10 20 20 0 0 0 0 20 20 20 30 10 0 0 10 30 20'),
];
const REI_FIM = tab('-50 -40 -30 -20 -20 -30 -40 -50 -30 -20 -10 0 0 -10 -20 -30 -30 -10 20 30 30 20 -10 -30 -30 -10 30 40 40 30 -10 -30 -30 -10 30 40 40 30 -10 -30 -30 -10 20 30 30 20 -10 -30 -30 -30 0 0 0 0 -30 -30 -50 -30 -30 -30 -30 -30 -30 -50');
/** Vantagem de quem joga, em centésimos de peão. */
export function avaliar(j: Jogo): number {
  let n = 0, pesadas = 0;
  for (let s = 0; s < 120; s++) {
    if (s & 0x88) { s += 7; continue; }
    const p = j.t[s]; if (!p) continue;
    const a = p > 0 ? p : -p;
    if (a !== P && a !== K) pesadas += VALE[a];
    if (a === K) continue;
    n += p > 0 ? VALE[a] + LUGAR[a][s] : -(VALE[a] + LUGAR[a][s ^ 112]);
  }
  const rei = pesadas < 2700 ? REI_FIM : LUGAR[K];
  n += rei[j.rei[1]] - rei[j.rei[-1] ^ 112];
  return n * j.vez;
}
const ordem = (l: Lance) => (l.come ? 1000 + VALE[l.come] * 10 - l.peca : 0) + (l.vira ? 800 : 0);
class Tempo extends Error {}
let limite = 0, nos = 0;
const relogio = () => { if ((++nos & 255) === 0 && Date.now() > limite) throw new Tempo(); };
function calma(j: Jogo, a: number, b: number, prof = 0): number {
  relogio();
  const base = avaliar(j);
  if (base >= b || prof > 6) return base;
  if (base > a) a = base;
  for (const l of j.gerar(true).sort((x, y) => ordem(y) - ordem(x))) {
    if (!j.jogar(l)) continue;
    let v: number;
    try { v = -calma(j, -b, -a, prof + 1); } finally { j.desfazer(); }
    if (v >= b) return v;
    if (v > a) a = v;
  }
  return a;
}
function buscar(j: Jogo, prof: number, a: number, b: number, ply: number): number {
  if (prof <= 0) return calma(j, a, b);
  relogio();
  let jogou = false;
  for (const l of j.gerar().sort((x, y) => ordem(y) - ordem(x))) {
    if (!j.jogar(l)) continue;
    jogou = true;
    let v: number;
    try { v = -buscar(j, prof - 1, -b, -a, ply + 1); } finally { j.desfazer(); }
    if (v >= b) return v;
    if (v > a) a = v;
  }
  return jogou ? a : j.xeque() ? -100000 + ply : 0;
}
const respira = () => new Promise<void>(ok => setTimeout(ok, 0));
export type Nivel = 1 | 2 | 3;
/** Nível 1 erra de propósito, 2 enxerga trocas simples, 3 pensa por até 2,5 segundos. Não trava a tela enquanto pensa. */
export async function escolherLance(j: Jogo, nivel: Nivel): Promise<Lance | undefined> {
  const raiz = j.legais();
  if (raiz.length < 2) return raiz[0];
  if (nivel === 1 && Math.random() < 0.22) return raiz[Math.floor(Math.random() * raiz.length)];
  const fim = Date.now() + (nivel === 3 ? 2500 : nivel === 2 ? 1200 : 500), max = nivel === 3 ? 6 : nivel;
  let notas = raiz.map(l => ({ l, v: ordem(l) })), pronto = notas;
  // no nível 3 só o melhor importa, então a busca pode cortar mais
  for (let prof = 1; prof <= max; prof++) {
    notas = [...notas].sort((a, b) => b.v - a.v);
    const nova: typeof notas = [];
    let melhor = -Infinity;
    try {
      for (const { l } of notas) {
        limite = fim;
        const folga = nivel === 3 ? 0 : 160;
        if (!j.jogar(l)) continue;
        let v: number;
        try {
          j.chaves.push(j.chave());
          const repete = j.chaves.filter(c => c === j.chaves[j.chaves.length - 1]).length >= 2;
          v = repete ? 0 : -buscar(j, prof - 1, -Infinity, melhor === -Infinity ? Infinity : -(melhor - folga), 1);
        } finally { j.chaves.pop(); j.desfazer(); }
        nova.push({ l, v }); if (v > melhor) melhor = v;
        await respira();
      }
      pronto = notas = nova;
    } catch (e) { if (!(e instanceof Tempo)) throw e; break; }
    if (Date.now() > fim || melhor > 90000) break;
  }
  const topo = Math.max(...pronto.map(x => x.v)), perto = nivel === 1 ? 130 : nivel === 2 ? 35 : 0;
  const bons = pronto.filter(x => x.v >= topo - perto);
  return bons[Math.floor(Math.random() * bons.length)].l;
}
