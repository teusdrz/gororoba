import { city } from '../core';
import type { Ctx } from '../art/pen';
import { hash } from '../art/pen';
import { CHUNK, groundAt, paintChunk, regionRaw, SOIL } from '../art/ground';
import { K } from '../art/paint';
import { caixa, fundo, noChao, pinta, sombraPeca, usa, vive } from '../art/vila';
import { molho, pontos } from '../art/vila-chao';

/** Cenário parado: chão em pedaços e objetos guardados numa grade para achar rápido o que está na tela. */
export interface Still { k: string; x: number; y: number; s: number; a: number;
  /** Quanto a peça ocupa para cada lado, se é chão, se boia na água, e a distância usada para saber quem fica na frente. */
  vila: [number, number, number, number]; chao: boolean; boia: boolean; fy: number }
const G = 500, cells = new Map<number, Still[]>(); const key = (cx: number, cy: number) => cy * 1000 + cx;
/** Peças largas ou altas demais para a grade: são conferidas uma a uma, para nunca sumirem na beira da tela. */
const grandes: Still[] = [];
const add = (k: string, x: number, y: number, s: number) => { const v = caixa(k), o: Still = { k, x, y, s, a: 1, vila: v, chao: noChao(k), boia: groundAt(city, x, y) === 2 && /^(3_(letra|boia)|14_(canoa|boiona|folhao|folhinha|sapo)|16_barco)$/.test(k), fy: y + fundo(k) }; usa(k, x, y); if (v[0] > 210 || v[2] > 210 || v[1] > 440) { grandes.push(o); return; } const q = key(Math.floor(x / G), Math.floor(y / G)), l = cells.get(q); if (l) l.push(o); else cells.set(q, [o]); };
for (const [i, x, y, , s] of city.things) add(city.kinds[i], x, y, s);
for (const b of city.buildings) usa(b.st, b.x + b.w / 2, b.y);
for (const b of city.bases) for (const k of [b.id ? `${b.id}_base` : 'barraca', b.id ? `${b.id}_fogo` : 'fogareiro']) usa(k, b.x, b.y);
// canteiros da horta: uma verdura por pé, iguais para todo mundo; no milharal dá para se esconder
const HORTA: Record<string, [string[], number, number]> = { milho: [['milho1', 'milho2'], 66, 74], abobora: [['abobora'], 128, 104], cenoura: [['cenoura'], 82, 82], repolho: [['repolho'], 104, 92] };
for (const [tipo, x0, y0, w, h] of city.pisos) { const q = HORTA[tipo]; if (!q) continue; for (let y = y0 + 52, r = 0; y < y0 + h - 6; y += q[2], r++) for (let x = x0 + 44 + (r % 2) * q[1] * 0.4; x < x0 + w - 34; x += q[1]) { const e = hash(Math.floor(x) * 17 + Math.floor(y) * 5); if (e < 0.08) continue; add(q[0][Math.floor(e * 97) % q[0].length], x + (e - 0.5) * 16, y + hash(Math.floor(x + y * 3)) * 12, 0.86 + e * 0.24); } }

export function visible(x1: number, y1: number, x2: number, y2: number, f: (o: Still) => void) { for (let cy = Math.floor(y1 / G); cy <= Math.floor(y2 / G); cy++) for (let cx = Math.floor(x1 / G); cx <= Math.floor(x2 / G); cx++) { const l = cells.get(key(cx, cy)); if (l) for (const o of l) if (o.x > x1 && o.x < x2 && o.y > y1 && o.y < y2) f(o); }
  for (const o of grandes) { const [l, u, r, b] = o.vila; if (o.x + r * o.s > x1 && o.x - l * o.s < x2 && o.y + (b * o.s) / K > y1 && o.y - (u * o.s) / K < y2) f(o); } }
/** Alto o bastante para esconder uma pessoa atrás: fica transparente quando isso acontece. */
export const isTall = (o: Still) => !o.chao && o.vila[1] > 150 && !o.k.startsWith('ponte');
export const tamanho = (o: Still): [number, number] => [Math.max(o.vila[0], o.vila[2]) * o.s * (o.k === '8g_trono' ? 0.34 : 0.82), o.vila[1] * o.s * 0.96]; // no trono só o encosto esconde alguém
export const stillShadow = (c: Ctx, o: Still) => sombraPeca(c, o.k, o.x, o.y * K, o.s);
export function drawStill(c: Ctx, o: Still, t: number) {
  const y = o.y * K; if (o.a < 0.99) c.globalAlpha = o.a;
  if (o.chao) pinta(c, o.k, o.x, y, o.s); else if (o.boia) { const q = o.x * 0.02 + o.y * 0.03; c.strokeStyle = 'rgba(255,248,220,.75)'; c.lineWidth = 4; c.beginPath(); c.ellipse(o.x, y - 2, Math.max(40, o.vila[2] * 0.94) * o.s + Math.sin(t * 1.4 + q) * 5, Math.max(14, o.vila[2] * 0.3), 0, 0, 7); c.stroke(); pinta(c, o.k, o.x, y + Math.sin(t * 1.4 + q) * 5, o.s, Math.sin(t * 0.9 + q) * 0.12); }
  else vive(c, o.k, o.x, y, o.s, t);
  c.globalAlpha = 1;
}

/** Chão: pinta no máximo dois pedaços por quadro e guarda os recentes. */
export class Floor {
  private store = new Map<number, { cv: HTMLCanvasElement; used: number }>(); private tick = 0;
  draw(c: Ctx, x1: number, y1: number, x2: number, y2: number, dx: number, dy: number) {
    const cx1 = Math.max(0, Math.floor(x1 / CHUNK)), cx2 = Math.min(Math.ceil(city.w / CHUNK) - 1, Math.floor(x2 / CHUNK)), cy1 = Math.max(0, Math.floor(y1 / CHUNK)), cy2 = Math.min(Math.ceil(city.total / CHUNK) - 1, Math.floor(y2 / CHUNK)); this.tick++;
    let budget = 0; for (let y = cy1; y <= cy2; y++) for (let x = cx1; x <= cx2; x++) if (!this.store.has(y * 100 + x)) budget++; budget = budget > 7 ? 99 : 2;
    for (let y = cy1; y <= cy2; y++) for (let x = cx1; x <= cx2; x++) { const q = this.get(x, y, budget > 0); if (q === 1) budget--; const s = this.store.get(y * 100 + x); if (s) c.drawImage(s.cv, x * CHUNK, y * CHUNK * K, CHUNK + 0.6, CHUNK * K + 0.6); else { c.fillStyle = SOIL[regionRaw(city, (x + 0.5) * CHUNK, (y + 0.5) * CHUNK)][0]; c.fillRect(x * CHUNK, y * CHUNK * K, CHUNK + 1, CHUNK * K + 1); } }
    // adianta o próximo pedaço na direção em que a pessoa anda
    if (budget === 2 && this.tick % 3 === 0) { const nx = dx > 0.3 ? cx2 + 1 : dx < -0.3 ? cx1 - 1 : -1, ny = dy > 0.3 ? cy2 + 1 : dy < -0.3 ? cy1 - 1 : -1; let left = 1; if (nx >= 0 && nx * CHUNK < city.w) for (let y = cy1; y <= cy2 && left; y++) if (this.get(nx, y, true) === 1) left--; if (ny >= 0 && ny * CHUNK < city.total) for (let x = cx1; x <= cx2 && left; x++) if (this.get(x, ny, true) === 1) left--; }
    const max = (cx2 - cx1 + 3) * (cy2 - cy1 + 3); if (this.store.size > max) { const old = [...this.store.entries()].sort((a, b) => a[1].used - b[1].used).slice(0, this.store.size - max); for (const [k, v] of old) { v.cv.width = 0; this.store.delete(k); } }
  }
  private get(x: number, y: number, may: boolean) { const k = y * 100 + x, s = this.store.get(k); if (s) { s.used = this.tick; return 0; } if (!may) return -1; this.store.set(k, { cv: paintChunk(city, x, y), used: this.tick }); return 1; }
}
/** Brilho andando na água. */
export function water(c: Ctx, x1: number, y1: number, x2: number, y2: number, t: number) { c.lineCap = 'round'; for (let gy = Math.floor(y1 / 100); gy <= y2 / 100; gy++) for (let gx = Math.floor(x1 / 100); gx <= x2 / 100; gx++) { if (groundAt(city, gx * 100 + 50, gy * 100 + 50) !== 2) continue; const q = hash(gx * 97 + gy * 1013), a = Math.sin(t * 0.9 + q * 30); if (a < 0.1) continue; c.strokeStyle = molho(gx * 100, gy * 100) > 0.5 ? '#ffb08a' : '#fff4d2'; c.globalAlpha = a * 0.42; c.lineWidth = 3; const x = gx * 100 + q * 80 + Math.sin(t * 0.4 + q * 9) * 14, y = (gy * 100 + ((q * 7) % 1) * 90) * K, w = 12 + q * 22; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y - 5, x + w, y); c.stroke(); } c.globalAlpha = 1; }

/** Manjericão e almôndegas descendo o rio de molho, da lata até a peneira. */
const leito: [number, number, number][] = []; { let d = 0; for (const [x, y] of pontos(city.river)) { if (molho(x, y) < 0.75) continue; const u = leito[leito.length - 1]; if (u) d += Math.hypot(x - u[0], y - u[1]); leito.push([x, y, d]); } }
export function boiando(c: Ctx, x1: number, y1: number, x2: number, y2: number, t: number) { const T = leito[leito.length - 1]?.[2]; if (!T) return; const n = 30; for (let i = 0; i < n; i++) { const p = ((i + hash(i * 7) * 0.7) * (T / n) + t * 26) % T; let k = 1; while (leito[k][2] < p) k++; const a = leito[k - 1], b = leito[k], q = (p - a[2]) / (b[2] - a[2] || 1), L = b[2] - a[2] || 1, o = (hash(i * 13 + 5) - 0.5) * 130 + Math.sin(t * 0.5 + i) * 12, x = a[0] + (b[0] - a[0]) * q - ((b[1] - a[1]) / L) * o, y = a[1] + (b[1] - a[1]) * q + ((b[0] - a[0]) / L) * o; if (x < x1 - 60 || x > x2 + 60 || y < y1 - 60 || y > y2 + 60) continue; const f = Math.min(1, p / 160, (T - p) / 160); c.globalAlpha = Math.max(0, f); pinta(c, i % 3 ? 'manjericao' : 'almondega', x, y * K + Math.sin(t * 1.8 + i * 2) * 2.5, 0.85, Math.sin(t * 0.8 + i) * 0.12); } c.globalAlpha = 1; }
