import type { Magia } from './magia-base';
import { magias1 } from './magias-1';
import { magias2 } from './magias-2';

/** Animação de cada poder, pelo mesmo nome do catálogo. */
export const magias: Record<string, Magia> = { ...magias1, ...magias2 };
export { powerBy as poderPor } from '../core';
