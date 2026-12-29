import { Ctx, INK, box, ell, eye, ink, line, p2, poly, shade, spark, star, svg, ticks } from './pen';

type Draw = (c: Ctx, t: number) => void;
/** Forma com volume: aba escura embaixo, cor em cima, detalhes recortados e contorno por último. */
const solid = (c: Ctx, d: string, col: string, inside?: () => void, lw = 3.8, dx = -1, dy = -5) => { c.save(); c.clip(p2(d)); c.fillStyle = shade(col, -0.24); c.fill(p2(d)); c.save(); c.translate(dx, dy); c.fillStyle = col; c.fill(p2(d)); c.restore(); inside?.(); c.restore(); svg(c, d, null, lw); };
const rr = (x: number, y: number, w: number, h: number, r: number) => `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y}Z`;
const slab = (c: Ctx, x: number, y: number, w: number, h: number, r: number, col: string, inside?: () => void, lw = 3.6) => solid(c, rr(x, y, w, h, r), col, inside, lw, 0, -Math.min(5, h * 0.24));
const shine = (c: Ctx, d: string, w = 2.4, col = 'rgba(255,255,255,.8)') => svg(c, d, null, w, col);
const bolt = (c: Ctx, x: number, y: number, r = 2.8, col = '#e4e9f2') => { ell(c, x, y, r, r, col, 2.2); ticks(c, [x - r * 0.55, y + r * 0.4, x + r * 0.55, y - r * 0.4], INK, 1.2); };
const WOOD = '#c98a4a', STEEL = '#aab2c2', DARK = '#3a3f52';

/** Peças para montar gambiarras, dentro de uma caixinha de 48x48 centrada. */
export const parts: Record<string, Draw> = {
  cabo: (c) => { c.save(); c.rotate(-0.8); slab(c, -25, -4.5, 47, 9, 4, WOOD, () => ticks(c, [-18, -1, -6, -1, 0, 1, 10, 1], '#7f5226', 1.4)); slab(c, 15, -6, 10, 12, 3, '#d9434f'); c.restore(); },
  lamina: (c) => { star(c, 1.5, 2, 23, INK, 12, 0.8, 0); star(c, 0, 0, 22, STEEL, 12, 0.78, 3); ell(c, 0, 0, 13, 13, '#c9d0dc', 2); shine(c, 'M-8-4 Q-6-9 0-10', 2.4); ell(c, 0, 0, 5, 5, '#454b5e', 2.4); for (let i = 0; i < 3; i++) ell(c, Math.cos(i * 2.09) * 9, Math.sin(i * 2.09) * 9, 1.4, 1.4, INK, 0); },
  motor: (c) => { slab(c, -19, -13, 30, 27, 6, '#4a9bd0', () => { ticks(c, [-13, -8, -13, 5, -7, -8, -7, 5, -1, -8, -1, 5, 5, -8, 5, 5], '#22587f', 2.4); }); slab(c, 10, -5, 13, 10, 2, STEEL, undefined, 3); box(c, -15, 13, 6, 5, 1, DARK, 2.4); box(c, 2, 13, 6, 5, 1, DARK, 2.4); svg(c, 'M-14-13 Q-14-22-4-21 Q2-20 2-24', null, 5); svg(c, 'M-14-13 Q-14-22-4-21 Q2-20 2-24', null, 2.2, '#d9434f'); },
  pilha: (c) => { slab(c, -10, -18, 20, 38, 4, '#55b05c'); slab(c, -5, -24, 10, 7, 2, STEEL, undefined, 2.8); box(c, -10, -18, 20, 12, 3, DARK, 3); ticks(c, [-3, -12, 3, -12, 0, -15, 0, -9], '#fff', 2); svg(c, 'M2-3 L-6 7 L0 7 L-2 16 L7 4 L1 4Z', '#ffe25a', 1.8); shine(c, 'M-6-3 L-6 14', 2.2); },
  fita: (c) => { ell(c, 1.5, 2, 21, 21, INK, 0); ell(c, 0, 0, 20, 20, '#b4bac6'); c.beginPath(); c.arc(0, 0, 15, 0, 7); ink(c, null, 1.4, '#7f8798'); ell(c, 0, 0, 10, 10, '#d9a860', 3); ell(c, 0, 0, 7, 7, '#fbf6ea', 2.2); solid(c, 'M9 17 L26 10 L24 14 L28 17 L24 20 L10 22Z', '#c9d0dc', undefined, 2.8, 0, -1); shine(c, 'M-14-6 Q-11-13-4-15', 2.4); },
  mola: (c) => { for (let i = 2; i >= -2; i--) { c.beginPath(); c.ellipse(0, i * 8, 15, 6, -0.2, 0, 7); c.lineWidth = 7.4; c.strokeStyle = INK; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#e87aa8'; c.stroke(); c.beginPath(); c.ellipse(0, i * 8 - 0.8, 15, 6, -0.2, 3.4, 4.8); c.lineWidth = 1.6; c.strokeStyle = '#ffd6e6'; c.stroke(); } },
  panela: (c) => { svg(c, 'M-19 1 L-26 1 M19 1 L26 1', null, 8); svg(c, 'M-19 1 L-26 1 M19 1 L26 1', null, 3.4, '#6b7290'); solid(c, 'M-19-9 L19-9 L18 12 Q17 19 10 19 L-10 19 Q-17 19-18 12Z', '#8b94a8', () => shine(c, 'M-13-3 L-12 9', 3)); solid(c, 'M-23-9 Q-22-17 0-18 Q22-17 23-9Z', '#c4ccd8', undefined, 3.4, 0, -3); slab(c, -6, -25, 12, 8, 3, '#d9434f', undefined, 3); },
  garrafa: (c) => { solid(c, 'M-6-20 L6-20 L7-12 Q15-8 14 2 L13 20 Q0 25-13 20 L-14 2 Q-15-8-7-12Z', '#8fdca0', () => ticks(c, [-9, 17, 9, 17], '#4f9a62', 2.2)); shine(c, 'M-9-5 Q-10 6-9 14', 2.8); box(c, -14, 0, 28, 11, 0, '#fbf6ea', 2.8); ticks(c, [-7, 4, 7, 4, -5, 7, 5, 7], '#d9434f', 2); slab(c, -7, -26, 14, 8, 2, '#d9434f', () => ticks(c, [-3, -24, -3, -20, 1, -24, 1, -20], '#8a2430', 1.4), 2.8); },
  fogos: (c) => { line(c, [0, 20, 0, 28], 5); line(c, [0, 20, 0, 28], 2.2, '#e0b27a'); slab(c, -9, -11, 18, 33, 3, '#d9434f', () => { svg(c, 'M-12 6 L12-6 L12 1 L-12 13Z', '#fbf6ea', 0); svg(c, 'M-12 20 L12 8 L12 14 L-12 26Z', '#fbf6ea', 0); }); solid(c, 'M-14-10 L0-27 L14-10Z', '#ffc53a', undefined, 3.4, -2, -2); shine(c, 'M-4-14 L0-20', 2.2); spark(c, 15, -21, 6, '#fff36a', 1.8); },
  prego: (c) => { for (const [x, a] of [[-10, -0.28], [1, 0], [11, 0.32]]) { c.save(); c.translate(x, 0); c.rotate(a); poly(c, [-3.2, -16, 3.2, -16, 0, 21], '#c9d0dc', 2.6); ticks(c, [-1, -12, -0.5, 6], '#fff', 1.6); slab(c, -7.500, -21, 15, 6, 2, '#dfe5f0', undefined, 2.6); c.restore(); } },
  ima: (c) => { solid(c, 'M-19 12 L-19-4 Q-19-23 0-23 Q19-23 19-4 L19 12 L7 12 L7-4 Q7-11 0-11 Q-7-11-7-4 L-7 12Z', '#d9434f', () => shine(c, 'M-14-4 Q-14-16-4-18', 2.8)); slab(c, -19, 9, 12, 10, 1, '#e4e9f2', undefined, 3); slab(c, 7, 9, 12, 10, 1, '#e4e9f2', undefined, 3); ticks(c, [-13, 22, -13, 26, 13, 22, 13, 26], '#8b94a8', 2); },
  gelo: (c) => { slab(c, -4, 8, 8, 19, 3, '#e0b27a', undefined, 3); solid(c, 'M-13-12 Q-13-24 0-24 Q13-24 13-12 L13 10 Q13 13 10 13 L-10 13 Q-13 13-13 10Z', '#6fc0e4', () => ticks(c, [-1, -16, -1, 6, 6, -16, 6, 6], '#3f8fb4', 2.2)); shine(c, 'M-8-14 L-8 1', 3); svg(c, 'M4-24 Q14-24 13-13 Q7-14 4-24Z', '#fbf6ea', 2.4); spark(c, -17, 12, 5, '#eafaff', 1.8); },
  pimenta: (c) => { solid(c, 'M-12-12 Q4-20 12-8 Q18 12-2 25 Q4 8-4 4 Q-14-2-12-12Z', '#d9434f', () => shine(c, 'M-4-10 Q6-10 8 0', 2.8)); svg(c, 'M-10-13 Q-8-20-17-25', null, 6); svg(c, 'M-10-13 Q-8-20-17-25', null, 2.8, '#6aa856'); solid(c, 'M-15-10 Q-15-18-6-18 Q3-18 1-12 Q-3-9-6-12 Q-10-7-15-10Z', '#6aa856', undefined, 2.8, 0, -2); },
  retalho: (c) => { solid(c, 'M-19-14 L-11-18 L-4-14 L5-18 L12-14 L19-17 L16-6 L19 3 L16 15 L6 13 L-3 18 L-10 13 L-18 15 L-15 2Z', '#e87aa8', () => { for (const [x, y] of [[-9, -7], [5, -8], [-4, 5], [10, 5]]) ell(c, x, y, 3, 3, '#fff1f6', 0); }); ticks(c, [-12, -12, -9, -12, -5, -11, -2, -11, 3, -12, 6, -12, -12, 10, -9, 10, 8, 9, 11, 9], INK, 1.6); },
  engrenagem: (c) => { star(c, 0, 0, 25, '#8b94a8', 12, 0.78, 3.2); ell(c, 0, 0, 16, 16, '#c4ccd8', 2.8); ell(c, 0, 0, 8, 8, '#454b5e', 2.6); for (let i = 0; i < 6; i++) { const a = i * 1.047; line(c, [Math.cos(a) * 11, Math.sin(a) * 11, Math.cos(a) * 15, Math.sin(a) * 15], 2.2, '#fff'); } },
  cristal: (c) => { solid(c, 'M0-26 L16-14 L22 4 L8 25 L-9 22 L-22 2 L-15-17Z', '#84cfe3', () => { poly(c, [0, -22, 3, 2, -17, 1], '#dff8ff', 1.4); poly(c, [0, -22, 17, -11, 3, 2], '#b6edf7', 1.4); poly(c, [-17, 1, 3, 2, 8, 21, -8, 18], '#4a9eb8', 1.8); poly(c, [3, 2, 18, 4, 8, 21], '#9ce0ee', 1.8); }, 3.2); spark(c, -16, -18, 5, '#fff', 1.8); },
  gema: (c) => { solid(c, 'M-23-8 L-12-22 L13-22 L24-8 L0 24Z', '#edb83e', () => { poly(c, [-18, -8, -8, -17, 0, -8, -3, 15], '#fff0a8', 1.8); poly(c, [-3, -8, 8, -17, 19, -8, 1, 15], '#d86f78', 1.8); poly(c, [0, -8, 19, -8, 1, 15], '#8f63d8', 1.8); ticks(c, [-14, -19, 12, -19], '#fff6cf', 2); }, 3.2); star(c, 0, -25, 7, '#fff3b0', 4, 0.4, 0); },
};

/** Moedas: mordida, com olhinho, em três valores. O giro usa a escala horizontal. */
export function coin(c: Ctx, value: number, t = 0, r = 17) {
  const s = Math.cos(t); const k = Math.max(0.14, Math.abs(s));
  const [base, dark, mark] = value >= 10 ? ['#f08abf', '#b8427f', '#fff'] : value >= 5 ? ['#6fd2bd', '#2a8f7c', '#fff'] : ['#ffcd3a', '#d08a12', '#fff'];
  c.save(); c.scale(k * (r / 17), r / 17);
  c.beginPath(); c.arc(3 / k * 0.6, 0, 17, 0, 7); ink(c, dark, 4);
  c.beginPath();
  if (value >= 10) for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.2832, q = i % 2 ? 15 : 18.5; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
  else { const a0 = -0.248, a1 = 5.265; c.arc(0, 0, 17, a0, a1); c.arc(15, -11, 7, Math.atan2(17 * Math.sin(a1) + 11, 17 * Math.cos(a1) - 15), Math.atan2(17 * Math.sin(a0) + 11, 17 * Math.cos(a0) - 15), true); }
  c.closePath(); ink(c, base, 4);
  if (k > 0.35) {
    if (value < 10) { c.beginPath(); c.arc(0, 0, 11.5, 0.2, 5); ink(c, null, 2.2, dark); }
    if (s > 0) { ell(c, 0, 0, 7.5, value >= 5 ? 7.5 : 6.5, mark, 2.6); ell(c, 2, 0, 3.2, 4, INK, 0); ell(c, 3, -1.6, 1.1, 1.1, '#fff', 0); }
    else { c.fillStyle = INK; c.font = "900 17px 'Archivo Variable', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(value), 0, 1); }
  }
  c.beginPath(); c.arc(-1, 0, 13.5, 3.5, 4.4); ink(c, null, 2.6, '#fff');
  c.restore();
}

/** Coxinha de vida: cura quem encosta. */
export function food(c: Ctx) { solid(c, 'M0-27 Q8-14 18 0 Q23 20 0 20 Q-23 20-18 0 Q-8-14 0-27Z', '#e0913a', () => ticks(c, [-8, 8, -5, 7, 6, -4, 9, -5, 2, 12, 5, 11, 10, 6, 12, 5, -3, -8, 0, -9], '#a85f18', 1.9)); shine(c, 'M-10 0 Q-8-7-4-12', 2.6); svg(c, 'M4 6 Q-2 1 2-2 Q4-3 5 0 Q7-3 9-1 Q12 2 4 9Z', '#d9434f', 0); }

export const powers: Record<string, Draw> = {
  arroto: (c) => { solid(c, 'M-24 2 Q-23-13-8-13 Q7-13 8 1 Q8 16-8 17 Q-23 17-24 2Z', '#d9434f'); ell(c, -5, 4, 8.500, 8, '#3a1420', 2.4); svg(c, 'M-11 1 Q-5-3 1 1 L-1 4 L-9 4Z', '#fff', 1.4); for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-4, 3, 18 + i * 7, -0.75 + i * 0.05, 0.75 - i * 0.05); ink(c, null, 5.4); c.beginPath(); c.arc(-4, 3, 18 + i * 7, -0.75 + i * 0.05, 0.75 - i * 0.05); ink(c, null, 2.6, ['#a9d060', '#ffc53a', '#a9d060'][i]); } },
  turbo: (c) => { svg(c, 'M9-3 Q23-3 21 6 Q19 15 8 13', null, 7); svg(c, 'M9-3 Q23-3 21 6 Q19 15 8 13', null, 3, '#fbf6ea'); slab(c, -18, -9, 28, 28, 6, '#fbf6ea'); ell(c, -4, -9, 14, 4, '#6b3a1e', 2.8); svg(c, 'M-10-16 Q-14-21-8-26 M0-16 Q-4-21 2-26', null, 3, '#8b94a8'); svg(c, 'M-1-3 L-11 7 L-4 7 L-8 16 L4 4 L-3 4Z', '#ffc53a', 2.4); },
  bolha: (c) => { ell(c, 0, 0, 24, 24, '#9fd4ee'); c.save(); c.beginPath(); c.arc(0, 0, 22, 0, 7); c.clip(); ell(c, 8, 10, 20, 18, 'rgba(240,140,190,.45)', 0); c.restore(); shine(c, 'M-16-4 Q-14-14-5-17', 4); ell(c, 10, 12, 2.6, 2.6, '#fff', 0); svg(c, 'M-7-5 L0-8 L7-5 Q7 6 0 10 Q-7 6-7-5Z', '#fff', 2.6); },
  caldinho: (c) => { solid(c, 'M-23-2 L23-2 Q21 20 0 20 Q-21 20-23-2Z', '#d9434f', () => ticks(c, [-14, 8, -4, 8, 4, 12, 12, 9], '#ff9a9a', 2.2)); ell(c, 0, -2, 23, 6.500, '#e8973a', 3.2); ell(c, -7, -2, 4, 2, '#6aa856', 0); ell(c, 8, -1, 3, 1.6, '#fbf1da', 0); svg(c, 'M-7-13 Q-11-19-6-25 M5-13 Q1-19 6-25', null, 3, '#8b94a8'); },
  pimenta: (c, t) => { for (const [x, y, a] of [[-13, -8, -0.2], [11, -12, 0.5], [1, 11, 0.1]]) { c.save(); c.translate(x, y); c.rotate(a); c.scale(0.6, 0.6); parts.pimenta(c, t); c.restore(); } },
  ima: (c, t) => parts.ima(c, t),
  gelatina: (c) => { solid(c, 'M-20 18 Q-23-19 0-21 Q23-19 20 18 Q14 14 9 18 Q4 14 0 18 Q-5 14-10 18 Q-15 14-20 18Z', '#8dcf5a', () => { ell(c, -11, 11, 3, 3, '#d9434f', 1.6); ell(c, 13, 9, 2.6, 2.6, '#ffc53a', 1.4); }); shine(c, 'M-15-2 Q-14-13-5-16', 3); eye(c, -5, -4, 6); eye(c, 8, -4, 6); svg(c, 'M-4 6 Q2 11 8 6', null, 2.6); },
  queijo: (c) => { solid(c, 'M-23 13 L-23-3 L15-19 Q23-7 23 13Z', '#ffc53a', () => { svg(c, 'M-24-2 L24-2 L24 20 L-24 20Z', '#eeb02a', 0); for (const [x, y, r] of [[-10, 5, 5], [7, 4, 4], [16, 9, 2.6], [4, -9, 3.500]]) ell(c, x, y, r, r * 0.85, '#b8741a', 2); }); line(c, [-23, -3, 21, -3], 2.8); },
};

/** Lugares para revistar. Cores de mundo, com brilho e ferragem. */
export function chest(c: Ctx, kind: string, open: boolean) {
  ell(c, 6, 0, 38, 11, 'rgba(29,51,64,.36)', 0);
  if (kind === 'lixeira') {
    const g = '#6b8a6a'; solid(c, 'M-25-52 L25-52 L21 0 Q0 5-21 0Z', g, () => { for (const x of [-13, -4, 5, 14]) ticks(c, [x, -44, x * 0.85, -5], '#46604a', 3); box(c, -30, -36, 60, 5, 0, '#86a584', 0); }); if (open) { ell(c, 0, -52, 25, 7, '#2a2d33', 3); svg(c, 'M-14-52 Q-18-66-8-64 Q-4-72 4-64 Q14-68 13-53Z', '#d9d2c0', 2.6); }
    c.save(); c.translate(-26, -54); if (open) c.rotate(-1.05); solid(c, 'M-3 1 Q-2-13 26-13 Q54-13 55 1Z', '#7f9e7c', undefined, 3.6, 0, -3); slab(c, 19, -19, 15, 7, 3, '#4a5a4c', undefined, 2.8); c.restore();
  } else if (kind === 'caixa') {
    if (open) { solid(c, 'M-28-44 L-20-60 L22-60 L30-44Z', '#8a6440', undefined, 3, 0, 3); } solid(c, 'M-31-44 L31-44 L31 0 L-31 0Z', '#c89a62', () => { ticks(c, [-22, -34, -12, -34, 14, -8, 24, -8], '#96703e', 2); }); box(c, -7, -44, 14, open ? 44 : 44, 0, '#e4d0a0', 2.6); if (open) { solid(c, 'M-31-44 L-48-56 L-20-60 L-4-46Z', '#dbb27c', undefined, 3, 0, -2); solid(c, 'M31-44 L48-56 L20-60 L4-46Z', '#dbb27c', undefined, 3, 0, -2); } else { solid(c, 'M-31-44 L-22-56 L22-56 L31-44Z', '#dbb27c', () => box(c, -6, -58, 12, 16, 0, '#efe0b8', 0), 3.4, 0, -2); } svg(c, 'M17-30 L17-20 M13-26 L17-31 L21-26 M24-30 L24-20 M20.5-26 L24-31 L27.500-26', null, 1.8);
  } else if (kind === 'geladeira') {
    const g = '#8fb8c4'; if (open) solid(c, 'M26-104 L54-112 L54 8 L26 0Z', shade2(g), undefined, 3.4, 0, -4); solid(c, 'M-27-96 Q-27-104-19-104 L19-104 Q27-104 27-96 L27 0 L-27 0Z', open ? '#dfeef2' : g, () => { if (!open) ticks(c, [16, -20, 20, -12, 12, -12, 16, -6], '#a87a5a', 3); }); if (open) { for (const y of [-72, -40]) line(c, [-26, y, 26, y], 2.6); ell(c, -10, -78, 6, 6, '#d9434f', 2.2); box(c, 4, -60, 9, 19, 2, '#8fdca0', 2.2); box(c, -18, -18, 20, 16, 2, '#ffc53a', 2.2); } else { line(c, [-26, -68, 26, -68], 3.4); slab(c, -21, -60, 6, 22, 3, '#e4e9ee', undefined, 2.8); slab(c, -21, -92, 6, 16, 3, '#e4e9ee', undefined, 2.8); shine(c, 'M-2-96 L16-96', 3); box(c, 6, -54, 12, 12, 1, '#ffe48a', 2.2); }
  } else if (kind === 'armario') {
    const w = '#8a6a86'; solid(c, 'M-35-84 L35-84 L35 0 L-35 0Z', w); solid(c, 'M-40-84 Q0-98 40-84 L40-78 L-40-78Z', '#a5849e', undefined, 3.4, 0, -3); if (open) { box(c, -28, -72, 56, 66, 2, '#2a2430', 2.6); box(c, -28, -40, 56, 5, 0, '#a5849e', 0); for (const [x, k] of [[-18, '#d9434f'], [-6, '#ffc53a'], [6, '#5fb0d4'], [16, '#8dcf5a']] as const) box(c, x - 4, -64, 9, 23, 1, k, 2); ell(c, -8, -14, 9, 8, '#d9a860', 2.4); } else { for (const x of [-28, 4]) { box(c, x, -72, 24, 28, 3, '#775a74', 2.6); box(c, x, -38, 24, 30, 3, '#775a74', 2.6); } line(c, [0, -78, 0, 0], 3); ell(c, -5, -40, 3, 3, '#e0b84a', 2.2); ell(c, 5, -40, 3, 3, '#e0b84a', 2.2); }
  } else {
    const w = '#9a6238', m = '#d8ae4a'; if (open) { c.save(); c.translate(0, -36); solid(c, 'M-37 0 Q-38-32-18-34 L18-34 Q38-32 37 0Z', shade2(w), () => { for (const x of [-29, 20]) box(c, x, -40, 9, 44, 0, m, 0); }, 3.6, 0, -4); c.restore(); ell(c, 0, -37, 34, 9, '#2a1c14', 2.6); for (const [x, y] of [[-16, -40], [-4, -43], [9, -41], [19, -38], [2, -38]]) ell(c, x, y, 7, 5, '#ffcd3a', 2); }
    solid(c, 'M-38-36 L38-36 L36-3 Q36 0 32 0 L-32 0 Q-36 0-36-3Z', w, () => { ticks(c, [-36, -24, 36, -24, -36, -12, 36, -12], '#6b4022', 2); for (const x of [-30, 21]) box(c, x, -40, 9, 44, 0, m, 0); }); for (const x of [-30, 21]) { ticks(c, [x, -36, x, 0, x + 9, -36, x + 9, 0], INK, 2); bolt(c, x + 4.5, -28, 2, '#f4dc94'); bolt(c, x + 4.5, -7, 2, '#f4dc94'); }
    if (!open) { solid(c, 'M-39-34 Q-40-60-18-62 L18-62 Q40-60 39-34Z', '#b4784a', () => { ticks(c, [-36, -46, 36, -46], '#7f4e2a', 2); for (const x of [-30, 21]) box(c, x, -66, 9, 36, 0, m, 0); }, 3.6, 0, -4); for (const x of [-30, 21]) ticks(c, [x, -60, x, -34, x + 9, -60, x + 9, -34], INK, 2); shine(c, 'M-14-56 L12-56', 2.6); slab(c, -8, -44, 16, 19, 4, m); ell(c, 0, -36, 2.6, 3, INK, 0); line(c, [0, -36, 0, -30], 2.6); }
  }
}
const shade2 = (h: string) => { const n = parseInt(h.slice(1), 16), f = (v: number) => Math.round(v * 0.86).toString(16).padStart(2, '0'); return `#${f(n >> 16)}${f((n >> 8) & 255)}${f(n & 255)}`; };
