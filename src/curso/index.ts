import { alfabeto } from './alfabeto';
import { a1 } from './a1';
import { a1b } from './a1b';
import { a1c } from './a1c';
import { a1d } from './a1d';
import { Unidade } from './tipos';

export const curso: Unidade[] = [...alfabeto, ...a1, ...a1b, ...a1c, ...a1d];
export const ctx = { todas: curso };
