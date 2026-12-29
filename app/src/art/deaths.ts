import type { Ctx } from './pen';
import sheets from './deaths.json';

/** Morte animada de cada inimigo, feita no Blender. A folha só é baixada quando o inimigo aparece na tela. */
interface Sheet { s: number; ax: number; ay: number; b: number; f: number[] }
interface Slot { img: ImageBitmap | null; used: number; bytes: number }
const FPS = 20, FADE = 5, LIMIT = 90e6; // memória máxima para folhas que não estão em uso
const all = sheets as Record<string, Sheet>, slots = new Map<string, Slot>();
export const deathKey = (id: string, skin: number) => (all[`${id}_${skin}`] ? `${id}_${skin}` : id);

/** Pede a folha com antecedência. Se falhar, tenta de novo depois; enquanto isso vale a morte simples. */
export function warmDeath(key: string) {
  const now = performance.now(), had = slots.get(key); if (had) { had.used = now; return; } if (!all[key]) return;
  const slot: Slot = { img: null, used: now, bytes: 0 }; slots.set(key, slot);
  fetch(`${import.meta.env.BASE_URL}mortes/${key}.webp`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.blob(); }).then((b) => createImageBitmap(b)).then((img) => { slot.img = img; slot.bytes = img.width * img.height * 4; trim(); }).catch(() => { setTimeout(() => slots.delete(key), 15_000); });
}
function trim() {
  let sum = 0; for (const s of slots.values()) sum += s.bytes; const now = performance.now();
  for (const [k, s] of [...slots].sort((a, b) => a[1].used - b[1].used)) { if (sum <= LIMIT || now - s.used < 4000) break; if (!s.img) continue; sum -= s.bytes; s.img.close(); slots.delete(k); }
}
/** Duração e instante do estouro, em segundos; nulo enquanto a folha não chegou. */
export function deathTime(key: string) { const a = all[key]; return slots.get(key)?.img ? { life: a.f.length / 6 / FPS, burst: a.b } : null; }
/** Desenha com os pés em 0,0. */
export function drawDeath(c: Ctx, key: string, t: number) {
  const a = all[key], slot = slots.get(key), n = a.f.length / 6, i = Math.floor(t * FPS); if (!slot?.img || i >= n) return; slot.used = performance.now();
  const [x, y, w, h, ox, oy] = a.f.slice(i * 6, i * 6 + 6); c.save(); c.globalAlpha *= Math.min(1, (n - t * FPS) / FADE); c.drawImage(slot.img, x, y, w, h, (ox - a.ax) * a.s, (oy - a.ay) * a.s, w * a.s, h * a.s); c.restore();
}
