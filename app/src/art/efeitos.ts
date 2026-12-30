import { type Ctx, INK, ell, shade, star } from './pen';
import sheet from './objetos.json';
import sheetPoderes from './objetos-poderes.json';

/** Caixa de efeitos dos inimigos: gosma, fogo, nuvem e objetos com volume de desenho animado. */
export const { sin, cos, PI, max, min, abs, hypot, atan2, sqrt, floor } = Math;
export const cl = (v: number) => max(0, min(1, v)), suave = (k: number) => { k = cl(k); return k * k * (3 - 2 * k); }, solta = (k: number) => 1 - (1 - cl(k)) ** 3, puxa = (k: number) => cl(k) ** 2;
/** Sobe e desce uma vez, de 0 a 1 e de volta a 0. */
export const onda = (k: number) => sin(cl(k) * PI), mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** Trecho de um tempo maior: trecho(k, .2, .6) vai de 0 a 1 entre 20% e 60%. */
export const trecho = (k: number, a: number, b: number) => cl((k - a) / (b - a));
export const sorte = (s: number, i: number) => { const v = sin(s * 12.9898 + i * 78.233 + 1.7) * 43758.5453; return v - Math.floor(v); };

// ---------- objetos em 3D ----------
type Obj = [x: number, y: number, w: number, h: number, mx: number, my: number, mw: number, mh: number];
/** Duas folhas de imagens: a dos golpes dos inimigos e a dos poderes dos personagens. */
interface Folha { nome: string; onde: Record<string, Obj>; img: ImageBitmap | null; pedida: boolean }
const folha = (nome: string, onde: unknown): Folha => ({ nome, onde: onde as Record<string, Obj>, img: null, pedida: false });
const inimigos = folha('objetos', sheet), poderes = folha('poderes', sheetPoderes); let avisar: (() => void)[] = [];
export const objetosProntos = () => !!inimigos.img;
function pede(f: Folha) { if (f.pedida) return; f.pedida = true; fetch(`${import.meta.env.BASE_URL}bonecos/${f.nome}.webp`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.blob(); }).then((b) => createImageBitmap(b)).then((i) => { f.img = i; if (f === poderes) { avisar.forEach((q) => q()); avisar = []; } }).catch(() => { setTimeout(() => { f.pedida = false; if (f === poderes && avisar.length) pede(f); }, 10_000); }); }
export function pedirObjetos() { pede(inimigos); pede(poderes); }
/** Chama `f` assim que as imagens dos poderes chegarem (na hora, se já chegaram). */
export function comPoderes(f: () => void) { if (poderes.img) f(); else { avisar.push(f); pede(poderes); } }
export function obj(c: Ctx, nome: string, x: number, y: number, s = 1, rot = 0, sx = 1, sy = 1) {
  const f = inimigos.onde[nome] ? inimigos : poderes, o = f.onde[nome]; if (!f.img) { pede(f); return; } if (!o || s <= 0.02) return;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * sx, s * sy); c.imageSmoothingQuality = 'high'; c.drawImage(f.img, o[0], o[1], o[2], o[3], o[4], o[5], o[6], o[7]); c.restore();
}

// ---------- gosma: várias bolas viram uma massa só, com contorno, sombra e brilho ----------
const tons = new Map<string, [string, string]>();
const tom = (cor: string) => { let t = tons.get(cor); if (!t) tons.set(cor, t = [shade(cor, -0.24), shade(cor, 0.62)]); return t; };
/** bolas = [x, y, raio, x, y, raio…]. traco = grossura do contorno. */
export function massa(c: Ctx, bolas: number[], cor: string, traco = 2.6, brilho: boolean | number = 3) {
  const pass = (fill: string, f: (x: number, y: number, r: number) => [number, number, number]) => { c.beginPath(); for (let i = 0; i < bolas.length; i += 3) { if (bolas[i + 2] < 0.7) continue; const [x, y, r] = f(bolas[i], bolas[i + 1], bolas[i + 2]); if (r <= 0) continue; c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.2832); } c.fillStyle = fill; c.fill(); };
  const [dark, light] = tom(cor); if (traco > 0) pass(INK, (x, y, r) => [x, y, r + min(traco, r * 0.5)]); pass(dark, (x, y, r) => [x, y, r]); pass(cor, (x, y, r) => [x - r * 0.1, y - r * 0.15, r * 0.85]);
  if (brilho) { let i = 0; pass(light, (x, y, r) => [x - r * 0.36, y - r * 0.44, r > 4 && i++ % Number(brilho) === 0 ? r * 0.2 : 0]); }
}
/** Jato em arco: bolas do ponto a ao ponto b do caminho (0 = saída, 1 = alvo). */
export function jato(x0: number, y0: number, x1: number, y1: number, arco: number, a: number, b: number, r0: number, r1: number, t: number, passo = 0.5): number[] {
  const out: number[] = []; if (b <= a) return out; const L = hypot(x1 - x0, y1 - y0) + abs(arco), n = max(2, min(34, Math.ceil(((b - a) * L) / max(3, min(r0, r1) * passo + 2))));
  for (let i = 0; i <= n; i++) { const k = a + ((b - a) * i) / n, r = mix(r0, r1, k) * (1 + 0.16 * sin(k * 17 - t * 22)); out.push(mix(x0, x1, k), mix(y0, y1, k) - arco * 4 * k * (1 - k) + sin(k * 9 - t * 16) * r * 0.16, r); } return out;
}
/** Bolas presas a uma nuvem ou poça, com tremidinha própria. */
export function nuvem(x: number, y: number, r: number, s: number, t = 0, n = 6, achata = 0.72): number[] { const o = [x, y, r * 0.72]; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + s, q = 0.56 + 0.16 * sorte(s, i); o.push(x + cos(a) * r * q, y + sin(a) * r * q * achata, r * (0.4 + 0.14 * sorte(s, i + 9)) * (1 + 0.07 * sin(t * 6 + i * 2))); } return o; }
/** Poça no chão, vista de cima. k cresce de 0 a 1 e depois a poça seca encolhendo. */
export function poca(c: Ctx, x: number, y: number, r: number, cor: string, s: number, t = 0) { if (r < 2) return; c.save(); c.translate(x, y); c.scale(1, 0.4); massa(c, nuvem(0, 0, r, s, t, 9, 1), cor, max(3, r * 0.05), false); const [, light] = tom(cor); c.fillStyle = light; c.beginPath(); c.ellipse(-r * 0.34, -r * 0.34, r * 0.24, r * 0.11, -0.4, 0, 7); c.fill(); c.restore(); }

/** Gotas que saltam, esticam na direção do voo e caem. chao = altura do chão abaixo do ponto. */
export function gotas(c: Ctx, x: number, y: number, t: number, n: number, cor: string, v: number, s: number, r = 6, chao = 40, g = 1050) {
  const [dark, light] = tom(cor);
  for (let i = 0; i < n; i++) {
    const a = -PI / 2 + (sorte(s, i) - 0.5) * 2.7, f = v * (0.55 + 0.7 * sorte(s, i + 40)), vx = cos(a) * f, vy = sin(a) * f, q = r * (0.5 + 0.8 * sorte(s, i + 80)), px = x + vx * t, py = y + vy * t + (g * t * t) / 2, sp = atan2(vy + g * t, vx);
    if (py > y + chao) { const land = (-vy + sqrt(max(0, vy * vy + 2 * g * chao))) / g, k = cl((t - land) * 3.2); if (k < 1) { ell(c, x + vx * land, y + chao, q * 1.7 * (1 - k * k), q * 0.62 * (1 - k * k), INK, 0); ell(c, x + vx * land, y + chao, q * 1.7 * (1 - k * k) - 2, max(0, q * 0.62 * (1 - k * k) - 2), cor, 0); } continue; }
    c.save(); c.translate(px, py); c.rotate(sp); c.fillStyle = INK; c.beginPath(); c.ellipse(0, 0, q * 1.35 + 2.3, q * 0.85 + 2.3, 0, 0, 7); c.fill(); c.fillStyle = dark; c.beginPath(); c.ellipse(0, 0, q * 1.35, q * 0.85, 0, 0, 7); c.fill(); c.fillStyle = cor; c.beginPath(); c.ellipse(q * 0.1, -q * 0.12, q * 1.12, q * 0.66, 0, 0, 7); c.fill(); if (q > 3.4) { c.fillStyle = light; c.beginPath(); c.ellipse(q * 0.4, -q * 0.32, q * 0.28, q * 0.16, 0, 0, 7); c.fill(); } c.restore();
  }
}
/** Altura de algo que foi jogado para cima e quica. */
export function quica(t: number, h: number, vy: number, g = 1050, volta = 0.42): number { let y = h, v = vy, left = t; for (let i = 0; i < 5; i++) { const d = (v + sqrt(max(0, v * v + 2 * g * y))) / g; if (left < d) return y + v * left - (g * left * left) / 2; left -= d; v = (g * d - v) * volta; y = 0; if (v < 50) return 0; } return 0; }
/** Objeto jogado que gira, quica e some encolhendo no fim. */
export function pula(c: Ctx, nome: string, x: number, chao: number, t: number, h: number, vx: number, vy: number, giro: number, s: number, vida = 9) { const y = quica(t, h, vy, 1400), parado = 1 - Math.exp(-t * 2.4); obj(c, nome, x + (vx * parado) / 2.4, chao - y - 10 * s, s * (t > vida - 0.16 ? cl((vida - t) / 0.16) : 1), giro * parado); }

// ---------- fogo ----------
export const FOGO = ['#ff4a1c', '#ff9322', '#ffe35a'], FOGO_ROXO = ['#b0145e', '#ff3d8e', '#ffc2e0'], FOGO_AZUL = ['#2f8ff0', '#7fd6ff', '#ffffff'];
/** Labareda única, com a base em x,y. */
export function chama(c: Ctx, x: number, y: number, r: number, rot: number, t: number, s = 0, cor = FOGO) {
  if (r < 1.5) return; c.save(); c.translate(x, y); c.rotate(rot); const f = sin(t * 19 + s * 5) * 0.12, w = sin(t * 13 + s * 3) * r * 0.22;
  for (let i = 0; i < 3; i++) { const q = r * [1, 0.68, 0.38][i], h = q * (2.35 + f * 2); c.beginPath(); c.moveTo(-q * 0.8, -q * 0.35); c.bezierCurveTo(-q * 1.05, -q * 1.15, -q * 0.25, -q * 1.25, w - q * 0.12, -h); c.bezierCurveTo(q * 0.55 + w * 0.3, -h * 0.66, q * 1.12, -q * 1.15, q * 0.82, -q * 0.35); c.bezierCurveTo(q * 0.6, q * 0.3, -q * 0.6, q * 0.3, -q * 0.8, -q * 0.35); c.closePath(); if (!i) { c.lineWidth = max(3, min(7, r * 0.22)); c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); } c.fillStyle = cor[i]; c.fill(); }
  c.restore();
}
/** Sopro que sai da boca e cresce até o alvo. a..b = parte do caminho já tomada. */
export function sopro(c: Ctx, x0: number, y0: number, x1: number, y1: number, a: number, b: number, r0: number, r1: number, t: number, cor: string[], s: number) {
  if (b <= a) return; const n = 15, B: number[] = [], M: number[] = [], C: number[] = [], ang = atan2(y1 - y0, x1 - x0); for (let i = 0; i <= n; i++) { const k = a + (b - a) * ((i + (t * 9) % 1) / (n + 1)), r = mix(r0, r1, k) * (0.8 + 0.3 * sorte(s, i)), o = sin(i * 2.4 + t * 11) * r * 0.42; const x = mix(x0, x1, k) - sin(ang) * o, y = mix(y0, y1, k) + cos(ang) * o; B.push(x, y, r); M.push(x + cos(ang) * r * 0.1, y + sin(ang) * r * 0.1, r * 0.68); C.push(x, y, r * 0.34); }
  for (let i = 0; i < 5; i++) { const k = a + (b - a) * (0.35 + 0.16 * i), r = mix(r0, r1, k), lado = i % 2 ? 1 : -1; chama(c, mix(x0, x1, k) - sin(ang) * r * 0.7 * lado, mix(y0, y1, k) + cos(ang) * r * 0.7 * lado, r * 0.62, ang + PI / 2 + lado * 0.5, t, i, cor); }
  massa(c, B, cor[0], 3, false); massa(c, M, cor[1], 0, false); massa(c, C, cor[2], 0, false);
}

// ---------- riscos, anéis e brilhos ----------
/** Onda no chão. k de 0 a 1. */
export function anel(c: Ctx, x: number, y: number, r: number, k: number, cor: string, grosso = 13) { if (k <= 0 || k >= 1) return; const q = r * (0.42 + 0.58 * solta(k)), w = (grosso * (1 - k) + 1.2) * min(1, 0.3 + k * 3); c.beginPath(); c.ellipse(x, y, q, q * 0.42, 0, 0, 7); c.lineWidth = w + 5 * (1 - k); c.strokeStyle = INK; c.stroke(); c.lineWidth = w; c.strokeStyle = cor; c.stroke(); }
/** Risco com contorno. */
export function risco(c: Ctx, pts: number[], cor: string, w: number, traco = 4.6) { if (pts.length < 4 || w < 0.4) return; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); if (traco) { c.lineWidth = w + traco; c.strokeStyle = INK; c.stroke(); } c.lineWidth = w; c.strokeStyle = cor; c.stroke(); }
/** Estouro de desenho animado. k de 0 a 1. */
export function estouro(c: Ctx, x: number, y: number, r: number, k: number, cor: string, s = 0) { if (k <= 0 || k >= 1) return; const q = r * (0.45 + 0.65 * solta(k)) * (k > 0.55 ? 1 - (k - 0.55) / 0.45 : 1); if (q < 2) return; star(c, x, y, q, cor, 10, 0.62, 4.6, s); star(c, x, y, q * 0.6, '#fff6c8', 8, 0.6, 0, s + 0.4); }
/** Estrelinhas que saltam em roda. */
export function brilhos(c: Ctx, x: number, y: number, r: number, k: number, n: number, cores: string[], s = 0, z = 8) { for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + s, q = r * solta(k) * (0.7 + 0.5 * sorte(s, i)); star(c, x + cos(a) * q, y + sin(a) * q * 0.85, z * (1 - k * k) * (0.7 + 0.6 * sorte(s, i + 5)), cores[i % cores.length], 5, 0.5, 3.4, a + k * 5); } }
/** Riscos retos saindo do centro. */
export function raios(c: Ctx, x: number, y: number, r: number, k: number, n: number, cor: string, w = 4, s = 0) { if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + s, q0 = r * (0.45 + 0.55 * solta(k)), q1 = r * (0.6 + 0.65 * solta(k)); risco(c, [x + cos(a) * q0, y + sin(a) * q0, x + cos(a) * q1, y + sin(a) * q1], cor, w * (1 - k)); } }
/** Nuvem de fumaça que cresce e some encolhendo. */
export function fumaca(c: Ctx, x: number, y: number, r: number, k: number, cor: string, s: number, t = 0) { if (k <= 0 || k >= 1) return; const q = r * solta(k * 1.6) * (k > 0.5 ? 1 - ((k - 0.5) / 0.5) ** 2 : 1); if (q > 2) massa(c, nuvem(x, y, q, s, t), cor, 2.6); }
/** Risquinhos de cheiro ou vapor subindo. */
export function vapor(c: Ctx, x: number, y: number, h: number, t: number, cor: string, n = 3, larg = 26) { for (let i = 0; i < n; i++) { const k = (t * 1.3 + i / n) % 1, px = x + (i - (n - 1) / 2) * larg, p: number[] = []; for (let q = 0; q <= 6; q++) p.push(px + sin(q * 1.1 + t * 7 + i) * 5, y - k * h - q * h * 0.07); risco(c, p, cor, 3.6 * sin(k * PI), 3.4 * sin(k * PI)); } }
/** Espiral de vento, em perspectiva. */
export function espiral(c: Ctx, x: number, y: number, r: number, t: number, cor: string, w: number, voltas = 1.6, achata = 0.42) { const p: number[] = []; for (let i = 0; i <= 26; i++) { const k = i / 26, a = t + k * voltas * 6.283; p.push(x + cos(a) * r * (0.25 + 0.75 * k), y + sin(a) * r * (0.25 + 0.75 * k) * achata); } risco(c, p, cor, w); }
