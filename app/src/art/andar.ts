import { type Ctx, INK, ell } from './pen';
import type { boneco } from './bonecos';
import { enfeiteNovo, passoNovo } from './andar-novos';
import { passoPodre } from './podre-vivo';
/** O jeito de andar de cada personagem. Tudo volta ao repouso quando m = 0. */
export type V3 = [number, number, number]; export type V2 = [number, number];
/** cx e cy esticam o que vai nas costas (asa batendo, corda girando); giro roda o boneco inteiro em volta de `eixo`, subindo `alto`. */
export interface Passo { f1: V3; f2: V3; dy: number; tilt: number; sq: number; E: V2; D: V2; hat: number; hatY: number; costas: number; flip: number; board: number; fist: boolean; cx: number; cy: number; giro: number; alto: number; eixo: V2 }
export interface In { ph: number; t: number; m: number; f: number; up: boolean; atk: number; armed: boolean; dash: boolean }
const { sin, cos, PI, max, min, abs } = Math; const cl = (x: number) => max(0, min(1, x)), ease = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
/** Pé: apoia e escorrega para trás (parte longa), sobe e volta (parte curta). duty = quanto fica no chão. */
const pe = (ph: number, len: number, hi: number, duty = 0.56, toe = 0.5): V3 => { const u = (((ph / (2 * PI)) % 1) + 1) % 1; if (u < duty) { const k = u / duty; return [len * (1 - 2 * k), 0, k < 0.16 ? -0.32 * toe * (1 - k / 0.16) : k > 0.72 ? toe * 0.75 * ((k - 0.72) / 0.28) : 0]; } const k = (u - duty) / (1 - duty), e = ease(k); return [len * (-1 + 2 * e), -sin(k * PI) * hi, toe * (0.75 * (1 - k) - 0.32 * k) + sin(k * PI) * 0.22 * toe]; };
export function passo(id: string, i: In): Passo {
  const { ph, t, m } = i, k = 1 - 0.5 * i.f, s = sin(ph), l = 0.5 - 0.5 * cos(ph * 2), hit = max(0, cos(ph * 2 - 0.5)) ** 4; const idle = sin(t * 2.2 - 0.6);
  const g: Passo = { f1: pe(ph, 17 * k, 10), f2: pe(ph + PI, 17 * k, 10), dy: -l * 5, tilt: 0.05 + s * 0.02, sq: l * 0.025 - hit * 0.02, E: [s * 15, -abs(s) * 4], D: [-s * 13, -abs(s) * 4], hat: 0.05 * sin(ph * 2 - 1.2), hatY: 1.5 * sin(ph * 2 - 1.4), costas: 0.05 * s, flip: 1, board: 0, fist: false, cx: 1, cy: 1, giro: 0, alto: 0, eixo: [0, -62] };
  const feet = (len: number, hi: number, duty?: number, toe?: number) => { g.f1 = pe(ph, len * k, hi, duty, toe); g.f2 = pe(ph + PI, len * k, hi, duty, toe); };
  if (!passoNovo(id, i, g, pe)) switch (id) {
    case 'valentao': feet(21, 11); g.tilt = -0.06 + s * 0.055; g.dy = -l * 5; g.E = [s * 20, -4 - abs(s) * 7]; g.D = [-s * 17 - 4, -4 - abs(s) * 7]; g.fist = m > 0.5; g.hat = 0.07 * sin(ph * 2 - 1.5); break; // marrento: peito para trás, ombro gingando
    case 'tranquilo': feet(12, 4, 0.64, 0.25); g.tilt = 0.10 + s * 0.03; g.dy = 1.5 - l * 2; g.E = [sin(ph - 1) * 9 + 4, 3]; g.D = [-sin(ph - 1) * 9 + 4, 3]; g.sq = -0.02 + l * 0.015; break; // preguiçoso: arrasta o chinelo, braço mole
    case 'festeiro': feet(15, 21, 0.46, 0.8); g.dy = -abs(s) * 13; g.tilt = s * 0.09; g.sq = abs(s) * 0.05 - 0.035; g.E = [s * 12 - 5, -20 - s * 18]; g.D = [-s * 12 + 5, -20 + s * 18]; break; // saltitando
    case 'azedinho': feet(15, 17, 0.6, 0.2); g.tilt = 0.12 + s * 0.02; g.dy = -l * 7 + hit * 2; g.sq = l * 0.03 - hit * 0.055; g.E = [s * 11 + 3, -7]; g.D = [-s * 11 + 3, -7]; g.fist = m > 0.5; g.hat = 0.09 * sin(ph * 2 - 1.3); break; // bravo: pisa forte de punho fechado
    case 'fofura': feet(8, 7, 0.55, 0.2); g.tilt = s * 0.15; g.dy = -abs(s) * 4; g.E = [-7, -13 - s * 9]; g.D = [7, -13 + s * 9]; break; // pinguinzinho
    case 'chef': feet(13, 8, 0.5, 0.9); g.f1[2] += 0.22; g.f2[2] += 0.22; g.dy = -4 - l * 4; g.tilt = -0.03 + s * 0.02; g.E = [8 + s * 5, -13]; g.D = [-4 - s * 5, -13]; g.hat = 0.13 * sin(ph - 0.9); g.hatY = 2.5 * sin(ph * 2 - 1.6); break; // pontinha dos pés, chapéu balança
    case 'pirata': feet(17, 11, 0.56, 0.4); g.f1[0] -= 4 * k; g.f2[0] += 4 * k; g.tilt = s * 0.125; g.dy = -l * 5; g.E = [-6 + s * 9, -9]; g.D = [6 + s * 9, -9]; g.hat = -0.09 * sin(ph - 0.8); g.hatY = 2.5 * sin(ph * 2 - 1.8); break; // andar de convés
    case 'ninja': feet(25, 13, 0.42, 0.9); g.tilt = 0.27 * (1 - i.f * 0.6); g.dy = 2 - l * 3; g.E = [-23 + s * 2, -17]; g.D = [-46, -14 + s * 2]; g.costas = 0.42 + sin(t * 17) * 0.05; g.hat = 0.02 * sin(ph * 2); break; // corrida ninja, braços para trás
    case 'cangaceiro': feet(19, 9, 0.6, 0.35); g.f1[0] -= 5 * k; g.f2[0] += 5 * k; g.tilt = -0.07 + s * 0.04; g.dy = -l * 4; g.E = [15, -9 - s * 1.5]; g.D = [-s * 14 + 2, -8]; g.costas = 0.12 + 0.07 * sin(ph - 1); g.hat = 0.045 * sin(ph - 0.7); break; // perna aberta, mão no cinto
    case 'palhaco': { const v = sin(t * 2.6); g.f1 = [sin(ph) * 6 - 2, -13 + v * 3 - cos(ph) * 3, 0.42 + sin(ph) * 0.2]; g.f2 = [-sin(ph) * 6 + 2, -13 + v * 3 + cos(ph) * 3, 0.42 - sin(ph) * 0.2]; g.dy = -15 + v * 4; g.tilt = 0.10 + sin(t * 1.9) * 0.06; g.sq = -v * 0.015; g.E = [-4, -7]; g.D = [8, -12 + v * 5]; g.costas = -0.05 + sin(t * 1.9 - 0.7) * 0.06; g.hat = 0.07 * sin(t * 1.9 - 1); break; } // paira pendurado no guarda-chuva
    case 'popstar': { const push = max(0, s), c2 = max(0, -s); g.f1 = [-push * 24 * k + c2 * 5, -push * 9, push * 0.6]; g.f2 = [-c2 * 24 * k + push * 5, -c2 * 9, c2 * 0.6]; g.dy = -abs(s) * 3; g.tilt = 0.09 + s * 0.07; g.E = [-7 + s * 15, -16 - s * 8]; g.D = [7 + s * 15, -16 + s * 8]; g.costas = sin(t * 26) * 0.13; g.hat = 0.07 * sin(ph - 0.8); const q = (t % 4.5) / 0.75; if (q < 1 && !i.atk) g.flip = cos(ease(q) * 2 * PI); if (abs(g.flip) < 0.12) g.flip = 0.12 * (g.flip < 0 ? -1 : 1); break; } // patinação e pirueta
    case 'punk': { const u = (t % 1.9) / 1.9, kick = u < 0.36 ? sin((u / 0.36) * PI) : 0, sw = u < 0.36 ? cos((u / 0.36) * PI) : 0; g.board = m; const y = -22 + sin(t * 23) * 0.5; g.f1 = [-6 * k + kick * sw * 25 - kick * 4, y + kick * 22, 0]; g.f2 = [13 * k, y, 0]; g.dy = -22 + kick * 5 + sin(t * 23) * 0.5; g.tilt = 0.05 + kick * 0.10 - (1 - kick) * 0.02; g.sq = -kick * 0.035; g.E = [-13 - kick * 6, -19 + sin(t * 3) * 4]; g.D = [13, -20 - sin(t * 3) * 4]; g.costas = 0.18 + sin(t * 9) * 0.05; g.hat = -0.10 + 0.05 * sin(t * 7); break; } // guitarra vira skate
    case 'mergulhador': { g.f1 = [-9 * k, -12 + sin(ph * 1.5) * 6, 0.55 + sin(ph * 1.5) * 0.3]; g.f2 = [-3 * k, -12 - sin(ph * 1.5) * 6, 0.55 - sin(ph * 1.5) * 0.3]; g.dy = -11 + sin(t * 3) * 3; g.tilt = 0.24 * (1 - i.f * 0.5) + s * 0.03; g.E = [6 + cos(ph) * 17, -13 + sin(ph) * 17]; g.D = [-2 - cos(ph) * 15, -11 - sin(ph) * 17]; g.costas = 0.05 * s; break; } // nada no ar
    case 'astronauta': { const a = abs(sin(ph / 2)); g.dy = -a * 23; g.sq = a * 0.03 - (a < 0.25 ? (0.25 - a) * 0.28 : 0); g.f1 = [cos(ph / 2) * 13 * k, -a * 19, cos(ph / 2) * -0.25 + 0.1]; g.f2 = [-cos(ph / 2) * 13 * k, -a * 24, cos(ph / 2) * 0.25 + 0.1]; g.tilt = 0.07 + cos(ph / 2) * 0.05; g.E = [-9, -9 - a * 13]; g.D = [9, -9 - a * 13]; break; } // pulo de lua
    case 'dragao': feet(16, 16, 0.6, 0.25); g.dy = -l * 7 + hit * 2; g.sq = l * 0.03 - hit * 0.05; g.tilt = 0.06 + s * 0.075; g.E = [s * 9 - 7, -3]; g.D = [-s * 8 - 1, -2]; g.costas = sin(ph - 0.9) * 0.24; g.fist = m > 0.5; break; // pisada pesada, cauda chicoteia
    case 'monarca': g.f1 = pe(ph, 19 * k, 15, 0.55, -0.7); g.f2 = pe(ph + PI, 19 * k, 15, 0.55, -0.7); g.tilt = -0.07; g.dy = -l * 6; g.E = [s * 16, -3 - abs(s) * 4]; g.D = [-s * 14 - 4, -3 - abs(s) * 4]; g.fist = m > 0.5; g.hatY = 4 * min(0, sin(ph * 2 - 1.6)); g.hat = 0.04 * s; g.costas = s * 0.12; break; // marcha real
  }
  const z: Passo = { f1: [0, 0, 0], f2: [0, 0, 0], dy: 0, tilt: 0, sq: 0, E: [0, idle * 1.2], D: [0, idle * 1.2], hat: idle * 0.012, hatY: idle * 0.5, costas: idle * 0.02, flip: 1, board: 0, fist: false, cx: 1, cy: 1, giro: 0, alto: 0, eixo: g.eixo }; const x = (a: number, b: number) => a + (b - a) * m;
  return { f1: g.f1.map((v, q) => x(z.f1[q], v)) as V3, f2: g.f2.map((v, q) => x(z.f2[q], v)) as V3, dy: x(0, g.dy), tilt: x(0, g.tilt), sq: x(0, g.sq), E: [x(z.E[0], g.E[0]), x(z.E[1], g.E[1])], D: [x(z.D[0], g.D[0]), x(z.D[1], g.D[1])], hat: x(z.hat, g.hat), hatY: x(z.hatY, g.hatY), costas: x(z.costas, g.costas), flip: m > 0.9 ? g.flip : 1, board: g.board, fist: g.fist && m > 0.5, cx: g.cx, cy: x(1, g.cy), giro: m > 0.9 ? g.giro : 0, alto: m > 0.9 ? g.alto : 0, eixo: g.eixo };
}
const puff = (c: Ctx, x: number, y: number, r: number, a: number, col = '#fff7e6') => { if (a <= 0) return; c.globalAlpha = a; ell(c, x, y, r, r * 0.8, col, 2.2); c.globalAlpha = 1; };
const risco = (c: Ctx, x: number, y: number, l: number, a: number) => { c.globalAlpha = a; c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x - l, y); c.stroke(); c.globalAlpha = 1; };
/** O que acompanha o passo: skate, bolhas, fogo, poeira. fase 0 = atrás do boneco, 1 = na frente. */
export function enfeite(c: Ctx, id: string, B: ReturnType<typeof boneco>, g: Passo, i: In, fase: number) {
  const m = i.m, t = i.t; if (enfeiteNovo(c, id, B, g, i, fase) || fase === 2) return;
  if (id === 'punk' && fase === 0 && g.board >= 0.02) {
    // a guitarra sai das costas girando e cai de rodinhas no chão
    const e = ease(g.board), a = B.at('gt'); if (e < 0.86) { c.save(); c.translate(a[0] * (1 - e) - sin(e * PI) * 58, a[1] * (1 - e * e) - sin(e * PI) * 30 - 10 * e); c.rotate(-e * (PI * 2 - 1.1)); c.translate(-a[0], -a[1]); B.raw(c, 'guitarra'); c.restore(); }
    else { const z = (e - 0.86) / 0.14; c.save(); c.translate(0, -(1 - z) * 7 + sin(t * 23) * 0.4 * z); c.rotate(-0.12 * (1 - z)); c.scale(1.34, 1.34); B.raw(c, 'skate'); c.restore(); for (const x of [-37, 38]) for (let q = 0; q < 3; q++) { const w = t * 16 + (q * 2 * PI) / 3; c.fillStyle = INK; c.beginPath(); c.arc(x + cos(w) * 4.6, -5 + sin(w) * 4.6, 1.1, 0, 7); c.fill(); } if (z > 0.9 && i.f < 0.6) for (let q = 0; q < 3; q++) { const w = (t * 2.4 + q / 3) % 1; risco(c, -64 - w * 26, -8 - q * 10, 13 * (1 - w) + 4, (1 - w) * 0.85); } }
  }
  if (m < 0.3) return;
  if (id === 'mergulhador' && fase === 1) for (let q = 0; q < 4; q++) { const w = (t * 0.7 + q / 4) % 1, x = 34 - w * 46 + sin(w * 9 + q) * 4; c.globalAlpha = (1 - w) * m; ell(c, x, -88 - w * 52, 3 + (q % 3) * 1.6, 3 + (q % 3) * 1.6, '#c9f1ff', 1.8); c.globalAlpha = 1; }
  if (id === 'astronauta' && fase === 0 && g.dy < -7 * m) { const n = min(1, (-g.dy - 7) / 9); for (const x of [-44, -31]) { const h = (15 + sin(t * 47 + x) * 5) * n; c.save(); c.translate((i.up ? -x : x) + 1, g.dy - 26); for (const [w, z, col] of [[6.5, 1, '#ff6a1f'], [3.8, 0.66, '#ffd84a']] as const) { c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(-w, h * z * 0.6, 0, h * z * 1.3); c.quadraticCurveTo(w, h * z * 0.6, w, 0); c.closePath(); c.fillStyle = col; c.fill(); if (z === 1) { c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke(); } } c.restore(); } }
  if (fase === 1 && /azedinho|dragao/.test(id)) { const u = ((i.ph / PI) % 1 + 1) % 1; if (u < 0.45) { const w = u / 0.45, x = (floorEven(i.ph) ? 1 : -1) * 6 + 14; puff(c, x + w * 14, -3, 4.5 * (1 - w * 0.4), (1 - w) * m); puff(c, x - 20 - w * 14, -3, 3.6 * (1 - w * 0.4), (1 - w) * m); } }
  if (fase === 0 && /ninja/.test(id)) for (let q = 0; q < 3; q++) { const w = (t * 3 + q / 3) % 1; if (i.f < 0.6) risco(c, -46 - w * 30, -26 - q * 24, 20 * (1 - w) + 5, (1 - w) * 0.8 * m); }
  if (id === 'popstar' && fase === 1) for (let q = 0; q < 3; q++) { const w = (t * 0.9 + q / 3) % 1; estrela(c, -34 - w * 28, -20 - q * 22 + w * 8, 5 * (1 - w), ['#ffd84a', '#ff8ad0', '#8fe6ff'][q]); }
}
const floorEven = (ph: number) => (Math.floor(ph / PI) & 1) === 0;
const estrela = (c: Ctx, x: number, y: number, r: number, col: string) => { if (r < 0.6) return; c.beginPath(); for (let q = 0; q < 8; q++) { const a = (q * PI) / 4, z = q & 1 ? r * 0.4 : r; c.lineTo(x + cos(a) * z, y + sin(a) * z); } c.closePath(); c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.fill(); };
export interface Fera { f1: V3; f2: V3; dy: number; tilt: number; sq: number; aE: number; aD: number; hat: number; hatY: number }
interface InF { ph: number; t: number; m: number; f: number; up: boolean; w: number; dash: number; size: number }
/** Inimigos: cada tipo tem peso e ritmo próprios. */
export function passoFera(id: string, i: InF): Fera {
  const { t, m, size: z } = i, k = (1 - 0.45 * i.f) * z, ph = i.ph, s = sin(ph), l = 0.5 - 0.5 * cos(ph * 2), hit = max(0, cos(ph * 2 - 0.5)) ** 4, br = sin(t * 2.4); const n = id.split('_'), v = +n[1] || 0;
  const g: Fera = { f1: pe(ph, 14 * k, 10 * z), f2: pe(ph + PI, 14 * k, 10 * z), dy: -l * 5 * z, tilt: s * 0.05, sq: l * 0.02 - hit * 0.02, aE: s * 0.32, aD: -s * 0.32, hat: 0.07 * sin(ph * 2 - 1.2), hatY: 2 * z * sin(ph * 2 - 1.5) };
  const feet = (a: number, h: number, d?: number, to?: number) => { g.f1 = pe(ph, a * k, h * z, d, to); g.f2 = pe(ph + PI, a * k, h * z, d, to); };
  let soft = 0; const podre = passoPodre(id, { ph, t, k }, pe);
  if (podre) Object.assign(g, podre); else
  switch (n[0] === 'mini' ? id : n[0]) {
    case 'zumbi': { const u = (((ph / (2 * PI)) % 1) + 1) % 1; g.f1 = pe(ph, 13 * k, 8 + v, 0.5, 0.4); g.f2 = [13 * k * cos(u * 2 * PI + PI) - 3, 0, 0.3 + 0.14 * sin(ph)]; const drop = max(0, sin(ph - 0.4)); g.dy = 2 - l * 3 + drop * 2; g.tilt = 0.05 + (0.085 + (v % 3) * 0.02) * sin(ph - 0.4); g.sq = -drop * 0.02; g.aE = 0.13 * sin(ph * 2 - 0.6) + 0.04 * v % 0.1; g.aD = -0.15 * sin(ph * 2 - 1.7); break; } // manca e arrasta uma perna
    case 'apressado': { const q = ph * 1.5; for (const [nm, o] of [['f1', 0], ['f2', PI]] as const) g[nm] = [cos(q + o) * 17 * k, -7 - sin(q + o) * -7 - 1, -sin(q + o) * 0.5 + 0.2]; g.dy = -3 - abs(sin(q)) * 4; g.tilt = 0.2 * (1 - i.f * 0.6); g.aE = sin(q) * 0.75; g.aD = -sin(q) * 0.75; break; } // perninha de roda
    case 'bujao': feet(11, 7, 0.62, 0.2); g.tilt = s * 0.1; g.dy = -abs(s) * 5; g.sq = -hit * 0.045 + l * 0.02; g.aE = sin(ph - 0.8) * 0.2; g.aD = sin(ph - 0.8) * 0.2; break; // barrigudo balançando
    case 'coxinha': g.dy = -abs(s) * 13; g.sq = abs(s) * 0.07 - 0.05; g.f1 = [cos(ph) * 7 * k, -abs(s) * 11, 0.2 * s]; g.f2 = [-cos(ph) * 7 * k, -abs(s) * 11, -0.2 * s]; g.aE = 0.5 * abs(s); g.aD = -0.5 * abs(s); g.hat = 0.22 * sin(ph * 2 - 1.4); break; // pulinhos
    case 'brigadeiro': feet(11, 7); g.tilt = s * 0.17; g.dy = -abs(s) * 4; break; // rola de um lado para o outro
    case 'milho': feet(14, 18, 0.55, -0.4); g.dy = -l * 6; g.tilt = -0.04; g.aE = s * 0.5; g.aD = 0.05 * sin(ph * 2); break; // marcha de soldado
    case 'bule': feet(12, 8); g.tilt = s * 0.11; g.hatY = -4 * abs(sin(ph * 2)); g.hat = 0.13 * sin(ph * 2); break; // tampa sacode
    case 'jaca': feet(20, 11, 0.44, 0.8); g.tilt = 0.17 * (1 - i.f * 0.5); g.dy = 3 - l * 4; g.aE = 0.5; g.aD = 0.45; break; // ninja agachado
    case 'olhudo': feet(12, 14); g.dy = -abs(s) * 9; g.sq = abs(s) * 0.06 - 0.03; g.tilt = s * 0.06; break;
    case 'pastel': case 'gelatina': case 'gelatininha': soft = 1; g.dy = id === 'pastel' ? sin(t * 6) * 4 : -abs(s) * 7; g.sq = id === 'pastel' ? sin(t * 6 + 1) * 0.03 : abs(s) * 0.13 - 0.07; g.tilt = id === 'pastel' ? 0.08 : s * 0.03; break;
    case 'geladeira': feet(8, 9, 0.6, 0.1); g.tilt = s * 0.1; g.dy = -abs(s) * 7; break; // vai de quina em quina
    case 'panelao': feet(13, 10, 0.6, 0.2); g.tilt = s * 0.06; g.hatY = -11 * abs(sin(ph * 2)); g.hat = 0.09 * sin(ph * 2 + 0.5); break; // tampa pula
    case 'torradeira': soft = 1; g.dy = sin(t * 31) * 1.3; g.tilt = 0.02 * sin(t * 5); break;
    case 'espaguete': soft = 1; g.sq = sin(t * 4 + ph) * 0.035; g.tilt = s * 0.05; g.aD = 0.2 * s; break;
    case 'cogumelocosmico': g.dy = -14 * z + sin(t * 2.2) * 9; g.f1 = [-3, -14 * z + sin(t * 2.2 - 0.6) * 10, 0.2]; g.f2 = [3, -14 * z + sin(t * 2.2 - 0.9) * 10, 0.3]; g.tilt = 0.06 * sin(t * 1.4); g.aE = 0.25 * sin(t * 2.2); g.aD = -0.25 * sin(t * 2.2); break; // flutua
    case 'reimalagueta': feet(14, 12, 0.6, -0.35); g.tilt = -0.03 + s * 0.03; g.hatY = 7 * min(0, sin(ph * 2 - 1.4)); g.aD = -0.08 * s; break;
    default: feet(13, 12, 0.62, 0.2); g.tilt = 0.03 + s * 0.055; g.dy = -l * 6 * z + hit * 2 * z; g.sq = l * 0.02 - hit * 0.035; g.aE = s * 0.22; g.aD = -s * 0.22; // pesadão
  }
  const x = (a: number) => a * m, q = br * 0.012 + (soft ? sin(t * 4) * 0.02 : 0);
  return { f1: g.f1.map(x) as V3, f2: g.f2.map(x) as V3, dy: x(g.dy) + br * 0.8 * (1 - m), tilt: x(g.tilt), sq: x(g.sq) + q * (1 - m), aE: x(g.aE) + br * 0.035, aD: x(g.aD) - br * 0.035, hat: x(g.hat) + br * 0.02, hatY: x(g.hatY) };
}
export function enfeiteFera(c: Ctx, id: string, g: Fera, i: InF) {
  void g; if (i.m < 0.4 || i.f > 0.7) return; const z = i.size;
  if (id.startsWith('apressado')) for (let q = 0; q < 3; q++) { const w = (i.t * 3.4 + q / 3) % 1; risco(c, -36 - w * 26, -20 - q * 26, 17 * (1 - w) + 4, (1 - w) * 0.85); puff(c, -22 - w * 22, -4 - w * 6, 5 * (1 - w * 0.5), q === 0 ? 1 - w : 0); }
  else if (z > 1 && !/pastel|torradeira|espaguete|cogumelo/.test(id) || id.startsWith('bujao')) { const u = ((i.ph / PI) % 1 + 1) % 1; if (u < 0.5) { const w = u * 2, x = (floorEven(i.ph) ? 1 : -1) * 22 * z; puff(c, x + 26 * z + w * 20, -6 * z, 9 * z * (1 - w * 0.4), 1 - w); puff(c, x - 26 * z - w * 20, -6 * z, 8 * z * (1 - w * 0.4), 1 - w); } }
}
