import { magias, poderPor } from '../art/magias';
import { estrelasDe, medidas, premio, tamanhoDe, type Cena, type Jeito, type Magia, type Poe, type Queda } from '../art/magia-base';
import { auge, type Camada } from '../art/evolucao';
import { camadas } from '../art/roteiros';
import type { Ctx } from '../art/pen';
import { K } from '../art/paint';
import { quebrar } from '../art/selos';

/** Segundos entre o aviso "cai" e a pancada, igual ao servidor (Poderes.AVISO). */
export const AVISO = 0.55;
interface Vivo { dono: string; m: Magia; q: Cena; z: number; som: number; treme: number; extra: Camada[]; fim: boolean }
interface Caindo { dono: string; m: Magia; g: Queda; z: number; bateu: boolean }
interface Quebra { selo: number; x: number; y: number; z: number; L: number; A: number; t: number; s: number }
export type Toca = (som: string, x: number, y: number) => void;
export type Treme = (quanto: number, x: number, y: number) => void;
type Junta = (Y: number, z: number, x: number, chao: number, pinta: () => void) => void;

/** Poderes dos personagens em andamento. Começam no aviso do servidor; o desenho segue o relógio de cada um. */
export class Magias {
  private vivos: Vivo[] = []; private quedas: Caindo[] = []; private cacos: Quebra[] = []; private n = 1;
  toca: Toca = () => {}; treme: Treme = () => {};
  /** Começa a animação. Devolve o grito e a cor, ou nada se este app ainda não conhece o poder. */
  lanca(dono: string, id: string, nivel: number, x: number, y: number, z: number, a: number, tx: number, ty: number, look: string): Magia | null {
    const p = poderPor.get(id), m = magias[id]; if (!p || !m) return null; const Y = y * K - z, d = Math.cos(a) < 0 ? -1 : 1;
    this.vivos.push({ dono, m, z, som: 0, treme: 0, extra: camadas(id, nivel), fim: false, q: { t: 0, s: this.n++ % 97, n: nivel, x, y: Y, ox: x, oy: Y, tx, ty: ty * K - z, d, a, foes: [], look, ...medidas(p, nivel) } });
    if (this.vivos.length > 14) this.vivos.shift(); return m;
  }
  /** Um golpe escolheu onde vai cair. */
  cai(dono: string, id: string, k: number, x: number, y: number, z: number, nivel: number, px: number, py: number, look: string) {
    const p = poderPor.get(id), m = magias[id], a = p?.acts.find((q) => q.from === 'caca'); if (!p || !m?.cai || !a) return; const e = estrelasDe(nivel);
    this.quedas.push({ dono, m, z, bateu: false, g: { u: 0, h: -AVISO, t: 0, x, y: y * K - z, px, py: py * K - z, k, s: this.n++ % 97, r: a.r * tamanhoDe(nivel), e, d: x < px ? -1 : 1, look } }); if (this.quedas.length > 40) this.quedas.shift();
  }
  /** O inimigo se soltou do gelo, da bolha, do laço… */
  solta(selo: number, x: number, y: number, z: number, L: number, A: number) { if (this.cacos.length < 24) this.cacos.push({ selo, x, y, z, L, A, t: 0, s: this.n++ % 97 }); }
  passo(dt: number) {
    for (const v of this.vivos) { v.q.t += dt; const { som, treme } = v.m; while (v.som < som.length && som[v.som][0] <= v.q.t) this.toca(som[v.som++][1], v.q.x, v.q.y); while (treme && v.treme < treme.length && treme[v.treme][0] <= v.q.t) { const f = treme[v.treme++], alvo = v.m.meio && f[0] > 0.3 && v.q.r2 === 0 ? v.q.tx : v.q.x; this.treme(f[1], alvo, v.q.y); }
      if (!v.fim && v.q.n >= 7 && v.q.t >= auge(v.q)) { v.fim = true; const dez = v.q.n >= 10; this.toca(dez ? 'final' : 'boom', v.q.x, v.q.y); this.treme(dez ? 20 : 11, v.q.x, v.q.y); } }
    for (const v of this.quedas) { const g = v.g; g.t += dt; g.h = g.t - AVISO; g.u = Math.min(1, g.t / AVISO); if (!v.bateu && g.h >= 0) { v.bateu = true; if (v.m.caiSom) this.toca(v.m.caiSom, g.x, g.y); this.treme(5, g.x, g.y); } }
    for (const v of this.cacos) v.t += dt; this.vivos = this.vivos.filter((v) => v.q.t < v.q.T); this.quedas = this.quedas.filter((v) => v.g.h < 1.35); this.cacos = this.cacos.filter((v) => v.t < 0.5);
  }
  /** Onde estão agora os pés de quem soltou, já no chão desenhado. */
  segue(dono: string, x: number, Y: number) { for (const v of this.vivos) if (v.dono === dono) { v.q.x = x; v.q.y = Y; } }
  /** Inimigos em volta: x, pés e altura. Só os poderes que miram em cada um olham para isto. */
  cerca(foes: number[]) { for (const v of this.vivos) v.q.foes = foes; }
  tem(dono: string) { return this.vivos.some((v) => v.dono === dono); }
  /** Pose de quem está soltando o poder mais novo. */
  jeito(dono: string): Jeito | null { for (let i = this.vivos.length - 1; i >= 0; i--) { const v = this.vivos[i]; if (v.dono === dono && v.m.jeito) return v.m.jeito(v.q); } return null; }
  cobre(dono: string) { return this.vivos.some((v) => v.dono === dono && v.m.cobre); }
  /** Tem uma caixa surpresa desenhada neste lugar? Senão, a isca aparece simples. */
  isca(x: number, y: number) { return this.vivos.some((v) => v.m === magias.surpresa && Math.hypot(v.q.tx - x, v.q.ty - y) < 60); }
  private visivel = (q: Cena, L: number, R: number, T: number, B: number) => { const m = 460 + q.r; return (q.x > L - m && q.x < R + m && q.y > T - m && q.y < B + 700) || (q.tx > L - m && q.tx < R + m && q.ty > T - m && q.ty < B + 900); };
  /** Em aparelho fraco com muita gente, só os poderes mais novos aparecem por inteiro. */
  private lista(L: number, R: number, T: number, B: number, leve: boolean) { const l = this.vivos.filter((v) => this.visivel(v.q, L, R, T, B)); return leve ? l.slice(-3) : l.slice(-9); }
  /** Aparelho fraco desenha só as camadas mais novas, que são as mais vistosas. */
  private camadas(v: Vivo, leve: boolean) { return leve ? v.extra.slice(-4) : v.extra; }
  chao(c: Ctx, L: number, R: number, T: number, B: number, leve: boolean) { for (const v of this.lista(L, R, T, B, leve)) { v.q.leve = leve; for (const g of this.camadas(v, leve)) if (g.chao) { c.save(); g.chao(c, v.q); c.restore(); } if (v.m.chao) { c.save(); v.m.chao(c, v.q); c.restore(); } } for (const v of this.quedas) if (v.m.caiChao && v.g.x > L - 300 && v.g.x < R + 300) { c.save(); v.m.caiChao(c, v.g); c.restore(); } }
  /** Peças que ficam em pé no cenário, na frente ou atrás de quem estiver ali. */
  meio(c: Ctx, L: number, R: number, T: number, B: number, leve: boolean, junta: Junta) {
    for (const v of this.lista(L, R, T, B, leve)) { const poe: Poe = (Y, pinta) => junta((Y + v.z) / K, v.z, v.q.ox, (v.q.oy + v.z) / K, () => { c.save(); pinta(); c.restore(); }); for (const g of this.camadas(v, leve)) g.meio?.(c, v.q, poe); v.m.meio?.(c, v.q, poe); }
    for (const v of this.quedas) { const g = v.g; if (g.h >= 0 && v.m.cai && g.x > L - 300 && g.x < R + 300) junta((g.y + v.z) / K + 3, v.z, g.x, (g.y + v.z) / K, () => { c.save(); v.m.cai!(c, g); c.restore(); }); }
    for (const v of this.cacos) if (v.x > L - 200 && v.x < R + 200) junta((v.y + v.z) / K + 2, v.z, v.x, (v.y + v.z) / K, () => { c.save(); c.translate(v.x, v.y); quebrar(c, v.selo, v.L, v.A, v.t / 0.5, v.t, v.s); c.restore(); });
  }
  cima(c: Ctx, L: number, R: number, T: number, B: number, leve: boolean) {
    for (const v of this.quedas) if (v.g.h < 0 && v.m.cai && v.g.x > L - 500 && v.g.x < R + 500) { c.save(); v.m.cai(c, v.g); c.restore(); }
    for (const v of this.lista(L, R, T, B, leve)) { c.save(); v.m.cima?.(c, v.q); premio(c, v.q); c.restore(); for (const g of this.camadas(v, leve)) if (g.cima) { c.save(); g.cima(c, v.q); c.restore(); } }
  }
}
