import { type Ctx, INK, ell } from './pen';
import { enemyBy } from '../core';
import { PI, anel, cl, cos, estouro, fumaca, massa, max, min, nuvem, obj, onda, poca, puxa, risco, sin, solta, sorte, vapor } from './efeitos';
import { poder } from './poderes';
import type { Fera } from './andar';

/** O que faz os chefões da invasão parecerem vivos: passo próprio, moscas, cheiro, escudo e estragos no chão. */
interface In { ph: number; t: number; k: number }
type Pe = (ph: number, len: number, hi: number, duty?: number, toe?: number) => [number, number, number];
/** Passo de cada um. Devolve só o que muda em relação ao passo pesado comum. */
export function passoPodre(id: string, i: In, pe: Pe): Partial<Fera> | null {
  const { ph, t, k } = i, s = sin(ph), a = Math.abs(s), l = 0.5 - 0.5 * cos(ph * 2), hit = max(0, cos(ph * 2 - 0.5)) ** 4, z = 1.5;
  const pes = (len: number, hi: number, d?: number, to?: number) => ({ f1: pe(ph, len * k, hi * z, d, to), f2: pe(ph + PI, len * k, hi * z, d, to) });
  switch (id) {
    case 'bifeestragado': return { ...pes(12, 8, 0.64, 0.2), tilt: s * 0.075, dy: -l * 6, sq: 0.03 * sin(ph * 2 - 0.8), aE: s * 0.3, aD: -s * 0.3 }; // carne mole balançando
    case 'ovopodre': return { ...pes(9, 6, 0.6, 0.2), tilt: s * 0.19, dy: -a * 7, sq: a * 0.03, aE: s * 0.12, aD: s * 0.12, hat: -s * 0.12, hatY: -5 * a }; // joão-bobo
    case 'leiteazedo': return { ...pes(8, 9, 0.62, 0.1), tilt: s * 0.1, dy: -a * 8, sq: 0.025 * sin(ph * 2 - 1.2), aE: s * 0.4, aD: -s * 0.4 }; // caixa de quina em quina
    case 'pizzavencida': return { ...pes(19, 13, 0.55, 0.6), tilt: -0.06 + s * 0.07, dy: -l * 8, sq: 0.02 * sin(ph * 2), aE: s * 0.55, aD: -s * 0.55 }; // desfila
    case 'dogaoazedo': return { f1: [cos(ph) * 7, -a * 17, 0.2], f2: [-cos(ph) * 7, -a * 17, -0.2], dy: -a * 20, sq: a * 0.1 - 0.06, tilt: 0.04, aE: 0.5 * a, aD: -0.5 * a }; // pula feito mola
    case 'bananapassada': return { ...pes(16, 8, 0.6, 0.4), tilt: s * 0.16, dy: -l * 5, sq: 0.02 * s, aE: s * 0.28, aD: s * 0.28 }; // gingado
    case 'tomatepodre': return { ...pes(10, 8), tilt: s * 0.21, dy: -a * 9, sq: 0.05 * a - 0.03, aE: -s * 0.3, aD: -s * 0.3, hat: 0.16 * sin(ph - 1), hatY: -4 * a }; // rola para os lados
    case 'pipocamurcha': return { ...pes(11, 10, 0.58, 0.2), tilt: s * 0.06, dy: -l * 6, hat: 0.05 * sin(ph * 2), hatY: -13 * Math.abs(sin(ph * 2)), aE: s * 0.35, aD: -s * 0.35 }; // a pipoca pula no balde
    case 'hamburgao': return { ...pes(12, 8, 0.66, 0.15), tilt: s * 0.05, dy: -l * 7 + hit * 4, sq: l * 0.05 - hit * 0.07, hatY: -8 * l, aE: s * 0.2, aD: -s * 0.2 }; // o pão amassa a cada pisada
    case 'sorvetederretido': return { ...pes(8, 3, 0.72, 0.1), tilt: 0.05 * sin(t * 2.1), dy: 0, sq: 0.035 * sin(t * 3.1), hat: 0.12 * sin(ph - 1.2), hatY: 3 * sin(t * 3), aE: 0.16 * s, aD: 0.16 * s }; // escorrega derretendo
    case 'frangozumbi': return { ...pes(22, 22, 0.5, 0.9), tilt: 0.06 + 0.09 * sin(ph * 2), dy: -l * 6, hat: 0.18 * sin(ph * 2 - 1), hatY: -3 * l, aE: 0.35 + 0.35 * sin(ph * 2), aD: -0.35 - 0.35 * sin(ph * 2) }; // cisca e bate asa
    case 'cebolachorona': return { ...pes(9, 6, 0.64, 0.2), tilt: s * 0.05, dy: sin(t * 21) * 1.8, sq: 0.035 * sin(ph * 2), hat: 0.14 * sin(ph * 2 - 1.3), aE: 0.5 + 0.1 * sin(t * 21), aD: -0.5 - 0.1 * sin(t * 21) }; // soluça de tanto chorar
    case 'refrisemgas': return { ...pes(17, 13, 0.52, 0.6), tilt: s * 0.08, dy: -l * 7 + sin(t * 34), hatY: -7 * Math.abs(sin(ph * 2)), hat: 0.05 * sin(t * 30), aE: s * 0.5, aD: -s * 0.5 }; // chacoalha com pressão
    case 'rosquinhamofada': return { ...pes(12, 9), tilt: s * 0.3, dy: -a * 7, aE: -s * 0.3, aD: -s * 0.3 }; // vai rolando
    case 'pudimtremendao': return { ...pes(9, 6, 0.64, 0.1), tilt: 0.07 * sin(ph - 0.6), dy: -l * 4, sq: 0.09 * sin(ph * 2 - 0.7), hat: 0.2 * sin(ph * 2 - 1.8), hatY: 5 * sin(ph * 2 - 1.8), aE: 0.15 * s, aD: -0.15 * s }; // gelatina pura
    case 'peixepodre': return { f1: [cos(ph) * 9, -a * 16, 0.3 * s], f2: [-cos(ph) * 9, -a * 16, -0.3 * s], dy: -a * 21, tilt: -0.06 + 0.14 * sin(ph * 2), sq: a * 0.05 - 0.03, aE: 0.5 * s, aD: -0.5 * s }; // debate fora d'água
    case 'melanciabomba': return { ...pes(13, 9, 0.6, 0.2), tilt: s * 0.15, dy: -a * 8 + hit * 3, sq: 0.03 * a - hit * 0.03, hat: 0.1 * sin(ph * 2), aE: s * 0.35, aD: -s * 0.35 }; // bomba que rebola
    case 'marmitaesquecida': return { ...pes(10, 9, 0.6, 0.1), tilt: s * 0.07, dy: -a * 7, hat: -0.16 * Math.abs(sin(ph * 2)), hatY: -17 * Math.abs(sin(ph * 2)), aE: s * 0.3, aD: -s * 0.3 }; // a tampa bate
    case 'sushisamurai': return { ...pes(24, 8, 0.44, 0.7), tilt: 0.13, dy: 3 - l * 3, hat: 0.03 * s, aE: 0.55, aD: 0.1 + 0.04 * s }; // corrida baixa de samurai
    case 'abacatesombrio': return { ...pes(14, 11, 0.6, 0.3), tilt: 0.05 + s * 0.09, dy: -l * 7, sq: 0.02 * sin(ph * 2), hat: 0.2 * sin(ph * 2 - 1), aE: s * 0.4, aD: -s * 0.4 };
    case 'latadesardinha': return { ...pes(11, 11, 0.58, 0.1), tilt: s * 0.08 + 0.012 * sin(t * 40), dy: -a * 9, hat: 0.04 * sin(t * 34), hatY: -5 * a, aE: s * 0.3, aD: -s * 0.3 }; // lata chocalhando
    case 'linguicaenroscada': return { dy: -2 * a, tilt: 0.12 * sin(ph - 0.5), sq: 0.07 * sin(ph * 2) }; // serpenteia
    case 'condealho': return { f1: [-7, -20 + sin(t * 2.4 - 0.6) * 8, 0.35], f2: [3, -20 + sin(t * 2.4 - 1) * 8, 0.45], dy: -22 + sin(t * 2.4) * 8, tilt: 0.1, sq: 0.015 * sin(t * 2.4), aE: 0.5 + 0.12 * sin(t * 2.4), aD: -0.5 - 0.12 * sin(t * 2.4) }; // plana com a capa
    case 'brocolisbruto': return { ...pes(15, 17, 0.62, -0.25), tilt: s * 0.05, dy: -l * 9 + hit * 4, sq: l * 0.03 - hit * 0.05, hat: 0.07 * sin(ph * 2 - 1), hatY: 5 * hit, aE: s * 0.4, aD: -s * 0.4 }; // pisada de gorila
    case 'reichorume': return { dy: -3 * a, tilt: s * 0.05, sq: 0.06 * sin(ph * 2 - 0.6), hat: 0.09 * sin(ph - 0.9), hatY: -7 * Math.abs(sin(ph)), aE: s * 0.22, aD: -s * 0.22 }; // arrasta o saco
  } return null;
}

const SEM_MOSCA = new Set(['condealho', 'refrisemgas', 'sorvetederretido']);
/** Bichos e cheiro em volta, sempre em movimento. Fase 0 = atrás do boneco, 1 = na frente, 2 = na frente de quem está atacando (só os bichos). */
export function enfeitePodre(c: Ctx, id: string, t: number, fase: number) {
  const k = enemyBy.get(id); if (!k?.raid) return; const H = k.h, W = k.w;
  if (!SEM_MOSCA.has(id)) for (let i = 0; i < 3; i++) { const a = t * (2.2 + i * 0.5) + i * 2.1, frente = sin(a) > 0 ? 1 : 0; if (frente !== min(1, fase)) continue; obj(c, 'mosca', cos(a) * W * 0.62 + sin(t * 9 + i) * 7, -H * (0.78 - 0.16 * i) + sin(a * 1.7) * 26 + cos(t * 11 + i) * 5, 0.52 + 0.14 * sin(a), sin(t * 42 + i) * 0.28); }
  if (fase === 0) { if (id !== 'condealho' && id !== 'sushisamurai') vapor(c, 0, -H * 0.82, H * 0.3, t * 0.55, '#b9d850', 3, W * 0.3); if (id === 'condealho') for (let i = 0; i < 3; i++) { const a = t * 1.6 + i * 2.1; obj(c, 'morcego', cos(a) * W * 0.85, -H * 0.8 + sin(a * 1.5) * 40, 0.72, 0, 1, 0.5 + 0.5 * Math.abs(sin(t * 20 + i))); } return; }
  if (fase === 2) return;
  if (id === 'cebolachorona') for (const d of [-1, 1]) for (let i = 0; i < 2; i++) { const q = (t * 1.3 + i / 2) % 1; obj(c, 'lagrima', 28 + d * (30 + 60 * q), -130 - 34 * onda(q) + 120 * q * q, 0.5 * onda(q * 0.9 + 0.1), -d * 0.8 * (1 - q)); }
  if (id === 'refrisemgas') for (let i = 0; i < 5; i++) { const q = (t * 0.8 + i / 5) % 1; ell(c, (sorte(3, i) - 0.5) * 90 + sin(t * 4 + i) * 6, -320 - q * 70, 7 * onda(q) + 1, 7 * onda(q) + 1, '#f2dcc2', 2.6); }
  if (id === 'melanciabomba') for (let i = 0; i < 6; i++) { const a = i * 1.05 + t * 12, r = 12 + 22 * sorte(Math.floor(t * 18), i); risco(c, [38 + cos(a) * 8, -308 + sin(a) * 8, 38 + cos(a) * r, -308 + sin(a) * r], i % 2 ? '#ffe35a' : '#ffffff', 3.6, 3); }
  if (id === 'sorvetederretido' || id === 'pudimtremendao' || id === 'reichorume') { const cor = id === 'reichorume' ? '#a6e01e' : id === 'pudimtremendao' ? '#a5541c' : '#ff8fc0'; for (let i = 0; i < 3; i++) { const q = (t * 0.9 + i / 3) % 1, x = (i - 1) * W * 0.3 + 12 * sorte(4, i); if (q < 0.85) ell(c, x, -H * 0.3 + H * 0.3 * puxa(q / 0.85), 5.5, 8, cor, 3); else ell(c, x, 0, 16 * (q - 0.85) * 6, 5 * (q - 0.85) * 6, cor, 2.4); } }
}

/** Escudo da defesa: bolha grossa da cor do chefão, com brilho que gira. */
export function escudo(c: Ctx, id: string, t: number, k: number) {
  const e = enemyBy.get(id); if (!e || k <= 0.02) return; const cor = poder(id)?.cor ?? '#ffffff', H = e.h * 0.56, W = max(e.w * 0.8, H * 0.9), w = 1 + 0.02 * sin(t * 18); c.save(); c.translate(0, -e.h * 0.47); c.scale(k * w, k / w);
  c.beginPath(); c.ellipse(0, 0, W, H, 0, 0, 7); c.globalAlpha *= 0.26; c.fillStyle = cor; c.fill(); c.globalAlpha /= 0.26; c.lineWidth = 15; c.strokeStyle = INK; c.stroke(); c.lineWidth = 8; c.strokeStyle = cor; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#ffffff'; c.beginPath(); c.ellipse(0, 0, W - 11, H - 11, 0, 3.4, 4.5); c.stroke();
  for (let i = 0; i < 3; i++) { const a = t * 2.4 + i * 2.09; c.beginPath(); c.ellipse(0, 0, W, H, 0, a, a + 0.34); c.lineWidth = 9; c.lineCap = 'round'; c.strokeStyle = '#ffffff'; c.stroke(); } c.restore();
}

/** Nuvem tóxica no chão. `vida` = segundos que faltam. */
export function nuvemPodre(c: Ctx, id: string, x: number, y: number, r: number, vida: number, t: number, K: number) {
  const cor = poder(id)?.cor ?? '#9bd03a', f = min(1, vida * 1.6), q = r * f; c.save(); c.translate(x, y);
  c.beginPath(); c.ellipse(0, 0, q, q * K, 0, 0, 7); c.globalAlpha = 0.3; c.fillStyle = cor; c.fill(); c.globalAlpha = 0.9; c.lineWidth = 5; c.strokeStyle = cor; c.setLineDash([20, 13]); c.lineDashOffset = -t * 46; c.stroke(); c.setLineDash([]);
  c.globalAlpha = 0.5; for (let i = 0; i < 7; i++) { const a = i * 0.9 + t * 0.5, d = q * (0.2 + 0.52 * sorte(2, i)), s = q * (0.24 + 0.06 * sin(t * 3 + i)); massa(c, nuvem(cos(a) * d, sin(a) * d * K - 16 - 10 * sin(t * 2 + i), s, i, t * 0.5, 5, 0.66), cor, 2.4, false); }
  c.globalAlpha = 1; for (let i = 0; i < 5; i++) { const b = (t * 0.7 + i / 5) % 1; ell(c, (sorte(5, i) - 0.5) * q * 1.4, (sorte(6, i) - 0.5) * q * K - b * 70, 6 * onda(b) * f + 0.5, 6 * onda(b) * f + 0.5, cor, 2.4); } c.restore();
}

/** Pisada que levanta o chão em roda. k de 0 a 1. */
export function tremor(c: Ctx, id: string, x: number, y: number, r: number, k: number, t: number) {
  const cor = poder(id)?.cor ?? '#ffffff'; poca(c, x, y, r * 0.86 * onda(k * 0.7 + 0.2), cor, 3, t); anel(c, x, y, r * 1.03, k * 1.1, cor, 40); anel(c, x, y, r * 0.8, k * 1.2 - 0.12, '#ffffff', 22);
  for (let i = 0; i < 14; i++) { const a = i * 0.449, d = r * (0.35 + 0.62 * solta(k * 1.4)), px = x + cos(a) * d, py = y + sin(a) * d * 0.62, h = onda(cl(k * 1.25)) * (44 + 40 * sorte(7, i)); if (i % 2) fumaca(c, px, py - 8, 34, k * 1.1, '#efe2c8', i, t); else obj(c, 'pedra', px, py - h, 0.55 * (1 - puxa(k)), t * 7 + i); } estouro(c, x, y - 20, r * 0.4, k * 2.6, cor, 2);
}
