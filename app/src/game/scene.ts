import { city } from '../core';
import type { Ctx } from '../art/pen';
import { hash } from '../art/pen';
import { fence, landmark, prop, wall } from '../art/build';
import { blobShadow, rock, tree, wheat } from '../art/nature';
import { CHUNK, groundAt, paintChunk, regionRaw, SOIL } from '../art/ground';
import { K, put } from '../art/paint';

/** Cenário parado: chão em pedaços e objetos guardados numa grade para achar rápido o que está na tela. */
export interface Still { k: string; x: number; y: number; v: number; s: number; d: number; a: number; len: number }
const G = 500, cells = new Map<number, Still[]>(); const key = (cx: number, cy: number) => cy * 1000 + cx;
const add = (o: Still) => { const k = key(Math.floor(o.x / G), Math.floor(o.y / G)); const l = cells.get(k); if (l) l.push(o); else cells.set(k, [o]); };
for (const [i, x, y, v, s] of city.things) {
  const k = city.kinds[i], d = regionRaw(city, x, y);
  if (k !== 'muro') { add({ k, x, y, v, s, d, a: 1, len: 0 }); continue; }
  if (v === 0) add({ k, x, y, v, s: 1, d, a: 1, len: s }); else for (let o = 0; o < s; o += 100) add({ k, x, y: y - s + Math.min(s, o + 100), v, s: 1, d, a: 1, len: Math.min(100, s - o) });
}
for (const f of city.fields) for (let y = f[1] + 34, r = 0; y < f[1] + f[3]; y += 46, r++) for (let x = f[0] + 36 + (r % 2) * 30; x < f[0] + f[2] - 20; x += 62) { const q = hash(Math.floor(x) * 31 + Math.floor(y) * 7); if (q < 0.1) continue; add({ k: 'trigo', x: x + q * 22 - 11, y: y + hash(Math.floor(x + y)) * 14, v: Math.floor(q * 5), s: 0.9 + q * 0.25, d: 0, a: 1, len: 0 }); }
for (const [k, x, y] of city.landmarks) add({ k, x, y, v: -1, s: 1, d: regionRaw(city, x, y), a: 1, len: 0 });

export function visible(x1: number, y1: number, x2: number, y2: number, f: (o: Still) => void) { for (let cy = Math.floor(y1 / G); cy <= Math.floor(y2 / G); cy++) for (let cx = Math.floor(x1 / G); cx <= Math.floor(x2 / G); cx++) { const l = cells.get(key(cx, cy)); if (l) for (const o of l) if (o.x > x1 && o.x < x2 && o.y > y1 && o.y < y2) f(o); } }
const TREES = new Set(['redonda', 'cipreste', 'pinheiro', 'cerejeira', 'salgueiro', 'coqueiro', 'seca', 'cogumelao']);
const SPREAD: Record<string, number> = { redonda: 1.1, cipreste: 0.55, pinheiro: 0.8, cerejeira: 1, salgueiro: 1.1, coqueiro: 0.7, seca: 0.5, cogumelao: 0.8, arbusto: 0.5, pedra: 0.42 };
export const isTall = (k: string) => TREES.has(k);
export function stillShadow(c: Ctx, o: Still) { const w = SPREAD[o.k]; if (!w) return; c.globalAlpha = 0.36; put(c, blobShadow(o.v % 4), o.x + 22 * o.s * w, o.y * K + 4, w * o.s); c.globalAlpha = 1; }
export function drawStill(c: Ctx, o: Still, t: number) {
  const y = o.y * K, sway = Math.sin(t * 1.1 + o.x * 0.013 + o.y * 0.007) * 0.014 + Math.sin(t * 2.7 + o.x * 0.05) * 0.004;
  if (o.a < 0.99) c.globalAlpha = o.a;
  if (o.v < 0) { c.save(); c.translate(o.x, y); landmark(c, o.k, t, (s) => put(c, s, 0, 0)); c.restore(); }
  else if (TREES.has(o.k)) put(c, tree(o.k, o.v, o.d), o.x, y, o.s, o.k === 'seca' || o.k === 'cogumelao' ? 0 : sway);
  else if (o.k === 'arbusto') put(c, tree('arbusto', o.v, o.d), o.x, y, o.s, sway * 1.5);
  else if (o.k === 'trigo') put(c, wheat(o.v), o.x, y, o.s, Math.sin(t * 1.5 + o.x * 0.009 + o.y * 0.004) * 0.09);
  else if (o.k === 'pedra') put(c, rock(o.v % 6, o.d), o.x, y, o.s);
  else if (o.k === 'cerca') put(c, fence(o.v), o.x, y);
  else if (o.k === 'muro') put(c, wall(o.v, o.len, o.d, Math.floor(o.x + o.y) % 7), o.x, y);
  else { const s = prop(o.k, o.v, o.d); if (s) put(c, s, o.x, y, o.s); }
  c.globalAlpha = 1;
}

/** Chão: pinta no máximo dois pedaços por quadro e guarda os recentes. */
export class Floor {
  private store = new Map<number, { cv: HTMLCanvasElement; used: number }>(); private tick = 0;
  draw(c: Ctx, x1: number, y1: number, x2: number, y2: number, dx: number, dy: number) {
    const cx1 = Math.max(0, Math.floor(x1 / CHUNK)), cx2 = Math.min(Math.ceil(city.w / CHUNK) - 1, Math.floor(x2 / CHUNK)), cy1 = Math.max(0, Math.floor(y1 / CHUNK)), cy2 = Math.min(Math.ceil(city.h / CHUNK) - 1, Math.floor(y2 / CHUNK)); this.tick++;
    let budget = 0; for (let y = cy1; y <= cy2; y++) for (let x = cx1; x <= cx2; x++) if (!this.store.has(y * 100 + x)) budget++; budget = budget > 7 ? 99 : 2;
    for (let y = cy1; y <= cy2; y++) for (let x = cx1; x <= cx2; x++) { const q = this.get(x, y, budget > 0); if (q === 1) budget--; const s = this.store.get(y * 100 + x); if (s) c.drawImage(s.cv, x * CHUNK, y * CHUNK * K, CHUNK + 0.6, CHUNK * K + 0.6); else { c.fillStyle = SOIL[regionRaw(city, (x + 0.5) * CHUNK, (y + 0.5) * CHUNK)][0]; c.fillRect(x * CHUNK, y * CHUNK * K, CHUNK + 1, CHUNK * K + 1); } }
    // adianta o próximo pedaço na direção em que a pessoa anda
    if (budget === 2 && this.tick % 3 === 0) { const nx = dx > 0.3 ? cx2 + 1 : dx < -0.3 ? cx1 - 1 : -1, ny = dy > 0.3 ? cy2 + 1 : dy < -0.3 ? cy1 - 1 : -1; let left = 1; if (nx >= 0 && nx * CHUNK < city.w) for (let y = cy1; y <= cy2 && left; y++) if (this.get(nx, y, true) === 1) left--; if (ny >= 0 && ny * CHUNK < city.h) for (let x = cx1; x <= cx2 && left; x++) if (this.get(x, ny, true) === 1) left--; }
    const max = (cx2 - cx1 + 3) * (cy2 - cy1 + 3); if (this.store.size > max) { const old = [...this.store.entries()].sort((a, b) => a[1].used - b[1].used).slice(0, this.store.size - max); for (const [k, v] of old) { v.cv.width = 0; this.store.delete(k); } }
  }
  private get(x: number, y: number, may: boolean) { const k = y * 100 + x, s = this.store.get(k); if (s) { s.used = this.tick; return 0; } if (!may) return -1; this.store.set(k, { cv: paintChunk(city, x, y), used: this.tick }); return 1; }
}
/** Brilho andando na água. */
export function water(c: Ctx, x1: number, y1: number, x2: number, y2: number, t: number) { c.strokeStyle = '#e6f2ec'; c.lineCap = 'round'; for (let gy = Math.floor(y1 / 100); gy <= y2 / 100; gy++) for (let gx = Math.floor(x1 / 100); gx <= x2 / 100; gx++) { if (groundAt(city, gx * 100 + 50, gy * 100 + 50) !== 2) continue; const q = hash(gx * 97 + gy * 1013), a = Math.sin(t * 0.9 + q * 30); if (a < 0.1) continue; c.globalAlpha = a * 0.42; c.lineWidth = 3; const x = gx * 100 + q * 80 + Math.sin(t * 0.4 + q * 9) * 14, y = (gy * 100 + ((q * 7) % 1) * 90) * K, w = 12 + q * 22; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y - 5, x + w, y); c.stroke(); } c.globalAlpha = 1; }
