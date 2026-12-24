// Conversa guiada: entende o que a pessoa disse por padrões, corrige com o corretor do app e guarda os erros.
import { comGenero, type Ramo } from '../conteudo/conversas';
import { corrigir, type Conserto } from './corretor';
import { ditas, type Avaliacao, type MarcaFala, type Trecho } from './fala';
import { foraDoDicionario, procurar, simples } from './lexico';
import { normalizar } from './texto';

const regex = new Map<string, RegExp>();
/** зовут ... = "зовут" e mais alguma coisa; хорош* = qualquer final; o resto é palavra inteira. */
function doPadrao(p: string[]): RegExp {
  const k = p.join(' ');
  let r = regex.get(k);
  if (!r) {
    const partes = p.map((t, i) => (t === '...' ? (i === 0 || i === p.length - 1 ? '\\S+(?: \\S+)*' : '(?:\\S+ )*?') : t.replace(/[^а-я0-9*]/g, '').replace(/\*/g, '\\S*')));
    let s = '';
    partes.forEach((x, i) => { const meio = p[i] === '...' && i > 0 && i < p.length - 1; s += i === 0 ? x : meio ? ` ${x}` : p[i - 1] === '...' && i - 1 > 0 ? x : ` ${x}`; });
    r = new RegExp(`(?:^| )${s}(?= |$)`); regex.set(k, r);
  }
  return r;
}
const prepara = (padrao: string[], fem: boolean) => normalizarPadrao(comGenero(padrao.join(' '), fem));
const normalizarPadrao = (s: string) => s.toLowerCase().replace(/[`\u0301]/g, '').replace(/ё/g, 'е').replace(/-/g, ' ').split(/\s+/).filter(Boolean);

export function combina(texto: string, padroes: string[][], fem: boolean): boolean {
  const t = normalizar(texto), n = ditas(texto).map(d => d.w).join(' ');
  return padroes.some(p => { const r = doPadrao(prepara(p, fem)); return r.test(t) || (n !== t && r.test(n)); });
}
/** Qual resposta a pessoa deu? Olha primeiro o que o reconhecedor achou mais provável. */
export function reconhecer(alternativas: string[], ramos: Ramo[], fem: boolean): { ramo: Ramo; texto: string } | null {
  for (const texto of alternativas) for (const ramo of ramos) if (combina(texto, ramo.padroes, fem)) return { ramo, texto };
  return null;
}

/** Põe a marca da força numa palavra quando só existe um jeito de falar aquela grafia. */
export function acentuar(w: string): string {
  const fs = new Set(procurar(w).map(x => x.lema.formas[x.forma]).filter(f => f && simples(f) === simples(w)));
  return fs.size === 1 ? [...fs][0].toLowerCase() : w;
}
const maiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Fala livre: verde o que está certo, amarelo o que ele ouviu com dúvida, vermelho o que mudou o sentido, com o conserto. */
export function avaliarLivre(alternativas: string[], fem: boolean, texto = alternativas[0] ?? ''): Avaliacao & { consertos: Conserto[]; certa: string } {
  const ws = ditas(texto), cs = corrigir(ws.map(d => d.w), fem);
  const outras = alternativas.map(a => ditas(a).map(d => d.w)).filter(a => a.length === ws.length);
  const nomes = new Set(texto.split(/\s+/).filter((w, i) => i > 0 && /^[А-ЯЁ]/.test(w)).map(w => simples(w.replace(/[^А-Яа-яЁё-]/g, ''))));
  const marcas: MarcaFala[] = ws.map((d, i) => {
    const c = cs.find(x => x.i === i);
    if (c) return c.para && outras.some(a => a[i] === simples(c.para)) ? 'quase' : 'errado';
    return d.num || nomes.has(d.w) || procurar(d.w).length || foraDoDicionario(d.w) ? 'certo' : 'quase';
  });
  const trechos: Trecho[] = ws.map((d, i) => { const c = cs.find(x => x.i === i); return { dito: d.w, certo: c ? c.para || '(tire)' : undefined, marca: marcas[i] }; });
  // nomes próprios voltam com a letra maiúscula que o reconhecedor escreveu
  const nome = new Map(texto.split(/\s+/).map(w => w.replace(/[^А-Яа-яЁё-]/g, '')).filter(w => /^[А-ЯЁ]/.test(w)).map(w => [simples(w), w]));
  const certas = ws.map((d, i) => { const c = cs.find(x => x.i === i); return c ? c.para : nomes.has(d.w) ? nome.get(d.w)! : acentuar(d.w); }).filter(Boolean);
  return { marcas, trechos, consertos: cs, certa: certas.length ? `${maiuscula(certas.join(' '))}.` : '', taxa: ws.length ? marcas.filter(m => m !== 'errado').length / ws.length : 0, ok: !cs.length, limpa: marcas.every(m => m === 'certo'), porque: cs[0]?.porque ?? '', dito: ws.map(d => d.w).join(' ') };
}
