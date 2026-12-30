import { enemyBy } from '../core';
import type { Snap } from '../net/session';
import type { Ctx } from '../art/pen';
import { K } from '../art/paint';
import { nuvemPodre, tremor } from '../art/podre-vivo';
import { andamento, chavePoder, novoGolpe, pintaGolpe, poder, rastro, type Golpe, type Lugar } from '../art/poderes';

/** Poderes dos inimigos em andamento: começam no aviso do servidor e chegam no alvo no instante do dano. */
interface Luta { id: number; tipo: string; pele: number; gigante: number; alvo: string; ax: number; ay: number; az: number; alcance: number; g: Golpe; lugar: Lugar | null; pose: boolean }
interface Marca { chave: string; x: number; y: number; t: number; z: number; s: number }
type Ponto = [x: number, y: number, z: number];
/** Alcance e segundos de preparo de cada inimigo, iguais aos do servidor (Catalog.kt e World.kt). */
export const RITMO: Record<string, [alcance: number, preparo: number]> = { zumbi: [62, 0.45], apressado: [60, 0.45], bujao: [78, 0.7], coxinha: [70, 0.45], pastel: [60, 0.5], brigadeiro: [74, 0.9], milho: [430, 0.7], bule: [380, 0.7], gelatina: [62, 0.45], gelatininha: [50, 0.45], jaca: [80, 0.7], olhudo: [70, 0.5], panelao: [130, 0.85], geladeira: [130, 0.85], espaguete: [150, 0.85], torradeira: [140, 0.85], bolorrei: [140, 0.85], dragaobeterraba: [180, 0.85], cogumelocosmico: [160, 0.85], vulcaovivo: [200, 0.85], leviatadoqueijo: [220, 0.85], reimalagueta: [240, 0.85], mini_cristal: [135, 0.72], mini_lava: [120, 0.72], mini_serra: [115, 0.72], mini_pedra: [125, 0.72],
  bifeestragado: [170, 0.85], ovopodre: [165, 0.85], leiteazedo: [175, 0.85], pizzavencida: [170, 0.85], dogaoazedo: [175, 0.85], bananapassada: [180, 0.85], tomatepodre: [165, 0.85], pipocamurcha: [185, 0.85], hamburgao: [175, 0.85], sorvetederretido: [190, 0.85], frangozumbi: [175, 0.85], cebolachorona: [190, 0.85], refrisemgas: [195, 0.85], rosquinhamofada: [180, 0.85], pudimtremendao: [180, 0.85], peixepodre: [180, 0.85], melanciabomba: [190, 0.85], marmitaesquecida: [195, 0.85], sushisamurai: [185, 0.85], abacatesombrio: [190, 0.85], latadesardinha: [200, 0.85], linguicaenroscada: [205, 0.85], condealho: [195, 0.85], brocolisbruto: [200, 0.85], reichorume: [220, 0.85] };
const ATIRA = new Set(['milho', 'bule']);

export class Golpes {
  private lutas: Luta[] = []; private marcas: Marca[] = []; private abalos: { id: string; x: number; y: number; r: number; t: number }[] = []; private n = 1;
  /** Golpe no chão que já saiu. Devolve o grito do chefão. */
  abala(id: string, x: number, y: number, r: number) { this.abalos.push({ id, x, y, r, t: 0 }); if (this.abalos.length > 8) this.abalos.shift(); const p = poder(id); return p?.diz ? { diz: p.diz, cor: p.cor } : null; }
  /** Chamado no aviso ("wind"). Devolve para que lado o inimigo vira. */
  comeca(id: number, s: Snap, tempo = 0, plano = 0, presa = ''): number {
    const e = s.E.find((q) => q[0] === id), k = e && enemyBy.get(e[1]); if (!e || !k) return 0; const chave = chavePoder(e[1], e[9]), ritmo = RITMO[e[1]]; if (!chave || !ritmo) return 0; const [alcance, preparo] = ritmo, chefe = k.boss || k.miniboss;
    let alvo = '', a: Ponto | null = null, melhor = k.raid ? 1100 : 850; const dono = k.raid && s.P.find((p) => p[0] === presa); if (dono) { alvo = presa; a = [dono[2], dono[3], dono[4]]; melhor = 0; }
    if (!a) for (const q of s.D) { const d = Math.hypot(q[0] - e[2], q[1] - e[3]); if (d < 620 && Math.abs(q[2] - e[4]) < 40) { a = [q[0], q[1], q[2]]; melhor = 0; break; } }
    if (!a) for (const p of s.P) { const d = Math.hypot(p[2] - e[2], p[3] - e[3]) + Math.abs(p[4] - e[4]); if (p[6] !== 5 && d < melhor) { melhor = d; alvo = p[0]; a = [p[2], p[3], p[4]]; } }
    if (!a) return 0; const gigante = e[11] === 3 ? 1.35 : 1, perto = Math.hypot(a[0] - e[2], a[1] - e[3]), longe = k.raid ? plano > 0 : !ATIRA.has(e[1]) && perto > alcance + (chefe ? 60 : 30), dura = k.raid && tempo ? tempo : longe ? (k.boss ? 0.66 : 0.6) : preparo === 0.45 && e[11] === 2 ? 0.34 : preparo;
    this.lutas = this.lutas.filter((q) => q.id !== id || q.g.bateu >= 0); if (this.lutas.length > 40) this.lutas.shift();
    this.lutas.push({ id, tipo: e[1], pele: e[9], gigante, alvo, ax: a[0], ay: a[1], az: a[2], alcance: alcance * (e[11] === 3 ? 1.25 : 1) + 34, g: novoGolpe(chave, dura, longe, this.n++ % 97), lugar: null, pose: false }); return a[0] < e[2] ? -1 : 1;
  }
  /** O dano saiu: o poder chegou. Devolve o grito do chefe e onde escrever. */
  bate(id: number): { diz: string; cor: string; x: number; y: number } | null { const q = this.viva(id); if (!q) return null; q.g.bateu = q.g.t; const p = poder(q.g.chave); return p.diz && q.lugar ? { diz: p.diz, cor: p.cor, x: q.lugar.tx, y: -q.lugar.ty } : null; }
  /** Brigadeiro explodiu perto daqui? */
  explode(x: number, y: number) { const q = this.lutas.find((f) => f.tipo === 'brigadeiro' && f.g.bateu < 0 && f.lugar && Math.hypot(f.lugar.ex - x, f.lugar.ey - y * K) < 220); if (!q) return false; q.g.bateu = q.g.t; return true; }
  /** Morreu no meio do preparo: o poder não sai. Verdadeiro se morreu por ter explodido. */
  morre(id: number) { const bomba = this.lutas.some((q) => q.id === id && q.tipo === 'brigadeiro' && q.g.bateu >= 0); this.lutas = this.lutas.filter((q) => q.id !== id || q.g.bateu >= 0); return bomba; }
  private viva(id: number) { return this.lutas.find((q) => q.id === id && q.g.bateu < 0); }
  /** Confere com a última foto do servidor: tomou um golpe e parou, investiu ou atirou. */
  confere(s: Snap) {
    this.lutas = this.lutas.filter((q) => { if (q.g.bateu >= 0 || q.pose) return true; const e = s.E.find((f) => f[0] === q.id); if (!e) return false; if (e[6] === 1) return true; if (e[6] === 2) return false;
      const atirou = (ATIRA.has(q.tipo) || q.g.longe) && q.g.t > q.g.dura * 0.55; if (!atirou) return false; q.g.longe = false; q.pose = true; q.g.dura = q.g.t; return true; });
  }
  passo(dt: number) { for (const q of this.lutas) q.g.t += dt; this.lutas = this.lutas.filter((q) => q.pose ? q.g.t < q.g.dura + 0.32 : !andamento(q.g).acabou); for (const q of this.abalos) q.t += dt; this.abalos = this.abalos.filter((q) => q.t < 0.9); for (const q of this.marcas) q.t += dt; this.marcas = this.marcas.filter((q) => q.t < 0.7); }
  pose(id: number): { carga: number; solta: number } | null { let r: { carga: number; solta: number } | null = null; for (const q of this.lutas) if (q.id === id) { const a = andamento(q.g); if (q.g.bateu >= 0 && r) continue; const fim = q.pose ? 1 - Math.max(0, (q.g.t - q.g.dura) / 0.32) : 1; r = { carga: a.carga * fim, solta: a.solta * fim }; } return r; }
  /** Acompanha boca e alvo enquanto o poder não chegou. */
  segue(id: number, x: number, y: number, z: number, d: number, ch: number, onde: (alvo: string) => Ponto | null) {
    for (const q of this.lutas) { if (q.id !== id || (q.g.bateu >= 0 && q.lugar)) continue; const p = poder(q.g.chave), a = (q.alvo && onde(q.alvo)) || [q.ax, q.ay, q.az] as Ponto, k = ch * q.gigante; q.ax = a[0]; q.ay = a[1]; q.az = a[2];
      const l = Math.hypot(a[0] - x, a[1] - y) || 1, f = Math.min(1, q.alcance / l), tx = x + (a[0] - x) * f, ty = y + (a[1] - y) * f, tz = z + (a[2] - z) * f, Y = y * K - z, G = ty * K - tz; q.lugar = { mx: x + d * k * p.sai[0], my: Y + k * p.sai[1], ex: x, ey: Y, tx, ty: G - 48 * ch, gx: tx, gy: G, d, z: k }; }
  }
  /** Tiro de longe que acertou alguém ou caiu no chão. */
  pousa(tipo: string, x: number, y: number, chao: number, a: number, ch: number) { const chave = chavePoder(tipo, 0); if (!chave) return; const d = Math.cos(a) < 0 ? -1 : 1, g = novoGolpe(chave, 0, false, this.n++ % 97); g.bateu = 0; this.lutas.push({ id: -1, tipo, pele: 0, gigante: 1, alvo: '', ax: x, ay: y, az: 0, alcance: 0, g, pose: false, lugar: { mx: x - d * 60, my: y - 60, ex: x - d * 60, ey: chao, tx: x, ty: Math.min(y, chao - 16), gx: x, gy: chao, d, z: ch } }); }
  marca(tipo: string, pele: number, x: number, Y: number, z: number) { const chave = chavePoder(tipo, pele); if (chave && this.marcas.length < 60) this.marcas.push({ chave, x, y: Y, t: 0, z, s: this.n++ % 97 }); }
  chao(c: Ctx, nuvens: Snap['N'], t: number) { for (const n of nuvens ?? []) nuvemPodre(c, n[0], n[1], n[2] * K - n[3], n[4], n[5], t, K); for (const q of this.abalos) tremor(c, q.id, q.x, q.y, q.r, q.t / 0.9, t); for (const q of this.marcas) rastro(c, q.chave, q.x, q.y, q.t / 0.7, q.z, q.s, q.t); }
  /** `leve` = aparelho fraco: em briga grande, só os golpes que já saíram aparecem. */
  pinta(c: Ctx, L: number, R: number, leve: boolean) { const muitos = leve && this.lutas.length > 8; for (const q of this.lutas) { const l = q.lugar; if (!l || q.pose || l.tx < L - 260 || l.tx > R + 260 || (muitos && q.g.bateu < 0 && andamento(q.g).v <= 0)) continue; c.save(); pintaGolpe(c, q.g, l); c.restore(); } }
}
