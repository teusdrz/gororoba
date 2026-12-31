import { catalog, enemyBy } from '../core';
import { drawFoe } from '../art/foes';
import { drawHero, parseLook, type Look } from '../art/hero';
import { aura, medidas, tamanhoDe } from '../art/magia-base';
import { poderPor } from '../art/magias';
import { K } from '../art/paint';
import { type Ctx, begin, ell } from '../art/pen';
import { GELO, SAPO, selar } from '../art/selos';
import { AVISO, Magias } from './magias';

export const CH = 0.86;
interface Boneco { id: string; x: number; y: number; x0: number; y0: number; dor: number; selo: number; ate: number; em: number; s: number }
/** Aplica a pose do poder em volta do corpo. Chamar com a origem nos pés, antes de virar o personagem. */
export function posar(c: Ctx, j: { alto?: number; giro?: number; estica?: number } | null) { if (!j) return; if (j.alto) c.translate(0, -j.alto); if (j.giro) { c.translate(0, -46); c.rotate(j.giro); c.translate(0, 46); } if (j.estica) c.scale(1 - j.estica * 0.7, 1 + j.estica); }

/**
 * Cena pequena que mostra um poder em repetição, com bonecos de treino que sentem os golpes nas horas certas.
 * É usada nos cartões do Treco e do Ateliê. Não conversa com o servidor.
 */
export class Palco {
  private m = new Magias(); private bonecos: Boneco[] = []; private t = -0.5; private look: Look; private feito = new Set<string>(); private volta = 0; furia = 0;
  constructor(private visual: string, public id: string, private nivel: number, private a = -0.06) { this.look = parseLook(visual); this.monta(); }
  /** Mostra outro nível a partir da próxima repetição. */
  troca(id: string, nivel: number) { if (id !== this.id) { this.id = id; this.m = new Magias(); this.t = -0.4; this.feito.clear(); this.monta(); } this.nivel = nivel; }
  private monta() { const lugar: [number, number][] = [[205, 18], [330, -70], [150, 120], [-170, -60], [430, 60], [-190, 90], [40, -150]]; this.bonecos = lugar.map(([x, y], i) => ({ id: ['zumbi', 'apressado', 'coxinha', 'zumbi', 'pastel', 'apressado', 'zumbi'][i], x, y, x0: x, y0: y, dor: 0, selo: 0, ate: 0, em: 0, s: i })); }
  /** O cartão não espera o fim dos poderes longos: depois de 5,5 segundos já dá para entender. */
  get dura() { const p = poderPor.get(this.id); return (p ? Math.min(this.nivel > 6 ? 7 : 5.5, medidas(p, this.nivel).T) : 2) + 0.7; }
  /** Salta para um instante do ciclo, para tirar foto. */
  ate(t: number) { this.m = new Magias(); this.t = -0.02; this.feito.clear(); this.monta(); for (let i = 0; i < (t + 0.02) * 60; i++) this.passo(1 / 60); }
  passo(dt: number) {
    const p = poderPor.get(this.id); if (!p) return; const antes = this.t; this.t += dt; this.m.passo(dt); this.furia = Math.max(0, this.furia - dt); const z = tamanhoDe(this.nivel), q = medidas(p, this.nivel), alvo = this.bonecos[0], a = this.a;
    if (antes < 0 && this.t >= 0) { this.volta++; this.feito.clear(); this.m.lanca('eu', p.id, this.nivel, 0, 0, 0, a, alvo.x0, alvo.y0, this.visual); }
    const pega = (chave: string, f: () => void) => { if (!this.feito.has(chave)) { this.feito.add(chave); f(); } }, bate = (b: Boneco, i: number) => { const w = p.acts[i]; if (w.hit) b.dor = 0.16; if (w.stun) { if (w.mark && b.selo !== w.mark) { b.selo = w.mark; b.em = this.t; } b.ate = Math.max(b.ate, this.t + w.stun); } };
    if (this.t >= 0) p.acts.forEach((w, i) => { const n = w.n + (w.grow ? q.e : 0); for (let k = 0; k < n; k++) { const em = w.at + k * w.gap;
      if (w.from === 'caca') { if (this.t >= em - AVISO) pega(`a${i}.${k}`, () => { const b = this.bonecos[k % 5]; this.m.cai('eu', p.id, k, b.x, b.y, 0, this.nivel, 0, 0, this.visual); }); if (this.t >= em) pega(`b${i}.${k}`, () => { const g = this.bonecos[k % 5]; for (const b of this.bonecos) if (Math.hypot(b.x - g.x, b.y - g.y) < w.r * z) bate(b, i); }); continue; }
      if (this.t < em) continue; pega(`c${i}.${k}`, () => { const cx = w.from === 'alvo' ? alvo.x0 : 0, cy = w.from === 'alvo' ? alvo.y0 : 0; if (w.do === 'furia') this.furia = w.time; for (const b of this.bonecos) { const dx = b.x - cx, dy = b.y - cy; if (w.do === 'area' && Math.hypot(dx, dy) < w.r * z) bate(b, i); if (w.do === 'puxa' && Math.hypot(dx, dy) < w.r * z) { b.x -= dx * 0.42; b.y -= dy * 0.42; } if (w.do === 'linha') { const ao = dx * Math.cos(a) + dy * Math.sin(a), l = Math.abs(dy * Math.cos(a) - dx * Math.sin(a)), L = w.r * z, de = w.sweep ? (L * (w.back ? n - 1 - k : k)) / n - 50 : -40, ate = w.sweep ? de + L / n + 100 : L; if (ao > de && ao < ate && l < (w.w * z) / 2 + 20) bate(b, i); } } }); } });
    for (const b of this.bonecos) { b.dor = Math.max(0, b.dor - dt); if (b.selo && this.t > b.ate) { const k = enemyBy.get(b.id)!; this.m.solta(b.selo, b.x, b.y * K, 0, k.w * CH, k.h * CH); b.selo = 0; b.ate = 0; } }
    if (this.t > this.dura) { this.t = -0.35; this.furia = 0; this.m = new Magias(); this.monta(); }
  }
  /** Pinta a cena. A origem é o pé do personagem. `t` é o relógio geral, para respirar e piscar. */
  pinta(c: Ctx, t: number, L = -700, R = 900) {
    const eu = { x: 0, y: 0 }, p = poderPor.get(this.id), vai = p?.acts.find((w) => w.do === 'avanca'); let anda = 0; if (vai && this.t > vai.at) { const k = Math.min(1, (this.t - vai.at) / vai.time), v = Math.max(0, Math.min(1, (this.t - this.dura + 0.5) / 0.35)); anda = k < 1 ? 1 : v > 0 && v < 1 ? 1 : 0; eu.x = Math.cos(this.a) * 620 * k * (1 - v); eu.y = Math.sin(this.a) * 620 * k * (1 - v); }
    this.m.segue('eu', eu.x, eu.y * K); this.m.cerca(this.bonecos.flatMap((b) => [b.x, b.y * K, enemyBy.get(b.id)!.h * CH])); begin(c); const lista: { y: number; f: () => void }[] = []; this.m.chao(c, L, R, -900, 900, false);
    for (const b of this.bonecos) lista.push({ y: b.y, f: () => { const k = enemyBy.get(b.id)!; c.save(); c.translate(b.x, b.y * K); ell(c, 2, 2, k.w * 0.45, k.w * 0.2, 'rgba(20,30,40,.25)', 0); if (b.selo !== SAPO) { c.save(); c.scale(-CH * Math.sign(b.x || 1), CH); drawFoe(c, b.id, { t: b.selo === GELO ? b.s : t + b.s, state: b.selo ? 3 : 0, hurt: b.dor > 0, skin: 0, moving: false }); c.restore(); } if (b.selo) selar(c, b.selo, k.w * CH, k.h * CH, this.t - b.em, t, b.s); c.restore(); } });
    lista.push({ y: eu.y + 0.4, f: () => { const j = this.m.jeito('eu'); c.save(); c.translate(eu.x, eu.y * K); if (this.furia > 0) aura(c, t, 1); posar(c, j); if (j?.some) c.globalAlpha *= 1 - j.some; c.scale(CH * (j?.vira ?? 1), CH); drawHero(c, this.look, { t, cheer: !!j?.bracos, state: j?.anda || anda ? 'walk' : 'idle', mv: j?.anda || anda ? 1 : undefined, up: j?.costas ? 1 : 0, noShadow: !!j?.alto, lookX: 0.35 }); c.restore(); } });
    this.m.meio(c, L, R, -900, 900, false, (y, _z, _x, _c, f) => lista.push({ y, f })); lista.sort((p1, q) => p1.y - q.y); for (const i of lista) i.f(); this.m.cima(c, L, R, -900, 900, false);
  }
}
export const donoDe = (id: string) => catalog.presets.find((p) => p.powers.includes(id));
