import { city } from '../core';
import type { P, Snap } from '../net/session';
import { groundAt } from '../art/ground';
import { drawHero, type Look } from '../art/hero';
import { K } from '../art/paint';
import { type Ctx, INK, box, ell, spark, star } from '../art/pen';
import { boneca, pinta, relogio, sombra } from '../art/vila';
import type { Fx } from './fx';
import { up } from './fx';
import { anel, balao, EVENTOS, Eventos, SELO } from './eventos';
import { noCabo } from './vida';

/**
 * Brincadeiras dos bairros na tela. Quem decide tudo é o servidor (Brincadeiras.kt): aqui só aparece o que ele manda.
 * G: coisas soltas (ingrediente, cupom, galinha). L: o que cada um carrega ou virou. R: o rei. F: o caldo do Panelão.
 */
type Lugar = (id: string | number, kind: string, x: number, y: number, z: number) => [number, number, number];
type Poe = (y: number, draw: () => void) => void;
const pontos = (nome: string) => city.pontos.filter((p) => p[0] === nome), um = (nome: string) => pontos(nome)[0];
const GEISERES = pontos('geiser'), PRENSAS = pontos('prensa'), TRONO = um('trono'), ALTAR = um('fantasma'), BATATA = um('batata'), QUINTAL = city.pisos.find((p) => p[0] === 'batatinha'), BONDES = pontos('teleferico');
const PANELA = (() => { const k = city.kinds.indexOf('panelao'), t = city.things.find((q) => q[0] === k); return t ? [t[1], t[2]] : [9000, 14600]; })();
/** Nome, desenho e cor de cada brincadeira: balão no mundo, quadro da tela e mapa usam a mesma lista. */
export const JOGOS: Record<string, { nome: string; como: string; peca: string; cor: string }> = {
  panelao: { nome: 'Panelão da turma', como: 'Pegue ingredientes pela vila e jogue no Panelão. Quando enche, a turma toda ganha vida, força e velocidade.', peca: 'panelao', cor: '#e2382c' }, batata: { nome: 'Batata quente', como: 'De 2 pessoas para cima. Encoste em alguém para passar a batata antes de ela estourar.', peca: 'batata1', cor: '#e8873a' }, entrega: { nome: 'Entrega relâmpago', como: 'Pegue o pedido e corra até a porta antes de esfriar. Quem usa a esquiva em cima de você rouba a entrega!', peca: '2_caixa', cor: '#ef4b3c' },
  pesca: { nome: 'Pescaria', como: 'Jogue o anzol, espere mexer e puxe na hora certa. Dizem que existe um peixe dourado.', peca: '3_pesca', cor: '#2f9fd8' },
  batatinha: { nome: 'Batatinha frita 1, 2, 3', como: 'Corra enquanto a Batatona canta de costas. Quando ela virar, pare! Quem se mexe volta para o começo.', peca: '4g_batatona', cor: '#ffc52f' }, galinha: { nome: 'Galinhas fujonas', como: 'Corra atrás das galinhas e leve para o galinheiro. A dourada vale 3. Quem pegar mais em 1 minuto e meio vence.', peca: '5_galinha_a', cor: '#ef4b3c' }, escorrega: { nome: 'Escorregador', como: 'Suba no morro de queijo e desça sentado pelo escorregador.', peca: '5g_morro', cor: '#ff9aa8' }, cupom: { nome: 'Liquidação relâmpago', como: 'De tempos em tempos toca a sirene e chovem cupons no Shopping. Pegue o máximo em 45 segundos.', peca: '6_cupom', cor: '#5fc8a0' },
  prensa: { nome: 'Esteiras e prensas', como: 'As esteiras levam você junto. Passe pela prensa na hora errada e vira panqueca. Zumbi também!', peca: '7_martelo', cor: '#7f8ea6' }, coroa: { nome: 'Coroa do rei', como: 'Fique sozinho no trono e vire rei. Quem acertar o rei toma a coroa.', peca: '8_coroa', cor: '#ff7ab0' }, canhao: { nome: 'Canhão', como: 'Entre no canhão e atravesse o Castelo pelo ar.', peca: '8_canhao', cor: '#8f5bff' }, bonde: { nome: 'Bondinho', como: 'Suba no bondinho e veja a Serra Sorvete lá de cima.', peca: '9_gondola', cor: '#4aa7dc' },
  geiser: { nome: 'Gêiser', como: 'Fique em cima quando ele tremer: a explosão joga você longe.', peca: '10g_geiser', cor: '#ff6a2a' }, trampolim: { nome: 'Cogumelo pula-pula', como: 'Pise no cogumelo gigante e saia pulando pelo Jardim.', peca: '11_trampolim', cor: '#c23a8a' }, fantasma: { nome: 'Pega-fantasma', como: 'De 2 pessoas para cima. Um vira fantasma e tem 1 minuto para pegar os outros.', peca: '12_fantasma', cor: '#7f6ad8' },
};
/** Onde cada brincadeira fica: chave, bairro, x, y e a altura do balão. */
export const LUGARES: [chave: string, bairro: number, x: number, y: number, alto: number][] = [['panelao', 0, PANELA[0], PANELA[1], 560],
  ...city.pontos.flatMap(([n, d, x, y]): [string, number, number, number, number][] => { const q: Record<string, [string, number, number]> = { batata: ['batata', 0, 350], entrega: ['entrega', -150, 250], pesca: ['pesca', -140, 215], batatinha: ['batatinha', 0, 230], galinheiro: ['galinha', -180, 330], escorrega: ['escorrega', -360, 575], liquidacao: ['cupom', 0, 120], trono: ['coroa', -130, 380], canhao: ['canhao', 0, 240], teleferico: ['bonde', 0, 470], geiser: ['geiser', 0, 190], trampolim: ['trampolim', 0, 160] }; const v = q[n]; return v ? [[v[0], d, x, y + v[1], v[2]]] : []; }),
  ...PRENSAS.slice(0, 1).map((p): [string, number, number, number, number] => ['prensa', 7, 22380, p[3] - 230, 400]), ['fantasma', 12, ALTAR[2], ALTAR[3] + 980, 330]];
/** Ícone da brincadeira dentro de um quadradinho de lado `lado`. */
const ICONE: Record<string, [number, number, number]> = { panelao: [0.13, 0, 32], batata1: [0.62, 0, 24], '2_caixa': [0.36, 0, 26], '3_pesca': [0.33, 0, 25], '5g_morro': [0.1, 0, 20], '6_cupom': [0.52, 0, 22], '7_martelo': [0.4, 0, 22], '8_coroa': [0.46, 0, 16], '8_canhao': [0.27, 0, 14], '9_gondola': [0.31, 0, -34], '10g_geiser': [0.24, 0, 10], '11_trampolim': [0.32, 0, 12], '12_fantasma': [0.48, 0, 30] };
export function icone(c: Ctx, chave: string, x: number, y: number, s = 1) { const p = (JOGOS[chave] ?? EVENTOS[chave])?.peca; if (!p) return; const [k, dx, dy] = ICONE[p] ?? SELO[p] ?? [0.3, 0, 20]; pinta(c, p, x + dx * s, y + dy * s, k * s); }
/** Cor do selo redondo de uma brincadeira ou de um acontecimento. */
export const corDe = (chave: string) => (JOGOS[chave] ?? EVENTOS[chave])?.cor ?? '#ffc52f';

export class Festa {
  private s: Snap | null = null; private marcas = new Map<string, string>(); private desde = new Map<string, number>(); readonly mundo = new Eventos(); private mar = new Map<string, [number, number] | null>(); private carvao: HTMLCanvasElement | null = null;
  /** Relógio do servidor no instante que está sendo desenhado: a prensa e o gêiser que se veem são os que batem. */
  hora = 0;
  guarda(s: Snap) { this.s = s; const novas = new Map(s.L ?? []); for (const [id, m] of novas) if (this.marcas.get(id) !== m) this.desde.set(id, performance.now() / 1000); this.marcas = novas; const q = s.Q ?? [0, 0]; if (q[0] !== boneca.e) { boneca.e = q[0]; boneca.virou = performance.now() / 1000; } boneca.q = q[1]; this.mundo.guarda(s); }
  relogio(a: number, b: number, k: number) { this.hora = relogio.s = a + (b - a) * k; }
  marca(id: string) { return this.marcas.get(id) ?? ''; }
  /** Está no ar por causa de uma brincadeira: fica por cima de tudo e a sombra continua no chão. */
  voando(id: string) { return /^(bala|voa|bonde|paraq)$/.test(this.marca(id)); }
  get bonde() { for (const m of this.marcas.values()) if (m === 'bonde') return true; return false; }
  private jogo() { return this.s?.me.festa?.[0] ?? ''; }

  // ---------- no chão ----------
  private roda = anel;
  chao(c: Ctx, L: number, T: number, R: number, B: number, t: number, at: Lugar) {
    const s = this.s; if (!s) return; const ve = (x: number, y: number, r: number) => x > L - r && x < R + r && y * K > T - r && y * K < B + r, jogo = this.jogo(); this.mundo.chao(c, ve, t, s, at);
    if (QUINTAL && s.Q?.[0] === 2 && ve(QUINTAL[1] + QUINTAL[3] / 2, QUINTAL[2] + QUINTAL[4] / 2, QUINTAL[3])) { const [, x, y, w, h] = QUINTAL, X = x + w + 180, Y = (y + h / 2 - 20) * K - 200; c.globalAlpha = 0.17 + Math.sin(t * 16) * 0.05; c.fillStyle = '#ff2a1a'; c.beginPath(); c.moveTo(X, Y); c.lineTo(x + 30, y * K); c.lineTo(x + 30, (y + h) * K); c.closePath(); c.fill(); c.globalAlpha = 1; }
    if (jogo === 'batata' && BATATA) this.roda(c, BATATA[2], BATATA[3], 1350, '#ff9a3a', t); if (jogo === 'fantasma' && ALTAR) this.roda(c, ALTAR[2], ALTAR[3], ALTAR[4] + 200, '#a58aff', t);
    if (TRONO && ve(TRONO[2], TRONO[3], TRONO[4]) && !s.R) { const f = s.me.festa, q = jogo === 'coroa' && f ? 1 - f[3] / 4 : 0; this.roda(c, TRONO[2], TRONO[3], TRONO[4], '#ffd23a', t, 0.75); if (q > 0) { c.beginPath(); c.ellipse(TRONO[2], TRONO[3] * K, TRONO[4], TRONO[4] * K, 0, -1.57, -1.57 + 6.283 * q); c.lineWidth = 17; c.strokeStyle = INK; c.stroke(); c.lineWidth = 11; c.strokeStyle = '#ffd23a'; c.stroke(); } }
    GEISERES.forEach((g, i) => { const [, , x, y, r] = g; if (!ve(x, y, r + 40)) return; const f = (this.hora + i * 2.3) % 9, aviso = f > 7.3 ? (f - 7.3) / 1.7 : 0; if (aviso > 0) { c.globalAlpha = 0.16 + aviso * 0.2; c.fillStyle = '#ff6a1a'; c.beginPath(); c.ellipse(x, y * K, r * aviso, r * K * aviso, 0, 0, 7); c.fill(); c.globalAlpha = 1; } this.roda(c, x, y, r, aviso ? (Math.sin(t * 22) > 0 ? '#fff0a0' : '#ff7a2a') : '#ffb46a', t, aviso ? 0.95 : 0.45); });
    for (const [, , x, y] of PRENSAS) { if (!ve(x, y, 160)) continue; const q = ((this.hora + fase(x, y)) / 2.6) % 1, perto = q > 0.82 || q < 0.1; c.save(); c.beginPath(); c.roundRect(x - 92, (y - 62) * K, 184, 124 * K, 14); c.globalAlpha = perto ? 0.62 : 0.3; c.fillStyle = perto ? '#ff4a3a' : '#ffc62e'; c.fill(); c.clip(); c.strokeStyle = INK; c.lineWidth = 13; for (let k = -3; k < 5; k++) { c.beginPath(); c.moveTo(x - 110 + k * 46, (y + 70) * K); c.lineTo(x - 40 + k * 46, (y - 70) * K); c.stroke(); } c.restore(); }
    for (const [id, tipo, x0, y0, z0] of s.G ?? []) { const [x, y, z] = at(id, 'G', x0, y0, z0); if (!solto(tipo) || !ve(x, y, 90)) continue; sombra(c, x, y * K, 69 * (1 + z / 900), 0.36 / (1 + z / 500)); { const q = 1 + Math.sin(t * 4 + id) * 0.12; c.globalAlpha = 0.8; c.beginPath(); c.ellipse(x, y * K, 42 * q, 30 * q, 0, 0, 7); c.lineWidth = 4; c.strokeStyle = tipo === 'cupom' ? '#9ff0cc' : '#ffe08a'; c.stroke(); c.globalAlpha = 1; } }
  }
  // ---------- em pé ----------
  objetos(poe: Poe, c: Ctx, L: number, T: number, R: number, B: number, t: number, dt: number, at: Lugar) {
    const s = this.s; if (!s) return; const ve = (x: number, y: number, r: number, h = 0) => x > L - r && x < R + r && y * K > T - r && y * K - h < B + r; this.mundo.objetos(poe, c, ve, t, dt, s, at);
    for (const [id, tipo, x0, y0, z0] of s.G ?? []) { const [x, y, z] = at(id, 'G', x0, y0, z0); if (!solto(tipo) || !ve(x, y, 80, z)) continue; poe(y, () => { const q = Math.sin(t * 3 + id) * 6; pinta(c, tipo === 'cupom' ? '6_cupom' : tipo.slice(4), x, y * K - 14 + q, tipo === 'cupom' ? 0.78 : 0.62, Math.sin(t * 2.2 + id) * 0.09); spark(c, x + 30, y * K - 74 + q, 6 + Math.sin(t * 5 + id) * 3, '#fff6d0', 2); });
    }
    GEISERES.forEach(([, , x, y], i) => { if (!ve(x, y, 260, 700)) return; const f = (this.hora + i * 2.3) % 9; if (f < 1.5) poe(y + 6, () => this.jato(c, x, y * K - 104, f / 1.5, t)); else if (f > 7.3) poe(y + 6, () => { for (let k = 0; k < 4; k++) { const q = (t * 2.2 + k * 0.27) % 1; ell(c, x + Math.sin(k * 2.7 + Math.floor(t * 2.2 + k * 0.27)) * 46, y * K - 108 - q * 74, 11 * (1 - q * 0.6), 10 * (1 - q * 0.6), k % 2 ? '#ffb03a' : '#ff6a1a', 3); } }); });
    if (s.F && ve(PANELA[0], PANELA[1], 400, 700)) poe(PANELA[1] + 5, () => { const [n, m] = s.F!, w = m * 40 + 26, y = PANELA[1] * K - 560; box(c, PANELA[0] - w / 2, y - 24, w, 48, 24, 'rgba(24,26,36,.82)', 0); for (let i = 0; i < m; i++) { const x = PANELA[0] + (i - (m - 1) / 2) * 40; ell(c, x, y, 14, 14, i < n ? '#ffc52f' : 'rgba(255,255,255,.22)', i < n ? 3 : 0); if (i < n) star(c, x, y + 1, 8, '#fff6d0', 5, 0.5, 0); } });
  }
  /** Coluna de lava do gêiser: sobe de uma vez, segura e desaba. */
  private jato(c: Ctx, x: number, y: number, q: number, t: number) { const h = q < 0.12 ? q / 0.12 : q < 0.6 ? 1 : 1 - (q - 0.6) / 0.4, H = 1.55 * h; if (H < 0.05) return; c.save(); c.beginPath(); c.rect(x - 200, y - 1400, 400, 1418); c.clip(); for (const d of [-26, 26, 0]) pinta(c, '10_jato', x + d, y + (1 - h) * 150 + Math.abs(d), (d ? 0.95 : 1.3) * (0.6 + 0.4 * h) + Math.sin(t * 18 + d) * 0.03, Math.sin(t * 14 + d) * 0.03); c.restore(); for (let i = 0; i < 9; i++) { const a = i * 2.4 + 1, v = (q * 2.1 + i * 0.13) % 1, X = x + Math.cos(a) * 190 * v, Y = y - Math.sin(v * 3.1416) * 330 * h - v * 10; ell(c, X, Y, 12 * (1 - v * 0.5), 11 * (1 - v * 0.5), i % 2 ? '#ffb03a' : '#ff6a1a', 3); } }
  // ---------- por cima de tudo ----------
  /** Balão que mostra de longe onde dá para brincar. Some durante uma brincadeira. */
  placas(c: Ctx, mx: number, my: number, t: number) {
    const s = this.s; if (!s) return; this.canta(c, s, t); this.mundo.selo(c, mx, my, t, icone); if (this.jogo()) return; for (const [k, , x, y, alto] of LUGARES) { const d = Math.hypot(x - mx, y - my); if (d > 1500 || d < 70) continue; if (k === 'cupom' || k === 'coroa' && s.R) continue; const a = Math.min(1, (1500 - d) / 300), Y = y * K - alto - 34 + Math.sin(t * 2.4 + x) * 7, j = JOGOS[k]; c.save(); c.globalAlpha = a; c.translate(x, Y); c.beginPath(); c.moveTo(-15, 28); c.lineTo(0, 54); c.lineTo(15, 28); c.closePath(); c.fillStyle = INK; c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.fillStyle = j.cor; c.fill(); ell(c, 0, 0, 40, 40, j.cor, 4.5); ell(c, 0, 0, 32, 32, '#fffaf0', 0); c.beginPath(); c.arc(0, 0, 32, 0, 7); c.clip(); icone(c, k, 0, 0, 0.92); c.restore(); }
    c.globalAlpha = 1;
  }
  /** O que a Batatona está falando: a cantiga vai aparecendo aos poucos, então dá para saber quanto falta. */
  private canta(c: Ctx, s: Snap, t: number) { const q = s.Q; if (!q || !QUINTAL) return; const x = QUINTAL[1] + QUINTAL[3] - 40, y = (QUINTAL[2] + QUINTAL[4] / 2 - 20) * K - 236; if (q[0] === 1) balao(c, x, y, q[1] < 0.34 ? 'Batatinha...' : q[1] < 0.6 ? 'frita...' : q[1] < 0.74 ? '1...' : q[1] < 0.88 ? '2...' : '3!', q[1] < 0.6 ? '#fffdf6' : '#ffd84a', INK, 1.7 + (q[1] > 0.6 ? Math.sin(t * 20) * 0.06 : 0)); else if (q[0] === 2) balao(c, x, y, 'PAROU!', '#e2382c', '#ffffff', 2 + Math.sin(t * 24) * 0.06); else balao(c, x, y, 'Quem vem brincar?', '#fffdf6', INK, 1.5); }

  // ---------- personagem ----------
  /** Vara, linha e boia de quem pesca: a linha cai na água mais perto. */
  private agua(p: P): [number, number] | null { const k = `${Math.round(p[2])},${Math.round(p[3])}`; let q = this.mar.get(k); if (q !== undefined) return q; q = null; for (let r = 90; r <= 420 && !q; r += 30) for (let i = 0; i < 16; i++) { const a = 1.57 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.393, x = p[2] + Math.cos(a) * r, y = p[3] + Math.sin(a) * r; if (groundAt(city, x, y) === 2 && groundAt(city, x + Math.cos(a) * 50, y + Math.sin(a) * 50) === 2) { q = [x + Math.cos(a) * 26 - p[2], (y + Math.sin(a) * 26 - p[3]) * K]; break; } } if (this.mar.size > 40) this.mar.clear(); this.mar.set(k, q); return q; }
  /** Desenho que fica atrás da pessoa. Vem com 0,0 nos pés. */
  atras(c: Ctx, p: P, m: string, t: number) {
    this.mundo.atras(c, m, t); if (m === 'rei') { for (let i = 0; i < 10; i++) { const a = i * 0.6283 + t * 0.6; c.globalAlpha = 0.5; c.fillStyle = '#ffe27a'; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - 0.12) * 86, Math.sin(a - 0.12) * 40); c.lineTo(Math.cos(a + 0.12) * 86, Math.sin(a + 0.12) * 40); c.fill(); } c.globalAlpha = 1; }
    else if (m === 'batata') { c.globalAlpha = 0.34 + Math.sin(t * 14) * 0.14; ell(c, 0, 0, 72, 32, '#ff5a1a', 0); c.globalAlpha = 1; }
    else if (m === 'bala') { for (let i = 1; i < 5; i++) { c.globalAlpha = 0.5 - i * 0.1; ell(c, -Math.cos(p[5]) * i * 26, i * 20 - 40, 26 - i * 4, 24 - i * 4, '#ffffff', 0); } c.globalAlpha = 1; }
  }
  /** Muda o corpo: achatado, chamuscado, bala de canhão e escorregador. Devolve o quanto ele fica visível. */
  corpo(c: Ctx, p: P, m: string, t: number): number {
    const q = t - (this.desde.get(p[0]) ?? 0), lado = Math.cos(p[5]) < 0 ? -1 : 1;
    if (m === 'amassado') { const k = q < 0.08 ? q / 0.08 : q < 1.9 ? 1 : Math.max(0, 1 - (q - 1.9) / 0.5), v = q > 1.9 ? Math.sin((q - 1.9) * 26) * 0.12 * k : 0; c.scale(1 + k * 0.62, 1 - k * 0.74 + v); }
    else if (m === 'bala') { c.translate(0, -56); c.rotate(q * 11 * lado); c.translate(0, 56); }
    else if (m === 'voa') { c.translate(0, -56); c.rotate(Math.sin(t * 9) * 0.22 + (q < 0.9 ? 0 : 0) + lado * 0.14); c.translate(0, 56); const e = Math.max(0, 0.25 - q); c.scale(1 - e * 0.8, 1 + e * 1.3); }
    else if (m === 'paraq') { c.translate(0, -84); c.rotate(Math.sin(t * 1.7) * 0.13); c.translate(0, 84); }
    else if (m === 'sentado') { c.translate(0, -6); c.rotate(-0.34 * lado); }
    else if (m === 'fantasma') { c.translate(0, -12 + Math.sin(t * 3 + p[8]) * 7); return 0.42; }
    return 1;
  }
  /** Desenho que fica na frente ou em cima da cabeça. */
  frente(c: Ctx, p: P, m: string, t: number, lado: number) {
    const q = t - (this.desde.get(p[0]) ?? 0), chega = Math.min(1, q / 0.18), pulo = 1 + (1 - chega) * 0.5, anda = p[6] === 1 ? Math.abs(Math.sin(t * 11)) * 5 : Math.sin(t * 2.6) * 2; this.mundo.frente(c, p, m, t, lado, anda, pulo);
    if (m === 'batata') { const s = 0.78 + Math.sin(t * 16) * 0.05; c.save(); c.translate(Math.sin(t * 34) * 2.4, -128 - anda); for (let i = 0; i < 3; i++) { const k = (t * 1.1 + i / 3) % 1; c.globalAlpha = (1 - k) * 0.7; ell(c, Math.sin(k * 6 + i * 2) * 13 + (i - 1) * 20, -62 - k * 52, 9 + k * 11, 8 + k * 9, '#ffffff', 0); } c.globalAlpha = 1; pinta(c, 'batata1', 0, 0, s * pulo); c.globalAlpha = 0.3 + 0.3 * Math.sin(t * 16); ell(c, 0, -29, 46 * s, 38 * s, '#ff3a1a', 0); c.globalAlpha = 1; c.restore(); }
    else if (m === 'caixa') { pinta(c, '2_caixa', 0, -112 - anda, 0.5 * pulo, Math.sin(t * 9) * 0.04); }
    else if (m.startsWith('ing:')) { pinta(c, m.slice(4), 0, -116 - anda, 0.66 * pulo, Math.sin(t * 7) * 0.06); }
    else if (m === 'rei') { pinta(c, '8_coroa', lado * 2, -106 - anda * 0.6, 0.5 * pulo, Math.sin(t * 3) * 0.05); for (let i = 0; i < 3; i++) spark(c, Math.cos(t * 1.7 + i * 2.1) * 46, -140 + Math.sin(t * 2.3 + i * 2.1) * 18, 5 + Math.sin(t * 6 + i) * 3, '#fff3b0', 1.6); }
    else if (m === 'fantasma') { c.globalAlpha = 0.86; pinta(c, '12_fantasma', 0, -6 + Math.sin(t * 3 + p[8]) * 7, 0.86, Math.sin(t * 2.2) * 0.07); c.globalAlpha = 1; }
    else if (m === 'tostado') { for (let i = 0; i < 4; i++) { const k = (t * 0.8 + i / 4) % 1; c.globalAlpha = (1 - k) * 0.6; ell(c, Math.sin(k * 5 + i * 2) * 18, -104 - k * 66, 10 + k * 14, 9 + k * 12, '#5a5460', 0); } c.globalAlpha = 1; }
    else if (m === 'amassado' && q < 1.9) for (let i = 0; i < 3; i++) star(c, Math.cos(t * 5 + i * 2.1) * 40, -44 + Math.sin(t * 5 + i * 2.1) * 9, 8, '#f6d04a', 5, 0.5, 2.8);
    else if (m === 'vara' || m === 'fisgou') { const a = this.agua(p); if (!a) return; const [ax, ay] = a, l = ax < -4 ? -1 : ax > 4 ? 1 : lado, puxa = m === 'fisgou', hx = l * 20, hy = -52, px = l * 74 + (puxa ? Math.sin(t * 40) * 3 : 0), py = -146 + (puxa ? 22 : Math.sin(t * 1.6) * 3), by = ay + (puxa ? 7 + Math.sin(t * 30) * 3 : Math.sin(t * 2.4) * 3); c.lineCap = 'round'; for (const [w, cor] of [[9, INK], [5, '#b5763a']] as const) { c.lineWidth = w; c.strokeStyle = cor; c.beginPath(); c.moveTo(hx - l * 14, hy + 16); c.quadraticCurveTo(hx + l * 26, hy - 62, px, py); c.stroke(); } c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo((px + ax) / 2, Math.max(py, by) * 0.4 - (puxa ? 40 : 0), ax, by - 12); c.stroke();
      for (let i = 0; i < 2; i++) { const k = (t * (puxa ? 2.4 : 0.7) + i / 2) % 1; c.globalAlpha = (1 - k) * 0.9; c.lineWidth = 3; c.strokeStyle = '#fff'; c.beginPath(); c.ellipse(ax, ay, 9 + k * 34, 5 + k * 17, 0, 0, 7); c.stroke(); } c.globalAlpha = 1; if (!puxa) { ell(c, ax, by - 7, 9, 10, '#ff4a3e', 3); ell(c, ax, by - 2, 8, 4, '#fff8ea', 0); }
      else { c.save(); c.translate(0, -176); const s = 1 + Math.sin(t * 22) * 0.12; c.scale(s, s); star(c, 0, 0, 40, '#ffd23a', 10, 0.68, 5, t * 2); c.font = "900 44px 'Archivo Variable', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#e2382c'; c.fillText('!', 0, 3); c.restore(); } }
  }
  /** Pinta alguém de carvão sem perder o contorno: desenha à parte e escurece só o que é corpo. */
  tostado(c: Ctx, desenha: (q: Ctx) => void) { if (!this.carvao) { this.carvao = document.createElement('canvas'); this.carvao.width = this.carvao.height = 420; } const q = this.carvao.getContext('2d')!; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, 420, 420); q.setTransform(1.6, 0, 0, 1.6, 210, 340); desenha(q); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = 0.74; q.fillStyle = '#1d1820'; q.fillRect(0, 0, 420, 420); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; c.drawImage(this.carvao, -210 / 1.6, -340 / 1.6, 420 / 1.6, 420 / 1.6); }
  /** Quem anda de bondinho aparece na janela da cabine, pendurada no cabo. */
  cabine(c: Ctx, x: number, look: Look, t: number, nome: string | null) {
    const [a, b] = BONDES; if (!a || !b) return; const q = Math.max(0, Math.min(1, (x - a[2]) / (b[2] - a[2] || 1))), [gx, gy] = noCabo(q), k = Math.sin(t * 1.6) * 0.05; c.save(); c.transform(1, 0, -k, 1, gx, gy + 14); pinta(c, '9_gondola', 0, 0, 1); c.save(); c.beginPath(); c.roundRect(-58, 40, 116, 60, 10); c.clip(); c.fillStyle = '#bfe8fb'; c.fillRect(-60, 38, 120, 66); c.translate(0, 178); c.scale(0.9, 0.9); drawHero(c, look, { t, state: 'idle', noShadow: true, cheer: Math.sin(t * 0.9) > 0.2 }); c.restore(); c.lineWidth = 5; c.strokeStyle = INK; c.beginPath(); c.roundRect(-58, 40, 116, 60, 10); c.stroke(); c.restore(); if (nome) { c.font = "800 15px 'Archivo Variable', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(nome).width + 18; box(c, gx - w / 2, gy - 34, w, 22, 11, 'rgba(22,28,36,.72)', 0); c.fillStyle = '#fff'; c.fillText(nome, gx, gy - 22); }
  }

  // ---------- acontecimentos ----------
  /** Cada acontecimento vira partícula, texto e som. `v` é o volume pela distância; `eu` diz se foi comigo. */
  acontece(e: (string | number)[], fx: Fx, toca: (id: string, x: number, y: number, v?: number) => void, eu: string) {
    const tipo = String(e[1]), x = +e[2], y = +e[3], z = +e[4], quem = String(e[5] ?? ''), n = +e[6] || 0, meu = quem === eu, Y = up(y, z), treme = (k: number) => { if (meu) fx.shake = Math.min(14, fx.shake + k); };
    const confete = (q = 26) => { fx.stars(x, Y + 70, q, ['#ff5a7a', '#ffd24a', '#4ac0ff', '#7ada5a', '#b27aff']); fx.stars(x, Y + 150, Math.round(q / 2), ['#ffffff', '#ffd24a', '#ff9a3a']); };
    switch (tipo) {
      case 'canhao': fx.boom(x, Y + 90, 120, 'fire'); fx.dust(x, Y, 0, 0, '#ffffff'); fx.text(x, Y + 210, 'BUUUM!', '#ffd24a', 42); treme(10); toca('canhao', x, y); break;
      case 'bonde': toca('sino', x, y); fx.stars(x, Y + 80, 8); break;
      case 'escorrega': fx.text(x, Y + 150, 'UHUUU!', '#ffd24a', 36); toca('boing', x, y); break;
      case 'voou': fx.splat(x, Y + 60, '#ff7a2a', 16, 1.6); fx.text(x, Y + 190, 'VOOU!', '#ffb03a', 40); treme(8); toca('boing', x, y); break;
      case 'pulou': fx.stars(x, Y + 40, 10, ['#ff9cd6', '#ffffff', '#c23a8a']); fx.wave(x, Y, 130, '#ff9cd6'); fx.text(x, Y + 170, 'BOING!', '#ff9cd6', 36); toca('boing', x, y); break;
      case 'pouso': fx.wave(x, Y, 110, '#ffffff'); for (let i = 0; i < 4; i++) fx.dust(x, Y, Math.cos(i * 1.57), Math.sin(i * 1.57)); toca('pouso', x, y); break;
      case 'pegou': fx.stars(x, Y + 60, 6); toca('pega', x, y); break;
      case 'panela': fx.splat(x, Y + 30, '#c9702a', 12, 1.2); fx.text(x, Y + 130, `${n}!`, '#ffd24a', 40); toca('tchibum', x, y); break;
      case 'banquete': confete(34); fx.wave(x, up(y), 900, '#ffd24a'); fx.text(x, Y + 190, 'TÁ NA MESA!', '#ffd24a', 56); toca('festao', x, y); break;
      case 'passou': fx.stars(x, Y, 10, ['#ff7a2a', '#ffd24a', '#fff']); fx.text(x, Y + 60, meu ? 'É SUA!' : 'TOMA!', '#ff9a3a', 34); treme(5); toca('batata', x, y); break;
      case 'estouro': fx.boom(x, Y + 20, 190, 'fire'); fx.splat(x, Y + 40, '#e8b070', 18, 1.7); fx.text(x, Y + 170, 'BUM!', '#ff7a3a', 60); fx.shake = Math.min(14, fx.shake + 8); toca('canhao', x, y); break;
      case 'entregou': confete(14); fx.text(x, Y + 160, 'ENTREGUE!', '#9fe07a', 38); toca('campainha', x, y); break;
      case 'roubou': fx.stars(x, Y, 9, ['#ff5a4e', '#fff']); fx.text(x, Y + 60, 'ROUBOU!', '#ff7a6e', 38); toca('batata', x, y); break;
      case 'fisgou': fx.text(x, Y + 40, 'PUXA!', '#ffd24a', 40); toca('fisgou', x, y); break;
      case 'lancou': toca('lanca', x, y); break;
      case 'peixe': if (this.s?.sala) fx.text(x, Y + 62, `+${n}`, '#ffffff', 34); fx.splat(x, Y, '#7ac8f0', 12, 1.2); fx.stars(x, Y + 60, n > 9 ? 16 : 6); fx.text(x, Y + 110, n >= 40 ? 'PEIXE DOURADO!' : n < 2 ? 'ECA!' : 'PESCOU!', n >= 40 ? '#ffd24a' : '#9fe0ff', n >= 40 ? 50 : 36); toca(n >= 40 ? 'festao' : 'tchibum', x, y); break;
      case 'conta': fx.text(x, Y + 90, String(n), '#ffd24a', 74); toca('bip', x, y); break;
      case 'largou': fx.text(x, Y + 90, 'VALENDO!', '#9fe07a', 62); toca('apito', x, y); break;
      case 'chegou': confete(30); fx.text(x - 150, Y + 150, `${n}º LUGAR!`, '#ffd24a', 54); toca('gol', x, y); break;
      case 'cantou': toca(`cantiga:${n || 25}`, x, y); break;
      case 'olhou': fx.shake = Math.min(6, fx.shake + 2); toca('susto', x, y); break;
      case 'flagra': fx.stars(x, Y, 10, ['#ff5a4e', '#ffd24a', '#fff']); fx.text(x, Y + 134, meu ? 'TE VI!' : 'FLAGRA!', '#ff7a6e', 44); treme(9); toca('batata', x, y); break;
      case 'agarrou': fx.splat(x, Y + 90, '#ffffff', 10, 1.2); fx.text(x, Y + 190, 'PEGUEI!', '#ffd24a', 36); toca('cocorico', x, y); break;
      case 'galinheiro': confete(8); fx.splat(x, Y + 40, '#ffffff', 8, 1.2); fx.text(x, Y + 170, String(n), '#ffd24a', 50); toca('cocorico', x, y, 0.7); if (meu) toca('pega', x, y); break;
      case 'abraco': this.mundo.abracou(); confete(34); fx.text(x, Y + 170, 'MAMÃE!', '#ff9cc0', 54); toca('festao', x, y); break;
      case 'caiu': fx.wave(x, up(y), 260, '#fff0c0'); for (let i = 0; i < 6; i++) fx.dust(x, up(y), Math.cos(i * 1.05), Math.sin(i * 1.05)); fx.text(x, up(y) + 270, 'BAM!', '#ffd24a', 56); fx.shake = Math.min(12, fx.shake + 7); toca('prensa', x, y); break;
      case 'abriu': confete(40); fx.wave(x, up(y), 420, '#ffd24a'); fx.text(x, Y + 170, 'ABRIU!', '#ffd24a', 58); toca('festao', x, y); break;
      case 'pegapeca': fx.stars(x, Y, n > 1 ? 12 : 5, n > 1 ? ['#ffd24a', '#fff3b0'] : ['#fff', '#5fe0a8']); fx.text(x, Y + 60, `+${n}`, n > 1 ? '#ffd24a' : '#fff', n > 1 ? 44 : 30); toca('pega', x, y, meu ? 1 : 0.5); break;
      case 'pegaladrao': this.mundo.tonto(x, y); confete(40); fx.text(x, Y + 190, n ? 'PRESO!' : 'PEGAMOS!', '#ffd24a', 58); fx.shake = Math.min(12, fx.shake + 6); toca('gol', x, y); break;
      case 'saiu': fx.boom(x, Y + 20, 90, 'fire'); for (let i = 0; i < 5; i++) fx.dust(x, up(y), Math.cos(i * 1.26), Math.sin(i * 1.26), '#c9bfe0'); fx.text(x, Y + 170, 'FUGIU!', '#ff7a6e', 50); toca('sirene', x, y); break;
      case 'sumiu': for (let i = 0; i < 5; i++) fx.dust(x, up(y), Math.cos(i * 1.26), Math.sin(i * 1.26), '#8f84b4'); fx.text(x, up(y) + 120, 'PLUFT!', '#c9b8ff', 38); toca('boing', x, y); break;
      case 'surgiu': fx.splat(x, up(y) + 60, '#c9b8ff', 12, 1.3); fx.text(x, up(y) + 190, 'TCHAU!', '#ffd24a', 40); toca('boing', x, y); break;
      case 'notempo': fx.text(x, Y + 40, `NA HORA! +${n}`, '#9fe07a', 38); toca('pega', x, y); break;
      case 'cavando': for (let i = 0; i < 3; i++) fx.dust(x, Y, Math.cos(i * 2.1), Math.sin(i * 2.1), '#b07a48'); toca('cava', x, y); break;
      case 'minhoca': this.mundo.minhoca(x, y); fx.text(x, Y + 130, 'SÓ MINHOCA!', '#ffb0c4', 30); toca('minhoca', x, y); break;
      case 'achou': confete(26); fx.text(x, Y + 170, 'TESOURO!', '#ffd24a', 50); toca('fanfarra', x, y); break;
      case 'sirene': confete(20); toca('sirene', x, y); break;
      case 'cupom': fx.stars(x, Y, 6, ['#ffd24a', '#5fe0a8', '#fff']); fx.text(x, Y + 80, String(n), '#ffd24a', 36); toca('pega', x, y); break;
      case 'prensa': fx.wave(x, up(y), 150, '#dfe6f0'); for (let i = 0; i < 4; i++) fx.dust(x, up(y), Math.cos(i * 1.57 + 0.7), Math.sin(i * 1.57 + 0.7), '#c4ccd8'); toca('prensa', x, y, 0.75); break;
      case 'ploft': fx.stars(x, Y + 50, 10); fx.text(x, Y + 90, 'PLOFT!', '#ff9ad0', 50); treme(12); toca('ploft', x, y); break;
      case 'tributo': fx.stars(x, Y, 8, ['#ffd24a', '#fff3b0']); break;
      case 'coroa': confete(26); fx.wave(x, up(y), 320, '#ffd24a'); fx.text(x, Y + 70, 'NOVO REI!', '#ffd24a', 52); toca('fanfarra', x, y); break;
      case 'geiser': fx.splat(x, up(y) + 150, '#ff7a2a', 14, 1.6); fx.wave(x, up(y), 240, '#ffb03a'); fx.shake = Math.min(9, fx.shake + 2); toca('geiser', x, y); break;
      case 'virou': fx.splat(x, Y, '#c4b0ff', 14, 1.4); fx.text(x, Y + 100, 'BUUU!', '#c4b0ff', 46); treme(6); toca('assombra', x, y); break;
      case 'acabou': confete(24); toca('festao', x, y); break;
    }
  }
}
const solto = (tipo: string) => tipo === 'cupom' || tipo.startsWith('ing:');
const fase = (x: number, y: number) => (Math.floor(Math.floor(x + y + 0.5) / 10) % 4) * 0.65;
