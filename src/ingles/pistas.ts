// Fichas que enganam e palavras que servem pro exercício da batida forte.
import type { Token } from '../motor/lexico';
import { embaralhar } from '../motor/texto';
import { nucleo, procurar, simples } from './lexico';
import { IGUAIS, somDe } from './porque';
import { batidas, sons } from './som';

/** Pequenas que brasileiro troca entre si: uma puxa a outra como isca. */
const FAMILIAS = ['a an the', 'do does did', "don't doesn't didn't", 'is are am', 'was were', 'has have had', 'this these', 'that those', 'much many', 'for since', 'who which', 'say tell', 'make do', 'to for', 'can could', 'will would', 'will going', 'his her', 'he she', 'him her', 'its it\'s', "their they're", "your you're", 'very much', 'than that', 'just yet', 'still already', 'where when', 'there their', 'must should', "isn't aren't", "wasn't weren't", "can't couldn't", "won't wouldn't", "haven't hasn't", 'me my I', 'us our we', 'them they', 'if when', 'too enough', 'so such', 'every all', 'been gone', 'been be'].map(x => x.split(' '));
/** in, on e at: só entra a que fica errada mesmo. Na rua ou no hotel, mais de uma serve. */
function troca(t: Token, frase: string): string[] {
  const w = simples(nucleo(t.w));
  switch (t.motivo) {
    case 'on.dia': case 'in.mes': case 'in.parte': case 'at.hora': return embaralhar(['in', 'on', 'at'].filter(x => x !== w));
    case 'in.lugar': return /street|bus|train|plane|farm|corner/i.test(frase) ? [] : ['on'];
    case 'at.lugar': return /beach|corner|farm/i.test(frase) ? [] : ['on'];
    case 'on.lugar': return /street|bus|train|plane|corner|beach|photo|picture/i.test(frase) ? [] : ['in'];
  }
  return [];
}
/** A mesma palavra em outra forma, ou a vizinha que costuma entrar no lugar dela. */
export function parecidas(ts: Token[], usadas: Set<string>, max: number): string[] {
  const r: string[] = [], frase = ts.map(t => t.w).join(' '), poe = (w?: string) => { if (!w || r.length >= max || /\s/.test(w) || usadas.has(simples(w))) return false; usadas.add(simples(w)); r.push(w); return true; };
  // as que mudam de forma por causa da frase vêm primeiro: é nelas que se erra
  const peso = (t: Token) => (/^(s|v|h|d|m|g|t|b|jv|jp|e|f|a|x|pl\.q|mais|omais)$/.test(t.motivo ?? '') ? 0 : /^(in|on|at|for|since|an|aa|est|qt|o|oh)/.test(t.motivo ?? '') ? 1 : 2);
  for (const t of embaralhar(ts).sort((a, b) => peso(a) - peso(b) + (Math.random() - 0.5) * 0.9)) {
    if (r.length >= max) break;
    const w = simples(nucleo(t.w)), l = t.lema;
    if (/^(in|on|at)$/.test(w)) { if (troca(t, frase).some(poe)) continue; else if (l?.cl === 'o') continue; }
    const fam = embaralhar(FAMILIAS.filter(f => f.includes(w))).flatMap(f => embaralhar(f.filter(x => x !== w)));
    if (fam.some(poe)) continue;
    if (!l || l.dic === 'be' || !/^[nva]$/.test(l.cl) || l.formas.length < 2) continue;
    if (l.cl === 'n' && l.dic[0] !== l.dic[0].toLowerCase()) continue;
    embaralhar(l.formas.filter(f => f && simples(f) !== w)).some(poe);
  }
  return r;
}

/** Escritas que soam igualzinho (their, there): no ditado de uma palavra solta, todas valem. */
export const homofonos = (w: string) => { const s = simples(nucleo(w)), som = somDe(s); return som ? IGUAIS.map(p => p[0]).filter(x => x !== s && somDe(x) === som) : []; };

const gruposDeVogal = (w: string) => (w.replace(/e$/, '').match(/[aeiouy]+/g) ?? []).length;
/** A escrita engana: tem mais vogal escrita que batida falada (worked, clothes, comfortable). */
export const escritaEngana = (w: string) => { const s = simples(nucleo(w)); return gruposDeVogal(s) > batidas(sons(s)).length; };
export function servePraBatida(ru: string): boolean {
  const w = nucleo(ru);
  if (/\s/.test(ru.trim()) || !w || w.includes("'") || !procurar(w).length) return false;
  const n = batidas(sons(w)).length;
  return n >= 2 ? n <= 5 : n === 1 && (escritaEngana(w) || /^s[tpkmnlcw]/i.test(w) && w.length > 3);
}
