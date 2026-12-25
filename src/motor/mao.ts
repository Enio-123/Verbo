// Confere o que a pessoa escreveu com o dedo comparando com o traço da letra de mão. Tudo no aparelho, sem internet.
import { ALFABETO_MAO, letraMao, palavraMao, type Traco } from '../conteudo/letras';

export type Desenho = Traco[];
const dist = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Pontos a cada `passo` unidades ao longo do traço. */
export function espacar(t: Traco, passo = 6): Traco {
  if (t.length < 2) return t.slice();
  const r: Traco = [t[0]];
  let falta = passo;
  for (let i = 1; i < t.length; i++) {
    let a = t[i - 1]; const b = t[i]; let d = dist(a, b);
    while (d >= falta) { const f = falta / d; a = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; r.push(a); d -= falta; falta = passo; }
    falta -= d;
  }
  return r;
}
const caixa = (d: Desenho) => { const ps = d.flat(), xs = ps.map(p => p[0]), ys = ps.map(p => p[1]); return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; };
const perto = (p: [number, number], ps: Traco) => { let m = Infinity; for (const q of ps) { const d = dist(p, q); if (d < m) m = d; } return m; };

export type Nota = { nota: number; cobre: number; dentro: number; /** pedaços do modelo que ficaram sem traço */ faltou: Traco; /** pontos seus fora do caminho */ fora: Traco; contrario: boolean };
function comparar(desenho: Desenho, modelo: Desenho, folga: number): Nota {
  const u = desenho.flatMap(t => espacar(t)), m = modelo.flatMap(t => espacar(t));
  if (u.length < 3) return { nota: 0, cobre: 0, dentro: 0, faltou: m, fora: [], contrario: false };
  const faltou = m.filter(p => perto(p, u) > folga), fora = u.filter(p => perto(p, m) > folga);
  const cobre = 1 - faltou.length / m.length, dentro = 1 - fora.length / u.length;
  // sentido: em cada traço comprido do modelo, a mão tem que andar do começo pro fim
  let certo = 0, trocado = 0;
  for (const t of modelo) {
    const e = espacar(t); if (e.length < 12) continue;
    let ant = -1, soma = 0;
    for (const p of u) { let k = -1, d = folga * 0.8; e.forEach((q, i) => { const x = dist(p, q); if (x < d) { d = x; k = i; } }); if (k >= 0) { if (ant >= 0 && Math.abs(k - ant) < 8) soma += Math.sign(k - ant); ant = k; } }
    if (soma < -6) trocado++; else certo++;
  }
  return { nota: Math.min(cobre, dentro), cobre, dentro, faltou, fora, contrario: trocado > certo };
}
/** Por cima do guia: a posição conta. */
export const conferirNoGuia = (desenho: Desenho, modelo: Desenho) => comparar(desenho, modelo, 18);

// ---- sem guia: compara o formato. Cada ponto leva a direção do traço, senão um arco em cima passa por um arco embaixo.
type Pd = { x: number; y: number; c: number; s: number };
function comDirecao(d: Desenho, passo: number): Pd[] {
  return d.flatMap(t => { const e = espacar(t, passo); return e.map((p, i) => { const a = e[Math.max(0, i - 1)], b = e[Math.min(e.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy) || 1; return { x: p[0], y: p[1], c: dx / l, s: dy / l }; }); });
}
const PESO = 26;
function custo(us: Pd[], ms: Pd[], teto: number): number {
  let soma = 0; const lim = teto * us.length;
  for (const u of us) {
    let m = 1e9;
    for (const q of ms) { const dx = u.x - q.x, dy = u.y - q.y, d2 = dx * dx + dy * dy; if (d2 >= m * m) continue; const k = u.c * q.c + u.s * q.s, v = Math.sqrt(d2) + PESO * (1 - (k < 0 ? -k : k)); if (v < m) m = v; }
    soma += m < 60 ? m : 60;
    if (soma > lim) return 60;
  }
  return soma / us.length;
}
/** Distância média de formato entre o desenho e o modelo, em centésimos da altura da letra. Quanto menor, mais parecido. */
export function distanciaDeForma(desenho: Desenho, modelo: Desenho, passo = 10, teto = 60): { d: number; ajuste: (p: [number, number]) => [number, number] } {
  const a = caixa(desenho), b = caixa(modelo), la = Math.max(8, a.x1 - a.x0), ha = Math.max(8, a.y1 - a.y0), lb = b.x1 - b.x0, hb = b.y1 - b.y0;
  const mod = comDirecao(modelo, passo);
  let melhor = { d: 60, ajuste: (p: [number, number]) => p };
  for (const ex of [lb / la, hb / ha]) for (const inc of [0, 0.16, -0.16]) {
    const ey = hb / ha;
    const f = ([x, y]: [number, number]): [number, number] => { const Y = (y - a.y0) * ey; return [(x - a.x0) * ex + inc * Y, Y + b.y0]; };
    const d = desenho.map(t => t.map(f)), c = caixa(d);
    // depois de inclinar, a largura muda: acerta de novo
    const k = ex === lb / la ? lb / Math.max(8, c.x1 - c.x0) : 1, dx = (b.x0 + b.x1) / 2 - ((c.x0 + c.x1) / 2) * k;
    const g = (p: [number, number]): [number, number] => { const [x, y] = f(p); return [x * k + dx, y]; };
    const us = comDirecao(desenho.map(t => t.map(g)), passo), t = Math.min(teto, melhor.d) * 2;
    const ida = custo(us, mod, t); if (ida >= 60) continue;
    const v = (ida + custo(mod, us, t)) / 2;
    if (v < melhor.d) melhor = { d: v, ajuste: g };
  }
  return melhor;
}
const proporcao = (d: Desenho) => { const k = caixa(d); return Math.log((k.y1 - k.y0 + 8) / (k.x1 - k.x0 + 8)); };
/** Com que letra o desenho mais parece, da mais parecida para a menos. */
export function comQueParece(desenho: Desenho): { c: string; d: number }[] {
  const h = proporcao(desenho), cs = ALFABETO_MAO.filter(c => c !== 'ё').map(c => { const m = letraMao(c)!.tracos; return { c, m, p: Math.abs(proporcao(m) - h) }; });
  let melhor = 60;
  return cs.sort((a, b) => a.p - b.p).map(({ c, m, p }) => { const d = distanciaDeForma(desenho, m, 12, melhor + 8).d + p * 9; if (d < melhor) melhor = d; return { c, d }; }).sort((a, b) => a.d - b.d);
}
export const LIMITE_LIVRE = 13;
export type NotaLivre = { ok: boolean; d: number; parece?: string; faltou: Traco };
/** Letra ou palavra escrita sem guia. */
export function conferirLivre(desenho: Desenho, modelo: Desenho, letra?: string): NotaLivre {
  if (desenho.flat().length < 3) return { ok: false, d: 60, faltou: modelo.flat() };
  const { d, ajuste } = distanciaDeForma(desenho, modelo, 8), meu = desenho.map(t => t.map(ajuste)), n = comparar(meu, modelo, 20);
  if (letra) { const r = comQueParece(desenho)[0]; if (r.c !== letra && r.d < d - 2.5) return { ok: false, d, parece: r.c, faltou: n.faltou }; }
  return { ok: d <= LIMITE_LIVRE && n.cobre > 0.7, d, faltou: n.faltou };
}
/** Seguir o caminho não basta: outra letra desenhada por cima do modelo também cobre boa parte dele. Diz com o que parece, ou '' se só não dá pra ler. */
export function outraPorCima(desenho: Desenho, modelo: Desenho, alvo: string, letra: boolean, guia: boolean): string | null {
  if (!letra) return distanciaDeForma(desenho, modelo).d < (guia ? 11 : 9.5) ? null : '';
  const p = comQueParece(desenho), eu = p.find(x => x.c === alvo);
  return !eu || p[0].c === alvo || eu.d - p[0].d < (guia ? 4.5 : 1.5) ? null : p[0].c;
}

export const modeloDe = (p: string): Desenho => palavraMao(p).letras.flatMap(l => l.tracos);
/** Palavra comprida vira pedaços de até seis letras, para o dedo caber. */
export function pedacos(p: string): string[] {
  const w = p.replace(/`/g, '');
  if (w.length <= 7) return [w];
  const n = Math.ceil(w.length / 6), t = Math.ceil(w.length / n);
  return Array.from({ length: n }, (_, i) => w.slice(i * t, (i + 1) * t)).filter(Boolean);
}
