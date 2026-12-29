import type { Ctx } from './pen';
import { INK, line } from './pen';
import sheet from './arms.json';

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
/** Verdadeiro quando a imagem grande já pode ser usada numa figura parada. */
export const armReady = (id: string) => !!big(id);
/** Gira a arma e a encaixa inteira, centrada em 0,0, numa área de w por h. */
export function fitArm(c: Ctx, id: string, w: number, h: number, rot: number, most = 9) {
  const a = all[id]; if (!a) return; const s = Math.abs(Math.sin(rot)), q = Math.cos(rot), k = Math.min(most, w / (a[2] * q + a[3] * s) * 1.32, h / (a[2] * s + a[3] * q) * 1.32);
  c.rotate(rot); c.scale(k, k); c.translate(-a[0] - a[2] / 2, -a[1] - a[3] / 2); draw(c, id);
}
function draw(c: Ctx, id: string) {
  const a = all[id]; if (!asked && !mini) askMini(); const img = big(id);
  if (img) c.drawImage(img, a[0], a[1], a[2], a[3]); else if (mini) c.drawImage(mini, a[4], a[5], a[6], a[7], a[0], a[1], a[2], a[3]); else { line(c, [0, 0, 80, 0], 12); line(c, [0, 0, 80, 0], 6, '#c98a4a'); c.strokeStyle = INK; }
}
export const weapons: Record<string, (c: Ctx, t: number) => void> = Object.fromEntries(Object.keys(all).map((id) => [id, (c: Ctx) => draw(c, id)]));
