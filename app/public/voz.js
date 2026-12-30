// Som ao vivo, fora do fio da tela: o microfone e a voz dos outros não engasgam quando o jogo pesa.
const TAXA = 16000, PACOTE = 960;

/** Microfone: junta os canais, corta os agudos que não cabem e entrega pedaços de 60 ms. */
class Microfone extends AudioWorkletProcessor {
  constructor() {
    super(); this.passo = sampleRate / TAXA; this.fase = 0; this.ant = 0; this.out = new Float32Array(PACOTE); this.n = 0; this.vivo = true;
    this.filtros = [0.5412, 1.3066].map((q) => { const w = (2 * Math.PI * Math.min(7000, sampleRate * 0.45)) / sampleRate, a = Math.sin(w) / (2 * q), c = Math.cos(w), k = 1 + a; return { b0: (1 - c) / 2 / k, b1: (1 - c) / k, a1: (-2 * c) / k, a2: (1 - a) / k, x1: 0, x2: 0, y1: 0, y2: 0 }; });
    this.port.onmessage = () => { this.vivo = false; };
  }
  process(inputs) {
    const canais = inputs[0]; if (!this.vivo) return false; if (!canais || !canais.length) return true;
    for (let i = 0; i < canais[0].length; i++) {
      let x = 0; for (const c of canais) x += c[i]; x /= canais.length;
      for (const f of this.filtros) { const y = f.b0 * (x + f.x2) + f.b1 * f.x1 - f.a1 * f.y1 - f.a2 * f.y2; f.x2 = f.x1; f.x1 = x; f.y2 = f.y1; f.y1 = y; x = y; }
      while (this.fase < 1) { this.out[this.n++] = this.ant + (x - this.ant) * this.fase; this.fase += this.passo; if (this.n === PACOTE) { this.port.postMessage(this.out, [this.out.buffer]); this.out = new Float32Array(PACOTE); this.n = 0; } }
      this.fase -= 1; this.ant = x;
    }
    return true;
  }
}

/** Vozes dos outros: cada pessoa tem uma fila curta que segura os tropeços da internet. */
const FILA = TAXA * 2, ESPERA = TAXA * 0.12, DEMAIS = TAXA * 0.45;
class Vozes extends AudioWorkletProcessor {
  constructor() {
    super(); this.quem = new Map(); this.vivo = true;
    this.port.onmessage = (e) => {
      if (e.data === 'fim') { this.vivo = false; return; } const { id, som } = e.data; if (!som) { this.quem.delete(id); return; }
      let v = this.quem.get(id); if (!v) this.quem.set(id, (v = { fila: new Float32Array(FILA), l: 1, g: 1, toca: false, espera: 0, vol: 0, fim: 0, parado: 0 }));
      for (const x of som) v.fila[v.g++ % FILA] = x; v.parado = 0;
      // Atrasou muito: pula para perto do presente em vez de conversar com eco de meio segundo.
      if (v.g - v.l > DEMAIS) v.l = v.g - ESPERA;
    };
  }
  process(_, outputs) {
    if (!this.vivo) return false; const out = outputs[0][0], passo = TAXA / sampleRate;
    for (const [id, v] of this.quem) {
      if (!v.toca) { if (v.g - v.l > 3) { v.espera += out.length; if (v.g - v.l >= ESPERA || v.espera > sampleRate * 0.2) { v.toca = true; v.espera = 0; } } else if ((v.parado += out.length) > sampleRate * 20) { this.quem.delete(id); continue; } }
      for (let i = 0; i < out.length; i++) {
        if (v.toca && v.l + 2 >= v.g) { v.toca = false; v.l = v.g; }
        if (v.toca) {
          const n = Math.floor(v.l), f = v.l - n, a = v.fila[(n - 1 + FILA) % FILA], b = v.fila[n % FILA], c = v.fila[(n + 1) % FILA], d = v.fila[(n + 2) % FILA];
          v.fim = b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); v.l += passo; v.vol += (1 - v.vol) * 0.01;
        } else { v.vol *= 0.985; if (v.vol < 1e-4) { v.vol = 0; break; } }
        out[i] += v.fim * v.vol;
      }
    }
    return true;
  }
}
registerProcessor('microfone', Microfone);
registerProcessor('vozes', Vozes);
