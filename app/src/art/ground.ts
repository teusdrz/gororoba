import { noiseAt } from '../core/gororoba-core.mjs';
import type { Ctx } from './pen';
import { K, hex, mix, rng } from './paint';
import { biscoitinho, INK, molho, naVila, longe, noPiso, perto, piso, pontos, RIO, ruas, sauce, trechos, type Piso } from './vila-chao';
import { aguasDaSala } from './chao-salas';
import { corDaRua, liquidos, pisoDoBairro, pontesDeRua, ruasDosBairros, type Agua } from './chao-bairros';

/** `h` é a altura da cidade e `total` a do mapa inteiro, com as salas de dinâmicas embaixo dela. */
export interface Land { w: number; h: number; total: number; regions: string; ground: string; roads: number[][]; river: number[]; shore: number[]; pisos: Piso[]; aguas: Agua[] }
export const CHUNK = 450; const R = 1.150;
/** Cores do chão por bairro: claro, escuro, terra batida e meio-tom. */
export const SOIL = [
  ['#b2d060', '#86b64a', '#eabf78', '#9cc455'], ['#c3dc62', '#93bb45', '#d79a58', '#a9cb50'], ['#f3d58a', '#dcac56', '#9a96a0', '#e7c06a'], ['#fce7b0', '#eed08a', '#dcaa6c', '#f5db9a'],
  ['#a9e274', '#78c658', '#f58a8f', '#90d364'], ['#d6e47c', '#a6c858', '#ffd766', '#bed768'], ['#b9d6a6', '#88b688', '#ece6d6', '#a0c698'], ['#c6ca9e', '#9ba47c', '#a9b4c2', '#b1b78d'],
  ['#ffcde0', '#f5a9c9', '#f2c878', '#fbbad4'], ['#f1f8fe', '#d3e8f6', '#b9e2f6', '#e2f1fa'], ['#ad5a42', '#813d36', '#6a4644', '#984c3c'], ['#9cde90', '#67bb7b', '#f7b4cf', '#82cd86'], ['#aba0c4', '#81759d', '#b98b68', '#978cb1'], ['#aba0c4', '#81759d', '#b98b68', '#978cb1'],
  // salas de dinâmicas: beira de lago, quintal de madrugada e areia de açúcar
  ['#a5dc8e', '#6cba84', '#d9c38a', '#86ca88'], ['#84b394', '#5f8f86', '#a08fb8', '#72a18d'], ['#fbe2a2', '#efc87e', '#d99f58', '#f6d792']];
/** Fronteira entre bairros ondulada, para não virar linha reta. */
export const regionAt = (l: Land, x: number, y: number) => { const q = y + (noiseAt(x, y, 420, 62) - 0.5) * 520; return regionRaw(l, x + (noiseAt(x, y, 420, 61) - 0.5) * 520, y < l.h ? Math.min(l.h - 1, q) : Math.max(l.h, q)); };
export const regionRaw = (l: Land, x: number, y: number) => { const cols = Math.ceil(l.w / 200), rows = Math.ceil(l.total / 200); return Math.min(SOIL.length - 1, parseInt(l.regions[Math.max(0, Math.min(rows - 1, Math.floor(y / 200))) * cols + Math.max(0, Math.min(cols - 1, Math.floor(x / 200)))], 36) || 0); };
export const groundAt = (l: Land, x: number, y: number) => { const cols = Math.ceil(l.w / 100), rows = Math.ceil(l.total / 100); return +l.ground[Math.max(0, Math.min(rows - 1, Math.floor(y / 100))) * cols + Math.max(0, Math.min(cols - 1, Math.floor(x / 100)))] || 0; };
const RGB = SOIL.map((s) => s.map(hex)), VERDE = ['#b2d060', '#86b64a'].map(hex);
/** Cor do chão num ponto, misturando os bairros em volta: 0 mato claro, 1 mato escuro, 2 terra. Assim a estrada muda de cor aos poucos. */
const cores = new Map<number, string>();
function corEm(l: Land, x: number, y: number, k: number) { const gx = Math.round(x / 60), gy = Math.round(y / 60), id = (gy * 2000 + gx) * 4 + k; let s = cores.get(id); if (s) return s; const a = [0, 0, 0]; for (const [ox, oy] of [[0, 0], [-150, -150], [150, -150], [-150, 150], [150, 150]]) { const q = RGB[regionAt(l, gx * 60 + ox, gy * 60 + oy)][k]; for (let i = 0; i < 3; i++) a[i] += q[i] / 5; } s = '#' + a.map((v) => Math.round(v).toString(16).padStart(2, '0')).join(''); if (cores.size > 9000) cores.clear(); cores.set(id, s); return s; }
type Tinta = (x: number, y: number) => string;
/** Fita larga ao longo de um caminho, com a cor passando de um trecho ao outro sem emenda. */
function fita(c: Ctx, p: number[], X: number, Y: number, camadas: [number, Tinta][]) { const q = pontos(p), M = 240, v: number[] = []; for (let i = 0; i < q.length - 1; i++) if (Math.max(q[i][0], q[i + 1][0]) > X - M && Math.min(q[i][0], q[i + 1][0]) < X + CHUNK + M && Math.max(q[i][1], q[i + 1][1]) > Y - M && Math.min(q[i][1], q[i + 1][1]) < Y + CHUNK + M) v.push(i); c.lineCap = 'round'; for (const [w, tinta] of camadas) { c.lineWidth = w; for (const i of v) { const [ax, ay] = q[i], [bx, by] = q[i + 1], a = tinta(ax, ay), b = tinta(bx, by); if (a === b) c.strokeStyle = a; else { const g = c.createLinearGradient(ax, ay * K, bx, by * K); g.addColorStop(0, a); g.addColorStop(1, b); c.strokeStyle = g; } c.beginPath(); c.moveTo(ax, ay * K); c.lineTo(bx, by * K); c.stroke(); } } }

const AREIA = ['#fff0c4', '#f3d998'].map(hex);
/** Beira do mar com ondinhas, uma vez só: a mesma linha para todos os pedaços do chão. */
let praia: { l: Land; p: number[][]; agua: Path2D; linha: Path2D } | null = null;
function costaDe(l: Land) {
  if (praia?.l === l) return praia; const q = pontos(l.shore), p: number[][] = []; for (let i = 0; i < q.length - 1; i++) { const [ax, ay] = q[i], [bx, by] = q[i + 1], L = Math.hypot(bx - ax, by - ay), n = Math.ceil(L / 70); for (let k = 0; k < n; k++) { const t = k / n, x = ax + (bx - ax) * t, y = ay + (by - ay) * t, o = (noiseAt(x, y, 260, 88) - 0.5) * 84; p.push([x - ((by - ay) / L) * o, y + ((bx - ax) / L) * o]); } }
  const agua = new Path2D(), linha = new Path2D(); for (const w of [agua, linha]) { w.moveTo(p[0][0], p[0][1] * K); for (let i = 1; i < p.length - 1; i++) w.quadraticCurveTo(p[i][0], p[i][1] * K, (p[i][0] + p[i + 1][0]) / 2, ((p[i][1] + p[i + 1][1]) / 2) * K); } agua.lineTo(-900, 28600 * K); agua.lineTo(-900, 15900 * K); agua.closePath(); return (praia = { l, p, agua, linha });
}
/** Distância até a beira do mar; negativa dentro da água. */
export function beiraMar(l: Land, x: number, y: number) { const p = costaDe(l).p; let m = 1e18, lado = 1; for (let i = 0; i < p.length - 1; i++) { const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))), ex = x - ax - dx * t, ey = y - ay - dy * t, d = ex * ex + ey * ey; if (d < m) { m = d; lado = dx * ey - dy * ex > 0 ? -1 : 1; } } return Math.sqrt(m) * lado; }
/** Mar de caldo dourado: espuma na beira, raso claro, fundo laranja e letrinhas de macarrão boiando. */
function mar(c: Ctx, l: Land, X: number, Y: number) {
  const p = costaDe(l); c.save(); c.lineJoin = c.lineCap = 'round'; const risco = (w: number, cor: string) => { c.lineWidth = w; c.strokeStyle = cor; c.stroke(p.linha); };
  risco(150, 'rgba(214,168,96,.42)'); risco(92, 'rgba(196,142,74,.42)'); risco(44, INK); risco(37, '#ffffff'); c.fillStyle = '#ea8f22'; c.fill(p.agua); c.clip(p.agua); for (const [w, cor] of [[1500, '#ee9a2a'], [1050, '#f2a636'], [700, '#f6b346'], [420, '#fac25c'], [230, '#fdd27c'], [110, '#ffe3a4'], [40, '#ffffff']] as const) risco(w, cor);
  const G = 74; for (let j = Math.floor((Y - 80) / G); j * G < Y + CHUNK + 80; j++) for (let i = Math.floor((X - 80) / G); i * G < X + CHUNK + 80; i++) { const q = rng((i + 60) * 4871 + (j + 60) * 9311), x = (i + q()) * G, y = (j + q()) * G * K, d = -beiraMar(l, x, y / K), a = q(); if (d < 70) continue;
    if (a < 0.34) { c.strokeStyle = q() < 0.6 ? 'rgba(255,240,190,.85)' : 'rgba(214,120,20,.5)'; c.lineWidth = 4; const w = 14 + q() * 30; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w / 2, y - 8, x, y); c.quadraticCurveTo(x + w / 2, y - 8, x + w, y); c.stroke(); }
    else if (a < 0.5) { const r = 9 + q() * 20; c.fillStyle = 'rgba(255,226,120,.75)'; c.beginPath(); c.ellipse(x, y, r, r * 0.62, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(210,120,20,.6)'; c.lineWidth = 2.4; c.stroke(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(x - r * 0.3, y - r * 0.22, r * 0.28, r * 0.14, 0, 0, 7); c.fill(); }
    else if (a < 0.6 && d > 160) { c.save(); c.translate(x, y); c.rotate((q() - 0.5) * 1.1); c.scale(1, 0.84); c.font = '900 40px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; const t = 'GORBAPTZ'[Math.floor(q() * 8)]; c.lineWidth = 9; c.strokeStyle = INK; c.strokeText(t, 0, 0); c.fillStyle = '#ffe9b0'; c.fillText(t, 0, 0); c.restore(); }
    else if (a < 0.66) { c.save(); c.translate(x, y); c.rotate(q() * 3); c.fillStyle = '#5fae4a'; c.beginPath(); c.ellipse(0, 0, 9, 4, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(9, 4, 7, 3.4, 0.7, 0, 7); c.fill(); c.restore(); } }
  c.restore();
}
/** Rio de óleo quente: bolhinhas e casquinhas douradas. */
function fritura(c: Ctx, l: Land, X: number, Y: number, W: number) {
  const s = trechos([l.river], X, Y, W, CHUNK, 180); if (!s.length) return; const G = 46;
  for (let j = Math.floor((Y - 40) / G); j * G < Y + CHUNK + 40; j++) for (let i = Math.floor((X - 40) / G); i * G < X + W + 40; i++) { const q = rng((i + 80) * 6121 + (j + 80) * 3907), x = (i + q()) * G, y = (j + q()) * G; if (longe(s, x, y) > 112 || naVila(x, y) > 0.5 || (y > 14600 && beiraMar(l, x, y) < 60)) continue; const a = q(), Y2 = y * K;
    if (a < 0.4) for (let k = 0; k < 3; k++) { const r = 3 + q() * 7, bx = x + (q() - 0.5) * 34, by = Y2 + (q() - 0.5) * 22; c.fillStyle = 'rgba(255,244,190,.85)'; c.beginPath(); c.ellipse(bx, by, r, r * 0.76, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(190,120,10,.65)'; c.lineWidth = 2; c.stroke(); }
    else if (a < 0.62) { c.strokeStyle = 'rgba(255,248,206,.8)'; c.lineWidth = 3.6; const w = 10 + q() * 20; c.beginPath(); c.moveTo(x - w, Y2); c.quadraticCurveTo(x, Y2 - 7, x + w, Y2); c.stroke(); }
    else if (a < 0.7) { c.save(); c.translate(x, Y2); c.rotate(q() * 3); c.fillStyle = INK; c.beginPath(); c.roundRect(-15, -5.5, 30, 11, 3); c.fill(); c.fillStyle = '#ffcf4a'; c.beginPath(); c.roundRect(-12.6, -3.4, 25.2, 6.8, 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-10, -2.4, 18, 1.8); c.restore(); } }
}

function near(p: number[], x: number, y: number, m: number) { for (let i = 0; i < p.length; i += 2) if (Math.abs(p[i] - x) < m && Math.abs(p[i + 1] - y) < m) return true; return false; }

/** Cor do mato com a divisa entre bairros bem espalhada: junta as cores numa malha presa ao mundo e borra, sem degrau nem emenda. */
function transicao(l: Land, X: number, Y: number) {
  const S = 45, M = 7, n = CHUNK / S + 1 + M * 2; let a = new Float32Array(n * n * 6), b = new Float32Array(n * n * 6), igual = true, r0 = -1;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const r = regionAt(l, X + (i - M) * S, Y + (j - M) * S), q = RGB[r], o = (j * n + i) * 6; if (r0 < 0) r0 = r; else if (r !== r0) igual = false; for (let k = 0; k < 3; k++) { a[o + k] = q[0][k]; a[o + 3 + k] = q[1][k]; } }
  if (igual) { const q = RGB[r0]; return (_x: number, _y: number, d: number) => q[0].map((v, k) => v + (q[1][k] - v) * d); }
  const lim = (v: number) => (v < 0 ? 0 : v >= n ? n - 1 : v); for (let vez = 0; vez < 2; vez++) for (const [dx, dy] of [[1, 0], [0, 1]]) { for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) for (let k = 0; k < 6; k++) { let t = 0; for (let e = -3; e <= 3; e++) t += a[(lim(j + e * dy) * n + lim(i + e * dx)) * 6 + k]; b[(j * n + i) * 6 + k] = t / 7; } [a, b] = [b, a]; }
  return (x: number, y: number, d: number) => { const u = Math.max(0, Math.min(n - 1.001, (x - X) / S + M)), v = Math.max(0, Math.min(n - 1.001, (y - Y) / S + M)), i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, o = (j * n + i) * 6, em = (k: number) => (a[o + k] * (1 - fu) + a[o + 6 + k] * fu) * (1 - fv) + (a[o + n * 6 + k] * (1 - fu) + a[o + n * 6 + 6 + k] * fu) * fv; return [0, 1, 2].map((k) => em(k) + (em(k + 3) - em(k)) * d); };
}

/** Pinta um pedaço do chão. Cada pedaço é igual sempre, então pode ser jogado fora e refeito. */
export function paintChunk(l: Land, cx: number, cy: number): HTMLCanvasElement {
  const cv = document.createElement('canvas'), W = CHUNK, H = CHUNK * K; cv.width = Math.round(W * R); cv.height = Math.round(H * R); const c = cv.getContext('2d', { alpha: false })!; const X = cx * CHUNK, Y = cy * CHUNK, vila = perto(X + CHUNK / 2, Y + CHUNK / 2), costa = X < 8400 && Y > 14600; const reg = (x: number, y: number) => regionAt(l, x, y), ponte = (x: number, y: number) => groundAt(l, x, y) === 6;
  // base: mistura macia entre bairros e entre mato claro e escuro
  const n = 26, small = document.createElement('canvas'); small.width = small.height = n; const sc = small.getContext('2d')!, im = sc.createImageData(n, n);
  const macia = transicao(l, X, Y);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = X + ((i - 1) / (n - 3)) * W, y = Y + ((j - 1) / (n - 3)) * CHUNK, dark = Math.max(0, Math.min(1, (noiseAt(x, y, 620, 31) - 0.360) * 2.300)) * 0.800; let a = macia(x, y, dark);
    if (vila) { const k = naVila(x, y) * 0.8; if (k > 0) a = a.map((v, e) => v + (VERDE[0][e] + (VERDE[1][e] - VERDE[0][e]) * dark - v) * k); }
    if (costa) { const d = beiraMar(l, x, y), larga = regionRaw(l, x, y) === 3 ? 760 : 380, k = (1 - Math.max(0, Math.min(1, (d - larga * 0.55 + (noiseAt(x, y, 240, 77) - 0.5) * 160) / (larga * 0.45)))) * 0.94; if (k > 0) a = a.map((v, e) => v + (AREIA[0][e] + (AREIA[1][e] - AREIA[0][e]) * dark - v) * k); }
    const o = (j * n + i) * 4; im.data[o] = a[0]; im.data[o + 1] = a[1]; im.data[o + 2] = a[2]; im.data[o + 3] = 255; }
  sc.putImageData(im, 0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; const u = cv.width / (n - 3); c.drawImage(small, -u, -(cv.height / (n - 3)), u * n, (cv.height / (n - 3)) * n);
  c.scale(R, R); c.translate(-X, -Y * K); c.lineJoin = c.lineCap = 'round';
  // manchas de pincel
  /** Espalha em células fixas do mundo e inclui as vizinhas: nada é cortado na emenda. */
  const scatter = (salt: number, per: number, margin: number, f: (x: number, y: number, q: () => number, i: number) => void) => { const G = 200; for (let gy = Math.floor((Y - margin) / G); gy * G < Y + CHUNK + margin; gy++) for (let gx = Math.floor((X - margin) / G); gx * G < X + W + margin; gx++) { const q = rng((gx + 50) * 7919 + (gy + 50) * 104729 + salt * 31337); const n2 = Math.floor(per) + (q() < per % 1 ? 1 : 0); for (let i = 0; i < n2; i++) f((gx + q()) * G, (gy + q()) * G, q, i); } };
  const dab = (salt: number, per: number, cols: (s: string[]) => string[], size: number, al: number) => { c.globalAlpha = al; scatter(salt, per, size * 1.6, (x, y, q) => { const l2 = cols(SOIL[regionAt(l, x, y)]); c.fillStyle = l2[Math.floor(q() * l2.length)]; c.beginPath(); c.ellipse(x, y * K, size * (0.500 + q()), size * (0.250 + q() * 0.350), (q() - 0.500) * 0.700, 0, 7); c.fill(); }); c.globalAlpha = 1; };
  dab(1, 3.6, (s) => [s[0], s[1], s[3], mix(s[0], '#fff2c0', 0.350)], 62, 0.160); dab(2, 9, (s) => [s[1], s[3], mix(s[0], '#fff2c0', 0.300)], 22, 0.170);
  // rio
  if (near(l.river, X + W / 2, Y + CHUNK / 2, 900)) { const t = (oleo: string | Tinta, sauceCor: string, caldo = oleo): Tinta => (x, y) => { const q = y < 14600 ? oleo : caldo, a = typeof q === 'string' ? q : q(x, y), k = vila ? molho(x, y) : 0; return k > 0 ? mix(a, sauceCor, k) : a; }; fita(c, l.river, X, Y, [[356, t((x, y) => mix(corEm(l, x, y, 1), '#4a4030', 0.3), '#17141c')], [346, t((x, y) => mix(corEm(l, x, y, 1), '#4a4030', 0.3), RIO.queijoS)], [326, t('#b98a4c', RIO.queijo, '#e9cd92')], [296, t('#e8bd72', RIO.queijo, '#fbe9bd')], [280, t('#a86e10', '#8f2418', '#c07a28')], [268, t('#e8a51c', RIO.molho, '#eda844')], [210, t('#f0b52c', RIO.molho, '#f2b352')], [130, t('#f7c748', '#dd4a30', '#f7c066')], [70, t('#fcd766', RIO.claro, '#fbcd7a')]]); if (vila) sauce(c, l.river, X, Y, W, CHUNK); fritura(c, l, X, Y, W); }
  // mar de caldo: raso perto da areia, fundo lá longe
  if (costa && beiraMar(l, X + W / 2, Y + CHUNK / 2) < 700) mar(c, l, X, Y);
  liquidos(c, l.aguas, X, Y, W, CHUNK); if (Y + CHUNK > l.h) aguasDaSala(c, l.aguas, X, Y, W, CHUNK);
  // estradas: cada bairro com a sua
  const roads = l.roads.filter((p) => near(p, X + W / 2, Y + CHUNK / 2, 780));
  const mede = (x: number, y: number, qual: 'borda' | 'fundo') => { const a = corDaRua(reg(x - 90, y - 90), qual), b = corDaRua(reg(x + 90, y - 90), qual), d = corDaRua(reg(x, y + 110), qual); return a === b && b === d ? a : mix(mix(a, b, 0.5), d, 0.34); };
  ruasDosBairros(c, roads, X, Y, W, CHUNK, reg, mede, vila ? naVila : () => 0, ponte, biscoitinho); pontesDeRua(c, roads, X, Y, W, CHUNK, reg, ponte, vila ? naVila : () => 0);
  if (vila) ruas(c, roads, X, Y, W, CHUNK); const pisos = l.pisos.filter((f) => f[1] - (f[4] ? 0 : f[3]) < X + W + 260 && f[1] + f[3] > X - 260 && f[2] - (f[4] ? 0 : f[3]) < Y + CHUNK + 260 && f[2] + (f[4] || f[3]) > Y - 260); for (const f of pisos) if (!pisoDoBairro(c, f, X, Y, W, CHUNK)) piso(c, f, X, Y, W, CHUNK);
  const tr = trechos(roads, X, Y, W, CHUNK, 260), ta = trechos([l.river], X, Y, W, CHUNK, 340), limpo = (x: number, y: number) => (noPiso(pisos, x, y) || (tr.length > 0 && longe(tr, x, y) < 108) || (ta.length > 0 && longe(ta, x, y) < 190));
  // capim, flores, folhas caídas e pedrinhas
  scatter(3, 26, 40, (x, y, r) => { const g = groundAt(l, x, y); const a = r(); if ((g !== 0 && g !== 5) || limpo(x, y) || regionAt(l, x, y) === 9 || (regionAt(l, x, y) === 16 && a < 0.8)) return; const m = noiseAt(x, y, 260, 41); if ((g === 5 && a > 0.150) || m < 0.420) return; const q = SOIL[regionAt(l, x, y)], tall = 7 + m * 13; for (let k = 0; k < 4; k++) { c.strokeStyle = [mix(q[1], '#2f4a34', 0.300), q[1], mix(q[0], '#fff0a8', 0.350)][Math.floor(r() * 3)]; c.lineWidth = 2.200; const bx = x + (k - 1.500) * 5; c.beginPath(); c.moveTo(bx, y * K); c.quadraticCurveTo(bx + 1, y * K - tall * 0.600, bx + (k - 1) * 3 + 3, y * K - tall - r() * 5); c.stroke(); } });
  scatter(4, 3, 60, (x, y, r) => { if (groundAt(l, x, y) !== 0 || noiseAt(x, y, 380, 51) < 0.560 || limpo(x, y)) return; const col = [['#fff6dc', '#ffd24a'], ['#ffffff', '#ffb53a'], ['#ff6a5a', '#ffe07a'], ['#ff9ac0', '#fff6e0'], ['#ffffff', '#ff8aa8'], ['#fffbe6', '#ff9a3a'], ['#d4f4e4', '#b6a2ea'], ['#ffe07a', '#e8e0c0'], ['#ffffff', '#c88aff'], ['#ffffff', '#c8e6f6'], ['#ff9a3a', '#ffd86a'], ['#ff8ab8', '#fff0f8'], ['#d8b4ff', '#c4f06a'], ['#d8b4ff', '#c4f06a'], ['#ffffff', '#7ad0ff'], ['#c9b8ff', '#ffe07a'], ['#ff8a5a', '#ffffff']][regionAt(l, x, y)]; for (let k = 0; k < 8; k++) { const px = x + (r() - 0.500) * 74, py = (y + (r() - 0.500) * 64) * K; c.strokeStyle = 'rgba(70,95,50,.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(px, py); c.lineTo(px, py + 6); c.stroke(); c.fillStyle = col[k % 2]; for (let a = 0; a < 5; a++) { c.beginPath(); c.ellipse(px + Math.cos(a * 1.257) * 3, py + Math.sin(a * 1.257) * 2.4, 2.300, 1.900, 0, 0, 7); c.fill(); } c.fillStyle = '#c98a2e'; c.beginPath(); c.arc(px, py, 1.500, 0, 7); c.fill(); } });
  scatter(5, 10, 10, (x, y, r, i) => { const g = regionAt(l, x, y); if (limpo(x, y) || (vila && naVila(x, y) > 0.4)) return; if (r() * 90 > [18, 45, 30, 16, 34, 40, 26, 24, 34, 0, 40, 60, 34, 34, 20, 26, 60][g]) return; c.fillStyle = [['#c9a040', '#b8863a'], ['#d6a63e', '#c07a34'], ['#e8c04a', '#d8503a'], ['#f8c8a8', '#ffffff'], ['#ff8a94', '#ffe07a'], ['#ffc83a', '#f0a028'], ['#7ccc9e', '#e8e0f8'], ['#e8b83a', '#7a8494'], ['#ff6aa0', '#ffffff'], ['#fff', '#fff'], ['#ff9a3a', '#3a262c'], ['#ff9cc6', '#ffffff'], ['#d9703a', '#c4b4dc'], ['#d9703a', '#c4b4dc'], ['#e8c04a', '#7cc46a'], ['#c9a0e0', '#e8b84a'], ['#d99a50', '#ffffff']][g][i % 2]; c.globalAlpha = 0.800; c.beginPath(); c.ellipse(x, y * K, 4, 2.200, r() * 3, 0, 7); c.fill(); c.globalAlpha = 1; });
  scatter(6, 1.3, 14, (x, y, r, i) => { const g = groundAt(l, x, y); if (g === 2 || g === 6 || g === 3 || limpo(x, y)) return; const s = 4 + r() * 7; c.fillStyle = 'rgba(40,40,50,.25)'; c.beginPath(); c.ellipse(x + 3, y * K + 2, s, s * 0.550, 0, 0, 7); c.fill(); c.fillStyle = ['#a8a294', '#8f8a80', '#bdb4a0'][(i + Math.floor(r() * 3)) % 3]; c.beginPath(); c.ellipse(x, y * K - 1, s, s * 0.640, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,250,230,.4)'; c.beginPath(); c.ellipse(x - s * 0.250, y * K - s * 0.300, s * 0.500, s * 0.250, 0, 0, 7); c.fill(); });
  return cv;
}
