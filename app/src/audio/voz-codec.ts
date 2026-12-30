/** Voz em pedaços de 60 ms, 16 mil amostras por segundo, 4 bits por amostra (IMA ADPCM). */
export const TAXA = 16000, PACOTE = 960, BYTES = 4 + PACOTE / 2;
const VERSAO = 1;
const SALTO = [-1, -1, -1, -1, 2, 4, 6, 8];
const PASSO = (() => { const p: number[] = []; for (let i = 0, v = 7; i < 89; i++) { p.push(Math.min(32767, Math.floor(v))); v = i < 9 ? v + 1 : v * 1.1; } return p; })();

/** Cada pedaço carrega o próprio ponto de partida: se um se perder no caminho, o seguinte toca certo. */
export class Codifica {
  private prev = 0; private i = 0;
  pacote(som: Float32Array): Uint8Array {
    const out = new Uint8Array(BYTES), v = new DataView(out.buffer); out[0] = VERSAO; v.setInt16(1, this.prev, true); out[3] = this.i;
    for (let n = 0; n < PACOTE; n++) {
      const alvo = Math.round(Math.max(-1, Math.min(1, som[n] || 0)) * 32767), p = PASSO[this.i]; let d = alvo - this.prev, k = 0; if (d < 0) { k = 8; d = -d; }
      let soma = p >> 3; if (d >= p) { k |= 4; d -= p; soma += p; } if (d >= p >> 1) { k |= 2; d -= p >> 1; soma += p >> 1; } if (d >= p >> 2) { k |= 1; soma += p >> 2; }
      this.prev = Math.max(-32768, Math.min(32767, this.prev + (k & 8 ? -soma : soma))); this.i = Math.max(0, Math.min(88, this.i + SALTO[k & 7])); out[4 + (n >> 1)] |= n & 1 ? k << 4 : k;
    }
    return out;
  }
}
/** Devolve o som, ou nulo se o pedaço veio torto. */
export function decodifica(b: Uint8Array): Float32Array | null {
  if (b.length !== BYTES || b[0] !== VERSAO || b[3] > 88) return null;
  let prev = new DataView(b.buffer, b.byteOffset).getInt16(1, true), i = b[3]; const out = new Float32Array(PACOTE);
  for (let n = 0; n < PACOTE; n++) { const k = n & 1 ? b[4 + (n >> 1)] >> 4 : b[4 + (n >> 1)] & 15, p = PASSO[i]; let soma = p >> 3; if (k & 4) soma += p; if (k & 2) soma += p >> 1; if (k & 1) soma += p >> 2; prev = Math.max(-32768, Math.min(32767, prev + (k & 8 ? -soma : soma))); i = Math.max(0, Math.min(88, i + SALTO[k & 7])); out[n] = prev / 32768; }
  return out;
}
export const volume = (som: Float32Array) => { let s = 0; for (const x of som) s += x * x; return Math.sqrt(s / som.length); };

/**
 * Só deixa passar quando tem alguém falando, e guarda o começo da palavra.
 * O barulho do lugar é o ponto mais baixo dos últimos 3 segundos: a fala tem respiros, ventilador não tem.
 */
export class Porta {
  private notas: number[] = []; private segura = 0; private antes: Float32Array | null = null;
  get aberta() { return this.segura > 0; }
  /** Pedaços que devem ser enviados agora (nenhum, um ou dois). */
  passa(som: Float32Array): Float32Array[] {
    const v = volume(som), era = this.aberta; this.notas.push(v); if (this.notas.length > 50) this.notas.shift();
    if (v > Math.max(0.005, Math.min(...this.notas) * 2.4)) this.segura = 8; else if (this.segura > 0) this.segura--;
    if (!this.aberta) { this.antes = som.slice(); return []; }
    const out = !era && this.antes ? [this.antes, som] : [som]; this.antes = null; return out;
  }
}
