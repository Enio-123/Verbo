// O que uma história tem de novo pra esta pessoa e quanto dela já dá pra ler.
import { historias, type Historia } from '../conteudo/historias';
import { FORA } from '../dados/foraDaTrilha';
import { FORA_EN } from '../dados/foraDaTrilhaEn';
import { analisar, foraDoDicionario, nucleo, simples, type Token } from './lexico';

export type PalavraNova = { ru: string; pt: string };
const forma = (t: Token) => simples(nucleo(t.w));
const ehGota = (t: Token) => /^(гот(а|ы|е|у|ой)|gota('s)?)$/.test(forma(t));
type Preparada = { novas: { lemas: Set<number>; formas: Set<string> }; fora: Set<string>; linhas: Token[][] };
const prontas = new Map<string, Preparada>();
function preparar(h: Historia): Preparada {
  let p = prontas.get(h.id);
  if (!p) {
    const lemas = new Set<number>(), formas = new Set<string>();
    for (const n of h.novas) for (const t of analisar(n.ru)) { if (t.lema) lemas.add(t.lema.i); formas.add(forma(t)); }
    p = { novas: { lemas, formas }, fora: new Set((FORA[h.id] ?? FORA_EN[h.id] ?? '').split(' ').filter(Boolean)), linhas: h.linhas.map(l => analisar(l.ru)) };
    prontas.set(h.id, p);
  }
  return p;
}
const daHistoria = (p: Preparada, t: Token) => (!!t.lema && p.novas.lemas.has(t.lema.i)) || p.novas.formas.has(forma(t));

/** Em cada linha, as palavras pra marcar: as novas da história e as que a trilha ainda não tinha mostrado e a pessoa também não aprendeu. */
export function novidades(h: Historia, sabe: Set<number>): { marcas: Set<number>[]; outras: PalavraNova[] } {
  const p = preparar(h), outras = new Map<string, PalavraNova>();
  const marcas = p.linhas.map(ts => new Set(ts.flatMap((t, i) => {
    if (daHistoria(p, t)) return [i];
    if (!p.fora.has(forma(t)) || (t.lema && sabe.has(t.lema.i))) return [];
    const x = t.lema ? { ru: t.lema.dic, pt: t.lema.pt } : foraDoDicionario(nucleo(t.w));
    if (x && !outras.has(x.pt)) outras.set(x.pt, { ru: 'dic' in x ? x.dic : x.ru, pt: x.pt });
    return [i];
  })));
  return { marcas, outras: [...outras.values()] };
}
/**
 * De 0 a 1: `sabe` conta o texto inteiro; `trilha` deixa de fora o que a história traz de novo, que já vem traduzido.
 * O nome da mascote não conta.
 */
export function leituraDasHistorias(sabe: (lema: number) => boolean): { id: string; sabe: number; trilha: number }[] {
  return historias().map(h => {
    const p = preparar(h), ts = p.linhas.flat().filter(t => !ehGota(t)), certo = (t: Token) => !!t.lema && sabe(t.lema.i);
    const base = ts.filter(t => certo(t) || !(daHistoria(p, t) || p.fora.has(forma(t))));
    return { id: h.id, sabe: ts.filter(certo).length / Math.max(1, ts.length), trilha: base.filter(certo).length / Math.max(1, base.length) };
  });
}
