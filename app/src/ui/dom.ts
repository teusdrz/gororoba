import { drawHero, parseLook, type Pose } from '../art/hero';
import { drawFoe } from '../art/foes';
import { drawNpc } from '../art/npc';
import { alcance, armReady, fitArm, weapons, type Vida } from '../art/arms';
import { coin, parts } from '../art/items';
import { comPoderes } from '../art/efeitos';
import { iconesPoder } from '../art/icones-poder';
import { C, type Ctx, begin, ell, INK, limb, line, p2, star, svg } from '../art/pen';
import { sound } from '../audio/audio';
import { catalog, isRanged } from '../core';
import { corDe, icone } from '../game/festa';

type Kid = Node | string | number | null | undefined | false | Kid[];
type Props = Record<string, unknown> & { onclick?: (e: MouseEvent) => void };
/** Cria elementos. Texto sempre entra como texto (nunca HTML), então nome de jogador não vira código. */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props | null = null, ...kids: Kid[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) { if (v === null || v === undefined || v === false) continue; if (k === 'onclick') el.addEventListener('click', (e) => { sound.unlock(); if (!(el as unknown as HTMLButtonElement).disabled) (v as (e: Event) => void)(e); }); else if (k.startsWith('on')) el.addEventListener(k.slice(2), v as EventListener); else if (k === 'class') el.className = v as string; else if (k in el && typeof v !== 'string') (el as unknown as Record<string, unknown>)[k] = v; else el.setAttribute(k, String(v)); }
  const add = (n: Kid) => { if (Array.isArray(n)) n.forEach(add); else if (n !== null && n !== undefined && n !== false) el.append(n instanceof Node ? n : String(n)); }; add(kids); return el;
}
const I: Record<string, string> = {
  mic: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.500V21M8.5 21h7', semmic: 'M15 9.500V6a3 3 0 0 0-5.800-1M9 9v2a3 3 0 0 0 4.600 2.500M5.5 11a6.5 6.5 0 0 0 10.500 5.100M18.500 11a6.500 6.500 0 0 1-.6 2.700M12 17.500V21M8.500 21h7M4 3l16 18', ouvir: 'M4 9.500v5h3.500L12 19V5L7.500 9.500zM15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11', semsom: 'M4 9.500v5h3.500L12 19V5L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5',
  toca: 'M7.500 12.500V6.200a1.500 1.500 0 0 1 3 0V11M10.500 11V4.700a1.500 1.500 0 0 1 3 0V11M13.500 11V6a1.500 1.500 0 0 1 3 0v6M16.500 12V9.200a1.500 1.500 0 0 1 3 0V14c0 4-2.600 6.500-6.300 6.500-2.800 0-4.300-1.200-5.600-3.400L4.800 13.600c-.9-1.500 1-2.700 2.100-1.500L7.500 12.800', segue: 'M8 3C10 3 11 4.800 10.800 7.200 10.600 9 10 10.200 9.700 11.700L6 12.200C5.600 10.500 4.700 9 4.700 6.900 4.700 4.500 6.100 3 8 3ZM6.200 15 9.600 14.600M16.200 7C18.200 7 19.400 8.700 19.300 11 19.200 13.200 18.400 14.600 18 16.200L14.300 15.700C14.100 14.200 13.400 13 13.300 11.200 13.200 8.800 14.300 7 16.200 7ZM14.300 18.600 17.700 19',
  duelo: 'M3.500 20.500 12.500 11.500M12.500 11.500C13 7.500 16 4 20.500 3.500 20 8 16.500 11 12.500 11.500M20.500 20.500 9.500 9.500M9.500 9.500C6.500 10 4 8 3.500 5M9.500 9.500C10 6.500 8 4 5 3.500M4.200 4.200 7 7', bonde: 'M12 10.500a3 3 0 1 0 0-6 3 3 0 0 0 0 6M6.500 19.500c0-3.400 2.300-5.500 5.500-5.500s5.500 2.100 5.500 5.500M5.300 11.800a2.200 2.200 0 1 1 .9-4.200M1.800 17c0-2 1.100-3.400 2.800-3.800M18.700 11.800a2.200 2.200 0 1 0-.9-4.200M22.200 17c0-2-1.100-3.400-2.800-3.800', cartao: 'M3 5.500h18v13H3zM8.500 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4M5.500 16c.4-2.400 5.600-2.400 6 0M14.500 10H18M14.500 14H17', paraquedas: 'M3 11a9 8.5 0 0 1 18 0zM3 11l9 10 9-10M9 11l3 10 3-10', sair: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9', bandeira: 'M6 21V4h12l-3 4 3 4H6', voltar: 'M19 12H5M11 6l-6 6 6 6', fechar: 'M5 5l14 14M19 5 5 19', seta: 'M4 12h15M13 5l7 7-7 7', mapa: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14', menu: 'M4 6h16M4 12h16M4 18h16', casa: 'M3 11 12 4l9 7M6 9.5V20h12V9.5', treco: 'M7 20v-3M17 20v-3M5 11a7 7 0 0 1 14 0v3a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM9.5 10v1.5M14.5 10v1.5', arma: 'M3 21l8-8M9 11l4 4M12 12l7-9 2 2-9 7z', missao: 'M5 4h14v16l-7-4-7 4zM9 9h6', amigos: 'M8.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M2 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2.500.8 4 2.700 4 5.500', roupa: 'M8 4 3 7l2 5 2-1v9h10v-9l2 1 2-5-5-3c-1 2-7 2-8 0z', ajuste: 'M4 7h9M17 7h3M15 4v6M4 17h3M11 17h9M9 14v6', copia: 'M9 9h11v11H9zM15 5V4H4v11h1', som: 'M4 9v6h4l5 4V5L8 9zM17 9c1.500 2 1.500 4 0 6', fala: 'M4 5h16v11H11l-5 4v-4H4z', trofeu: 'M7 4h10v5a5 5 0 0 1-10 0zM7 5H3c0 4 2 5 4 5M17 5h4c0 4-2 5-4 5M12 14v4M8 20h8', certo: 'M4 12l6 6L20 6', mais: 'M12 4v16M4 12h16', cadeado: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3', ajuda: 'M8 9a4 4 0 1 1 5.500 3.700c-1 .5-1.500 1-1.500 2.300M12 19v.5', };
export function ico(name: string, sw = 2.3) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', I[name]); p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', String(sw)); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); s.append(p); return s; }
export function logo(size: number) {
  const el = h('span', { class: 'logo', role: 'img', 'aria-label': 'Gororoba', style: `font-size:${size}px` });
  for (const ch of 'GOROROBA') { if (ch !== 'O') { el.append(ch); continue; } const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 40 40'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<circle cx="20" cy="20" r="17" fill="#fff" stroke="#121212" stroke-width="6"/><circle cx="24" cy="20" r="7.5" fill="#121212"/><circle cx="27" cy="17" r="2.4" fill="#fff"/>'; el.append(s); }
  return el;
}

// ---------- desenhos dentro da interface ----------
const ratio = Math.min(2, window.devicePixelRatio || 1);
export function sheet(w: number, hh: number) { const cv = h('canvas', { 'aria-hidden': 'true' }); cv.width = w * ratio; cv.height = hh * ratio; cv.style.width = `${w}px`; cv.style.height = `${hh}px`; const c = cv.getContext('2d')!; return { cv, c, ratio }; }
/** Figura parada (armas, peças, moedas, poderes). */
export function pic(kind: 'arma' | 'peca' | 'poder' | 'moeda', id: string | number, size: number) {
  const { cv, c } = sheet(size, size);
  const paint = () => { c.setTransform(ratio, 0, 0, ratio, 0, 0); c.clearRect(0, 0, size, size); c.translate(size / 2, size / 2); begin(c);
    if (kind === 'arma') fitArm(c, String(id), size, size, -0.62); else if (kind === 'peca') { c.scale(size / 58, size / 58); parts[id]?.(c, 0); } else if (kind === 'poder') { c.scale(size / 60, size / 60); iconesPoder[id]?.(c, 0); } else coin(c, Number(id), 0, size * 0.4); };
  if (kind === 'poder') comPoderes(paint); else paint(); if (kind === 'arma' && weapons[id]) { let tries = 40; const again = () => { if (armReady(String(id))) paint(); else if (tries-- > 0) setTimeout(again, 150); else paint(); }; if (!armReady(String(id))) setTimeout(again, 60); }
  return cv;
}
/** Desenho de uma brincadeira de bairro. Enquanto a folha não chega usa a miniatura e depois troca sozinho. */
export function jogoPic(chave: string, size: number, chapa = true) {
  const { cv, c } = sheet(size, size); const paint = () => { c.setTransform(ratio, 0, 0, ratio, 0, 0); c.clearRect(0, 0, size, size); c.translate(size / 2, size / 2); c.scale(size / 80, size / 80); begin(c); if (chapa) { ell(c, 0, 0, 37, 37, corDe(chave), 4); ell(c, 0, 0, 30, 30, '#fffaf0', 0); c.beginPath(); c.arc(0, 0, 30, 0, 7); c.clip(); } icone(c, chave, 0, 0, chapa ? 0.88 : 1.15); };
  paint(); for (const q of [250, 900, 2500, 6000, 15000]) setTimeout(() => { if (cv.isConnected || q < 900) paint(); }, q); return cv;
}
/** Arma em destaque para o cartão da Oficina: balança de leve e sai da mão de quem segura. */
export function weaponPic(id: string, w: number, hh: number, vida?: () => Vida) {
  const { cv, c } = sheet(w, hh); animate(cv, (t) => { c.setTransform(ratio, 0, 0, ratio, 0, 0); c.clearRect(0, 0, w, hh); begin(c); c.translate(w * 0.5, hh * 0.855); c.fillStyle = INK; c.beginPath(); c.ellipse(0, 0, w * 0.33, 9, 0, 0, 7); c.fill(); c.translate(0, Math.sin(t * 1.6) * 3 - hh * 0.29); fitArm(c, id, w - 34, hh * 0.56, -0.62 + Math.sin(t * 1.3) * 0.035, 2.6, t, vida?.()); }); return cv;
}
export const price = (n: number, size = 22) => h('span', { class: 'preco' }, pic('moeda', 1, size), fmt(n));
export const fmt = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1).replace('.', ',')} mi` : n.toLocaleString('pt-BR'));

const live = new Map<HTMLCanvasElement, (t: number) => void>(); let looping = false;
function loop(ms: number) { for (const [cv, f] of live) { if (!cv.isConnected) live.delete(cv); else { const r = cv.getBoundingClientRect(); if (r.bottom > -50 && r.top < innerHeight + 50 && r.right > -30 && r.left < innerWidth + 30) f(ms / 1000); } } if (live.size) requestAnimationFrame(loop); else looping = false; }
export function animate(cv: HTMLCanvasElement, f: (t: number) => void) { queueMicrotask(() => { f(performance.now() / 1000); live.set(cv, f); if (!looping) { looping = true; requestAnimationFrame(loop); } }); }
let ptr = { x: 0, y: 0 }; addEventListener('pointermove', (e) => { ptr = { x: e.clientX, y: e.clientY }; }, { passive: true });
/** Quanto o boneco ocupa para trás do meio do corpo. Capa, balões e asas de alguns pedem mais. */
const COSTAS: Record<string, number> = { palhaco: 94, mergulhador: 84, princesagelo: 82, dragao: 80, fada: 78 };
/** Personagem vivo: respira, pisca e olha para o seu dedo. */
export function actor(look: string | (() => string), w: number, hh: number, pose: Partial<Pose> = {}, zoom = 1) {
  // Com arma na mão, a figura inteira tem que caber: primeiro o boneco vai um pouco para o lado e, se ainda faltar espaço, diminui.
  const { cv, c } = sheet(w, hh), frente = pose.weapon ? alcance(pose.weapon, isRanged(pose.weapon)) : 0; let k = (Math.min(w / 150, hh / 178)) * zoom; if (frente) k = Math.min(k, w / ((COSTAS[(typeof look === 'function' ? look() : look).split(',')[0]] ?? 74) + frente)); const meio = frente ? Math.min(w / 2 - 2, w - frente * k) : w / 2 - 2;
  animate(cv, (t) => { const r = cv.getBoundingClientRect(); const dx = Math.max(-0.42, Math.min(0.42, (ptr.x - r.left - meio) / 260)), dy = Math.max(-0.35, Math.min(0.35, (ptr.y - r.top - r.height * 0.45) / 300)); c.setTransform(ratio, 0, 0, ratio, 0, 0); c.clearRect(0, 0, w, hh); c.translate(meio, hh - 14 * k); c.scale(k, k); const l = typeof look === 'function' ? look() : look; drawHero(c, parseLook(l), { t, blink: Math.max(0, Math.sin(t * 0.9) - 0.975) * 40, lookX: ptr.x ? dx : 0.35, lookY: ptr.x ? dy : 0, ranged: pose.weapon ? isRanged(pose.weapon) : false, ...pose }); });
  return cv;
}
export function foeActor(id: string, w: number, hh: number, zoom = 1, skin = 0, mod = 0) { const { cv, c } = sheet(w, hh); const k = Math.min(w / 150, hh / 150) * zoom; animate(cv, (t) => { c.setTransform(ratio, 0, 0, ratio, 0, 0); c.clearRect(0, 0, w, hh); c.translate(w / 2 - 4, hh - 12 * k); c.scale(k, k); drawFoe(c, id, { t, state: 0, hurt: false, skin, moving: true, ph: t * 5, mv: 0.8, mod, armor: mod === 1 }, 0); }); return cv; }
export function npcActor(id: string, w: number, hh: number, talking: () => boolean = () => false) { const { cv, c } = sheet(w, hh); const k = Math.min(w / 150, hh / 175); animate(cv, (t) => { c.setTransform(ratio, 0, 0, ratio, 0, 0); c.clearRect(0, 0, w, hh); c.translate(w / 2, hh - 10 * k); c.scale(k, k); drawNpc(c, id, t, talking()); }); return cv; }

/** Cartaz da abertura: título em cima, multidão embaixo, olhos seguindo o dedo. */
export function poster(cv: HTMLCanvasElement) {
  const c = cv.getContext('2d')!;
  const heroes = ['valentao', 'pirata', 'monarca', 'festeiro', 'punk', 'astronauta'].map((id) => catalog.presets.find((p) => p.id === id)?.look ?? catalog.presets[0].look);
  const crowd: [string, number, number, number, number][] = [
    ['olhudo', -0.33, 0.0, 1.2, 0], ['espaguete', 0.26, 0.17, 0.95, 0], ['geladeira', -0.27, 0.27, 0.86, 0], ['pastel', 0.42, -0.04, 1.25, 0], ['milho', 0.02, 0.17, 1.4, 0], ['zumbi', -0.45, 0.31, 1.45, 1], ['h4', 0.45, 0.38, 1.35, 0], ['jaca', 0.12, 0.4, 1.2, 0], ['h1', -0.1, 0.42, 1.4, 0], ['zumbi', 0.32, 0.51, 1.5, 5], ['bolorrei', -0.36, 0.58, 0.72, 0], ['coxinha', 0.02, 0.6, 1.4, 0],
    ['h0', -0.18, 0.72, 1.55, 0], ['h2', 0.2, 0.73, 1.6, 0], ['brigadeiro', 0.46, 0.68, 1.5, 0], ['zumbi', -0.46, 0.8, 1.6, 2], ['bule', 0.44, 0.87, 1.4, 0], ['h3', 0.02, 0.92, 1.65, 0], ['h5', -0.28, 0.98, 1.6, 0], ['gelatina', 0.28, 1.02, 1.6, 0]];
  animate(cv, (t) => {
    const r = cv.getBoundingClientRect(); const W = r.width, H = r.height; const pw = Math.round(W * ratio), ph = Math.round(H * ratio); if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
    c.setTransform(ratio, 0, 0, ratio, 0, 0); c.fillStyle = C.ceu; c.fillRect(0, 0, W, H); begin(c);
    // curvas de nível ao fundo
    for (let i = 0; i < 15; i++) { c.beginPath(); for (let x = -10; x <= W + 20; x += 22) { const y = i * (H / 13) + Math.sin(x * 0.011 + i * 1.7) * 34 + Math.sin(x * 0.023 - i + t * 0.25) * 13; if (x < 0) c.moveTo(x, y); else c.lineTo(x, y); } c.lineWidth = 1.4; c.strokeStyle = 'rgba(0,70,130,.28)'; c.stroke(); }
    const wide = Math.min(W, 560), top = Math.max(54, H * 0.075); const px = wide * 0.166; const ex = ptr.x ? Math.max(-1, Math.min(1, (ptr.x - W / 2) / 180)) : Math.sin(t * 0.9), ey = ptr.y ? Math.max(-1, Math.min(1, (ptr.y - top) / 300)) : 0.5;
    const word = 'GOROROBA'; c.font = `900 ${px}px 'Archivo Variable', 'Arial Black', sans-serif`; c.fontStretch = 'extra-expanded' as CanvasFontStretch; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    const widths = [...word].map((q) => (q === 'O' ? px * 0.84 : c.measureText(q).width - px * 0.045)); const total = widths.reduce((a, b) => a + b, 0); const fit = (wide * 0.92) / total; c.save(); c.translate(W / 2 - (total * fit) / 2, top + px * fit); c.scale(fit, fit); let x = 0;
    [...word].forEach((q, i) => { const y = Math.sin(t * 2.2 + i * 0.7) * 3; if (q === 'O') { const rr = px * 0.385, cx = x + widths[i] / 2, cy = -px * 0.345 + y; ell(c, cx, cy, rr, rr, '#fff', px * 0.13); if (Math.sin(t * 0.8 + i) > 0.985) line(c, [cx - rr, cy, cx + rr, cy], px * 0.12); else { ell(c, cx + ex * rr * 0.34, cy + ey * rr * 0.34, rr * 0.45, rr * 0.45, INK, 0); ell(c, cx + ex * rr * 0.34 + rr * 0.15, cy + ey * rr * 0.34 - rr * 0.16, rr * 0.13, rr * 0.13, '#fff', 0); } } else { c.fillStyle = INK; c.fillText(q, x, y); } x += widths[i]; }); c.restore();
    c.save(); c.translate(W / 2, top + px * fit + 34); c.rotate(-0.03); c.font = "900 17px 'Archivo Variable', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; const tx = 'A CIDADE SAIU DO PRATO'; const tw = c.measureText(tx).width + 34; c.beginPath(); c.roundRect(-tw / 2, -18, tw, 36, 18); c.fillStyle = '#fff'; c.fill(); c.fillStyle = INK; c.fillText(tx, 0, 1); c.restore();
    // A multidão cresce ou encolhe para nunca cobrir o título, em celular alto ou baixo.
    const cw = Math.max(W, 380), base = top + px * fit + 58, s = Math.max(0.6, Math.min(1.5, cw / 420, (H - base - 60) / 640)), y0 = base + 262 * s, area = H - y0 - 34;
    for (const [k, col, ox, oy, rot] of [['M0 0', C.manga, -0.12, -0.17, -0.5], ['', C.tomate, 0.2, -0.2, 0.4], ['', C.chiclete, 0.05, -0.13, 0.1]] as const) { void k; c.save(); c.translate(W / 2 + ox * cw, y0 + oy * area * 0.6); c.rotate(rot); limb(c, 0, 20, 0, 70, 0, 130, '#fff', 16 * s); star(c, 0, Math.sin(t * 2 + ox * 9) * 4, 34 * s, col, 5, 0.52, 4.6); c.restore(); }
    crowd.forEach(([id, fx, fy, z, skin], i) => { c.save(); c.translate(W / 2 + fx * cw * (W > 620 ? 1.05 : 1), y0 + fy * area + Math.sin(t * (2 + (i % 3) * 0.6) + i) * 5); const k = z * s; c.scale((fx > 0.08 ? -1 : 1) * k, k); if (id[0] === 'h' && id.length === 2) drawHero(c, parseLook(heroes[+id[1]]), { t: t + i, cheer: i % 2 === 0, lookX: 0.2, noShadow: true }); else drawFoe(c, id, { t: t + i, state: i % 7 === 3 ? 1 : 0, hurt: false, skin, moving: false }); c.restore(); });
    c.fillStyle = INK; const by = H - 118; c.beginPath(); c.moveTo(0, by + 30); for (let q = 0; q <= W + 30; q += 30) c.quadraticCurveTo(q + 15, by - 6 + Math.sin(q) * 6, q + 30, by + 30); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  });
}

/** Papel com curvas de nível: linhas tiradas do mesmo relevo do mapa. */
export function topo(ink = 'rgba(19,19,19,.075)') {
  const W = 52, H = 63, st = 12; const f = (x: number, y: number) => { const u = (x / W) * 6.2832, v = (y / H) * 6.2832; return Math.sin(u + Math.cos(v) * 1.3) + Math.cos(v * 2 + Math.sin(u) * 1.6) * 0.8 + Math.sin(u * 2 + v + Math.cos(v) * 0.9) * 0.55; }; let d = '';
  for (let l = -2; l <= 2.01; l += 0.32) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = [f(x, y) - l, f(x + 1, y) - l, f(x + 1, y + 1) - l, f(x, y + 1) - l]; const p: string[] = []; const e = [[0, 1, x, y, 1, 0], [1, 2, x + 1, y, 0, 1], [3, 2, x, y + 1, 1, 0], [0, 3, x, y, 0, 1]]; for (const [a, b, ex, ey, dx, dy] of e) if (c[a] > 0 !== c[b] > 0) { const k = c[a] / (c[a] - c[b]); p.push(`${((ex + dx * k) * st).toFixed(1)} ${((ey + dy * k) * st).toFixed(1)}`); } if (p.length >= 2) d += `M${p[0]}L${p[1]}`; }
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${W * st}' height='${H * st}'><path d='${d}' fill='none' stroke='${ink}' stroke-width='1.1' stroke-linecap='round'/></svg>`)}")`;
}
document.documentElement.style.setProperty('--topo', topo());

// ---------- avisos ----------
const saidas = new WeakMap<HTMLElement, () => void>(), saindo = new WeakSet<HTMLElement>();
/** Todo aviso que entra na frente do jogo sai pelo X ou arrastado para cima. Devolve o X, para cada aviso pôr no lugar certo; `fim` tira o aviso da tela. */
export function dispensavel(el: HTMLElement, fim: () => void) { el.dataset.sai = ''; saidas.set(el, fim); return h('button', { class: 'xis', 'aria-label': 'Fechar aviso', onclick: (e: MouseEvent) => { e.stopPropagation(); dispensa(el); } }, ico('fechar', 3)); }
function dispensa(el: HTMLElement) {
  const fim = saidas.get(el); if (!fim || saindo.has(el)) return; saindo.add(el); const ms = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 190;
  const a = el.animate([{ translate: '0 -80px', opacity: 0 }], { duration: ms, easing: 'ease-in', fill: 'forwards' }); setTimeout(() => { fim(); saindo.delete(el); a.cancel(); }, ms);
}
/** O toque que fecha um aviso não pode apertar o botão que estava atrás dele. */
function engole(x: number, y: number) { const f = (e: MouseEvent) => { if (Math.hypot(e.clientX - x, e.clientY - y) < 30) { e.stopPropagation(); e.preventDefault(); } }; addEventListener('click', f, true); setTimeout(() => removeEventListener('click', f, true), 400); }
let fechou = -1; let dedo: { el: HTMLElement; alvo: Element; id: number; t: number; x: number; y: number; dx: number; dy: number } | null = null;
const altura = (n: Element) => Number(getComputedStyle(n).zIndex) || Number(getComputedStyle(n.parentElement!).zIndex) || 0;
// O aviso não segura o toque: quem só toca nele continua batendo e andando. O jogo só perde o dedo que subiu a partir de um aviso.
addEventListener('pointerdown', (e) => {
  const alvo = e.target as Element, noJogo = !!alvo.closest('#jogo'), dono = alvo.closest<HTMLElement>('[data-sai]'); let el = alvo.closest('button') ? dono : null;
  // Com um aviso por cima do outro, sai o que está na frente.
  if (!el && !alvo.closest('.analogico,.hud button')) el = [...document.querySelectorAll<HTMLElement>('[data-sai]')].filter((n) => { const r = n.getBoundingClientRect(); return (noJogo || n === dono || n.classList.contains('brinde')) && r.width > 0 && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; }).sort((p, q) => altura(q) - altura(p))[0] ?? null;
  if (el) dedo = { el, alvo, id: e.pointerId, t: performance.now(), x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
}, true);
addEventListener('pointermove', (e) => {
  const d = dedo; if (d?.id !== e.pointerId) return; d.dx = e.clientX - d.x; d.dy = e.clientY - d.y; if (performance.now() - d.t > 900) { dedo = null; return; }
  if (d.dy < -28 && -d.dy > Math.abs(d.dx)) { dedo = null; if (d.alvo instanceof HTMLCanvasElement) d.alvo.dispatchEvent(new PointerEvent('pointercancel', { pointerId: d.id })); dispensa(d.el); fechou = d.id; }
}, true);
// Com um dedo no analógico o celular não gera "click" para o segundo: o X responde quando o dedo sai.
addEventListener('pointerup', (e) => {
  if (fechou === e.pointerId) { fechou = -1; engole(e.clientX, e.clientY); } const d = dedo; if (d?.id !== e.pointerId) return; dedo = null;
  if (d.alvo.closest('.xis') && Math.hypot(d.dx, d.dy) < 26) { engole(e.clientX, e.clientY); dispensa(d.el); }
}, true);
// Numa lista que rola, o navegador toma o dedo para rolar: se ele já ia para cima, vale como fechar.
addEventListener('pointercancel', (e) => { if (e.isTrusted && fechou === e.pointerId) fechou = -1; const d = dedo; if (d?.id !== e.pointerId) return; dedo = null; if (d.dy < -6 && -d.dy > Math.abs(d.dx)) dispensa(d.el); }, true);
const toasts = h('div', { class: 'brindes', 'aria-live': 'polite' });
/** `acao` põe um botão no aviso: o texto dele e o que faz. */
export function toast(text: string, ms = 2400, desenho?: Node, acao?: [string, () => void]) { if (!text) return; const ui = document.getElementById('ui')!; if (!toasts.isConnected) ui.append(toasts); const t = h('div', { class: `brinde${desenho ? ' festa' : ''}` }, desenho ?? null, h('span', null, text), acao ? h('button', { class: 'ver', onclick: () => { t.remove(); sound.sfx('click'); acao[1](); } }, acao[0]) : null); t.append(dispensavel(t, () => t.remove())); toasts.append(t); while (toasts.children.length > 3) toasts.firstChild!.remove(); setTimeout(() => t.remove(), ms); }
export function modal(cls: string, ...kids: Kid[]) { const v = h('div', { class: 'veu', role: 'dialog', 'aria-modal': 'true', onclick: (e: MouseEvent) => { if (e.target === v) v.remove(); } }, h('div', { class: `carta ${cls}` }, kids)); document.getElementById('ui')!.append(v); return v; }
export function ask(title: string, text: string, yes: string, go: () => void, cls = 'v2') { const v = modal(cls, h('h2', null, title), h('p', { style: 'margin:10px 0 18px;font-weight:700' }, text), h('div', { class: 'linha' }, h('button', { class: 'b claro sp', onclick: () => v.remove() }, 'Voltar'), h('button', { class: 'b sp', onclick: () => { v.remove(); go(); } }, yes))); }
export { p2, svg, type Ctx };
