import type { Ctx } from './pen';

/** Pincel do cenário: sem contorno, poucas cores, borda recortada em folhas. */
export const K = 0.8; // achatamento do chão visto de cima
export function rng(seed: number) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
export function hex(s: string): [number, number, number] { const n = parseInt(s.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
export function mix(a: string, b: string, k: number) { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); }

export interface Sprite { cv: HTMLCanvasElement; ax: number; ay: number; w: number; h: number; used: number }
const store = new Map<string, Sprite>(); let clock = 0; export let RES = 1.4;
export function setRes(r: number) { const v = Math.max(1, Math.min(1.8, r)); if (Math.abs(v - RES) > 0.05) { RES = v; store.clear(); } }
/** Pinta uma vez e guarda. `ax`,`ay` é onde o objeto encosta no chão. */
export function sprite(key: string, w: number, h: number, ax: number, ay: number, draw: (c: Ctx) => void): Sprite {
  let s = store.get(key); if (!s) { const cv = document.createElement('canvas'); cv.width = Math.ceil(w * RES); cv.height = Math.ceil(h * RES); const c = cv.getContext('2d')!; c.scale(RES, RES); c.translate(ax, ay); c.lineJoin = c.lineCap = 'round'; draw(c); s = { cv, ax, ay, w, h, used: 0 }; store.set(key, s); if (store.size > 150) { const old = [...store.entries()].sort((a, b) => a[1].used - b[1].used).slice(0, 40); for (const [k] of old) if (k !== key) store.delete(k); } }
  s.used = ++clock; return s;
}
export function put(c: Ctx, s: Sprite, x: number, y: number, k = 1, skew = 0) { if (skew) { c.save(); c.transform(k, 0, -skew, k, x, y); c.drawImage(s.cv, -s.ax, -s.ay, s.w, s.h); c.restore(); } else c.drawImage(s.cv, x - s.ax * k, y - s.ay * k, s.w * k, s.h * k); }

/** Folha: elipse curta e pontuda. */
function leaf(c: Ctx, x: number, y: number, r: number, a: number) { const s = Math.sin(a) * r, q = Math.cos(a) * r; c.beginPath(); c.moveTo(x - q, y - s); c.quadraticCurveTo(x - s * 0.5, y + q * 0.5, x + q, y + s); c.quadraticCurveTo(x + s * 0.5, y - q * 0.5, x - q, y - s); c.fill(); }
type Blob = [number, number, number, number?];
/** Copa: volumes claros em cima à esquerda, escuros embaixo, manchas grandes e borda de folha. Tons do mais escuro ao mais claro. */
export function crown(c: Ctx, blobs: Blob[], tones: string[], r: () => number, size = 7, dens = 1) {
  for (const [x, y, rx, ry = rx] of blobs) { // miolo
    c.fillStyle = tones[1]; c.beginPath(); c.ellipse(x, y, rx * 0.93, ry * 0.93, 0, 0, 7); c.fill();
    const n = Math.round(((rx + ry) * 3.2) / size); for (let i = 0; i < n; i++) { const a = r() * 6.283; c.fillStyle = tones[a > 0 && a < 3.14 ? 0 : 1]; leaf(c, x + Math.cos(a) * rx * 0.96, y + Math.sin(a) * ry * 0.96, size * (0.8 + r() * 0.7), a + (r() - 0.5) * 1.6); }
  }
  for (const [x, y, rx, ry = rx] of blobs) {
    const n = Math.round((rx * ry * 0.115 * dens) / (size * 0.42)); const p = r() * 9;
    const pts: [number, number, number][] = []; for (let i = 0; i < n; i++) { const a = r() * 6.283, q = Math.sqrt(r()); const px = Math.cos(a) * q, py = Math.sin(a) * q; pts.push([px, py, -px * 0.42 - py * 0.95 + Math.sin(px * 3.1 + p) * 0.24 + Math.cos(py * 4.3 + p * 2 + px * 2) * 0.24 + (r() - 0.5) * 0.28]); }
    pts.sort((a, b) => a[2] - b[2]); for (const [px, py, v] of pts) { const k = Math.max(0, Math.min(tones.length - 1, Math.floor((v + 1.05) / 2.1 * tones.length))); c.fillStyle = tones[k]; leaf(c, x + px * rx, y + py * ry, size * (0.9 + r() * 0.7), r() * 6.283); }
  }
}
export function trunk(c: Ctx, w: number, h: number, dark: string, light: string, lean = 0) { c.fillStyle = dark; c.beginPath(); c.moveTo(-w * 1.1, 3); c.quadraticCurveTo(-w * 0.55, -h * 0.12, -w * 0.45 + lean, -h); c.lineTo(w * 0.45 + lean, -h); c.quadraticCurveTo(w * 0.55, -h * 0.12, w * 1.2, 3); c.quadraticCurveTo(w * 0.4, -2, 0, 6); c.quadraticCurveTo(-w * 0.4, -1, -w * 1.1, 3); c.fill(); c.fillStyle = light; c.beginPath(); c.moveTo(-w * 0.8, 1); c.quadraticCurveTo(-w * 0.42, -h * 0.15, -w * 0.4 + lean, -h); c.lineTo(-w * 0.05 + lean, -h); c.quadraticCurveTo(-w * 0.1, -h * 0.2, -w * 0.25, 1); c.fill(); }
export function stroke(c: Ctx, d: string, w: number, col: string) { c.lineWidth = w; c.strokeStyle = col; c.stroke(new Path2D(d)); }
/** Textura de parede e pedra: pinceladas curtas no mesmo tom. */
export function grain(c: Ctx, x: number, y: number, w: number, h: number, cols: string[], n: number, r: () => number, len = 14, thick = 5, alpha = 0.35) { c.save(); c.globalAlpha = alpha; for (let i = 0; i < n; i++) { c.strokeStyle = cols[Math.floor(r() * cols.length)]; c.lineWidth = thick * (0.5 + r()); const px = x + r() * w, py = y + r() * h; c.beginPath(); c.moveTo(px, py); c.lineTo(px + (r() - 0.3) * len, py + (r() - 0.5) * 4); c.stroke(); } c.restore(); }
