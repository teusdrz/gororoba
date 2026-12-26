/** Caneta do jogo: traço preto grosso, cor chapada, zero degradê. */
export type Ctx = CanvasRenderingContext2D;
export const INK = '#121212';
export const C = {
  tomate: '#ff3347', ceu: '#12b2ff', limao: '#3fc44b', manga: '#ffd21a', chiclete: '#ff7ac8', uva: '#8b4dff', menta: '#3fe0c0', laranja: '#ff8420',
  cacau: '#a3582c', nuvem: '#ffffff', noite: '#2b2f45', ouro: '#ffbe0b', pele: '#ffc7a1', cinza: '#b9bcc4', creme: '#fff3d6',
};
export const LINE = 4.2;
/** Traço fino: cerca de 2% da altura do personagem, como em figurinha impressa. */
const K = 0.62;
const thin = (lw: number) => (lw <= 6.6 ? lw * K : lw);

export function ink(c: Ctx, fill: string | null, lw = LINE, stroke = INK) {
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (lw > 0) { c.lineWidth = stroke === INK ? thin(lw) : lw; c.strokeStyle = stroke; c.stroke(); }
}
export function ell(c: Ctx, x: number, y: number, rx: number, ry: number, fill: string | null, lw = LINE, rot = 0) {
  c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, 7); ink(c, fill, lw);
}
export function box(c: Ctx, x: number, y: number, w: number, h: number, r: number, fill: string | null, lw = LINE) {
  c.beginPath(); c.roundRect(x, y, w, h, r); ink(c, fill, lw);
}
export function poly(c: Ctx, pts: number[], fill: string | null, lw = LINE, close = true) {
  c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  if (close) c.closePath(); ink(c, fill, lw);
}
/** Caminho SVG com cor e contorno (guardado em cache). */
const cache = new Map<string, Path2D>();
export function p2(d: string) { let p = cache.get(d); if (!p) { if (cache.size > 4000) cache.clear(); p = new Path2D(d); cache.set(d, p); } return p; }
export function svg(c: Ctx, d: string, fill: string | null, lw = LINE, stroke = INK) {
  const p = p2(d); if (fill) { c.fillStyle = fill; c.fill(p); } if (lw > 0) { c.lineWidth = stroke === INK ? thin(lw) : lw; c.strokeStyle = stroke; c.stroke(p); }
}
/** Bracinho de macarrão: linha preta grossa por baixo, cor por cima. */
export function limb(c: Ctx, x1: number, y1: number, cx: number, cy: number, x2: number, y2: number, color: string, w = 11) {
  c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(cx, cy, x2, y2);
  c.lineWidth = w + LINE * 2 * K; c.strokeStyle = INK; c.stroke(); c.lineWidth = w; c.strokeStyle = color; c.stroke();
}
export function line(c: Ctx, pts: number[], lw = LINE, color = INK) {
  c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.lineWidth = color === INK ? thin(lw) : lw; c.strokeStyle = color; c.stroke();
}
/** Sombra oval no chão: preta e cheia nos cartazes, translúcida dentro do mundo. */
export const tone = { shadow: 1 };
export function shadow(c: Ctx, w: number, y = 2) { c.beginPath(); c.ellipse(5, y, w, w * 0.17, 0, 0, 7); c.fillStyle = `rgba(18,18,18,${tone.shadow})`; c.fill(); }
/** Sombrinha preta de encaixe, onde uma parte do corpo encosta na outra. */
export function wedge(c: Ctx, d: string) { c.fillStyle = INK; c.fill(p2(d)); }
/** Tracinhos de textura. */
export function ticks(c: Ctx, pts: number[], color = INK, lw = 1.7) { c.lineWidth = lw; c.strokeStyle = color; c.beginPath(); for (let i = 0; i < pts.length; i += 4) { c.moveTo(pts[i], pts[i + 1]); c.lineTo(pts[i + 2], pts[i + 3]); } c.stroke(); }
/** Luva com dedos, polegar e punho. */
export function glove(c: Ctx, x: number, y: number, a = 0, fill = '#fff') {
  c.save(); c.translate(x, y); c.rotate(a);
  svg(c, 'M-8 3 Q-11-5-5-8 Q-8-14-3-15.500 Q1-16 1.500-10 Q5-13.500 8-11 Q10.500-8.500 8.500-5.500 Q12-4 11 0 Q10 9 1 9.500 Q-6 9.500-8 3Z', fill, 3.8);
  svg(c, 'M-4-10 Q-1-8-1-5 M1.500-10 Q2-6.500.500-5 M5-9 Q6.500-7 5-4 M8.500-5.500 Q6-5 4.500-3.200', null, 2.3); svg(c, 'M-7.500 5.500 Q-1 10.500 8 6', null, 2.4);
  c.restore();
}
/**
 * Olho. A pupila nunca sai do globo nem entra embaixo da pálpebra: o limite é calculado
 * aqui, então o personagem pode olhar para qualquer lado sem parecer que desmaiou.
 * `blink` vai de 0 (aberto) a 1 (fechado) e a pálpebra desce suave.
 */
export function eye(c: Ctx, x: number, y: number, r: number, lookX = 0.35, lookY = 0, lid = 0, lidColor = '#fff', blink: number | boolean = 0) {
  const b = Math.max(0, Math.min(1, Number(blink)));
  c.beginPath(); c.arc(x + r * 0.1, y + r * 0.16, r * 1.08, 0, 7); c.fillStyle = INK; c.fill();
  ell(c, x, y, r, r, '#fff', 3.8);
  const top = -1 + 2 * Math.max(lid * 0.52, b); // borda de baixo da pálpebra, em raios
  const pr = r * 0.46; const room = 1 - 0.5; const len = Math.hypot(lookX, lookY); const k = len > room ? room / len : 1; const lx = lookX * k; let ly = lookY * k; ly = Math.max(ly, Math.min(0.5, top + 0.42)); const lim = Math.sqrt(Math.max(0, room * room * 1.15 - ly * ly)); const px = Math.max(-lim, Math.min(lim, lx));
  c.save(); c.beginPath(); c.arc(x, y, r * 0.95, 0, 7); c.clip();
  if (b < 0.95) { ell(c, x + r * px, y + r * ly, pr, pr * 1.12, INK, 0); ell(c, x + r * px + pr * 0.34, y + r * ly - pr * 0.42, pr * 0.32, pr * 0.32, '#fff', 0); }
  if (top > -0.98) { c.fillStyle = lidColor; c.fillRect(x - r - 2, y - r - 2, r * 2 + 4, (top + 1) * r + 2); c.restore(); const h = Math.sqrt(Math.max(0, 1 - top * top)) * r; const sag = b > 0.6 ? r * 0.22 * b : 0; c.beginPath(); c.moveTo(x - h, y + top * r); c.quadraticCurveTo(x, y + top * r + sag, x + h, y + top * r); c.lineWidth = thin(4.4); c.strokeStyle = INK; c.stroke(); if (lid > 0.25 && b < 0.4) { c.beginPath(); c.arc(x, y - r * 0.08, r * 0.72, Math.PI * 1.22, Math.PI * 1.7); c.lineWidth = 1.4; c.stroke(); } } else c.restore();
  c.beginPath(); c.arc(x, y, r, 0, 7); ink(c, null, 3.8);
}
export function star(c: Ctx, x: number, y: number, r: number, fill: string | null, n = 5, inner = 0.48, lw = LINE, rot = -Math.PI / 2) {
  c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + (i * Math.PI) / n, q = i % 2 ? r * inner : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); ink(c, fill, lw);
}
/** Brilhinho de quatro pontas, marca registrada dos rabiscos. */
export function spark(c: Ctx, x: number, y: number, r: number, fill: string, lw = 3) {
  c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); ink(c, fill, lw);
}
export function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16); const f = (v: number) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
export function begin(c: Ctx) { c.lineJoin = 'round'; c.lineCap = 'round'; }
export function hash(n: number) { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; }
/** Texto na roupa continua legível quando o personagem vira para a esquerda. */
export function print(c: Ctx, text: string, x: number, y: number) { c.save(); c.translate(x, y); if (c.getTransform().a < 0) c.scale(-1, 1); c.strokeText(text, 0, 0); c.fillText(text, 0, 0); c.restore(); }
