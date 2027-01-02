import { city } from '../core';
import type { Ctx } from '../art/pen';
import { K } from '../art/paint';
import { INK } from '../art/vila-chao';
import { pinta } from '../art/vila';

/** Chão que se mexe e coisas que atravessam o mapa: esteiras da fábrica, brilho do gelo, cabo do teleférico. */
const naTela = (x: number, y: number, w: number, h: number, L: number, T: number, R: number, B: number) => x < R && x + w > L && y * K < B && (y + h) * K > T;
export function chaoVivo(c: Ctx, L: number, T: number, R: number, B: number, t: number) {
  for (const [tipo, x, y, w, h, dx, dy] of city.zonas) {
    if (tipo === 'esteira') { if (naTela(x - 20, y - 20, w + 40, h + 40, L, T, R, B)) esteira(c, x, y, w, h, dx, dy, t); }
    else if (tipo === 'gelo' && naTela(x - w, y - w, w * 2, w * 2, L, T, R, B)) { c.lineCap = 'round'; for (let i = 0; i < 16; i++) { const a = i * 2.4, r = w * 0.86 * Math.sqrt((i + 0.5) / 16), q = Math.sin(t * 1.1 + i * 1.7); if (q < 0) continue; const X = x + Math.cos(a) * r, Y = (y + Math.sin(a) * r) * K; c.globalAlpha = q * 0.85; c.strokeStyle = '#ffffff'; c.lineWidth = 4; const k = 9 + q * 9; c.beginPath(); c.moveTo(X - k, Y); c.lineTo(X + k, Y); c.moveTo(X, Y - k * 0.8); c.lineTo(X, Y + k * 0.8); c.stroke(); } c.globalAlpha = 1; }
  }
}
/** Lona de borracha com frisos correndo e setas no sentido da marcha. */
function esteira(c: Ctx, x: number, y: number, w: number, h: number, dx: number, dy: number, t: number) {
  const X = x, Y = y * K, H = h * K, V = 118; c.save(); c.beginPath(); c.roundRect(X - 12, Y - 10, w + 24, H + 24, 16); c.fillStyle = INK; c.fill(); c.beginPath(); c.roundRect(X - 7, Y - 5, w + 14, H + 13, 12); c.fillStyle = '#ffc62e'; c.fill(); c.beginPath(); c.rect(X + 6, Y + 6, w - 12, H - 10); c.fillStyle = '#4a5364'; c.fill(); c.clip();
  const passo = 34, corre = (t * V) % passo; if (dx) for (let q = -passo; q < w + passo; q += passo) { const k = X + q + corre * dx; c.fillStyle = '#5d687b'; c.fillRect(k, Y, 15, H); c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(k, Y, 3, H); } else for (let q = -passo; q < h + passo; q += passo) { const k = Y + (q + corre * dy) * K; c.fillStyle = '#5d687b'; c.fillRect(X, k, w, 13); c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(X, k, w, 3); }
  const G = 190, vai = (t * V) % G, n = Math.ceil((dx ? w : h) / G) + 1; c.lineCap = c.lineJoin = 'round'; for (let i = -1; i < n; i++) { const d = i * G + vai + 60, px = dx ? (dx > 0 ? X + d : X + w - d) : X + w / 2, py = dx ? Y + H / 2 : dy > 0 ? Y + d * K : Y + H - d * K; for (const [e, cor] of [[17, INK], [10, '#ffd84a']] as const) { c.lineWidth = e; c.strokeStyle = cor; c.beginPath(); if (dx) { c.moveTo(px - 15 * dx, py - 26); c.lineTo(px + 12 * dx, py); c.lineTo(px - 15 * dx, py + 26); } else { c.moveTo(px - 32, py - 12 * dy); c.lineTo(px, py + 12 * dy); c.lineTo(px + 32, py - 12 * dy); } c.stroke(); } }
  c.restore(); const e = c.createLinearGradient(0, Y, 0, Y + 16); e.addColorStop(0, 'rgba(20,16,30,.4)'); e.addColorStop(1, 'rgba(20,16,30,0)'); c.fillStyle = e; c.fillRect(X + 6, Y + 6, w - 12, 16);
}
const bondes = city.pontos.filter((p) => p[0] === 'teleferico'), ALTO = 323;
/** Cabo entre as duas estações, sempre por cima de tudo. Quem viaja vai na gôndola que o servidor manda. */
export function cabos(c: Ctx, L: number, T: number, R: number, B: number, t: number, ocupado: boolean) {
  if (bondes.length < 2) return; const [a, b] = bondes, x1 = a[2], y1 = a[3] * K - ALTO, x2 = b[2], y2 = b[3] * K - ALTO; if (Math.max(x1, x2) < L || Math.min(x1, x2) > R || Math.max(y1, y2) + 200 < T || Math.min(y1, y2) > B) return; const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + 130; c.lineCap = 'round'; for (const [w, cor, o] of [[9, INK, 0], [4, '#c9d6e4', -1]] as const) { c.lineWidth = w; c.strokeStyle = cor; c.beginPath(); c.moveTo(x1, y1 + o); c.quadraticCurveTo(mx, my + o, x2, y2 + o); c.stroke(); }
  if (ocupado) return; const q = (Math.sin(t * 0.11) + 1) / 2, [gx, gy] = noCabo(q); pinta(c, '9_gondola', gx, gy + 14, 1, Math.sin(t * 1.3) * 0.04);
}
export const noCabo = (q: number): [number, number] => { const [a, b] = bondes, x1 = a[2], y1 = a[3] * K - ALTO, x2 = b[2], y2 = b[3] * K - ALTO, mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + 130, u = 1 - q; return [u * u * x1 + 2 * u * q * mx + q * q * x2, u * u * y1 + 2 * u * q * my + q * q * y2]; };

/** O que voa no ar de cada bairro. */
type Ar = [jeito: 'folha' | 'neve' | 'sobe' | 'confete', cores: string[], quantos: number];
const AR: Ar[] = [['folha', ['#5fae4a', '#d2b04a'], 15], ['folha', ['#e8c25a', '#7ac04a'], 15], ['confete', ['#ffffff', '#ffd23a', '#ee4436'], 13], ['folha', ['#ffffff', '#ffe9b0'], 9], ['confete', ['#ff5a7a', '#ffd24a', '#4ac0ff', '#7ada5a', '#b27aff'], 20], ['folha', ['#ffd65e', '#f2a83a'], 14], ['sobe', ['#a6f0c4', '#e4fff0'], 20], ['sobe', ['#ffd86a', '#ffb03a'], 14], ['confete', ['#ff6aa0', '#ffffff', '#ffd24a', '#8ad8ff'], 20], ['neve', ['#ffffff', '#e4f6ff'], 46], ['sobe', ['#ffb03a', '#ff6a2a', '#ffe07a'], 28], ['folha', ['#ff9cc6', '#ffffff', '#d8a4f4'], 26], ['sobe', ['#c4ff8a', '#c8a4ff'], 18]];
/** Salas de dinâmicas: vapor de lago, açúcar de confeiteiro na noite e folhas na brisa da ilha. */
AR[14] = ['folha', ['#7ac46a', '#ffd98a', '#ffffff'], 12]; AR[15] = ['sobe', ['#ffd24a', '#c9b8ff'], 16]; AR[16] = ['folha', ['#5fae4a', '#ffe9b0', '#ff8a5a'], 12];
const volta = (v: number, m: number) => ((v % m) + m) % m;
export function noAr(c: Ctx, reg: number, t: number, L: number, T: number, R: number, B: number) {
  const [jeito, cores, n] = AR[reg] ?? AR[0], W = R - L + 200, H = B - T + 200;
  for (let i = 0; i < n; i++) { const s = 24 + (i % 5) * 9, cor = cores[i % cores.length]; let x = L - 100 + volta(i * 397 + t * (jeito === 'neve' ? 26 + s * 0.4 : jeito === 'sobe' ? 8 : 34 + s) - L, W), y = T - 100 + volta(i * 571 + t * s * (jeito === 'neve' ? 1.7 : jeito === 'sobe' ? -1.1 : 1) - T, H); x += Math.sin(t * 1.4 + i) * 16; c.fillStyle = cor;
    if (jeito === 'neve') { c.globalAlpha = 0.92; const r = 3 + (i % 4) * 1.5; c.beginPath(); c.arc(x, y, r + 1.4, 0, 7); c.fillStyle = 'rgba(110,160,200,.5)'; c.fill(); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = cor; c.fill(); }
    else if (jeito === 'sobe') { const q = 0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.9), r = 2.6 + (i % 3) * 1.3; c.globalAlpha = 0.28 * q; c.beginPath(); c.arc(x, y, r * 2.7, 0, 7); c.fill(); c.globalAlpha = 0.45 + q * 0.5; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    else { c.globalAlpha = 0.85; c.save(); c.translate(x, y); c.rotate(t * 1.2 + i); c.scale(1, 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i))); c.beginPath(); if (jeito === 'folha') c.ellipse(0, 0, 7, 4, 0, 0, 7); else c.roundRect(-6, -3, 12, 6, 2); c.fill(); c.lineWidth = 1.4; c.strokeStyle = 'rgba(30,24,40,.4)'; c.stroke(); c.restore(); } }
  c.globalAlpha = 1;
}
