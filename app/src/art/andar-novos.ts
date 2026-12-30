import { type Ctx, INK, ell } from './pen';
import type { boneco } from './bonecos';
import type { In, Passo, V2, V3 } from './andar';
/** Personagens da faixa de 5 mil: cada um tem um jeito só dele de sair do lugar. */
const { sin, cos, PI, max, min, abs } = Math;
const cl = (x: number) => max(0, min(1, x)), ease = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
/** Sobe, fica e desce: 0 fora de [a, d], 1 entre b e c. */
const janela = (u: number, a: number, b: number, c: number, d: number) => ease((u - a) / (b - a)) * (1 - ease((u - c) / (d - c)));
const mix = (a: number, b: number, k: number) => a + (b - a) * k, mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)], mix2 = (a: V2, b: V2, k: number): V2 => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
type Pe = (ph: number, len: number, hi: number, duty?: number, toe?: number) => V3;

/** Embaixadinha do craque: 0 a 1 enquanto a bola está no alto. */
const embaixada = (t: number) => { const u = t % 3.4; return u > 2 ? (u - 2) / 1.4 : -1; };
/** Princesa: pose de patinação (perna para trás) e giro. */
const patina = (t: number) => { const u = t % 5.4; return { arab: janela(u, 1.5, 2, 3.5, 4), giro: u > 4.3 && u < 5.1 ? (u - 4.3) / 0.8 : -1 }; };
/** No meio do giro ela aparece do outro lado: de costas, ou de frente se já estava de costas. */
export const meiaVolta = (id: string, t: number, livre: boolean) => { if (id !== 'princesagelo' || !livre) return false; const u = patina(t).giro; return u >= 0 && cos(ease(u) * 2 * PI) < 0; };
const salto = (t: number) => { const u = t % 3; return u > 1.9 && u < 2.75 ? (u - 1.9) / 0.85 : -1; };
const aereo = (t: number) => { const u = t % 4.6; return u > 3.5 && u < 4.45 ? (u - 3.5) / 0.95 : -1; };
const empina = (t: number) => janela(t % 5, 3.1, 3.5, 4.2, 4.6);

/** De costas a mão troca de lado; aqui o alvo continua no mesmo lado da tela. */
export function passoNovo(id: string, i: In, g: Passo, pe: Pe): boolean { const ok = passos(id, i, g, pe); if (ok && i.up) { g.E = [-g.E[0], g.E[1]]; g.D = [-g.D[0], g.D[1]]; } return ok; }
function passos(id: string, i: In, g: Passo, pe: Pe): boolean {
  const { ph, t, m } = i, k = 1 - 0.5 * i.f, s = sin(ph), l = 0.5 - 0.5 * cos(ph * 2), livre = !i.atk && m > 0.9;
  switch (id) {
    case 'craque': { // toca a bola e, a cada poucos passos, faz embaixadinha
      const u = embaixada(t); g.f1 = pe(ph, 19 * k, 12); g.f2 = pe(ph + PI, 19 * k, 12); g.tilt = 0.10 + s * 0.03; g.dy = -l * 5; g.E = [s * 17 - 3, -7 - abs(s) * 5]; g.D = [-s * 15 + 3, -7 - abs(s) * 5]; g.fist = m > 0.5; g.hat = 0.06 * sin(ph * 2 - 1.3); g.hatY = 2 * sin(ph * 2 - 1.5);
      if (u >= 0) { const c1 = janela(u, 0, 0.1, 0.12, 0.3), c2 = janela(u, 0.42, 0.5, 0.54, 0.68); g.f2 = mix3(g.f2, [24 * k, -22, -0.55], c1); g.f1 = mix3(g.f1, [20 * k, -26, -0.35], c2); g.tilt -= 0.13 * max(c1, c2); g.E = mix2(g.E, [-13, -20], max(c1, c2)); g.D = mix2(g.D, [12, -20], max(c1, c2)); }
      return true;
    }
    case 'bailarina': { // passinhos na ponta, braços em arco, e um salto aberto
      const u = salto(t), q = ph * 1.45, a = u < 0 ? 0 : sin(u * PI), v = u < 0 ? 0 : ease(a * 1.5); const p1 = pe(q, 8 * k, 6, 0.5, 0.2), p2 = pe(q + PI, 8 * k, 6, 0.5, 0.2);
      g.f1 = mix3([p1[0], p1[1] - 4, p1[2] + 0.6], [-33 * k, -a * 42 - 11, 1.12], v); g.f2 = mix3([p2[0], p2[1] - 4, p2[2] + 0.6], [33 * k, -a * 42 - 13, -1.0], v);
      const w = sin(t * 2.4); g.dy = -8 - abs(sin(q)) * 2 - a * 38; g.tilt = mix(0.02 + w * 0.05, 0.10 - (u < 0 ? 0 : (u - 0.5) * 0.22), v); g.sq = a * 0.04 - (u > 0.9 ? 0.04 : 0);
      g.E = mix2([-5 + w * 4, -60], [-17, -32], v); g.D = mix2([4 + w * 4, -64], [16, -36], v); g.hat = 0.03 * w; g.costas = -w * 0.08 - a * 0.2; return true;
    }
    case 'vaqueiro': { // galope no cavalinho de pau, laço girando no alto
      const q = ph * 0.95, up = max(0, sin(q)); g.f1 = pe(q - 0.3, 20 * k, 15, 0.42, 0.7); g.f2 = pe(q + 0.75, 20 * k, 15, 0.42, 0.7); g.dy = -up * 15 - 2; g.sq = up * 0.03 - max(0, -sin(q)) * 0.03; g.tilt = 0.03 + cos(q) * 0.10; g.E = [-7 + cos(t * 11) * 4, -66 + sin(t * 11) * 4]; g.D = [9, -12 - up * 4]; g.fist = true; g.cx = 1 - 0.99 * m; g.hatY = -5 * max(0, sin(q - 1.1)); g.hat = 0.06 * sin(q - 1.4); g.costas = 0.10 * cos(q - 0.6); return true;
    }
    case 'fada': { // voa batendo as asas
      const v = sin(t * 2.7), w = cos(t * 1.35); g.dy = -27 + v * 6; g.tilt = 0.17 * (1 - i.f * 0.6) + w * 0.05; g.f1 = [-9 * k + sin(t * 3.1) * 3, -25 + v * 5, 0.62 + sin(t * 3.1) * 0.16]; g.f2 = [-1 * k - sin(t * 3.1) * 3, -29 + v * 5, 0.42 - sin(t * 3.1) * 0.16]; g.E = [-9, -19 + sin(t * 2.7 - 0.8) * 8]; g.D = [10, -23 + sin(t * 2.7 - 0.5) * 8]; g.hat = 0.05 * sin(t * 2.7 - 1); g.sq = -v * 0.012; g.cx = mix(0.85 + 0.05 * sin(t * 3), 0.86 + 0.2 * cos(t * 30), m); return true;
    }
    case 'capoeira': { // ginga e, às vezes, um aú
      const q = ph * 0.62, S = sin(q), C = abs(cos(q)), a = max(0, S), b = max(0, -S), y = -7 * max(0, C - 0.35); g.f1 = [k * (-31 * a + 10 * b) - 3, y, a * 0.5]; g.f2 = [k * (-31 * b + 10 * a) + 3, y, b * 0.5]; g.dy = 7 * abs(S) - 3 * C; g.sq = -0.05 * abs(S) + 0.015; g.tilt = 0.08 + S * 0.15; g.E = mix2([-13, -13], [46, -31], b); g.D = mix2([-22, -15], [-3, -38], a); g.hat = -0.10 * S; g.costas = -0.05 * S;
      const u = aereo(t); if (u >= 0 && livre) { const e = ease(u), v = janela(u, 0, 0.18, 0.8, 1), ab = sin(u * PI); g.giro = e * 2 * PI; g.dy = mix(g.dy, 0, v); g.tilt = mix(g.tilt, 0, v); g.sq = mix(g.sq, 0, v); g.f1 = mix3(g.f1, [-24, -4, 0.62], v * ab); g.f2 = mix3(g.f2, [24, -4, -0.62], v * ab); g.E = mix2(g.E, [-4, -58], v); g.D = mix2(g.D, [4, -62], v); g.alto = -30 * ab; }
      return true;
    }
    case 'bruxinha': { // sentada de lado na vassoura
      const v = sin(t * 2.3), d = t % 4.8, mg = janela(d, 2.8, 3.3, 3.5, 4.1); g.dy = -25 + v * 5 - mg * 9; g.tilt = -0.02 + sin(t * 2.3 + 1.2) * 0.05 - mg * 0.17; g.f1 = [6 * k, -23 + v * 5 - mg * 9, 0.30 + sin(t * 3.4) * 0.16]; g.f2 = [9 * k, -26 + v * 5 - mg * 9, -0.06 + sin(t * 3.4 + 1.3) * 0.16]; g.E = mix2([24, 2], [6, -58], mg); g.D = [12, 3]; g.fist = true; g.hat = -0.10 - v * 0.03 - mg * 0.12; g.costas = 0.24 + sin(t * 13) * 0.05; return true;
    }
    case 'robo': { // recolhe os pés e desce uma roda
      const v = sin(t * 3.1); g.f1 = [4 * k, -40, 0]; g.f2 = [-4 * k, -40, 0]; g.dy = -21 + sin(t * 19) * 0.6; g.tilt = 0.10 * (1 - i.f * 0.5) + v * 0.085; g.E = [-13, -20 - v * 13]; g.D = [13, -20 + v * 13]; g.hat = -0.14 - v * 0.12; g.cy = cos(t * 9); return true;
    }
    case 'sereia': { // surfa na onda
      const v = sin(t * 2.2), w = sin(t * 2.2 - 0.9); g.dy = -25 + v * 4; g.tilt = 0.02 + w * 0.10; g.f1 = [-1 * k, -23 + v * 4, sin(t * 5) * 0.16]; g.f2 = [1 * k, -23 + v * 4, -sin(t * 5) * 0.16]; g.E = [-15, -21 - w * 11]; g.D = [15, -25 + w * 11]; g.hat = -0.13 * w; g.hatY = -2 * abs(sin(t * 4.4)); g.costas = 0.10 + 0.05 * v; return true;
    }
    case 'motoqueira': { // sentada na lambreta
      const e = livre ? empina(t) : 0, z = sin(t * 38) * 0.5; g.dy = -27 + z; g.tilt = 0.03; g.f1 = [23 * k, -15 + z, -0.12]; g.f2 = [18 * k, -13 + z, -0.08]; g.E = [70, -34]; g.D = [14, -31]; g.fist = true; g.costas = 0.34 + sin(t * 11) * 0.07; g.hat = 0.012 * sin(t * 38); g.giro = -0.30 * e; g.eixo = [-30, -10]; return true;
    }
    case 'princesagelo': { // prancha de gelo: desliza, faz pose e gira
      const p = patina(t), v = sin(t * 1.9), y = -17 + sin(t * 3) * 0.8, a = p.arab; g.dy = y - a * 2; g.f1 = mix3([-13 * k + v * 2, y, 0], [-35 * k, y - 27, 0.95], a); g.f2 = [mix(12, 4, a) * k, y, 0]; g.tilt = mix(0.09 + v * 0.05, 0.27, a) * (1 - i.f * 0.4); g.E = mix2([-15, -17 - v * 9], [-20, -28], a); g.D = mix2([15, -21 + v * 9], [21, -37], a); g.hat = 0.02 * v;
      if (p.giro >= 0 && livre) { const c = cos(ease(p.giro) * 2 * PI); g.flip = max(0.3, abs(c)); const b = sin(p.giro * PI); g.E = mix2(g.E, [16, -58], b); g.D = mix2(g.D, [-14, -62], b); g.tilt *= 1 - b; }
      return true;
    }
  }
  return false;
}

const risco = (c: Ctx, x: number, y: number, l: number, a: number, col = '#fff', w = 2.6) => { if (a <= 0) return; c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x - l, y); c.stroke(); c.globalAlpha = 1; };
const estrela = (c: Ctx, x: number, y: number, r: number, col: string, n = 4, giro = 0) => { if (r < 0.6) return; c.beginPath(); for (let q = 0; q < n * 2; q++) { const a = (q * PI) / n + giro, z = q & 1 ? r * 0.42 : r; c.lineTo(x + cos(a) * z, y + sin(a) * z); } c.closePath(); c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.fill(); };
const floco = (c: Ctx, x: number, y: number, r: number, giro: number, al: number) => { if (al <= 0 || r < 0.5) return; c.save(); c.globalAlpha = al; c.translate(x, y); c.rotate(giro); c.lineCap = 'round'; for (const [col, w] of [['#2f7fd0', 4.4], ['#ffffff', 2]] as const) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let q = 0; q < 3; q++) { const a = (q * PI) / 3; c.moveTo(cos(a) * r, sin(a) * r); c.lineTo(-cos(a) * r, -sin(a) * r); } c.stroke(); } c.restore(); c.globalAlpha = 1; };
const cristal = (c: Ctx, x: number, y: number, h: number, giro: number, col: string) => { if (h < 2) return; const l = h * 0.27; c.save(); c.translate(x, y); c.rotate(giro); c.lineJoin = 'round'; c.beginPath(); c.moveTo(-l * 0.7, 0); c.lineTo(-l, -h * 0.62); c.lineTo(0, -h); c.lineTo(l, -h * 0.62); c.lineTo(l * 0.7, 0); c.closePath(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); c.fillStyle = col; c.fill(); c.beginPath(); c.moveTo(-l * 0.7, 0); c.lineTo(-l, -h * 0.62); c.lineTo(0, -h); c.lineTo(-l * 0.15, -h * 0.55); c.lineTo(-l * 0.1, 0); c.closePath(); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(); c.restore(); };
const petala = (c: Ctx, x: number, y: number, r: number, giro: number, col: string, al: number) => { if (al <= 0) return; c.save(); c.globalAlpha = al; c.translate(x, y); c.rotate(giro); c.beginPath(); c.moveTo(0, -r); c.quadraticCurveTo(r * 0.9, -r * 0.2, 0, r); c.quadraticCurveTo(-r * 0.9, -r * 0.2, 0, -r); c.closePath(); c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.fill(); c.restore(); c.globalAlpha = 1; };
const puff = (c: Ctx, x: number, y: number, r: number, a: number, col: string) => { if (a <= 0) return; c.globalAlpha = a; ell(c, x, y, r, r * 0.8, col, 2.2); c.globalAlpha = 1; };

/** O que acompanha cada um. fase 0 = atrás do boneco, 2 = na frente do corpo e atrás da mão, 1 = na frente de tudo. */
export function enfeiteNovo(c: Ctx, id: string, B: ReturnType<typeof boneco>, g: Passo, i: In, fase: number): boolean {
  const { t, m } = i, e = ease(m);
  /** Peça que surge com um pulinho e acompanha (ou não) o corpo. */
  const surge = (n: string, x: number, y: number, k = 1, tilt = 0, preso = 1) => { if (m < 0.03) return; const z = m < 1 ? e * (1 + 0.25 * sin(e * PI)) : 1; c.save(); c.translate(x, y + g.dy * preso); c.rotate(tilt + g.tilt * preso); c.scale(k * z, k * z); B.raw(c, n); c.restore(); };
  /** Onde está a mão que fica atrás do corpo. */
  const mao = (): V2 => { const h = B.at(i.up ? 'hD' : 'hE'), x = h[0] + g.E[0] * (i.up ? -1 : 1), y = h[1] + g.E[1]; return [x * cos(g.tilt) - y * sin(g.tilt), x * sin(g.tilt) + y * cos(g.tilt) + g.dy]; };
  switch (id) {
    case 'craque': { if (fase !== 1) return true; const u = m > 0.5 ? embaixada(t) : -1, at = B.at('bola'); let x = 34, y = 0, r = i.ph * 1.2; if (u >= 0) { const h = u < 0.12 ? 0 : u < 0.5 ? sin(((u - 0.12) / 0.38) * PI) * 78 : u < 0.86 ? sin(((u - 0.5) / 0.36) * PI) * 44 : 0; y = -h - (u > 0.06 && u < 0.86 ? 15 : 0); x = 36 + (u < 0.86 ? 0 : (u - 0.86) * 60); r = t * 9; } else { const q = ((i.ph / PI) % 1 + 1) % 1; x = mix(34, 38 + sin(q * PI) * 20 * (1 - 0.6 * i.f), m); y = -abs(sin(i.ph)) * 3 * m; }
      c.save(); c.globalAlpha = 0.22; c.fillStyle = '#141428'; c.beginPath(); c.ellipse(x, 1, 12 + y * 0.05, 3.6, 0, 0, 7); c.fill(); c.globalAlpha = 1; c.restore(); B.put(c, 'x_bola', at, [x, at[1] + y], r); return true; }
    case 'bailarina': { if (fase !== 0 || m < 0.3) return true; const [x0, y0] = mao(), n = 44; for (const [col, w] of [[INK, 9], ['#ff7ab8', 4.8]] as const) { c.beginPath(); for (let q = 0; q <= n; q++) { const v = q / n, f = v * 11 - t * 8, x = x0 - (v * 84 + sin(f) * 3 * v) * m, y = y0 + v * 40 + cos(f) * 15 * min(1, v * 2.2) - 15 * min(1, v * 2.2) * cos(-t * 8) * (1 - v); q ? c.lineTo(x, y) : c.moveTo(x, y); } c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); } for (let q = 0; q < 3; q++) { const w = (t * 0.8 + q / 3) % 1; estrela(c, -40 - w * 38 + q * 9, -18 - q * 26 + w * 10, 5.5 * sin(w * PI) * m, ['#ffffff', '#ffd84a', '#ff9ccc'][q]); } return true; }
    case 'vaqueiro': { if (fase === 0) { const h = mao(), x = h[0] + 1, y = h[1] - 8; if (m > 0.4) for (const [col, w] of [[INK, 6.4], ['#e8c07a', 3]] as const) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + 9); c.quadraticCurveTo(x + cos(t * 11) * 6, y - 6, x + cos(t * 11) * 27 * e, y - 24 + sin(t * 11) * 7 * e); c.stroke(); c.beginPath(); c.ellipse(x, y - 24, 31 * e, 9 * e, 0.10 * sin(t * 5.5), 0, 7); c.stroke(); } surge('x_cabo', 6, 0); const u = (((i.ph * 0.95) / (2 * PI)) % 1 + 1) % 1; if (m > 0.5 && u > 0.5) { const w = (u - 0.5) * 2; for (const q of [0, 1, 2]) puff(c, -18 - w * 24 - q * 11, -3 - w * 5 * q, 5.5 * (1 - w * 0.4), (1 - w) * 0.9, '#fff7e6'); } return true; } if (fase === 2) { const q = i.ph * 0.95; surge('x_cavalo', 9, 0, 0.94, 0.09 * sin(q - 0.7)); } return true; }
    case 'fada': { if (fase !== 1 || m < 0.3) return true; for (let q = 0; q < 5; q++) { const w = (t * 0.55 + q / 5) % 1; petala(c, -26 - w * 52 + sin(w * 8 + q * 2) * 6, -92 + q * 9 + w * 66, 5.4, w * 6 + q, ['#ffd94a', '#ff8ab4', '#ffffff', '#ffb21f', '#c9a0ff'][q], sin(w * PI) * 1.2 * m); } for (let q = 0; q < 3; q++) { const w = (t * 1.1 + q / 3) % 1; estrela(c, 40 - w * 90, -130 + q * 30 + sin(t * 2 + q) * 8, 4.6 * sin(w * PI) * m, '#fff6b0'); } return true; }
    case 'capoeira': { if (fase !== 1) return true; const u = g.giro !== 0 ? aereo(t) : -1; if (u > 0.08 && u < 0.95) { c.save(); c.translate(0, -62 + g.alto); c.lineCap = 'round'; for (const [r, col] of [[74, '#ffd84a'], [82, '#ffffff'], [90, '#3fc46a']] as const) { c.globalAlpha = 0.8 * sin(u * PI); c.strokeStyle = col; c.lineWidth = 3.4; c.beginPath(); c.arc(0, 0, r, g.giro + PI * 0.55, g.giro + PI * 0.55 + 0.9); c.stroke(); c.beginPath(); c.arc(0, 0, r, g.giro - PI * 0.45, g.giro - PI * 0.45 + 0.9); c.stroke(); } c.restore(); c.globalAlpha = 1; } else if (m > 0.4) { const q = i.ph * 0.62, w = ((q / PI) % 1 + 1) % 1; if (w < 0.4) puff(c, (Math.floor(q / PI) & 1 ? -26 : -30) - w * 20, -3, 5 * (1 - w), 1 - w * 2.4, '#fff7e6'); } return true; }
    case 'bruxinha': { if (fase !== 0) return true; surge('x_vassoura', 7, 3, 1.12); if (m > 0.4) for (let q = 0; q < 6; q++) { const w = (t * 0.9 + q / 6) % 1; if (q & 1) puff(c, -104 - w * 34, -26 + g.dy + sin(q * 3 + w * 4) * 7, 7 * (1 - w * 0.6), (1 - w) * 0.85, q === 3 ? '#c9a0ff' : '#8a5cf0'); else estrela(c, -98 - w * 48, -30 + g.dy + sin(q * 2 + w * 5) * 16, 6.5 * (1 - w), ['#ffd84a', '#ffffff', '#ff9ad8'][q / 2], 5, t * 3 + q); } return true; }
    case 'robo': { if (fase !== 0 || m < 0.03) return true; const p = B.at('rod'), o = min(0, g.dy) * 0 + (1 - e) * -16; c.save(); c.translate(0, g.dy); c.rotate(g.tilt * 0.4); B.raw(c, 'x_garfo'); c.restore(); B.put(c, 'x_roda', p, [p[0] - g.tilt * 14, p[1] + 2 + o], i.ph * 1.5); if (m > 0.6 && i.f < 0.6) for (let q = 0; q < 3; q++) { const w = (t * 2.2 + q / 3) % 1; risco(c, -30 - w * 24, -6 - q * 9, 12 * (1 - w) + 4, (1 - w) * 0.85); } return true; }
    case 'sereia': { if (fase !== 0) return true; const v = sin(t * 2.2); surge('x_onda', 2, 1 - v * 1.5, 0.98 + v * 0.015, 0.02 * sin(t * 2.2 - 0.9), 0); if (m > 0.5) { for (let q = 0; q < 7; q++) { const w = (t * 1.25 + q / 7) % 1, x = 78 + (q % 3) * 7 + w * (12 + q * 3), y = -44 - sin(w * PI) * (22 + (q % 4) * 6) + w * 40; c.globalAlpha = 1 - w * w; ell(c, x, y, 3.4 - (q % 3) * 0.6, 4 - (q % 3) * 0.6, q % 2 ? '#d9f6ff' : '#6fd0ff', 1.8); c.globalAlpha = 1; } for (let q = 0; q < 4; q++) { const w = (t * 1.6 + q / 4) % 1; puff(c, -78 - w * 32, -3 - sin(w * PI) * 5, 7.5 * (1 - w * 0.7), 1 - w, '#ffffff'); } } return true; }
    case 'motoqueira': { if (fase === 0) { surge('x_moto', 22, 1, 0.98, 0, 0); if (m > 0.6) { for (const n of ['ra', 'rf']) { const p = B.at(n); for (let q = 0; q < 5; q++) { const w = i.ph * 2.1 + (q * 2 * PI) / 5; c.fillStyle = INK; c.beginPath(); c.arc(p[0] * 0.98 + 22 + cos(w) * 5.2, p[1] * 0.98 + 1 + sin(w) * 5.2, 1.15, 0, 7); c.fill(); } } for (let q = 0; q < 3; q++) { const w = (t * 2.1 + q / 3) % 1; puff(c, -62 - w * 30, -10 - w * 9, 3.5 + w * 5, 1 - w, '#e9edf7'); } } } else if (fase === 2) surge('x_guidao', 22, 1, 0.98, 0, 0); return true; }
    case 'princesagelo': {
      // flocos em volta dela o tempo todo: metade da volta passa por trás
      if (fase < 2) for (let q = 0; q < 4; q++) { const a = t * 1.15 + (q * PI) / 2, frente = sin(a) > 0; if (frente === (fase === 1)) floco(c, cos(a) * 66, -60 + g.dy + sin(a) * 30 + (q & 1 ? 8 : -6) + sin(t * 2 + q) * 4, 5.2 + sin(a) * 1.4, t * 1.4 + q, 0.95 - 0.5 * m); }
      if (fase === 1 && !i.up) { const w = (t * 0.42) % 1, r = w < 0.28 ? sin((w / 0.28) * PI) * 9.5 : 0, q = Math.floor(t * 0.42) % 3, x = [1, -21, 24][q], y = [-142, -127, -126][q]; estrela(c, x * cos(g.tilt) - y * sin(g.tilt), x * sin(g.tilt) + y * cos(g.tilt) + g.dy, r, '#ffffff', 4, w * 3); }
      if (fase === 0) {
        // caminho de gelo que fica para trás
        if (m > 0.05) { const L = 104 * e * (1 - 0.75 * i.f); c.save(); c.globalAlpha = 0.92 * e; const gr = c.createLinearGradient(-40, 0, -40 - L, 0); gr.addColorStop(0, '#bfeaff'); gr.addColorStop(1, 'rgba(191,234,255,0)'); c.fillStyle = gr; c.beginPath(); c.moveTo(30, -7); c.lineTo(-40 - L, -4); c.lineTo(-40 - L, 6); c.lineTo(30, 7); c.closePath(); c.fill(); for (let q = 0; q < 4; q++) { const w = (t * 1.9 + q / 4) % 1; risco(c, -30 - w * L, -3 + (q % 3) * 4, 13, (1 - w) * 0.95, '#ffffff', 2.2); } c.restore(); }
        // cristais que brotam no rastro e derretem
        if (m > 0.3) for (let q = 0; q < 5; q++) { const u = t * 0.95 + q / 5, w = u % 1, n = Math.floor(u) + q * 2; cristal(c, -52 - w * 96 * (1 - 0.7 * i.f), 4 - (n % 3) * 4, (15 + (n % 3) * 6) * ease(w * 4) * (1 - ease((w - 0.55) / 0.45)) * m, (n % 2 ? 0.2 : -0.24), ['#8fe3ff', '#c3a6ff', '#d9f6ff'][n % 3]); }
        surge('x_gelo', 1, 2 + (1 - e) * 8, 0.97, 0.012 * sin(t * 6), 0); if (m > 0.02 && m < 0.98) for (let q = 0; q < 6; q++) floco(c, cos(q) * 60 * (1 - e), -8 - sin(q * 2.2) * 18 * (1 - e) - 10, 6, t * 4 + q, 1 - e * 0.4);
      }
      if (fase === 1 && m > 0.3) { for (let q = 0; q < 5; q++) { const w = (t * 0.7 + q / 5) % 1; floco(c, -46 - w * 62, -14 - q * 19 + sin(w * 7 + q) * 7, 6.4 * (1 - w * 0.6), t * 1.8 + q, sin(w * PI) * 1.3 * m); } const p = patina(t).giro; if (p >= 0 && g.flip !== 1) for (let q = 0; q < 8; q++) { const a = (q * PI) / 4 + p * 5; floco(c, cos(a) * (40 + p * 34), -66 + sin(a) * (26 + p * 14), 6 * sin(p * PI), a, sin(p * PI)); } for (let q = 0; q < 4; q++) { const w = (t * 2.4 + q / 4) % 1; puff(c, -58 - w * 22, -4 - sin(w * PI) * 9, 4.5 * (1 - w * 0.6), (1 - w) * m, '#ffffff'); } }
      return true;
    }
  }
  return false;
}
