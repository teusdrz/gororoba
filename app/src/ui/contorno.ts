import type { GameView } from '../game/view';
import type { Snap } from '../net/session';
import { h } from './dom';

/**
 * Contorno vivo: em vez de placa e medidor, é a borda da tela que conta o que está acontecendo. Gelo quando o tesouro está
 * longe, brasa quando está perto, e uma luz no lado de quem você procura. Cada camada fica pronta e parada; só a
 * transparência muda, e por isso troca macio e não pesa no celular.
 */
type Tom = 'gelo' | 'frio' | 'morno' | 'quente' | 'ferve' | 'ouro' | 'perigo';
const TONS: Tom[] = ['frio', 'gelo', 'morno', 'quente', 'ferve', 'ouro', 'perigo'];
/** Do congelado ao fervendo, quanto de cada camada aparece. */
const TERMO: Partial<Record<Tom, number>>[] = [{ gelo: 1, frio: 1 }, { gelo: 0.34, frio: 0.8 }, { morno: 1 }, { quente: 1 }, { quente: 0.5, ferve: 1 }];

export class Contorno {
  private vidro = h('canvas'); private camada = new Map<Tom, HTMLElement>(TONS.map((t) => [t, h('div', { class: `tom t-${t}` }, t === 'gelo' ? this.vidro : h('b'), t === 'ferve' ? Array.from({ length: 14 }, (_, i) => h('i', { style: `--x:${(i * 61.8) % 100}%;--d:${(-i * 0.37).toFixed(2)}s;--t:${(2.2 + (i % 5) * 0.5).toFixed(1)}s;--n:${i % 4}` })) : null)]));
  private faro = h('div', { class: 'faro' }); el = h('div', { class: 'contorno', 'aria-hidden': 'true' }, [...this.camada.values()], this.faro); private chave = ''; private tam = ''; private ate = new Map<Tom, number>(); private ferveu = false;

  /** Um sopro de cor, para o que acontece e passa: chefão chegando, missão cumprida. */
  pulsa(tom: Tom, ms = 1600) { this.ate.set(tom, performance.now() + ms); }

  tick(s: Snap, view: GameView) {
    const w = s.W, vale = !!w && w.t > 0, now = performance.now(), quer: Partial<Record<Tom, number>> = {};
    if (vale && w.k === 'tesouro') Object.assign(quer, s.me.goal ? { ouro: 0.7 } : TERMO[w.q] ?? {}); else if (vale && w.k === 'pescaria' && w.txt.includes('dourado')) quer.ouro = 1;
    for (const [t, fim] of this.ate) if (now < fim) quer[t] = 1; else this.ate.delete(t);
    const chave = TONS.map((t) => quer[t] ?? 0).join(); if (chave !== this.chave) { this.chave = chave; for (const t of TONS) { const c = this.camada.get(t)!; c.style.opacity = String(quer[t] ?? 0); c.classList.toggle('vivo', !!quer[t]); } }
    const ferve = vale && w.k === 'tesouro' && w.q === 4 && !s.me.goal; if (ferve !== this.ferveu) { this.ferveu = ferve; if (ferve) navigator.vibrate?.([22, 70, 22]); }
    if (quer.gelo && this.tam !== `${innerWidth}x${innerHeight}`) { this.tam = `${innerWidth}x${innerHeight}`; geada(this.vidro); }
    this.procura(s, view, vale);
  }

  /** Luz na borda, do lado em que está o que a pessoa procura. Some quando ele aparece na tela. */
  private procura(s: Snap, view: GameView, vale: boolean) {
    const me = s.P.find((p) => p[0] === s.me.id); let alvo: [number, number] | null = null, cor = ''; if (!me) return; const longe = (x: number, y: number) => Math.hypot(x - me[2], y - me[3]);
    if (vale && s.W!.k === 'ladrao') { const e = s.E.find((q) => q[1] === 'larapio'); alvo = e ? [e[2], e[3]] : s.me.goal ? [s.me.goal[0], s.me.goal[1]] : null; cor = 'sirene'; }
    else if (vale && s.W!.k === 'pescaria') { const c = (s.G ?? []).filter((g) => g[1].startsWith('cardume')).sort((a, b) => Number(b[1] === 'cardumeouro') - Number(a[1] === 'cardumeouro') || longe(a[2], a[3]) - longe(b[2], b[3]))[0]; if (c) { alvo = [c[2], c[3]]; cor = c[1] === 'cardumeouro' ? 'ouro' : 'agua'; } }
    else if (vale && s.W!.k === 'tesouro' && s.me.goal) { alvo = [s.me.goal[0], s.me.goal[1]]; cor = 'ouro'; }
    else if (s.me.ponto) { alvo = [s.me.ponto[0], s.me.ponto[1]]; cor = 'agua'; }
    else { const b = s.X.filter((q) => longe(q[0], q[1]) < 2600)[0]; if (b) { alvo = [b[0], b[1]]; cor = 'perigo'; } }
    const p = alvo && view.ponto(alvo[0], alvo[1]); if (!alvo || !p || p[2]) { this.faro.style.opacity = '0'; return; }
    const classe = `faro f-${cor}`; if (this.faro.className !== classe) this.faro.className = classe; const perto = Math.max(0, Math.min(1, 1 - (longe(alvo[0], alvo[1]) - 500) / 3200));
    this.faro.style.transform = `translate(${Math.max(0, Math.min(innerWidth, p[0])).toFixed(0)}px,${Math.max(0, Math.min(innerHeight, p[1])).toFixed(0)}px)`; this.faro.style.opacity = (0.45 + 0.55 * perto).toFixed(2);
  }
}

/** Geada no vidro: uma borda de gelo irregular, mais funda nos cantos, e cristais que crescem dela para dentro. */
function geada(cv: HTMLCanvasElement) {
  const W = innerWidth, H = innerHeight, k = Math.min(2, devicePixelRatio || 1); cv.width = W * k; cv.height = H * k; const c = cv.getContext('2d')!; c.scale(k, k); let semente = 7; const r = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
  const volta = 2 * (W + H), m = Math.min(W, H), base = m * 0.034; c.lineCap = 'round'; c.lineJoin = 'round';
  /** Ponto da borda a `s` passos do canto, com a direção para dentro. */
  const borda = (s: number): [number, number, number] => { s = ((s % volta) + volta) % volta; return s < W ? [s, 0, Math.PI / 2] : s < W + H ? [W, s - W, Math.PI] : s < 2 * W + H ? [2 * W + H - s, H, -Math.PI / 2] : [0, volta - s, 0]; };
  const canto = (x: number, y: number) => Math.max(0, 1 - Math.hypot(Math.min(x, W - x), Math.min(y, H - y)) / (m * 0.42));
  for (const [f, cor] of [[2.1, 'rgba(178,226,255,.17)'], [1.45, 'rgba(208,239,255,.24)'], [0.85, 'rgba(240,251,255,.5)']] as [number, string][]) {
    c.beginPath(); c.rect(0, 0, W, H); const pts: [number, number][] = []; for (let s = 0; s < volta; s += 11) { const [x, y, a] = borda(s), d = base * f * (0.55 + r() * 0.75) * (1 + canto(x, y) * 2.3); pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); }
    c.moveTo(...pts[pts.length - 1]); for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i], q = pts[(i - 1 + pts.length) % pts.length]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } c.closePath(); c.fillStyle = cor; c.fill('evenodd');
  }
  const ramo = (x: number, y: number, a: number, l: number, n: number) => { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; c.lineWidth = n === 0 ? 1.7 : 1.05; c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.stroke(); if (n > 1 || l < 7) return; for (let i = 1; i < 5; i++) { const t = i / 5, q = l * 0.42 * (1.15 - t); for (const v of [-1, 1]) ramo(x + (X - x) * t, y + (Y - y) * t, a + v * 1.02, q, n + 1); } };
  for (let s = 0; s < volta; s += 15 + r() * 15) { const [x, y, a] = borda(s), q = canto(x, y); c.strokeStyle = `rgba(247,253,255,${(0.5 + r() * 0.4).toFixed(2)})`; ramo(x, y, a + (r() - 0.5) * 1.1, base * (1.1 + r() * 1.5) * (1 + q * 1.7), 0); }
}
