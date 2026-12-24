import { C, Ctx, INK, begin, box, ell, eye as rawEye, glove, limb, line, p2, poly, shade, shadow, spark, svg, ticks } from './pen';

/** Moradores que dão as missões. Pés em (0,0). */
export const NPC: Record<string, { name: string; color: string }> = {
  marmita: { name: 'Dona Marmita', color: C.manga }, parafuso: { name: 'Seu Parafuso', color: C.ceu }, linha: { name: 'Tia Linha', color: C.chiclete }, bipe: { name: 'Bipe', color: C.menta },
};
/** Corpo com sombra própria do lado esquerdo, igual aos heróis. */
const body = (c: Ctx, d: string, col: string, inside?: () => void, k = 0.13) => { svg(c, d, col); c.save(); c.clip(p2(d)); inside?.(); c.fillStyle = `rgba(20,16,50,${k})`; c.fillRect(-60, -170, 40, 200); c.restore(); svg(c, d, null); };
const blinkAt = (t: number, k = 0) => Math.max(0, Math.sin(t * 0.9 + k) - 0.97) * 33;
const feet = (c: Ctx, leg: string, boot: string, sole = '#fff') => { for (const x of [-14, 13]) { limb(c, x, -28, x, -18, x, -12, leg, 10); c.save(); c.translate(x, 0); svg(c, 'M-9-15 Q-9-18-6-18 L5-18 Q8-18 7.500-13 L8-10 Q19-10 20-3 Q20.500 2.500 16 2.500 L-8 2.500 Q-12 2.500-11-3Z', boot, 3.8); svg(c, 'M-10-1.500 L19-1.500 M11-9 Q14-7 14-4', null, 1.8, sole); svg(c, 'M-8-12 L6-12', null, 1.8); c.restore(); } };

export function drawNpc(c: Ctx, id: string, t: number, talk = false) {
  begin(c); const b = Math.sin(t * 2.2) * 1.6, m = talk ? Math.abs(Math.sin(t * 14)) * 7 : 0, bl = blinkAt(t, id.length), lx = 0.25 + Math.sin(t * 0.5) * 0.2; shadow(c, 44);
  const eye = (x: number, y: number, r: number, lid = 0, col = '#fff') => rawEye(c, x, y, r, lx, 0.05, lid, col, bl);
  if (id === 'marmita') {
    const skin = '#a8643a', hair = '#2a2433', dress = '#d9434f'; feet(c, skin, '#f4efe2', '#c9bda6'); c.save(); c.translate(0, b);
    limb(c, -32, -62, -58, -52, -48, -32, skin, 11); limb(c, -30, -64, -44, -62, -52, -52, dress, 13); glove(c, -47, -29, 2.7);
    body(c, 'M-39-62 Q-47-19 0-18 Q47-19 40-62 Q36-74 0-74 Q-36-74-39-62Z', dress, () => { for (let y = -66; y < -18; y += 12) for (let x = -44 + ((y / 12) % 2 ? 7 : 0); x < 48; x += 14) ell(c, x, y, 2.2, 2.2, '#ffd9c9', 0); });
    svg(c, 'M-24-60 Q0-54 28-60 L33-24 Q22-14 0-14 Q-24-14-30-24Z', '#fbf6ea', 3.6); svg(c, 'M-31-22 q5 7 10 1 q5 7 10 1 q5 7 10 1 q5 7 11 1 q5 6 11 0 q5 5 10-3', null, 2.2); box(c, -9, -44, 25, 16, 4, '#fbf6ea', 2.6); svg(c, 'M-24-60 Q-18-72-16-80 M28-60 Q24-72 22-80', null, 5.5); svg(c, 'M-24-60 Q-18-72-16-80 M28-60 Q24-72 22-80', null, 2.6, '#fbf6ea'); svg(c, 'M-4-39 q3 -5 6 0 q3 -5 6 0 q0 5 -6 9 q-6 -4 -6 -9Z', '#ffb52e', 1.8);
    body(c, 'M-34-84 Q-38-122 2-122 Q42-122 38-84 Q32-60 2-60 Q-28-60-34-84Z', skin); ell(c, -15, -68, 6, 3.5, '#c9784a', 0); ell(c, 27, -68, 5, 3.5, '#c9784a', 0);
    svg(c, 'M-37-84 Q-46-126-10-128 Q-10-146 9-146 Q28-145 25-127 Q48-116 41-84 Q36-104 12-107 Q-22-108-37-84Z', hair, 3.4); svg(c, 'M-28-110 Q-14-121 2-121 M-2-136 Q8-142 17-136 M20-119 Q31-114 34-104', null, 2, '#6a5f80'); svg(c, 'M-34-117 Q0-134 38-114 L36-105 Q0-124-33-108Z', '#ffb52e', 3); ticks(c, [-20, -119, -18, -112, 0, -125, 0, -117, 20, -121, 19, -113]); ell(c, -36, -76, 3.6, 4.4, '#ffd76a', 2.6);
    eye(-6, -85, 10.5, 0.25, shade(skin, -0.2)); eye(18, -85, 10.5, 0.25, shade(skin, -0.2)); ticks(c, [-17, -91, -21, -94, 29, -91, 33, -94], INK, 2.2); svg(c, `M-7-70 Q7-${64 - m} 21-70 Q18-${57 - m} 7-${57 - m} Q-5-${57 - m}-7-70Z`, '#3a1420', 3); svg(c, 'M-5-69 Q7-65 19-69 L17-66 Q7-62-3-66Z', '#fff', 0);
    limb(c, 34, -62, 56, -62, 56, -82, skin, 11); limb(c, 32, -64, 44, -64, 52, -68, dress, 13); c.save(); c.translate(56, -86); c.rotate(-0.4 + Math.sin(t * 3) * 0.1); box(c, -4, -46, 8, 48, 3, '#c98a4a', 3.4); ell(c, 0, -54, 12, 14, '#c98a4a'); ell(c, 2, -54, 7, 9, '#a86a34', 0); c.restore(); glove(c, 57, -84, 0.2); c.restore();
  } else if (id === 'parafuso') {
    const steel = '#b8c0cf', ov = '#4a78c4'; feet(c, ov, '#c9692e', '#ffe0b0'); c.save(); c.translate(0, b);
    limb(c, -20, -62, -48, -50, -40, -30, steel, 10); glove(c, -39, -27, 2.8);
    body(c, 'M-24-84 L24-84 L27-26 Q26-18 16-18 L-16-18 Q-26-18-27-26Z', steel, () => { for (let i = 0; i < 4; i++) { line(c, [-30, -78 + i * 9, 30, -84 + i * 9], 2.8); line(c, [-30, -75 + i * 9, 30, -81 + i * 9], 2.4, '#e4e9f2'); } }); body(c, 'M-26-46 L26-46 L28-26 Q26-18 16-18 L-16-18 Q-26-18-28-26Z', ov); svg(c, 'M-20-46 L-16-74 M20-46 L16-74', null, 7); svg(c, 'M-20-46 L-16-74 M20-46 L16-74', null, 4, ov); ell(c, -19, -44, 3, 3, '#ffd76a', 2); ell(c, 19, -44, 3, 3, '#ffd76a', 2); box(c, -8, -40, 18, 13, 3, shade(ov, 0.18), 2.4); ticks(c, [-4, -42, -4, -36, 0, -43, 0, -36]); 
    body(c, 'M-43-94 L-31-129 L31-129 L43-94 L31-82 L-31-82Z', '#d6dce8'); svg(c, 'M-32-126 L-40-95 M-24-122 L28-122', null, 2.6, '#fff'); box(c, -17, -136, 34, 11, 3, '#8b94a8', 3); box(c, -15, -132, 30, 4, 1, INK, 0); ticks(c, [30, -98, 36, -94, 27, -94, 32, -90]);
    eye(-7, -107, 11.5, 0.15, '#aab4c6'); eye(18, -107, 11.5, 0.15, '#aab4c6'); svg(c, 'M-20-121 Q-9-126 3-120 M10-120 Q20-126 31-119', null, 5.5); svg(c, `M6-95 Q-14-102-25-89 Q-8-${83 - m} 6-89 Q20-${83 - m} 37-89 Q26-102 6-95Z`, '#e08a3a', 3.6); svg(c, 'M-16-91 Q-8-94 0-92 M12-92 Q20-94 28-91', null, 1.8, '#ffcf8a'); if (m > 2) ell(c, 6, -84, 5, m * 0.6, '#3a1420', 2.4);
    limb(c, 20, -62, 48, -60, 50, -80, steel, 10); c.save(); c.translate(50, -84); c.rotate(0.3 + Math.sin(t * 3.4) * 0.12); svg(c, 'M-5 8 L-5-30 Q-16-38-12-50 L-4-42 L4-42 L12-50 Q16-38 5-30 L5 8Z', '#c4434c', 3.6); svg(c, 'M-2 4 L-2-28', null, 2, '#f09aa0'); c.restore(); glove(c, 50, -82, 0.1); c.restore();
  } else if (id === 'linha') {
    const skin = '#b295e0', wool = '#e07fae'; feet(c, skin, '#c4434c', '#ffb3b8'); c.save(); c.translate(0, b);
    limb(c, -30, -64, -56, -70, -52, -92, skin, 11); limb(c, -30, -64, -46, -66, -54, -76, wool, 13); glove(c, -52, -94, -0.2);
    body(c, 'M-35-22 Q-42-70-25-90 L25-90 Q42-70 35-22Z', wool, () => { for (let y = -88; y < -18; y += 8) for (let x = -44; x < 46; x += 9) ticks(c, [x, y, x + 4.5, y + 4, x + 4.5, y + 4, x + 9, y], shade(wool, -0.22), 1.8); }); body(c, 'M-37-30 Q0-22 37-30 L36-18 Q0-10-36-18Z', '#e8b04c'); ticks(c, [-28, -26, -28, -17, -16, -23, -16, -14, -4, -22, -4, -13, 8, -22, 8, -13, 20, -23, 20, -14, 30, -26, 30, -17], '#a8742a'); ell(c, 0, -62, 4, 4, '#f4efe2', 2.4); ell(c, 0, -46, 4, 4, '#f4efe2', 2.4);
    body(c, 'M-34-94 Q-37-136 2-136 Q41-136 37-94 Q28-82 2-82 Q-26-82-34-94Z', skin); ell(c, -20, -92, 6, 3.5, '#d98ac0', 0); ell(c, 29, -92, 5, 3.5, '#d98ac0', 0);
    svg(c, 'M-37-104 Q-48-148-14-148 Q-6-162 14-155 Q44-154 40-106 Q26-128-2-125 Q-28-124-37-104Z', '#eef0f6', 3.6); svg(c, 'M-30-120 Q-26-138-10-140 M0-148 Q12-152 20-144 M24-136 Q34-130 35-118', null, 2.2, '#b4bcd0'); ell(c, 4, -158, 13, 11, '#eef0f6', 3.6); svg(c, 'M-3-160 Q4-166 11-160', null, 2, '#b4bcd0'); line(c, [-14, -168, 24, -150], 5); line(c, [-14, -168, 24, -150], 2.4, '#e8b04c');
    ell(c, -6, -107, 14.5, 13.5, '#dcecf4', 4.4); ell(c, 21, -107, 14.5, 13.5, '#dcecf4', 4.4); line(c, [7, -108, 8, -108], 4); rawEye(c, -6, -107, 8, lx, 0.05, 0.2, shade(skin, -0.2), bl); rawEye(c, 21, -107, 8, lx, 0.05, 0.2, shade(skin, -0.2), bl); svg(c, `M0-92 Q8-${86 - m} 18-92`, null, 4); if (m > 2) ell(c, 9, -88, 5, m * 0.6, '#3a1420', 2.4);
    limb(c, 30, -64, 54, -56, 54, -72, skin, 11); limb(c, 30, -64, 42, -62, 50, -62, wool, 13); c.save(); c.translate(54, -76); c.rotate(0.5); line(c, [0, 8, 0, -44], 6); line(c, [0, 8, 0, -44], 3, '#eef1f6'); c.restore(); svg(c, 'M74-114 Q94-94 72-62 Q58-42 82-30', null, 3, '#c4434c'); glove(c, 54, -74, 0.2); c.restore();
  } else {
    const sh = '#6fbfae'; c.save(); c.translate(0, b - 4); for (const x of [-17, 17]) { ell(c, x, -5 - b, 14, 13, '#2a2d3e', 3); ell(c, x, -5 - b, 6, 6, '#8b94a8', 2.4); ticks(c, [x - 11, -5 - b, x - 8, -5 - b, x + 8, -5 - b, x + 11, -5 - b], '#7d86b4'); }
    limb(c, -32, -56, -56, -42, -47, -28, '#8b94a8', 7); glove(c, -47, -25, 2.8, '#e08a3a');
    body(c, 'M-37-66 Q-37-79-24-79 L24-79 Q37-79 37-66 L35-28 Q34-16 22-16 L-22-16 Q-34-16-35-28Z', sh); svg(c, 'M-27-72 Q-31-60-29-44', null, 3, '#d4f4ea'); for (const [x, y] of [[-28, -24], [28, -24], [28, -70]]) ell(c, x, y, 2.6, 2.6, '#e4e9f2', 1.8); box(c, -20, -48, 42, 20, 5, '#1f3038', 3.2); svg(c, 'M-15-38 L-6-38 L-2-44 L4-32 L8-38 L17-38', null, 2.6, '#8ff0c4'); box(c, -10, -66, 9, 7, 2, '#c4434c', 2.2); box(c, 3, -66, 9, 7, 2, '#e8b04c', 2.2);
    limb(c, 0, -80, 1, -84, 0, -88, '#8b94a8', 9); body(c, 'M-42-112 Q-42-132-24-132 L24-132 Q42-132 42-112 L42-98 Q42-79 24-79 L-24-79 Q-42-79-42-98Z', '#eef0f6', undefined, 0.1); box(c, -31, -123, 63, 37, 13, '#1f2430', 3); svg(c, 'M-24-116 Q-18-120-8-120', null, 2.4, '#6b7690'); const e = Math.max(1.5, 10 * (1 - bl)); box(c, -14 + lx * 8, -109 - e / 2, 9, e, 3, '#8ff0c4', 0); box(c, 7 + lx * 8, -109 - e / 2, 9, e, 3, '#8ff0c4', 0); box(c, -6 + lx * 8, -97, 16, 3 + m * 0.7, 2, '#8ff0c4', 0);
    line(c, [0, -132, 0, -146]); ell(c, 0, -151, 7, 7, Math.sin(t * 4) > 0 ? '#e0605c' : '#8f3a40'); ell(c, -2, -153, 2, 2, '#fff', 0); box(c, -49, -112, 8, 18, 3, sh, 3); box(c, 41, -112, 8, 18, 3, sh, 3);
    limb(c, 32, -56, 56, -58, 52, -80, '#8b94a8', 7); glove(c, 52, -82 + Math.sin(t * 5) * 2, Math.sin(t * 5) * 0.2, '#e08a3a'); c.restore();
  }
}

/** Sobreviventes perdidos: gente-comida assustada. */
export function drawSurvivor(c: Ctx, skin: number, t: number, moving: boolean | number, waiting: boolean, ph = t * 9) {
  begin(c); const cols = ['#f0dcae', '#e08a3a', '#7fb85a', '#e08ab4', '#5fa8d0', '#e8c04a', '#6fbfae', '#a080d6']; const k = cols[skin % 8]; const m = Number(moving);
  shadow(c, 27); if (waiting) c.translate(Math.sin(t * 26) * 0.7, 0);
  for (const s of [-1, 1]) { const a = -ph + (s > 0 ? Math.PI : 0), u = Math.max(0, Math.sin(a)), x = s * 9 * (1 - 0.35 * m) + Math.cos(a) * 11 * m, y = -u * u * (3 - 2 * u) * 9 * m; limb(c, s * 7, -24, (s * 7 + x) / 2 + 2, -14 + y * 0.4, x, y - 9, k, 7.5); c.save(); c.translate(x, y); c.rotate(-0.4 * u * m * Math.cos(a - 0.9) * -1); svg(c, 'M-7-10 L5-10 Q15-8 15-1 Q15 2 12 2 L-7 2 Q-9 2-9-1Z', '#fbf6ea', 3.2); svg(c, 'M-8-1 L14-1', null, 1.6); c.restore(); }
  const w = Math.sin(t * (waiting ? 13 : 9)) * 8, arm = (x: number, s: number) => { limb(c, x, -47, x + s * 14, waiting ? -60 : -40, x + s * 8, waiting ? -80 + w * s : -29 + Math.sin(ph) * 4 * m * s, k, 7); ell(c, x + s * 8, waiting ? -83 + w * s : -26 + Math.sin(ph) * 4 * m * s, 6, 6, '#fff', 3); };
  arm(-18, -1); c.translate(0, -(0.5 - 0.5 * Math.cos(ph * 2)) * 3.5 * m);
  const bodies = ['M-24-20 Q-30-50-18-66 Q-24-82-4-82 Q0-88 6-82 Q26-82 20-66 Q30-50 24-20 Q0-12-24-20Z', 'M-26-46 Q-26-74 0-74 Q26-74 26-46 Q26-17 0-17 Q-26-17-26-46Z', 'M-21-20 Q-27-80 0-88 Q27-80 21-20 Q0-12-21-20Z', 'M-24-28 Q-28-76 0-78 Q28-76 24-28 Q12-14 0-22 Q-12-14-24-28Z'];
  body(c, bodies[skin % 4], k, () => ticks(c, [-14, -30, -10, -33, -13, -25, -9, -28, 14, -66, 17, -63, 12, -34, 15, -31], shade(k, -0.28), 1.8)); if (skin % 4 === 1) { svg(c, 'M0-72 Q2-84 14-86 Q14-74 0-72Z', '#7fb85a', 3.2); svg(c, 'M0-72 Q-2-80-6-83', null, 3); } if (skin % 4 === 2) svg(c, 'M-8-84 Q-10-96-4-98 Q0-92 2-98 Q8-94 6-85Z', '#7fb85a', 3); if (skin % 3 === 0) svg(c, 'M-22-34 Q0-26 22-34 L21-27 Q0-19-21-27Z', '#c4434c', 2.8);
  const bl = blinkAt(t, skin); rawEye(c, -5, -55, 8.5, 0.3, waiting ? -0.15 : 0.05, waiting ? 0 : 0.15, shade(k, -0.2), bl); rawEye(c, 14, -55, 8.5, 0.3, waiting ? -0.15 : 0.05, waiting ? 0 : 0.15, shade(k, -0.2), bl); if (waiting) { ell(c, 5, -38, 6, 7, '#3a1420', 3); ell(c, 5, -34, 3.5, 2.5, '#ff6b7d', 0); ticks(c, [-15, -67, -8, -71, 24, -67, 17, -71], INK, 2.2); } else svg(c, 'M-4-41 Q4-33 13-41', null, 3.4);
  arm(18, 1); if (waiting) { spark(c, -30, -104, 6, '#fff'); poly(c, [22, -114, 30, -114, 28, -98, 24, -98], C.tomate, 3); ell(c, 26, -92, 3, 3, C.tomate, 2.6); }
}
