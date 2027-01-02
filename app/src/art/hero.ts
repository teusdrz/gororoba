import { weapons } from './arms';
import { boneco, estado, heroId } from './bonecos';
import { insignia, remendo } from './prestigio';
import { enfeite, passo } from './andar';
import { meiaVolta } from './andar-novos';
import { massa, nuvem } from './efeitos';
import { moveOf } from './attacks';
import { C, Ctx, INK, LINE, begin, box, ell, eye, glove, ink, limb, line, p2, poly, shade, shadow, spark, star, svg, ticks, wedge, print } from './pen';

export interface Look { corpo: string; cor: string; olhos: string; boca: string; cabelo: string; chapeu: string; oculos: string; roupa: string; bota: string; costas: string }
export const SLOTS = ['corpo', 'cor', 'olhos', 'boca', 'cabelo', 'chapeu', 'oculos', 'roupa', 'bota', 'costas'] as const;
export function parseLook(s: string): Look { const p = s.split(','); return Object.fromEntries(SLOTS.map((k, i) => [k, p[i] ?? 'nenhum'])) as unknown as Look; }

/** Ajuste fino do lugar do distintivo no peito de alguns personagens. */
const AJUSTE: Record<string, [number, number]> = {};
/** Quem usa capa leva o distintivo costurado nela também. */
const CAPA: Record<string, [number, number]> = { ninja: [25, -46], cangaceiro: [22, -43], bruxinha: [0, -31], princesagelo: [0, -29] };
export interface Pose {
  t: number; state?: 'idle' | 'walk' | 'climb' | 'fall' | 'dash' | 'down'; attack?: number; weapon?: string; ranged?: boolean; blink?: number | boolean; lookX?: number; lookY?: number; noShadow?: boolean; hurt?: boolean; cheer?: boolean;
  /** Toca aqui: 0 mão no lugar, 1 mão da frente no alto, batendo na de outra pessoa. A arma fica nas costas enquanto isso. */
  palma?: number;
  /** Quanto está andando (0 a 1) e a fase do passo: mudam devagar, então parar e sair é macio. */
  mv?: number; ph?: number;
  /** Olhando para longe da câmera (0 a 1) e quanto o corpo está de frente (0 lado, 1 frente). */
  up?: number; front?: number;
  /** Mola do corpo: estica e amassa. */
  sq?: number;
  /** Prestígio (0 a 11): o distintivo costurado na roupa. */
  prest?: number;
  /** Nível da arma na mão e se ela foi pintada de ouro. */
  nivelArma?: number; ouro?: boolean;
}

interface Body { d: string; top: number; face: number; hw: number; arm: number; mid: number; cloth: number }
const bodies: Record<string, Body> = {
  feijao: { d: 'M-30-60 Q-37-84-28-101 Q-19-117 3-116 Q30-114 35-89 Q38-74 33-60 Q39-20 1-19 Q-36-20-30-60Z', top: -113, face: -86, hw: 27, arm: -57, mid: 30, cloth: -58 },
  gota: { d: 'M7-130 Q9-108 25-91 Q43-70 37-42 Q29-19 0-19 Q-29-19-36-42 Q-43-68-24-90 Q-7-108 7-130Z', top: -108, face: -72, hw: 22, arm: -51, mid: 35, cloth: -49 },
  ovo: { d: 'M0-119 Q27-119 37-70 Q45-19 0-19 Q-45-19-37-70 Q-27-119 0-119Z', top: -117, face: -85, hw: 23, arm: -56, mid: 35, cloth: -57 },
  pera: { d: 'M0-119 Q24-120 26-94 Q27-79 39-60 Q53-19 0-19 Q-53-19-39-60 Q-27-79-26-94 Q-24-120 0-119Z', top: -117, face: -92, hw: 23, arm: -56, mid: 37, cloth: -64 },
  abacate: { d: 'M2-122 Q21-122 26-98 Q30-82 39-64 Q52-19 0-19 Q-52-19-39-62 Q-28-84-24-102 Q-17-122 2-122Z', top: -119, face: -92, hw: 21, arm: -58, mid: 37, cloth: -36 },
  cacto: { d: 'M-26-44 L-26-92 Q-26-121 0-121 Q26-121 26-92 L26-44 Q27-19 0-19 Q-27-19-26-44Z', top: -119, face: -90, hw: 24, arm: -57, mid: 25, cloth: -60 },
  cogumelo: { d: 'M-24-82 L24-82 Q38-19 0-19 Q-38-19-24-82Z', top: -124, face: -64, hw: 30, arm: -46, mid: 27, cloth: -46 },
  caracol: { d: 'M-22-104 Q-6-116 14-110 Q34-103 34-80 Q33-64 30-54 Q37-19 2-19 Q-32-19-28-52 Q-34-92-22-104Z', top: -109, face: -82, hw: 25, arm: -54, mid: 29, cloth: -55 },
  estrela: { d: 'M0-126 Q9-126 15-108 Q19-95 33-95 Q55-95 52-84 Q49-75 37-66 Q31-60 37-46 Q47-22 34-19 Q26-18 11-27 Q0-32-11-27 Q-26-18-34-19 Q-47-22-37-46 Q-31-60-37-66 Q-49-75-52-84 Q-55-95-33-95 Q-19-95-15-108 Q-9-126 0-126Z', top: -119, face: -76, hw: 17, arm: -57, mid: 32, cloth: -53 },
  polvinho: { d: 'M-34-46 Q-46-120 0-120 Q46-120 34-46 Q42-21 29-21 Q22-33 15-21 Q8-12 0-21 Q-8-33-15-21 Q-22-12-29-21 Q-42-21-34-46Z', top: -118, face: -82, hw: 29, arm: -56, mid: 34, cloth: -54 },
  vulcao: { d: 'M-17-116 Q-9-109-2-114 Q7-108 17-116 Q23-86 38-58 Q50-19 0-19 Q-50-19-38-58 Q-23-86-17-116Z', top: -113, face: -78, hw: 19, arm: -53, mid: 36, cloth: -50 },
  morcego: { d: 'M-24-104 L-34-132 Q-18-128-9-113 Q2-116 13-113 Q22-128 38-132 L29-102 Q38-84 33-60 Q38-19 1-19 Q-36-19-30-60 Q-35-86-24-104Z', top: -112, face: -85, hw: 26, arm: -57, mid: 30, cloth: -57 },
};

const colors = C as Record<string, string>;
export const skin = (l: Look) => colors[l.cor] ?? C.ceu;
const dark = (col: string) => shade(col, col === '#ffffff' ? -0.12 : -0.2), light = (col: string) => shade(col, 0.32);
const sleeve: Record<string, string> = { listrada: '#ffffff', praia: C.ceu, moletom: C.uva, junina: C.tomate, chuva: C.manga, dez: C.limao, dolma: '#ffffff', terno: '#2b2f45', carnaval: C.chiclete, heroi: C.ceu, espacial: '#eef1f6', armadura: C.cinza };
const pants: Record<string, string> = { macacao: '#3b6cff', terno: '#2b2f45', espacial: '#eef1f6', heroi: C.ceu, armadura: C.cinza, dolma: '#4a5072', colete: '#7a5a3a', junina: '#3b6cff', dez: '#ffffff' };

/** Marcas próprias de cada corpo: é o que faz cada um parecer um bicho, e não um molde. */
function marks(c: Ctx, id: string, col: string, t: number, back: boolean) {
  const d = dark(col), l = light(col);
  switch (id) {
    case 'feijao': ticks(c, [-20, -98, -15, -101, -23, -90, -21, -94, 25, -50, 28, -54], d, 2.2); ell(c, -22, -76, 2.2, 2.2, d, 0); ell(c, -17, -69, 1.6, 1.6, d, 0); break;
    case 'gota': svg(c, 'M-25-66 Q-27-80-14-94', null, 4.5, '#fff'); ell(c, -27, -55, 2.4, 3, '#fff', 0); for (const [x, y, r] of [[24, -34, 3.4], [16, -27, 2.2], [-20, -30, 2.6]]) ell(c, x, y, r, r, null, 1.6); break;
    case 'ovo': ticks(c, [-20, -100, -16, -105, -14, -108, -9, -112], '#fff', 3.4); for (const [x, y] of [[-26, -68], [27, -70], [-21, -61], [24, -61]]) ell(c, x, y, 1.6, 1.6, d, 0); break;
    case 'pera': for (const [x, y] of [[-18, -80], [-28, -58], [27, -58], [-22, -46], [30, -44], [-10, -106], [16, -108]]) ell(c, x, y, 1.7, 1.7, d, 0); svg(c, 'M-17-96 Q-16-108-8-112', null, 3.6, '#fff'); break;
    case 'abacate': if (!back) { svg(c, 'M4-78 Q16-78 22-58 Q30-26 2-26 Q-26-26-20-56 Q-12-78 4-78Z', '#f4f0a0', 2.6); ell(c, 3, -44, 13, 13.5, '#a3622f', 3); ell(c, -2, -49, 3, 4, '#d99a5e', 0, 0.4); } ticks(c, [-27, -70, -29, -66, 30, -72, 32, -68, -14, -108, -11, -112], d, 2); break;
    case 'cacto': for (const x of [-13, 1, 15]) svg(c, `M${x} -114 Q${x + (x - 1) * 0.12} -80 ${x} -62`, null, 1.8, d); for (const [x, y] of [[-20, -102], [-7, -108], [8, -106], [21, -100], [-20, -72], [21, -74]]) ticks(c, [x, y, x - 3, y - 4, x, y, x + 3, y - 4]); break;
    case 'caracol': ticks(c, [24, -66, 28, -64, 22, -60, 27, -57], d, 2.2); svg(c, 'M-20-96 Q-14-104-6-106', null, 3.4, '#fff'); break;
    case 'estrela': for (const [x, y] of [[-34, -84], [36, -84], [0, -112], [-6, -106], [6, -104], [-28, -32], [28, -32], [-40, -87], [42, -87]]) ell(c, x, y, 1.9, 1.9, d, 0); svg(c, 'M-9-102 Q-9-110-5-116', null, 3.4, '#fff'); break;
    case 'polvinho': for (const [x, y, r] of [[-22, -104, 5], [-12, -111, 3], [27, -100, 4], [21, -109, 2.5]]) ell(c, x, y, r, r * 0.8, l, 1.6); break;
    case 'vulcao': svg(c, 'M-18-116 Q-9-109-2-114 Q7-108 17-116 Q17-98 12-90 Q9-84 7-94 Q4-101 1-92 Q0-72-5-76 Q-8-82-8-94 Q-12-102-14-94Z', C.laranja, 2.8); svg(c, 'M-10-112 Q-3-106 4-110 Q8-106 11-110 Q9-100 7-100 Q2-108-1-98 Q-5-102-8-104Z', C.manga, 0); ticks(c, [-24, -58, -20, -62, 26, -60, 30, -56, -30, -46, -26, -49], d, 2.2); break;
    case 'morcego': svg(c, 'M-26-108 L-30-124 Q-20-121-15-112Z M27-107 L34-124 Q24-121 18-111Z', C.chiclete, 0); ticks(c, [-4, -110, -2, -105, 3, -111, 4, -106, 10, -110, 9, -105], d, 2.2); break;
  }
  void t;
}
/** Partes que ficam atrás do corpo. */
function behind(c: Ctx, id: string, col: string, t: number, sway: number) {
  if (id === 'caracol') { c.save(); c.translate(-27, -56); c.rotate(-0.12 + sway * 0.05); ell(c, -4, 0, 31, 33, '#e8a04c'); svg(c, 'M-4 0 Q4-6 8 2 Q8 14-6 14 Q-22 12-22-4 Q-20-22-2-23 Q18-22 22-2', null, 3.4); ticks(c, [-26, -12, -31, -15, -30, 4, -35, 5, -22, 20, -26, 24, -8, 28, -8, 33, -16, -24, -18, -29], '#b8702a', 2.6); svg(c, 'M-24-12 Q-18-24-8-27', null, 3.2, '#ffe0ae'); c.restore(); }
  if (id === 'morcego') for (const k of [1, 0]) { c.save(); c.translate(-20 + k * 6, -62); c.rotate(-0.35 - k * 0.2 + sway * 0.16 + Math.sin(t * 3) * 0.06); svg(c, 'M0 4 Q-12-24-44-30 Q-38-18-44-8 Q-34-10-30 0 Q-22-5-16 6 Q-8 2 0 10Z', k ? dark(col) : '#4a5072', 3.8); ticks(c, [-6, 0, -40, -27, -8, 2, -40, -9], INK, 1.8); c.restore(); }
  if (id === 'cacto') for (const k of [-1, 1]) { c.save(); c.scale(k, 1); svg(c, 'M20-76 Q40-72 38-92 Q38-100 31-100 Q25-100 25-92 Q25-86 20-88Z', col, 3.8); ticks(c, [32, -94, 29, -97, 33, -84, 36, -87]); c.restore(); }
}
/** Partes que saem do topo da cabeça, somem se houver chapéu. */
function crest(c: Ctx, id: string, b: Body, col: string, t: number, sway: number) {
  c.save(); c.translate(0, b.top); c.rotate(sway * 0.05);
  switch (id) {
    case 'feijao': svg(c, 'M3 2 Q0-10 4-16', null, 3.8); svg(c, 'M4-15 Q-14-30-19-15 Q-9-8 4-15Z', C.limao, 3.2); svg(c, 'M4-15 Q8-32 24-26 Q20-13 4-15Z', '#6fdc5a', 3.2); ticks(c, [-13, -18, -3, -15, 18, -24, 9, -18], INK, 1.3); break;
    case 'pera': case 'abacate': svg(c, 'M0 3 Q-3-8 3-14', null, 7); svg(c, 'M0 3 Q-3-8 3-14', null, 3, '#a3622f'); if (id === 'pera') { svg(c, 'M2-9 Q14-24 27-12 Q16-2 2-9Z', C.limao, 3.2); ticks(c, [6, -10, 20, -12], INK, 1.3); } break;
    case 'cacto': for (let i = 0; i < 5; i++) { c.save(); c.translate(2, -5); c.rotate(i * 1.256 + 0.2); ell(c, 0, -7, 4.6, 6.5, C.chiclete, 3); c.restore(); } ell(c, 2, -5, 4, 4, C.manga, 2.8); break;
    case 'caracol': for (const k of [-1, 1]) { const w = Math.sin(t * 2.4 + k) * 2 + sway * 3; svg(c, `M${6 + k * 9} 4 Q${6 + k * 12} -10 ${6 + k * 14 + Math.round(w)} -18`, null, 8.6); svg(c, `M${6 + k * 9} 4 Q${6 + k * 12} -10 ${6 + k * 14 + Math.round(w)} -18`, null, 4, col); ell(c, 6 + k * 14 + w, -21, 5.5, 5.5, col, 3.4); ell(c, 7 + k * 14 + w, -22, 2, 2, INK, 0); } break;
    case 'vulcao': for (let i = 0; i < 3; i++) { const q = (t * 0.55 + i / 3) % 1; c.globalAlpha = q < 0.8 ? 1 : (1 - q) * 5; ell(c, -4 + i * 4 + Math.sin(q * 6 + i) * 4, -8 - q * 34, 3 + q * 6, 3 + q * 5.5, i % 2 ? '#d9dce4' : '#fff', 2.4); } c.globalAlpha = 1; break;
  }
  c.restore();
}

function outfit(c: Ctx, id: string, b: Body, t: number, back: boolean) {
  const y = b.cloth, h = -17 - y;
  const fill = (col: string, yy = y) => { c.fillStyle = col; c.fillRect(-64, yy, 128, -yy); c.fillStyle = 'rgba(18,18,40,.11)'; c.beginPath(); c.ellipse(-40, -34, 24, 44, 0.2, 0, 7); c.fill(); line(c, [-64, yy, 64, yy], LINE); };
  const seam = (yy: number, col = 'rgba(18,18,18,.55)') => { c.setLineDash([4, 3.4]); line(c, [-60, yy, 60, yy], 1.5, col); c.setLineDash([]); };
  const folds = () => ticks(c, [-31, y + 12, -23, y + 16, 33, y + 13, 26, y + 17, -30, y + 24, -25, y + 26], 'rgba(18,18,18,.6)', 1.6);
  switch (id) {
    case 'listrada': fill('#fff'); c.fillStyle = C.tomate; for (let i = 0; i < 4; i++) c.fillRect(-60, y + 8 + i * 11, 120, 5); c.fillStyle = 'rgba(18,18,40,.10)'; c.beginPath(); c.ellipse(-40, -34, 24, 44, 0.2, 0, 7); c.fill(); line(c, [-60, y + 4.500, 60, y + 4.500], 1.6); folds(); break;
    case 'macacao': fill('#3b6cff', y + 13); if (!back) { svg(c, `M-13 ${y + 14} L-12 ${y - 5} Q-12 ${y - 8} -9 ${y - 8} L17 ${y - 8} Q20 ${y - 8} 20 ${y - 5} L21 ${y + 14}`, '#3b6cff', 3.6); box(c, -4, y + 1, 16, 11, 3, '#5f88ff', 2.8); ticks(c, [-4, y + 5, 12, y + 5], INK, 1.3); } line(c, [-11, y - 6, -23, y - 30], 6, '#3b6cff'); line(c, [19, y - 6, 28, y - 30], 6, '#3b6cff'); if (!back) { ell(c, -10, y - 4, 3.4, 3.4, C.manga, 2.6); ell(c, 18, y - 4, 3.4, 3.4, C.manga, 2.6); } seam(y + 18, '#cfe0ff'); svg(c, `M4 ${y + 20} L4 -14 M-24 ${y + 24} Q-16 ${y + 30} -12 ${y + 22} M32 ${y + 24} Q24 ${y + 30} 21 ${y + 22}`, null, 2.4); break;
    case 'praia': fill('#23a8d8'); for (const [x, yy, k, r] of [[-22, 13, C.manga, 0], [-2, 27, C.chiclete, 0.5], [25, 12, '#fff', 0.3], [-26, 34, '#fff', 0.8], [19, 34, C.manga, 0.1]] as const) { for (let i = 0; i < 5; i++) { c.save(); c.translate(x, y + yy); c.rotate(r + i * 1.256); ell(c, 0, -4, 2.4, 3.6, k, 1.7); c.restore(); } ell(c, x, y + yy, 1.8, 1.8, C.laranja, 0); } if (!back) { poly(c, [-7, y, 5, y + 13, 18, y], C.creme, 3); svg(c, `M5 ${y + 13} L5 -14`, null, 2.4); } break;
    case 'moletom': fill(C.uva); if (!back) { svg(c, `M-14 -17 L-9 ${y + 20} L20 ${y + 20} L25 -17`, dark(C.uva), 2.8); svg(c, `M-10 ${y} Q5 ${y + 12} 20 ${y}`, dark(C.uva), 3); line(c, [0, y + 6, -1, y + 17], 2.6, '#fff'); line(c, [10, y + 6, 11, y + 15], 2.6, '#fff'); } else svg(c, `M-18 ${y} Q2 ${y + 26} 22 ${y}`, dark(C.uva), 3); seam(-24, '#d9c4ff'); folds(); break;
    case 'junina': fill(C.tomate); c.fillStyle = 'rgba(18,18,18,.72)'; for (let i = -42; i < 50; i += 15) c.fillRect(i, y, 5.500, h + 8); c.globalAlpha = 0.8; for (let i = 6; i < h + 4; i += 13) c.fillRect(-60, y + i, 120, 5); c.globalAlpha = 1; c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = -34; i < 50; i += 15) c.fillRect(i, y, 1.200, h + 8); if (!back) { box(c, -25, y + 13, 13, 13, 2, C.manga, 2.6); ticks(c, [-23, y + 15, -21, y + 17, -14, y + 24, -16, y + 22], INK, 1.2); poly(c, [-6, y, 5, y + 10, 16, y], '#fff', 2.8); } break;
    case 'chuva': fill(C.manga); if (!back) { svg(c, `M7 ${y} L7 -12`, null, 3); for (const i of [9, 21, 33]) { ell(c, 13, y + i, 2.700, 2.700, '#fff', 2.4); } box(c, -26, y + 20, 15, 10, 3, '#ffb300', 2.600); } c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(-60, -27, 120, 4); folds(); break;
    case 'dez': fill(C.limao); c.fillStyle = C.manga; c.fillRect(-60, y, 120, 5); line(c, [-60, y + 5, 60, y + 5], 2.4); c.font = "900 25px 'Archivo Variable', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineWidth = 3.600; c.strokeStyle = INK; c.fillStyle = C.manga; print(c, '10', back ? 0 : 5, y + 31); seam(-22, '#d9ffd0'); break;
    case 'dolma': fill('#fff'); if (!back) { svg(c, `M-6 ${y} Q8 ${y + 15} 22 ${y} L16 ${y + 13} L7 ${y + 10} L0 ${y + 14}Z`, C.tomate, 3); svg(c, `M-4 ${y + 12} L-2 -14`, null, 2.4); for (const i of [17, 27, 37]) { ell(c, 1, y + i, 2.300, 2.300, INK, 0); ell(c, 14, y + i, 2.300, 2.300, INK, 0); } } folds(); break;
    case 'terno': fill('#343a56'); if (!back) { poly(c, [-9, y, 22, y, 7, y + 26], '#fff', 3); svg(c, `M-9 ${y} L-18 ${y + 9} L-10 ${y + 12} L7 ${y + 28} L23 ${y + 12} L31 ${y + 8} L22 ${y}`, '#4a5178', 2.800); svg(c, `M3 ${y + 1} L11 ${y + 1} L9 ${y + 7} L12 ${y + 20} L7 ${y + 25} L2 ${y + 20} L5 ${y + 7}Z`, C.tomate, 2.600); ticks(c, [4, y + 12, 10, y + 10, 4, y + 17, 10, y + 15], '#fff', 1.300); ell(c, 7, y + 34, 2, 2, INK, 0); svg(c, `M-28 ${y + 19} L-20 ${y + 17}`, null, 3.200, C.manga); } else line(c, [0, y + 10, 0, -14], 2.4); break;
    case 'colete': fill('#c9763a'); if (!back) { c.fillStyle = C.creme; c.fillRect(-4, y, 18, h + 8); for (let i = 5; i < h; i += 6) ticks(c, [-2, y + i, 12, y + i], 'rgba(18,18,18,.35)', 1.2); line(c, [-4, y, -4, -8], 3); line(c, [14, y, 14, -8], 3); for (const [x, yy] of [[-28, 10], [-28, 25], [19, 10], [19, 25]]) { box(c, x, y + yy, 15, 12, 3, '#dd8c4e', 2.600); ticks(c, [x + 1, y + yy + 4, x + 14, y + yy + 4], INK, 1.300); ell(c, x + 7.500, y + yy + 5, 1.300, 1.300, C.manga, 0); } } seam(-22, '#ffe3c4'); break;
    case 'carnaval': { const cs = [C.chiclete, C.manga, C.menta, C.uva]; fill(C.chiclete); let k = 0; for (let yy = 0; yy < h + 16; yy += 13) for (let x = -42 + ((yy / 13) % 2) * 6.500; x < 50; x += 13) poly(c, [x, y + yy - 6.500, x + 6.500, y + yy, x, y + yy + 6.500, x - 6.500, y + yy], cs[k++ % 4], 1.900); line(c, [-60, y + 1, 60, y + 1], 6, C.ouro); for (let x = -34; x < 40; x += 9) ell(c, x, y + 1, 2.200, 2.200, '#fff', 1.800); spark(c, 8 + Math.sin(t * 1.300) * 12, y + 20, 6 + Math.sin(t * 3) * 2, '#fff', 0); break; }
    case 'heroi': fill('#2a8be0'); c.fillStyle = C.tomate; c.fillRect(-60, -33, 120, 34); line(c, [-60, -33, 60, -33], 2.800); if (!back) { box(c, -34, -36, 74, 7, 2, C.manga, 2.600); box(c, 1, -38, 13, 11, 3, '#fff', 2.600); svg(c, `M-9 ${y + 4} L23 ${y + 4} L18 ${y + 15} L7 ${y + 22} L-4 ${y + 15}Z`, C.manga, 2.800); svg(c, `M9 ${y + 5} L2 ${y + 13} L7 ${y + 13} L4 ${y + 20} L13 ${y + 11} L8 ${y + 11}Z`, C.tomate, 1.600); } break;
    case 'espacial': fill('#eef1f6'); line(c, [-60, y + 4, 60, y + 4], 5.500, C.laranja); if (!back) { box(c, -10, y + 11, 31, 19, 5, '#3a4a78', 2.800); ell(c, -3, y + 18, 2.800, 2.800, C.tomate, 1.800); ell(c, 6, y + 18, 2.800, 2.800, C.manga, 1.800); box(c, 11, y + 15, 7, 6, 1, C.menta, 1.800); ticks(c, [-5, y + 25, 16, y + 25], '#fff', 1.800); box(c, -30, y + 13, 10, 7, 1, C.tomate, 2.200); } svg(c, `M-30 ${y + 34} Q0 ${y + 40} 34 ${y + 34}`, null, 2.200); folds(); break;
    case 'armadura': fill('#a9b0c0'); if (!back) { svg(c, `M-16 ${y + 6} Q5 ${y} 27 ${y + 6} L23 ${y + 28} Q5 ${y + 36} -12 ${y + 28}Z`, '#dfe4ee', 3); svg(c, `M5 ${y + 3} L5 ${y + 32}`, null, 2.200); for (const [x, yy] of [[-11, 10], [21, 10], [-8, 25], [18, 25]]) ell(c, x, y + yy, 1.900, 1.900, INK, 0); svg(c, `M-10 ${y + 13} Q-9 ${y + 22} -6 ${y + 25}`, null, 2.600, '#fff'); } for (let i = 0; i < 2; i++) svg(c, `M-40 ${-28 + i * 7} Q0 ${-21 + i * 7} 40 ${-28 + i * 7}`, null, 2.200); break;
  }
}

/** Bota macia: cano, vinco no peito do pé, sola. */
function boot(c: Ctx, id: string, x: number, y: number, r: number, t: number) {
  c.save(); c.translate(x, y); c.rotate(r); const round = 'M-8.500-16 Q-9-19-6-19 L5.500-19 Q8-19 7.500-15 L8-11 Q20-11 21.500-3 Q22 2.500 17 2.500 L-8 2.500 Q-12 2.500-11-3Z'; const crease = 'M12-10 Q15.500-7.500 15.500-3.500';
  const sole = (col: string) => { svg(c, 'M-11-.500 L21.500-.500 Q21.500 3 17 3 L-8 3 Q-11.500 3-11-.500Z', col, 2.800); };
  switch (id) {
    case 'tenis': svg(c, 'M-9-14 Q-9-16-7-16 L5-16 Q9-12 13-10 Q22-8 21.500-1 L-11-1 Q-11-8-9-14Z', C.tomate, 3.600); svg(c, 'M-10-1.500 L21.500-1.500 Q22 3 17 3 L-8 3 Q-11.500 3-10-1.500Z', '#fff', 2.800); ticks(c, [4, -13, 9, -10, 7, -15, 12, -12], '#fff', 2); svg(c, 'M-7-4 Q0-12 9-4', null, 2.400, '#fff'); break;
    case 'galocha': svg(c, 'M-9-24 Q-9-26-6-26 L6-26 Q9-26 8.500-22 L9-12 Q22-12 23-3 Q23 3 18 3 L-9 3 Q-13 3-12-3Z', C.manga, 3.800); svg(c, 'M-9-21 L8.500-21', null, 2.600); svg(c, 'M-6-17 Q-7-8-6-4', null, 2.800, '#fff3b0'); sole('#e79b00'); break;
    case 'chinelo': svg(c, 'M-10-8 Q-9-13-2-13 Q6-13 9-9 Q18-8 19-3 L-10-3Z', '#ffe0c4', 2.800); svg(c, 'M-11-3.500 L21-3.500 Q23 2.500 18 2.500 L-8 2.500 Q-12 2.500-11-3.500Z', C.ceu, 3.200); svg(c, 'M-2-4 Q6-15 15-4', null, 6.700); svg(c, 'M-2-4 Q6-15 15-4', null, 3, C.manga); break;
    case 'coturno': svg(c, 'M-9-25 Q-9-28-6-28 L6-28 Q9-28 8.500-24 L9-12 Q22-12 23-3 L23 1 L-12 1 L-12-3Z', '#3d4262', 3.800); ticks(c, [1, -24, 8, -22, 1, -19, 8, -17, 2, -14, 9, -12], '#fff', 1.900); svg(c, 'M-12-.500 L23-.500 L22.500 4 L17 4 L16 2.500 L11 2.500 L10 4 L4 4 L3 2.500 L-2 2.500 L-3 4 L-11 4Z', C.laranja, 2.600); break;
    case 'pantufa': svg(c, 'M-11-11 Q-11-19 1-18 Q10-18 12-14 Q27-13 27-3 Q26 4 8 3.500 L-9 3.500 Q-16-2-11-11Z', C.limao, 3.800); eye(c, 13, -15, 5, 0.3); eye(c, 21, -13, 4.200, 0.3); for (const i of [25, 21, 17]) poly(c, [i, 1, i + 4, 1, i + 2, 5.500], '#fff', 1.900); ticks(c, [-6, -13, -3, -15, -8, -8, -6, -10], dark(C.limao), 2); break;
    case 'patins': svg(c, round, C.chiclete, 3.600); svg(c, crease, null, 2); ticks(c, [1, -16, 7, -15, 1, -12, 7, -11], '#fff', 1.900); line(c, [-8, 5, 19, 5], 3.600); for (const i of [-5, 5, 15]) { ell(c, i, 9, 4.400, 4.400, C.manga, 2.800); ell(c, i, 9, 1.300, 1.300, INK, 0); } break;
    case 'palhaco': svg(c, 'M-9-15 Q-9-18-6-18 L5-18 Q8-17 8-12 Q34-17 37-4 Q36 3 24 3 L-8 3 Q-12 3-11-3Z', C.tomate, 3.800); svg(c, 'M20-13 Q25-8 24-3', null, 2.200); ell(c, 29, -7, 3.200, 2.500, '#ff9aa5', 0); sole('#fff'); break;
    case 'foguete': svg(c, round, C.laranja, 3.800); box(c, -10, -1, 30, 6, 2, '#cfd5e0', 2.800); svg(c, `M-7 6 Q-4 ${15 + Math.round(Math.sin(t * 34) * 3)} -1 6Z M3 6 Q7 ${18 + Math.round(Math.cos(t * 38) * 3)} 11 6Z`, C.manga, 2.400); svg(c, 'M-4-14 L4-14 M-4-10 L4-10', null, 2.200, '#fff'); break;
    default: svg(c, round, '#fff', 3.800); svg(c, crease, null, 1.900); svg(c, 'M-8-13.500 L7.500-13.500', null, 1.900); svg(c, 'M-10.500-1.500 L21-1.500', null, 1.700);
  }
  c.restore();
}

function back(c: Ctx, id: string, b: Body, t: number, sway: number) {
  const y = b.arm; const w = sway + Math.sin(t * 2.600) * 0.250;
  switch (id) {
    case 'mochila': c.save(); c.translate(-b.mid - 6, y); c.rotate(sway * 0.050); box(c, -23, -18, 36, 50, 13, C.tomate); svg(c, 'M-23 2 Q-6 8 13 2', null, 2.600); box(c, -28, 9, 22, 19, 6, dark(C.tomate), 3.200); ticks(c, [-25, 14, -9, 14], INK, 1.400); box(c, -12, -6, 8, 7, 2, C.manga, 2.200); svg(c, 'M-10-18 Q-5-27 0-18', null, 3.400); svg(c, 'M-19-8 Q-18-14-13-15', null, 2.600, '#ff9aa5'); c.restore(); break;
    case 'capa': svg(c, `M-16 ${y - 14} Q${-50 - Math.round(w * 9)} ${y + 6} ${-64 - Math.round(w * 13)} -13 Q${-55 - Math.round(w * 9)} -20 ${-47 - Math.round(w * 9)} -12 Q${-40 - Math.round(w * 6)} -18 ${-31 - Math.round(w * 5)} -8 L8 ${y - 14}Z`, C.tomate); svg(c, `M-20 ${y + 2} Q${-42 - Math.round(w * 7)} ${y + 18} ${-50 - Math.round(w * 9)} -19 M-14 ${y + 14} Q-30 -30 ${-35 - Math.round(w * 6)} -17`, null, 2.200); break;
    case 'violao': c.save(); c.translate(-b.mid - 6, y); c.rotate(-0.500 + sway * 0.060); box(c, -4, -62, 8, 46, 2, '#6b3413', 3.200); ticks(c, [-4, -54, 4, -54, -4, -46, 4, -46, -4, -38, 4, -38, -4, -30, 4, -30], '#d9b48a', 1.400); box(c, -7, -73, 14, 15, 3, '#4a2410', 3); svg(c, 'M0-22 Q13-22 13-11 Q12-3 16 2 Q22 12 17 21 Q12 28 0 28 Q-12 28-17 21 Q-22 12-16 2 Q-12-3-13-11 Q-13-22 0-22Z', '#dc8a3c'); svg(c, 'M-11-13 Q-9-18-4-19', null, 2.600, '#ffd9a0'); ell(c, 0, 0, 6, 6, INK, 0); box(c, -8, 13, 16, 4, 1, INK, 0); ticks(c, [-2, -58, -2, 14, 2, -58, 2, 14], '#fff', 0.900); c.restore(); break;
    case 'asas': for (const k of [0, 1]) { c.save(); c.translate(-14, y - 6); c.rotate(-0.300 - k * 0.350 + w * 0.180); svg(c, 'M0 0 Q-20-30-55-27 Q-48-17-55-11 Q-43-9-47 1 Q-35 1-35 9 Q-17 13 0 8Z', k ? '#fff' : '#cfeee8', 3.600); svg(c, 'M-12-4 Q-26-17-47-20 M-12 0 Q-26-8-46-9 M-12 4 Q-24 1-38 1', null, 1.800); c.restore(); } break;
    case 'cauda': { const q = Math.round(w * 9); svg(c, `M-10-30 Q-40-14-56-24 Q-72 ${-36 + q}-70 ${-56 + q} Q-52 ${-48 + q}-46-44 Q-26-46-10-48Z`, C.limao); svg(c, `M-14-34 Q-38-24-54-34 Q-62 ${-42 + q}-64 ${-48 + q}`, null, 2.600, '#c9f0a8'); for (const [x, yy] of [[-26, -44], [-38, -44], [-50, -46]]) poly(c, [x - 6, yy, x - 1, yy - 12, x + 6, yy], C.manga, 2.800); break; }
    case 'guardasol': c.save(); c.translate(-b.mid + 4, y + 10); c.rotate(-0.220 + sway * 0.050); box(c, -3, -112, 6, 112, 2, '#fff', 3); svg(c, 'M-52-104 Q0-162 52-104 Q36-114 26-104 Q12-114 0-104 Q-12-114-26-104 Q-36-114-52-104Z', C.manga); svg(c, 'M-26-104 Q-18-130 0-132 Q18-130 26-104 Q12-114 0-104 Q-12-114-26-104Z', C.tomate, 3); svg(c, 'M-38-114 Q-26-126-12-130', null, 2.800, '#fff3b0'); ell(c, 0, -134, 3, 3, INK, 0); c.restore(); break;
    case 'jato': for (const x of [-22, -6]) { box(c, -b.mid + x - 4, y - 24, 16, 48, 7, '#cfd5e0', 3.600); box(c, -b.mid + x - 4, y - 24, 16, 15, 6, C.tomate, 3); ticks(c, [-b.mid + x, y - 4, -b.mid + x, y + 14], '#fff', 2.600); svg(c, `M${-b.mid + x - 1} ${y + 25} Q${-b.mid + x + 4} ${y + 44 + Math.round(Math.sin(t * 30 + x) * 6)} ${-b.mid + x + 9} ${y + 25}Z`, C.manga, 2.800); } box(c, -b.mid - 20, y - 8, 22, 8, 2, '#5a6070', 2.800); break;
    case 'borboleta': for (const k of [1, -1]) { c.save(); c.translate(-10, y - 2); c.scale(0.780 + w * 0.160, k); c.rotate(-0.250); svg(c, 'M0 0 Q-20-46-56-42 Q-68-14-34-2 Q-14 4 0 0Z', k > 0 ? C.uva : C.laranja, 3.600); svg(c, 'M-10-6 Q-24-32-50-36 M-12-4 Q-32-18-54-20', null, 1.800); ell(c, -41, -24, 7.500, 7.500, C.manga, 2.600); ell(c, -41, -24, 3, 3, INK, 0); c.restore(); } break;
  }
}

/** O que se vê quando o personagem anda para longe da câmera. */
function behindUp(c: Ctx, id: string, col: string, t: number, sway: number) {
  if (id === 'caracol') { c.save(); c.translate(29, 4); c.scale(1.05, 1.05); behind(c, id, col, t, sway); c.restore(); }
  else if (id === 'cacto') behind(c, id, col, t, sway);
  else if (id === 'morcego') for (const k of [1, -1]) { c.save(); c.scale(k, 1); c.translate(14, 0); behind(c, id, col, t, sway); c.restore(); }
}
function backUp(c: Ctx, id: string, b: Body, t: number, sway: number) {
  const y = b.arm, m = b.mid, w = Math.round(sway * 5 + Math.sin(t * 2.6) * 2);
  switch (id) {
    case 'capa': svg(c, `M${-m * 0.7} ${y - 14} Q0 ${y - 22} ${m * 0.7} ${y - 14} Q${m + 8} ${y + 20} ${m + 8 + w} -14 Q${m * 0.6 + w} -5 ${m * 0.35 + w} -13 Q${w} -4 ${-m * 0.35 + w} -13 Q${-m * 0.6 + w} -5 ${-m - 8 + w} -14 Q${-m - 8} ${y + 20} ${-m * 0.7} ${y - 14}Z`, C.tomate); svg(c, `M-10 ${y - 6} Q-16 -34 ${-14 + w} -16 M10 ${y - 6} Q16 -34 ${16 + w} -16`, null, 2.2); break;
    case 'asas': case 'borboleta': for (const k of [1, -1]) { c.save(); c.scale(k, 1); c.translate(10, 0); back(c, id, b, t, sway); c.restore(); } break;
    case 'violao': c.save(); c.translate(m + 6, 0); back(c, id, b, t, sway); c.restore(); break;
    case 'mochila': c.save(); c.translate(m + 10, 4); back(c, id, b, t, sway); c.restore(); break;
    case 'jato': c.save(); c.translate(m + 14, 0); back(c, id, b, t, sway); c.restore(); break;
    case 'cauda': c.save(); c.translate(12, 6); back(c, id, b, t, sway); c.restore(); break;
    case 'guardasol': back(c, id, b, t, sway); break;
  }
}

function hair(c: Ctx, id: string, b: Body, hatOn: boolean, sway: number, up: boolean) {
  const w = b.hw / 26; const HC = '#26242e', hi = '#5d5a70';
  c.save(); c.translate(0, b.top); c.scale(w, 1); c.rotate(sway * 0.025);
  const strands = (d: string, col: string) => svg(c, d, null, 2, col);
  if (!hatOn) switch (id) {
    case 'topete': svg(c, 'M-22 10 Q-27-9-7-11 Q-8-24 13-27 Q34-28 35-14 Q34-5 25-5 Q24 2 25 10 Q4 0-22 10Z', HC, 3.200); strands('M-1-13 Q8-22 24-21 M4-8 Q14-14 28-13 M-16 2 Q-14-5-8-7', hi); break;
    case 'black': svg(c, 'M-28 26 Q-42 20-39 8 Q-50-2-41-14 Q-42-28-27-31 Q-20-45-3-41 Q14-50 26-37 Q42-36 42-20 Q52-8 42 5 Q46 19 31 24 Q29 5 1 4 Q-24 4-28 26Z', HC, 3.200); strands('M-30-14 q4-6 9-5 M-14-30 q5-5 10-3 M10-34 q6-2 9 3 M28-22 q6 1 7 7 M-32 4 q3-5 8-4 M0-18 q5-4 9-1 M18-8 q5-2 8 2 M-14-10 q4-4 8-2', hi); break;
    case 'moicano': svg(c, 'M-22 8 Q-25-2-31-12 Q-22-14-16-9 Q-20-24-13-31 Q-5-26-1-17 Q0-32 10-38 Q16-30 15-18 Q22-27 31-25 Q30-10 23 6 Q0-4-22 8Z', C.chiclete, 3.600); strands('M-12-9 Q-14-20-12-25 M3-15 Q5-27 9-31 M16-10 Q20-18 26-20', '#ffc3e6'); break;
    case 'raio': svg(c, 'M-18 8 L-31-15 Q-20-14-10-10 L-7-40 Q4-28 9-17 L27-36 Q26-22 21-11 L38-13 Q32-1 22 9 Q2-2-18 8Z', C.manga, 3.600); strands('M-20-9 L-13-3 M-3-29 L0-10 M22-26 L15-10', '#fff3b0'); break;
    case 'coque': ell(c, -7, -15, 14, 13, C.laranja); strands('M-16-18 Q-8-26 2-20 M-15-12 Q-7-19 3-13', '#ffd0a0'); svg(c, 'M-28 16 Q-25-7 2-7 Q27-7 29 14 Q6 0-28 16Z', C.laranja); ell(c, -5, -5, 7, 3, C.tomate, 2.600); strands('M-20 6 Q-14-2-4-3 M8-3 Q18 0 23 7', '#ffd0a0'); break;
  }
  switch (id) {
    case 'franja': svg(c, up ? 'M-29 34 Q-37-8 0-8 Q37-8 30 34 Q0 42-29 34Z' : 'M-28 32 Q-37-8 0-8 Q37-8 31 15 L24 9 Q19 12 15 19 Q10 13 6 10 Q1 13-4 18 Q-9 13-13 10 Q-19 20-20 34Z', C.laranja, 3.600); strands('M-20 6 Q-14-3-4-4 M4 0 Q6 4 6 8 M14 0 Q19 4 21 8 M-24 14 Q-24 22-22 28', '#ffd0a0'); break;
    case 'trancas': svg(c, 'M-28 20 Q-31-7 0-8 Q31-7 29 13 Q6 2-28 20Z', '#6b3a1c', 3.600); strands('M-18 6 Q-10-2 0-3 M8-2 Q18 1 24 7', '#a8683a'); for (const k of up ? [-1, 1] : [-1]) for (let i = 0; i < 4; i++) { const x = k * (30 + i * 1.500) + sway * i, yy = 23 + i * 11; ell(c, x, yy, 6.800, 7.200, '#6b3a1c', 3.200); ticks(c, [x - 3, yy - 2, x + 2, yy + 3], '#a8683a', 1.700); if (i === 3) svg(c, `M${x - 5} ${yy + 7} Q${x} ${yy + 22} ${x + 5} ${yy + 7}Z`, C.tomate, 2.800); } break;
    case 'cachos': for (const [x, yy, q] of [[-28, 38, 10], [-33, 24, 11], [-30, 9, 11], [-18, -4, 11], [-2, -10, 12], [14, -7, 11], [27, 4, 10], ...(up ? [[-14, 14, 12], [4, 12, 13], [20, 18, 12], [-12, 32, 11], [8, 32, 12], [26, 32, 10]] : [])]) { ell(c, x, yy, q, q, '#e0453a', 3.200); svg(c, `M${x - 4} ${yy + 1} q0 -6 5 -5 q5 1 3 5 q-2 3 -5 1`, null, 1.700, '#ff9a8c'); } break;
    case 'macarrao': for (let i = 0; i < 8; i++) { const x = -28 + i * 8, d = `M${x} -3 q-6 7 0 13 q6 7 0 ${up || i < 3 ? 22 : 5}`; svg(c, d, null, 8); svg(c, d, null, 4.600, i % 2 ? '#ffe37a' : C.manga); } svg(c, 'M-29 5 Q-28-13 2-14 Q30-13 30 5 Q15 0 0 1 Q-16 0-29 5Z', C.manga, 3.600); strands('M-20-3 Q-10-11 4-10 M-6-3 Q6-8 20-4', '#fff0a8'); break;
  }
  c.restore();
}

function hat(c: Ctx, id: string, b: Body, t: number, sway: number) {
  c.save(); c.translate(0, b.top + 5); c.scale(b.hw / 26, 1); c.rotate(sway * 0.030);
  switch (id) {
    case 'bone': svg(c, 'M-26 7 Q-29-23 0-24 Q28-23 26 5 Q0 0-26 7Z', C.tomate); svg(c, 'M0-24 Q-13-14-14 4 M0-24 Q13-14 13 2', null, 1.900); svg(c, 'M17-2 Q46-8 51 5 Q37 10 18 7Z', dark(C.tomate)); svg(c, 'M24 1 Q38-1 45 4', null, 1.500); ell(c, 0, -24, 3.600, 2.600, dark(C.tomate), 2.600); ell(c, 5, -9, 7.500, 7.500, '#fff', 2.600); ell(c, 6.500, -9, 3, 3, INK, 0); svg(c, 'M-20-6 Q-18-16-11-19', null, 2.800, '#ff9aa5'); break;
    case 'palha': ell(c, 0, 1, 49, 10.500, '#f0c14b'); for (let i = 0; i < 12; i++) { const a = i * 0.524; ticks(c, [Math.cos(a) * 30, 1 + Math.sin(a) * 6, Math.cos(a) * 43, 1 + Math.sin(a) * 9], '#b98518', 1.400); } svg(c, 'M-24 0 Q-26-31 0-31 Q26-31 24 0 Q0 7-24 0Z', '#f0c14b'); svg(c, 'M-24-8 Q0 0 24-8 L24 0 Q0 7-24 0Z', C.tomate, 2.800); ticks(c, [-15, -21, -8, -17, -3, -26, 4, -22, 9, -19, 15, -15, -17, -13, -10, -10], '#b98518', 1.700); svg(c, 'M20-4 Q30-16 27-26', null, 2.600); svg(c, 'M27-26 Q22-22 24-16 M27-26 Q31-21 29-15', null, 2.200, '#f0c14b'); break;
    case 'panela': box(c, -30, -27, 60, 33, 10, '#8b94a8'); box(c, -32, -1, 64, 8, 4, '#aab2c4', 3); box(c, 28, -21, 34, 9, 4, '#3a3f55', 3); ell(c, 56, -16.500, 1.900, 1.900, '#fff', 0); svg(c, 'M-22-6 Q-23-18-15-21', null, 3.200, '#fff'); ticks(c, [4, -20, 10, -17, 8, -12, 16, -13], '#5a6070', 1.700); ell(c, -26, -10, 1.700, 1.700, INK, 0); break;
    case 'cone': svg(c, 'M-24 4 L-7-46 Q0-52 7-46 L24 4Z', '#ff7a2a'); svg(c, 'M-18.500-13 L-13-29 Q0-25 13-29 L18.500-13 Q0-8-18.500-13Z', '#fff', 3); box(c, -34, 1, 68, 8, 4, '#ff7a2a'); svg(c, 'M-13-2 L-9-12 M-7-33 L-4-42', null, 2.800, '#ffd0a8'); ticks(c, [10, -36, 6, -38, 14, -4, 18, -6], '#b84a10', 1.700); break;
    case 'touca': svg(c, 'M-28 4 Q-30-31 0-31 Q30-31 28 4Z', '#2f8fd8'); for (const y of [-22, -12]) { c.beginPath(); for (let x = -26; x <= 26; x += 4) c.lineTo(x * (y < -20 ? 0.720 : 0.960), y + (((x + 26) / 4) % 2 ? -3 : 3)); ink(c, null, 2.200, '#fff'); } box(c, -32, -5, 64, 14, 6, '#f4f7ff'); for (let x = -26; x < 30; x += 7) ticks(c, [x, -3, x, 7], '#b9c4dc', 1.700); c.save(); c.translate(sway * 3, -37); ell(c, 0, 0, 11, 10.500, C.tomate); ticks(c, [-6, -3, -3, -6, 2, -5, 5, -3, -3, 3, 0, 5, 5, 3, 7, 1], '#ffb0b8', 1.900); c.restore(); break;
    case 'chef': svg(c, 'M-22 6 L-25-14 Q-46-20-35-38 Q-25-51-11-43 Q2-58 17-44 Q36-49 39-32 Q40-17 25-14 L22 6 Q0 1-22 6Z', '#fff'); svg(c, 'M-24-8 Q0-3 24-8', null, 2.600); svg(c, 'M-10-16 Q-12-26-9-33 M8-16 Q11-26 8-33 M-20-17 Q-26-22-25-28 M21-18 Q27-23 26-29', null, 2); break;
    case 'cartola': svg(c, 'M-22 0 Q-25-28-24-48 Q0-54 24-48 Q25-28 22 0Z', '#363c5a'); svg(c, 'M-23-15 Q0-9 23-15 L22-2 Q0 4-22-2Z', C.tomate, 2.800); ell(c, 0, 1, 39, 7.500, '#363c5a'); svg(c, 'M-22-2 Q0 5 22-2', null, 2.400); svg(c, 'M-16-42 Q-17-28-15-20', null, 3, '#7d86b4'); svg(c, 'M10-13 L16-26 L20-13Z', C.manga, 2.400); break;
    case 'antena': box(c, -27, -5, 54, 10, 5, '#5a4fd0', 3); for (const k of [-1, 1]) { const w = Math.sin(t * 2.400 + k) * 3 + sway * 5; const d = `M${k * 13} -4 Q${k * 16} -24 ${k * 20 + Math.round(w)} -34`; svg(c, d, null, 6.700); svg(c, d, null, 3, '#b8b0ff'); const x = k * 20 + w; ell(c, x, -41, 9, 9, k < 0 ? C.chiclete : C.manga); eye(c, x, -41, 5, 0.200, 0); } break;
    case 'abacaxi': for (const [x, a, k] of [[-16, -0.850, 24], [16, 0.850, 24], [-9, -0.450, 34], [9, 0.450, 34], [0, 0, 43]]) { c.save(); c.translate(x, 0); c.rotate(a + sway * 0.040); svg(c, `M-7.500 2 Q-9 ${-k * 0.600} 0 ${-k} Q9 ${-k * 0.600} 7.500 2Z`, C.limao, 3.200); ticks(c, [0, -4, 0, -k * 0.700], '#1f7a2c', 1.500); c.restore(); } box(c, -27, -5, 54, 12, 6, '#f0b429'); for (let x = -20; x < 24; x += 10) svg(c, `M${x - 4} -4 L${x + 4} 6 M${x + 4} -4 L${x - 4} 6`, null, 1.500, '#a86f08'); break;
    case 'cangaco': svg(c, 'M-47 5 Q-52-28-30-33 Q-14-22 0-30 Q14-22 30-33 Q52-28 47 5 Q30-9 0-9 Q-30-9-47 5Z', '#a5673a'); svg(c, 'M-40-2 Q-43-20-32-26 M40-2 Q43-20 32-26', null, 1.900); star(c, 0, -20, 8, C.ouro, 6, 0.500, 2.400); ell(c, 0, -20, 2, 2, INK, 0); for (const x of [-26, -14, 14, 26]) { ell(c, x, -16 - Math.abs(x) * 0.080, 3.800, 3.800, '#fff0c0', 2.200); ell(c, x, -16 - Math.abs(x) * 0.080, 1.300, 1.300, C.tomate, 0); } svg(c, 'M-26 6 Q0-10 26 6 L26-2 Q0-16-26-2Z', '#6b3413', 2.800); break;
    case 'tubarao': svg(c, 'M-32 18 Q-38-34 2-37 Q41-32 44 5 L37 0 L31 10 L24 2 L17 10 L9 3 L1 11 L-7 4 Q-20 5-22 28Z', '#4a9fd0'); svg(c, 'M-16-32 Q-30-40-32-56 Q-12-52 4-37Z', '#4a9fd0'); svg(c, 'M44 5 L37 0 L31 10 L24 2 L17 10 L9 3 L1 11 L-7 4 L-10-3 Q18-10 43-3Z', '#fff', 2.600); eye(c, 17, -18, 5.500, 0.200, 0, 0.300, '#4a9fd0'); ticks(c, [-20, -10, -16, -14, -22, -4, -18, -8, -24, 2, -20, -2], INK, 1.700); break;
    case 'astronauta': c.beginPath(); c.arc(4, 26, 43, 0, 7); c.fillStyle = 'rgba(214,240,255,.30)'; c.fill(); c.lineWidth = 8.500; c.strokeStyle = INK; c.stroke(); c.lineWidth = 4.500; c.strokeStyle = '#f4f7ff'; c.stroke(); svg(c, 'M22-7 Q36 1 38 17', null, 4.500, '#fff'); ell(c, 34, 26, 2.500, 3.500, '#fff', 0); box(c, -46, 16, 11, 21, 4, C.laranja, 3); ticks(c, [-41, 20, -41, 33], INK, 1.500); svg(c, 'M-28-6 L-34-20', null, 3); ell(c, -34, -22, 3.200, 3.200, C.tomate, 2.400); break;
    case 'chifres': for (const k of [-1, 1]) { c.save(); c.scale(k, 1); svg(c, 'M14 2 Q18-10 32-8 Q39-18 33-33 Q51-22 49-4 Q42 10 22 10Z', C.creme); ticks(c, [29, -8, 32, 2, 38, -13, 44, -7, 40, -22, 47, -18], '#c9a86a', 1.800); c.restore(); } svg(c, 'M-27 7 Q-25-16 0-16 Q25-16 27 7 Q0 0-27 7Z', '#aeb6c6'); svg(c, 'M-4-16 L-3 3 L5 3 L4-16Z', '#dfe4ee', 2.400); for (const x of [-18, 18]) ell(c, x, -3, 2, 2, INK, 0); svg(c, 'M-19-6 Q-16-11-11-12', null, 2.600, '#fff'); break;
    case 'coroa': svg(c, 'M-27 6 Q-29-10-33-27 Q-23-21-15-13 Q-9-24 0-36 Q9-24 15-13 Q23-21 33-27 Q29-10 27 6 Q0 0-27 6Z', C.ouro); svg(c, 'M-28-2 Q0-8 28-2', null, 2.400); for (const [x, y, k] of [[-33, -30, C.tomate], [0, -39, C.ceu], [33, -30, C.tomate]] as const) { ell(c, x, y, 4.800, 4.800, k, 2.800); ell(c, x - 1.500, y - 1.500, 1.400, 1.400, '#fff', 0); } svg(c, 'M0-20 L5-13 L0-6 L-5-13Z', C.chiclete, 2.400); ell(c, -16, -5, 2.800, 2.800, C.menta, 2.200); ell(c, 16, -5, 2.800, 2.800, C.menta, 2.200); svg(c, 'M-25-14 L-23-6', null, 2.800, '#fff0a8'); break;
  }
  c.restore();
}

function face(c: Ctx, l: Look, b: Body, p: Pose) {
  const y = b.face, x = 7 - 5 * (p.front ?? 0), lx = p.lookX ?? 0.350, ly = p.lookY ?? 0; const col = skin(l), dk = dark(col); const bl = Number(p.blink ?? 0);
  if (p.state === 'down') { for (const k of [-10, 13]) { ell(c, x + k, y, 10, 10, '#fff', 3.600); svg(c, `M${x + k} ${y} m-5 0 q0 -5 5 -5 q5 0 5 5 q0 4 -4 4 q-3 0 -3 -3 q0 -2 2 -2`, null, 2.400); } svg(c, `M${x - 8} ${y + 19} q4 -5 8 0 q4 5 8 0 q3 -4 6 0`, null, 3.200); return; }
  const E = (dx: number, dy: number, r: number, lid = 0, ox = lx, oy = ly) => eye(c, x + dx, y + dy, r, ox, oy, lid, dk, bl);
  const brow = (dx: number, dy: number, w: number, tilt: number) => svg(c, `M${x + dx - w} ${y + dy - tilt} Q${x + dx} ${y + dy - 4} ${x + dx + w} ${y + dy + tilt}`, null, 4);
  switch (l.olhos) {
    case 'sono': E(-10.500, 0, 11, 0.780); E(12.500, 0, 11, 0.780); break;
    case 'bravo': E(-10.500, 1, 10.500, 0.400); E(12.500, 1, 10.500, 0.400); svg(c, `M${x - 24} ${y - 14} L${x - 1} ${y - 5} L${x - 2} ${y - 9.500} L${x - 21} ${y - 18}Z M${x + 27} ${y - 14} L${x + 3} ${y - 5} L${x + 4} ${y - 9.500} L${x + 24} ${y - 18}Z`, INK, 2); break;
    case 'ciclope': E(1, -1, 17, 0.300); if (bl < 0.500) { c.beginPath(); c.arc(x + 1, y - 1, 12.500, 0.300, 1.300); c.lineWidth = 1.300; c.strokeStyle = '#c9ccd6'; c.stroke(); } for (let i = 0; i < 4; i++) { const a = -2.300 + i * 0.500; ticks(c, [x + 1 + Math.cos(a) * 18, y - 1 + Math.sin(a) * 18, x + 1 + Math.cos(a) * 23, y - 1 + Math.sin(a) * 23], INK, 2.200); } break;
    case 'trio': E(-15, 3, 7.500); E(17, 3, 7.500); E(1, -9, 9, 0.300); break;
    case 'brilho': for (const k of [-11, 13]) { if (bl > 0.500) { svg(c, `M${x + k - 9} ${y} q9 6 18 0`, null, 3.600); continue; } ell(c, x + k, y, 10, 12, INK, 0); ell(c, x + k, y + 5, 6.500, 4.500, '#5a4fd0', 0); ell(c, x + k + 3.200, y - 4.500, 4, 4.300, '#fff', 0); ell(c, x + k - 3.500, y + 4.500, 1.900, 1.900, '#fff', 0); ticks(c, [x + k - 8, y - 9, x + k - 12, y - 12, x + k - 9.500, y - 5, x + k - 14, y - 6], INK, 2); } break;
    case 'estrabico': E(-10.500, 0, 12, 0, 0.500, 0.200); E(14, -2, 9, 0, -0.500, -0.150); brow(14, -14, 6, -2); break;
    case 'coracao': for (const k of [-12, 14]) { c.save(); c.translate(x + k, y); const q = 1 + Math.sin(p.t * 5) * 0.050; c.scale(q, q); svg(c, 'M0 12 Q-16-1-9-9 Q-3-13 0-6 Q3-13 9-9 Q16-1 0 12Z', col === C.tomate ? '#fff' : C.tomate, 3.400); svg(c, 'M-7-3 Q-7-7-4-7', null, 2.200, col === C.tomate ? '#ffc0c8' : '#fff'); c.restore(); } break;
    default: E(-10.500, 0, 11.500, 0.120); E(12.500, 0, 11.500, 0.120); brow(-12, -17, 5.500, 1); brow(14, -17, 5.500, -1);
  }
  const my = y + 19, open = (p.attack ?? 0) > 0.050 || p.hurt; c.save(); c.translate(x + 2, my);
  if (open && l.boca !== 'bigode' && l.boca !== 'bico') { svg(c, 'M-11-4 Q1-7 13-4 Q12 11 1 11.500 Q-10 11-11-4Z', '#3a1420', 3.400); svg(c, 'M-6 7 Q1 1 9 6.500 Q5 11 1 11 Q-3 11-6 7Z', '#ff6b7d', 0); svg(c, 'M-9-4 Q1-6 11-4 L10-.500 Q1-2-8-.500Z', '#fff', 1.800); }
  else switch (l.boca) {
    case 'reta': svg(c, 'M-8 1 Q0-1 10 1', null, 3.800); ticks(c, [-3, 6, 4, 6], dk, 2); break;
    case 'bico': svg(c, 'M-11-4 Q5-12 27-1 Q22 1 27 3 Q9 12-9 6 Q-15 1-11-4Z', '#ffb52e', 3.600); svg(c, 'M-10 1 Q8-2 24 1', null, 2.800); ell(c, 9, -4.500, 1.300, 1, INK, 0); ell(c, 13, -4, 1.300, 1, INK, 0); break;
    case 'dentes': svg(c, 'M-13-4 Q1 3 15-4 Q13 9 1 9 Q-11 9-13-4Z', '#3a1420', 3.400); svg(c, 'M-5-1 L0 0 L0 7.500 Q-4 8-5 6Z M1 0 L7-1 L7 6 Q6 8 1 7.500Z', '#fff', 2.200); break;
    case 'lingua': svg(c, 'M-12-4 Q1 4 15-4', null, 3.800); svg(c, 'M0-.500 L11-2 Q14 13 6 14 Q-1 13 0-.500Z', '#ff6b9d', 3); svg(c, 'M5.500 1 L6.500 8', null, 1.700); ticks(c, [-13, -6, -11, -2, 16, -6, 14, -2], INK, 2); break;
    case 'bigode': svg(c, 'M1-4 Q-7-9-17-1 Q-23 4-28-2 Q-27 11-13 10 Q-3 9 1 3 Q5 9 14 10 Q29 11 30-2 Q25 4 19-1 Q9-9 1-4Z', '#2a2730', 2.400); svg(c, 'M-20 4 Q-11 6-4 1 M22 4 Q13 6 6 1', null, 1.500, '#6d6880'); break;
    case 'presa': svg(c, 'M-13-3 Q1 4 16-3', null, 3.800); svg(c, 'M-9-1.500 Q-6-.500-2 0 Q-4 7-6 10 Q-8 5-9-1.500Z M5 0 Q9-.500 12-1.500 Q11 5 9 10 Q6 6 5 0Z', '#fff', 2.500); break;
    case 'batom': svg(c, 'M-11 0 Q-5-8 1-4 Q7-8 13 0 Q1 11-11 0Z', '#e8245f', 3.200); svg(c, 'M-9 0 Q1 2.500 11 0', null, 2); svg(c, 'M-2 4 Q1 6 5 4', null, 1.800, '#ff9abb'); ell(c, 16, -5, 1.400, 1.400, INK, 0); break;
    default: svg(c, 'M-12-4 Q1 10 14-4', null, 3.800); ticks(c, [-14, -5, -11, -3, 16, -5, 13, -3], INK, 2.200);
  }
  c.restore();
  // bochecha riscadinha
  if (l.cor !== 'noite') { const k = l.cor === 'tomate' ? '#c81e33' : '#ff5a6e'; c.globalAlpha = 0.750; ticks(c, [x - 27, y + 14, x - 24, y + 10, x - 22.500, y + 15, x - 19.500, y + 11, x + 23, y + 15, x + 26, y + 11, x + 27, y + 14, x + 29.500, y + 10.500], k, 2); c.globalAlpha = 1; }
}

function glasses(c: Ctx, id: string, b: Body, t: number, front: number) {
  c.save(); c.translate(8 - 5 * front, b.face);
  const arm = () => svg(c, `M-22 -2 L${-b.hw - 7} -5`, null, 3.800);
  switch (id) {
    case 'redondo': arm(); for (const x of [-11.500, 12.500]) { ell(c, x, 0, 13, 13, 'rgba(255,255,255,.18)', 5.500); c.beginPath(); c.arc(x, 0, 13, 0, 7); ink(c, null, 1.400, '#c98a2a'); svg(c, `M${x - 7} -4 Q${x - 5} -8 ${x - 1} -9`, null, 2, '#fff'); } svg(c, 'M-2-2 Q0-4 2-2', null, 3.600); break;
    case 'sol': arm(); svg(c, 'M-25-10 Q-12-13 0-8 Q14-13 28-10 L27 2 Q23 12 13 11 Q4 10 2-1 L-1-1 Q-3 10-12 11 Q-23 11-24 2Z', '#1c1b24', 3); svg(c, 'M-20-6 L-13 5 M-14-7 L-9 1 M9-6 L16 5 M15-7 L20 1', null, 2.200, '#8c94c0'); break;
    case 'coracao': arm(); for (const x of [-13, 15]) { c.save(); c.translate(x, 1); svg(c, 'M0 14 Q-20-1-12-12 Q-3-16 0-7 Q3-16 12-12 Q20-1 0 14Z', '#ff5fae'); svg(c, 'M0 9 Q-13-1-8-8 Q-3-10 0-3 Q3-10 8-8 Q13-1 0 9Z', '#ffa6d3', 0); svg(c, 'M-7-3 Q-7-7-3-7', null, 2.400, '#fff'); c.restore(); } break;
    case 'tresd': arm(); svg(c, 'M-27-11 L29-11 L28 10 L5 11 Q1 4-3 11 L-26 10Z', '#f7f7fb'); box(c, -22, -7, 18, 14, 3, '#ff4d5e', 2.800); box(c, 5, -7, 18, 14, 3, '#33b6ff', 2.800); svg(c, 'M-18 3 L-10-5 M9 3 L17-5', null, 2.200, 'rgba(255,255,255,.7)'); break;
    case 'mergulho': svg(c, `M-26 0 L${-b.hw - 8} -2`, null, 9); svg(c, `M-26 0 L${-b.hw - 8} -2`, null, 4.500, '#4a5072'); box(c, -28, -15, 58, 30, 14, '#ffb52e'); box(c, -22, -10, 46, 20, 9, '#bfeaf7', 3); eye(c, -8, 0, 6.500, 0.200, 0); eye(c, 11, 0, 6.500, 0.200, 0); svg(c, 'M-17-5 L-13-8', null, 2.400, '#fff'); svg(c, 'M-31 4 Q-46 0-42-42', null, 10.500); svg(c, 'M-31 4 Q-46 0-42-42', null, 5.500, C.tomate); line(c, [-45, -38, -39, -38], 3); break;
    case 'monoculo': ell(c, 12.500, 0, 14.500, 14.500, 'rgba(255,255,255,.22)', 6.500); c.beginPath(); c.arc(12.500, 0, 14.500, 0, 7); ink(c, null, 2.800, C.ouro); svg(c, 'M20 12 q4 5 1 9 q-4 4 0 9 q3 5-2 10', null, 2, C.ouro); svg(c, 'M5-6 Q8-10 12-10', null, 2.400, '#fff'); break;
    case 'estrela': arm(); for (const x of [-14, 16]) { star(c, x, 0, 18.500, '#ffc21a', 5, 0.600, 3.600); star(c, x, 1, 10.500, '#2a2238', 5, 0.600, 0); svg(c, `M${x - 4} -1 L${x} -4`, null, 1.800, '#9a90c0'); } break;
    case 'visor': svg(c, 'M-33-10 Q0-15 31-12 Q37 0 29 9 Q0 12-33 7Z', '#2a2d44', 3.200); svg(c, 'M-27-5 Q0-9 27-7 Q30 0 25 4 Q0 6-27 3Z', '#29c9b0', 0); { const k = ((t * 0.500) % 1) * 44 - 24; svg(c, `M${Math.round(k)} -5 l5 8`, null, 3.400, '#d6fff5'); } ell(c, -30, -2, 2.500, 3.500, C.tomate, 1.800); break;
  }
  c.restore();
}

/** Desenha o personagem com os pés em (0,0), virado para a direita. */
export function drawHero(c: Ctx, l: Look, p: Pose) {
  const b = bodies[l.corpo] ?? bodies.feijao; const col = skin(l); const st = p.state ?? 'idle'; const t = p.t; const at = p.attack ?? 0; let up = (p.up ?? 0) > 0.500; const front = p.front ?? 0;
  begin(c); const nid = heroId(SLOTS.map((k) => l[k]).join(',')), como = nid ? estado(nid) : 'sem', rid = como === 'pronto' ? nid : '';
  if (como === 'vindo') { if (!p.noShadow) shadow(c, 40); massa(c, nuvem(0, -46, 38, 3, t), '#ffffff', 3); return; }
  const run = st === 'walk' || st === 'dash'; const mv = p.mv ?? (run ? 1 : 0); const ph = p.ph ?? t * (st === 'dash' ? 17 : 9.500);
  if (!p.noShadow && st !== 'climb' && st !== 'fall') { const k = 1 - 0.060 * mv * (0.500 - 0.500 * Math.cos(ph * 2)); shadow(c, 43 * k); }
  c.save();
  if (st === 'down') { c.translate(56, -30); c.rotate(-Math.PI / 2); }
  // corpo: sobe e desce duas vezes por passo, em curva, e respira parado
  const lift = 0.500 - 0.500 * Math.cos(ph * 2); let bob = -lift * 5.500 * mv + Math.sin(t * 2.200) * 1.300 * (1 - mv); const sway = Math.sin(ph) * mv;
  let lean = (st === 'dash' ? 0.300 : 0.060 * mv) + sway * 0.022; if (st === 'fall') lean = -0.100; if (at > 0) lean += 0.070 * Math.sin(at * Math.PI);
  if (p.cheer) bob = -(0.500 - 0.500 * Math.cos(t * 7)) * 13;
  const sq = (p.sq ?? 0) + lift * 0.018 * mv + Math.sin(t * 2.200) * 0.008 + (p.cheer ? 0.030 * Math.cos(t * 7) : 0);
  const stride = 19 * (1 - 0.420 * front);
  // pé em elipse: arrasta no chão para trás e volta por cima, sem quina
  const foot = (k: number): number[] => {
    const a = -ph + (k ? Math.PI : 0); const s = k ? 1 : -1;
    if (st === 'climb') { const q = Math.sin(t * 9 + (k ? Math.PI : 0)); return [s * 10, -9 + q * 9, 0]; }
    if (st === 'fall') return [k ? 16 : -14, k ? -10 : 2, k ? -0.400 : 0.500];
    const up2 = Math.max(0, Math.sin(a)); return [s * (12 - 2 * mv) * (1 - 0.550 * mv * (1 - front)) + Math.cos(a) * stride * mv, -up2 * up2 * (3 - 2 * up2) * 12 * mv - (p.cheer ? Math.max(0, -bob - 6) : 0), (Math.cos(a - 0.900) * 0.420 * up2 - 0.060) * mv];
  };
  const f1 = foot(0), f2 = foot(1); const legCol = pants[l.roupa] ?? col;
  const frame = () => { c.rotate(lean); c.translate(0, bob); };
  if (!rid) { c.save(); frame(); if (!up) back(c, l.costas, b, t, sway); if (!up) behind(c, l.corpo, col, t, sway); c.restore(); }
  const sl = sleeve[l.roupa]; const armW = 9.500;
  const arm = (sx: number, sy: number, hx: number, hy: number, bend: number) => {
    // elbow point: midway biased toward the bend direction
    const ex = (sx + hx) / 2 + bend, ey = Math.max(sy, hy) + 7;
    // upper arm (shoulder → elbow)
    const ua1x = sx + (ex - sx) * 0.4, ua1y = sy + (ey - sy) * 0.3;
    limb(c, sx, sy, ua1x, ua1y, ex, ey, col, armW + 1);
    // forearm (elbow → hand), slightly thinner
    const fa1x = ex + (hx - ex) * 0.4, fa1y = ey + (hy - ey) * 0.35;
    limb(c, ex, ey, fa1x, fa1y, hx, hy, col, armW - 0.8);
    // elbow joint
    ell(c, ex, ey, 5.5, 5.5, col, 2.4);
    // shoulder ball
    ell(c, sx, sy, armW * 0.72, armW * 0.72, col, 2.2);
    if (!sl) ell(c, sx, sy, armW * 0.62, armW * 0.62, col, 0);
    if (sl) {
      const q = 0.55; const sex = sx + (ex - sx) * q, sey = sy + (ey - sy) * q;
      limb(c, sx, sy, sx + (ex - sx) * 0.3, sy + (ey - sy) * 0.2, sex, sey, sl, armW + 2.5);
      const a = Math.atan2(sey - sy, sex - sx) + 1.57;
      ticks(c, [sex - Math.cos(a) * 6, sey - Math.sin(a) * 6, sex + Math.cos(a) * 6, sey + Math.sin(a) * 6], INK, 2.2);
      // shoulder pad on sleeve
      ell(c, sx, sy, armW * 0.8, armW * 0.7, sl, 2.4);
    }
  };
  const ax = b.mid, ay = b.arm; const sw = Math.sin(ph + 0.500) * 15 * mv;
  let bh: number[]; if (st === 'climb') bh = [-14, ay - 34 + Math.sin(t * 9) * 14]; else if (p.cheer) bh = [-ax - 14, ay - 42 + Math.sin(t * 7) * 3]; else if (st === 'fall') bh = [-ax - 22, ay - 24]; else bh = [-ax - 9 + sw, ay + 24 - Math.abs(sw) * 0.350 + Math.sin(t * 2.200) * 0.800];
  const pal = st === 'climb' || st === 'fall' || st === 'down' ? 0 : p.palma ?? 0;
  const two = !rid && !!p.ranged && st !== 'climb' && !p.cheer && !pal; if (two) bh = [ax + 34 - at * 6, ay + 6];
  let hx = ax + 13 - sw * 0.450, hy = ay + 14, ang = -1.0 + sway * 0.060;
  let own = [1, 1, 0]; if (p.ranged) { hx = ax + 14; hy = ay + 8; ang = 0; }
  if (at > 0 && p.weapon) { const m = moveOf(p.weapon, 1 - at); hx += m[0]; hy += m[1]; ang += m[2]; own = [m[3], m[4], m[5]]; if (two) bh = [bh[0] + m[0] * 0.8, bh[1] + m[1] * 0.8]; }
  if (st === 'climb') { hx = 16; hy = ay - 34 - Math.sin(t * 9) * 14; } else if (st === 'fall') { hx = ax + 20; hy = ay - 24; } else if (p.cheer) { hx = ax + 12; hy = ay - 44 + Math.sin(t * 7 + 1) * 3; ang = -1.400; } else if (st === 'down') { hx = ax + 8; hy = ay + 24; }
  if (pal) { hx += (ax + 20 - hx) * pal; hy += (ay - 42 - hy) * pal; }
  const vida = { nivel: p.nivelArma, ouro: p.ouro, anda: st === 'walk' ? mv : st === 'dash' ? 1 : 0, ang, golpe: at > 0 ? Math.sin(at * Math.PI) : 0 };
  const nasCostas = pal > 0 && !!p.weapon && !!weapons[p.weapon], armed = p.weapon && weapons[p.weapon] && st !== 'climb' && st !== 'down' && !pal;
  const costas = () => { if (!nasCostas) return; c.save(); c.translate(2, -40); c.rotate(-2.15); c.scale(0.8, 0.8); weapons[p.weapon!](c, t, vida); c.restore(); };
  if (rid) {
    if (meiaVolta(rid, t, st === 'walk' && mv > 0.9 && !(at > 0))) up = !up;
    const B = boneco(rid, up, !!p.hurt), W = st === 'walk' || (st === 'idle' && mv > 0) ? mv : 0, g = passo(rid, { ph, t, m: W, f: front, up, atk: at, armed: !!armed, dash: st === 'dash' }), plain = st === 'climb' || st === 'fall' || st === 'down' || st === 'dash' || !!p.cheer, n = plain ? 0 : 1;
    const mix = (a: number, z: number) => a + (z - a) * n; const tilt = mix(lean, g.tilt + (at > 0 ? 0.07 * Math.sin(at * Math.PI) : 0)), dy = mix(bob, g.dy + Math.sin(t * 2.2) * 1.3 * (1 - W)), q = mix(sq, g.sq + (p.sq ?? 0) + Math.sin(t * 2.2) * 0.012 * (1 - W));
    const body = (fn: () => void) => { c.save(); c.translate(0, dy); c.rotate(tilt); c.scale((1 - q) * mix(1, g.flip), 1 + q); fn(); c.restore(); };
    const F = (nm: 'E' | 'D', f: number[], z: number[], k: number) => { const r = B.at('f' + nm); B.put(c, 'p' + nm, r, [mix(r[0] + f[0] - k * 12, r[0] * (1 - 0.4 * W * (1 - front)) + z[0]), mix(r[1] + f[1], r[1] + z[1])], mix(f[2], z[2])); };
    const left = () => body(() => { const s = up ? 'D' : 'E', r = B.at('h' + s), k = up ? -1 : 1; B.arm(c, s, plain ? [r[0] + bh[0] + ax + 9, r[1] + bh[1] - ay - 24] : [r[0] + g.E[0] * k, r[1] + g.E[1]], 0.75, undefined, undefined, g.fist && !plain); });
    const right = () => body(() => { const s = up ? 'E' : 'D', r = B.at('h' + s), k = up ? -1 : 1; const to: [number, number] = pal ? [r[0] + g.D[0] * k * (1 - pal) + 17 * pal, r[1] + g.D[1] * (1 - pal) - 56 * pal] : armed ? [r[0] + hx - ax - 13, r[1] + hy - ay - 14] : plain ? [r[0] + k * (hx - ax - 13), r[1] + hy - ay - 14] : [r[0] + g.D[0] * k, r[1] + g.D[1]];
      B.arm(c, s, to, 0.75, armed ? ang : undefined, (w) => { if (!armed) return; c.save(); c.translate(w[0], w[1]); c.rotate(ang); c.scale(0.86 * own[0], 0.86 * own[1]); if (own[2]) { c.translate(42, 0); c.rotate(own[2]); c.translate(-42, 0); } weapons[p.weapon!](c, t, vida); c.restore(); }, g.fist && !plain && !pal); });
    const solto = B.has('juba'), vento = st === 'dash' ? 1.35 : W * (1 - 0.8 * front);
    const items = () => body(() => { if (solto) { const s = 1.2 + 3.6 * Math.min(1, st === 'dash' ? 1 : W), v = up ? 0 : Math.min(1, vento), voa = 0.1 * v * (1 + 0.35 * Math.sin(t * 2.7)); c.save(); c.translate(-14 * v, -84); c.rotate(voa * 1.6); c.scale(1 - 0.16 * v, 1 - voa * 0.5); c.translate(0, 84); B.pano(c, 'costas', (k) => -(up ? 30 : 44) * vento * k ** 1.2 + Math.sin(t * 5.4 - k * 4.2) * k * s * (1 + 0.5 * v)); if (up && p.prest && CAPA[rid]) remendo(c, p.prest, CAPA[rid][0], CAPA[rid][1], 1.15); c.restore(); B.pano(c, 'juba', (k) => -15 * vento * k ** 1.5 + Math.sin(t * 5.4 - k * 3.4 - 0.7) * k * s * 0.6); return; }
      const k = up ? -1 : 1; c.save(); c.translate(-30 * k, -58); c.rotate(mix(sway * 0.05, g.costas) * k); c.translate(30 * k, 58); const asa = B.has('asas'), bate = (n: string) => { c.save(); c.translate(0, -58); c.scale(g.cx, g.cy); c.translate(0, 58); if (g.cx > 0.05) { B.raw(c, n); if (n === 'costas' && up && p.prest && CAPA[rid]) remendo(c, p.prest, CAPA[rid][0], CAPA[rid][1]); } c.restore(); }; if (asa && !up) bate('asas'); if (asa) B.raw(c, 'costas'); else bate('costas'); if (asa && up) bate('asas'); if (!B.has('skate') && !B.has('guitarra')) { c.restore(); return; } if (g.board < 0.02 || plain) B.raw(c, 'guitarra'); c.restore(); });
    const feet = () => { F('E', f1, g.f1, -1); F('D', f2, g.f2, 1); };
    const hatp = () => { const o = B.mark('t') ? B.at('t') : null; if (!o) return; c.save(); c.translate(o[0], o[1] + mix(0, g.hatY)); c.rotate(mix(0, g.hat)); c.translate(-o[0], -o[1]); B.raw(c, 'topo'); c.restore(); };
    const main = () => body(() => { B.raw(c, 'corpo'); if (p.prest && !p.hurt && estado(rid) === 'pronto') { const o = B.at('oE'), a = AJUSTE[rid] ?? [0, 0]; insignia(c, p.prest, rid, up, up ? [o[0] * 0.8, o[1] - 8] : [o[0] * 0.95, o[1] - 3], up ? [0, o[1] + 14] : [o[0] * 0.4 + a[0], o[1] + 12 + a[1]], t, (q) => B.raw(q, 'corpo')); } if (!up && Math.sin(t * 0.9 + rid.length) > 0.993) B.raw(c, 'pisca'); if (!up || !solto) hatp(); });
    const extra = (fase: number) => { if (!plain) enfeite(c, rid, B, g, { ph, t, m: W, f: front, up, atk: at, armed: !!armed, dash: false }, fase); };
    if (g.giro && !plain) { c.translate(g.eixo[0], g.eixo[1] + g.alto); c.rotate(g.giro); c.translate(-g.eixo[0], -g.eixo[1]); }
    extra(0); if (up) extra(2);
    if (up) { right(); left(); feet(); main(); items(); if (solto) body(hatp); } else { const tras = rid === 'ninja' && !armed && W > 0.5; body(costas); items(); left(); if (tras) right(); feet(); main(); extra(2); if (!tras) right(); }
    extra(1);
    c.restore(); return;
  }
  const hand = () => { c.save(); frame(); if (armed) { c.save(); c.translate(hx, hy); c.rotate(ang); c.scale(0.860 * own[0], 0.860 * own[1]); if (own[2]) { c.translate(42, 0); c.rotate(own[2]); c.translate(-42, 0); } weapons[p.weapon!](c, t, vida); c.restore(); } if (two) { arm(ax - 6, ay + 2, bh[0], bh[1], 4); glove(c, bh[0], bh[1], 0.500); } arm(ax - 3, ay, hx, hy, 10); glove(c, hx, hy, armed ? 0.500 + ang * 0.300 : st === 'climb' || pal ? -0.300 : 2.500); c.restore(); };
  if (up && st !== 'climb') hand();
  if (nasCostas) { c.save(); frame(); costas(); c.restore(); }
  if (!two) { c.save(); frame(); arm(-ax + 5, ay, bh[0], bh[1], -8); glove(c, bh[0], bh[1], st === 'climb' || p.cheer ? 0 : 2.700); c.restore(); }
  for (const [f, k] of (mv > 0.300 && Math.cos(-ph) > 0 ? [[f2, 1], [f1, -1]] : [[f1, -1], [f2, 1]]) as [number[], number][]) {
    const kx = k * 11 * (1 - 0.350 * mv * (1 - front)), lhy = -27 + bob * 0.700;
    const midx = (kx + f[0]) / 2 + 4 * mv * (1 - front), midy = -16 + f[1] * 0.500;
    const ankx = f[0] - 1, anky = f[1] - 13;
    // thigh (hip → knee) - wider at top
    limb(c, kx, lhy, (kx + midx) / 2, (lhy + midy) / 2, midx, midy, legCol, 11);
    // knee cap - visible joint
    ell(c, midx, midy, 5.6, 5.6, legCol, 2.4);
    ell(c, midx - 1, midy - 1, 2.2, 2.2, shade(legCol, 0.15), 0); // knee highlight
    // shin (knee → ankle) - thinner, tapering
    limb(c, midx, midy, (midx + ankx) / 2 + Math.cos(ph) * 2 * mv, (midy + anky) / 2, ankx, anky, legCol, 8.5);
    // ankle joint
    ell(c, ankx, anky, 4, 4, legCol, 1.8);
    if (l.bota !== 'chinelo' && l.bota !== 'coturno' && l.bota !== 'galocha') { box(c, f[0] - 7.500, f[1] - 22, 13, 6, 2.500, '#fff', 2.600); }
    boot(c, l.bota, f[0] - 1, f[1] - 1, f[2], t);
  }
  c.save(); frame(); c.scale(1 - sq, 1 + sq);
  const path = p2(b.d); c.fillStyle = p.hurt ? '#ffffff' : col; c.fill(path);
  // sombra de encaixe entre as pernas e o corpo
  c.save(); c.clip(path);
  if (!p.hurt) {
    c.fillStyle = 'rgba(20,16,50,.13)'; c.beginPath(); c.ellipse(-46, -50, 28, 92, 0.140, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.ellipse(20, b.top + 14, 22, 15, 0.350, 0, 7); c.fill();
    marks(c, l.corpo, col, t, up); outfit(c, l.roupa, b, t, up);
    if (!up) { c.fillStyle = INK; c.beginPath(); c.moveTo(ax - 14, ay + 5); c.quadraticCurveTo(ax + 2, ay + 15, ax + 14, ay + 4); c.quadraticCurveTo(ax + 4, ay + 8, ax - 14, ay + 5); c.fill(); }
  }
  c.restore(); c.lineWidth = LINE * 0.620; c.strokeStyle = INK; c.stroke(path);
  if (l.corpo === 'cogumelo') { svg(c, 'M-24-78 Q0-70 24-78 L24-84 L-24-84Z', INK, 0); svg(c, 'M-53-82 Q-56-127 0-128 Q56-127 53-82 Q30-73 0-73 Q-30-73-53-82Z', col); svg(c, 'M-50-84 Q0-68 50-84', null, 1.700); for (const [x, y, r] of [[-30, -100, 8], [3, -113, 10], [33, -99, 7], [-12, -90, 4], [18, -90, 4.500], [-44, -92, 3]]) ell(c, x, y, r, r * 0.820, '#fff', 2.600); ticks(c, [-34, -114, -28, -119], '#fff', 3.200); }
  const hatOn = l.chapeu !== 'nenhum' && l.chapeu !== 'astronauta' && l.chapeu !== 'coroa'; const turned = up || st === 'climb';
  if (!turned) face(c, l, b, p);
  if (l.cabelo === 'nenhum' && l.chapeu === 'nenhum') crest(c, l.corpo, b, col, t, sway);
  hair(c, l.cabelo, b, hatOn, sway, turned);
  if (!turned && st !== 'down') glasses(c, l.oculos, b, t, front);
  hat(c, l.chapeu, b, t, sway);
  c.restore();
  if (up) { c.save(); frame(); behindUp(c, l.corpo, col, t, sway); backUp(c, l.costas, b, t, sway); c.restore(); }
  if (!up || st === 'climb') hand();
  c.restore();
}
export { wedge };
