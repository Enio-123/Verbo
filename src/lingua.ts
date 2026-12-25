// A língua que o app está ensinando agora. O russo e o inglês moram no mesmo app, cada um com a sua cor, o seu curso e a sua viagem.
import { curso, CURSOS } from './curso';
import { tema, vestir, type Lingua } from './theme';

export type { Lingua };
export const ingles = () => tema.lingua === 'en';
type Jeito = { /** russo, inglês */ nome: string; Nome: string; /** chapéu da Gota e bandeira */ chapeu: 'ru' | 'us'; voz: string };
const JEITO: Record<Lingua, Jeito> = {
  ru: { nome: 'russo', Nome: 'Russo', chapeu: 'ru', voz: 'ru-RU' },
  en: { nome: 'inglês', Nome: 'Inglês', chapeu: 'us', voz: 'en-US' },
};
export const jeito = (l: Lingua = tema.lingua) => JEITO[l];

/** Troca a língua e o fundo do app. Quem chama desenha a tela de novo do zero. */
export function trocarLingua(claro: boolean, l: Lingua) {
  vestir(claro, l);
  curso.splice(0, curso.length, ...CURSOS[l]);
}
/** Conta feita uma vez por língua: a troca não mistura uma com a outra. */
export function porLingua<T>(faz: () => T): () => T {
  const feito = new Map<Lingua, T>();
  return () => { if (!feito.has(tema.lingua)) feito.set(tema.lingua, faz()); return feito.get(tema.lingua)!; };
}
/** Na ordem em que a trilha abre cada coisa. */
export function naTrilha<T extends { desde: string }>(l: T[]): T[] {
  const onde = new Map(curso.map((u, i) => [u.id, i]));
  return [...l].sort((a, b) => onde.get(a.desde)! - onde.get(b.desde)!);
}
/**
 * O que é do inglês (unidade, cartão, atividade) tem o id começado por "e-". Assim o progresso das duas línguas cabe no mesmo lugar sem se misturar.
 * Palavra de história traz o prefixo antes: `hi:e-quem.0`. E a guardada pela pessoa traz a própria palavra: `lx:cup`.
 */
export const linguaDoId = (id: string): Lingua => (/^((hi:|lx:)?e-|lx:[a-z])/i.test(id) ? 'en' : 'ru');
export const daLingua = (id: string) => linguaDoId(id) === tema.lingua;
