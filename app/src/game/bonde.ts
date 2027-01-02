import { type Ctx, INK, poly } from '../art/pen';

/** Cores do bonde (o grupo de até 4 pessoas), na ordem em que o servidor distribui. A mesma cor vale na bolinha, no nome, na seta e no mapa. */
/** Desenhos cheios de 24 por 24: pomba do Modo paz e pegadas de quem está seguindo. */
export const ICONE_POMBA = 'M2.500 10.500C5 10.800 7 10.200 8.600 8.800 9.500 5.800 11.600 3.800 15 3 14.200 5 14.300 6.600 15 8 15.700 7 16.700 6.500 18 6.500 19.300 6.500 20.300 7.200 20.800 8.200L23 9.200 20.900 10.300C20.700 14.800 17.300 18 12.800 18 11.200 18 9.800 17.700 8.600 17.100L4.500 20.500 5.400 15.700C3.800 14.400 2.800 12.700 2.500 10.500Z';
export const ICONE_PEGADAS = 'M8 2.500C10.300 2.500 11.400 4.600 11.200 7.200 11 9.300 10.300 10.600 10 12.200L5.600 12.800C5.200 11 4.300 9.500 4.300 7 4.300 4.300 5.800 2.500 8 2.500ZM5.900 14.400 9.900 13.900C10 15.700 9.300 17 8 17.100 6.800 17.200 6 16.100 5.900 14.400ZM16.200 6.800C18.400 6.800 19.800 8.600 19.700 11.200 19.600 13.700 18.700 15.200 18.300 17L13.900 16.300C13.700 14.700 13 13.400 12.900 11.400 12.800 8.800 14 6.800 16.200 6.800ZM14.100 18 18 18.600C17.900 20.300 17 21.400 15.900 21.300 14.700 21.100 14 19.800 14.100 18Z';
export const CORES_BONDE = ['#ff9ad5', '#ffb52e', '#7fc4e8', '#a9dc6a'];
/** Tinta escura: as quatro cores são claras, e branco em cima delas não se lê. */
export const TINTA_BONDE = '#1d1622';
/** Alfinete do ponto marcado no mapa. A ponta fica em (0, 0). */
export function alfinete(c: Ctx, cor: string, r = 13) {
  c.beginPath(); c.arc(0, -r * 2, r, Math.PI * 0.86, Math.PI * 2.14); c.lineTo(0, 0); c.closePath(); c.lineJoin = 'round'; c.lineWidth = r * 0.46; c.strokeStyle = INK; c.stroke(); c.fillStyle = cor; c.fill();
  poly(c, [-r * 0.34, -r * 2.62, r * 0.56, -r * 2.2, -r * 0.34, -r * 1.74], INK, 0); c.fillStyle = INK; c.fillRect(-r * 0.5, -r * 2.66, r * 0.2, r * 1.42);
}
