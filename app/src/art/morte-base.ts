import { type Ctx, INK } from './pen';
import type { boneco } from './bonecos';
import { catalog } from '../core';
import { cl, cos, poca, puxa, quica, risco, sin, solta, sorte, trecho } from './efeitos';

/** Chefões da invasão: são grandes como os outros chefões. */
const invasores = new Set(catalog.enemies.filter((e) => e.raid).map((e) => e.id));
/** Morte de cada inimigo, feita com as peças do próprio boneco. Os pés ficam em 0,0. */
export interface Foto { cv: HTMLCanvasElement; x: number; y: number; w: number; h: number; k: number; cores: Map<string, HTMLCanvasElement> }
export type Boneco = ReturnType<typeof boneco>;
export interface Morto { t: number; k: number; F: Foto; B: Boneco; skin: number; s: number }
export type Pintor = (c: Ctx, m: Morto) => void;

// ---------- fotografia do boneco inteiro, para rasgar, derreter e tingir ----------
const fotos = new Map<string, Foto>();
const PECAS = ['costas', 'bD!', 'pE', 'pD', 'corpo', 'topo', 'bE', 'mE', 'kE', 'bD', 'mD', 'kD'];
function monta(c: Ctx, B: Boneco, zumbi: boolean, sem = '') { for (const p of PECAS) { const n = p.replace('!', ''); if (n === 'bD' && p.endsWith('!') !== zumbi) continue; if (sem.split(' ').includes(n)) continue; B.raw(c, n); } }
export function foto(id: string, B: Boneco, sem = ''): Foto {
  const nome = id + '|' + sem; let f = fotos.get(nome); if (f) return f; const big = /^(panelao|geladeira|espaguete|torradeira|bolorrei|dragao|cogumelo|vulcao|leviata|reimalagueta)/.test(id) || invasores.has(id), mini = id.startsWith('mini'), R = big ? 330 : mini ? 160 : 100, H = big ? 560 : mini ? 260 : 190, k = big ? 1.3 : 2.2;
  const cv = document.createElement('canvas'); cv.width = R * 2 * k; cv.height = (H + 20) * k; const c = cv.getContext('2d')!; c.setTransform(k, 0, 0, k, R * k, H * k); monta(c, B, id.startsWith('zumbi'), sem); f = { cv, x: -R, y: -H, w: R * 2, h: H + 20, k, cores: new Map() };
  fotos.set(nome, f); if (fotos.size > 10) fotos.delete(fotos.keys().next().value!); return f;
}
export const inteiro = (c: Ctx, F: Foto, cv = F.cv) => c.drawImage(cv, F.x, F.y, F.w, F.h);
/** A mesma foto pintada de uma cor (pedra, gelo, carvão, brasa), sem apagar o traço nem as sombras. */
export function tinta(F: Foto, cor: string, forca: number) {
  const n = cor + forca; let q = F.cores.get(n); if (q) return q; q = document.createElement('canvas'); q.width = F.cv.width; q.height = F.cv.height; const c = q.getContext('2d')!, pinta = (modo: GlobalCompositeOperation, a: number) => { c.globalCompositeOperation = modo; c.globalAlpha = a; c.fillStyle = cor; c.fillRect(0, 0, q!.width, q!.height); };
  c.drawImage(F.cv, 0, 0); if (forca < 0.75) pinta('source-atop', forca); else { pinta('color', 1); if (forca > 0.92) pinta('multiply', 0.9); else pinta('soft-light', 0.5); c.globalCompositeOperation = 'destination-in'; c.globalAlpha = 1; c.drawImage(F.cv, 0, 0); if (forca <= 0.92) pinta('source-atop', 0.26); }
  F.cores.set(n, q); return q;
}
/** Tinge subindo do chão (ou descendo do alto) até a fração k. */
export function tinge(c: Ctx, F: Foto, cor: string, forca: number, k: number, alto: number, desce = false) { if (k <= 0) return; c.save(); c.beginPath(); const H = alto * 1.1; if (desce) c.rect(F.x, -H, F.w, H * k); else c.rect(F.x, -H * k, F.w, H * k + 20); c.clip(); inteiro(c, F, tinta(F, cor, forca)); c.restore(); }
/** Pedaço da foto entre duas alturas. */
export function tira(c: Ctx, F: Foto, a: number, b: number, dx = 0, dy = 0, rot = 0, sx = 1, sy = 1, cv = F.cv) { c.save(); c.translate(dx, dy + (a + b) / 2); c.rotate(rot); c.scale(sx, sy); c.translate(0, -(a + b) / 2); c.beginPath(); c.rect(F.x, a, F.w, b - a); c.clip(); inteiro(c, F, cv); c.restore(); }
/** Quebra a foto em cacos que voam, quicam e encolhem. larg/alto = tamanho do inimigo. */
export function cacos(c: Ctx, F: Foto, t: number, larg: number, alto: number, nx: number, ny: number, forca: number, vida: number, s: number, cv = F.cv) {
  const px = (i: number, j: number) => -larg / 2 + (larg * i) / nx + (i > 0 && i < nx ? (sorte(s, i * 7 + j) - 0.5) * (larg / nx) * 0.7 : (i ? 1 : -1) * 14), py = (i: number, j: number) => -alto + (alto * j) / ny + (j > 0 && j < ny ? (sorte(s, i + j * 11) - 0.5) * (alto / ny) * 0.7 : (j ? 1 : -1) * 14);
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const n = i * 5 + j * 3, cx = -larg / 2 + (larg * (i + 0.5)) / nx, cy = -alto + (alto * (j + 0.5)) / ny, vx = (cx / larg) * forca * 2.2 + (sorte(s, n) - 0.5) * forca * 0.6, vy = forca * (0.5 + 0.9 * sorte(s, n + 50)), y = quica(t, -cy, vy, 1150, 0.36), par = (1 - Math.exp(-t * 2)) / 2, fim = t > vida - 0.22 ? cl((vida - t) / 0.22) : 1; if (fim <= 0) continue;
    c.save(); c.translate(cx + vx * par * 2, -y); c.rotate((sorte(s, n + 90) - 0.5) * 9 * par * 2); c.scale(fim, fim); c.translate(-cx, -cy); c.beginPath(); c.moveTo(px(i, j), py(i, j)); c.lineTo(px(i + 1, j), py(i + 1, j)); c.lineTo(px(i + 1, j + 1), py(i + 1, j + 1)); c.lineTo(px(i, j + 1), py(i, j + 1)); c.closePath(); c.clip(); inteiro(c, F, cv); c.restore();
  }
}
/** Rachaduras que crescem do meio. */
export function racha(c: Ctx, y: number, r: number, k: number, n: number, s: number, cor = INK, w = 3) { for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + s, p = [0, y]; for (let j = 1; j <= 4; j++) { const q = (r * j) / 4 * k, b = a + (sorte(s, i * 5 + j) - 0.5) * 0.9; p.push(cos(b) * q, y + sin(b) * q); } risco(c, p, cor, w * k, 0); } }
/** Poça que cresce depressa e seca no fim. */
export const mancha = (c: Ctx, r: number, cor: string, m: Morto, de: number, x = 0) => { const k = trecho(m.k, de, 1); if (k > 0) poca(c, x, 2, r * solta(k * 3) * (k > 0.72 ? 1 - puxa((k - 0.72) / 0.28) : 1), cor, m.s, m.t); };
export const treme = (m: Morto, f: number) => sin(m.t * 61) * f;
export const cresce = (c: Ctx, sx: number, sy: number, f: () => void) => { c.save(); c.scale(sx, sy); f(); c.restore(); };
