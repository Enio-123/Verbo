// Fala livre em inglês: olha palavra por palavra do jeito que a pessoa disse e mostra o conserto no mesmo lugar.
import type { Avaliacao, MarcaFala, Trecho } from '../motor/fala';
import { corrigirEn, existe, grafia, type ConsertoEn } from './corretor';
import { nucleo, procurar } from './lexico';
import { cortar, expandir } from './texto';

/** do not vira don't, i am vira I'm: o conserto sai do jeito que se fala. */
const COLA: [RegExp, string][] = [[/\bcan not\b/g, "can't"], [/\bwill not\b/g, "won't"], [/\b(do|does|did|is|are|was|were|have|has|had|could|would|should) not\b/g, "$1n't"], [/\bi am\b/gi, "I'm"], [/\b(he|she|it) is\b/gi, "$1's"], [/\b(you|we|they) are\b/gi, "$1're"]];
const colar = (s: string) => COLA.reduce((t, [r, v]) => t.replace(r, v), s);
const grande = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const PERGUNTA = /^(who|what|where|when|why|which|whose|how|do|does|did|can|could|would|will|should|is|are|am|was|were|have|has)\b/i;

/** Letra maiúscula no meio da frase, em palavra que não pede: é nome de alguém. */
function ehNome(crus: string[], i: number) {
  const n = nucleo(crus[i]);
  return i > 0 && /^[A-Z][a-z]+$/.test(n) && !/[.!?:]["”’)]*$/.test(crus[i - 1]) && !/^["“]/.test(crus[i]) && grafia(n.toLowerCase()) === n.toLowerCase() && !procurar(n).some(x => 'or'.includes(x.lema.cl));
}
type Aberta = { crus: string[]; ws: string[]; de: number[]; pausa: number[] };
/** Abre a fala em palavras simples e lembra de qual palavra escrita cada uma veio. */
function abrir(texto: string): Aberta {
  const crus = texto.trim().split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w));
  const partes = crus.flatMap((w, i) => cortar(w).map(x => ({ w: x, i }))), ex = expandir(partes.map(p => p.w));
  const ws: string[] = [], de: number[] = [], pausa: number[] = [];
  ex.forEach((r, k) => r.forEach((w, n) => {
    const ultima = n === r.length - 1 && partes[k + 1]?.i !== partes[k].i, cru = crus[partes[k].i];
    // brother's e years' não podem ser confundidos com brothers e years, nem Mark, o nome, com mark, o verbo
    ws.push((r.length === 1 && /['’]s?[^A-Za-z]*$/.test(cru)) || ehNome(crus, partes[k].i) ? `${w}'` : w); de.push(partes[k].i);
    pausa.push(!ultima ? 0 : /[.!?…]["”’)]*$/.test(cru) ? 2 : /[,;:]["”’)]*$/.test(cru) ? (/^(yes|yeah|no|sure|well|oh|ok|okay|hi|hello|hey|thanks|sorry)\b/i.test(cru) ? 2 : 1) : 0);
  }));
  return { crus, ws, de, pausa };
}
export function consertos(texto: string): ConsertoEn[] { const a = abrir(texto); return corrigirEn(a.ws, a.pausa); }

/** Verde o que está certo, amarelo a palavra que não existe ou que o celular ouviu com dúvida, vermelho o que muda, com o conserto. */
export function avaliarLivreEn(alternativas: string[], texto = alternativas[0] ?? ''): Avaliacao & { consertos: ConsertoEn[]; certa: string } {
  const { crus, ws, de, pausa } = abrir(texto), cs = corrigirEn(ws, pausa);
  const outras = alternativas.filter(a => a !== texto).map(abrir).filter(a => a.ws.length === ws.length);
  const marcas: MarcaFala[] = [], trechos: Trecho[] = [], certas: string[] = [];
  crus.forEach((cru, i) => {
    const meus = ws.map((_, k) => k).filter(k => de[k] === i), meu = cs.filter(c => meus.includes(c.i)), n = nucleo(cru) || cru;
    if (!meu.length) {
      const sabe = (i > 0 && /^[A-Z]/.test(n)) || meus.every(k => existe(ws[k].replace(/'$/, '')));
      const g = /^[a-z]+$/.test(n) ? grafia(n) : n;
      marcas.push(sabe ? 'certo' : 'quase'); trechos.push({ dito: n, marca: marcas[i] }); certas.push(cru.replace(n, g));
      return;
    }
    const novo = meus.map(k => { const c = meu.find(x => x.i === k); return c ? c.para : ws[k].replace(/'$/, "'s"); }).filter(Boolean).join(' ').split(' ').map(grafia).join(' ');
    const certo = /['’]/.test(cru) || / not$/.test(novo) ? colar(novo) : novo;
    const duvida = meu.every(c => c.para && outras.some(o => o.ws[c.i] === c.para));
    marcas.push(duvida ? 'quase' : 'errado'); trechos.push({ dito: n, certo: certo || '(tire)', marca: marcas[i] });
    if (certo) certas.push(cru.replace(n, certo)); else if (/[.,!?;:]$/.test(cru) && certas.length) certas.push(certas.pop()!.replace(/[.,!?;:]*$/, cru.slice(-1)));
  });
  let certa = grande(certas.join(' ')).replace(/([.!?]\s+)([a-z])/g, (_, a, b) => a + b.toUpperCase());
  if (!/\bd(o|oes|id) not\b/i.test(texto)) certa = certa.replace(/\b(do|does|did) not\b/gi, "$1n't");
  if (certa && !/[.!?…]["”]?$/.test(certa)) certa += PERGUNTA.test(certa) ? '?' : '.';
  return { marcas, trechos, consertos: cs, certa, taxa: crus.length ? marcas.filter(m => m !== 'errado').length / crus.length : 0, ok: !cs.length, limpa: marcas.every(m => m === 'certo'), porque: cs[0]?.porque ?? '', dito: texto.trim() };
}
