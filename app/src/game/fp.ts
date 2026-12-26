/** Renderizador em primeira pessoa: raycaster contra prédios + billboards de entidades. */
import { city } from '../core';
import type { House } from '../art/build';
import type { Snap, E, P } from '../net/session';
import type { Ctx } from '../art/pen';
import { begin } from '../art/pen';
import { drawFoe } from '../art/foes';
import { drawHero, parseLook, type Look } from '../art/hero';
import { weapons } from '../art/items';
import { regionAt, SOIL } from '../art/ground';

export const FP_FOV = 1.1; // ~63 degrees

/** Paleta de cores de parede por bairro (cópia do build.ts PAL). */
const WALL = [
  ['#d8c4a0', '#cdb794', '#d9cbb4'], ['#d9bf92', '#c9b08a', '#d3c2a4'], ['#b3aca0', '#a59f98', '#beb3a2'],
  ['#e2d6bc', '#cfd3c4', '#dcc8a8'], ['#dccaae', '#d2b9ae', '#ccc6a8'], ['#d2b488', '#c4a27a', '#d8c39c'],
  ['#a9b0a4', '#9ea69e', '#b5b3a2'], ['#a9988a', '#9a8c84', '#b3a48e'], ['#c5b99d', '#b5a987', '#d2c7a8'],
  ['#d3d8d5', '#bfc9c8', '#e3e3da'],
];
const ROOF = [
  ['#a8674a', '#8f6a4a', '#7a7f62'], ['#a5744a', '#94583f', '#7d6a4c'], ['#6d6f78', '#7a6c62', '#5f6a70'],
  ['#6f98a0', '#b28a5c', '#8f9f8a'], ['#a0685c', '#7f8a5c', '#a5814e'], ['#8c4a36', '#9a6a3a', '#74583c'],
  ['#56706a', '#6a6a5c', '#5c6474'], ['#70615a', '#5f6468', '#86684c'], ['#596579', '#707c8f', '#4d5b70'],
  ['#74868c', '#87999b', '#60767d'],
];

function rayAABB(ox: number, oy: number, dx: number, dy: number, x0: number, y0: number, x1: number, y1: number): [number, boolean] {
  let tmin = 1e9, side = false;
  if (Math.abs(dx) > 1e-6) for (const bx of [x0, x1]) {
    const t = (bx - ox) / dx;
    if (t > 3 && t < tmin) { const hy = oy + dy * t; if (hy >= y0 && hy <= y1) { tmin = t; side = true; } }
  }
  if (Math.abs(dy) > 1e-6) for (const by of [y0, y1]) {
    const t = (by - oy) / dy;
    if (t > 3 && t < tmin) { const hx = ox + dx * t; if (hx >= x0 && hx <= x1) { tmin = t; side = false; } }
  }
  return [tmin, side];
}

function shadeHex(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${Math.round(((n >> 16) & 255) * k)},${Math.round(((n >> 8) & 255) * k)},${Math.round((n & 255) * k)})`;
}
function lerpHex(a: string, b: string, t: number): string {
  const an = parseInt(a.slice(1), 16), bn = parseInt(b.slice(1), 16);
  return `rgb(${Math.round(((an >> 16) & 255) * (1 - t) + ((bn >> 16) & 255) * t)},${Math.round(((an >> 8) & 255) * (1 - t) + ((bn >> 8) & 255) * t)},${Math.round((an & 255) * (1 - t) + (bn & 255) * t)})`;
}

export function renderFP(
  c: Ctx, W: number, H: number,
  px: number, py: number, pz: number, facing: number,
  snap: Snap, t: number, night: number, looks: Map<string, Look>,
) {
  const halfFov = FP_FOV / 2, proj = H * 0.85, horizon = H * 0.48, eyeH = pz + 50;

  // ── Céu ── vibrante de dia, atmosférico de noite
  const sky = c.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, lerpHex('#1a94e8', '#0c1a32', night));
  sky.addColorStop(1, lerpHex('#aad8f4', '#182e4a', night));
  c.fillStyle = sky; c.fillRect(0, 0, W, horizon);

  // ── Chão ──
  const reg = regionAt(city, px, py);
  const grd = c.createLinearGradient(0, horizon, 0, H);
  grd.addColorStop(0, SOIL[reg]?.[0] ?? '#8a9a52');
  grd.addColorStop(1, '#5a6a2a');
  c.fillStyle = grd; c.fillRect(0, horizon, W, H);

  // ── Raycast: paredes dos prédios ──
  const cols = Math.min(Math.round(W / 2), 400), colW = W / cols;
  const zbuf = new Float32Array(cols); zbuf.fill(3000);

  const near: House[] = [];
  for (const b of city.buildings) if (Math.abs(b.x + b.w / 2 - px) < 1500 && Math.abs(b.y - b.dep / 2 - py) < 1500) near.push(b);

  for (let col = 0; col < cols; col++) {
    const angle = facing + halfFov - (col / cols) * FP_FOV;
    const dx = Math.cos(angle), dy = Math.sin(angle);
    let minDist = 3000, hitSide = false, hitBld: House | null = null;

    for (const b of near) {
      if (pz > b.h + 10) continue;
      const [dist, side] = rayAABB(px, py, dx, dy, b.x, b.y - b.dep, b.x + b.w, b.y);
      if (dist < minDist) { minDist = dist; hitSide = side; hitBld = b; }
    }

    const perp = minDist * Math.cos(angle - facing);
    zbuf[col] = perp;

    if (hitBld && minDist < 3000) {
      const wallBot = horizon + (eyeH / perp) * proj;
      const wallTop = horizon - ((hitBld.h - eyeH) / perp) * proj;
      const shade = Math.max(0.52, 1 - minDist / 2500) * (hitSide ? 0.84 : 1) * (1 - night * 0.28);
      // Parede
      c.fillStyle = shadeHex(WALL[hitBld.d]?.[hitBld.v % 3] ?? '#a09080', shade);
      c.fillRect(col * colW, Math.max(wallTop, 0), Math.ceil(colW), wallBot - Math.max(wallTop, 0));
      // Telhado (se topo da parede está visível)
      if (wallTop > 2 && pz < hitBld.h) {
        const roofBot = wallTop;
        const roofH = Math.min(roofBot, (hitBld.dep * 0.3 / perp) * proj);
        c.fillStyle = shadeHex(ROOF[hitBld.d]?.[Math.floor(hitBld.v / 3) % 3] ?? '#886a4a', shade * 0.9);
        c.fillRect(col * colW, roofBot - roofH, Math.ceil(colW), roofH);
      }
    }
  }

  // ── Entidades como billboards ──
  interface Bill { dist: number; sx: number; sy: number; scale: number; kind: 'foe' | 'hero'; ref: E | P }
  const bills: Bill[] = [];

  const proj3 = (ex: number, ey: number, ez: number) => {
    const dx = ex - px, dy = ey - py, dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 30 || dist > 1800) return null;
    const relA = Math.atan2(dy, dx) - facing;
    const a = Math.atan2(Math.sin(relA), Math.cos(relA));
    if (Math.abs(a) > halfFov + 0.3) return null;
    const perp = dist * Math.cos(a);
    if (perp < 30) return null;
    return { dist, sx: W / 2 - (a / halfFov) * (W / 2), sy: horizon + ((eyeH - ez) / perp) * proj, scale: proj / perp };
  };

  for (const e of snap.E) { const p = proj3(e[2], e[3], e[4]); if (p) bills.push({ ...p, kind: 'foe', ref: e }); }
  for (const q of snap.P) { if (q[0] === snap.me.id) continue; const p = proj3(q[2], q[3], q[4]); if (p) bills.push({ ...p, kind: 'hero', ref: q }); }

  bills.sort((a, b) => b.dist - a.dist);
  for (const b of bills) {
    const ci = Math.round(b.sx / colW);
    if (ci >= 0 && ci < cols && b.dist > zbuf[ci] * 1.1) continue;
    c.save(); c.translate(b.sx, b.sy);
    const s = b.scale * 0.65;
    c.scale(s, s);
    begin(c);
    if (b.kind === 'foe') {
      const e = b.ref as E;
      drawFoe(c, e[1], { t, state: e[6], hurt: (e[10] & 1) > 0, skin: e[9], moving: e[6] <= 1, mv: 0.6, ph: t * 5, mod: e[11] });
    } else {
      const p = b.ref as P;
      let l = looks.get(p[10]); if (!l) { l = parseLook(p[10]); looks.set(p[10], l); }
      const st = (['idle', 'walk', 'climb', 'fall', 'dash', 'down'] as const)[p[6]] ?? 'idle';
      drawHero(c, l, { t, state: st, mv: st === 'walk' ? 0.7 : undefined, ph: t * 4, weapon: p[9] });
    }
    c.restore();
  }

  // ── Arma na mão (HUD) ──
  const me = snap.P.find(p => p[0] === snap.me.id);
  if (me) {
    const draw = weapons[me[9]];
    if (draw) {
      c.save(); c.translate(W * 0.62, H * 0.84);
      const ws = Math.min(W, H) / 260;
      c.scale(ws, ws); c.rotate(-0.25);
      begin(c); draw(c, t); c.restore();
    }
  }

  // ── Mira ──
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2;
  const cx = W / 2, cy = horizon;
  c.beginPath();
  c.moveTo(cx - 15, cy); c.lineTo(cx - 5, cy);
  c.moveTo(cx + 5, cy); c.lineTo(cx + 15, cy);
  c.moveTo(cx, cy - 15); c.lineTo(cx, cy - 5);
  c.moveTo(cx, cy + 5); c.lineTo(cx, cy + 15);
  c.stroke();

  // ── Escuridão noturna ── azulado atmosférico, nunca preto
  if (night > 0.01) {
    c.globalAlpha = night * 0.22; c.fillStyle = '#102848'; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
  }
}
