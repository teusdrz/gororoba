import { Ctx, INK, begin, box, ell, eye as rawEye, glove, ink, limb, line, p2, poly, print, shade, shadow, star, svg, ticks } from './pen';
import { boneco, estado, foeId, wrap } from './bonecos';
import { catalog } from '../core';
import { enfeiteFera, passoFera } from './andar';
import { enfeitePodre, escudo } from './podre-vivo';
import { massa, nuvem } from './efeitos';
import { bocona, chavePoder } from './poderes';

/** state: 0 anda, 1 prepara golpe, 2 investida, 3 tonto, 4 escada. */
export interface FoePose { t: number; state: number; hurt: boolean; skin: number; moving: boolean; mv?: number; ph?: number; up?: number; front?: number; mod?: number; armor?: boolean;
  /** Poder: carga enche o peito (0 a 1), solta abre a boca e joga o corpo para a frente (1 a 0). */
  carga?: number; solta?: number;
  /** Defesa levantada: 0 a 1. */
  guarda?: number }
type Foe = (c: Ctx, p: FoePose) => void;

/** De costas não tem rosto: as funções abaixo simplesmente não desenham. */
let away = false, blink = 0;
const eye = (c: Ctx, x: number, y: number, r: number, lx = 0.35, ly = 0.05, lid = 0, col = '#fff') => { if (!away) rawEye(c, x, y, r, lx, ly, lid, col, blink); };
const mv = (p: FoePose) => p.mv ?? (p.moving ? 1 : 0), phase = (p: FoePose) => p.ph ?? p.t * 6;
const lift = (p: FoePose) => (0.5 - 0.5 * Math.cos(phase(p) * 2)) * mv(p);

/** Pernas com o mesmo passo em elipse dos heróis. */
const boots = (c: Ctx, p: FoePose, span: number, leg: string, boot: string, hip = -24, size = 1) => {
  const m = mv(p), ph = phase(p), f = 1 - 0.4 * (p.front ?? 0);
  for (const k of [-1, 1]) {
    const a = -ph + (k > 0 ? Math.PI : 0), u = Math.max(0, Math.sin(a)), x = k * span * (1 - 0.35 * m) + Math.cos(a) * 19 * size * m * f, y = -u * u * (3 - 2 * u) * 14 * size * m, rot = (Math.cos(a - 0.9) * 0.48 * u - 0.05) * m;
    const hx = k * span * 0.8, hy = hip, ankx = x - 1, anky = y - 12 * size, kx = (hx + ankx) / 2 + Math.cos(a) * 5 * size * m, ky = (hy + anky) / 2 - u * 5 * size * m;
    // thigh (hip → knee) - wider
    limb(c, hx, hy, (hx + kx) / 2, (hy + ky) / 2, kx, ky, leg, 10.5 * size);
    // knee cap with highlight
    ell(c, kx, ky, 5.4 * size, 5.4 * size, leg, 2.4);
    ell(c, kx - 0.8 * size, ky - 0.8 * size, 2 * size, 2 * size, shade(leg, 0.15), 0);
    // shin (knee → ankle) - thinner
    limb(c, kx, ky, (kx + ankx) / 2 + 2 * size * m, (ky + anky) / 2, ankx, anky, leg, 8 * size);
    // ankle joint
    ell(c, ankx, anky, 3.6 * size, 3.6 * size, leg, 1.8);
    c.save(); c.translate(x - 1, y - 1); c.rotate(rot); c.scale(size, size); svg(c, 'M-8.5-15 Q-9-18-6-18 L5.5-18 Q8-18 7.5-14 L8-11 Q20-11 21-3 Q21.5 2.5 17 2.5 L-8 2.5 Q-12 2.5-11-3Z', boot, 3.8); svg(c, 'M12-9.5 Q15-7 15-3.500 M-10-1.500 L20-1.500', null, 1.700, boot === INK || boot === '#2b2f45' ? '#7d86b4' : INK); c.restore();
  }
};
const angry = (c: Ctx, x: number, y: number, r: number, gap: number, col = '#fff') => { if (away) return; eye(c, x, y, r, 0.3, 0.1, 0.35, col); eye(c, x + gap, y, r, 0.3, 0.1, 0.35, col); svg(c, `M${x - r - 2} ${y - r - 4} L${x + r * 0.9} ${y - r * 0.35} L${x + r * 0.7} ${y - r * 0.8} L${x - r} ${y - r - 8}Z M${x + gap + r + 2} ${y - r - 4} L${x + gap - r * 0.9} ${y - r * 0.35} L${x + gap - r * 0.7} ${y - r * 0.8} L${x + gap + r} ${y - r - 8}Z`, INK, 1.6); };
/** Boca com gengiva, dentes tortos e língua. */
const jaw = (c: Ctx, x: number, y: number, w: number, open: number) => {
  if (away) return; const h = 7 + open * 16; const path = `M${x} ${y} Q${x + w / 2} ${y - 3} ${x + w} ${y} Q${x + w - 1} ${y + h} ${x + w / 2} ${y + h} Q${x + 1} ${y + h} ${x} ${y}Z`;
  c.save(); svg(c, path, '#3a1420', 0); c.clip(p2(path)); ell(c, x + w * 0.52, y + h + 1, w * 0.3, h * 0.5, '#ff6b7d', 0); const n = Math.max(3, Math.round(w / 8)); for (let i = 0; i < n; i++) { const q = w / n, a = x + i * q; poly(c, [a + 0.5, y - 3, a + q - 0.5, y - 3, a + q * 0.6, y + 4.500 + (i % 2) * 2.500], '#fff', 1.500); if (open > 0.300) poly(c, [a + 1, y + h + 1, a + q - 1, y + h + 1, a + q * 0.450, y + h - 4 - ((i + 1) % 2) * 2], '#fff', 1.500); } c.restore(); svg(c, path, null, 3.400);
};
const drool = (c: Ctx, x: number, y: number, t: number, col = '#bff0ff') => { if (away) return; const k = 5 + 4 * (0.5 + 0.5 * Math.sin(t * 2)); c.beginPath(); c.moveTo(x - 2, y); c.quadraticCurveTo(x - 3.500, y + k + 4, x, y + k + 5); c.quadraticCurveTo(x + 3.500, y + k + 4, x + 2, y); ink(c, col, 2); };
const stitch = (c: Ctx, x: number, y: number, a: number, n = 3) => { c.save(); c.translate(x, y); c.rotate(a); line(c, [-n * 3, 0, n * 3, 0], 2.200); for (let i = 0; i < n; i++) ticks(c, [-n * 3 + 3 + i * 6, -3, -n * 3 + 3 + i * 6, 3]); c.restore(); };
const hatch = (c: Ctx, pts: number[], col: string) => ticks(c, pts, shade(col, -0.260), 2.100);
/** Capacete de quem veio preparado. Racha quando leva na cabeça. */
const helmet = (c: Ctx, x: number, y: number, k: number) => { c.save(); c.translate(x, y); c.scale(k, k); box(c, -30, -27, 60, 31, 11, '#8b94a8'); box(c, -33, -1, 66, 8, 4, '#aab2c4', 3); box(c, 28, -20, 30, 9, 4, '#3a3f55', 3); svg(c, 'M-22-6 Q-23-18-15-21', null, 3, '#fff'); svg(c, 'M6-26 L2-18 L9-13 L5-6', null, 2.400); c.restore(); };

const zSkin = ['#86c95f', '#8cbfdc', '#a893d6', '#a3c46a', '#d8b45a', '#7fb8a6'];
const zCloth = ['#d9434f', '#f2f2ee', '#e0b23c', '#7a5cc4', '#4f9d57', '#d77aa8'];
/** Zumbi: seis moradores diferentes, todos desmontando. */
const zombie: Foe = (c, p) => {
  const s = p.skin % 6, col = zSkin[s], cl = zCloth[s], ph = phase(p), sw = Math.sin(ph) * mv(p), id = Math.sin(p.t * 1.800 + s); const w = p.state === 1 ? 1 : 0;
  boots(c, p, 12, s === 1 ? '#3a4060' : s === 4 ? '#f2f2ee' : '#4a6bb0', s === 3 ? '#c23a45' : '#2b2f45', -25);
  c.save(); c.translate(0, -lift(p) * 4 + id * 0.800); c.rotate(0.050 + sw * 0.045 - w * 0.200);
  limb(c, 12, -51, 34, -58 - w * 24, 50, -50 - w * 32 + sw * 4, col, 9); glove(c, 53, -50 - w * 32 + sw * 4, 1.200, col);
  svg(c, 'M-22-58 Q0-62 23-58 L27-24 L21-28 L17-21 L10-28 L5-20 L-2-27 L-8-19 L-14-27 L-19-20 L-27-25Z', cl); c.save(); c.clip(p2('M-22-58 Q0-62 23-58 L27-24 L21-28 L17-21 L10-28 L5-20 L-2-27 L-8-19 L-14-27 L-19-20 L-27-25Z')); c.fillStyle = 'rgba(20,16,50,.13)'; c.fillRect(-30, -62, 14, 50); c.restore();
  if (s === 0) { for (const y of [-47, -38, -29]) svg(c, `M-25 ${y} Q0 ${y - 3} 26 ${y}`, null, 3.500, '#fff'); } else if (s === 1) { poly(c, [-5, -59, 5, -50, 14, -59], '#dfe3ee', 2.600); svg(c, 'M3-54 L9-54 L12-34 L6-28 L1-35Z', '#c23a45', 2.600); ticks(c, [3, -44, 10, -47, 3, -38, 11, -41], '#fff', 1.500); box(c, -19, -47, 11, 9, 1, null, 1.900); ticks(c, [-16, -50, -16, -44, -13, -50, -13, -45], '#3b6cff', 1.900); }
  else if (s === 2) { for (const [x, y] of [[-14, -46], [2, -40], [15, -48], [-6, -31], [12, -33]]) { for (let i = 0; i < 5; i++) ell(c, x + Math.cos(i * 1.256) * 3, y + Math.sin(i * 1.256) * 3, 1.900, 1.900, '#fff', 0); ell(c, x, y, 1.600, 1.600, '#d9434f', 0); } svg(c, 'M-12-59 Q4-46 18-59', '#fff', 2.600); } else if (s === 3) { svg(c, 'M-4-58 L-2-24 M8-58 L9-25', null, 2.200); for (const y of [-50, -41, -32]) ticks(c, [-3, y, 9, y + 2], '#f0c14b', 2.200); star(c, -15, -44, 5, '#f0c14b', 5, 0.500, 1.900); } else if (s === 4) { c.font = "900 19px 'Archivo Variable', sans-serif"; c.fillStyle = '#f0c14b'; c.lineWidth = 3; c.strokeStyle = INK; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; print(c, '7', 2, -33); svg(c, 'M-14-59 Q2-50 17-59', '#f0c14b', 2.600); } else { svg(c, 'M-10-59 Q4-49 18-59', null, 2.600); star(c, 2, -39, 7, '#f0c14b', 5, 0.500, 2.200); }
  // rasgo com costelas
  if (s % 2 === 0) { svg(c, 'M12-34 Q20-38 24-33 L22-26 Q15-24 12-28Z', '#6d2a3a', 2.200); ticks(c, [15, -32, 21, -33, 15, -28.500, 21, -29.500], '#fff', 2); }
  svg(c, 'M-26-74 Q-35-90-26-104 Q-16-117 4-116 Q28-115 34-98 Q38-82 31-70 Q26-55 4-55 Q-20-55-26-74Z', col); c.save(); c.clip(p2('M-26-74 Q-35-90-26-104 Q-16-117 4-116 Q28-115 34-98 Q38-82 31-70 Q26-55 4-55 Q-20-55-26-74Z')); c.fillStyle = 'rgba(20,16,50,.13)'; c.beginPath(); c.ellipse(-30, -80, 16, 40, 0.100, 0, 7); c.fill(); c.restore(); hatch(c, [-22, -70, -18, -73, -20, -65, -16, -68, 24, -106, 28, -103], col); ell(c, -20, -80, 2.200, 1.700, shade(col, -0.260), 0); ell(c, 27, -66, 1.900, 1.500, shade(col, -0.260), 0);
  svg(c, 'M-27-88 Q-35-91-34-83 Q-33-76-26-79', col, 3.200); svg(c, 'M-30-86 Q-32-83-29-81', null, 1.600);
  if (s === 0) { svg(c, 'M-20-105 Q-22-119-9-118 Q-2-127 8-119 Q21-120 21-106 Q12-101 4-105 Q-6-100-20-105Z', '#e87fa6', 3.200); svg(c, 'M-12-111 q5-5 8 0 q3 5 8 0 q4-4 8 1 M-2-117 q2 5-1 8', null, 1.700); }
  if (s === 1) { svg(c, 'M-28-86 Q-38-120 0-121 Q36-120 34-94 Q22-103 14-108 Q0-98-12-103 Q-22-98-28-86Z', '#2a2730', 3); svg(c, 'M-18-106 Q-8-114 6-114 M12-113 Q22-110 27-103', null, 1.900, '#5d5a70'); }
  if (s === 2) { svg(c, 'M-27-96 Q-22-116 2-117 Q27-116 32-98 Q4-108-27-96Z', '#dfe3ee', 3); for (const x of [-19, -5, 9, 22]) { ell(c, x, -114 + Math.abs(x) * 0.140, 7.500, 7, '#dfe3ee', 2.800); ell(c, x, -114 + Math.abs(x) * 0.140, 3, 2.800, '#d77aa8', 1.700); } }
  if (s === 3) { svg(c, 'M-20-105 Q-26-116-27-127 Q-17-124-11-114 Q-11-129-3-136 Q4-126 5-115 Q12-127 21-131 Q23-117 19-104 Q0-110-20-105Z', '#c23a45', 3.400); svg(c, 'M-20-117 L-14-109 M-3-128 L0-112 M16-123 L12-110', null, 1.900, '#ff8f98'); }
  if (s === 4) { svg(c, 'M-28-95 Q-30-121 2-122 Q32-121 33-97 Q3-104-28-95Z', '#4f9d57'); svg(c, 'M2-122 Q-9-112-10-99 M2-122 Q14-112 15-101', null, 1.700); svg(c, 'M25-101 Q50-104 53-94 Q41-89 28-92Z', '#3d8046'); }
  if (s === 5) { svg(c, 'M-24-66 Q-46-84-37-104 Q-31-123 2-123 Q37-122 39-99 Q43-80 35-68 Q33-88 28-98 Q14-94 2-102 Q-8-94-18-94 Q-26-84-24-66Z', '#e0b23c', 3.400); svg(c, 'M-28-104 Q-20-115-4-117 M8-116 Q24-113 30-103 M-31-92 Q-32-84-30-76', null, 1.900, '#fff0b8'); }
  eye(c, -5, -85, 12.500, 0.200, -0.100, 0.150, shade(col, -0.200)); eye(c, 20, -82, 8.500, -0.250, 0.200, 0.550, shade(col, -0.200)); if (!away) { ticks(c, [-13, -71, -8, -73, 25, -72, 29, -74], shade(col, -0.300), 1.900); stitch(c, 14, -101, 0.300); }
  jaw(c, -6, -66, 27, w * 0.700 + Math.max(0, id) * 0.120); if (!w && !away) svg(c, 'M9-61 L18-61 Q20-45 14-45 Q8-46 9-61Z M13.500-60 L14-52', '#e87fa6', 2.600); drool(c, -1, -59, p.t + s);
  limb(c, -14, -52, 10, -51 - w * 24, 32, -40 - w * 38 - sw * 4, col, 9); if (s !== 4) { limb(c, -14, -52, -5, -53 - w * 8, 7, -49 - w * 19, cl, 11.500); svg(c, `M4 ${Math.round(-55 - w * 20)} l3 4 l-3 3 l4 3`, null, 2.200); } glove(c, 36, -39 - w * 38 - sw * 4, 1.300, col);
  if (p.armor) helmet(c, 3, -108, 1.020); c.restore();
};
const runner: Foe = (c, p) => {
  const col = ['#d8565c', '#dd8544', '#cf74a4'][p.skin % 3]; boots(c, p, 12, col, '#fff', -26); const j = Math.sin(phase(p)) * mv(p) * 5;
  c.save(); c.translate(0, -lift(p) * 7); c.rotate(0.200 * mv(p) - (p.state === 1 ? 0.350 : 0));
  limb(c, -12, -56, -34, -50, -44, -62 + j * 2, col, 8.500); glove(c, -45, -64 + j * 2, -0.500);
  const d = 'M-20-24 Q-30-66-22-90 Q-16-111 2-111 Q22-110 26-88 Q30-66 21-24 Q0-15-20-24Z'; svg(c, d, col); c.save(); c.clip(p2(d)); c.fillStyle = 'rgba(20,16,50,.13)'; c.beginPath(); c.ellipse(-28, -62, 16, 54, 0.100, 0, 7); c.fill(); c.fillStyle = '#3f8fc4'; c.fillRect(-40, -44, 80, 40); line(c, [-40, -44, 40, -44], 3.200); line(c, [-40, -36, 40, -36], 2.500, '#fff'); c.restore(); hatch(c, [-18, -56, -14, -59, -17, -51, -13, -54, 18, -58, 21, -55], col);
  svg(c, 'M-24-94 Q0-87 26-93 L26-85 Q0-79-24-86Z', '#f4f4f0', 2.800); svg(c, 'M-24-90 Q-38-96-42-86 M-23-87 Q-36-82-38-74', null, 5.500); svg(c, 'M-24-90 Q-38-96-42-86 M-23-87 Q-36-82-38-74', null, 2.600, '#f4f4f0'); svg(c, 'M-4-111 Q-8-122 0-124 M4-111 Q6-120 13-120', null, 2.800);
  angry(c, -2, -72, 9.500, 20, shade(col, -0.200)); jaw(c, -4, -57, 25, p.state === 1 ? 0.800 : 0.250); drool(c, 16, -50, p.t * 2);
  limb(c, 14, -52, 35, -45, 41, -58 - j * 2, col, 8.500); glove(c, 42, -60 - j * 2, 0.300); if (p.armor) helmet(c, 1, -100, 0.920); c.restore();
};
const tank: Foe = (c, p) => {
  const col = ['#86c95f', '#a893d6', '#8cbfdc'][p.skin % 3], w = p.state === 1 ? 1 : 0; boots(c, p, 26, '#3a4060', '#8a5a34', -29, 1.200);
  c.save(); c.translate(0, -lift(p) * 4); c.rotate(-w * 0.120 + Math.sin(phase(p)) * 0.030 * mv(p)); limb(c, 42, -88, 74, -80 - w * 50, 70, -50 - w * 78, col, 16); c.save(); c.translate(71, -46 - w * 78); c.scale(1.400, 1.400); glove(c, 0, 0, w ? 0 : 2.600, col); c.restore();
  const d = 'M-55-60 Q-62-104-32-116 Q2-122 36-116 Q66-104 59-60 Q60-19 2-19 Q-56-19-55-60Z'; svg(c, d, col); c.save(); c.clip(p2(d)); c.fillStyle = '#f0ece0'; c.fillRect(-70, -124, 140, 72); c.fillStyle = 'rgba(20,16,50,.12)'; c.beginPath(); c.ellipse(-56, -64, 26, 60, 0, 0, 7); c.fill(); svg(c, 'M-70-52 Q0-42 70-52', null, 4); svg(c, 'M-22-118 Q4-98 32-118', null, 3); ell(c, -26, -76, 8, 5.500, '#c98a4a', 0); ell(c, 30, -66, 10, 6.500, '#c98a4a', 0); ell(c, 14, -88, 4, 3, '#c98a4a', 0); ticks(c, [-46, -90, -38, -84, -48, -80, -40, -75, 48, -92, 42, -86, -36, -60, -28, -56], 'rgba(18,18,18,.55)', 1.900); c.restore(); ell(c, 9, -36, 3.500, 5, INK, 0); hatch(c, [-34, -36, -28, -39, -32, -30, -26, -33, 36, -38, 42, -35], col); stitch(c, -18, -32, 0.300, 4);
  svg(c, 'M-22-112 Q-30-130-22-142 Q-12-152 6-151 Q30-150 34-132 Q35-120 31-111 Q6-98-22-112Z', col); hatch(c, [-17, -118, -13, -121, 24, -140, 28, -137], col); svg(c, 'M-10-150 Q-8-163 1-166 Q4-158 3-151 M2-150 Q8-160 16-160 Q15-152 11-149', '#2a2730', 2.600); eye(c, -2, -130, 8.500, 0.250, 0, 0.300, shade(col, -0.200)); eye(c, 19, -129, 6.500, -0.200, 0.100, 0.600, shade(col, -0.200)); jaw(c, -5, -119, 28, w * 0.450); svg(c, 'M-16-110 Q4-102 28-110', null, 2.200); drool(c, 18, -110, p.t);
  if (p.armor) helmet(c, 5, -141, 1);
  limb(c, -42, -90, -70, -72 - w * 38, -56, -46 - w * 88, col, 16); c.save(); c.translate(-56, -42 - w * 88); c.scale(1.400, 1.400); glove(c, 0, 0, w ? 0 : 2.900, col); c.restore(); c.restore();
};
const coxinha: Foe = (c, p) => {
  const w = p.state, col = '#d98a33'; boots(c, p, 13, '#c97a28', '#c23a45', -22);
  c.save(); c.translate(0, -lift(p) * 5); if (w === 1) c.translate(Math.sin(p.t * 40) * 1.500, 0); c.rotate(w === 2 ? 0.400 : w === 1 ? -0.220 : Math.sin(phase(p)) * 0.040 * mv(p));
  limb(c, -26, -46, -44, -40, -40, -56, '#c97a28', 8); glove(c, -40, -59);
  const d = 'M4-114 Q9-94 27-72 Q50-44 34-27 Q19-14-4-16 Q-38-16-40-45 Q-38-64-17-83 Q0-96 4-114Z'; svg(c, d, col); c.save(); c.clip(p2(d)); c.fillStyle = 'rgba(90,30,0,.20)'; c.beginPath(); c.ellipse(-36, -40, 17, 50, 0.300, 0, 7); c.fill(); for (let i = 0; i < 26; i++) { const x = -36 + ((i * 29) % 74), y = -22 - ((i * 47) % 84); ticks(c, [x, y, x + 3.500, y - 1.500], i % 3 ? '#a85f18' : '#ffd08a', 2.200); } c.restore(); svg(c, d, null); svg(c, 'M-28-56 Q-28-66-19-74', null, 3.500, '#ffe0ae'); svg(c, 'M4-114 Q-4-122 2-129 Q8-122 10-126 Q12-118 4-114Z', '#5fa845', 2.800);
  angry(c, -5, -56, 11, 22, '#b8702a'); jaw(c, -8, -38, 29, w ? 0.700 : 0.180);
  limb(c, 31, -44, 49, -37, 47, -54, '#c97a28', 8); glove(c, 47, -57, 0.200); if (p.armor) helmet(c, 3, -92, 0.800); c.restore();
};
const pastel: Foe = (c, p) => {
  const f = Math.sin(p.t * 11) * 0.420; c.save(); c.translate(0, -40 + Math.sin(p.t * 5.500) * 2);
  for (const k of [1, 0]) { c.save(); c.translate(-8 + k * 8, -18); c.rotate(-0.650 + f * (k ? 1 : 0.800)); svg(c, 'M0 0 Q-6-34-34-42 Q-31-29-42-23 Q-29-18-33-8 Q-14-6 0 6Z', k ? '#f4f4f0' : '#9cc4d8', 3.400); svg(c, 'M-6-6 Q-14-26-29-34 M-7-3 Q-20-14-35-20', null, 1.600); c.restore(); }
  c.rotate(p.state === 1 ? -0.300 : 0.050); const d = 'M-41 12 Q-48-20-20-29 Q12-37 40-18 Q50-4 41 14 L34 8 L28 17 L20 9 L13 18 L5 10 L-3 19 L-11 10 L-18 18 L-26 9 L-33 17Z'; svg(c, d, '#e6bb52'); c.save(); c.clip(p2(d)); c.fillStyle = 'rgba(110,60,0,.18)'; c.beginPath(); c.ellipse(-36, 0, 18, 32, 0, 0, 7); c.fill(); for (const [x, y, r] of [[-26, -8, 4], [-14, -20, 3], [-8, 4, 3.500], [36, -4, 3], [-30, 6, 2.500], [2, -26, 2.500]]) ell(c, x, y, r, r * 0.800, '#f7dc92', 1.500); c.restore(); svg(c, 'M-34 6 L-30 9 M-20 7 L-16 11 M-6 8 L-2 12 M10 8 L14 12 M24 6 L28 10', null, 1.700); svg(c, 'M-31-9 Q-25-21-9-24', null, 3.200, '#fff6c9');
  eye(c, 6, -11, 11.500, 0.300, 0.100, 0.500, '#c99a34'); eye(c, 29, -9, 8.500, 0.300, 0.100, 0.500, '#c99a34'); if (p.state === 1) jaw(c, 6, 3, 25, 0.500); else if (!away) svg(c, 'M11 6 Q20 2 30 5', null, 3.400); c.restore();
};
const brigadeiro: Foe = (c, p) => {
  const w = p.state === 1; boots(c, p, 11, '#5a2d14', '#f4f4f0', -16); const s = w ? 1 + Math.abs(Math.sin(p.t * 18)) * 0.180 : 1; c.save(); c.translate(0, -37 - lift(p) * 5); c.scale(s, s);
  ell(c, 0, 0, 34, 32, w && Math.sin(p.t * 30) > 0 ? '#d9434f' : '#5f3018'); svg(c, 'M-25-4 Q-25-20-10-26', null, 3.200, '#a56a42'); const cs = ['#d9434f', '#f0c14b', '#4fa3d1', '#5fa845', '#e07fae', '#fff'];
  for (let i = 0; i < 17; i++) { const a = i * 2.400, r = 8 + ((i * 17) % 20); const x = Math.cos(a) * r, y = Math.sin(a) * r - 3; if (y > -2 && x > -10 && !away) continue; c.save(); c.translate(x, y); c.rotate(i); box(c, -3.500, -1.600, 7, 3.200, 1.600, cs[i % 6], 1.300); c.restore(); }
  svg(c, 'M-22 24 L-27 33 L-17 30 L-11 37 L-4 31 L4 37 L10 31 L18 35 L20 27 L27 28 L25 20', '#e6d4b8', 2.600); svg(c, 'M0-31 Q4-45 17-43', null, 6); svg(c, 'M0-31 Q4-45 17-43', null, 2.600, '#d9b48a'); star(c, 19 + Math.sin(p.t * 24) * 1.500, -44, 8.500, '#ffb52e', 7, 0.450, 2.400); star(c, 19, -44, 4, '#fff', 6, 0.500, 0); angry(c, -2, -5, 9, 19, '#7a4526'); jaw(c, -4, 9, 23, 0.120); c.restore();
};
const milho: Foe = (c, p) => {
  boots(c, p, 9, '#5a9448', '#f4f4f0', -20); c.save(); c.translate(0, -lift(p) * 4); if (p.state === 1) c.translate(-6, 0); c.rotate(Math.sin(phase(p)) * 0.035 * mv(p));
  limb(c, -24, -46, -40, -36, -38, -26, '#5a9448', 7.500); glove(c, -38, -23, 2.800); const d = 'M-24-26 Q-31-70-22-100 Q-15-124 2-124 Q19-123 24-100 Q32-68 24-26 Q0-14-24-26Z'; svg(c, d, '#e6b83a'); c.save(); c.clip(p2(d)); for (let r = 0; r < 8; r++) for (let q = -2; q <= 2; q++) { const x = q * 11.500 + (r % 2 ? 4 : 0), y = -114 + r * 11; box(c, x - 5, y - 4.500, 10, 9, 4, (r * 3 + q) % 7 ? '#f2cf66' : '#ffe59a', 1.500); } c.fillStyle = 'rgba(110,60,0,.16)'; c.beginPath(); c.ellipse(-28, -70, 14, 60, 0, 0, 7); c.fill(); c.restore(); svg(c, d, null); svg(c, 'M-6-122 Q-14-134-8-142 M1-124 Q0-136 6-142 M6-123 Q14-132 21-130', null, 2.600, '#c98a2a');
  svg(c, 'M-26-60 Q-46-28-24-16 Q0-6 26-16 Q46-30 28-62 Q26-34 6-30 Q-20-32-26-60Z', '#6aa856'); svg(c, 'M-26-48 Q-30-28-12-18 M-20-38 Q-14-24 2-18 M26-48 Q32-30 14-18', null, 1.700); if (!away) { ell(c, 13, -82, 23, 17, '#f2cf66', 0); } angry(c, 2, -86, 10, 21, '#c99a34');
  const k = p.state === 1; if (!away) { ell(c, 14, -66, k ? 8.500 : 6, k ? 8.500 : 5, '#3a1420', 3.200); ell(c, 14, -66, k ? 11 : 8, k ? 11 : 7, null, 2.200); } limb(c, 24, -48, 42, -40, 48, -52, '#5a9448', 7.500); glove(c, 49, -55, 0.400); if (p.armor) helmet(c, 2, -110, 0.820); c.restore();
};
const bule: Foe = (c, p) => {
  const col = '#4d95b8'; boots(c, p, 16, '#2b2f45', '#c23a45', -18); c.save(); c.translate(0, -lift(p) * 4); c.rotate(p.state === 1 ? -0.260 : Math.sin(phase(p)) * 0.040 * mv(p));
  svg(c, 'M-34-46 Q-62-54-58-76 Q-50-90-32-76', null, 12); svg(c, 'M-34-46 Q-62-54-58-76 Q-50-90-32-76', null, 6.500, col); svg(c, 'M30-44 Q50-48 52-80 Q58-88 66-83 Q68-40 34-24Z', col); svg(c, 'M50-80 Q58-76 66-83', null, 2.400);
  const d = 'M-35-73 Q0-80 35-73 Q48-16 24-15 L-24-15 Q-48-16-35-73Z'; svg(c, d, col); c.save(); c.clip(p2(d)); c.fillStyle = 'rgba(10,20,60,.16)'; c.beginPath(); c.ellipse(-38, -42, 17, 40, 0, 0, 7); c.fill(); for (const [x, y] of [[-26, -25], [-12, -21], [6, -24], [22, -21], [32, -30], [-32, -38]]) ell(c, x, y, 2.800, 2.200, '#dcecf4', 0); c.restore(); svg(c, d, null); svg(c, 'M-28-62 Q-32-46-28-34', null, 3.200, '#a9d6ea'); svg(c, 'M-37-73 Q-30-94 0-96 Q30-94 37-73 Q0-64-37-73Z', '#e0b23c'); svg(c, 'M-26-80 Q-18-89-6-91', null, 2.800, '#fff0b8'); ell(c, 0, -98, 6, 6, '#c23a45'); ell(c, -2, -100, 1.700, 1.700, '#fff', 0); angry(c, -4, -54, 10.500, 22, '#3a7896'); jaw(c, -6, -37, 27, p.state === 1 ? 0.500 : 0.080); ticks(c, [-30, -52, -25, -50, -29, -47, -24, -45]);
  if (p.state === 1) for (let i = 0; i < 3; i++) ell(c, 60 + i * 5, -96 - i * 12 - ((p.t * 40) % 10), 6 - i, 6 - i, '#f4f4f0', 2.400); c.restore();
};
const gelatina: Foe = (c, p) => {
  const j = Math.sin(p.t * 5 + phase(p)) * (0.4 + 0.6 * mv(p)); const w = p.state === 1 ? 0.140 : 0; c.save(); c.scale(1 + j * 0.055 + w, 1 - j * 0.065 - w);
  const d = 'M-43 0 Q-52-30-36-63 Q-27-88 0-88 Q29-88 38-61 Q52-28 43 0 Q35-8 27 0 Q17-8 7 0 Q-6-8-16 0 Q-29-8-43 0Z'; svg(c, d, '#62bfae'); c.save(); c.clip(p2(d)); c.fillStyle = 'rgba(10,50,60,.16)'; c.beginPath(); c.ellipse(-44, -30, 17, 56, 0.150, 0, 7); c.fill(); c.restore(); svg(c, 'M-31-40 Q-31-66-14-74', null, 4.500, '#e6fff8'); ell(c, -31, -30, 2.400, 3, '#e6fff8', 0);
  const f = Math.sin(p.t * 2) * 2; ell(c, -20, -20 + f, 7, 7, '#c23a45', 2.200); svg(c, `M-20 ${Math.round(-27 + f)} q3 -7 8 -7`, null, 1.900); ell(c, 27, -26 - f, 5.500, 5.500, '#f0c14b', 2.200); ticks(c, [24, -26 - f, 30, -26 - f], '#fff', 1.500); ell(c, -2, -13, 4.500, 4.500, '#8d6bd0', 2); ell(c, 14, -10 + f, 3, 3, '#e6fff8', 1.600); for (const [x, y] of [[-8, -34], [32, -42], [20, -20]]) ell(c, x, y - f, 1.800, 1.800, null, 1.400);
  eye(c, -5, -53, 12, 0.300, 0.050, 0.200, '#4a9f90'); eye(c, 21, -53, 12, 0.300, 0.050, 0.200, '#4a9f90'); if (p.state === 1) jaw(c, -6, -34, 31, 0.500); else if (!away) { svg(c, 'M-5-35 Q8-24 23-36', null, 3.400); svg(c, 'M4-30 L8-29 L6-24Z M13-30 L17-31 L15-25Z', '#fff', 1.700); } c.restore();
};
const jaca: Foe = (c, p) => {
  const col = '#a3bf4a', dk = '#2b2f45'; boots(c, p, 20, dk, dk, -24, 1.150); const w = p.state === 1 ? 1 : 0; c.save(); c.translate(0, -lift(p) * 4); c.rotate(-w * 0.140 + Math.sin(phase(p)) * 0.030 * mv(p)); limb(c, 34, -66, 62, -66 - w * 40, 60, -46 - w * 64, '#8aa63c', 13); c.save(); c.translate(61, -42 - w * 64); c.scale(1.200, 1.200); glove(c, 0, 0, w ? 0 : 2.600, dk); c.restore();
  c.beginPath(); for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.2832, q = i % 2 ? 1 : 1.100; c.lineTo(Math.cos(a) * 47 * q, -70 + Math.sin(a) * 53 * q); } c.closePath(); ink(c, col); c.save(); c.beginPath(); c.ellipse(0, -70, 47, 53, 0, 0, 7); c.clip(); c.fillStyle = 'rgba(40,50,0,.20)'; c.beginPath(); c.ellipse(-44, -66, 18, 56, 0, 0, 7); c.fill(); for (let r = 0; r < 9; r++) for (let q = 0; q < 7; q++) { const x = -42 + q * 14 + (r % 2) * 7, y = -116 + r * 12; ticks(c, [x - 3, y + 2.500, x, y - 2.500, x, y - 2.500, x + 3, y + 2.500], '#6f8a2a', 1.900); } c.restore();
  svg(c, 'M-51-94 Q0-84 51-97 L51-70 Q0-58-51-66Z', dk); svg(c, 'M-48-84 Q-72-94-82-80 M-48-78 Q-70-76-78-60', null, 10); svg(c, 'M-48-84 Q-72-94-82-80 M-48-78 Q-70-76-78-60', null, 5, '#4a5072'); svg(c, 'M-44-89 Q0-80 44-91', null, 1.700, '#7d86b4'); angry(c, 2, -80, 10, 25, '#8aa63c'); svg(c, 'M-6-122 Q-8-138 5-141', null, 8); svg(c, 'M-6-122 Q-8-138 5-141', null, 4, '#8a5a34'); svg(c, 'M-4-130 Q-22-138-24-126 Q-14-120-4-130Z', '#6aa856', 2.600); if (!away) { svg(c, 'M-34-46 L26-40', null, 6.500); svg(c, 'M-34-46 L26-40', null, 3, '#c23a45'); }
  limb(c, -36, -66, -62, -54 - w * 34, -50, -36 - w * 68, '#8aa63c', 13); c.save(); c.translate(-50, -32 - w * 68); c.scale(1.200, 1.200); glove(c, 0, 0, w ? 0 : 2.900, dk); c.restore(); c.restore();
};
const olhudo: Foe = (c, p) => {
  c.save(); c.translate(0, -44 + Math.sin(p.t * 3) * 3); c.rotate(Math.sin(p.t * 2.200) * 0.070);
  for (let i = -1; i <= 1; i++) { const y = 26 + Math.sin(p.t * 4 + i * 1.200) * 4; limb(c, i * 18, 20, i * 18 + 6 * Math.sin(p.t * 4 + i), 36, i * 20 - 4, y + 18, '#f4f0e4', 6); }
  svg(c, 'M-49 8 Q-61-14-39-25 Q-35-47-8-41 Q14-56 33-35 Q59-33 51-6 Q61 19 34 23 Q18 41-6 29 Q-39 37-49 8Z', '#f7f4ea'); svg(c, 'M-42 6 Q-47-12-31-20 M-26-28 Q-18-36-8-34', null, 2.200, '#d9d0ba'); for (const [x, y, r] of [[-36, 14, 3], [42, 10, 2.500], [30, -28, 2.500], [-14, 24, 2]]) ell(c, x, y, r, r * 0.700, '#e6cf9a', 1.400);
  const a = p.state === 1; ell(c, 4, -6, 25, 25, a ? '#d9434f' : '#eeb334'); if (!away) { ell(c, 4, -6, 19, 19, null, 1.700); for (let i = 0; i < 10; i++) { const q = i * 0.628; ticks(c, [4 + Math.cos(q) * 13, -6 + Math.sin(q) * 13, 4 + Math.cos(q) * 18, -6 + Math.sin(q) * 18], a ? '#8a1f2c' : '#b87a10', 1.700); } ell(c, 9, -5, 11, a ? 14 : 11, INK, 0); ell(c, 12.500, -10, 4, 4, '#fff', 0); ell(c, 5, 0, 1.900, 1.900, '#fff', 0); svg(c, 'M-24-30 Q4-22 32-32 L30-38 Q4-32-22-36Z', INK, 1.600); } c.restore();
};
const big = (c: Ctx, x: number, y: number, k: number, a = 0, fill = '#fff') => { c.save(); c.translate(x, y); c.scale(k, k); glove(c, 0, 0, a, fill); c.restore(); };
const panelao: Foe = (c, p) => {
  const w = p.state === 1 ? 1 : 0; boots(c, p, 50, '#4a5066', '#c23a45', -36, 1.700); c.save(); c.translate(0, -lift(p) * 5); c.rotate(-w * 0.100 + Math.sin(p.t * 2) * 0.015); limb(c, 96, -130, 150, -130 - w * 60, 140, -88 - w * 96, '#5a6070', 20); big(c, 140, -80 - w * 96, 2, w ? 0 : 2.600);
  const d = 'M-104-176 L104-176 L99-56 Q94-26 60-26 L-60-26 Q-94-26-99-56Z'; svg(c, d, '#98a1b6', 5); c.save(); c.clip(p2(d)); c.fillStyle = 'rgba(20,20,60,.20)'; c.fillRect(-110, -180, 46, 170); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(66, -180, 14, 170); for (const [x, y] of [[-80, -60], [-58, -46], [40, -44], [80, -90], [-84, -110]]) ell(c, x, y, 9, 6, '#7a6a58', 0); ticks(c, [-50, -52, -30, -46, 44, -62, 66, -68, -90, -140, -76, -134], '#6a7288', 2.600); c.restore(); svg(c, 'M-104-164 Q0-154 104-164', null, 3); svg(c, 'M-94-150 Q-97-100-92-70', null, 5, '#dfe5f0');
  const o = w * 22 + (0.500 + 0.500 * Math.sin(p.t * 3)) * 6; svg(c, 'M-98-178 Q-62-202-20-191 Q20-208 62-193 Q92-191 100-178Z', '#8db84a', 4.500); for (const [x, q] of [[-60, 0], [0, 0.400], [56, 0.700]] as const) { const k = (p.t * 0.600 + q) % 1; ell(c, x, -194 - k * 26, 9 * (1 - k * 0.400), 9 * (1 - k * 0.400), '#a9d060', 3); } svg(c, 'M-86-176 Q-90-150-82-144 Q-74-150-76-176Z M52-176 Q50-156 58-150 Q66-158 64-176Z', '#8db84a', 3.500); c.save(); c.translate(-10, -o); c.rotate(-0.060 - w * 0.100); box(c, -112, -206, 224, 19, 9, '#5a6070', 5); svg(c, 'M-82-206 Q0-260 82-206Z', '#6a7288', 5); svg(c, 'M-58-214 Q-34-234-8-236', null, 5, '#aab2c4'); box(c, -15, -254, 30, 18, 8, '#c23a45', 4.500); c.restore();
  for (const k of [-1, 1]) { svg(c, `M${k * 102} -154 Q${k * 134} -156 ${k * 134} -134 Q${k * 134} -114 ${k * 100} -118`, null, 15); svg(c, `M${k * 102} -154 Q${k * 134} -156 ${k * 134} -134 Q${k * 134} -114 ${k * 100} -118`, null, 8, '#3a3f55'); } angry(c, -22, -132, 25, 58, '#7a849c'); c.save(); c.translate(-36, -96); c.scale(2.200, 2.200); jaw(c, 0, 0, 42, 0.250 + w * 0.700); c.restore();
  limb(c, -96, -130, -146, -110 - w * 60, -124, -70 - w * 106, '#5a6070', 20); big(c, -124, -62 - w * 106, 2, w ? 0 : 2.900); c.restore();
};
const geladeira: Foe = (c, p) => {
  const w = p.state === 1 ? 1 : 0, col = '#6fb0c8'; boots(c, p, 42, '#5a98b0', '#6b57a8', -34, 1.600); c.save(); c.translate(0, -lift(p) * 5); c.rotate(-w * 0.120 + Math.sin(p.t * 1.800) * 0.020); limb(c, 76, -160, 126, -160 - w * 50, 120, -108 - w * 106, '#5a98b0', 18); big(c, 120, -100 - w * 106, 1.900, w ? 0 : 2.600, '#e3a0bf');
  box(c, -79, -297, 158, 266, 30, col, 5); c.save(); c.beginPath(); c.roundRect(-79, -297, 158, 266, 30); c.clip(); c.fillStyle = 'rgba(10,30,70,.18)'; c.fillRect(-80, -300, 30, 280); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(30, -300, 10, 280); for (const [x, y] of [[-60, -60], [50, -46], [-30, -40], [62, -220]]) ell(c, x, y, 12, 7, '#a87a5a', 0); c.restore(); line(c, [-79, -196, 79, -196], 5); svg(c, 'M-79-190 L79-190', null, 1.900); box(c, 50, -186, 12, 62, 6, '#e8edf2', 4); box(c, 50, -274, 12, 54, 6, '#e8edf2', 4); svg(c, 'M-62-280 Q-68-260-66-230', null, 5, '#cfeaf4');
  angry(c, -26, -240, 22, 52, '#5a98b0'); c.save(); c.translate(-40, -181); c.scale(2.200, 2.200); jaw(c, 0, 0, 36, 0.450 + w * 0.600); c.restore(); for (let i = 0; i < 5; i++) svg(c, `M${-66 + i * 26} -196 L${-52 + i * 26} -196 L${-59 + i * 26} ${-180 + (i % 2) * 6}Z`, '#f2fbff', 2.600);
  for (const [x, k, a, g] of [[-44, '#f0c14b', 0.200, 0], [0, '#d9434f', -0.200, 1], [36, '#6aa856', 0.100, 2]] as const) { c.save(); c.translate(x, -76); c.rotate(a); if (g === 0) star(c, 0, 0, 13, k, 5, 0.500, 3); else if (g === 1) svg(c, 'M0 12 Q-16-1-9-9 Q-3-13 0-5 Q3-13 9-9 Q16-1 0 12Z', k, 3); else { box(c, -12, -12, 26, 24, 3, '#fff', 3); ticks(c, [-7, -5, 8, -5, -7, 0, 9, 0, -7, 5, 4, 5]); } c.restore(); }
  svg(c, 'M-62-294 Q-68-332-32-328 Q-22-350 6-334 Q34-348 44-324 Q72-324 62-294 Q50-288 44-298 Q34-284 24-298 Q12-282 0-298 Q-14-284-24-298 Q-34-286-44-298 Q-52-286-62-294Z', '#f7fbff', 4.500); svg(c, 'M-44-314 Q-34-322-24-318 M4-326 Q16-332 28-324', null, 2.600, '#b8d4e2');
  limb(c, -76, -160, -124, -140 - w * 50, -108, -94 - w * 106, '#5a98b0', 18); big(c, -108, -86 - w * 106, 1.900, w ? 0 : 2.900, '#e3a0bf'); c.restore();
};
const espaguete: Foe = (c, p) => {
  const w = p.state === 1 ? 1 : 0, m = 0.4 + 0.6 * mv(p); for (let i = 0; i < 7; i++) { const k = (i - 3) * 38, s = Math.sin(p.t * 3 + i * 1.300) * m; const up = w && (i < 2 || i > 4); const ex = k * 1.350 + s * 12, ey = up ? -190 - s * 20 : -8 - Math.max(0, s) * 8; const d = `M${Math.round(k * 0.550)} -90 Q${Math.round(k * 1.500)} ${up ? -60 : Math.round(-70 + s * 10)} ${Math.round(ex)} ${Math.round(ey)}`; svg(c, d, null, 25); svg(c, d, null, 19, i % 2 ? '#d9a83a' : '#ecc766'); svg(c, d, null, 2, 'rgba(120,70,0,.45)'); }
  c.save(); c.translate(0, Math.sin(p.t * 2) * 4); const d = 'M-100-120 Q-116-210-52-236 Q-10-262 44-240 Q112-220 102-124 Q92-68 0-68 Q-90-68-100-120Z'; svg(c, d, '#e0b24a', 5); c.save(); c.clip(p2(d)); c.fillStyle = 'rgba(90,40,0,.16)'; c.beginPath(); c.ellipse(-98, -140, 34, 90, 0, 0, 7); c.fill(); for (const q of ['M-100-140 Q-60-200-20-160 Q20-130 70-180', 'M-90-108 Q-30-150 10-104 Q50-84 98-136', 'M-70-206 Q-20-176 20-214 Q50-230 90-190', 'M-96-160 Q-50-120-30-90 Q0-60 60-80', 'M-60-80 Q-30-110 20-74', 'M40-240 Q70-200 100-160']) { svg(c, q, null, 7.500, '#b8842a'); svg(c, q, null, 4.500, '#f2d27a'); } c.restore(); svg(c, d, null, 5);
  svg(c, 'M-96-190 Q-104-246-46-258 Q0-286 54-258 Q108-244 100-190 Q90-176 84-190 Q78-168 70-184 Q50-210 30-190 Q24-166 16-186 Q2-206-12-188 Q-34-212-52-186 Q-58-164-66-186 Q-74-200-82-186 Q-90-176-96-190Z', '#c44a3a', 5); svg(c, 'M-76-222 Q-50-246-14-250', null, 5, '#ee8a74'); for (const [x, y] of [[-6, -240], [80, -206], [-66, -204], [30, -222]]) svg(c, `M${x} ${y} q8 -10 14 0 q-8 6 -14 0Z`, '#5fa845', 2.200);
  for (const [x, y] of [[-40, -252], [24, -266], [62, -234]]) { ell(c, x, y, 21, 20, '#8a5230', 4.500); ticks(c, [x - 8, y - 8, x - 3, y - 11, x + 4, y - 4, x + 9, y - 2, x - 9, y + 4, x - 4, y + 7, x + 2, y + 8, x + 8, y + 9], '#5a2d14', 2.200); } eye(c, -26, -156, 27, 0.300, 0, w ? 0.150 : 0.500, '#c0913a'); eye(c, 40, -156, 27, 0.300, 0, w ? 0.150 : 0.500, '#c0913a'); eye(c, 8, -196, 16, 0.300, 0, 0.200, '#c0913a'); c.save(); c.translate(-36, -118); c.scale(2, 2); jaw(c, 0, 0, 42, 0.300 + w * 0.600); c.restore(); c.restore();
};
const torradeira: Foe = (c, p) => {
  const w = p.state === 1 ? 1 : 0, roll = phase(p) * 2 * mv(p) + (p.state === 2 ? p.t * 9 : 0); box(c, -112, -52, 224, 52, 25, '#2a2d3e', 5); for (let i = 0; i < 14; i++) { const q = ((i * 16 + roll * 8) % 224) - 112; line(c, [q, -1, q, 4], 4); } for (let i = 0; i < 5; i++) { c.save(); c.translate(-84 + i * 42, -25); c.rotate(roll); ell(c, 0, 0, 17, 17, '#8b94a8', 3.500); ell(c, 0, 0, 5, 5, INK, 0); for (let q = 0; q < 5; q++) { c.rotate(1.256); ell(c, 10, 0, 2, 2, INK, 0); } c.restore(); }
  c.save(); if (w) c.translate(Math.sin(p.t * 40) * 2, 0); for (const [x, q] of [[-44, 0], [36, 1]]) { const u = w ? 44 : 14 + Math.sin(p.t * 3 + q) * 7; c.save(); c.translate(0, -u); svg(c, `M${x - 32} -120 L${x - 32} -190 Q${x - 44} -220 ${x} -217 Q${x + 44} -220 ${x + 32} -190 L${x + 32} -120Z`, '#d9a05a', 4.500); svg(c, `M${x - 24} -120 L${x - 24} -190 Q${x - 32} -210 ${x} -208 Q${x + 32} -210 ${x + 24} -190 L${x + 24} -120Z`, '#f0cf98', 0); hatch(c, [x - 14, -202, x - 9, -204, x + 8, -200, x + 14, -202, x - 18, -170, x - 13, -172], '#d9a05a'); eye(c, x - 10, -189, 9, 0.300, 0, 0.300, '#d9a05a'); eye(c, x + 12, -189, 9, 0.300, 0, 0.300, '#d9a05a'); c.restore(); }
  const d = 'M-117-60 L-107-158 Q-104-182-80-182 L80-182 Q104-182 107-158 L117-60 Q117-46 100-46 L-100-46 Q-117-46-117-60Z'; svg(c, d, '#c4434c', 5); c.save(); c.clip(p2(d)); c.fillStyle = 'rgba(40,0,30,.20)'; c.beginPath(); c.ellipse(-112, -110, 34, 90, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(56, -190, 12, 160); c.restore(); svg(c, d, null, 5); svg(c, 'M-94-150 Q-92-166-76-166 L-30-166', null, 5, '#f09aa0'); box(c, -86, -190, 80, 12, 6, '#2a2d3e', 3.500); box(c, -4, -190, 80, 12, 6, '#2a2d3e', 3.500); for (const [x, y] of [[-100, -60], [100, -60], [-94, -168], [94, -168]]) { ell(c, x, y, 5, 5, '#8b94a8', 2.600); ticks(c, [x - 3, y, x + 3, y]); } box(c, 86, -142, 26, 14, 5, '#2a2d3e', 3); ell(c, 88, -100, 9, 9, '#f0c14b', 3); ticks(c, [88, -100, 93, -105]); angry(c, -26, -122, 22, 54, '#a23540'); c.save(); c.translate(-42, -88); c.scale(2.100, 2.100); jaw(c, 0, 0, 42, 0.050 + w * 0.300); c.restore(); svg(c, 'M108-110 L156-113 Q164-101 156-89 L108-86Z', '#5a6070', 4.500); ell(c, 158, -101, 8, 13, INK, 3); c.restore();
};
const bolorrei: Foe = (c, p) => {
  const w = p.state === 1 ? 1 : 0, cake = '#d2a05c', mold = '#9cc4a0'; boots(c, p, 50, '#c97a9c', '#f4f4f0', -34, 1.700); c.save(); c.translate(0, -lift(p) * 5); c.rotate(-w * 0.100 + Math.sin(p.t * 2) * 0.018); limb(c, 88, -110, 138, -110 - w * 60, 130, -68 - w * 96, '#c97a9c', 18); big(c, 130, -60 - w * 96, 1.900, w ? 0 : 2.600);
  svg(c, 'M-106-120 L106-120 L99-36 Q0-18-99-36Z', cake, 5); svg(c, 'M-102-84 Q0-70 102-84 L100-70 Q0-56-101-70Z', '#e3a0bf', 3.500); for (const [x, y] of [[-78, -52], [-50, -46], [-12, -44], [30, -46], [70, -52], [88, -100], [-90, -102]]) ell(c, x, y, 3.500, 2.500, '#a8743a', 0); svg(c, 'M-114-122 Q0-148 114-122 Q114-100 94-96 Q90-70 80-78 Q76-90 66-98 Q52-66 40-72 Q34-88 26-98 Q14-62 2-68 Q-10-82-20-98 Q-34-66-46-74 Q-54-88-62-98 Q-78-72-88-82 Q-90-92-94-98 Q-114-104-114-122Z', mold, 5);
  svg(c, 'M-75-214 L75-214 L73-132 Q0-116-73-132Z', cake, 5); for (const [x, y] of [[-60, -150], [58, -146], [-50, -138], [48, -190]]) ell(c, x, y, 3.500, 2.500, '#a8743a', 0); svg(c, 'M-84-214 Q0-238 84-214 Q82-194 64-192 Q58-164 48-172 Q42-184 34-194 Q18-160 4-168 Q-2-182-6-194 Q-22-164-32-172 Q-38-184-44-194 Q-58-168-68-178 Q-78-194-84-214Z', mold, 5); for (const [x, y, r] of [[-60, -208, 5], [-20, -214, 4], [30, -208, 6], [66, -204, 4], [-90, -118, 5], [54, -118, 6], [-30, -122, 4]]) { ell(c, x, y, r, r * 0.700, '#7aa680', 2); } for (const [x, y, k] of [[-76, -128, '#c23a45'], [84, -130, '#5fa845'], [10, -134, '#c23a45'], [-38, -224, '#5fa845'], [44, -224, '#c23a45']] as const) ell(c, x, y, 6, 5, k, 2.600);
  angry(c, -22, -172, 22, 50, '#b8864a'); c.save(); c.translate(-46, -134); c.scale(2.200, 2.200); jaw(c, 0, 0, 43, 0.220 + w * 0.600); c.restore(); svg(c, 'M-45-222 Q-48-250-56-274 Q-38-266-25-248 Q-14-270 0-288 Q14-270 25-248 Q38-266 56-274 Q48-250 45-222 Q0-236-45-222Z', '#e8b93a', 5); svg(c, 'M-46-234 Q0-248 46-234', null, 3); for (const x of [-56, 0, 56]) { ell(c, x, x ? -279 : -293, 8, 8, x ? '#c23a45' : '#4fa3d1', 3.500); ell(c, x - 2.500, (x ? -279 : -293) - 2.500, 2.200, 2.200, '#fff', 0); } svg(c, 'M0-262 L8-252 L0-242 L-8-252Z', '#e3a0bf', 2.600);
  limb(c, -88, -110, -138, -90 - w * 60, -120, -56 - w * 106, '#c97a9c', 18); big(c, -120, -48 - w * 106, 1.900, w ? 0 : 2.900); c.restore();
};
const miniSerra: Foe = (c, p) => {
  const w = p.state === 1 ? 1 : 0, spin = p.t * (p.state === 2 ? 18 : 6);
  boots(c, p, 27, '#526b65', '#454b5e', -22, 1.1); c.save(); c.translate(0, -lift(p) * 4); c.rotate(-w * 0.12 + Math.sin(phase(p)) * 0.025 * mv(p));
  limb(c, 32, -68, 55, -66 - w * 35, 54, -38 - w * 55, '#708b87', 12); big(c, 55, -34 - w * 55, 1.1, w ? 0 : 2.5);
  limb(c, -32, -68, -55, -60 - w * 30, -52, -34 - w * 55, '#708b87', 12); big(c, -52, -30 - w * 55, 1.1, w ? 0 : 2.8);
  svg(c, 'M-42-102 Q-40-130-20-132 L20-132 Q42-126 43-100 L38-40 Q0-28-38-40Z', '#7d9692', 4);
  c.save(); c.translate(0, -112); c.rotate(spin); star(c, 0, 0, 37, '#8b94a8', 12, 0.82, 3); star(c, 0, 0, 25, '#c4ccd8', 8, 0.78, 2.4); ell(c, 0, 0, 13, 13, '#d9434f', 3); ell(c, 0, 0, 5, 5, '#454b5e', 2); c.restore();
  box(c, -27, -84, 54, 35, 10, '#515968', 3.2); angry(c, -13, -72, 7, 25, '#e3b58a'); jaw(c, -6, -57, 21, w ? 0.8 : 0.18);
  for (const x of [-25, 25]) { ell(c, x, -90, 4, 4, '#e0b23c', 2); ticks(c, [x - 3, -96, x + 3, -84], '#dfe5f0', 2); }
  c.restore();
};
const miniPedra: Foe = (c, p) => {
  const w = p.state === 1 ? 1 : 0, bob = Math.sin(phase(p)) * mv(p) * 3;
  boots(c, p, 34, '#736b5b', '#454b5e', -20, 1.15); c.save(); c.translate(0, -lift(p) * 3 + bob); c.rotate(-w * 0.1);
  limb(c, 37, -66, 62, -60 - w * 34, 59, -35 - w * 57, '#8d8778', 15); big(c, 60, -31 - w * 57, 1.35, w ? 0 : 2.7, '#847c6b');
  limb(c, -37, -66, -64, -57 - w * 32, -60, -34 - w * 58, '#8d8778', 15); big(c, -61, -30 - w * 58, 1.35, w ? 0 : 2.9, '#847c6b');
  const d = 'M-48-38 Q-58-70-44-99 L-32-137 L-12-126 L0-151 L18-126 L38-139 L48-100 Q59-68 48-38 Q25-25 0-29 Q-28-25-48-38Z';
  svg(c, d, '#9c9381', 4.5); c.save(); c.clip(p2(d)); c.fillStyle = 'rgba(36,34,32,.24)'; c.beginPath(); c.ellipse(-46, -82, 19, 61, 0, 0, 7); c.fill();
  for (const q of ['M-29-120 L-12-91 L-21-66', 'M22-123 L9-98 L20-78', 'M-42-57 L-19-71 L-2-49', 'M35-94 L20-83 L43-65']) svg(c, q, null, 3.4, '#655f54');
  for (const [x, y] of [[-30, -111], [31, -88], [-35, -56], [26, -48]]) ell(c, x, y, 4, 3, '#d1c5aa', 1.5); c.restore();
  angry(c, -16, -93, 8, 31, '#e8b343'); jaw(c, -9, -70, 28, w ? 0.78 : 0.12);
  svg(c, 'M-13-147 L-8-130 L-20-117 M18-132 L11-114 L28-103', null, 4, '#d0c7b5');
  c.restore();
};

// --- New high-level bosses ---
const dragaoBeterraba: Foe = (c, p) => {
  const w = p.state === 1 ? 1 : 0, flap = Math.sin(p.t * 4) * 0.3;
  boots(c, p, 56, '#6a1a3a', '#2b2f45', -38, 1.8); c.save(); c.translate(0, -lift(p) * 6); c.rotate(-w * 0.12 + Math.sin(p.t * 1.6) * 0.015);
  // Wings
  for (const k of [-1, 1]) { c.save(); c.translate(k * 80, -200); c.rotate(k * (0.3 + flap)); svg(c, `M0 0 Q${k * 50} -60 ${k * 120} -40 Q${k * 100} 0 ${k * 60} 20 Q${k * 30} 30 0 20Z`, '#a8244a', 4); svg(c, `M${k * 20} 0 Q${k * 50} -30 ${k * 80} -20`, null, 2, '#d84a6a'); c.restore(); }
  limb(c, 90, -140, 140, -140 - w * 60, 130, -90 - w * 100, '#8a1a3a', 20); big(c, 130, -82 - w * 100, 2, w ? 0 : 2.6);
  // Body
  const d = 'M-80-100 Q-100-200-50-260 Q0-290 50-260 Q100-200 80-100 Q60-60 0-60 Q-60-60-80-100Z'; svg(c, d, '#8a1a3a', 5);
  c.save(); c.clip(p2(d)); c.fillStyle = 'rgba(40,0,20,.2)'; c.beginPath(); c.ellipse(-76, -160, 24, 100, 0, 0, 7); c.fill();
  // Beet texture
  for (let i = 0; i < 8; i++) { const y = -260 + i * 26; svg(c, `M-60 ${y} Q0 ${y - 8} 60 ${y}`, null, 2, '#6a0a2a'); }
  c.restore(); svg(c, d, null, 5);
  // Head spikes (beet leaves)
  for (const [x, a] of [[-30, -0.3], [-10, -0.1], [10, 0.1], [30, 0.3]] as const) { c.save(); c.translate(x, -270); c.rotate(a); svg(c, 'M0 0 Q-8-30-4-56 Q0-62 4-56 Q8-30 0 0Z', '#4a9448', 3); svg(c, 'M0-10 L0-50', null, 1.5, '#6ab060'); c.restore(); }
  // Face
  angry(c, -20, -190, 20, 44, '#6a0a2a'); c.save(); c.translate(-38, -150); c.scale(2.4, 2.4); jaw(c, 0, 0, 38, 0.25 + w * 0.7); c.restore();
  // Fire breath hint
  if (w) for (let i = 0; i < 5; i++) { const k = (p.t * 2 + i * 0.2) % 1; c.globalAlpha = (1 - k) * 0.8; ell(c, 70 + k * 50, -170 + Math.sin(i) * 20, 12 + k * 8, 10 + k * 6, i % 2 ? '#f0a05a' : '#e0523a', 2); } c.globalAlpha = 1;
  limb(c, -90, -140, -140, -120 - w * 60, -120, -76 - w * 110, '#8a1a3a', 20); big(c, -120, -68 - w * 110, 2, w ? 0 : 2.9);
  // Tail
  svg(c, 'M0-70 Q-30-50-70-55 Q-100-60-120-45 Q-130-38-125-30', '#6a1a3a', 8); svg(c, 'M-120-45 Q-130-38-125-30', null, 4, '#a8244a');
  c.restore();
};
const cogumeloCos: Foe = (c, p) => {
  const w = p.state === 1 ? 1 : 0, pulse = Math.sin(p.t * 3);
  boots(c, p, 40, '#d4c8e8', '#7a6aaa', -30, 1.5); c.save(); c.translate(0, -lift(p) * 5 + pulse * 2); c.rotate(-w * 0.1 + Math.sin(p.t * 1.4) * 0.012);
  limb(c, 72, -120, 110, -110 - w * 50, 105, -70 - w * 90, '#c4b8dc', 16); big(c, 105, -62 - w * 90, 1.8, w ? 0 : 2.5, '#d4c8e8');
  // Stem
  svg(c, 'M-50-80 Q-56-150-40-180 L40-180 Q56-150 50-80 Q30-60 0-62 Q-30-60-50-80Z', '#e8e0f4', 4);
  // Cap
  svg(c, 'M-90-180 Q-100-260-30-290 Q0-300 30-290 Q100-260 90-180 Q0-170-90-180Z', '#7a3ad0', 5);
  c.save(); c.clip(p2('M-90-180 Q-100-260-30-290 Q0-300 30-290 Q100-260 90-180 Q0-170-90-180Z'));
  // Cosmic stars on cap
  for (let i = 0; i < 12; i++) { const sx = -70 + (i * 53) % 140, sy = -280 + (i * 37) % 100; star(c, sx, sy, 3 + i % 3, '#fff', 4, 0.5, 1.5); }
  // Nebula swirls
  for (const [x, y, r] of [[-50, -240, 20], [30, -250, 18], [-10, -220, 15]] as const) { c.globalAlpha = 0.3; ell(c, x, y, r, r * 0.7, '#e070d0', 0); c.globalAlpha = 1; }
  c.restore(); svg(c, 'M-70-184 Q-74-220-50-240', null, 4, '#c8a0f0');
  // Spore glow
  for (let i = 0; i < 6; i++) { const a = p.t * 0.8 + i * 1.05, r = 100 + Math.sin(p.t + i) * 10; c.globalAlpha = 0.3 + Math.sin(p.t * 2 + i) * 0.2; ell(c, Math.cos(a) * r * 0.5, -180 + Math.sin(a) * r * 0.3, 5, 5, '#e0a0ff', 1.5); } c.globalAlpha = 1;
  angry(c, -18, -144, 18, 40, '#c4b8dc'); c.save(); c.translate(-34, -108); c.scale(2, 2); jaw(c, 0, 0, 36, 0.2 + w * 0.6); c.restore();
  limb(c, -72, -120, -112, -100 - w * 50, -100, -64 - w * 90, '#c4b8dc', 16); big(c, -100, -56 - w * 90, 1.8, w ? 0 : 2.8, '#d4c8e8');
  c.restore();
};
const vulcaoVivo: Foe = (c, p) => {
  const w = p.state === 1 ? 1 : 0, rumble = Math.sin(p.t * 8) * (w ? 3 : 1);
  boots(c, p, 60, '#4a3020', '#2b2f45', -40, 1.9); c.save(); c.translate(rumble, -lift(p) * 5); c.rotate(-w * 0.08);
  limb(c, 100, -160, 155, -150 - w * 60, 145, -100 - w * 100, '#6a4030', 22); big(c, 145, -92 - w * 100, 2.2, w ? 0 : 2.6, '#8a4a2a');
  // Mountain body
  const d = 'M-120-60 Q-130-180-80-280 L-30-340 Q0-360 30-340 L80-280 Q130-180 120-60 Q60-30 0-34 Q-60-30-120-60Z';
  svg(c, d, '#5a3828', 5); c.save(); c.clip(p2(d));
  c.fillStyle = 'rgba(20,10,0,.2)'; c.beginPath(); c.ellipse(-110, -160, 30, 120, 0, 0, 7); c.fill();
  // Lava veins
  for (const q of ['M-80-100 Q-40-150 10-120 Q50-100 80-130', 'M-70-200 Q-20-180 30-210 Q60-230 90-190', 'M-60-60 Q-20-80 20-55 Q50-40 90-70']) svg(c, q, null, 4, '#e0603a');
  c.restore();
  // Crater top with lava
  svg(c, 'M-40-340 Q0-360 40-340 L30-310 Q0-300-30-310Z', '#3a2018', 4);
  for (let i = 0; i < 3; i++) { const k = (p.t * 0.5 + i * 0.33) % 1; ell(c, -10 + i * 10, -340 - k * 30, 6 + k * 4, 6 + k * 4, '#ff6a30', 2); }
  // Eyes glow in cracks
  angry(c, -24, -220, 24, 52, '#c0603a'); c.save(); c.translate(-48, -170); c.scale(2.5, 2.5); jaw(c, 0, 0, 44, 0.15 + w * 0.6); c.restore();
  limb(c, -100, -160, -155, -130 - w * 60, -135, -86 - w * 110, '#6a4030', 22); big(c, -135, -78 - w * 110, 2.2, w ? 0 : 2.9, '#8a4a2a');
  c.restore();
};
const leviatadoQueijo: Foe = (c, p) => {
  const w = p.state === 1 ? 1 : 0;
  boots(c, p, 62, '#c8a030', '#8a6a10', -42, 2); c.save(); c.translate(0, -lift(p) * 5); c.rotate(-w * 0.1 + Math.sin(p.t * 1.2) * 0.01);
  limb(c, 110, -180, 165, -170 - w * 60, 155, -110 - w * 100, '#d8b040', 24); big(c, 155, -102 - w * 100, 2.3, w ? 0 : 2.6, '#e8c060');
  // Cheese body
  const d = 'M-110-80 Q-120-240-60-320 Q0-370 60-320 Q120-240 110-80 Q70-50 0-54 Q-70-50-110-80Z';
  svg(c, d, '#e8c060', 5); c.save(); c.clip(p2(d));
  c.fillStyle = 'rgba(100,60,0,.15)'; c.beginPath(); c.ellipse(-100, -180, 28, 120, 0, 0, 7); c.fill();
  // Cheese holes
  for (const [x, y, r] of [[-60, -120, 18], [40, -150, 14], [-20, -200, 12], [60, -240, 10], [-50, -280, 8], [30, -100, 16], [-80, -180, 10]] as const) {
    ell(c, x, y, r, r * 0.8, '#c89a20', 2.5); ell(c, x - 2, y - 2, r * 0.4, r * 0.3, '#fff8d0', 0);
  }
  c.restore();
  // Melted drip tentacles
  for (let i = 0; i < 5; i++) { const x = -80 + i * 40, len = 20 + Math.sin(p.t + i) * 10; svg(c, `M${x} -60 Q${x + 5} ${-60 + len} ${x + 10} -60`, '#e8c060', 8); }
  angry(c, -26, -240, 26, 56, '#b08020'); c.save(); c.translate(-52, -190); c.scale(2.6, 2.6); jaw(c, 0, 0, 44, 0.2 + w * 0.65); c.restore();
  limb(c, -110, -180, -165, -150 - w * 60, -145, -96 - w * 110, '#d8b040', 24); big(c, -145, -88 - w * 110, 2.3, w ? 0 : 2.9, '#e8c060');
  c.restore();
};
const reiMalagueta: Foe = (c, p) => {
  const w = p.state === 1 ? 1 : 0, blaze = Math.sin(p.t * 6) * 2;
  boots(c, p, 66, '#6a1a0a', '#2b2f45', -44, 2.1); c.save(); c.translate(blaze, -lift(p) * 6); c.rotate(-w * 0.1);
  limb(c, 115, -200, 170, -190 - w * 60, 160, -120 - w * 100, '#8a2a10', 26); big(c, 160, -112 - w * 100, 2.4, w ? 0 : 2.6, '#d04020');
  // Pepper body
  const d = 'M-90-80 Q-110-240-50-360 Q0-410 50-360 Q110-240 90-80 Q50-50 0-55 Q-50-50-90-80Z';
  svg(c, d, '#d04020', 5); c.save(); c.clip(p2(d));
  c.fillStyle = 'rgba(60,0,0,.2)'; c.beginPath(); c.ellipse(-84, -200, 24, 140, 0, 0, 7); c.fill();
  // Flame patterns
  for (const q of ['M-60-150 Q-30-180 10-140 Q40-110 70-150', 'M-50-250 Q0-220 50-260', 'M-40-80 Q0-100 40-75']) svg(c, q, null, 3, '#ff8030');
  c.restore();
  // Crown of fire
  for (let i = 0; i < 7; i++) { const x = -42 + i * 14, h = 20 + Math.sin(p.t * 8 + i * 1.2) * 8;
    svg(c, `M${x} -370 Q${x + 3} ${-370 - h} ${x + 7} -370`, '#ff6a20', 5);
    svg(c, `M${x + 2} -370 Q${x + 4} ${-370 - h + 4} ${x + 5} -370`, null, 2, '#ffa040');
  }
  // Stem crown
  svg(c, 'M-20-370 Q0-390 20-370 Q10-375 0-380 Q-10-375-20-370Z', '#3a8030', 3);
  angry(c, -28, -260, 28, 60, '#8a1a0a'); c.save(); c.translate(-56, -200); c.scale(2.8, 2.8); jaw(c, 0, 0, 46, 0.2 + w * 0.7); c.restore();
  // Aura: permanent heat shimmer
  for (let i = 0; i < 8; i++) { const k = (p.t * 1.5 + i * 0.125) % 1; c.globalAlpha = (1 - k) * 0.4; ell(c, (i % 2 ? 1 : -1) * (40 + k * 60), -200 + Math.sin(i) * 60, 10 + k * 14, 8 + k * 10, '#ff4a20', 2); } c.globalAlpha = 1;
  limb(c, -115, -200, -170, -170 - w * 60, -150, -106 - w * 110, '#8a2a10', 26); big(c, -150, -98 - w * 110, 2.4, w ? 0 : 2.9, '#d04020');
  c.restore();
};
// New mini-bosses
const miniCristal: Foe = (c, p) => {
  const w = p.state === 1 ? 1 : 0, sparkle = Math.sin(p.t * 5);
  boots(c, p, 30, '#a0b8d8', '#7090c0', -24, 1.2); c.save(); c.translate(0, -lift(p) * 4); c.rotate(-w * 0.12);
  limb(c, 36, -74, 60, -68 - w * 36, 58, -40 - w * 58, '#90a8d0', 13); big(c, 59, -36 - w * 58, 1.2, w ? 0 : 2.6, '#c0d0f0');
  limb(c, -36, -74, -62, -64 - w * 34, -58, -38 - w * 58, '#90a8d0', 13); big(c, -59, -34 - w * 58, 1.2, w ? 0 : 2.8, '#c0d0f0');
  // Crystal body
  poly(c, [-40, -40, -50, -100, -30, -150, 0, -170, 30, -150, 50, -100, 40, -40, 0, -30], '#b0c8e8', 4);
  c.save(); c.beginPath(); c.moveTo(-40, -40); c.lineTo(-50, -100); c.lineTo(-30, -150); c.lineTo(0, -170); c.lineTo(30, -150); c.lineTo(50, -100); c.lineTo(40, -40); c.lineTo(0, -30); c.closePath(); c.clip();
  // Crystal facets
  for (const q of ['M-50-100 L0-80 L-30-150', 'M0-80 L50-100 L30-150', 'M-50-100 L0-80 L40-40', 'M0-170 L-30-150 L30-150']) svg(c, q, null, 1.5, '#d0e0ff');
  c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(-10, -170, 20, 140);
  c.restore();
  // Sparkles
  for (let i = 0; i < 4; i++) { const a = p.t * 1.2 + i * 1.57, r = 50 + sparkle * 5;
    if (Math.sin(p.t * 3 + i * 2) > 0.3) star(c, Math.cos(a) * r * 0.5, -100 + Math.sin(a) * r * 0.4, 4, '#fff', 4, 0.5, 1.5); }
  angry(c, -14, -110, 8, 28, '#8098c0'); jaw(c, -8, -86, 24, w ? 0.7 : 0.15);
  c.restore();
};
const miniLava: Foe = (c, p) => {
  const w = p.state === 1 ? 1 : 0, bob = Math.sin(p.t * 4) * 2;
  boots(c, p, 26, '#4a2010', '#2b2f45', -22, 1.1); c.save(); c.translate(bob * 0.3, -lift(p) * 4); c.rotate(-w * 0.1);
  limb(c, 34, -68, 56, -62 - w * 34, 52, -36 - w * 56, '#8a3a10', 12); big(c, 53, -32 - w * 56, 1.15, w ? 0 : 2.5, '#d05a20');
  limb(c, -34, -68, -58, -58 - w * 32, -54, -34 - w * 56, '#8a3a10', 12); big(c, -55, -30 - w * 56, 1.15, w ? 0 : 2.8, '#d05a20');
  // Lava blob body
  const d = 'M-44-36 Q-54-80-38-120 Q-20-148 0-148 Q20-148 38-120 Q54-80 44-36 Q30-24 0-26 Q-30-24-44-36Z';
  svg(c, d, '#c04a18', 4); c.save(); c.clip(p2(d));
  c.fillStyle = 'rgba(255,100,20,.3)'; c.beginPath(); c.ellipse(0, -80, 30, 50, 0, 0, 7); c.fill();
  // Lava glow veins
  for (const q of ['M-30-60 Q0-80 30-55', 'M-20-100 Q0-120 20-95', 'M-25-40 Q0-50 25-38']) svg(c, q, null, 3, '#ff8030');
  c.restore();
  // Dripping lava drops
  for (let i = 0; i < 3; i++) { const k = (p.t + i * 0.33) % 1, x = -20 + i * 20; if (k < 0.6) ell(c, x, -26 + k * 30, 4, 4 + k * 3, '#ff6a20', 2); }
  angry(c, -12, -104, 8, 26, '#ff8040'); jaw(c, -8, -82, 22, w ? 0.75 : 0.12);
  c.restore();
};

/** Bonecos em peças: andam cada um do seu jeito e, no ataque, enchem o peito e soltam o poder. A mão nunca bate. */
const BIG = new Set(['panelao', 'geladeira', 'espaguete', 'torradeira', 'bolorrei', 'dragaobeterraba', 'cogumelocosmico', 'vulcaovivo', 'leviatadoqueijo', 'reimalagueta', ...catalog.enemies.filter((e) => e.raid).map((e) => e.id)]);
function doll(c: Ctx, id: string, p: FoePose) {
  const up = (p.up ?? 0) > 0.5, B = boneco(id, up, p.hurt), kind = id.startsWith('mini') ? id : id.split('_')[0], m = mv(p), zb = kind === 'zumbi', big = BIG.has(kind) || id.startsWith('mini'), size = big ? 1.5 : 1;
  const w = p.carga ?? (p.state === 1 ? 1 : 0), s = p.solta ?? 0, dash = p.state === 2 ? 1 : 0, treme = w * Math.sin(p.t * 52) * 0.012;
  const g = passoFera(id, { ph: phase(p), t: p.t, m, f: p.front ?? 0, up, w, dash, size });
  const feet = () => { for (const q of ['E', 'D'] as const) { if (!B.mark('f' + q)) continue; const z = q === 'E' ? g.f1 : g.f2, r = B.at('f' + q); B.put(c, 'p' + q, r, [r[0] * (1 - 0.3 * m) + z[0], r[1] + z[1]], z[2]); } };
  const body = (fn: () => void) => { c.save(); c.translate((-5 * w + 9 * s) * size, g.dy + 2 * w * size); c.rotate(g.tilt - w * 0.13 + s * 0.17 + dash * 0.16 + treme); c.scale(1 - g.sq + w * 0.09 - s * 0.05, 1 + g.sq + w * 0.035 + s * 0.05); fn(); c.restore(); };
  const swing = (q: 'E' | 'D') => {
    if (!B.mark('o' + q)) return; const o = B.at('o' + q), h = B.at('h' + q), k = up ? -1 : 1, len = Math.hypot(h[0] - o[0], h[1] - o[1]), a0 = Math.atan2(h[1] - o[1], h[0] - o[0]), fora = h[0] < o[0] ? 1 : -1;
    const joga = kind === 'jaca' && q === 'D' ? w * 0.5 - s * 1.1 : 0, peso = kind === 'reimalagueta' && q === 'D' ? 0.35 : 1;
    const gesto = joga || (zb ? (w * 1.15 + s * 0.85 + dash * 0.7) * k : fora * k * peso * (s * 0.62 + dash * 0.5 - w * 0.24)), a = wrap(gesto + (q === 'E' ? g.aE : g.aD) * k * (1 - w));
    const at: [number, number] = [o[0] + Math.cos(a0 + a) * len, o[1] + Math.sin(a0 + a) * len]; if (B.has('m' + q)) { at[0] += Math.cos(a0 + a) * 5; at[1] += Math.sin(a0 + a) * 5; B.arm(c, q, at, 1); } else B.put(c, 'b' + q, o, o, a);
  };
  const top = () => { if (!B.mark('t')) return; const o = B.at('t'), salto = kind === 'panelao' || kind === 'bule' ? 1.7 : 1; c.save(); c.translate(o[0], o[1] + g.hatY - (w * 5 + s * 17 * salto) * size); c.rotate(g.hat - w * 0.08 + s * 0.16); c.translate(-o[0], -o[1]); B.raw(c, 'topo'); c.restore(); };
  const main = () => { B.raw(c, 'corpo'); if (!up && s < 0.1 && Math.sin(p.t * 0.8 + p.skin * 2 + id.length) > 0.993) B.raw(c, 'pisca'); if (!up) bocona(c, chavePoder(kind, p.skin), Math.max(s, w * 0.32), p.t); top(); };
  if (big) enfeitePodre(c, id, p.t, 0);
  if (up) { body(() => { swing('E'); swing('D'); }); feet(); body(() => { main(); B.raw(c, 'costas'); }); }
  else { body(() => { B.raw(c, 'costas'); if (zb) swing('D'); }); feet(); body(() => { main(); swing('E'); if (!zb) swing('D'); if (p.armor) helmet(c, ...(CAPACETE[kind] ?? [3, -100, 1.1] as [number, number, number])); }); }
  enfeiteFera(c, id, g, { ph: phase(p), t: p.t, m, f: p.front ?? 0, up, w, dash, size });
  if (big) { enfeitePodre(c, id, p.t, w < 0.05 && s < 0.05 ? 1 : 2); escudo(c, id, p.t, p.guarda ?? 0); }
}
/** Desenho simples dos chefões da invasão, para quando a imagem não chega. */
const podrao: Foe = (c, p) => { const w = p.state === 1 ? 1 : 0; massa(c, nuvem(0, -130, 150, 3, p.t, 8, 0.9), p.hurt ? '#ffffff' : '#9bbf4a', 5); for (const d of [-1, 1]) { ell(c, d * 44 + 10, -170, 30, 34, '#ffffff', 5); ell(c, d * 44 + 16, -166, 13, 16, '#17141c', 0); } ell(c, 12, -96, 50, 14 + 26 * w, '#4d0f1c', 5); };
const CAPACETE: Record<string, [number, number, number]> = { zumbi: [4, -108, 1.12], apressado: [3, -104, 1.0], bujao: [6, -146, 0.95] };

const table: Record<string, [Foe, number]> = {
  zumbi: [zombie, 35], apressado: [runner, 31], bujao: [tank, 60], coxinha: [coxinha, 38], pastel: [pastel, 30], brigadeiro: [brigadeiro, 32], milho: [milho, 30], bule: [bule, 44], gelatina: [gelatina, 46], gelatininha: [(c, p) => { c.save(); c.scale(0.55, 0.55); gelatina(c, p); c.restore(); }, 26], jaca: [jaca, 54], olhudo: [olhudo, 34],
  panelao: [panelao, 130], geladeira: [geladeira, 105], espaguete: [espaguete, 150], torradeira: [torradeira, 130], bolorrei: [bolorrei, 130],
  dragaobeterraba: [dragaoBeterraba, 180], cogumelocosmico: [cogumeloCos, 160], vulcaovivo: [vulcaoVivo, 200], leviatadoqueijo: [leviatadoQueijo, 210], reimalagueta: [reiMalagueta, 230],
  bifeestragado: [podrao, 130], ovopodre: [podrao, 130], leiteazedo: [podrao, 125], pizzavencida: [podrao, 120], dogaoazedo: [podrao, 110], bananapassada: [podrao, 115], tomatepodre: [podrao, 135], pipocamurcha: [podrao, 120],
  hamburgao: [podrao, 165], sorvetederretido: [podrao, 120], frangozumbi: [podrao, 135], cebolachorona: [podrao, 140], refrisemgas: [podrao, 120], rosquinhamofada: [podrao, 140], pudimtremendao: [podrao, 150], peixepodre: [podrao, 130],
  melanciabomba: [podrao, 145], marmitaesquecida: [podrao, 145], sushisamurai: [podrao, 140], abacatesombrio: [podrao, 140], latadesardinha: [podrao, 150], linguicaenroscada: [podrao, 150], condealho: [podrao, 135], brocolisbruto: [podrao, 150], reichorume: [podrao, 235],
  mini_serra: [miniSerra, 94], mini_pedra: [miniPedra, 102], mini_cristal: [miniCristal, 110], mini_lava: [miniLava, 100],
};
export const foeIds = Object.keys(table);
export function drawFoe(c: Ctx, id: string, p: FoePose, flyH = 0) {
  const old = table[id]; if (!old) return; const nid = foeId(id, p.skin), como = nid ? estado(nid) : 'sem', f: [Foe, number] = como === 'pronto' ? [(q, o) => doll(q, nid, o), old[1]] : como === 'vindo' ? [(q, o) => massa(q, nuvem(0, -old[1] * 0.9, old[1] * 0.9, 3, o.t), '#ffffff', 3), old[1]] : old; begin(c); away = (p.up ?? 0) > 0.5; blink = Math.max(0, Math.sin(p.t * 0.9 + p.skin) - 0.97) * 33;
  c.save(); c.translate(0, flyH); shadow(c, f[1] * (flyH ? 0.7 : 1)); c.restore();
  if (p.mod === 2) { // enfurecido: vapor saindo pelas orelhas
    for (let i = 0; i < 4; i++) { const k = (p.t * 1.1 + i * 0.25) % 1; c.globalAlpha = (1 - k) * 0.9; ell(c, (i % 2 ? 1 : -1) * (26 + k * 26), -96 - k * 34, 5 + k * 7, 5 + k * 6, '#ff8a6a', 2); } c.globalAlpha = 1; }
  if (p.state === 3) { c.save(); c.translate(Math.sin(p.t * 30) * 1.2, 0); f[0](c, { ...p, state: 0, moving: false, mv: 0 }); c.restore(); } else f[0](c, p);
  away = false; blink = 0;
}
