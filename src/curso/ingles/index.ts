import type { Unidade } from '../tipos';
import { lerCurso } from './ler';
import a1 from './a1';

/** O curso de inglês americano. Cada unidade traz junto o texto do método, que só é lido quando alguém abre. */
export const cursoIngles: Unidade[] = [a1].flatMap(lerCurso);
