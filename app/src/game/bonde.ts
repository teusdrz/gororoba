import { type Ctx, INK, poly } from '../art/pen';

/** Cores do bonde (o grupo de até 4 pessoas), na ordem em que o servidor distribui. A mesma cor vale na bolinha, no nome, na seta e no mapa. */
export const CORES_BONDE = ['#ff9ad5', '#ffb52e', '#7fc4e8', '#a9dc6a'];
/** Tinta escura: as quatro cores são claras, e branco em cima delas não se lê. */
export const TINTA_BONDE = '#1d1622';
/** Alfinete do ponto marcado no mapa. A ponta fica em (0, 0). */
export function alfinete(c: Ctx, cor: string, r = 13) {
  c.beginPath(); c.arc(0, -r * 2, r, Math.PI * 0.86, Math.PI * 2.14); c.lineTo(0, 0); c.closePath(); c.lineJoin = 'round'; c.lineWidth = r * 0.46; c.strokeStyle = INK; c.stroke(); c.fillStyle = cor; c.fill();
  poly(c, [-r * 0.34, -r * 2.62, r * 0.56, -r * 2.2, -r * 0.34, -r * 1.74], INK, 0); c.fillStyle = INK; c.fillRect(-r * 0.5, -r * 2.66, r * 0.2, r * 1.42);
}
