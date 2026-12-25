import alfabeto from './textos/alfabeto';
import a1 from './textos/a1';
import a2 from './textos/a2';
import b1 from './textos/b1';
import b2 from './textos/b2';
import c1 from './textos/c1';
import { METODO_EN } from '../curso/ingles/ler';
import { lerMetodo } from './ler';
import { Metodo } from './tipos';

const textos: [RegExp, string][] = [[/^alf/, alfabeto], [/^a1/, a1], [/^a2/, a2], [/^b1/, b1], [/^b2/, b2], [/^c1/, c1]];
const lidos = new Map<string, Metodo | null>();

export function metodoDe(id: string): Metodo | null {
  const pronto = lidos.get(id);
  if (pronto !== undefined) return pronto;
  const en = METODO_EN.get(id);
  if (en !== undefined) { const m = lerMetodo(id, en); lidos.set(id, m); return m; }
  const texto = textos.find(([r]) => r.test(id))?.[1] ?? '';
  const i = texto.indexOf(`\n@${id}\n`);
  let m: Metodo | null = null;
  if (i >= 0) {
    const ini = i + id.length + 3;
    const fim = texto.indexOf('\n@', ini);
    m = lerMetodo(id, texto.slice(ini, fim < 0 ? undefined : fim));
  }
  lidos.set(id, m);
  return m;
}
