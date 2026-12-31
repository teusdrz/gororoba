import { catalog, type Power, type Rarity } from '../core';
import { type Ctx, INK, ell, shade, star } from './pen';
import { K } from './paint';
import { parseLook, type Look } from './hero';
import { FOGO, PI, chama, cl, cos, floor, fumaca, max, min, puxa, risco, sin, solta, sorte, trecho } from './efeitos';

/**
 * Poderes dos personagens. Tudo aqui é função do tempo: o servidor avisa que o poder saiu e o app desenha cada quadro
 * a partir dos segundos que passaram. Os instantes dos golpes vêm do catálogo, então desenho e dano chegam juntos.
 */
export interface Cena {
  /** segundos desde o toque no botão e duração total */
  t: number; T: number;
  /** semente, nível (1 a 10) e evolução (0 a 3) */
  s: number; n: number; e: number;
  /** pés de quem soltou agora, onde estava quando soltou e o chão do alvo; tudo em coordenadas do mundo desenhado */
  x: number; y: number; ox: number; oy: number; tx: number; ty: number;
  /** lado e ângulo no chão */
  d: number; a: number;
  /** raio do golpe principal, comprimento e largura do golpe em linha */
  r: number; L: number; w: number;
  /** golpes que machucam: quando começa, quantos são e o intervalo; e o segundo golpe, quando há */
  em: number; nh: number; cada: number; em2: number; r2: number;
  /** inimigos por perto: x, y dos pés e altura */
  foes: number[];
  /** visual de quem soltou, para as sombras do ninja */
  look: string;
  /** aparelho fraco: as camadas dos níveis altos usam menos peças */
  leve?: boolean;
}
/** Golpe que cai em cima de um inimigo por vez. u vai de 0 a 1 na queda; h são os segundos depois do impacto. */
export interface Queda { u: number; h: number; t: number; x: number; y: number; px: number; py: number; k: number; s: number; r: number; e: number; d: number; look: string }
/** Põe um desenho na profundidade certa: `Y` é o chão em que ele pisa. */
export type Poe = (Y: number, pinta: () => void) => void;
export interface Jeito { alto?: number; giro?: number; vira?: number; some?: number; estica?: number; bracos?: boolean; anda?: boolean; costas?: boolean }
export interface Magia {
  cor: string; diz: string; som: [quando: number, som: string][];
  /** treme a tela nestes instantes */
  treme?: [quando: number, quanto: number][];
  chao?: (c: Ctx, q: Cena) => void; meio?: (c: Ctx, q: Cena, poe: Poe) => void; cima?: (c: Ctx, q: Cena) => void;
  caiChao?: (c: Ctx, q: Queda) => void; cai?: (c: Ctx, q: Queda) => void; caiSom?: string;
  jeito?: (q: Cena) => Jeito;
  /** desenha o próprio escudo, então a bolha comum não aparece por cima */
  cobre?: boolean;
}

export const estrelasDe = (n: number) => floor((max(1, min(10, n)) - 1) / 3);
export const tamanhoDe = (n: number) => 1 + 0.035 * (max(1, min(10, n)) - 1);
/** Medidas do poder tiradas do catálogo, já com o nível. */
export function medidas(p: Power, n: number) {
  const e = estrelasDe(n), z = tamanhoDe(n), golpes = p.acts.filter((a) => a.hit), g = golpes[0] ?? p.acts[0], h = golpes.find((a) => a !== g && a.do === 'area'), li = p.acts.find((a) => a.do === 'linha');
  const nh = g.n + (g.grow ? e : 0), auge = h?.at || g.at + (nh - 1) * g.gap;
  // Quanto maior o nível, mais tempo a cena fica na tela depois do golpe mais forte.
  return { T: max(p.dur[max(1, min(10, n)) - 1], auge + 0.8 + 0.065 * (n - 1)), e, r: (g.r || p.acts.find((a) => a.r)?.r || 120) * z, L: (li?.r ?? 0) * z, w: (li?.w ?? 0) * z, em: g.at, nh, cada: g.gap, em2: h?.at ?? 0, r2: (h?.r ?? 0) * z };
}
export const raridadeDoDono = (p: Power): Rarity => { const c = catalog.presets.find((q) => q.id === p.hero); return !c ? 'common' : c.price < 20_000 ? 'rare' : c.price < 50_000 ? 'epic' : 'legendary'; };

const visuais = new Map<string, Look>();
/** Visual já lido, para as cópias do personagem que alguns poderes desenham. */
export const visual = (s: string) => { let l = visuais.get(s); if (!l) { l = parseLook(s); if (visuais.size > 40) visuais.clear(); visuais.set(s, l); } return l; };

// ---------- tempo ----------
/** Aparece com um pulinho: passa um pouco do tamanho e volta. */
export const pop = (t: number, a: number, d = 0.28) => { const k = cl((t - a) / d); if (k <= 0) return 0; const q = k - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; };
/** Some no fim. */
export const some = (t: number, T: number, d = 0.35) => 1 - puxa(trecho(t, T - d, T));
/** Vale 1 no instante de cada golpe e cai até o próximo. */
export const batida = (q: Cena, dura = 0.3) => { let v = 0; for (let i = 0; i < q.nh; i++) { const k = (q.t - q.em - i * q.cada) / dura; if (k >= 0 && k < 1) v = max(v, 1 - k); } return v; };
/** Lista os golpes que ainda aparecem: índice e fração (0 a 1) desde que bateram. */
export const golpes = (q: Cena, dura: number, f: (i: number, k: number) => void) => { for (let i = 0; i < q.nh; i++) { const k = (q.t - q.em - i * q.cada) / dura; if (k > 0 && k < 1) f(i, k); } };
/** Ponto no caminho do golpe em linha (0 = saída, 1 = fim), com desvio para o lado. */
export const ao = (q: Cena, k: number, lado = 0): [number, number] => [q.ox + cos(q.a) * q.L * k - sin(q.a) * lado, q.oy + (sin(q.a) * q.L * k + cos(q.a) * lado) * K];
/** Onde está a frente do golpe que corre. */
export const frente = (q: Cena) => (q.t - q.em) / (q.nh * q.cada);
/** Ângulo do golpe como aparece na tela. */
export const angTela = (q: Cena) => Math.atan2(sin(q.a) * K, cos(q.a));
/** Cor do fogo conforme a evolução: laranja, laranja, azul de maçarico e dourado. */
export const FOGO_FRIO = ['#4638d8', '#4fa8ff', '#f2fbff'];
export const FOGO_OURO = ['#e08a00', '#ffc62e', '#fffbe0'];
export const fogoDe = (e: number) => (e >= 3 ? FOGO_OURO : e === 2 ? FOGO_FRIO : FOGO);

// ---------- chão ----------
export function disco(c: Ctx, x: number, y: number, r: number, cor: string, a = 1) { if (r < 1 || a <= 0) return; const g = c.globalAlpha; c.globalAlpha = g * a; c.beginPath(); c.ellipse(x, y, r, r * K, 0, 0, 7); c.fillStyle = cor; c.fill(); c.globalAlpha = g; }
export function aro(c: Ctx, x: number, y: number, r: number, cor: string, w: number, traco = true, tracinho?: number[], anda = 0) { if (r < 2 || w < 0.4) return; c.beginPath(); c.ellipse(x, y, r, r * K, 0, 0, 7); if (tracinho) { c.setLineDash(tracinho); c.lineDashOffset = anda; } if (traco) { c.lineWidth = w + 5 * min(1, w / 7); c.strokeStyle = INK; c.stroke(); } c.lineWidth = w; c.strokeStyle = cor; c.stroke(); if (tracinho) c.setLineDash([]); }
/** Onda que abre no chão até o raio certo do golpe. k de 0 a 1. */
export function choque(c: Ctx, x: number, y: number, r: number, k: number, cor: string, w = 20) { if (k <= 0 || k >= 1) return; disco(c, x, y, r * solta(k), cor, 0.2 * (1 - k)); aro(c, x, y, r * (0.2 + 0.8 * solta(k)), cor, w * (1 - k)); }
/** Riscos que saltam do centro e afinam até sumir, sem deixar sujeira escura. */
export function raios(c: Ctx, x: number, y: number, r: number, k: number, n: number, cor: string, w = 4, s = 0) { if (k <= 0 || k >= 1) return; const q0 = r * (0.42 + 0.62 * solta(k)), q1 = q0 + r * 0.3 * (1 - k); for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + s, v = i % 2 ? 1 : 0.84; risco(c, [x + cos(a) * q0 * v, y + sin(a) * q0 * v, x + cos(a) * q1 * v, y + sin(a) * q1 * v], cor, w * (1 - k), 4.6 * (1 - k)); } }
/** Poeira que se espalha em roda no chão, cada nuvem de um tamanho. */
export function poeirada(c: Ctx, x: number, y: number, r: number, k: number, n: number, cor: string, s: number, t: number) { if (k <= 0 || k >= 1) return; const l: [number, number, number, number][] = []; for (let i = 0; i < n; i++) { const a = ((i + 0.6 * sorte(s, i)) / n) * 6.283, d = r * (0.35 + 0.65 * solta(k * 1.3)) * (0.8 + 0.4 * sorte(s, i + 9)); l.push([x + cos(a) * d, y + sin(a) * d * K * 0.8 - 26 * k * (0.5 + sorte(s, i + 5)), r * (0.24 + 0.2 * sorte(s, i + 30)), i]); } l.sort((p, q) => p[1] - q[1]); for (const [X, Y, z, i] of l) fumaca(c, X, Y - z * 0.4, z, min(0.99, k * (0.9 + 0.2 * sorte(s, i + 50))), cor, i, t); }
/** Racha o chão em volta. */
export function rachas(c: Ctx, x: number, y: number, r: number, k: number, s: number, n = 9, cor = 'rgba(40,26,20,.75)') { if (k <= 0) return; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + sorte(s, i) * 0.5, L = r * (0.5 + 0.5 * sorte(s, i + 20)) * solta(k); c.beginPath(); c.moveTo(x, y); for (let j = 1; j <= 4; j++) { const w = a + (sorte(s, i * 5 + j) - 0.5) * 0.5; c.lineTo(x + (cos(w) * L * j) / 4, y + (sin(w) * L * j * K) / 4); } c.lineWidth = 7 * (1 - i / n / 2); c.strokeStyle = cor; c.stroke(); } }
/** Círculo mágico: dois aros, uma estrela girando e marcas na borda. */
export function selo(c: Ctx, x: number, y: number, r: number, t: number, cor: string, pontas: number, a = 1) {
  if (r < 6 || a <= 0) return; const g = c.globalAlpha; c.globalAlpha = g * a; c.save(); c.translate(x, y); c.scale(1, K); disco(c, 0, 0, r, cor, 0.16); c.lineWidth = 6; c.strokeStyle = cor;
  for (const q of [1, 0.84]) { c.beginPath(); c.arc(0, 0, r * q, 0, 7); c.stroke(); } c.rotate(t * 0.9); c.lineWidth = 5; const p = floor(pontas / 2) + (pontas % 2 ? 0 : -1) || 1; c.beginPath(); for (let i = 0; i <= pontas; i++) { const w = (i * p * 6.283) / pontas; c.lineTo(cos(w) * r * 0.84, sin(w) * r * 0.84); } c.closePath(); c.stroke();
  c.rotate(-t * 2.1); for (let i = 0; i < pontas * 2; i++) { c.rotate(6.283 / (pontas * 2)); c.beginPath(); c.moveTo(r * 0.88, 0); c.lineTo(r * 0.96, 0); c.stroke(); } c.restore(); c.globalAlpha = g;
}

// ---------- luz ----------
const luzes = new Map<string, HTMLCanvasElement>();
/** Clarão macio, somado à cena. */
export function luz(c: Ctx, x: number, y: number, r: number, cor: string, a = 1, achata = 1) {
  if (a <= 0.01 || r < 2) return; let g = luzes.get(cor); if (!g) { g = document.createElement('canvas'); g.width = g.height = 96; const q = g.getContext('2d')!, w = q.createRadialGradient(48, 48, 2, 48, 48, 48); w.addColorStop(0, cor + 'dd'); w.addColorStop(0.4, cor + '66'); w.addColorStop(1, cor + '00'); q.fillStyle = w; q.fillRect(0, 0, 96, 96); luzes.set(cor, g); }
  const v = c.globalAlpha, m = c.globalCompositeOperation; c.globalAlpha = v * min(1, a); c.globalCompositeOperation = 'lighter'; c.drawImage(g, x - r, y - r * achata, r * 2, r * 2 * achata); c.globalAlpha = v; c.globalCompositeOperation = m;
}
/** Holofote: cone de luz que nasce em cima e abre no chão. */
export function holofote(c: Ctx, x0: number, y0: number, x1: number, y1: number, r: number, cor: string, a = 0.4) { const g = c.globalAlpha; c.globalAlpha = g * a; c.beginPath(); c.moveTo(x0 - 5, y0); c.lineTo(x1 - r, y1); c.ellipse(x1, y1, r, r * 0.45, 0, PI, 0, true); c.lineTo(x0 + 5, y0); c.closePath(); c.fillStyle = cor; c.fill(); c.globalAlpha = min(1, g * a * 1.7); c.beginPath(); c.ellipse(x1, y1, r, r * 0.45, 0, 0, 7); c.fill(); c.globalAlpha = g; }
/** Raio elétrico em zigue-zague. Muda de forma 18 vezes por segundo. */
export function faisca(c: Ctx, x0: number, y0: number, x1: number, y1: number, t: number, s: number, cor: string, w = 7) {
  if (w < 0.6) return; const p = [x0, y0], n = 7, v = floor(t * 18) + s * 7, l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l; for (let i = 1; i < n; i++) { const k = i / n, o = (sorte(v, i) - 0.5) * min(90, l * 0.34) * sin(k * PI) ** 0.5; p.push(x0 + (x1 - x0) * k + nx * o, y0 + (y1 - y0) * k + ny * o); } p.push(x1, y1); risco(c, p, cor, w, min(6, w)); risco(c, p, '#ffffff', w * 0.4, 0);
}
/** Feixe reto com contorno, cor e miolo branco. */
export function feixe(c: Ctx, x0: number, y0: number, x1: number, y1: number, w: number, cor: string, claro = '#ffffff') { if (w < 1) return; risco(c, [x0, y0, x1, y1], cor, w, 8); risco(c, [x0, y0, x1, y1], shade(cor, 0.45), w * 0.62, 0); risco(c, [x0, y0, x1, y1], claro, w * 0.28, 0); }

// ---------- enfeites ----------
/** Papel picado que sobe e cai rodando. */
export function confete(c: Ctx, x: number, y: number, t: number, n: number, s: number, v = 420, cores = ['#ff3d6e', '#ffd21a', '#2fc46a', '#2f9be8', '#ffffff', '#ff8420'], chao = 0) {
  for (let i = 0; i < n; i++) { const a = -PI / 2 + (sorte(s, i) - 0.5) * 2.3, f = v * (0.45 + 0.75 * sorte(s, i + 60)), fr = 1 - Math.exp(-t * 2.6), px = x + (cos(a) * f * fr) / 2.6 + sin(t * 5 + i) * 8, py = y + (sin(a) * f * fr) / 1.7 + 150 * t * t + 20 * t, m = cl((1.5 + 0.7 * sorte(s, i + 90) - t) * 3); if (m <= 0 || py > y + chao + 90) continue; c.save(); c.translate(px, py); c.rotate(t * 5 + i); c.scale(m, m * cos(t * 9 + i * 2)); c.fillStyle = INK; c.fillRect(-8, -6, 16, 12); c.fillStyle = cores[i % cores.length]; c.fillRect(-6, -4, 12, 8); c.restore(); }
}
/** Coração, com contorno. */
export function coracao(c: Ctx, x: number, y: number, r: number, cor = '#ff4a7e', rot = 0) { if (r < 1) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(r / 10, r / 10); c.beginPath(); c.moveTo(0, 9); c.bezierCurveTo(-14, -1, -9, -11, -3.5, -9.5); c.quadraticCurveTo(-1, -9, 0, -5.5); c.quadraticCurveTo(1, -9, 3.5, -9.5); c.bezierCurveTo(9, -11, 14, -1, 0, 9); c.closePath(); c.lineWidth = 4.6 * min(1, 26 / r); c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.fillStyle = cor; c.fill(); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-4, -5.4, 2.2, 1.5, -0.6, 0, 7); c.fill(); c.restore(); }
/** Sinal de cura: cruzinhas verdes subindo em volta. */
export function cura(c: Ctx, x: number, y: number, r: number, t: number, n: number, s: number, cor = '#58dd6a') { for (let i = 0; i < n; i++) { const k = (t * 0.8 + sorte(s, i)) % 1, a = sorte(s, i + 30) * 6.283, q = r * (0.2 + 0.8 * sorte(s, i + 60)), z = 9 * sin(k * PI), px = x + cos(a) * q, py = y + sin(a) * q * K - k * 110; if (z < 1) continue; risco(c, [px - z, py, px + z, py], cor, z * 0.7, 0); c.lineWidth = z * 0.7 + 5; c.strokeStyle = INK; c.beginPath(); c.moveTo(px - z, py); c.lineTo(px + z, py); c.moveTo(px, py - z); c.lineTo(px, py + z); c.stroke(); c.lineWidth = z * 0.7; c.strokeStyle = cor; c.stroke(); } }
/** Pétala que gira no vento. */
export function petala(c: Ctx, x: number, y: number, r: number, rot: number, cor: string) { if (r < 1) return; c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(-r * 0.2, -r * 0.85, r, 0); c.quadraticCurveTo(-r * 0.2, r * 0.7, -r, 0); c.closePath(); c.lineWidth = 4; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.fillStyle = cor; c.fill(); c.restore(); }
/** Fita de cetim: curva com contorno, cor e um brilho no meio. */
export function fita(c: Ctx, p: number[], cor: string, w: number) { risco(c, p, cor, w, 6); risco(c, p, shade(cor, 0.55), w * 0.3, 0); }
/** Lua crescente deitada no chão, em volta de um ponto: o rastro de um golpe giratório. */
export function foice(c: Ctx, x: number, y: number, r: number, a: number, arco: number, grosso: number, cor: string, achata = K) {
  if (arco <= 0.05) return; const n = 26, fora: [number, number][] = [], dentro: [number, number][] = []; for (let i = 0; i <= n; i++) { const k = i / n, w = a - arco * (1 - k), g = grosso * sin(k * PI * 0.94 + 0.06) * (0.35 + 0.65 * k); fora.push([x + cos(w) * r, y + sin(w) * r * achata]); dentro.push([x + cos(w) * (r - g), y + sin(w) * (r - g) * achata]); }
  c.beginPath(); fora.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); dentro.reverse().forEach((p) => c.lineTo(p[0], p[1])); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.fillStyle = cor; c.fill(); c.save(); c.clip(); c.lineWidth = grosso * 0.3; c.strokeStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(x, y, r - grosso * 0.1, (r - grosso * 0.1) * achata, 0, a - arco * 0.7, a); c.stroke(); c.restore();
}
/** Brilho dourado das evoluções: mais estrelas a cada estágio. */
export function premio(c: Ctx, q: Cena, r = 70) { if (!q.e) return; const k = cl(q.t / 0.8); if (k >= 1) return; luz(c, q.x, q.y - 50, 150 + 40 * q.e, '#ffd86a', (1 - k) * 0.55); for (let i = 0; i < q.e * 5; i++) { const a = (i / (q.e * 5)) * 6.283 + q.t * 3, w = r * (0.5 + solta(k)); star(c, q.x + cos(a) * w, q.y - 50 + sin(a) * w * 0.8, 9 * (1 - k * k), '#ffd21a', 5, 0.5, 3.4, a); } }
/** Bolha de sabão com brilho. */
export function bolha(c: Ctx, x: number, y: number, r: number, cor = '#bfeaff', a = 0.34) { if (r < 1.5) return; const g = c.globalAlpha; c.globalAlpha = g * a; ell(c, x, y, r, r, cor, 0); c.globalAlpha = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.lineWidth = max(2.4, r * 0.09) + 2.6; c.strokeStyle = INK; c.stroke(); c.lineWidth = max(1.8, r * 0.09); c.strokeStyle = cor; c.stroke(); c.lineWidth = max(1.6, r * 0.12); c.strokeStyle = '#ffffff'; c.beginPath(); c.arc(x, y, r * 0.74, 3.5, 4.5); c.stroke(); }
/** Fúria do banquete: chama dourada em volta e garfos cruzados de força. Origem nos pés. */
export function aura(c: Ctx, t: number, s: number) { luz(c, 0, -46, 104, '#ffb52e', 0.42 + 0.1 * sin(t * 9)); for (let i = 0; i < 7; i++) { const k = (t * 1.5 + i / 7) % 1, a = i * 0.9 + s, z = 13 * sin(k * PI); chama(c, cos(a) * 40, -6 - 74 * k + sin(a) * 9, z, 0.1 * sin(t * 9 + i), t, i, FOGO_OURO); } aro(c, 0, 0, 46 + 3 * sin(t * 8), '#ffc62e', 5, true, [18, 12], t * 90); }
