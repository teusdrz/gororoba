import type { Ctx } from './pen';
import { INK, line, spark, star } from './pen';
import sheet from './arms.json';
import vivasJson from './armas-vivas.json';

/** Desenho de cada arma. A miniatura de todas chega junto com o jogo; a imagem grande, só quando a arma aparece. */
type Arm = [x: number, y: number, w: number, h: number, mx: number, my: number, mw: number, mh: number];
interface Slot { img: ImageBitmap | null; used: number }
const all = sheet as unknown as Record<string, Arm>, slots = new Map<string, Slot>(), LIMIT = 48;
const get = (name: string) => fetch(`${import.meta.env.BASE_URL}armas/${name}.webp`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.blob(); }).then((b) => createImageBitmap(b));
let mini: ImageBitmap | null = null, asked = false;
const askMini = () => { asked = true; get('mini').then((i) => { mini = i; }).catch(() => { setTimeout(() => { asked = false; }, 8000); }); };
function big(id: string) {
  const now = performance.now(), had = slots.get(id); if (had) { had.used = now; return had.img; }
  const slot: Slot = { img: null, used: now }; slots.set(id, slot);
  get(id).then((img) => { slot.img = img; if (slots.size > LIMIT) for (const [k, s] of [...slots].sort((a, b) => a[1].used - b[1].used)) { if (slots.size <= LIMIT || performance.now() - s.used < 4000) break; if (s.img) { s.img.close(); slots.delete(k); } } }).catch(() => { setTimeout(() => slots.delete(id), 15_000); });
  return null;
}
/** Como a arma está na mão: nível dela, se é de ouro, quanto a pessoa anda, para onde a arma aponta e a força do golpe (1 a 0). */
export interface Vida { nivel?: number; ouro?: boolean; anda?: number; ang?: number; golpe?: number }
type Tipo = 'brilho' | 'estrela' | 'raio' | 'onda' | 'bola' | 'gota' | 'pedra' | 'abelha' | 'nuvem';
type Peca = [sx: number, sy: number, sw: number, sh: number, x: number, y: number, w: number, h: number, tipo: Tipo];
/** Armas com peças soltas: a imagem em armas/vivas tem o corpo em cima e, embaixo, cada peça recortada. */
const vivas = vivasJson as unknown as Record<string, [corpo: [number, number], pecas: Peca[]]>;

const ouros = new Map<string, HTMLCanvasElement>();
/** A mesma arma banhada a ouro: guarda a luz e a sombra do desenho e troca a cor. */
function dourar(chave: string, img: ImageBitmap): HTMLCanvasElement {
  let q = ouros.get(chave); if (q) return q; q = document.createElement('canvas'); q.width = img.width; q.height = img.height; const c = q.getContext('2d')!, w = q.width, h = q.height; c.drawImage(img, 0, 0);
  c.globalCompositeOperation = 'color'; c.fillStyle = '#ffb81a'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'soft-light'; c.fillStyle = '#ffd452'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'overlay'; c.globalAlpha = 0.5; const g = c.createLinearGradient(0, 0, w, h); for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, i % 2 ? '#fff6c0' : '#d88a10'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.globalAlpha = 1; c.globalCompositeOperation = 'destination-in'; c.drawImage(img, 0, 0); if (ouros.size > 24) ouros.delete(ouros.keys().next().value!); ouros.set(chave, q); return q;
}
/** Verdadeiro quando a imagem grande já pode ser usada numa figura parada. */
export const armReady = (id: string) => !!big(vivas[id] ? `vivas/${id}` : id);
/** Até onde a arma chega à frente do corpo, em unidades do boneco, contando as peças soltas. `longe`: arma apontada para a frente, em vez de erguida. */
export function alcance(id: string, longe: boolean) { const a = all[id]; if (!a) return 0; const x = a[0] + a[2], y = a[1] + a[3]; return 66 + 0.86 * (longe ? x : Math.max(x, a[0]) * 0.54 + y * 0.842); }
/** Gira a arma e a encaixa inteira, centrada em 0,0, numa área de w por h. */
export function fitArm(c: Ctx, id: string, w: number, h: number, rot: number, most = 9, t = 0, vida?: Vida) {
  const a = all[id]; if (!a) return; const s = Math.abs(Math.sin(rot)), q = Math.cos(rot), k = Math.min(most, w / (a[2] * q + a[3] * s) * 1.32, h / (a[2] * s + a[3] * q) * 1.32);
  c.rotate(rot); c.scale(k, k); c.translate(-a[0] - a[2] / 2, -a[1] - a[3] / 2); draw(c, id, t, vida);
}
const { sin, cos, abs, max, min, PI } = Math;
function draw(c: Ctx, id: string, t = 0, v: Vida = {}) {
  const a = all[id], L = vivas[id]; if (!asked && !mini) askMini(); const nome = L ? `vivas/${id}` : id, bruta = big(nome);
  if (!bruta) { if (mini) c.drawImage(mini, a[4], a[5], a[6], a[7], a[0], a[1], a[2], a[3]); else { line(c, [0, 0, 80, 0], 12); line(c, [0, 0, 80, 0], 6, '#c98a4a'); c.strokeStyle = INK; } return; }
  const img = v.ouro ? dourar(nome, bruta) : bruta;
  if (L) { const [w, h] = L[0]; c.drawImage(img, 0, 0, w, h, a[0], a[1], a[2], a[3]); L[1].forEach((p, i) => solta(c, img, p, i, L[1].length, t, v, a)); } else c.drawImage(img, a[0], a[1], a[2], a[3]);
  if (v.ouro || (v.nivel ?? 1) >= 10) enfeita(c, a, t, v, L ? L[1][0][8] : 'brilho');
}
/** Uma peça solta: cada tipo se mexe do seu jeito, fica para trás quando a pessoa anda e se agita no golpe. */
function solta(c: Ctx, img: CanvasImageSource, p: Peca, i: number, n: number, t: number, v: Vida, a: Arm) {
  const [sx, sy, sw, sh, , , w, h, tipo] = p, f = i * 2.399 + 0.7, m = min(1, v.anda ?? 0), g = v.golpe ?? 0, ang = v.ang ?? 0, mais = min(1, ((v.nivel ?? 1) - 1) / 60); let x = p[4], y = p[5], r = 0, z = 1, al = 1;
  const folga = 1 + 0.5 * mais + 1.1 * g;
  if (tipo === 'estrela') { x += (5 * sin(t * 1.7 + f) + 2.5 * sin(t * 3.1 + f * 2)) * folga; y += (6 * cos(t * 2.1 + f * 1.3) + 2 * sin(t * 4.3 + f)) * folga; r = 0.32 * sin(t * 1.4 + f) + g * 6.283; z = 1 + 0.11 * sin(t * 3.3 + f * 1.7); }
  else if (tipo === 'brilho') { const k = 0.5 + 0.5 * sin(t * 3.4 + f * 1.9); x += 3.4 * sin(t * 1.5 + f) * folga; y += 4 * cos(t * 1.9 + f) * folga; r = 0.5 * sin(t * 1.1 + f) + g * 3.14; z = 0.45 + 0.7 * k; }
  else if (tipo === 'raio') { const q = Math.floor(t * 11 + i * 3.7), k = (q * 7919 + i * 131) % 10; x += ((k % 3) - 1) * 1.8 * folga; y += ((k % 4) - 1.5) * 1.5 * folga; r = ((k % 5) - 2) * 0.05; z = 1 + (k > 6 ? 0.2 : 0) + 0.3 * g; al = k === 0 ? 0.12 : k === 1 ? 0.55 : 1; }
  else if (tipo === 'onda') { const u = (t * (1.1 + g) + i / max(1, n)) % 1, X = a[0] + a[2] * 0.45, Y = a[1] + a[3] / 2, d = Math.hypot(x - X, y - Y) || 1; x += ((x - X) / d) * (11 * u - 4) * folga; y += ((y - Y) / d) * (11 * u - 4) * folga; z = 0.86 + 0.26 * u; al = u < 0.2 ? u * 5 : 1 - ((u - 0.2) / 0.8) ** 2 * 0.85; }
  else if (tipo === 'bola') { x += 3.6 * sin(t * 1.6 + f) * folga; y += 5 * sin(t * 2.3 + f) * folga; const k = 0.08 * sin(t * 4.6 + f); z = 1 + k; r = 0.12 * sin(t * 1.3 + f); }
  else if (tipo === 'gota') { const u = (t * 0.9 + f) % 1; y += 26 * u * u; z = u < 0.2 ? u * 5 : 1; al = u > 0.8 ? (1 - u) * 5 : 1; }
  else if (tipo === 'pedra') { const w = t * (1 + 2 * g) + f; x += 5 * cos(w) * folga; y += 6 * sin(w) * folga; r = t * 0.9 * (i % 2 ? 1 : -1); }
  else if (tipo === 'abelha') { const w = t * (2.6 + g * 3) + f; x += 13 * sin(w) * folga; y += 7 * sin(w * 2) * folga; r = 0.22 * cos(w); }
  else { x += 6 * sin(t * 0.9 + f); y += 2 * sin(t * 1.7 + f); }
  // Andando, tudo que flutua fica um pouco para trás e quica no passo.
  if (m > 0.05 && tipo !== 'onda') { const q = 7 + 4 * sin(f * 3), bx = -q * m * (1 + 0.3 * sin(t * 9 + f)), by = 3.4 * m * abs(sin(t * 8 + f)); x += bx * cos(-ang) - by * sin(-ang); y += bx * sin(-ang) + by * cos(-ang); }
  c.save(); c.globalAlpha *= al; c.translate(x, y); c.rotate(r); c.scale(z * (tipo === 'abelha' && cos(t * 2.6 + f) > 0 ? -1 : 1), z * (tipo === 'abelha' ? 1 + 0.06 * sin(t * 40) : 1)); c.drawImage(img, sx, sy, sw, sh, -w / 2, -h / 2, w, h); c.restore();
}
/** Arma muito turbinada, ou de ouro, solta faíscas próprias: mais uma a cada faixa de nível. */
function enfeita(c: Ctx, a: Arm, t: number, v: Vida, tipo: Tipo) {
  const n = (v.nivel ?? 1) >= 100 ? 6 : (v.nivel ?? 1) >= 50 ? 5 : (v.nivel ?? 1) >= 25 ? 4 : (v.nivel ?? 1) >= 10 ? 2 : 0, q = max(n, v.ouro ? 4 : 0);
  for (let i = 0; i < q; i++) { const u = (t * 0.55 + i / q) % 1, k = Math.floor(t * 0.55 + i / q) * 5 + i, x = a[0] + a[2] * (0.3 + 0.7 * ((k * 0.618) % 1)), y = a[1] + a[3] * (0.1 + 0.8 * ((k * 0.371) % 1)) - 16 * u, z = sin(u * PI); if (tipo === 'estrela') star(c, x, y, 8.5 * z, ['#ffd21a', '#8fe0ff', '#ff9cf0'][k % 3], 5, 0.5, 2.6, t * 2 + i); else spark(c, x, y, 9 * z, v.ouro ? '#fff3b0' : '#ffffff', 2.4); }
}
export const weapons: Record<string, (c: Ctx, t: number, vida?: Vida) => void> = Object.fromEntries(Object.keys(all).map((id) => [id, (c: Ctx, t: number, vida?: Vida) => draw(c, id, t, vida)]));
