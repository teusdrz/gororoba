import { C, Ctx, INK, ell, ink, line, spark, star, svg } from '../art/pen';
import { K } from '../art/paint';

/** Partículas e textos de quadrinho. `y` aqui é a altura na tela do mundo, para cima (use `up`). */
interface Bit { kind: string; x: number; y: number; vx: number; vy: number; t: number; life: number; r: number; color: string; text?: string; rot: number; g: number; x2?: number; y2?: number }
const FLOOR = new Set(['wave', 'tap', 'aim']);
export const up = (y: number, z = 0) => z - y * K;
export class Fx {
  bits: Bit[] = []; shake = 0;
  private add(b: Partial<Bit> & { kind: string; x: number; y: number; life: number }) { if (this.bits.length > 240) this.bits.shift(); this.bits.push({ vx: 0, vy: 0, t: 0, r: 8, color: '#fff', rot: 0, g: 0, ...b }); }
  text(x: number, y: number, text: string, color: string, size = 24) { this.add({ kind: 'text', x: x + (Math.random() - 0.5) * 26, y: y + 6, vx: (Math.random() - 0.5) * 50, vy: 170, g: -330, life: 0.75, r: size, color, text }); }
  splat(x: number, y: number, color: string, n = 9, power = 1) {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = (90 + Math.random() * 260) * power; this.add({ kind: 'blob', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7 + 170, g: -900, life: 0.45 + Math.random() * 0.35, r: 4 + Math.random() * 8 * power, color }); }
    this.add({ kind: 'puff', x, y, life: 0.3, r: 46 * power, color: '#fff' });
  }
  pow(x: number, y: number, head: boolean) { this.add({ kind: 'pow', x, y, life: head ? 0.26 : 0.15, r: head ? 42 : 25, color: head ? C.manga : '#fff', rot: Math.random() * 3 }); }
  stars(x: number, y: number, n = 8, cols = ['#f0c14b', '#e6a0b4', '#9fd0bc', '#fff']) { for (let i = 0; i < n; i++) { const a = (i / n) * 6.28; this.add({ kind: 'star', x, y, vx: Math.cos(a) * (150 + Math.random() * 130), vy: Math.sin(a) * 170 + 150, g: -480, life: 0.8, r: 7 + Math.random() * 7, color: cols[i % cols.length], rot: Math.random() * 6 }); } }
  dust(x: number, y: number, dx: number, dy: number, color = '#e6d3ae') {
    for (let i = 0; i < 3; i++) this.add({ kind: 'dust', x: x - dx * 12 + (Math.random() - 0.5) * 16, y: y + 3, vx: -dx * (30 + Math.random() * 60), vy: dy * 30 + 14 + Math.random() * 36, life: 0.5 + Math.random() * 0.2, r: 4 + Math.random() * 7, color });
    // small dirt chunks kicked backward
    for (let i = 0; i < 2; i++) { const a = Math.random() * 6.28; this.add({ kind: 'chunk', x: x + (Math.random() - 0.5) * 8, y: y + 2, vx: -dx * (60 + Math.random() * 90) + Math.cos(a) * 20, vy: 50 + Math.random() * 60, g: -380, life: 0.35 + Math.random() * 0.2, r: 2 + Math.random() * 3, color }); }
  }
  tapMark(x: number, y: number, color = '#fff') { this.add({ kind: 'tap', x, y, life: 0.5, r: 30, color }); }
  aim(x: number, y: number, r: number, time: number) { this.add({ kind: 'aim', x, y, life: Math.max(0.3, time), r, color: '#d9434f' }); }
  zap(x: number, y: number, x2: number, y2: number) { this.add({ kind: 'zap', x, y, x2, y2, life: 0.16, color: '#f6dc7a' }); }
  boom(x: number, y: number, r: number, fx: string) { this.add({ kind: 'boom', x, y, life: 0.34, r, color: fx === 'ice' ? '#7fc4e0' : fx === 'goo' ? '#8dbb4a' : '#e8873a' }); this.splat(x, y, fx === 'ice' ? '#d6eef6' : fx === 'goo' ? '#a9d060' : '#f0c14b', 9, 1.1); this.shake = Math.min(12, this.shake + r / 20); }
  wave(x: number, y: number, r: number, color: string) { this.add({ kind: 'wave', x, y, life: 0.45, r, color }); }
  beam(x: number, y: number, x2: number, y2: number, w: number, color: string) { this.add({ kind: 'beam', x, y, x2, y2, life: 0.17, r: w, color }); }
  cone(x: number, y: number, dx: number, dy: number, r: number, color: string) { for (let i = 0; i < 7; i++) this.add({ kind: 'blob', x, y, vx: dx * (r * 3.2 + Math.random() * r) + (Math.random() - 0.5) * 220, vy: dy * r * 3.2 + (Math.random() - 0.5) * 220, life: 0.25, r: 6 + Math.random() * 7, color }); }
  fly(x: number, y: number, kind: string, arg: string) { this.add({ kind: 'got', x, y, vy: 150, g: -160, life: 0.55, r: 12, text: kind === 'coin' ? `+${arg}` : kind === 'food' ? '+vida' : '+1', color: kind === 'coin' ? '#f6d04a' : kind === 'food' ? '#9fdc7a' : '#9fd8f0' }); }
  step(dt: number) { this.shake = Math.max(0, this.shake - dt * 42); for (const b of this.bits) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += b.g * dt; if (b.kind === 'dust') { b.vx *= 0.94; } } this.bits = this.bits.filter((b) => b.t < b.life); }
  draw(c: Ctx, floor: boolean) {
    for (const b of this.bits) {
      if (FLOOR.has(b.kind) !== floor) continue; const k = b.t / b.life, y = -b.y;
      switch (b.kind) {
        case 'text': case 'got': c.save(); c.translate(b.x, y); { const s = k < 0.15 ? 0.5 + k * 5 : 1.25 - Math.min(0.25, (k - 0.15) * 1.6); c.scale(s, s); } c.globalAlpha = k > 0.75 ? (1 - k) * 4 : 1; c.font = `900 ${b.kind === 'got' ? 23 : b.r}px 'Archivo Variable', 'Arial Black', sans-serif`; c.textAlign = 'center'; c.lineWidth = 5.500; c.strokeStyle = INK; c.strokeText(b.text!, 0, 0); c.fillStyle = b.color; c.fillText(b.text!, 0, 0); c.restore(); break;
        case 'blob': ell(c, b.x, y, b.r * (1 - k * 0.6), b.r * (1 - k * 0.6), b.color, 3); break;
        case 'dust': c.globalAlpha = (1 - k) * 0.55; ell(c, b.x, y, b.r * (1 + k * 1.5), b.r * (0.7 + k * 0.9), b.color, 0); c.globalAlpha = 1; break;
        case 'chunk': c.globalAlpha = (1 - k) * 0.8; ell(c, b.x, y, b.r, b.r * 0.7, b.color, 0); c.globalAlpha = 1; break;
        case 'puff': c.globalAlpha = (1 - k) * 0.7; for (let i = 0; i < 6; i++) { const a = i * 1.047 + b.x; ell(c, b.x + Math.cos(a) * b.r * k, y + Math.sin(a) * b.r * k * 0.8, b.r * 0.32 * (1 - k * 0.5), b.r * 0.32 * (1 - k * 0.5), '#fff', 0); } c.globalAlpha = 1; break;
        case 'star': star(c, b.x, y, b.r * (1 - k * 0.5), b.color, 5, 0.5, 3, b.rot + b.t * 6); break;
        case 'pow': star(c, b.x, y, b.r * (0.6 + k * 0.7), b.color, 9, 0.55, 3.6, b.rot); break;
        case 'wave': { const r = b.r * (0.3 + 0.7 * Math.sqrt(k)); c.globalAlpha = (1 - k) * 0.9; c.beginPath(); c.ellipse(b.x, y, r, r * K, 0, 0, 7); c.lineWidth = 14 * (1 - k) + 2; c.strokeStyle = b.color; c.stroke(); c.globalAlpha = (1 - k) * 0.22; c.fillStyle = b.color; c.fill(); c.globalAlpha = 1; break; }
        case 'tap': c.globalAlpha = 1 - k; c.beginPath(); c.ellipse(b.x, y, 8 + b.r * k, (8 + b.r * k) * 0.55, 0, 0, 7); c.lineWidth = 4.500; c.strokeStyle = b.color; c.stroke(); c.beginPath(); c.ellipse(b.x, y, 7 * (1 - k), 4.500 * (1 - k), 0, 0, 7); c.fillStyle = b.color; c.fill(); c.globalAlpha = 1; break;
        case 'aim': { c.globalAlpha = 0.2; c.beginPath(); c.ellipse(b.x, y, b.r, b.r * K, 0, 0, 7); c.fillStyle = b.color; c.fill(); c.globalAlpha = 0.35; c.beginPath(); c.ellipse(b.x, y, b.r * k, b.r * K * k, 0, 0, 7); c.fill(); c.globalAlpha = 0.9; c.beginPath(); c.ellipse(b.x, y, b.r, b.r * K, 0, 0, 7); c.lineWidth = 4; c.strokeStyle = '#ffd9d2'; c.setLineDash([18, 12]); c.lineDashOffset = -b.t * 60; c.stroke(); c.setLineDash([]); c.globalAlpha = 1; break; }
        case 'boom': { const r = b.r * (0.45 + k * 0.5); star(c, b.x, y, r, b.color, 11, 0.7, 4, b.r); star(c, b.x, y, r * 0.62, '#f6d04a', 9, 0.65, 3.4, 1); if (k < 0.5) star(c, b.x, y, r * 0.3, '#fff', 8, 0.6, 0); break; }
        case 'zap': { const n = 5; const pts = [b.x, y]; for (let i = 1; i < n; i++) pts.push(b.x + ((b.x2! - b.x) * i) / n + (Math.random() - 0.5) * 26, y + ((-b.y2! - y) * i) / n + (Math.random() - 0.5) * 26); pts.push(b.x2!, -b.y2!); line(c, pts, 9); line(c, pts, 4, b.color); break; }
        case 'beam': { const w = b.r * (1 - k); line(c, [b.x, y, b.x2!, -b.y2!], w + 6); line(c, [b.x, y, b.x2!, -b.y2!], w, b.color); line(c, [b.x, y, b.x2!, -b.y2!], w * 0.4, '#fff'); break; }
      }
    }
  }
  static hearts(c: Ctx, x: number, y: number, k: number) { svg(c, 'M0 8 Q-12-1-7-7 Q-2-10 0-4 Q2-10 7-7 Q12-1 0 8Z', C.tomate, 3); spark(c, x, y, k, '#fff', 0); ink(c, null, 0); }
}
