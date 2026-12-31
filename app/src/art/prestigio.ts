import { catalog, prestigioDe } from '../core';
import folha from './prestigio.json';
import { type Ctx, INK, ell, spark, star } from './pen';

/** Emblemas, molduras e ficha do prestígio. As imagens só são pedidas quando alguém com prestígio aparece. */
type Rec = [sx: number, sy: number, sw: number, sh: number, x: number, y: number, w: number, h: number];
type Folha = 'grande' | 'mini' | 'aro';
const J = folha as unknown as Record<Folha, Record<string, Rec>>, ARQ: Record<Folha, string> = { grande: 'emblemas', mini: 'mini', aro: 'molduras' };
const imgs = new Map<Folha, HTMLImageElement>();
function img(f: Folha) { let i = imgs.get(f); if (!i) { i = new Image(); i.src = `${import.meta.env.BASE_URL}prestigio/${ARQ[f]}.webp`; i.onerror = () => { setTimeout(() => imgs.delete(f), 12_000); }; imgs.set(f, i); } return i.complete && i.naturalWidth ? i : null; }
export const prestigioPronto = (...f: Folha[]) => f.every((q) => !!img(q));

/** Cor de cada prestígio, do bronze apagado ao ouro do Mestre. */
export const CORES = ['#ff5a36', '#e8a24a', '#aeb9c8', '#ff7a2a', '#ffc12e', '#ff6a1a', '#8fb4e8', '#a868ff', '#ff4a1c', '#ffc62e', '#ffd84a'];
/** Tecido da faixa e do forro do distintivo. */
const PANO = ['#2f7d4a', '#8a5a2c', '#3a4252', '#7a2f22', '#2c6b3c', '#7a2413', '#2c4a86', '#1f7f7a', '#2a1f33', '#a3202c', '#6a2bd0'];
export const emblemaDe = (p: number) => catalog.emblemas?.[p - 1];
const id = (p: number) => ['pimenta', 'coxinha', 'caveira', 'boi', 'onca', 'boitata', 'carcara', 'polvo', 'dragao', 'leao', 'mestre'][Math.max(0, Math.min(10, p - 1))];

function pinta(c: Ctx, f: Folha, nome: string, x: number, y: number, k: number, rot = 0, sx = 1) { const i = img(f), r = J[f][nome]; if (!i || !r) return false; c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(k * sx, k); c.imageSmoothingQuality = 'high'; c.drawImage(i, r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7]); c.restore(); return true; }
/** Emblema do prestígio p, com a altura pedida, centrado em x, y. */
export const emblema = (c: Ctx, p: number, x: number, y: number, alt: number, rot = 0, sx = 1, grande = false) => p > 0 && pinta(c, grande ? 'grande' : 'mini', id(p), x, y, alt / 185, rot, sx);
/** Moldura do retrato: `r` é o raio do buraco. */
export const moldura = (c: Ctx, p: number, x: number, y: number, r: number, rot = 0) => p > 0 && pinta(c, 'aro', id(p), x, y, r / 61, rot);
export const ficha = (c: Ctx, x: number, y: number, alt: number, giro = 0) => pinta(c, 'grande', 'ficha', x, y, alt / 150, 0, Math.cos(giro) || 0.02);

const selos = new Map<number, HTMLCanvasElement>();
/** Distintivo de acampamento: forro de feltro, pesponto em volta e o emblema bordado no meio. */
function distintivo(p: number) {
  const had = selos.get(p); if (had) return had; if (!img('mini')) return null; const S = 168, q = document.createElement('canvas'); q.width = q.height = S; const c = q.getContext('2d')!; c.translate(S / 2, S / 2); const cor = PANO[p - 1], R = 70, n = p >= 11 ? 14 : p >= 7 ? 12 : p >= 4 ? 10 : 0;
  c.beginPath(); if (!n) c.arc(0, 0, R, 0, 7); else for (let i = 0; i <= n * 8; i++) { const a = (i / (n * 8)) * 6.2832, r = R + 5.5 * Math.cos(a * n); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.lineJoin = 'round'; c.lineWidth = 11; c.strokeStyle = INK; c.stroke(); c.fillStyle = cor; c.fill();
  c.lineWidth = 6; c.strokeStyle = CORES[p - 1]; c.beginPath(); c.arc(0, 0, R - 5, 0, 7); c.stroke(); c.setLineDash([8, 7]); c.lineCap = 'round'; c.lineWidth = 3.4; c.strokeStyle = '#fff6dc'; c.beginPath(); c.arc(0, 0, R - 5, 0, 7); c.stroke(); c.setLineDash([]); c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.ellipse(-14, -26, 40, 26, -0.4, 0, 7); c.fill();
  const e = J.mini[id(p)], k = Math.min(146 / e[7], 160 / e[6]); pinta(c, 'mini', id(p), -(e[4] + e[6] / 2) * k, -(e[5] + e[7] / 2) * k, k); selos.set(p, q); return q;
}
/** Quanto o distintivo ocupa na roupa: cresce de prestígio em prestígio. */
const tamanho = (p: number) => 23 + p * 0.9;

const faixas = new Map<string, HTMLCanvasElement>();
/** Pinta o distintivo e, do terceiro prestígio em diante, a faixa de escoteiro com um botão para cada prestígio já vencido. */
export function insignia(c: Ctx, p: number, quem: string, costas: boolean, ombro: [number, number], peito: [number, number], t: number, corpo?: (c: Ctx) => void) {
  if (!p) return; const s = distintivo(p); if (!s) return; const z = tamanho(p) * (costas ? 1.25 : 1), [x, y] = peito;
  if (p >= 3 && corpo) { const chave = `${quem}|${costas}|${p}`; let f = faixas.get(chave); if (!f) { f = faixa(p, ombro, peito, corpo); if (faixas.size > 60) faixas.delete(faixas.keys().next().value!); faixas.set(chave, f); } c.drawImage(f, -70, -140, 140, 150); }
  c.drawImage(s, x - z * 0.6, y - z * 0.6, z * 1.2, z * 1.2);
  // Um brilho passeia pelo bordado de vez em quando.
  const k = (t * 0.42 + quem.length * 0.13) % 1; if (k < 0.24) spark(c, x + z * (0.34 - k * 2.4), y - z * (0.3 - k), 8.5 * Math.sin((k / 0.24) * Math.PI), '#ffffff', 2.2); if (p >= 7) { const j = (t * 0.6 + 0.4) % 1; if (j < 0.3) star(c, x + z * 0.44, y - z * 0.4, 5.5 * Math.sin((j / 0.3) * Math.PI), '#ffe58a', 4, 0.36, 1.8, t); }
}
/** Só o distintivo, para costurar numa capa. */
export function remendo(c: Ctx, p: number, x: number, y: number, k = 1) { const s = p ? distintivo(p) : null, z = tamanho(p) * 1.2 * k; if (s) c.drawImage(s, x - z / 2, y - z / 2, z, z); }
function faixa(p: number, o: [number, number], b: [number, number], corpo: (c: Ctx) => void) {
  const S = 4, q = document.createElement('canvas'); q.width = 140 * S; q.height = 150 * S; const c = q.getContext('2d')!; c.setTransform(S, 0, 0, S, 70 * S, 140 * S); const dx = b[0] - o[0], dy = b[1] - o[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, x0 = o[0] - ux * 26, y0 = o[1] - uy * 26, x1 = b[0] + ux * 74, y1 = b[1] + uy * 74, W = 9 + p * 0.35, risca = (w: number, cor: string) => { c.lineWidth = w; c.strokeStyle = cor; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
  risca(W + 5, INK); risca(W, PANO[p - 1]); risca(W, 'rgba(255,255,255,.08)'); c.setLineDash([3, 2.6]); for (const d of [-1, 1]) { c.save(); c.translate(-uy * d * (W / 2 - 1.5), ux * d * (W / 2 - 1.5)); risca(p >= 6 ? 1.5 : 1.1, p >= 6 ? '#ffd23a' : '#fff6dc'); c.restore(); } c.setLineDash([]);
  // Um botão da cor de cada prestígio que já passou, dos dois lados do distintivo.
  const raio = tamanho(p) * 0.6; for (let i = 1; i < p; i++) { const lado = i % 2 ? 1 : -1, d = raio + 4.4 + Math.floor((i - 1) / 2) * 7.4, X = b[0] + ux * d * lado, Y = b[1] + uy * d * lado; ell(c, X, Y, 3.1, 3.1, CORES[i - 1], 1.7); ell(c, X - 0.9, Y - 1, 1, 0.9, 'rgba(255,255,255,.85)', 0); }
  // Só aparece por cima do corpo, sem passar da linha preta de fora.
  c.globalCompositeOperation = 'destination-in'; c.save(); c.translate(0, -48); c.scale(0.955, 0.955); c.translate(0, 48); corpo(c); c.restore(); return q;
}
/** Emblema pequeno para pôr ao lado do nome. Devolve quanto espaço ocupou. */
export function emblemaNome(c: Ctx, total: number, x: number, y: number, alt = 27) { const p = prestigioDe(total); return p && emblema(c, p, x, y, alt) ? alt : 0; }
