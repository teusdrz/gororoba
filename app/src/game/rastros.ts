import { K } from '../art/paint';
import type { Ctx } from '../art/pen';
import { pegada } from '../ui/prestigio';

/** Quanto dura cada marca, em segundos. */
const VIDA = 1.5;
interface Marca { id: string; x: number; y: number; t: number; s: number }
/** Marcas que ficam no chão atrás de quem tem um rastro. */
export class Rastros {
  private marcas: Marca[] = []; private ultima = new Map<string, [number, number]>(); private n = 0;
  /** Chamado a cada quadro com o lugar dos pés; só marca depois de um passo. */
  anda(quem: string, id: string, x: number, y: number, leve: boolean) { const u = this.ultima.get(quem); if (u && Math.hypot(u[0] - x, u[1] - y) < (leve ? 74 : 50)) return; this.ultima.set(quem, [x, y]); if (!u) return; this.marcas.push({ id, x, y, t: 0, s: this.n++ % 997 }); if (this.marcas.length > (leve ? 50 : 160)) this.marcas.shift(); if (this.ultima.size > 40) this.ultima.clear(); }
  passo(dt: number) { for (const m of this.marcas) m.t += dt; this.marcas = this.marcas.filter((m) => m.t < VIDA); }
  pinta(c: Ctx, t: number, L: number, R: number) { for (const m of this.marcas) if (m.x > L - 60 && m.x < R + 60) { c.save(); c.translate(m.x, m.y * K); c.scale(1.9, 1.9); pegada(c, m.id, 0, 0, m.t / VIDA, m.s, t); c.restore(); } }
}
