import { city } from '../core';
import { SOIL, regionAt } from '../art/ground';
import { hex, mix } from '../art/paint';
import type { Ctx } from '../art/pen';
import { TERR_CELL, TERR_COLORS } from './territory';

/** Mapa inteiro pintado uma vez: serve para o radar redondo e para a tela de mapa. */
const W = 960, H = 800, q = W / city.w; let base: HTMLCanvasElement | null = null;
export function mapImage() {
  if (base) return base; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d')!, n = 160, m = 134; const lo = document.createElement('canvas'); lo.width = n; lo.height = m; const lc = lo.getContext('2d')!, im = lc.createImageData(n, m), R = SOIL.map((s) => hex(mix(s[0], s[1], 0.35)));
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = R[regionAt(city, ((i + 0.5) / n) * city.w, ((j + 0.5) / m) * city.h)], o = (j * n + i) * 4; im.data[o] = p[0]; im.data[o + 1] = p[1]; im.data[o + 2] = p[2]; im.data[o + 3] = 255; }
  lc.putImageData(im, 0, 0); c.imageSmoothingQuality = 'high'; c.drawImage(lo, 0, 0, W, H); c.scale(q, q); c.lineCap = c.lineJoin = 'round';
  const dots: Record<string, string> = { redonda: 'rgba(70,95,50,.55)', pinheiro: 'rgba(50,80,62,.6)', cipreste: 'rgba(130,110,40,.55)', cerejeira: 'rgba(190,120,150,.7)', salgueiro: 'rgba(60,92,80,.6)', coqueiro: 'rgba(80,130,90,.6)', cogumelao: 'rgba(150,90,84,.6)', seca: 'rgba(90,80,72,.4)', pedra: 'rgba(120,118,110,.45)' };
  const line = (p: number[], w: number, col: string) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
  const s = city.shore, sea = (o: number, col: string) => { c.fillStyle = col; c.beginPath(); c.moveTo(-300, s[1] + o); for (let i = 0; i < s.length; i += 2) c.lineTo(s[i], s[i + 1] + o); c.lineTo(s[s.length - 2], 99999); c.lineTo(-300, 99999); c.fill(); }; sea(-500, '#e0cf9c'); sea(0, '#7fb2b4'); sea(260, '#5f97a4');
  line(city.river, 400, '#cdb98c'); line(city.river, 300, '#74a8ac'); for (const f of city.fields) { c.fillStyle = '#d6ae52'; c.fillRect(f[0], f[1], f[2], f[3]); } for (const p of city.roads) line(p, 230, 'rgba(110,86,56,.45)'); for (const p of city.roads) line(p, 170, '#eddcb4');
  for (const t of city.things) { const col = dots[city.kinds[t[0]]]; if (!col) continue; c.fillStyle = col; c.beginPath(); c.arc(t[1], t[2], 74 * t[4], 0, 7); c.fill(); } for (const b of city.buildings) { c.fillStyle = 'rgba(40,36,50,.4)'; c.fillRect(b.x + 30, b.y - b.dep + 40, b.w, b.dep); c.fillStyle = '#a4674c'; c.fillRect(b.x, b.y - b.dep, b.w, b.dep); c.fillStyle = '#c98a68'; c.fillRect(b.x, b.y - b.dep, b.w, b.dep * 0.45); }
  return (base = cv);
}
/** Radar: um recorte do mapa em volta de você. */
export function radar(c: Ctx, size: number, x: number, y: number, ang: number, dots: [number, number, string, number][], goal?: [number, number, number], terr?: [string, number[]][], tc?: number, pids?: string[]) {
  const r = size / 2, span = 2700, k = size / span; c.save(); c.beginPath(); c.arc(r, r, r - 1, 0, 7); c.clip(); c.fillStyle = '#5f97a4'; c.fillRect(0, 0, size, size); c.drawImage(mapImage(), (x - span / 2) * q, (y - span / 2) * q, span * q, span * q, 0, 0, size, size); c.fillStyle = 'rgba(20,30,40,.12)'; c.fillRect(0, 0, size, size);
  if (terr && tc && pids) { const pidMap = new Map(pids.map((p, i) => [p, i])); const cr = TERR_CELL * 0.6 * k; for (const [pid, cells] of terr) { const ci = pidMap.get(pid) ?? -1; if (ci < 0) continue; c.fillStyle = TERR_COLORS[ci % TERR_COLORS.length]; c.beginPath(); for (const idx of cells) { const cx = (idx % tc) * TERR_CELL + TERR_CELL / 2, cy = Math.floor(idx / tc) * TERR_CELL + TERR_CELL / 2; const px = r + (cx - x) * k, py = r + (cy - y) * k; c.moveTo(px + cr, py); c.arc(px, py, cr, 0, 6.283); } c.fill(); } }
  for (const b of city.bases) { const X = r + (b.x - x) * k, Y = r + (b.y - y) * k; if (Math.hypot(X - r, Y - r) > r) continue; c.fillStyle = '#fff'; c.beginPath(); c.arc(X, Y, 5, 0, 7); c.fill(); c.fillStyle = '#c4434c'; c.beginPath(); c.moveTo(X, Y - 3.5); c.lineTo(X + 3.5, Y + 2.5); c.lineTo(X - 3.5, Y + 2.5); c.fill(); }
  for (const [dx, dy, col, s] of dots) { c.fillStyle = col; c.beginPath(); c.arc(r + (dx - x) * k, r + (dy - y) * k, s, 0, 7); c.fill(); }
  if (goal) { let X = (goal[0] - x) * k, Y = (goal[1] - y) * k; const d = Math.hypot(X, Y), m = r - 9; if (d > m) { X *= m / d; Y *= m / d; } c.save(); c.translate(r + X, r + Y); c.rotate(0.785); c.fillStyle = '#fff'; c.fillRect(-5.500, -5.500, 11, 11); c.fillStyle = '#e8a72e'; c.fillRect(-3.800, -3.800, 7.600, 7.600); c.restore(); }
  c.translate(r, r); c.rotate(ang); c.beginPath(); c.moveTo(9, 0); c.lineTo(-6, -6.500); c.lineTo(-3, 0); c.lineTo(-6, 6.500); c.closePath(); c.lineWidth = 3; c.strokeStyle = 'rgba(20,28,38,.8)'; c.stroke(); c.fillStyle = '#fff'; c.fill(); c.restore();
}
