import type { Ctx } from './pen';
import { catalog } from '../core';
import presets from './bonecos-ids.json';
import sheet from './bonecos.json';

/** Personagens em peças: cada um tem uma única imagem com o corpo, a cabeça, os braços e os pés, de frente e de costas. */
type V = [number, number]; type Part = [x: number, y: number, w: number, h: number, mx: number, my: number, mw: number, mh: number];
interface View { M: Record<string, V>; P: Record<string, Part> } interface Doll { f: View; c: View }
interface Slot { img: ImageBitmap | null; lit: HTMLCanvasElement | null; used: number; born: number; bad: boolean }
const all = sheet as unknown as Record<string, Doll>, slots = new Map<string, Slot>(), LIMIT = 40;

/** Pede a imagem com antecedência; se a internet falhar, tenta de novo depois. */
function ask(id: string): Slot {
  const now = performance.now(), had = slots.get(id); if (had) { had.used = now; return had; }
  const slot: Slot = { img: null, lit: null, used: now, born: now, bad: false }; slots.set(id, slot);
  fetch(`${import.meta.env.BASE_URL}bonecos/${id}.webp`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.blob(); }).then((b) => createImageBitmap(b)).then((img) => { slot.img = img; trim(); }).catch(() => { slot.bad = true; setTimeout(() => slots.delete(id), 12_000); });
  return slot;
}
function trim() { if (slots.size <= LIMIT) return; const now = performance.now(); for (const [k, s] of [...slots].sort((a, b) => a[1].used - b[1].used)) { if (slots.size <= LIMIT || now - s.used < 6000) break; if (s.img) { s.img.close(); slots.delete(k); } } }
/** Deixa prontos, um de cada vez, os personagens que ainda vão aparecer. */
export async function adiantar(ids: string[]) { for (const id of ids) { const n = all[id] ? id : ''; if (!n || slots.has(n)) continue; const s = ask(n); for (let i = 0; i < 60 && !s.img && !s.bad; i++) await new Promise((r) => setTimeout(r, 50)); } }
export const inimigosComuns = Object.keys(all).filter((id) => /^(zumbi|apressado|bujao)_|^(coxinha|pastel|brigadeiro|milho|bule|gelatin.*|jaca|olhudo)$/.test(id));

/** 'pronto' desenha o boneco; 'vindo' ainda está chegando; 'sem' usa o desenho simples. */
export function estado(id: string): 'pronto' | 'vindo' | 'sem' { if (!all[id]) return 'sem'; const s = ask(id); return s.img ? 'pronto' : s.bad || performance.now() - s.born > 6000 ? 'sem' : 'vindo'; }

const byLook = new Map<string, string>(), ready = presets as Record<string, string>;
/** Visual montado só com peças grátis vira o personagem inicial mais parecido; quem comprou peça avulsa continua com o próprio visual. */
export function heroId(look: string): string {
  let id = byLook.get(look); if (id !== undefined) return id; id = ready[look] ?? '';
  if (!id) { const mine = look.split(','), slot = catalog.presets[0].look.split(',').length === mine.length, paid = mine.some((v) => catalog.cosmetics.some((c) => c.id.endsWith(`.${v}`) && (c.price > 0 || c.cloth > 0)));
    if (slot && !paid) { const like = [4, 5, 2, 2, 3, 1, 1, 2, 1, 1]; let best = -1; for (const p of catalog.presets) { if (p.price > 0) continue; const v = p.look.split(',').reduce((s, q, i) => s + (q === mine[i] ? like[i] : 0), 0); if (v > best) { best = v; id = ready[p.look] ?? ''; } } } }
  byLook.set(look, id); return id;
}
export const foeId = (id: string, skin: number) => { const n = id === 'zumbi' ? 6 : 3, k = `${id}_${skin % n}`; return all[k] ? k : all[id] ? id : ''; };
export const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** Cópia clareada para o piscar de dano. Feita uma vez, em meia resolução. */
function lit(s: Slot) { if (!s.lit && s.img) { const q = document.createElement('canvas'); q.width = Math.ceil(s.img.width / 2); q.height = Math.ceil(s.img.height / 2); const c = q.getContext('2d')!; c.drawImage(s.img, 0, 0, q.width, q.height); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(255,255,255,.58)'; c.fillRect(0, 0, q.width, q.height); s.lit = q; } return s.lit; }

/** Boneco pronto para desenhar: medidas em unidades do jogo, com os pés em 0,0. */
export function boneco(id: string, up: boolean, white = false) {
  const d = all[id], w = up ? d.c : d.f, s = ask(id), img = white ? lit(s) : s.img, q = white ? 0.5 : 1; const at = (n: string): V => { const p = (/^(bola|rod|ra|rf)$/.test(n) ? d.f : w).M[n]; return [p[0], p[1]]; };
  const raw = (c: Ctx, n: string) => { const b = (n === 'skate' || n.startsWith('x_') ? d.f : w).P[n]; if (!b || !img) return; c.imageSmoothingQuality = 'high'; c.drawImage(img, b[0] * q, b[1] * q, b[2] * q, b[3] * q, b[4], b[5], b[6], b[7]); };
  const has = (n: string) => !!(n.startsWith('x_') ? d.f : w).P[n], mark = (n: string) => !!w.M[n];
  /** Pano solto (capa, cabelo comprido): cortado em faixas inclinadas, para ondular sem quebrar o contorno. leva(k) = quanto anda para o lado, k de 0 (em cima) a 1 (barra). */
  const pano = (c: Ctx, n: string, leva: (k: number) => number, faixas = 9) => { const b = w.P[n]; if (!b || !img) return; c.imageSmoothingQuality = 'high'; const h = b[7] / faixas; for (let i = 0; i < faixas; i++) { const a = leva(i / faixas), z = leva((i + 1) / faixas), y = b[5] + h * i, e = i < faixas - 1 ? 0.5 : 0; c.save(); c.transform(1, 0, (z - a) / h, 1, a - (y * (z - a)) / h, 0); c.drawImage(img, b[0] * q, (b[1] + (b[3] * i) / faixas) * q, b[2] * q, (b[3] / faixas + (e * b[3]) / b[7]) * q, b[4], y, b[6], h + e); c.restore(); } };
  /** Peça girada em volta de um ponto e levada até outro. */
  const put = (c: Ctx, n: string, from: V, to: V, rot: number) => { if (!has(n)) return; c.save(); c.translate(to[0], to[1]); c.rotate(rot); c.translate(-from[0], -from[1]); raw(c, n); c.restore(); };
  /** Braço de borracha: gira no ombro e estica para a mão chegar; a dobra da luva segue o braço. grip = ângulo do cabo: mão fechada segurando. */
  const arm = (c: Ctx, sd: 'E' | 'D', to: V, turn = 0.75, grip?: number, behind?: (at: V) => void, fist = false) => {
    const o = at('o' + sd), h = at('h' + sd), a0 = Math.atan2(h[1] - o[1], h[0] - o[0]), l0 = Math.hypot(h[0] - o[0], h[1] - o[1]), palm = mark('q' + sd) ? 5 : 0, far = Math.hypot(to[0] - o[0], to[1] - o[1]);
    const l = Math.max(0.55, Math.min(1.7, (far - palm) / l0)), r = wrap(Math.atan2(to[1] - o[1], to[0] - o[0]) - a0), a = a0 + r, u: V = [Math.cos(a), Math.sin(a)], e: V = [o[0] + u[0] * l0 * l, o[1] + u[1] * l0 * l];
    if (has('b' + sd)) { c.save(); c.translate(o[0], o[1]); c.rotate(a); c.scale(l, 1); c.rotate(-a0); c.translate(-o[0], -o[1]); raw(c, 'b' + sd); c.restore(); }
    const g: V = [e[0] + u[0] * palm, e[1] + u[1] * palm];
    if (grip !== undefined || fist) { behind?.(g); put(c, 'k' + sd, h, e, r); put(c, 'g' + sd, at('q' + sd), g, grip === undefined ? r * turn : Math.atan(Math.tan(grip))); }
    else { put(c, 'm' + sd, h, e, r * turn); put(c, 'k' + sd, h, e, r); }
  };
  return { at, raw, pano, has, mark, put, arm };
}
