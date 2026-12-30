import { type Ctx, ell } from './pen';
import { PI, atan2, cos, massa, max, mix, onda, risco, sin, solta, sorte, trecho } from './efeitos';

/**
 * Poder de cada inimigo. Nenhum bate com a mão: todos enchem o peito, soltam o próprio poder e ele chega
 * no alvo no instante exato do dano que o servidor já calculou.
 */
export interface Cena {
  /** segundos desde o começo do golpe, desde a soltura e desde o impacto */
  t: number; tc: number; th: number;
  /** andamento de 0 a 1: preparo, voo e depois do impacto */
  u: number; v: number; h: number;
  /** boca (ou de onde sai), pés do inimigo, peito e pés do alvo, já em coordenadas do mundo desenhado */
  mx: number; my: number; ex: number; ey: number; tx: number; ty: number; gx: number; gy: number;
  /** lado, tamanho e semente */
  d: number; z: number; s: number;
}
export type Pintor = (c: Ctx, q: Cena) => void;
export interface Poder {
  /** de onde sai, em unidades do boneco */
  sai: [number, number];
  /** boca que se abre: x, y e largura; e o que aparece lá dentro */
  boca?: [number, number, number]; dentro?: string;
  /** segundos de voo e segundos de efeito depois do impacto */
  voa: number; vida: number; z: number;
  antes?: Pintor; vai?: Pintor; bate: Pintor;
  /** projétil dos golpes de longe, desenhado em 0,0 */
  tiro?: (c: Ctx, t: number, a: number, z: number) => void;
  /** grito escrito no impacto (só chefes) */
  diz?: string; cor: string;
}


/** Ponto do caminho entre a boca e o alvo. */
export const no = (q: Cena, k: number, arco = 0, fx = 0, fy = 0) => ({ x: mix(q.mx, q.tx, k) + fx * onda(k), y: mix(q.my, q.ty, k) - arco * 4 * k * (1 - k) + fy * onda(k), a: atan2(q.ty - q.my - arco * 4 * (1 - 2 * k), q.tx - q.mx) });
export const cai = (q: Cena) => max(8, q.gy - q.ty);
/** Ar sendo puxado para a boca. */
export const inspira = (c: Ctx, q: Cena, cor: string, r = 46) => { if (q.u >= 1) return; for (let i = 0; i < 6; i++) { const k = (q.u * 2.2 + i / 6) % 1, a = (i / 6) * 6.283 + q.s, f = r * q.z * (1 - k), g = f + 13 * q.z * (1 - k); risco(c, [q.mx + cos(a) * f, q.my + sin(a) * f, q.mx + cos(a) * g, q.my + sin(a) * g], cor, 3.4 * q.z * k, 3 * k); } };
export const baba = (cor: string): Pintor => (c, q) => { const z = q.z, B: number[] = []; for (let i = 0; i < 4; i++) { const k = (q.t * 2.4 + i * 0.27) % 1; B.push(q.mx + (i - 1.5) * 8 * z, q.my + 6 * z + k * 20 * z, 4.6 * z * (1 - k) * q.u); } massa(c, B, cor, 2.2); inspira(c, q, '#ffffff'); };
export const lados = [-1, 0, 1];
/** Coroa de respingo, como leite caindo. */
export function coroa(c: Ctx, x: number, y: number, r: number, h: number, cor: string, s: number) { const k = trecho(h, 0, 0.5); if (k <= 0 || k >= 1) return; const B: number[] = [], H = r * 0.95 * onda(k * 0.9 + 0.08); for (let i = 0; i < 9; i++) { const a = PI + (i / 8) * PI, q = r * (0.5 + 0.5 * solta(k)), px = x + cos(a) * q, py = y + sin(a) * q * 0.34, hh = H * (0.6 + 0.6 * sorte(s, i)); for (let j = 0; j <= 7; j++) B.push(px + (cos(a) * hh * j) / 21, py - (hh * j) / 7, r * (0.24 - 0.027 * j) * (1 - k * 0.6)); } massa(c, B, cor, 3, 8); for (let i = 0; i < 5; i++) { const a = PI * (1.12 + i * 0.19), q = r * (0.7 + 0.9 * solta(k)); ell(c, x + cos(a) * q, y + sin(a) * q * 0.4 - H * (1.05 + 0.5 * sorte(s, i + 30)), r * 0.09 * (1 - k * 0.5), r * 0.11 * (1 - k * 0.5), cor, 3.6); } }
