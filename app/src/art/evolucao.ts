import { type Ctx, INK, ell, shade, spark, star } from './pen';
import { drawHero } from './hero';
import { K } from './paint';
import { FOGO_AZUL, PI, abs, chama, cl, cos, floor, fumaca, gotas, massa, max, min, obj, onda, puxa, pula, risco, sin, solta, sorte, sqrt, suave, trecho } from './efeitos';
import { type Cena, type Poe, ao, aro, choque, confete, coracao, disco, faisca, fogoDe, frente, holofote, luz, petala, pop, rachas, raios, selo, some, visual } from './magia-base';

/**
 * Evolução dos poderes: a cada nível entra uma camada nova por cima da animação do nível 1. As peças daqui são o vocabulário;
 * quem diz qual poder usa qual peça, com que objeto e em que nível é o arquivo roteiros.ts.
 */
export interface Camada { onde?: Onde; chao?: (c: Ctx, q: Cena) => void; meio?: (c: Ctx, q: Cena, poe: Poe) => void; cima?: (c: Ctx, q: Cena) => void }
/** Onde o poder acontece: em volta de quem soltou, no lugar em que saiu, no alvo ou correndo pela rua. */
export type Onde = 'eu' | 'aqui' | 'alvo' | 'linha';

export const centro = (q: Cena, o: Onde): [number, number] => (o === 'eu' ? [q.x, q.y] : o === 'aqui' ? [q.ox, q.oy] : o === 'alvo' ? [q.tx, q.ty] : ao(q, 0.55));
/** Raio em que os enfeites se espalham. Nos golpes que correm pela rua, o alcance é comprido demais para virar roda. */
const alcance = (q: Cena) => (q.L > 0 ? min(max(q.r, 190), 320) : max(q.r, 180));
/** Instante do golpe mais forte: é nele que o final do nível 10 acontece. */
export const auge = (q: Cena) => (q.em2 > 0 ? q.em2 : q.em + (q.nh - 1) * q.cada);
/** Cada golpe do poder, com o lugar onde ele bate. Nos que correm pela rua, cada um cai mais adiante. */
export function batidas(q: Cena, o: Onde, dura: number, f: (i: number, h: number, x: number, y: number) => void) {
  const n = min(q.nh, 9); for (let i = 0; i < n; i++) { const h = q.t - q.em - i * q.cada; if (h <= 0 || h >= dura) continue; const [x, y] = o === 'linha' ? ao(q, (i + 1) / n) : centro(q, o); f(i, h, x, y); }
  if (q.em2 > 0) { const h = q.t - q.em2; if (h > 0 && h < dura) f(n, h, ...centro(q, o)); }
}
export const roda = (n: number, f: (i: number, a: number) => void) => { for (let i = 0; i < n; i++) f(i, (i / n) * 6.283); };
/** Menos peças quando a cena está cheia. */
const uns = (q: Cena, n: number) => (q.leve ? max(2, Math.ceil(n * 0.5)) : n);

/** Tamanho das peças da camada que está sendo desenhada: só a novidade do nível fica maior. */
let ganho = 1;
/**
 * A novidade do nível é a estrela da animação: a mesma camada, bem maior. O que acontece em volta de alguém cresce a partir do
 * centro; o que corre pela rua cresce no lugar, para não sair do caminho.
 */
export function destaque(g: Camada, z = 1.45): Camada {
  const rua = g.onde === 'linha', dentro = (c: Ctx, q: Cena, f: () => void) => { const antes = ganho; c.save(); if (rua) ganho = z * 1.12; else { const [x, y] = centro(q, g.onde ?? 'eu'); c.translate(x, y); c.scale(z, z); c.translate(-x, -y); } try { f(); } finally { ganho = antes; c.restore(); } };
  return { onde: g.onde, chao: g.chao && ((c, q) => dentro(c, q, () => g.chao!(c, q))), cima: g.cima && ((c, q) => dentro(c, q, () => g.cima!(c, q))),
    meio: g.meio && ((c, q, poe) => { const y = centro(q, g.onde ?? 'eu')[1]; g.meio!(c, q, (Y, pinta) => poe(rua ? Y : y + (Y - y) * z, () => dentro(c, q, pinta))); }) };
}

// ---------- antes do golpe ----------
/** Objetos que vêm de longe em espiral e entram em quem vai soltar o poder. */
export const carga = (o: string, n: number, cor: string, z = 0.6): Camada => ({
  cima: (c, q) => { const F = max(0.45, q.em), k = cl(q.t / F); if (k >= 1) { const h = (q.t - F) / 0.35; if (h < 1) { luz(c, q.x, q.y - 54, 150, cor, 0.7 * (1 - h)); aro(c, q.x, q.y - 54, 120 * solta(h), cor, 9 * (1 - h), false); } return; }
    luz(c, q.x, q.y - 54, 60 + 70 * k, cor, 0.7 * k); roda(uns(q, n), (i, a) => { const v = cl(k * 1.25 - (i / n) * 0.25), r = 210 * (1 - suave(v)), w = a + v * 5.2; if (v >= 1) return; const X = q.x + cos(w) * r, Y = q.y - 54 + sin(w) * r * 0.7; risco(c, [X, Y, q.x + cos(w - 0.4) * (r + 36), q.y - 54 + sin(w - 0.4) * (r + 36) * 0.7], cor, 6 * v, 3); peca(c, o, X, Y, z * pop(q.t, 0, 0.15) * (1 - 0.5 * v), w * 1.4, i); }); },
});
/** Objetos girando em volta da pessoa enquanto o poder dura, passando pela frente e por trás. */
export const orbita = (o: string, n: number, R = 88, z = 0.62, v = 4.2, alto = 50): Camada => ({
  meio: (c, q, poe) => { const f = pop(q.t, 0.12, 0.3) * some(q.t, q.T, 0.35); if (f <= 0) return; roda(n, (i, a) => { const w = a + q.t * v, Y = q.y + sin(w) * R * K; poe(Y, () => peca(c, o, q.x + cos(w) * R, Y - alto - 9 * sin(q.t * 5 + i * 2), z * f * (1 + 0.14 * sin(w)), 0.3 * sin(q.t * 6 + i), i)); }); },
});

// ---------- no chão ----------
/** Círculo mágico com o objeto do poder em cada ponta. */
export const marca = (onde: Onde, pontas: number, cor: string, o: string, z = 0.42): Camada => ({
  onde,
  chao: (c, q) => { const f = suave(cl(q.t / 0.4)) * some(q.t, q.T, 0.45); if (f <= 0) return; const [X, Y] = centro(q, onde), r = min(190, alcance(q) * 0.7) * f; selo(c, X, Y, r, q.t * 0.8, cor, pontas, 0.85); roda(pontas, (i, a) => { const w = a - q.t * 0.55; peca(c, o, X + cos(w) * r * 1.02, Y + sin(w) * r * 1.02 * K - 8, z * f, 0.2 * sin(q.t * 4 + i), i); }); },
});
/** O chão treme de verdade: três ondas por golpe e rachaduras acesas. */
export const eco = (onde: Onde, cor: string, cor2: string): Camada => ({
  onde,
  chao: (c, q) => { batidas(q, onde, 1, (i, h, x, y) => { const r = onde === 'linha' ? q.w * 0.8 : alcance(q); if (q.nh < 5 || i % 2 === 0) { const g = c.globalAlpha; c.globalAlpha = g * (1 - cl((h - 0.4) / 0.6)); rachas(c, x, y, r * 0.8, cl(h * 6), q.s + i, 8, shade(cor, -0.35)); rachas(c, x, y, r * 0.72, cl(h * 6), q.s + i, 8, cor2); c.globalAlpha = g; } for (let j = 0; j < 3; j++) choque(c, x, y, r * (1.15 - 0.2 * j), (h - j * 0.11) / 0.5, j % 2 ? cor2 : cor, 18 - 4 * j); }); },
  cima: (c, q) => batidas(q, onde, 0.5, (i, h, x, y) => { if (q.nh < 5 || i % 2 === 0) raios(c, x, y - 34, 120, h * 2, 10, '#ffffff', 8, q.s + i); }),
});
/** O chão muda por onde o poder passou. */
export const tapete = (onde: Onde, cor: string, cor2: string, o: string, n = 12, z = 0.36): Camada => ({
  onde,
  chao: (c, q) => { const k = suave(cl((q.t - q.em) / 0.35)) * some(q.t, q.T, 0.5); if (k <= 0) return; if (onde === 'linha') { const f = cl(frente(q)); for (let i = 0; i < 18; i++) { const u = i / 18; if (u > f) break; const [X, Y] = ao(q, u, (sorte(q.s, i) - 0.5) * q.w * 0.5); disco(c, X, Y, 62 * k, i % 2 ? cor : cor2, 0.5); } for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; if (u < f) { const [X, Y] = ao(q, u, (sorte(q.s, i + 30) - 0.5) * q.w * 0.9); peca(c, o, X, Y - 6, z * k, sorte(q.s, i) * 6, i); } } return; }
    const [X, Y] = centro(q, onde), r = alcance(q) * 0.96 * k; disco(c, X, Y, r, cor, 0.42); disco(c, X, Y, r * 0.7, cor2, 0.34); for (let i = 0; i < n; i++) { const a = i * 2.4 + q.s, d = r * sqrt(0.12 + 0.8 * sorte(q.s, i)); peca(c, o, X + cos(a) * d, Y + sin(a) * d * K - 6, z * k, sin(q.t * 3 + i) * 0.3, i); } },
});

// ---------- na hora do golpe ----------
/** Pedaços do próprio poder que saltam, giram e quicam pelo chão. */
export const cacos = (onde: Onde, os: string[], n = 7, z = 0.55, v = 330): Camada => ({
  onde,
  cima: (c, q) => batidas(q, onde, 1.05, (i, h, x, y) => { if (q.nh > 5 && i % 2) return; roda(uns(q, n), (j, a) => pula(c, os[(i + j) % os.length], x, y + 14 * sin(a), h, 40, cos(a + 0.4) * v * (0.7 + 0.6 * sorte(q.s, i * 9 + j)), 380 + 200 * sorte(q.s, i * 7 + j), 7 * cos(a), z * (0.8 + 0.4 * sorte(q.s, j)), 1.05)); }),
});
export type Pilar = 'fogo' | 'agua' | 'gelo' | 'raio' | 'luz' | 'flor' | 'gosma' | 'som' | 'terra' | 'vento';
/** Jato liso com contorno: largo embaixo, afina no meio e abre em cima, com brilho na lateral. */
export function jato(c: Ctx, x: number, y: number, H: number, w: number, cor: string, t: number, s = 0, topo = 1.25) {
  if (H < 4 || w < 1) return; const n = 12, L = (u: number) => w * (u < 0.16 ? 1.5 - 3 * u : 1 + (topo - 1) * u * u) + 2.2 * sin(u * 9 - t * 16 + s), eixo = (u: number) => x + 6 * u * sin(t * 5 + s), lado = (l: number, a: number, b: number) => { for (let i = 0; i <= n; i++) { const u = a + ((b - a) * i) / n; c.lineTo(eixo(u) + l * L(u), y - H * u); } };
  c.beginPath(); lado(-1, 0, 1); c.quadraticCurveTo(eixo(1), y - H - w * 1.1, eixo(1) + L(1), y - H); lado(1, 1, 0); c.quadraticCurveTo(x, y + w * 0.6, x - L(0), y); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.fillStyle = cor; c.fill(); c.save(); c.clip();
  c.lineCap = 'round'; for (const [d, g, q] of [[-0.42, 0.34, 0.5], [0.5, 0.42, -0.25]]) { c.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; c.lineTo(eixo(u) + d * L(u), y - H * u); } c.lineWidth = w * g; c.strokeStyle = shade(cor, q); c.stroke(); } c.restore();
}
/** Uma coluna que sobe do chão. k de 0 a 1. */
export function pilar(c: Ctx, tipo: Pilar, x: number, y: number, k: number, t: number, s: number, cor: string, z = 1, e = 0) {
  if (k <= 0 || k >= 1) return; z *= ganho; const f = onda(k) ** 0.6, H = 150 * z * f;
  if (tipo === 'fogo') { for (let i = 3; i >= 0; i--) chama(c, x + sin(t * 9 + i + s) * 5, y - H * 0.24 * i, (30 - i * 5) * z * f, 0.08 * sin(t * 8 + i), t, i + s, fogoDe(e)); luz(c, x, y - H * 0.4, 90 * z, '#ff9322', 0.4 * f); }
  else if (tipo === 'agua') { jato(c, x, y, H, 13 * z * f, cor, t, s, 1.7); for (let i = 0; i < 7; i++) { const a = i * 0.898 + s, v = (t * 1.8 + i / 7) % 1; ell(c, x + cos(a) * (14 + 30 * v) * z * f, y - H - 12 * onda(v) + 40 * v * v, 8 * f * (1 - v * 0.5), 8 * f * (1 - v * 0.5), '#e2f8ff', 3); } }
  else if (tipo === 'gelo') { obj(c, s % 2 ? 'cristal' : 'espinhos', x, y - 34 * z * f, 1.15 * z, (sorte(s, 3) - 0.5) * 0.4, 1, f); fumaca(c, x, y - 8, 40 * z, k, '#ffffff', s, t); }
  else if (tipo === 'raio') { const w = 8 * (1 - k); faisca(c, x + 60 * (sorte(s, 1) - 0.5), y - 420 * z, x, y, t, s, cor, w * z); star(c, x, y - 6, 30 * (1 - k) * z, '#ffffff', 8, 0.45, 3, t * 7); luz(c, x, y - 20, 100 * z, cor, 0.7 * (1 - k)); }
  else if (tipo === 'luz') { const g = c.globalAlpha, w = 26 * z * (1 - abs(k * 2 - 1) * 0.6); c.globalAlpha = g * 0.55 * f; c.fillStyle = cor; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x - w * 0.6, y - 420 * z); c.lineTo(x + w * 0.6, y - 420 * z); c.lineTo(x + w, y); c.ellipse(x, y, w, w * K, 0, 0, PI); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(x - w * 0.28, y - 420 * z, w * 0.56, 420 * z); c.globalAlpha = g; for (let i = 0; i < 4; i++) { const u = (k * 1.6 + i / 4) % 1; spark(c, x + sin(i * 9 + s) * w, y - 260 * u * z, 10 * onda(u), '#ffffff', 2.6); } }
  else if (tipo === 'flor') { risco(c, [x, y, x + sin(t * 3 + s) * 6, y - H * 0.55, x + sin(t * 3 + s) * 10, y - H], '#3fae48', 8 * z * f, 5); petala(c, x + 12, y - H * 0.42, 15 * f, -0.4, '#5fc95a'); petala(c, x - 12, y - H * 0.56, 15 * f, PI + 0.4, '#5fc95a'); obj(c, s % 2 ? 'florrosa' : 'florazul', x + sin(t * 3 + s) * 10, y - H, 0.8 * z * f, sin(t * 4 + s) * 0.2); }
  else if (tipo === 'gosma') { jato(c, x, y, H * 0.7, 17 * z * f, cor, t, s, 0.75); ell(c, x + 6 * sin(t * 5 + s), y - H * 0.78, 19 * z * f, 17 * z * f, cor, 4); ell(c, x - 6 + 6 * sin(t * 5 + s), y - H * 0.78 - 6 * z, 5 * z * f, 4 * z * f, 'rgba(255,255,255,.8)', 0); gotas(c, x, y - H * 0.8, k * 0.7, 5, cor, 240, s, 7 * f, H * 0.8); }
  else if (tipo === 'som') { for (let i = 0; i < 4; i++) { const u = (k * 1.4 + i * 0.22) % 1, r = (18 + 40 * u) * z; c.beginPath(); c.ellipse(x, y - 160 * u * z, r, r * 0.36, 0, 0, 7); c.lineWidth = (9 + 4) * (1 - u) * f; c.strokeStyle = INK; c.stroke(); c.lineWidth = 9 * (1 - u) * f; c.strokeStyle = i % 2 ? '#ffffff' : cor; c.stroke(); } }
  else if (tipo === 'terra') { obj(c, 'pedra', x, y - 20 * z * f, 0.95 * z * f, sorte(s, 2) * 6); obj(c, 'pedra', x + 16 * z, y - 46 * z * f, 0.6 * z * f, sorte(s, 4) * 6); for (let i = 0; i < 3; i++) fumaca(c, x + (i - 1) * 26, y - 10, 44 * z, k, cor, i + s, t); }
  else for (let v = 0; v < 2; v++) { const p: number[] = []; for (let i = 0; i <= 20; i++) { const u = i / 20, a = u * 9 + t * 14 + v * PI, r = (10 + 34 * u) * z * f; p.push(x + cos(a) * r, y - H * 1.15 * u + sin(a) * r * 0.32); } risco(c, p, v ? '#ffffff' : cor, 6 * f, 4); }
}
/** Colunas em roda (ou dos dois lados da rua) que explodem a cada golpe. */
export const colunas = (onde: Onde, tipo: Pilar, n: number, cor: string, z = 1, longe = 0.78): Camada => ({
  onde,
  meio: (c, q, poe) => batidas(q, onde, 0.75, (i, h, x, y) => { const k = h / 0.75; if (onde === 'linha') { for (const l of [-1, 1]) { const [X, Y] = ao(q, (i + 0.8) / min(q.nh, 9), l * q.w * 0.62); poe(Y, () => pilar(c, tipo, X, Y, k, q.t, i * 2 + (l > 0 ? 1 : 0), cor, z, q.e)); } return; } if (q.nh > 5 && i % 2) return; roda(uns(q, n), (j, a) => { const w = a + i * 0.55 + q.s, v = cl((h - 0.03 * j) / 0.72), Y = y + sin(w) * alcance(q) * longe * K; poe(Y, () => pilar(c, tipo, x + cos(w) * alcance(q) * longe, Y, v, q.t, i * 7 + j, cor, z, q.e)); }); }),
});
/** Cai do céu em volta e finca no chão. */
export const chuva = (onde: Onde, o: string, n: number, z = 0.7, cor = '#ffffff', giro = 6): Camada => ({
  onde,
  cima: (c, q) => { const a0 = max(0.1, q.em - 0.3), a1 = auge(q) + 0.35; for (let i = 0; i < uns(q, n); i++) { const cai = a0 + (a1 - a0) * ((i + 0.5 * sorte(q.s, i)) / n), h = q.t - cai; if (h < -0.32 || h > 0.55) continue; const w = i * 2.4 + q.s, [X, Y] = onde === 'linha' ? ao(q, sorte(q.s, i + 4), (sorte(q.s, i + 9) - 0.5) * q.w * 1.2) : (([x, y]) => [x + cos(w) * alcance(q) * 0.9 * sqrt(sorte(q.s, i + 4)), y + sin(w) * alcance(q) * 0.9 * sqrt(sorte(q.s, i + 4)) * K] as [number, number])(centro(q, onde));
    if (h < 0) { const u = 1 + h / 0.32, y = Y - 520 * (1 - puxa(u)); disco(c, X, Y, 22 * u, '#14202a', 0.35 * u); risco(c, [X, y - 90 * u, X, y - 30], cor, 7 * u, 4); peca(c, o, X, y - 16, z, h * giro, i); } else { const f = 1 - puxa(trecho(h, 0.28, 0.55)); aro(c, X, Y, 56 * solta(h * 3), cor, 8 * (1 - cl(h * 3)), false); peca(c, o, X, Y - 16 - 26 * onda(cl(h / 0.22)), z * f, 0.3 * sin(i * 3), i); } } },
});

// ---------- ajudantes ----------
/** Turma que entra junto: em roda, correndo na rua ou voando por cima. */
export const turma = (onde: Onde, o: string, n: number, z: number, modo: 'roda' | 'corre' | 'voa', passo = 9): Camada => ({
  onde,
  meio: (c, q, poe) => { const f = pop(q.t, max(0.05, q.em - 0.25), 0.3) * some(q.t, q.T, 0.4); if (f <= 0) return; const [x, y] = centro(q, onde);
    if (modo === 'corre') { const k = frente(q), d = cos(q.a) < 0 ? -1 : 1; for (let i = 0; i < n; i++) { const u = k * 1.12 - i * 0.13; if (u < 0 || u > 1.2) continue; const [X, Y] = ao(q, u, (i % 2 ? 1 : -1) * q.w * (0.2 + 0.12 * i)), p = abs(sin(q.t * passo + i)); poe(Y, () => { ell(c, X, Y, 30 * z, 9 * z, 'rgba(20,30,40,.3)', 0); peca(c, o, X, Y - 30 * z - 26 * p, z * f * cl((1.2 - u) * 6), d * 0.16 * sin(q.t * passo * 2 + i), i, d); }); } return; }
    roda(n, (i, a) => { if (modo === 'voa') { const w = a + q.t * 2.6, X = x + cos(w) * alcance(q) * 0.72, Y = y + sin(w * 2) * alcance(q) * 0.24; poe(y + 30, () => peca(c, o, X, Y - 150 - 14 * sin(q.t * 6 + i), z * f, 0.35 * cos(w * 2), i, -sin(w) > 0 ? 1 : -1)); return; } const w = a + q.t * 1.9, X = x + cos(w) * alcance(q) * 0.82, Y = y + sin(w) * alcance(q) * 0.82 * K, p = abs(sin(q.t * passo * 0.7 + i)); poe(Y, () => { ell(c, X, Y, 26 * z * f, 8 * z * f, 'rgba(20,30,40,.28)', 0); peca(c, o, X, Y - 28 * z - 24 * p, z * f, 0.18 * sin(q.t * passo + i), i, -sin(w) > 0 ? 1 : -1); }); }); },
});
/** Cópias de luz de quem soltou, repetindo o golpe dos lados. */
export const reflexos = (n: number, cor: string): Camada => ({
  meio: (c, q, poe) => { const f = suave(cl((q.t - 0.1) / 0.25)) * some(q.t, q.T - 0.2, 0.35); if (f <= 0 || q.leve) return; for (let i = 0; i < n; i++) { const l = i % 2 ? 1 : -1, r = (64 + 44 * floor(i / 2)) * f, Y = q.y + 5 * (i + 1) * (i % 2 ? 1 : -1); poe(Y - 2, () => { luz(c, q.x + l * r, Y - 48, 74, cor, 0.55 * f); c.save(); c.globalAlpha *= 0.62 * f; c.translate(q.x + l * r, Y - 8 * abs(sin(q.t * 8 + i))); c.rotate(0.12 * l * sin(q.t * 7)); c.scale(q.d * 0.86, 0.86); drawHero(c, visual(q.look), { t: q.t + i, state: 'idle', cheer: q.t < q.T * 0.6, noShadow: true }); c.restore(); }); } },
});

// ---------- em quem soltou ----------
export type Asa = 'pena' | 'fogo' | 'gelo' | 'petala' | 'raio' | 'lamina' | 'morcego' | 'agua' | 'fita' | 'luz';
/** Um par de asas que se abre nas costas e bate. */
export const asas = (tipo: Asa, cor: string, cor2: string, o = 'cristal', z = 1): Camada => ({
  meio: (c, q, poe) => { const f = pop(q.t, 0.12, 0.45) * some(q.t, q.T, 0.4); if (f <= 0.02) return; const b = 0.22 * sin(q.t * 7.5); poe(q.y - 4, () => { luz(c, q.x, q.y - 66, 130 * z, cor, 0.42 * f); for (const s of [-1, 1]) { c.save(); c.translate(q.x + s * 13, q.y - 62); c.scale(s * f * z, f * z); c.rotate(-b);
    if (tipo === 'morcego') { c.beginPath(); c.moveTo(0, 6); c.quadraticCurveTo(34, -52, 116, -70); c.quadraticCurveTo(98, -44, 112, -18); c.quadraticCurveTo(84, -26, 78, 6); c.quadraticCurveTo(54, -8, 42, 22); c.quadraticCurveTo(24, 6, 0, 24); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.fillStyle = cor; c.fill(); for (const [x, y] of [[112, -18], [78, 6], [42, 22]]) risco(c, [4, 4, x * 0.55, y * 0.5 - 24, x, y], cor2, 4, 0); }
    else for (let i = 5; i >= 0; i--) { const a = -1.12 + i * 0.27 + b * 0.35 * i, L = 98 - i * 9 + 4 * sin(q.t * 9 + i); c.save(); c.rotate(a);
      if (tipo === 'fogo') chama(c, 20, 0, 21 - i * 1.6, PI / 2, q.t, i, i % 2 ? fogoDe(q.e) : [cor, cor2, '#fff6c8']); else if (tipo === 'gelo' || tipo === 'lamina') obj(c, o, L * 0.56, 0, 0.85 - 0.05 * i, tipo === 'lamina' ? 0 : PI / 2);
      else if (tipo === 'raio') faisca(c, 4, 0, L * 1.15, 0, q.t, i + (s > 0 ? 9 : 0), i % 2 ? cor2 : cor, 7); else if (tipo === 'agua') massa(c, [18, 0, 11, 38, 2 * sin(q.t * 9 + i), 12, 58, 3 * sin(q.t * 9 + i), 10, 76, 4 * sin(q.t * 9 + i), 7, 90, 5 * sin(q.t * 9 + i), 4], i % 2 ? cor2 : cor, 3); else if (tipo === 'fita') { const p: number[] = []; for (let j = 0; j <= 10; j++) p.push(j * L * 0.115, 9 * sin(j * 0.8 - q.t * 10 + i) * (j / 10)); risco(c, p, i % 2 ? cor2 : cor, 9, 5); }
      else { const w = tipo === 'petala' ? 17 : 11; c.beginPath(); c.moveTo(4, 0); c.quadraticCurveTo(L * 0.5, -w * 1.7, L, 0); c.quadraticCurveTo(L * 0.5, w * 1.5, 4, 0); c.closePath(); c.lineJoin = 'round'; if (tipo !== 'luz') { c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); } else c.globalAlpha *= 0.75; c.fillStyle = i % 2 ? cor2 : cor; c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.moveTo(L * 0.2, -w * 0.3); c.quadraticCurveTo(L * 0.5, -w * 0.8, L * 0.8, -w * 0.15); c.stroke(); } c.restore(); }
    c.restore(); } }); },
});
/** Roda de luz atrás da pessoa, com o objeto do poder em cima da cabeça como coroa. */
export const gloria = (cor: string, cor2: string, o: string, z = 0.8): Camada => ({
  meio: (c, q, poe) => { const f = suave(cl((q.t - 0.1) / 0.4)) * some(q.t, q.T, 0.4); if (f <= 0) return; poe(q.y - 5, () => { const X = q.x, Y = q.y - 66; luz(c, X, Y, 190 * f, cor, 0.55); c.save(); c.globalAlpha *= 0.8 * f; c.translate(X, Y); c.rotate(q.t * 0.7); for (let i = 0; i < 12; i++) { c.rotate(PI / 6); c.beginPath(); c.moveTo(0, 0); const L = (i % 2 ? 118 : 150) + 8 * sin(q.t * 6 + i); c.lineTo(-9, -L); c.lineTo(9, -L); c.closePath(); c.fillStyle = i % 2 ? cor : cor2; c.fill(); } c.restore(); c.beginPath(); c.arc(X, Y, 78 * f, 0, 7); c.lineWidth = 12; c.strokeStyle = INK; c.stroke(); c.lineWidth = 7; c.strokeStyle = cor2; c.stroke(); }); },
  cima: (c, q) => { const f = pop(q.t, 0.35, 0.3) * some(q.t, q.T, 0.35); peca(c, o, q.x, q.y - 172 - 6 * sin(q.t * 5), z * f, 0.12 * sin(q.t * 4), 0); },
});

// ---------- no ar ----------
/** Redemoinho de fitas do chão até o alto, em volta do lugar do poder. */
export const furacao = (onde: Onde, cores: string[], alto = 290, raio = 0.62): Camada => ({
  onde,
  meio: (c, q, poe) => { const f = suave(cl((q.t - 0.15) / 0.4)) * some(q.t, q.T, 0.45); if (f <= 0) return; const [x, y] = centro(q, onde), R = min(230, alcance(q)) * raio; cores.forEach((cor, j) => { for (const costa of [true, false]) { const P: number[][] = [[]]; for (let i = 0; i <= 34; i++) { const u = i / 34, a = (j / cores.length) * 6.283 + u * 8.5 - q.t * 8, r = R * (0.35 + 0.75 * u) * f, atras = sin(a) < 0; if (atras === costa) P[P.length - 1].push(x + cos(a) * r, y - alto * u * f + sin(a) * r * 0.34); else if (P[P.length - 1].length) P.push([]); } poe(y + (costa ? -26 : 26), () => { for (const p of P) risco(c, p, cor, 8, 5); }); } }); },
});
export type Ceu = 'nuvens' | 'aurora' | 'holofotes' | 'fogos' | 'estrelas' | 'lua' | 'coracoes' | 'confete' | 'baloes';
/** O céu entra na festa. */
export const ceu = (tipo: Ceu, cor: string, cor2: string, onde: Onde = 'eu'): Camada => ({
  onde,
  chao: (c, q) => { const f = suave(cl(q.t / 0.5)) * some(q.t, q.T, 0.5), [x, y] = centro(q, onde); const noite = tipo === 'nuvens' || tipo === 'lua' || tipo === 'estrelas' || tipo === 'aurora'; if (noite) { const g = c.globalAlpha; c.globalAlpha = g * 0.24 * f; c.fillStyle = '#1a1440'; c.fillRect(x - 2600, y - 1900, 5200, 3800); c.globalAlpha = g; } else disco(c, x, y, 420 * f, cor, 0.12 * f); },
  cima: (c, q) => { const f = suave(cl(q.t / 0.45)) * some(q.t, q.T, 0.45), [x, y] = centro(q, onde), Y = y - 330; if (f <= 0) return;
    if (tipo === 'nuvens') { const B: number[] = []; for (let i = 0; i < 9; i++) B.push(x + (i - 4) * 52 * f, Y + 14 * sin(i * 2.1 + q.t * 1.5), (44 - 4 * abs(i - 4)) * f); massa(c, B, cor, 3.4); for (let i = 0; i < 3; i++) { const v = q.t * 2.3 + i * 0.37, k = v % 1; if (k < 0.3) faisca(c, x + (sorte(floor(v), i) - 0.5) * 340, Y + 30, x + (sorte(floor(v), i + 5) - 0.5) * 420, y + (sorte(floor(v), i + 9) - 0.5) * 120, q.t, i, cor2, 7 * (1 - k / 0.3)); } }
    else if (tipo === 'aurora') for (let j = 0; j < 4; j++) { const p: number[] = []; for (let i = 0; i <= 20; i++) p.push(x + (i - 10) * 40 * f, Y - 20 + j * 26 + 26 * sin(i * 0.55 + q.t * 2.4 + j)); c.save(); c.globalAlpha *= 0.62 * f; risco(c, p, j % 2 ? cor2 : cor, 26 - j * 3, 0); c.restore(); }
    else if (tipo === 'holofotes') for (let i = 0; i < 5; i++) { const a = i * 1.257 + q.t * 1.7; holofote(c, x + (i - 2) * 90, Y - 60, x + cos(a) * 210, y + sin(a) * 90, 62 * f, i % 2 ? cor2 : cor, 0.26 * f); }
    else if (tipo === 'fogos') { for (let i = 0; i < 5; i++) { const v = q.t * 1.15 + i * 0.41, k = v % 1, s = floor(v) * 7 + i, X = x + (sorte(s, 1) - 0.5) * 520, H = Y + (sorte(s, 2) - 0.5) * 120; if (k < 0.3) risco(c, [X, y - (y - H) * (k / 0.3) + 40, X, y - (y - H) * (k / 0.3)], '#ffe58a', 5, 3); else { const u = (k - 0.3) / 0.7; roda(12, (j, a) => star(c, X + cos(a) * 92 * solta(u), H + sin(a) * 92 * solta(u) + 40 * u * u, 12 * (1 - u * u), j % 2 ? cor : cor2, 5, 0.5, 3, a + u * 4)); luz(c, X, H, 120, cor, 0.5 * (1 - u)); } } }
    else if (tipo === 'estrelas') for (let i = 0; i < 22; i++) { const w = sorte(q.s, i) * 6.283, r = 420 * sqrt(sorte(q.s, i + 40)); star(c, x + cos(w) * r, y - 200 + sin(w) * r * 0.62, (5 + 8 * sorte(q.s, i + 80)) * f * (0.6 + 0.4 * sin(q.t * 7 + i * 2)), i % 3 ? cor : cor2, i % 2 ? 4 : 5, i % 2 ? 0.3 : 0.5, 2.8, q.t + i); }
    else if (tipo === 'lua') { luz(c, x, Y, 190, cor, 0.7 * f); ell(c, x, Y, 74 * f, 74 * f, cor, 5); ell(c, x - 24 * f, Y - 14 * f, 13 * f, 11 * f, cor2, 0); ell(c, x + 26 * f, Y + 18 * f, 17 * f, 14 * f, cor2, 0); ell(c, x + 14 * f, Y - 34 * f, 8 * f, 7 * f, cor2, 0); }
    else if (tipo === 'coracoes') for (let i = 0; i < 14; i++) { const k = (q.t * 0.5 + i / 14) % 1; coracao(c, x + (sorte(q.s, i) - 0.5) * 460 + 18 * sin(q.t * 3 + i), y - 20 - 330 * k, 17 * onda(k) * f, i % 2 ? cor : cor2, 0.3 * sin(q.t * 4 + i)); }
    else if (tipo === 'confete') { for (const l of [-1, 1]) confete(c, x + l * 190, y - 30, max(0, q.t - q.em), 20, q.s + l, 560); confete(c, x, y - 120, max(0, q.t - auge(q)), 26, q.s, 620); }
    else for (let i = 0; i < 9; i++) { const k = (q.t * 0.34 + i / 9) % 1, X = x + (sorte(q.s, i) - 0.5) * 500 + 14 * sin(q.t * 2 + i), H = y - 30 - 380 * k, r = 17 * onda(k) ** 0.4 * f; risco(c, [X, H + r, X + 5 * sin(q.t * 5 + i), H + r + 30], '#ffffff', 2.4, 2); ell(c, X, H, r, r * 1.18, [cor, cor2, '#ffd21a', '#2f9be8'][i % 4], 3.4); ell(c, X - r * 0.34, H - r * 0.4, r * 0.24, r * 0.32, 'rgba(255,255,255,.8)', 0); } },
});

// ---------- desenho de uma peça ----------
/** Objeto do estúdio ou uma forma simples: '*estrela', '*coracao', '*petala', '*chama', '*brilho', '*moeda', '*bolha', '*raio'. */
export function peca(c: Ctx, o: string, x: number, y: number, z: number, rot: number, i: number, d = 1) {
  z *= ganho; if (z <= 0.02) return; if (o[0] !== '*') { obj(c, o, x, y, z, rot, d, 1); return; }
  if (o === '*estrela') star(c, x, y, 26 * z, ['#ffd21a', '#fff0a0', '#ff8420'][i % 3], 5, 0.5, 4, rot); else if (o === '*coracao') coracao(c, x, y, 22 * z, i % 2 ? '#ff4a7e' : '#ff9cc0', rot * 0.2); else if (o === '*petala') petala(c, x, y, 26 * z, rot, ['#ff9cd0', '#ffe58a', '#c9a8ff'][i % 3]); else if (o === '*chama') chama(c, x, y + 14 * z, 22 * z, 0, rot, i);
  else if (o === '*azul') chama(c, x, y + 14 * z, 22 * z, 0, rot, i, FOGO_AZUL); else if (o === '*brilho') spark(c, x, y, 30 * z, '#ffffff', 3.4); else if (o === '*moeda') { const w = abs(cos(rot * 2)) * 0.8 + 0.2; ell(c, x, y, 21 * z * w, 21 * z, '#ffc62e', 4); ell(c, x, y, 13 * z * w, 13 * z, '#ffe58a', 0); }
  else if (o === '*bolha') { const g = c.globalAlpha; c.globalAlpha = g * 0.4; ell(c, x, y, 24 * z, 24 * z, '#bff4ff', 0); c.globalAlpha = g; c.beginPath(); c.arc(x, y, 24 * z, 0, 7); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2.6; c.strokeStyle = '#e8fbff'; c.stroke(); }
  else if (o === '*raio') { c.save(); c.translate(x, y); c.rotate(rot * 0.2); c.scale(z * 1.4, z * 1.4); c.beginPath(); for (const [X, Y] of [[3, -17], [-11, 3], [-2, 3], [-6, 17], [11, -4], [2, -4], [8, -17]]) c.lineTo(X, Y); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.fillStyle = i % 2 ? '#fff3b0' : '#ffd21a'; c.fill(); c.restore(); }
}

// ---------- final do nível 10 ----------
/** Momento do final. k vai de 0 a 1 até o golpe; h são os segundos em relação a ele (negativo antes); f apaga no fim. */
export interface Momento { c: Ctx; q: Cena; x: number; y: number; k: number; h: number; f: number }
/** A cena grande de cada poder: a rua escurece, a coisa gigante aparece, bate e o clarão toma tudo. */
export const final = (onde: Onde, cor: string, cor2: string, pinta: (m: Momento) => void, antes = 0.6): Camada => {
  const mede = (q: Cena) => { const A = auge(q), a = min(antes, A), h = q.t - A, k = cl((h + a) / a), f = some(q.t, q.T, 0.4) * (1 - suave(trecho(h, 1.5, 1.95))); return { k, h, f }; };
  return {
    chao: (c, q) => { const { k, h, f } = mede(q); if (k <= 0 || f <= 0.01) return; const [x, y] = centro(q, onde), R = max(260, alcance(q) * 1.25); const g0 = c.globalAlpha; c.globalAlpha = g0 * 0.4 * k * f; c.fillStyle = '#120a2a'; c.fillRect(x - 2600, y - 1900, 5200, 3800); c.globalAlpha = g0; disco(c, x, y, R * 1.1 * suave(k), cor, 0.3 * f); if (h > 0) { const g = c.globalAlpha; c.globalAlpha = g * f; rachas(c, x, y, R, cl(h * 5), q.s, 14, shade(cor, -0.4)); rachas(c, x, y, R * 0.92, cl(h * 5), q.s, 14, cor2); c.globalAlpha = g; for (let j = 0; j < 4; j++) choque(c, x, y, R * (1.35 - 0.22 * j), (h - 0.09 * j) / 0.62, j % 2 ? cor2 : cor, 34 - 6 * j); } },
    cima: (c, q) => { const { k, h, f } = mede(q); if (k <= 0 || f <= 0.01) return; const [x, y] = centro(q, onde); c.save(); pinta({ c, q, x, y, k, h, f }); c.restore(); if (h > 0) { luz(c, x, y - 90, 560, cor2, 0.95 * (1 - cl(h / 0.32))); luz(c, x, y - 90, 380, cor, 0.55 * (1 - cl(h / 0.8))); raios(c, x, y - 80, 300, h * 1.7, 18, '#ffffff', 15, q.s); raios(c, x, y - 80, 230, h * 1.3, 12, cor2, 12, q.s + 1); } },
  };
};
/** Letras gordas em relevo, uma por uma. */
export function letreiro(c: Ctx, txt: string, x: number, y: number, z: number, cor: string, t: number) {
  if (z <= 0.03) return; c.save(); c.translate(x, y); c.scale(z, z); c.font = "900 64px 'Archivo Variable', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; const L = [...txt], w = L.map((l) => c.measureText(l).width + 4), W = w.reduce((a, b) => a + b, 0); let X = -W / 2;
  L.forEach((l, i) => { const px = X + w[i] / 2, py = 9 * sin(t * 9 - i * 0.7); X += w[i]; c.save(); c.translate(px, py); c.rotate(0.07 * sin(t * 7 + i)); c.lineWidth = 16; c.strokeStyle = INK; c.strokeText(l, 0, 5); c.fillStyle = shade(cor, -0.35); c.fillText(l, 0, 6); c.fillStyle = cor; c.fillText(l, 0, 0); c.restore(); }); c.restore();
}
