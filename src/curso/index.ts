import type { Lingua } from '../theme';
import { alfabeto } from './alfabeto';
import { a1 } from './a1';
import { a1b } from './a1b';
import { a1c } from './a1c';
import { a1d } from './a1d';
import { a2 } from './a2';
import { a2b } from './a2b';
import { b1 } from './b1';
import { b1b } from './b1b';
import { b2 } from './b2';
import { b2b } from './b2b';
import { c1 } from './c1';
import { c1b } from './c1b';
import { cursoIngles } from './ingles';
import type { Unidade } from './tipos';

export const CURSOS: Record<Lingua, Unidade[]> = {
  ru: [...alfabeto, ...a1, ...a1b, ...a1c, ...a1d, ...a2, ...a2b, ...b1, ...b1b, ...b2, ...b2b, ...c1, ...c1b],
  en: cursoIngles,
};
/** O curso da língua de agora. A lista é sempre a mesma: `trocarLingua` muda o que tem dentro dela. */
export const curso: Unidade[] = [...CURSOS.ru];
