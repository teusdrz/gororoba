import { Ctx, INK, box, ell, eye, ink, line, p2, poly, shade, spark, star, svg, ticks, wedge } from './pen';
import { catalog, type Rarity, type Weapon } from '../core';

/** Armas. Origem na mão, apontando para a direita (+x). */
type Draw = (c: Ctx, t: number) => void;
/** Forma com volume: aba escura embaixo, cor em cima, detalhes recortados e contorno por último. */
const solid = (c: Ctx, d: string, col: string, inside?: () => void, lw = 3.8, dx = -1, dy = -5) => { c.save(); c.clip(p2(d)); c.fillStyle = shade(col, -0.24); c.fill(p2(d)); c.save(); c.translate(dx, dy); c.fillStyle = col; c.fill(p2(d)); c.restore(); inside?.(); c.restore(); svg(c, d, null, lw); };
const rr = (x: number, y: number, w: number, h: number, r: number) => `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y}Z`;
const slab = (c: Ctx, x: number, y: number, w: number, h: number, r: number, col: string, inside?: () => void, lw = 3.6) => solid(c, rr(x, y, w, h, r), col, inside, lw, 0, -Math.min(5, h * 0.24));
const shine = (c: Ctx, d: string, w = 2.4, col = 'rgba(255,255,255,.8)') => svg(c, d, null, w, col);
const bolt = (c: Ctx, x: number, y: number, r = 2.8, col = '#e4e9f2') => { ell(c, x, y, r, r, col, 2.2); ticks(c, [x - r * 0.55, y + r * 0.4, x + r * 0.55, y - r * 0.4], INK, 1.2); };
const WOOD = '#c98a4a', STEEL = '#aab2c2', DARK = '#3a3f52';
/** Cabo de madeira com veio e fita na empunhadura. */
const stick = (c: Ctx, len: number, col = WOOD, w = 9, tape = '#c4434c') => { slab(c, -14, -w / 2, len + 2, w, 3.5, col, () => { ticks(c, [16, -0.5, 27, -1, 32, 1.6, 41, 1.2, 22, 2, 26, 2], shade(col, -0.32), 1.4); }); box(c, -10, -w / 2, 17, w, 1, tape, 2.6); ticks(c, [-6, -w / 2 + 1, -8, w / 2 - 1, 0, -w / 2 + 1, -2, w / 2 - 1, 5, -w / 2 + 1, 3, w / 2 - 1], INK, 1.6); };
const grip = (c: Ctx, x: number, col = DARK) => { solid(c, `M${x} 2 L${x + 13} 2 L${x + 9} 23 Q${x + 2} 27 ${x - 5} 22Z`, col, () => ticks(c, [x - 1, 9, x + 10, 10, x - 2, 14, x + 9, 15], '#6b7290', 1.8)); };
const trigger = (c: Ctx, x: number) => { svg(c, `M${x} 6 Q${x + 2} 17 ${x + 11} 14 Q${x + 14} 11 ${x + 12} 6`, null, 3.2); svg(c, `M${x + 5} 6 Q${x + 4} 10 ${x + 7} 11`, null, 2.6); };

export const weapons: Record<string, Draw> = {
  vassoura: (c) => { stick(c, 58); solid(c, 'M47-15 Q70-22 96-21 Q92-12 97-6 Q92 0 97 7 Q92 13 95 21 Q70 22 47 15Z', '#f0c34a', () => ticks(c, [60, -13, 93, -15, 58, -7, 94, -8, 60, -1, 93, 0, 58, 6, 94, 7, 61, 12, 92, 15, 74, -11, 84, -11, 70, 3, 82, 4], '#b07c1c', 2)); slab(c, 40, -15, 15, 30, 4, '#d9434f', () => { shine(c, 'M44-10 L44 4', 2.2); }); ticks(c, [44, 8, 51, 8], INK, 2); wedge(c, 'M55-13 Q60-6 57 13 L55 13Z'); },
  frigideira: (c) => { slab(c, -14, -6, 54, 12, 5, DARK, () => { ell(c, -6, -1, 3, 3, '#e4e9f2', 0); ticks(c, [6, -2, 26, -2], '#6b7290', 2); }); ell(c, 64, 2, 30, 27, INK, 0); ell(c, 63, 0, 29, 26, '#5c6377'); ell(c, 63, 0, 22, 19, '#454b5e', 2.4); shine(c, 'M43-9 Q48-19 60-20', 2.6); svg(c, 'M50 1 Q48-10 58-10 Q64-16 72-9 Q82-8 79 2 Q82 12 70 11 Q62 17 56 10 Q48 10 50 1Z', '#fbf8ee', 2.6); ell(c, 65, 0, 6.5, 6, '#ffb52e', 2.2); ell(c, 63, -2, 2, 1.5, '#fff', 0); bolt(c, 37, 0, 2.4); },
  estilingue: (c) => { solid(c, 'M-14-5 L16-5 Q26-6 32-24 Q35-30 41-27 Q46-24 43-17 Q36-3 28 0 Q36 3 43 17 Q46 24 41 27 Q35 30 32 24 Q26 6 16 5 L-14 5Z', WOOD, () => ticks(c, [0, -1, 14, -1, 30, -10, 35, -19, 30, 8, 35, 18], '#7f5226', 1.8), 3.8, -1, -2.5); box(c, -10, -5, 15, 10, 1, '#4a6bb0', 2.6); ticks(c, [-6, -4, -8, 4, 0, -4, -2, 4], INK, 1.6); svg(c, 'M40-24 Q18-12 3-6 M40 24 Q18 12 3 6', null, 5); svg(c, 'M40-24 Q18-12 3-6 M40 24 Q18 12 3 6', null, 2.4, '#d9434f'); for (const y of [-23, 23]) box(c, 35, y - 4, 9, 8, 2, '#d9434f', 2.4); solid(c, 'M6-9 Q-6-10-6 0 Q-6 10 6 9 Q1 0 6-9Z', '#8a5a34'); ell(c, 5, 0, 7.5, 7.5, '#e4605a', 3); ell(c, 3, -2.5, 2, 1.6, '#fff', 0); },
  tacao: (c) => { solid(c, 'M-14-5 L28-7 Q62-17 90-15 Q98 0 90 15 Q62 17 28 7 L-14 5Z', WOOD, () => ticks(c, [36, -4, 82, -8, 40, 2, 86, 0, 46, 7, 80, 8], '#8f5a28', 1.8)); box(c, -11, -6, 24, 12, 2, '#fbf6ea', 2.8); ticks(c, [-6, -5, -9, 5, 0, -5, -3, 5, 6, -5, 3, 5], '#c4434c', 2); for (const [x, y, a] of [[48, -14, -1.7], [66, -16, -1.6], [84, -14, -1.1], [54, 14, 1.7], [74, 16, 1.6], [92, 6, 0.4], [93, -6, -0.3]]) { c.save(); c.translate(x, y); c.rotate(a); svg(c, 'M-2-3 L13 0 L-2 3Z', '#dfe5f0', 2.6); box(c, -4, -4, 4, 8, 1, STEEL, 2.2); c.restore(); } },
  chinelo: (c) => { solid(c, 'M-10-11 Q14-20 44-18 Q70-16 70 0 Q70 15 46 15 Q14 15-10 10 Q-19 0-10-11Z', '#4a9bd0', () => { for (let i = 0; i < 9; i++) ticks(c, [-6 + i * 8, 8, -4 + i * 8, 12], '#2a6b9c', 2.2); }); solid(c, 'M-6-9 Q14-16 43-14 Q62-12 62-2 Q60 7 44 8 Q14 9-6 5 Q-12-2-6-9Z', '#8fd0ee', () => ell(c, 0, -2, 9, 6, '#74b8da', 0), 2.4, 0, 0); svg(c, 'M50-4 Q30-24 10-10 M50-4 Q30 14 10 5', null, 8.5); svg(c, 'M50-4 Q30-24 10-10 M50-4 Q30 14 10 5', null, 4.8, '#ffc53a'); shine(c, 'M18-13 Q30-18 40-11', 1.6); ell(c, 50, -4, 4, 4, '#ffc53a', 2.6); },
  raquete: (c) => { slab(c, -14, -7, 38, 14, 6, '#ffc53a', () => { box(c, 2, -3, 9, 6, 2, '#d9434f', 2.2); }); box(c, -11, -7, 9, 14, 2, DARK, 2.6); poly(c, [22, -5, 36, -11, 36, 11, 22, 5], '#e0a01e', 3.2); ell(c, 65, 0, 33, 26, INK, 0); ell(c, 64, -1, 27, 20, '#dff2f8', 2.6); c.save(); c.beginPath(); c.ellipse(64, -1, 26, 19, 0, 0, 7); c.clip(); for (let i = -24; i <= 24; i += 6) { line(c, [64 + i, -24, 64 + i, 24], 1.3, '#5b7c94'); line(c, [36, i, 94, i], 1.3, '#5b7c94'); } c.restore(); c.beginPath(); c.ellipse(64, -1, 30, 23, 0, 0, 7); c.lineWidth = 4.6; c.strokeStyle = '#ffc53a'; c.stroke(); shine(c, 'M41-10 Q48-21 62-23', 1.8); svg(c, 'M58-17 L73-5 L64-3 L75 15 L54 1 L64-1Z', '#fff36a', 2.8); },
  ventiserra: (c, t) => { slab(c, -14, -7, 40, 14, 5, '#f4f4f0', () => { box(c, 4, -3, 5, 6, 1, '#d9434f', 1.8); box(c, 12, -3, 5, 6, 1, '#55a05c', 1.8); }); box(c, -11, -7, 11, 14, 2, DARK, 2.6); solid(c, 'M22-10 L36-15 L36 15 L22 10Z', '#8fc7de'); c.save(); c.translate(62, 0); ell(c, 1.5, 2, 35, 35, INK, 0); ell(c, 0, 0, 34, 34, '#d3e6ee', 3.4); c.save(); c.rotate(t * 16); star(c, 0, 0, 30, STEEL, 14, 0.82, 2.8); ell(c, 0, 0, 20, 20, '#8b94a8', 2); for (let i = 0; i < 4; i++) { c.rotate(1.571); svg(c, 'M3-3 Q14-14 20-5 Q17 4 3 3Z', '#5fb0d4', 2.4); } ell(c, 0, 0, 6, 6, '#d9434f', 2.8); ell(c, -1.5, -1.5, 1.6, 1.6, '#fff', 0); c.restore(); for (const r of [12, 23]) { c.beginPath(); c.arc(0, 0, r + 8, 0, 7); c.lineWidth = 1.5; c.strokeStyle = 'rgba(18,18,18,.55)'; c.stroke(); } ticks(c, [-33, 0, 33, 0, 0, -33, 0, 33], 'rgba(18,18,18,.55)', 1.6); c.restore(); },
  picolanca: (c) => { stick(c, 58, '#e0b27a', 9, '#5fb0d4'); solid(c, 'M44-18 L82-18 Q88-10 98-12 Q104 0 96 9 Q86 8 80 18 L58 18 Q42 18 42 0 Q42-14 44-18Z', '#f58fbe', () => { svg(c, 'M42 5 Q60 0 74 6 Q88 2 104 4 L104 24 L42 24Z', '#8a4a2a', 2.2); ticks(c, [54, 12, 58, 10, 68, 14, 72, 12, 82, 11, 85, 9], '#ffd76a', 2.4); ticks(c, [60, -12, 60, -4, 72, -12, 72, -3], '#d0608f', 2.2); }); shine(c, 'M49-12 Q47-4 48 1', 3); svg(c, 'M52 18 Q53 28 57 27 Q60 26 59 18Z', '#f58fbe', 2.6); svg(c, 'M97-12 L108-8 L99-3 L107 4 L97 9', '#c9ecf8', 2.6); spark(c, 104, -17, 6, '#fff', 2); },
  foguetepet: (c) => { solid(c, 'M-6-9 L-22-22 L-16 0 L-22 22 L-6 9Z', '#d9434f', () => ticks(c, [-15, -14, -9, -7, -15, 14, -9, 7], '#ff9a9a', 2.4)); solid(c, 'M-8-10 L42-14 Q56-14 61-7 L74-6 L74 6 L61 7 Q56 14 42 14 L-8 10Z', '#8fdca0', () => { svg(c, 'M-8 2 Q20-2 60 3 L60 20 L-8 20Z', '#5fb8d8', 0); for (const [x, y] of [[4, 6], [26, 5], [44, 8], [36, -4]]) ell(c, x, y, 2, 2, '#e4fbff', 0); }); shine(c, 'M0-7 L38-10', 2.6); box(c, 12, -14, 21, 27, 1, '#fbf6ea', 2.8); ell(c, 22, -1, 7, 7, '#d9434f', 2.2); star(c, 22, -1, 4.5, '#fff', 5, 0.5, 0); slab(c, 73, -8, 12, 16, 3, '#d9434f', () => ticks(c, [77, -5, 77, 5, 81, -5, 81, 5], '#8a2430', 1.6)); box(c, 36, -14, 5, 28, 1, '#c9ced8', 2.4); },
  guardachuva: (c, t) => { slab(c, -6, -3, 74, 6, 2.5, DARK); svg(c, 'M-6 0 Q-20 0-20 10 Q-19 18-11 16', null, 9); svg(c, 'M-6 0 Q-20 0-20 10 Q-19 18-11 16', null, 5, WOOD); c.save(); c.translate(58, 0); const w = Math.sin(t * 12) * 1.5; const cols = ['#d9434f', '#fbf6ea', '#4a9bd0', '#ffc53a']; const e = [-46, -23, 0, 23, 46]; for (let i = 0; i < 4; i++) solid(c, `M42 0 Q${30 - Math.abs(i - 1.5) * 9} ${e[i] * 0.8} ${Math.abs(e[i]) === 46 ? 0 : 6} ${e[i]} Q${13 + w} ${(e[i] + e[i + 1]) / 2} ${Math.abs(e[i + 1]) === 46 ? 0 : 6} ${e[i + 1]} Q${30 - Math.abs(i - 1.5) * 9} ${e[i + 1] * 0.8} 42 0Z`, cols[i], undefined, 3.2, 1, -3); shine(c, 'M14-31 Q26-22 32-10', 2.6); slab(c, 41, -3, 11, 6, 2, STEEL); c.restore(); },
  soprador: (c) => { grip(c, -6); solid(c, 'M-18-16 Q-20-22-10-22 L22-20 Q32-18 32-9 L32 4 Q32 11 22 11 L-10 11 Q-20 11-19 2Z', '#e8743a', () => { for (let i = 0; i < 4; i++) ticks(c, [-12 + i * 5, -14, -12 + i * 5, -3], '#8f3a14', 2.4); }); trigger(c, 8); svg(c, 'M-10-22 Q-6-34 8-34 Q20-33 20-20', null, 8); svg(c, 'M-10-22 Q-6-34 8-34 Q20-33 20-20', null, 4, DARK); solid(c, 'M31-10 L64-8 L90-17 L90 15 L64 6 L31 4Z', '#4a5066', () => { shine(c, 'M34-6 L62-4', 2.4, '#8b94a8'); ticks(c, [42, -9, 42, 5, 52, -9, 52, 6], INK, 2); }); ell(c, 90, -1, 6, 16, '#23262f', 3); svg(c, 'M16-12 Q25-13 25-4 Q21 5 13 2 Q8-3 13-6 Q13-10 16-12Z', '#ffc53a', 2.4); shine(c, 'M-12-18 L14-17', 2.2); },
  ioio: (c, t) => { ell(c, 0, 0, 6, 6, '#fbf6ea', 3); line(c, [5, 0, 34, 0], 4.4); line(c, [5, 0, 34, 0], 2, '#fbf6ea'); c.save(); c.translate(54, 0); ell(c, 1.5, 2, 23, 23, INK, 0); c.rotate(t * 12); ell(c, 0, 0, 22, 22, '#8f63d8'); ell(c, 0, 0, 16, 16, '#b48cf0', 2.2); for (let i = 0; i < 6; i++) { c.rotate(1.047); ticks(c, [17, 0, 20, 0], '#ffd76a', 2.6); } svg(c, 'M-10-6 Q-10-13 0-13 Q10-13 10-6 L10 5 L4 5 L4-5 Q4-8 0-8 Q-4-8-4-5 L-4 5 L-10 5Z', '#d9434f', 2.8); box(c, -10, 2, 6, 5, 0, '#fff', 2); box(c, 4, 2, 6, 5, 0, '#fff', 2); c.restore(); shine(c, 'M39-9 Q43-17 52-18', 2.6); },
  espalhamilho: (c) => { solid(c, 'M-20-4 L8-9 L22-9 L22 9 L8 9 L-4 18 Q-14 22-18 14Z', '#a8683a', () => ticks(c, [-12, 5, 4, 0, -10, 10, 2, 5], '#6d3f1e', 1.8)); trigger(c, 10); solid(c, 'M20-11 L62-19 L74-22 L74 20 L62 18 L20 10Z', '#7f8798', () => { ticks(c, [26, -5, 60, -10], '#cdd4e0', 2.6); }); box(c, 33, -14, 8, 27, 2, '#ffc53a', 3); box(c, 52, -18, 6, 35, 2, '#5c6377', 2.8); ell(c, 74, -1, 8, 21, '#2a2d38', 3.2); for (const [x, y, r] of [[76, -11, 6], [82, -3, 7], [76, 7, 6.500], [84, 9, 5]]) { ell(c, x, y, r, r * 0.9, '#fff6da', 2.4); ell(c, x + 1, y + 1, r * 0.35, r * 0.3, '#f0c34a', 0); } },
  garfosserra: (c, t) => { grip(c, -8); solid(c, 'M-18-15 L20-16 Q30-15 30-6 L30 6 Q30 12 20 12 L-12 12 Q-20 12-19 2Z', '#e8743a', () => { box(c, -10, -9, 14, 12, 2, '#fbf6ea', 2.4); ticks(c, [-7, -5, 1, -5, -7, -1, -1, -1], INK, 1.8); }); trigger(c, 6); bolt(c, 14, -8); bolt(c, 14, 4); slab(c, 28, -6, 34, 12, 3, STEEL, () => shine(c, 'M32-2 L56-2', 2)); const j = Math.sin(t * 60) * 2; for (const y of [-15, -5, 5, 15]) solid(c, `M${62 + j} ${y - 3.500} L${92 + j} ${y - 2} L${98 + j} ${y} L${92 + j} ${y + 2} L${62 + j} ${y + 3.500}Z`, '#dfe5f0', undefined, 2.6, 0, -1.5); slab(c, 57 + j, -20, 10, 40, 4, '#c4ccd8'); ticks(c, [60 + j, -14, 60 + j, 8], '#fff', 2); },
  pressao: (c) => { grip(c, -10); slab(c, -18, -10, 28, 16, 5, DARK); trigger(c, 2); solid(c, 'M4-22 Q4-28 14-28 L44-28 Q58-28 58-14 L58 14 Q58 27 44 27 L14 27 Q4 27 4 20Z', '#c4ccd8', () => { ticks(c, [12, 17, 50, 17], '#8b94a8', 2.2); }); slab(c, -1, -31, 16, 62, 6, '#8b94a8', () => ticks(c, [7, -24, 7, 22], '#c9d0dc', 2.2)); solid(c, 'M57-13 L80-19 L80 19 L57 13Z', '#8b94a8'); ell(c, 80, 0, 6, 19, '#2a2d38', 3); slab(c, 29, -38, 14, 11, 3, '#d9434f'); svg(c, 'M34-42 q-4 -6 1 -10 q5 -4 1 -9', null, 2.6); eye(c, 36, -2, 11, 0.4, 0, 0.3, '#aab2c4'); shine(c, 'M21-21 L45-22', 2.6); ticks(c, [62, -9, 74, -12], '#dfe5f0', 2.2); },
  gelatinao: (c, t) => { stick(c, 58, WOOD, 10, '#55a05c'); const j = Math.round(Math.sin(t * 9) * 3); box(c, 42, -9, 10, 18, 3, STEEL, 3); solid(c, `M50-34 Q${76 + j}-42 ${104 + j}-32 Q${112 - j} 0 ${104 + j} 32 Q${76 - j} 42 50 34 Q42 0 50-34Z`, '#8dcf5a', () => { ell(c, 70, 14, 8, 8, '#d9434f', 2.4); ell(c, 68, 11, 2.4, 2, '#fff', 0); ell(c, 88, -8, 6.500, 6.500, '#ffc53a', 2.4); ell(c, 91, 18, 5, 5, '#8f63d8', 2.2); for (const [x, y] of [[60, -4], [78, -20], [98, 4], [64, 25]]) ell(c, x, y, 2.4, 2.4, '#d8f6b4', 0); }, 3.8, -2, -6); shine(c, `M58-26 Q${74 + j}-32 ${88 + j}-28`, 4.4); shine(c, 'M53-14 L52-6', 4); },
  lasersqueijo: (c) => { grip(c, -8); solid(c, 'M-18-9 L54-26 Q62-26 63-16 L64 14 L-14 14 Q-20 13-19 4Z', '#ffc53a', () => { svg(c, 'M-20 4 L66-2 L66 20 L-20 20Z', '#e8a01e', 0); for (const [x, y, r] of [[18, -4, 6], [38, -12, 5], [44, 7, 5.500], [4, 6, 3.500], [28, 9, 3]]) { ell(c, x, y, r, r * 0.85, '#b8741a', 2.2); ell(c, x + 1, y + 1.5, r * 0.7, r * 0.5, '#d08a24', 0); } }); trigger(c, 8); shine(c, 'M-10-7 L40-19', 2.6); slab(c, 60, -15, 21, 26, 4, DARK, () => ticks(c, [65, -9, 65, 5, 70, -9, 70, 5], '#6b7290', 2.2)); ell(c, 83, -2, 6, 9, '#d9434f', 3); ell(c, 82, -5, 1.8, 2.4, '#fff', 0); svg(c, 'M20-18 Q26-32 40-24', null, 6); svg(c, 'M20-18 Q26-32 40-24', null, 2.8, '#d9434f'); },
  pipa: (c, t) => { const w = Math.sin(t * 3); solid(c, 'M4 0 L42-32 L90 0 L42 32Z', '#8f63d8', () => { svg(c, 'M42-32 L90 0 L42 0Z', '#f58fbe', 0); svg(c, 'M4 0 L42 0 L42 32Z', '#ffc53a', 0); }, 3.8, 0, 0); line(c, [4, 0, 90, 0], 3); line(c, [42, -32, 42, 32], 3); eye(c, 52, -9, 6.500, 0.4, 0); eye(c, 66, -6, 5, 0.4, 0); svg(c, 'M50 6 Q62 14 74 5', null, 2.8); svg(c, `M4 0 Q-12 ${Math.round(8 + w * 5)}-24 ${Math.round(w * 6)} T-52 ${Math.round(-w * 6)}`, null, 2.4); for (let i = 0; i < 3; i++) { const x = -12 - i * 15, y = Math.sin(t * 3 + i) * 5 + 3; poly(c, [x, y, x - 8, y - 6, x - 8, y + 6], ['#d9434f', '#ffc53a', '#5fb0d4'][i], 2.2); poly(c, [x, y, x + 8, y - 6, x + 8, y + 6], ['#d9434f', '#ffc53a', '#5fb0d4'][i], 2.2); } },
  bumbo: (c) => { stick(c, 54, DARK, 8); ell(c, 66, 1.5, 21, 41, INK, 0); solid(c, 'M52-39 L68-39 Q88-36 88 0 Q88 36 68 39 L52 39Z', '#d9434f', () => { for (let i = -3; i < 4; i++) { ticks(c, [50, i * 12, 90, i * 12 + 8, 50, i * 12 + 8, 90, i * 12], '#fbe0b4', 2.2); } }); ell(c, 52, 0, 19, 39, '#c98a4a', 3.4); ell(c, 51, 0, 15.5, 34, '#fbf1da', 2.6); ell(c, 51, 0, 7, 14, '#ffc53a', 2.6); star(c, 51, 0, 6, '#d9434f', 5, 0.5, 1.8); shine(c, 'M41-18 Q43-26 48-30', 2.4); for (const a of [-0.9, 0, 0.9]) { line(c, [94, a * 30, 107, a * 40], 5); line(c, [94, a * 30, 107, a * 40], 2.4, '#8f63d8'); } },
  liquidifura: (c, t) => { grip(c, -8); slab(c, -18, -16, 36, 32, 8, '#8f63d8', () => { ell(c, -5, -2, 6, 6, '#ffc53a', 2.4); ticks(c, [-5, -2, -2, -6], INK, 2); box(c, 5, -8, 6, 5, 1, '#d9434f', 1.8); box(c, 5, 2, 6, 5, 1, '#55a05c', 1.8); }); solid(c, 'M17-15 L74-26 L74 26 L17 15Z', '#dff2f8', () => { const s = Math.round(Math.sin(t * 30) * 5); svg(c, `M17-11 L52-17 Q${62 + s}-8 ${56 - s} 2 Q${64 + s} 10 52 20 L17 12Z`, '#8dcf5a', 2); ell(c, 34, -3, 4, 4, '#d9434f', 1.8); ell(c, 44, 7, 3.500, 3.500, '#ffc53a', 1.8); ell(c, 28, 6, 2, 2, '#d8f6b4', 0); }, 3.8, 0, 0); shine(c, 'M24-10 L66-19', 3); ticks(c, [30, 10, 30, 14, 42, 12, 42, 17, 54, 14, 54, 19], '#4a6b7a', 1.8); slab(c, 73, -29, 11, 58, 4, '#ffc53a'); c.save(); c.translate(22, 0); c.rotate(t * 24); svg(c, 'M-2-9 L3 0 L-2 9 L-6 0Z', '#dfe5f0', 2); c.restore(); },
  lancageladeira: (c) => { grip(c, -14); slab(c, -20, -11, 30, 20, 6, DARK); trigger(c, 0); solid(c, 'M6-20 Q6-30 16-30 L86-30 Q92-30 92-22 L92 22 Q92 30 86 30 L16 30 Q6 30 6 20Z', '#cfe6ee', () => ticks(c, [12, 22, 50, 22, 66, 22, 86, 22], '#8fb4c4', 2.4)); line(c, [58, -30, 58, 30], 3.6); slab(c, 47, -18, 6, 20, 2, STEEL, undefined, 2.6); slab(c, 63, -18, 6, 20, 2, STEEL, undefined, 2.6); shine(c, 'M14-23 L48-23', 3); svg(c, 'M22 8 Q14 0 19-5 Q23-8 26-3 Q29-8 33-5 Q38 0 30 8 L26 12Z', '#d9434f', 2.4); box(c, 72, 6, 13, 12, 1, '#ffe48a', 2.2); ticks(c, [75, 10, 82, 10, 75, 14, 80, 14], INK, 1.4); solid(c, 'M91-22 L108-29 L108 29 L91 22Z', '#5fb0d4'); ell(c, 108, 0, 6, 29, '#22384a', 3); spark(c, 109, -8, 8, '#eafaff', 1.8); spark(c, 109, 12, 5, '#eafaff', 1.6); },
  berrante: (c, t) => { solid(c, 'M-8-6 Q28-5 47-26 Q66-48 94-42 L99-2 Q76-13 59 4 Q36 26-8 8Z', '#d9a860', () => { svg(c, 'M-8 6 Q34 14 56-6 Q74-24 100-18 L100 14 L-8 30Z', '#a8743a', 0); ticks(c, [8, 0, 24, -3, 44, -12, 54, -22, 66, -30, 82, -34], '#f4d9a4', 2.6); }); for (const [d, col] of [['M20-4 L27 14', '#d9434f'], ['M38-13 L49 5', '#ffc53a']] as const) { svg(c, d, null, 9); svg(c, d, null, 5, col); } ell(c, 97, -22, 10, 20, '#4a2e1c', 3.4, 0.1); ell(c, 95, -22, 5, 13, '#23140c', 0, 0.1); box(c, -14, -6, 9, 13, 3, STEEL, 2.8); const k = (t * 3) % 1; for (let i = 0; i < 2; i++) { c.beginPath(); c.arc(102, -22, 18 + i * 12 + k * 10, -0.7, 0.7); ink(c, null, 3.4, '#5fb0d4'); } },
  espetao: (c, t) => { slab(c, -16, -7, 28, 14, 5, WOOD, () => ticks(c, [-10, 0, 4, 0], '#7f5226', 1.8)); ell(c, 14, 0, 5, 11, STEEL, 3); slab(c, 14, -3.5, 108, 7, 3, '#dfe5f0', undefined, 3); const food2: [string, string][] = [['#a8562e', '#e08a4a'], ['#d9434f', '#ff9a9a'], ['#6aa856', '#b4e08a'], ['#a8562e', '#e08a4a']]; food2.forEach(([k, h], i) => { slab(c, 26 + i * 20, -15, 17, 30, i === 1 ? 8 : 5, k, () => { ticks(c, [30 + i * 20, -9, 38 + i * 20, -9], h, 2.4); if (i % 3 === 0) ticks(c, [29 + i * 20, 2, 40 + i * 20, -2, 29 + i * 20, 8, 40 + i * 20, 4], '#5d2a12', 2); }); }); const f = Math.round(Math.sin(t * 20) * 5); svg(c, `M104-9 Q112-14 114-${28 + f} Q124-18 134-6 Q138 13 114 13 Q102 6 104-9Z`, '#e8743a', 3.2); svg(c, `M111-3 Q118-8 120-${15 + f} Q129-4 127 4 Q120 10 112 7Z`, '#ffd76a', 0); },
  varal: (c, t) => { stick(c, 92, '#8b94a8', 8, '#ffc53a'); for (const x of [14, 90]) { slab(c, x - 3, -28, 6, 28, 2, STEEL, undefined, 2.8); } const w = Math.sin(t * 5) * 1.5; svg(c, 'M14-25 Q52-19 90-25', null, 3); solid(c, `M20-23 L40-21 L${38 + w} 2 L${31 + w} -2 L${22 + w} 2Z`, '#d9434f', () => ticks(c, [23, -15, 38, -14, 23, -8, 38, -7], '#ffb0a8', 2.4), 2.8, 0, -3); solid(c, `M45-21 L59-21 L${58 + w} -3 L${66 + w} -3 L${65 + w} 4 L${46 + w} 4Z`, '#fbf6ea', () => box(c, 44, -21, 18, 6, 0, '#5fb0d4', 0), 2.8, 0, -3); solid(c, `M67-21 L85-23 L${84 + w} -1 L${68 + w} 0Z`, '#5fb0d4', () => { ell(c, 76, -11, 4, 4, '#ffc53a', 0); }, 2.8, 0, -3); for (const x of [24, 36, 52, 71, 81]) box(c, x - 1.5, -26, 4, 8, 1, WOOD, 1.8); if (Math.sin(t * 25) > 0) svg(c, 'M92-16 L109-7 L99-3 L116 12 L94 4 L103 0Z', '#fff36a', 2.6); },
};

const tierColors: Record<Rarity, [string, string, string]> = {
  common: ['#9b7049', '#d2ad71', '#fff0bd'],
  rare: ['#597c99', '#68c3e6', '#d8f6ff'],
  epic: ['#8055a6', '#db72c7', '#ffe1ff'],
  legendary: ['#a56b26', '#ffd34f', '#fff6a8'],
};
const weaponHash = (id: string) => [...id].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7);
/** Slight per-weapon color shift so same-rarity weapons don't share exact colors. */
const varyColor = (hex: string, s: number): string => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, ((n >> 16) & 255) + ((s & 7) - 3) * 7));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + (((s >> 3) & 7) - 3) * 6));
  const b = Math.max(0, Math.min(255, (n & 255) + (((s >> 6) & 7) - 3) * 8));
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
};

/* ── Rarity-specific melee heads ── */
const meleeCommon = (c: Ctx, v: number, body: string, accent: string, shineCol: string) => {
  // crude improvised blades: bent metal, nails, rough edges
  stick(c, 46 + v * 3, '#a08060', 9 + v % 2, '#8a6a44');
  if (v % 3 === 0) { // bent pipe
    solid(c, 'M38-10 Q52-12 68-8 Q78-4 82 0 Q78 6 68 10 Q52 14 38 12Z', body, () => ticks(c, [45, -4, 72, -6, 48, 4, 70, 6], shineCol, 2)); slab(c, 36, -13, 8, 26, 3, accent);
  } else if (v % 3 === 1) { // plank with nails
    slab(c, 36, -16, 52, 32, 4, '#a08060', () => { for (const [x, y] of [[44, -8], [56, 4], [68, -6], [76, 6]]) { poly(c, [x, y - 6, x + 2, y + 6, x - 2, y + 6], STEEL, 1.8); ell(c, x, y - 7, 3, 2, '#c9d0dc', 1.4); } ticks(c, [40, -10, 82, -10, 42, 10, 80, 10], '#6b4a2a', 2); });
  } else { // rusty cleaver
    solid(c, 'M38-6 L48-18 L88-20 L92-10 L92 14 L48 18 L38 6Z', body, () => { ticks(c, [52, -12, 84, -14, 54, 2, 86, 4, 56, 10, 82, 12], shade(body, -0.2), 2); }); slab(c, 36, -8, 8, 16, 3, accent);
  }
};
const meleeRare = (c: Ctx, v: number, body: string, accent: string, shineCol: string) => {
  // forged steel with engravings, guard, pommel
  stick(c, 48 + v * 2, body, 8, accent);
  slab(c, 32, -10, 10, 20, 4, accent, () => ticks(c, [35, -6, 35, 6], shineCol, 1.6)); // guard
  if (v % 3 === 0) { // longsword with fuller
    solid(c, 'M42-8 L80-12 L100-6 L104 0 L100 6 L80 12 L42 8Z', body, () => { line(c, [48, -2, 92, -4], 2, shineCol); line(c, [48, 2, 92, 4], 2, shineCol); ticks(c, [60, -9, 60, 9, 76, -10, 76, 10], accent, 2); }); shine(c, 'M50-6 L88-9', 2.4);
  } else if (v % 3 === 1) { // war hammer
    slab(c, 50, -24, 40, 48, 8, body, () => { box(c, 56, -18, 28, 36, 4, accent, 2.4); star(c, 70, 0, 10, shineCol, 4, 0.5, 2); ticks(c, [58, -14, 80, -14, 58, 14, 80, 14], shineCol, 1.8); }); bolt(c, 70, -20, 3, shineCol); bolt(c, 70, 20, 3, shineCol);
  } else { // curved scimitar
    solid(c, 'M40-6 Q60-24 90-20 Q104-14 106-2 Q104 4 96 8 Q68 16 42 8Z', body, () => { line(c, [46, -4, 94, -14], 2, shineCol); ticks(c, [56, -10, 56, 2, 72, -16, 72, -4, 88, -16, 88, -6], accent, 2.2); }); shine(c, 'M48-8 Q70-20 90-16', 2.6);
  }
};
const meleeEpic = (c: Ctx, t: number, v: number, body: string, accent: string, shineCol: string) => {
  // crystal-infused, energy veins, glowing runes
  stick(c, 44 + v * 2, '#6a4a8a', 8, accent);
  slab(c, 30, -12, 12, 24, 5, accent, () => { ell(c, 36, 0, 4, 4, shineCol, 0); }); // ornate guard
  if (v % 3 === 0) { // crystal greatsword
    solid(c, 'M42-10 L70-18 L102-14 L110 0 L102 14 L70 18 L42 10Z', body, () => {
      poly(c, [50, -6, 70, -14, 68, 0], shineCol, 1.4); poly(c, [68, 0, 102, -10, 100, 4], accent, 1.4);
      poly(c, [50, 6, 70, 14, 68, 0], shade(body, -0.15), 1.4);
      for (const x of [56, 72, 88]) { const g = Math.sin(t * 4 + x * 0.1) * 0.3 + 0.7; c.globalAlpha = g; ell(c, x, 0, 3, 3, shineCol, 0); c.globalAlpha = 1; }
    }); shine(c, 'M48-8 L96-11', 3, 'rgba(255,255,255,.9)');
  } else if (v % 3 === 1) { // energy maul
    slab(c, 48, -26, 44, 52, 10, body, () => {
      for (let i = 0; i < 3; i++) { const a = Math.sin(t * 5 + i * 2) * 0.4 + 0.6; c.globalAlpha = a; star(c, 60 + i * 10, (i - 1) * 8, 7, shineCol, 5, 0.45, 0); c.globalAlpha = 1; }
      ticks(c, [54, -20, 84, -20, 54, 20, 84, 20], accent, 2.4);
    }); for (const y of [-26, 26]) bolt(c, 70, y, 3.5, shineCol);
    // energy glow
    c.globalAlpha = 0.35; ell(c, 70, 0, 28, 30, shineCol, 0); c.globalAlpha = 1;
  } else { // twin-edge crystal blade
    solid(c, 'M42-4 L58-20 L96-18 L108 0 L96 18 L58 20 L42 4Z', body, () => {
      poly(c, [48, -4, 58, -16, 94, -14, 104, 0], accent, 1.4);
      for (const [x, y] of [[60, -10], [76, -12], [92, -8], [60, 10], [76, 12], [92, 8]]) { const g = Math.sin(t * 3 + x * 0.08 + y * 0.1) * 0.4 + 0.6; c.globalAlpha = g; ell(c, x, y, 2.5, 2.5, shineCol, 0); c.globalAlpha = 1; }
    }); shine(c, 'M50-12 L100-14', 2.8);
  }
};
const meleeLegend = (c: Ctx, t: number, v: number, body: string, accent: string, shineCol: string) => {
  // divine / infernal, ornate filigree, particle aura, gem pommel
  slab(c, -16, -6, 30, 12, 5, '#3a2a1a', () => { // dark grip
    for (const x of [-10, -4, 2, 8]) ticks(c, [x, -4, x, 4], accent, 1.6);
  });
  ell(c, -16, 0, 6, 6, accent, 2.8); ell(c, -16, 0, 3, 3, shineCol, 0); // gem pommel
  // ornate guard with wings
  solid(c, 'M14-18 Q24-26 34-20 L36-8 L36 8 L34 20 Q24 26 14 18Z', accent, () => {
    ticks(c, [18, -14, 30, -16, 18, 14, 30, 16], shineCol, 2); ell(c, 25, 0, 5, 5, shineCol, 0);
  });
  if (v % 3 === 0) { // flame sword
    solid(c, 'M36-8 L64-16 L98-14 L114-4 L118 0 L114 4 L98 14 L64 16 L36 8Z', body, () => {
      // fire veins
      for (let i = 0; i < 5; i++) { const x = 44 + i * 15, fl = Math.sin(t * 6 + i * 1.4) * 3; svg(c, `M${x} ${-6 + fl} Q${x + 7} ${fl} ${x + 14} ${-6 + fl}`, null, 2.4, shineCol); svg(c, `M${x} ${6 - fl} Q${x + 7} ${-fl} ${x + 14} ${6 - fl}`, null, 2.4, shineCol); }
      line(c, [42, 0, 112, 0], 2, accent);
    }); shine(c, 'M42-10 L108-11', 3.2);
    // flame aura
    c.globalAlpha = 0.3; for (let i = 0; i < 4; i++) { const fx = 50 + i * 18, fy = Math.sin(t * 8 + i) * 8 - 18; ell(c, fx, fy, 5 + i % 2 * 3, 7, shineCol, 0); } c.globalAlpha = 1;
  } else if (v % 3 === 1) { // royal war-axe
    solid(c, 'M36-6 L60-6 L60 6 L36 6Z', body, () => line(c, [38, 0, 58, 0], 2.4, shineCol)); // shaft
    solid(c, 'M56-30 Q74-36 86-26 Q96-16 94-2 L60-2Z', body, () => {
      poly(c, [60, -4, 74, -30, 86, -22], accent, 1.4); shine(c, 'M64-18 Q76-28 84-22', 2.4);
    }); // top blade
    solid(c, 'M56 30 Q74 36 86 26 Q96 16 94 2 L60 2Z', body, () => {
      poly(c, [60, 4, 74, 30, 86, 22], accent, 1.4); shine(c, 'M64 18 Q76 28 84 22', 2.4);
    }); // bottom blade
    ell(c, 60, 0, 6, 6, accent, 3); ell(c, 60, 0, 3, 3, shineCol, 0); // center gem
    // golden filigree
    for (const s of [-1, 1]) { svg(c, `M62 ${s * 8} Q70 ${s * 14} 80 ${s * 20}`, null, 2, accent); svg(c, `M66 ${s * 10} Q72 ${s * 16} 78 ${s * 22}`, null, 1.2, shineCol); }
  } else { // ethereal glaive
    solid(c, 'M36-4 L80-4 L80 4 L36 4Z', accent); // long shaft
    solid(c, 'M76-22 L108-24 L120-10 L122 0 L120 10 L108 24 L76 22Z', body, () => {
      poly(c, [80, -18, 108, -20, 118, -6, 80, 0], shineCol, 1.2);
      poly(c, [80, 0, 118, 6, 108, 20, 80, 18], shade(body, -0.18), 1.2);
      for (const [x, y] of [[90, -10], [100, -14], [110, -6], [90, 10], [100, 14], [110, 6]]) { const g = Math.sin(t * 5 + x * 0.1 + y * 0.08) * 0.4 + 0.6; c.globalAlpha = g; ell(c, x, y, 2, 2, shineCol, 0); c.globalAlpha = 1; }
    }); shine(c, 'M82-16 L116-18', 3);
    // ethereal wisps
    c.globalAlpha = 0.25; for (let i = 0; i < 3; i++) { const wx = 86 + i * 14, wy = Math.sin(t * 4 + i * 2.1) * 14; ell(c, wx, wy, 6, 4, shineCol, 0); } c.globalAlpha = 1;
  }
  // particle crown
  c.globalAlpha = 0.6; for (let i = 0; i < 3; i++) { const px = 60 + i * 20, py = Math.sin(t * 6 + i * 2) * 16 - 24; spark(c, px, py, 4 + (i % 2) * 2, shineCol, 1.4); } c.globalAlpha = 1;
};

/* ── Rarity-specific spin heads ── */
const spinCommon = (c: Ctx, t: number, v: number, body: string, accent: string, shineCol: string) => {
  grip(c, -8); slab(c, -17, -11, 38, 22, 6, '#7a6a52', () => bolt(c, 2, 0, 3));
  c.save(); c.translate(58, 0); ell(c, 2, 3, 30, 28, INK, 0); ell(c, 0, 0, 28, 26, body, 2.8);
  c.rotate(t * 5); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); poly(c, [0, -4, 18, -10, 22, -4, 8, 3], accent, 2.2); } ell(c, 0, 0, 7, 7, body, 2.4); c.restore();
};
const spinRare = (c: Ctx, t: number, v: number, body: string, accent: string, shineCol: string) => {
  grip(c, -8); slab(c, -17, -13, 43, 26, 7, body, () => { bolt(c, 2, 0, 4, accent); ticks(c, [-11, -7, 14, -7, -11, 7, 14, 7], shineCol, 2); });
  c.save(); c.translate(64, 0); ell(c, 2, 3, 36, 33, INK, 0); ell(c, 0, 0, 34, 31, accent, 3.2);
  c.rotate(t * (6 + v)); const n = 6 + v % 3; for (let i = 0; i < n; i++) { c.rotate((Math.PI * 2) / n); poly(c, [0, -5, 24, -14, 30, -6, 12, 4], body, 2.6); line(c, [10, -3, 26, -9], 1.8, shineCol); }
  ell(c, 0, 0, 10, 10, body, 3); bolt(c, 0, 0, 4, shineCol); c.restore();
};
const spinEpic = (c: Ctx, t: number, v: number, body: string, accent: string, shineCol: string) => {
  grip(c, -8); slab(c, -17, -14, 44, 28, 8, body, () => { ell(c, 4, 0, 6, 6, shineCol, 0); ticks(c, [-11, -8, 16, -8, -11, 8, 16, 8], accent, 2.4); });
  c.save(); c.translate(66, 0);
  // crystal ring
  c.globalAlpha = 0.25; ell(c, 0, 0, 42, 40, shineCol, 0); c.globalAlpha = 1;
  ell(c, 2, 3, 38, 36, INK, 0); ell(c, 0, 0, 36, 34, accent, 3.4);
  c.rotate(t * (8 + v)); const n = 5 + v % 3; for (let i = 0; i < n; i++) { c.rotate((Math.PI * 2) / n);
    solid(c, 'M0-6 L26-16 L34-8 L14 4Z', body, () => { const g = Math.sin(t * 5 + i * 1.5) * 0.3 + 0.7; c.globalAlpha = g; line(c, [8, -4, 28, -12], 2.4, shineCol); c.globalAlpha = 1; }, 2.4, 0, -2);
  } ell(c, 0, 0, 10, 10, body, 3); ell(c, 0, 0, 5, 5, shineCol, 0);
  for (let i = 0; i < 4; i++) { const a = t * 3 + i * 1.57, r = 20; c.globalAlpha = 0.5; spark(c, Math.cos(a) * r, Math.sin(a) * r, 3, shineCol, 1.2); c.globalAlpha = 1; }
  c.restore();
};
const spinLegend = (c: Ctx, t: number, v: number, body: string, accent: string, shineCol: string) => {
  // ornate grip with gem
  solid(c, `M-8 2 L6 2 L2 23 Q-4 27 -11 22Z`, '#3a2a1a', () => ticks(c, [-7, 9, 3, 10, -8, 14, 2, 15], accent, 1.8));
  ell(c, -1, 24, 4, 4, accent, 2); ell(c, -1, 24, 2, 2, shineCol, 0);
  slab(c, -18, -16, 48, 32, 9, body, () => { for (const [x, y] of [[-10, -10], [8, -10], [-10, 10], [8, 10]]) bolt(c, x, y, 3, accent); ell(c, 6, 0, 7, 7, shineCol, 0); ticks(c, [-14, -4, 20, -4, -14, 4, 20, 4], accent, 2); });
  c.save(); c.translate(68, 0);
  // divine aura
  c.globalAlpha = 0.18; ell(c, 0, 0, 52, 50, shineCol, 0); c.globalAlpha = 0.1; ell(c, 0, 0, 58, 56, accent, 0); c.globalAlpha = 1;
  ell(c, 2, 3, 42, 40, INK, 0); ell(c, 0, 0, 40, 38, accent, 3.6);
  // ornate ring
  c.beginPath(); c.arc(0, 0, 36, 0, 7); ink(c, null, 2, body); c.beginPath(); c.arc(0, 0, 32, 0, 7); ink(c, null, 1.4, shineCol);
  c.rotate(t * (10 + v)); const n = 8 + v % 3; for (let i = 0; i < n; i++) { c.rotate((Math.PI * 2) / n);
    // elaborate blades with filigree
    solid(c, 'M0-7 L22-18 L36-12 L40-4 L16 5Z', body, () => { line(c, [6, -5, 34, -10], 2, shineCol); const g = Math.sin(t * 6 + i * 1.2) * 0.3 + 0.7; c.globalAlpha = g; ell(c, 20, -8, 3, 3, shineCol, 0); c.globalAlpha = 1; }, 2.6, 0, -2);
  } ell(c, 0, 0, 12, 12, body, 3.4); star(c, 0, 0, 8, accent, 6, 0.5, 2); ell(c, 0, 0, 4, 4, shineCol, 0);
  // orbiting particles
  for (let i = 0; i < 5; i++) { const a = t * 2.5 + i * 1.257, r = 44; c.globalAlpha = 0.65; spark(c, Math.cos(a) * r, Math.sin(a) * r, 4, shineCol, 1.6); c.globalAlpha = 1; }
  c.restore();
};

/* ── Rarity-specific boomerang ── */
const boomCommon = (c: Ctx, v: number, body: string, accent: string, shineCol: string) => {
  // crude bent wood
  solid(c, 'M-6 2 Q8-20 32-24 Q46-26 54-16 Q44-18 36-12 Q28-4 22 2 Q36 10 52 6 Q42 20 28 20 Q8 20-6 2Z', body, () => {
    ticks(c, [6, -6, 24, -16, 10, 4, 36, -2, 32, 10, 46, 2], shade(body, -0.2), 2);
  }, 3.2);
};
const boomRare = (c: Ctx, v: number, body: string, accent: string, shineCol: string) => {
  // metal boomerang with engravings
  solid(c, 'M-6 2 Q11-26 39-30 Q54-32 64-20 Q51-23 42-15 Q34-7 26 1 Q44 12 62 8 Q49 25 32 25 Q8 25-6 2Z', body, () => {
    for (let i = 0; i < 4; i++) ticks(c, [2 + i * 7, -5 - i * 2, 23 + i * 5, -19 + i * 3], accent, 3);
    line(c, [0, 0, 36, -22], 1.8, shineCol); line(c, [26, 2, 56, 4], 1.8, shineCol);
  }, 3.6); bolt(c, 30, -14, 2.4, accent); bolt(c, 42, 6, 2.4, accent);
};
const boomEpic = (c: Ctx, t: number, v: number, body: string, accent: string, shineCol: string) => {
  // crystal-tipped boomerang with energy trail
  solid(c, 'M-8 2 Q10-28 42-32 Q58-34 70-22 Q56-26 46-16 Q36-8 28 1 Q48 14 68 8 Q54 28 36 28 Q10 28-8 2Z', body, () => {
    poly(c, [0, -2, 20, -20, 40, -28, 30, -10], shineCol, 1.2);
    poly(c, [28, 2, 48, 8, 60, 4, 42, -4], accent, 1.4);
    for (const [x, y] of [[16, -14], [38, -24], [56, -16], [44, 10]]) { const g = Math.sin(t * 4 + x * 0.1) * 0.3 + 0.7; c.globalAlpha = g; ell(c, x, y, 2.5, 2.5, shineCol, 0); c.globalAlpha = 1; }
  }, 3.8);
  // crystal tips
  solid(c, 'M66-22 L78-28 L74-16Z', shineCol, undefined, 2.4);
  solid(c, 'M-8 0 L-18-6 L-12 8Z', shineCol, undefined, 2.4);
};
const boomLegend = (c: Ctx, t: number, v: number, body: string, accent: string, shineCol: string) => {
  // divine winged boomerang with aura
  c.globalAlpha = 0.15; ell(c, 30, -4, 48, 36, shineCol, 0); c.globalAlpha = 1;
  solid(c, 'M-10 2 Q12-30 46-36 Q64-38 78-24 Q62-28 50-18 Q40-8 30 1 Q52 16 74 10 Q60 32 40 32 Q12 32-10 2Z', body, () => {
    // filigree patterns
    for (let i = 0; i < 6; i++) { const x = 4 + i * 10, y = -4 - i * 3; svg(c, `M${x} ${y} Q${x + 6} ${y - 6} ${x + 12} ${y - 2}`, null, 1.6, shineCol); }
    poly(c, [0, -2, 24, -22, 46, -32, 36, -12], accent, 1.2);
    // gems
    for (const [x, y] of [[20, -16], [44, -28], [64, -18], [50, 8]]) { ell(c, x, y, 3.5, 3.5, accent, 2); ell(c, x, y, 2, 2, shineCol, 0); }
  }, 4);
  // wing extensions
  solid(c, 'M74-24 L90-32 L86-18Z', accent, () => shine(c, 'M78-26 L86-28', 1.6), 2.6);
  solid(c, 'M-10 0 L-24-8 L-16 10Z', accent, () => shine(c, 'M-14-2 L-20-4', 1.6), 2.6);
  // orbiting sparks
  for (let i = 0; i < 4; i++) { const a = t * 3 + i * 1.57, px = 30 + Math.cos(a) * 38, py = -4 + Math.sin(a) * 28; c.globalAlpha = 0.55; spark(c, px, py, 5, shineCol, 1.6); c.globalAlpha = 1; }
};

/* ── Rarity-specific ranged (shot/beam/spread/lob) ── */
const rangedCommon = (c: Ctx, v: number, w: Weapon, body: string, accent: string, shineCol: string) => {
  // improvised guns: pipe + tape + nails
  grip(c, -8); slab(c, -18, -11, 38, 22, 6, '#7a6a52', () => box(c, -8, -6, 18, 12, 3, body, 2));
  if (w.kind === 'lob') {
    // rusty tube launcher
    solid(c, 'M16-10 L52-12 Q62-10 66-4 L84 0 L66 4 Q62 10 52 12 L16 10Z', body, () => ticks(c, [24, -6, 58, -8, 24, 4, 58, 6], shade(body, -0.2), 2));
    slab(c, 14, -14, 6, 28, 2, accent);
  } else {
    const barrel = w.kind === 'beam' ? 60 : w.kind === 'spread' ? 50 : 56;
    solid(c, `M18-8 L${barrel}-6 L${barrel + 14}-10 L${barrel + 14} 10 L${barrel} 6 L18 8Z`, body, () => ticks(c, [24, -4, barrel + 6, -4, 24, 4, barrel + 6, 4], shade(body, -0.2), 2));
    if (w.kind === 'spread') for (let i = 0; i < 3; i++) ell(c, barrel + 10, -4 + i * 4, 2.5, 2.5, accent, 1.4);
    if (w.kind === 'shot') trigger(c, 10);
  }
};
const rangedRare = (c: Ctx, v: number, w: Weapon, body: string, accent: string, shineCol: string) => {
  // mechanical weapons with gears and sights
  grip(c, -8, body); slab(c, -18, -13, 43, 26, 7, accent, () => { box(c, -8, -8, 21, 16, 5, body, 2.4); bolt(c, 13, -7, 2.8, shineCol); bolt(c, 13, 7, 2.8, shineCol); });
  if (w.kind === 'lob') {
    solid(c, 'M18-13 L60-16 Q73-15 80-8 L102 0 L80 8 Q73 15 60 16 L18 13Z', body, () => { ell(c, 45, 0, 10, 10, accent, 2.4); for (const x of [34, 54]) box(c, x, -12, 4, 24, 1, shineCol, 1.6); });
    // sight
    poly(c, [17, -8, 3, -18, 8, -3], accent, 2.8); poly(c, [17, 8, 3, 18, 8, 3], accent, 2.8);
  } else {
    const barrel = w.kind === 'beam' ? 77 : w.kind === 'spread' ? 60 : 68;
    solid(c, `M20-10 L${barrel}-8 L${barrel + 21}-13 L${barrel + 21} 13 L${barrel} 8 L20 10Z`, body, () => {
      if (w.kind === 'beam') { for (let i = 0; i < 3; i++) slab(c, 36 + i * 15, -12, 7, 24, 3, accent, undefined, 2); ell(c, barrel + 18, 0, 7, 11, shineCol, 2); }
      else if (w.kind === 'spread') { for (let i = 0; i < 3; i++) ell(c, barrel + 15, -6 + i * 6, 3.5, 3.5, accent, 1.6); }
      else { ticks(c, [29, -5, barrel + 9, -5, 29, 5, barrel + 9, 5], accent, 2.4); bolt(c, 49, 0, 3, shineCol); }
    });
    if (w.kind === 'shot') trigger(c, 12);
    // scope
    slab(c, 38, -22, 18, 8, 3, accent, () => ell(c, 47, -18, 3, 3, shineCol, 0));
  }
};
const rangedEpic = (c: Ctx, t: number, v: number, w: Weapon, body: string, accent: string, shineCol: string) => {
  // energy-infused weapons with crystal chambers
  grip(c, -8, body);
  slab(c, -18, -14, 46, 28, 8, accent, () => {
    box(c, -8, -9, 24, 18, 5, body, 2.4);
    // energy core
    const g = Math.sin(t * 5) * 0.3 + 0.7; c.globalAlpha = g; ell(c, 4, 0, 6, 6, shineCol, 0); c.globalAlpha = 1;
    bolt(c, 15, -8, 3, shineCol); bolt(c, 15, 8, 3, shineCol);
  });
  if (w.kind === 'lob') {
    solid(c, 'M20-15 L64-18 Q78-16 86-8 L108 0 L86 8 Q78 16 64 18 L20 15Z', body, () => {
      // crystal chamber
      ell(c, 50, 0, 12, 12, accent, 2.6);
      const g = Math.sin(t * 4) * 0.3 + 0.7; c.globalAlpha = g; ell(c, 50, 0, 7, 7, shineCol, 0); c.globalAlpha = 1;
      for (const x of [36, 64]) box(c, x, -14, 5, 28, 1, shineCol, 1.8);
      ticks(c, [74, -10, 98, -6, 74, 10, 98, 6], accent, 2);
    });
    // energy fins
    poly(c, [18, -10, 4, -22, 10, -4], accent, 2.6); poly(c, [18, 10, 4, 22, 10, 4], accent, 2.6);
    c.globalAlpha = 0.3; ell(c, 108, 0, 8, 10, shineCol, 0); c.globalAlpha = 1;
  } else {
    const barrel = w.kind === 'beam' ? 82 : w.kind === 'spread' ? 66 : 74;
    solid(c, `M22-12 L${barrel}-10 L${barrel + 24}-15 L${barrel + 24} 15 L${barrel} 10 L22 12Z`, body, () => {
      if (w.kind === 'beam') {
        for (let i = 0; i < 3; i++) { slab(c, 40 + i * 16, -14, 8, 28, 3, accent, undefined, 2); const g = Math.sin(t * 5 + i) * 0.3 + 0.7; c.globalAlpha = g; ell(c, 44 + i * 16, 0, 3, 10, shineCol, 0); c.globalAlpha = 1; }
        ell(c, barrel + 20, 0, 8, 13, shineCol, 2.4);
      } else if (w.kind === 'spread') {
        for (let i = 0; i < 4; i++) { ell(c, barrel + 16, -8 + i * 5, 4, 4, accent, 1.8); const g = Math.sin(t * 4 + i) * 0.2 + 0.8; c.globalAlpha = g; ell(c, barrel + 16, -8 + i * 5, 2, 2, shineCol, 0); c.globalAlpha = 1; }
      } else {
        ticks(c, [32, -6, barrel + 12, -6, 32, 6, barrel + 12, 6], accent, 2.6);
        const g = Math.sin(t * 5) * 0.3 + 0.7; c.globalAlpha = g; ell(c, 54, 0, 5, 5, shineCol, 0); c.globalAlpha = 1;
      }
    });
    if (w.kind === 'shot') trigger(c, 14);
    // crystal scope
    solid(c, 'M42-24 L62-28 L64-16 L44-14Z', accent, () => { ell(c, 53, -22, 4, 4, shineCol, 0); });
  }
};
const rangedLegend = (c: Ctx, t: number, v: number, w: Weapon, body: string, accent: string, shineCol: string) => {
  // divine / infernal weapons with auras and ornate filigree
  // ornate grip
  solid(c, `M-8 2 L8 2 L4 24 Q-2 28 -10 23Z`, '#3a2a1a', () => ticks(c, [-6, 9, 5, 10, -7, 15, 4, 16], accent, 1.8));
  ell(c, -1, 25, 4, 4, accent, 2); ell(c, -1, 25, 2, 2, shineCol, 0);
  slab(c, -20, -16, 50, 32, 9, body, () => {
    box(c, -10, -10, 26, 20, 6, accent, 2.6);
    // central gem
    ell(c, 3, 0, 7, 7, shineCol, 0); star(c, 3, 0, 5, accent, 5, 0.4, 0);
    for (const [x, y] of [[-14, -10], [18, -10], [-14, 10], [18, 10]]) bolt(c, x, y, 3.5, shineCol);
  });
  if (w.kind === 'lob') {
    // ornate launcher with divine energy
    solid(c, 'M24-17 L68-20 Q84-18 92-10 L116 0 L92 10 Q84 18 68 20 L24 17Z', body, () => {
      // energy runes
      for (let i = 0; i < 4; i++) { const x = 36 + i * 18, g = Math.sin(t * 5 + i * 1.4) * 0.35 + 0.65; c.globalAlpha = g; star(c, x, 0, 5, shineCol, 4, 0.4, 0); c.globalAlpha = 1; }
      ell(c, 56, 0, 13, 13, accent, 2.8); ell(c, 56, 0, 8, 8, shineCol, 0);
      for (const x of [38, 74]) box(c, x, -16, 5, 32, 1, shineCol, 1.8);
    });
    // divine wings
    solid(c, 'M20, -12 Q8-28 14-6Z', accent, undefined, 2.6); solid(c, 'M20 12 Q8 28 14 6Z', accent, undefined, 2.6);
    // aura
    c.globalAlpha = 0.2; ell(c, 116, 0, 12, 14, shineCol, 0); c.globalAlpha = 1;
  } else {
    const barrel = w.kind === 'beam' ? 88 : w.kind === 'spread' ? 72 : 80;
    // main barrel with filigree
    solid(c, `M24-14 L${barrel}-12 L${barrel + 28}-17 L${barrel + 28} 17 L${barrel} 12 L24 14Z`, body, () => {
      // ornate line work
      svg(c, `M28-8 Q${barrel / 2 + 14}-14 ${barrel + 20}-10`, null, 1.8, shineCol);
      svg(c, `M28 8 Q${barrel / 2 + 14} 14 ${barrel + 20} 10`, null, 1.8, shineCol);
      if (w.kind === 'beam') {
        for (let i = 0; i < 4; i++) { slab(c, 42 + i * 16, -16, 9, 32, 4, accent, undefined, 2.2); const g = Math.sin(t * 6 + i * 1.2) * 0.35 + 0.65; c.globalAlpha = g; ell(c, 46 + i * 16, 0, 4, 12, shineCol, 0); c.globalAlpha = 1; }
        ell(c, barrel + 24, 0, 10, 15, shineCol, 2.6); c.globalAlpha = 0.4; ell(c, barrel + 24, 0, 14, 20, shineCol, 0); c.globalAlpha = 1;
      } else if (w.kind === 'spread') {
        for (let i = 0; i < 5; i++) { ell(c, barrel + 18, -10 + i * 5, 4.5, 4.5, accent, 2); const g = Math.sin(t * 4 + i * 1.1) * 0.3 + 0.7; c.globalAlpha = g; ell(c, barrel + 18, -10 + i * 5, 2.5, 2.5, shineCol, 0); c.globalAlpha = 1; }
      } else {
        ticks(c, [34, -8, barrel + 16, -8, 34, 8, barrel + 16, 8], accent, 2.8);
        for (const x of [52, 70]) { const g = Math.sin(t * 5 + x * 0.1) * 0.3 + 0.7; c.globalAlpha = g; ell(c, x, 0, 4, 4, shineCol, 0); c.globalAlpha = 1; }
      }
    });
    if (w.kind === 'shot') trigger(c, 16);
    // divine scope with gem
    solid(c, 'M46-28 L70-34 L72-18 L48-16Z', accent, () => { ell(c, 59, -26, 5, 5, shineCol, 0); star(c, 59, -26, 3.5, accent, 4, 0.4, 0); });
  }
  // particle aura
  c.globalAlpha = 0.5; for (let i = 0; i < 4; i++) { const a = t * 3 + i * 1.57, px = 60 + Math.cos(a) * 36, py = Math.sin(a) * 24; spark(c, px, py, 5 + (i % 2) * 2, shineCol, 1.6); } c.globalAlpha = 1;
};

function generatedWeapon(c: Ctx, t: number, w: Weapon) {
  const baseCols = tierColors[w.rarity], seed = weaponHash(w.id), v = seed % 7;
  // Per-weapon unique colors from hash
  const body = varyColor(baseCols[0], seed >> 2);
  const accent = varyColor(baseCols[1], seed >> 5);
  const shineCol = baseCols[2];
  // Per-weapon proportion variation
  const sx = 0.94 + ((seed >> 8) & 7) / 55;
  const sy = 0.94 + ((seed >> 11) & 7) / 55;

  c.save();
  c.rotate(Math.sin(t * 5 + v) * 1.2 * 0.008);
  c.scale(sx, sy);
  const r = w.rarity;

  if (w.kind === 'melee') {
    if (r === 'common') meleeCommon(c, v, body, accent, shineCol);
    else if (r === 'rare') meleeRare(c, v, body, accent, shineCol);
    else if (r === 'epic') meleeEpic(c, t, v, body, accent, shineCol);
    else meleeLegend(c, t, v, body, accent, shineCol);
  } else if (w.kind === 'spin') {
    if (r === 'common') spinCommon(c, t, v, body, accent, shineCol);
    else if (r === 'rare') spinRare(c, t, v, body, accent, shineCol);
    else if (r === 'epic') spinEpic(c, t, v, body, accent, shineCol);
    else spinLegend(c, t, v, body, accent, shineCol);
  } else if (w.kind === 'boomerang') {
    if (r === 'common') boomCommon(c, v, body, accent, shineCol);
    else if (r === 'rare') boomRare(c, v, body, accent, shineCol);
    else if (r === 'epic') boomEpic(c, t, v, body, accent, shineCol);
    else boomLegend(c, t, v, body, accent, shineCol);
  } else {
    if (r === 'common') rangedCommon(c, v, w, body, accent, shineCol);
    else if (r === 'rare') rangedRare(c, v, w, body, accent, shineCol);
    else if (r === 'epic') rangedEpic(c, t, v, w, body, accent, shineCol);
    else rangedLegend(c, t, v, w, body, accent, shineCol);
  }

  // Per-weapon decorative marks (seed-driven)
  const dec = (seed >> 14) & 7;
  if (dec < 2) slab(c, 50 + v * 2, v % 2 ? -14 : 8, 7, 13, 2, accent, undefined, 2.4);
  else if (dec < 4) { bolt(c, 55, -11, 2.6, shineCol); bolt(c, 65, 9, 2.6, shineCol); }
  else if (dec < 6) shine(c, `M${46 + v * 3}-${10 + v} L${66 + v * 3}-${12 + v}`, 2.6);
  else { for (const [ox, oy] of [[54, -6], [68, 4]] as const) ell(c, ox, oy, 2.5, 2.5, shineCol, 0); }

  // rarity-specific accent bolts
  if (r === 'common') { bolt(c, 24, v % 2 ? -5 : 5, 2, shineCol); }
  else if (r === 'rare') { for (let i = 0; i < 2; i++) bolt(c, 24 + i * 16, i % 2 ? -7 : 7, 2.4, shineCol); }
  else if (r === 'epic') {
    for (let i = 0; i < 3; i++) bolt(c, 22 + i * 14, i % 2 ? -8 : 8, 2.6, shineCol);
    c.globalAlpha = 0.65; spark(c, 88 + v, -20 - (v % 3) * 4, 5 + v % 2, shineCol, 1.8); c.globalAlpha = 1;
  } else {
    for (let i = 0; i < 4; i++) bolt(c, 20 + i * 12, i % 2 ? -9 : 9, 2.8, shineCol);
    c.globalAlpha = 0.75; spark(c, 92 + v, -22 - (v % 3) * 4, 6 + v % 3, shineCol, 2); spark(c, 85 - v, 20 + (v % 2) * 3, 5 + v % 2, shineCol, 1.6); c.globalAlpha = 1;
  }

  c.restore();
}
// ---------- Armas lendárias especiais (nível 120+) com efeitos extraordinários ----------
weapons.cetro_apocalipse = (c, t) => {
  // Cetro do Apocalipse — feixe de fogo divino
  const glow = 0.5 + Math.sin(t * 3) * 0.3;
  // grip
  solid(c, 'M-10 3 L10 3 L6 28 Q0 34 -8 27Z', '#2a1a0e', () => { ticks(c, [-5, 10, 7, 11, -6, 18, 6, 19], '#ff6020', 2); });
  ell(c, 0, 30, 5, 5, '#ff4020', 2.4); ell(c, 0, 30, 2.5, 2.5, '#ffe060', 0);
  // main body — ornate dark metal with fire runes
  slab(c, -18, -20, 50, 40, 10, '#1a1222', () => {
    box(c, -8, -14, 30, 28, 7, '#3a1830', 2.8);
    for (let i = 0; i < 3; i++) { const g = Math.sin(t * 5 + i * 2.1) * 0.4 + 0.6; c.globalAlpha = g; ell(c, 7 + i * 6, -8 + i * 8, 3.5, 3.5, '#ff5020', 0); c.globalAlpha = 1; }
  });
  // central fire gem
  c.globalAlpha = glow; ell(c, 7, 0, 10, 10, '#ff3010', 0); c.globalAlpha = 1;
  ell(c, 7, 0, 7, 7, '#ff6830', 3); star(c, 7, 0, 6, '#ffe060', 6, 0.35, 0);
  // beam emitter with divine energy
  solid(c, 'M28-16 L100-14 Q118-10 124 0 Q118 10 100 14 L28 16Z', '#2a1222', () => {
    for (let i = 0; i < 5; i++) { slab(c, 38 + i * 15, -18, 8, 36, 3, '#5a1830', undefined, 2); const g = Math.sin(t * 6 + i * 1.3) * 0.4 + 0.6; c.globalAlpha = g; ell(c, 42 + i * 15, 0, 4, 14, '#ff4020', 0); c.globalAlpha = 1; }
    svg(c, 'M34-10 Q70-18 112-8', null, 2, '#ff8040'); svg(c, 'M34 10 Q70 18 112 8', null, 2, '#ff8040');
  });
  // divine mouth glow
  c.globalAlpha = 0.6 + Math.sin(t * 4) * 0.3; ell(c, 124, 0, 14, 18, '#ff3010', 0); c.globalAlpha = 0.3; ell(c, 124, 0, 20, 26, '#ff6020', 0); c.globalAlpha = 1;
  // orbiting fire particles
  for (let i = 0; i < 6; i++) { const a = t * 2.5 + i * 1.047, px = 65 + Math.cos(a) * 42, py = Math.sin(a) * 28; c.globalAlpha = 0.6 + Math.sin(t * 4 + i) * 0.3; spark(c, px, py, 5 + (i % 3), '#ff5020', 2); c.globalAlpha = 1; }
  // smoke trail
  for (let i = 0; i < 4; i++) { const age = (t * 1.5 + i * 0.8) % 3.2, px = 110 + age * 12, py = -10 + Math.sin(t * 2 + i * 1.5) * 8 - age * 6; c.globalAlpha = Math.max(0, 0.35 - age * 0.11); ell(c, px, py, 6 + age * 3, 5 + age * 2, '#ff8040', 0); c.globalAlpha = 1; }
};

weapons.martelo_trovao = (c, t) => {
  // Martelo do Trovão Eterno — melee com AoE elétrico
  const pulse = 0.5 + Math.sin(t * 4) * 0.3;
  // handle with lightning engravings
  stick(c, 56, '#3a3050');
  box(c, -12, -7, 20, 14, 2, '#6040a0', 2.6);
  // lightning bolts on handle
  for (const y of [-3, 3]) { c.globalAlpha = pulse; svg(c, `M4 ${y} L12 ${y - 2} L8 ${y} L16 ${y + 2}`, null, 1.8, '#c0a0ff'); c.globalAlpha = 1; }
  // massive hammer head
  solid(c, 'M44-28 L102-32 Q118-30 120-18 L120 18 Q118 30 102 32 L44 28Z', '#4a3860', () => {
    // electric crystal veins
    box(c, 50, -22, 60, 44, 8, '#5a4878', 2.8);
    for (let i = 0; i < 4; i++) { const g = Math.sin(t * 7 + i * 1.6) * 0.4 + 0.6; c.globalAlpha = g; ell(c, 60 + i * 13, 0, 5, 18, '#a080ff', 0); c.globalAlpha = 1; }
    // central thunder crystal
    star(c, 80, 0, 10, '#c0a0ff', 6, 0.4, 0);
    ell(c, 80, 0, 6, 6, '#fff', 0);
  });
  // impact faces glow
  c.globalAlpha = pulse * 0.7; ell(c, 44, 0, 6, 28, '#a080ff', 0); ell(c, 120, 0, 6, 28, '#a080ff', 0); c.globalAlpha = 1;
  // electric arcs around head
  for (let i = 0; i < 5; i++) {
    const a = t * 3 + i * 1.257, px = 82 + Math.cos(a) * 46, py = Math.sin(a) * 38;
    c.globalAlpha = 0.5 + Math.sin(t * 5 + i * 1.3) * 0.4;
    const lx = px + Math.cos(a + 0.5) * 8, ly = py + Math.sin(a + 0.5) * 8;
    svg(c, `M${px} ${py} L${(px + lx) / 2 + Math.sin(t * 8 + i) * 4} ${(py + ly) / 2} L${lx} ${ly}`, null, 2.2, '#c0a0ff');
    spark(c, px, py, 4, '#d0b0ff', 1.6);
    c.globalAlpha = 1;
  }
  // bright sparkle at top
  c.globalAlpha = 0.4 + Math.sin(t * 3.5) * 0.3; star(c, 80, -32, 7, '#fff', 4, 0.5, t * 1.5); c.globalAlpha = 1;
};

weapons.furia_estrelas = (c, t) => {
  // Fúria das Estrelas — spread de gelo cósmico
  const shimmer = 0.5 + Math.sin(t * 2.5) * 0.3;
  // crystalline grip
  solid(c, 'M-8 2 L10 2 L6 26 Q0 30 -6 25Z', '#1a2a3a', () => { ticks(c, [-4, 8, 7, 9, -5, 16, 6, 17], '#40a0d0', 2); });
  ell(c, 1, 27, 4, 4, '#60d0ff', 2.4);
  // main body — icy crystal housing
  slab(c, -16, -16, 44, 32, 8, '#1a2840', () => {
    box(c, -8, -10, 28, 20, 5, '#203450', 2.6);
    // ice crystals inside
    for (let i = 0; i < 3; i++) { c.globalAlpha = 0.5 + Math.sin(t * 3 + i * 2) * 0.3; star(c, 2 + i * 8, -4 + i * 4, 4, '#80e0ff', 4, 0.4, t * 0.5 + i); c.globalAlpha = 1; }
  });
  // central frost gem
  ell(c, 6, 0, 8, 8, '#40c0ff', 3); c.globalAlpha = shimmer; ell(c, 6, 0, 12, 12, '#80e0ff', 0); c.globalAlpha = 1;
  star(c, 6, 0, 6, '#fff', 6, 0.35, t * 0.8);
  // spread barrels — 5 crystalline tubes fanning out
  const angles = [-0.35, -0.17, 0, 0.17, 0.35];
  for (const a of angles) {
    c.save(); c.rotate(a);
    slab(c, 24, -6, 72, 12, 4, '#1a2840', () => {
      svg(c, 'M30-3 Q54-5 88-2', null, 1.6, '#60d0ff'); svg(c, 'M30 3 Q54 5 88 2', null, 1.6, '#60d0ff');
      const g = Math.sin(t * 5 + a * 10) * 0.35 + 0.65; c.globalAlpha = g; ell(c, 56, 0, 3, 8, '#80e0ff', 0); c.globalAlpha = 1;
    });
    // muzzle glow
    c.globalAlpha = 0.4 + Math.sin(t * 4 + a * 8) * 0.3; ell(c, 96, 0, 6, 8, '#60d0ff', 0); c.globalAlpha = 1;
    c.restore();
  }
  // orbiting ice crystals
  for (let i = 0; i < 7; i++) { const a = t * 1.8 + i * 0.898, px = 56 + Math.cos(a) * 40, py = Math.sin(a) * 30; c.globalAlpha = 0.4 + Math.sin(t * 3 + i) * 0.3; star(c, px, py, 4 + (i % 2) * 2, '#80e0ff', 4, 0.5, a); c.globalAlpha = 1; }
  // frost sparkle aura
  for (let i = 0; i < 4; i++) { const age = (t * 1.2 + i * 0.9) % 2.8, px = 70 + Math.cos(t + i * 1.5) * 20, py = -20 + Math.sin(t * 1.5 + i) * 15 - age * 5; c.globalAlpha = Math.max(0, 0.4 - age * 0.14); ell(c, px, py, 4 + age * 2, 3 + age * 1.5, '#a0e8ff', 0); c.globalAlpha = 1; }
};

for (const w of catalog.weapons) if (!weapons[w.id]) weapons[w.id] = (c, t) => generatedWeapon(c, t, w);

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
