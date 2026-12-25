// O curso de inglês é escrito em linhas, uma unidade por bloco. O primeiro sinal diz o que a linha é:
// @id | nível | título
// D explicação curta (aparece na regra da parada)
// W inglês = português ~ outra tradução ; outra #desenho
// F inglês = português ~ outra tradução ; outra ^ outro inglês ; outro
// G inglês com ___ = português | certa | errada: por quê | errada: por quê
// P Q + - ? R B S I L são do método, os mesmos do russo (metodo/ler.ts)
import type { Frase, Lacuna, Nivel, Palavra, Unidade } from '../tipos';

const lista = (s?: string) => { const r = s?.split(';').map(x => x.trim()).filter(Boolean); return r?.length ? r : undefined; };
/** Separa "a = b" no primeiro sinal de igual com espaço dos dois lados. */
const lados = (s: string): [string, string] => { const i = s.indexOf(' = '); return i < 0 ? [s.trim(), ''] : [s.slice(0, i).trim(), s.slice(i + 3).trim()]; };

function palavra(s: string): Palavra {
  const [ru, resto] = lados(s), m = resto.match(/^(.*?)(?: ~ (.*?))?(?: #(\S+))?$/)!;
  return { ru, pt: m[1].trim(), alt: lista(m[2]), img: m[3] };
}
function frase(s: string): Frase {
  const [ru, resto] = lados(s), m = resto.match(/^(.*?)(?: ~ (.*?))?(?: \^ (.*))?$/)!;
  return { ru, pt: m[1].trim(), ptAlt: lista(m[2]), ruAlt: lista(m[3]) };
}
function lacuna(s: string): Lacuna {
  const [a, ...ops] = s.split('|').map(x => x.trim()), [ru, pt] = lados(a);
  return { ru, pt, op: ops.map((o, k) => (k ? o.split(': ')[0].trim() : o)) };
}
/** Texto do método de cada unidade, guardado cru: só é lido quando alguém abre a parada. */
export const METODO_EN = new Map<string, string>();

export function lerCurso(texto: string): Unidade[] {
  return texto.split(/^@/m).slice(1).map(bloco => {
    const fim = bloco.indexOf('\n'), [id, nivel, titulo] = bloco.slice(0, fim).split('|').map(x => x.trim());
    const u: Unidade = { id, nivel: nivel as Nivel, titulo, dica: '', palavras: [], frases: [], lacunas: [] };
    METODO_EN.set(id, bloco.slice(fim + 1));
    for (const crua of bloco.slice(fim + 1).split('\n')) {
      const l = crua.trim(), resto = l.slice(2).trim();
      if (l[1] !== ' ') continue;
      if (l[0] === 'W') u.palavras.push(palavra(resto));
      else if (l[0] === 'F') u.frases.push(frase(resto));
      else if (l[0] === 'G') u.lacunas!.push(lacuna(resto));
      else if (l[0] === 'D') u.dica = resto;
    }
    return u;
  });
}
