// Entende um lance dito em russo.
import type { Trecho } from '../motor/fala';
import { simples } from '../motor/lexico';
import { nomeCasa, type Jogo, type Lance } from './motor';

const so = (l: string) => l.split(' ');
const COLUNA: Record<string, string[]> = { a: so('а a эй'), b: so('бэ б бе b би бы в'), c: so('цэ ц це с c се си цы'), d: so('дэ д де d ди да'), e: so('е e э и йе ее я'), f: so('эф ф f ев эфф ф. эм'), g: so('жэ ж же г гэ ге g джи уже'), h: so('аш ш h ашь ваш наш аж х ах')};
const NUMERO: Record<string, string[]> = { 1: so('1 один раз одна первый'), 2: so('2 два две'), 3: so('3 три'), 4: so('4 четыре'), 5: so('5 пять'), 6: so('6 шесть'), 7: so('7 семь'), 8: so('8 восемь') };
const PECAS: [number, RegExp][] = [[6, /^корол[ьяею]|^королем/], [5, /^ферз|^королев/], [4, /^лад[ьеи]/], [3, /^слон/], [2, /^кон[ьяюе]|^кони/], [1, /^пешк/]];
const acha = (m: Record<string, string[]>, w: string) => Object.keys(m).find(k => m[k].includes(w));

/** Lances legais que combinam com o que foi dito. Lista vazia: não deu pra entender ou o lance não existe. */
export function lancesDitos(texto: string, legais: Lance[]): Lance[] {
  const ws = simples(texto).replace(/([а-яa-z])(\d)/g, '$1 $2').replace(/(\d)([а-яa-z])/g, '$1 $2').replace(/[^а-яa-z\d\s]/g, ' ').split(/\s+/).filter(Boolean);
  if (ws.some(w => /^рокир/.test(w))) { const longa = ws.some(w => /^длин/.test(w)), curta = ws.some(w => /^корот/.test(w)); return legais.filter(l => (l.tipo === 2 && !longa) || (l.tipo === 3 && !curta)); }
  let peca = 0, vira = 0; const casas: string[] = [], soltas: string[] = [];
  for (let i = 0; i < ws.length; i++) {
    const p = PECAS.find(([, r]) => r.test(ws[i]))?.[0];
    if (p) { if (casas.length) vira = p; else if (!peca) peca = p; continue; }
    const n = ws[i + 1] ? acha(NUMERO, ws[i + 1]) : undefined, c = acha(COLUNA, ws[i]);
    if (c && n) { casas.push(c + n); i++; } else if (c) soltas.push(c);
  }
  const alvo = casas[casas.length - 1];
  if (!alvo) return [];
  const deLa = casas.length > 1 ? casas[0] : undefined;
  let r = legais.filter(l => nomeCasa(l.para) === alvo && (!deLa || nomeCasa(l.de) === deLa));
  // sem nome de peça, é peão; se nenhum peão chega lá, vale a única peça que chega
  const comPeca = r.filter(l => l.peca === (peca || 1));
  r = peca || comPeca.length ? comPeca : r;
  if (r.length > 1 && soltas.length) { const s = r.filter(l => nomeCasa(l.de)[0] === soltas[0]); if (s.length) r = s; }
  if (r.length > 1 && r.every(l => l.vira)) r = r.filter(l => l.vira === (vira || 5));
  return r;
}
const PALAVRA_DE_LANCE = /^(на|с|бер[её]т|бью|беру|бьет|бьёт|возьму|взял|взяла|ход|хожу|рокиров.*|коротк.*|длинн.*|шах|мат|превра.*)$/;
/** Cada palavra do lance dito: verde quando é peça, coluna, número ou palavra de lance; amarela quando não deu pra encaixar. */
export function coresDoLance(texto: string): { dito: string; trechos: Trecho[] } {
  const ws = texto.replace(/[.,!?]/g, '').split(/\s+/).filter(Boolean);
  const entende = (w: string) => { const s = simples(w); return PALAVRA_DE_LANCE.test(s) || PECAS.some(([, r]) => r.test(s)) || !!acha(COLUNA, s) || !!acha(NUMERO, s) || /^[а-яa-h]{1,2}-?[1-8]$/.test(s); };
  return { dito: ws.join(' '), trechos: ws.map(w => ({ dito: w, marca: entende(w) ? 'certo' : 'quase' })) };
}
export function entenderLance(alternativas: string[], j: Jogo): { lances: Lance[]; texto: string } {
  const legais = j.legais();
  let varios: Lance[] = [], texto = alternativas[0] ?? '';
  for (const a of alternativas) { const r = lancesDitos(a, legais); if (r.length === 1) return { lances: r, texto: a }; if (r.length > varios.length) { varios = r; texto = a; } }
  return { lances: varios, texto };
}
