import { luz } from './magia-base';
/** Atalhos usados pela interface. */
export { chama } from './efeitos';
export const raioLuz = (c: CanvasRenderingContext2D, x: number, y: number, r: number, cor: string) => luz(c, x, y, r, cor, 0.7);
