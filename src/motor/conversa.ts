// Conversa guiada: entende o que a pessoa disse por padrões, corrige com o corretor do app e guarda os erros.
import { comGenero, type Ramo } from '../conteudo/conversas';
import { avaliarLivreEn } from '../ingles/conversa';
import { ingles } from '../lingua';
import { corrigir, ehNome, type Conserto } from './corretor';
import { ditas, type Avaliacao, type MarcaFala, type Trecho } from './fala';
import { foraDoDicionario, procurar, simples } from './lexico';
import { distancia, maiuscula, normalizar } from './texto';

const regex = new Map<string, RegExp>();
/** зовут ... = "зовут" e mais alguma coisa; хорош* = qualquer final; ^ no começo = a resposta é só isso; o resto é palavra inteira. */
function doPadrao(todo: string[]): RegExp {
  const k = todo.join(' '), so = todo[0] === '^', p = so ? todo.slice(1) : todo;
  let r = regex.get(k);
  if (!r) {
    const partes = p.map((t, i) => (t === '...' ? (i === 0 || i === p.length - 1 ? '\\S+(?: \\S+)*' : '(?:\\S+ )*?') : t.replace(/[^а-яa-z0-9*]/g, '').replace(/\*/g, '\\S*')));
    let s = '';
    partes.forEach((x, i) => { const meio = p[i] === '...' && i > 0 && i < p.length - 1; s += i === 0 ? x : meio ? ` ${x}` : p[i - 1] === '...' && i - 1 > 0 ? x : ` ${x}`; });
    r = new RegExp(so ? `^${s}$` : `(?:^| )${s}(?= |$)`); regex.set(k, r);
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

/** Fala livre: verde o que está certo, amarelo o que ele ouviu com dúvida, vermelho o que mudou o sentido, com o conserto. */
export function avaliarLivre(alternativas: string[], fem: boolean, texto = alternativas[0] ?? ''): Avaliacao & { consertos: Conserto[]; certa: string } {
  if (ingles()) return avaliarLivreEn(alternativas, texto);
  const nomes = new Set(texto.split(/[\s-]+/).filter((w, i) => i > 0 && /^[А-ЯЁ]/.test(w)).map(w => simples(w.replace(/[^А-Яа-яЁё-]/g, ''))));
  const ws = ditas(texto), cs = corrigir(ws.map(d => d.w), fem, nomes);
  const outras = alternativas.map(a => ditas(a).map(d => d.w)).filter(a => a.length === ws.length);
  const marcas: MarcaFala[] = ws.map((d, i) => {
    const c = cs.find(x => x.i === i);
    if (c) return c.para && outras.some(a => a[i] === simples(c.para)) ? 'quase' : 'errado';
    return d.num || nomes.has(d.w) || ehNome(d.w) || procurar(d.w).length || foraDoDicionario(d.w) ? 'certo' : 'quase';
  });
  const trechos: Trecho[] = ws.map((d, i) => { const c = cs.find(x => x.i === i); return { dito: d.w, certo: c ? c.para || '(tire)' : undefined, marca: marcas[i] }; });
  // nomes próprios voltam com a letra maiúscula que o reconhecedor escreveu
  const nome = new Map(texto.split(/[\s-]+/).map(w => w.replace(/[^А-Яа-яЁё-]/g, '')).filter(w => /^[А-ЯЁ]/.test(w)).map(w => [simples(w), w]));
  const certas = ws.map((d, i) => { const c = cs.find(x => x.i === i); return c ? c.para : nome.get(d.w) && nomes.has(d.w) ? nome.get(d.w)! : ehNome(d.w) && !procurar(d.w).length ? maiuscula(d.w) : acentuar(d.w); }).filter(Boolean);
  return { marcas, trechos, consertos: cs, certa: certas.length ? `${maiuscula(certas.join(' '))}.` : '', taxa: ws.length ? marcas.filter(m => m !== 'errado').length / ws.length : 0, ok: !cs.length, limpa: marcas.every(m => m === 'certo'), porque: cs[0]?.porque ?? '', dito: ws.map(d => d.w).join(' ') };
}

const mesmoLema = (a: string, b: string) => { const l = procurar(a).map(x => x.lema.i); return l.length > 0 && procurar(b).some(x => l.includes(x.lema.i)); };
/** Palavras que a pessoa põe em volta da resposta sem mudar o que ela quer dizer. */
const EDUCACAO = new Set('please thanks thank you yes yeah oh okay ok well hi hello sorry um uh so and'.split(' '));
/** Palavras que aparecem em quase todo pedido em inglês e, sozinhas, não dizem o que a pessoa quer. */
const APOIO = new Set(`${[...EDUCACAO].join(' ')} i me my you your he him his she her it its we us our they them their this that there here a an the some any of to for from with on in at by up
is are am was were be been do does did have has had can could will would should may might must want need like get go going got let too also just but if or then what how much`.split(/\s+/));
const NUMEROS = new Set('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand'.split(' '));
/**
 * Numa missão há poucas falas possíveis, e o que importa é a palavra que separa uma da outra (pão ou arroz).
 * Uma opção pode ter vários jeitos de dizer, e `frase` volta com o mais parecido com o que a pessoa falou.
 * Devolve qual delas a pessoa disse, ou -1 quando não dá pra saber.
 */
export function qualFala(alternativas: string[], opcoes: (string | string[])[]): { k: number; texto: string; frase: string } {
  const jeitos = opcoes.map(o => (Array.isArray(o) ? o : [o]).map(f => ({ frase: f.replace(/^\^ */, ''), so: f[0] === '^' })).map(f => ({ ...f, ws: ditas(f.frase).map(d => d.w) })));
  const ops = jeitos.map(js => js.flatMap(j => j.ws)), em = (w: string) => ops.filter(o => o.includes(w)).length;
  const base = new Set(jeitos.flatMap(js => js[0].ws)), en = ingles();
  const peso = (w: string) => (ops.length > 1 && em(w) === ops.length ? 0.25 : en && !base.has(w) && APOIO.has(w) ? 0.25 : em(w) > 1 ? 0.6 : 1);
  let melhor = { k: -1, texto: alternativas[0] ?? '', frase: '', nota: 0 };
  alternativas.forEach((texto, ordem) => {
    const ws = ditas(texto), lemas = ws.map(w => procurar(w.w).map(x => x.lema.i));
    jeitos.forEach((js, k) => js.forEach(({ frase, so, ws: o }) => {
      if (so && ws.some(x => !o.includes(x.w) && !EDUCACAO.has(x.w))) return;
      if (en) {
        const disse = (w: string) => ws.some(x => x.w === w || mesmoLema(x.w, w));
        // número trocado muda o pedido
        const ns = ops[k].filter(w => NUMEROS.has(w)), ditos = ws.filter(x => NUMEROS.has(x.w));
        if (ns.length && ditos.length && (ditos.some(x => !ns.includes(x.w)) || o.some(w => NUMEROS.has(w) && !ditos.some(x => x.w === w)))) return;
        // laranja no lugar de maçã é outro pedido, a não ser que uma soe quase igual à outra
        const falta = o.filter(w => !APOIO.has(w) && !disse(w)), sobra = ws.filter(x => !APOIO.has(x.w) && !ops[k].includes(x.w) && procurar(x.w).length);
        if (falta.length && sobra.length && !falta.some(w => sobra.some(x => distancia(w, x.w) <= Math.max(1, Math.floor(w.length / 3))))) return;
        // é preciso ter dito a maior parte do que importa, e algo que separe esta das outras opções
        const conta = o.filter(w => !APOIO.has(w) && em(w) < ops.length);
        const cheias = o.filter(w => !APOIO.has(w));
        if ((conta.length && conta.filter(disse).length / conta.length < 0.6) || (cheias.length && cheias.filter(disse).length / cheias.length < 0.5)) return;
        const naoSepara = (y: { ws: string[] }) => { const so1 = conta.filter(w => !y.ws.includes(w)); return so1.length > 0 && !so1.some(w => ws.some(x => x.w === w || (!y.ws.includes(x.w) && mesmoLema(x.w, w)))); };
        if (jeitos.some((x, j) => j !== k && x.every(naoSepara))) return;
      }
      let tem = 0, total = 0;
      for (const w of o) {
        const p = peso(w); total += p;
        if (ws.some(x => x.w === w)) tem += p;
        else { const l = procurar(w).map(x => x.lema.i); if (l.length && lemas.some(y => y.some(i => l.includes(i)))) tem += p * 0.7; }
      }
      // palavra que só existe em outra opção pesa contra
      const contra = ws.filter(x => !ops[k].includes(x.w) && em(x.w) > 0).length;
      const nota = tem / (total || 1) - contra * 0.2 - ordem * 0.02 + (en && o.join(' ') === ws.map(x => x.w).join(' ') ? 0.05 : 0);
      if (nota > melhor.nota + 1e-9) melhor = { k, texto, frase, nota };
    }));
  });
  return melhor.nota >= 0.5 ? melhor : { k: -1, texto: alternativas[0] ?? '', frase: '' };
}
