import type { Unidade } from '../tipos';
import { lerCurso } from './ler';
import a1 from './a1';
import a1b from './a1b';
import a2 from './a2';
import a2b from './a2b';
import b1 from './b1';
import b1b from './b1b';

/** O curso de inglês americano. Cada unidade traz junto o texto do método, que só é lido quando alguém abre. */
export const cursoIngles: Unidade[] = [a1, a1b, a2, a2b, b1, b1b].flatMap(lerCurso);
