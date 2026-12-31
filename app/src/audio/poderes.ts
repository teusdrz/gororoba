/** Sons dos poderes dos personagens, também sintetizados na hora. Cada um dura menos de dois segundos. */
type AC = AudioContext | OfflineAudioContext;
type Osc = (ac: AC, out: AudioNode, type: OscillatorType, f: number, t: number, d: number, g: number, a?: number) => OscillatorNode;
type Hiss = (ac: AC, out: AudioNode, t: number, d: number, g: number, type: BiquadFilterType, f: number, q?: number, to?: number) => void;

export function somPoder(ac: AC, o: AudioNode, t: number, id: string, osc: Osc, hiss: Hiss): boolean {
  const desce = (ty: OscillatorType, a: number, b: number, d: number, g: number, at = 0) => { osc(ac, o, ty, a, t + at, d, g).frequency.exponentialRampToValueAtTime(b, t + at + d * 0.9); };
  const notas = (ty: OscillatorType, l: number[], passo: number, d: number, g: number) => l.forEach((f, i) => osc(ac, o, ty, f, t + i * passo, d, g));
  const treme = (ty: OscillatorType, f: number, d: number, g: number, vib: number, amp: number, at = 0) => { const q = osc(ac, o, ty, f, t + at, d, g), n = Math.max(4, Math.round(d * 60)), v = new Float32Array(n); for (let i = 0; i < n; i++) v[i] = Math.max(20, f + Math.sin((i / 60) * vib * 6.283) * amp); q.frequency.setValueCurveAtTime(v, t + at, d * 0.95); };
  const ruido = (d: number, g: number, tipo: BiquadFilterType, f: number, q = 1, to = f, at = 0) => hiss(ac, o, t + at, d, g, tipo, f, q, to);
  switch (id) {
    // níveis altos e prestígio
    case 'final': ruido(0.9, 0.5, 'lowpass', 2200, 1, 60); desce('sine', 170, 26, 0.9, 0.6); desce('sawtooth', 110, 40, 0.5, 0.16); notas('sawtooth', [262, 330, 392, 523, 659], 0.045, 0.8, 0.05); notas('sine', [1047, 1319, 1568, 2093], 0.07, 0.7, 0.06); break;
    case 'prestigio': [[262, 0], [330, 0], [392, 0], [392, 0.26], [494, 0.26], [587, 0.26], [523, 0.52], [659, 0.52], [784, 0.52], [1047, 0.52], [698, 0.98], [880, 0.98], [1047, 0.98], [784, 1.3], [1047, 1.3], [1319, 1.3], [1568, 1.3]].forEach(([f, q]) => { osc(ac, o, 'sawtooth', f, t + q, q > 1.2 ? 1.3 : 0.4, 0.05); osc(ac, o, 'triangle', f / 2, t + q, q > 1.2 ? 1.3 : 0.44, 0.1); }); [0, 0.26, 0.52, 0.98, 1.3].forEach((q) => ruido(0.2, 0.3, 'lowpass', 900, 1, 80, q)); ruido(1.1, 0.12, 'highpass', 5200, 1, 8200, 1.3); break;
    case 'ficha': notas('triangle', [988, 1319], 0.07, 0.34, 0.16); notas('sine', [1976, 2637], 0.07, 0.4, 0.07); break;
    // ar, água e fogo
    case 'vento': ruido(0.32, 0.2, 'bandpass', 420, 1.3, 1900); break;
    case 'enche': desce('sine', 150, 420, 0.22, 0.2); ruido(0.2, 0.08, 'bandpass', 900, 2, 2400); break;
    case 'fumaca': ruido(0.4, 0.26, 'lowpass', 1800, 1, 260); desce('sine', 520, 120, 0.22, 0.12); break;
    case 'fogo': ruido(0.6, 0.3, 'lowpass', 500, 1, 1700); ruido(0.34, 0.14, 'bandpass', 2600, 2, 900, 0.08); desce('sawtooth', 90, 150, 0.34, 0.08); break;
    case 'agua': ruido(0.5, 0.26, 'bandpass', 700, 1, 2100); [0, 0.07, 0.15].forEach((q, i) => desce('sine', 300 + i * 90, 760 + i * 120, 0.09, 0.12, q)); break;
    case 'bolhas': [0, 0.06, 0.13, 0.19, 0.27].forEach((q, i) => desce('sine', 380 + (i % 3) * 130, 880 + (i % 3) * 190, 0.07, 0.13, q)); break;
    case 'gelo': notas('sine', [1760, 2349, 2793, 3520], 0.035, 0.3, 0.07); ruido(0.16, 0.16, 'highpass', 4200, 1, 7000); desce('triangle', 900, 260, 0.1, 0.12); break;
    case 'vidro': for (let i = 0; i < 9; i++) osc(ac, o, 'triangle', 1500 + ((i * 737) % 2300), t + i * 0.022, 0.24, 0.055); ruido(0.36, 0.24, 'highpass', 3200, 1, 6500); break;
    case 'folhas': ruido(0.3, 0.16, 'bandpass', 2400, 1, 4200); notas('triangle', [392, 494, 587], 0.07, 0.16, 0.12); break;
    case 'trovao': ruido(0.09, 0.3, 'highpass', 1500, 1, 5000); ruido(0.7, 0.36, 'lowpass', 900, 1, 80, 0.03); desce('sawtooth', 1600, 90, 0.16, 0.12); break;
    // golpes
    case 'chute': desce('sine', 210, 62, 0.13, 0.42); ruido(0.05, 0.22, 'lowpass', 2400); break;
    case 'chicote': ruido(0.12, 0.2, 'bandpass', 900, 2, 5200); ruido(0.05, 0.36, 'highpass', 2800, 1, 6000, 0.11); break;
    case 'lamina': ruido(0.12, 0.16, 'bandpass', 2600, 3, 6400); desce('triangle', 1500, 3100, 0.1, 0.08); break;
    case 'pedrada': desce('sine', 120, 38, 0.3, 0.5); ruido(0.26, 0.34, 'lowpass', 1100, 1, 140); osc(ac, o, 'triangle', 1318, t + 0.02, 0.3, 0.07); break;
    case 'chapada': desce('sine', 150, 55, 0.17, 0.42); ruido(0.09, 0.24, 'lowpass', 1500, 1, 300); break;
    case 'morde': case 'mordida': { const g = id === 'mordida' ? 1.5 : 0.8; ruido(0.05, 0.28 * g, 'bandpass', 1700, 1.5); desce('square', 320, 90, 0.09, 0.12 * g); ruido(0.1, 0.24 * g, 'lowpass', 900, 1, 220, 0.05); if (g > 1) desce('sine', 110, 34, 0.4, 0.5, 0.03); break; }
    case 'metal': osc(ac, o, 'square', 410, t, 0.1, 0.07); osc(ac, o, 'triangle', 930, t + 0.03, 0.16, 0.12); ruido(0.05, 0.14, 'highpass', 2600); break;
    // máquinas
    case 'foguete': ruido(0.5, 0.28, 'bandpass', 380, 0.8, 1500); desce('sawtooth', 85, 260, 0.46, 0.13); break;
    case 'carrega': desce('sawtooth', 110, 920, 0.4, 0.1); desce('sine', 220, 1760, 0.42, 0.1); break;
    case 'laser': treme('sawtooth', 620, 0.36, 0.1, 34, 170); desce('square', 1500, 380, 0.3, 0.06); ruido(0.3, 0.08, 'highpass', 3600); break;
    case 'motor': treme('sawtooth', 92, 0.55, 0.2, 24, 26); treme('square', 184, 0.5, 0.06, 24, 50); ruido(0.4, 0.08, 'lowpass', 700); break;
    case 'pneu': treme('sawtooth', 1180, 0.4, 0.07, 19, 120); ruido(0.4, 0.13, 'bandpass', 2300, 5, 1700); break;
    case 'sonar': osc(ac, o, 'sine', 1046, t, 0.55, 0.16); osc(ac, o, 'sine', 1046, t + 0.22, 0.4, 0.05); break;
    case 'buraco': treme('sine', 58, 0.95, 0.4, 5, 16); treme('sawtooth', 116, 0.9, 0.06, 7, 40); ruido(0.9, 0.14, 'bandpass', 1500, 2, 180); break;
    // bichos
    case 'boi': { const q = osc(ac, o, 'sawtooth', 150, t, 0.8, 0.2, 0.08); q.frequency.setValueCurveAtTime(new Float32Array([132, 168, 176, 170, 150, 118]), t, 0.76); break; }
    case 'galope': [0, 0.07, 0.17, 0.24, 0.34].forEach((q, i) => { desce('sine', 130 - (i % 2) * 24, 52, 0.08, 0.34, q); ruido(0.03, 0.12, 'lowpass', 1600, 1, 500, q); }); break;
    case 'sapo': for (const q of [0, 0.15]) treme('sawtooth', 170, 0.12, 0.16, 38, 46, q); break;
    case 'monstro': { const q = osc(ac, o, 'sawtooth', 80, t, 0.75, 0.26, 0.05); q.frequency.setValueCurveAtTime(new Float32Array([62, 104, 92, 120, 74, 48]), t, 0.7); ruido(0.6, 0.18, 'lowpass', 620, 3, 210); break; }
    case 'tubarao': ruido(0.3, 0.26, 'bandpass', 900, 1, 2600); desce('sine', 120, 300, 0.16, 0.22); ruido(0.06, 0.26, 'bandpass', 1800, 1.4, 1200, 0.13); break;
    // festa e música
    case 'magia': notas('sine', [784, 988, 1175, 1568, 1976], 0.045, 0.26, 0.085); break;
    case 'coral': for (const f of [523, 659, 784, 1047]) treme('triangle', f, 0.75, 0.065, 5.5, f * 0.012); break;
    case 'agudo': treme('sine', 1318, 0.42, 0.13, 7, 34); treme('triangle', 1976, 0.36, 0.05, 7, 50); break;
    case 'batida': for (let i = 0; i < 4; i++) { desce('sine', 150, 46, 0.12, 0.42, i * 0.25); ruido(0.03, 0.12, 'highpass', 6000, 1, 8000, i * 0.25 + 0.125); } [220, 220, 262, 330].forEach((f, i) => osc(ac, o, 'square', f, t + i * 0.25 + 0.125, 0.1, 0.06)); break;
    case 'torcida': ruido(1, 0.2, 'bandpass', 900, 0.7, 1500); for (const [f, at] of [[440, 0], [554, 0.05], [659, 0.1], [494, 0.16]]) treme('sawtooth', f, 0.7, 0.028, 6, 26, at); break;
    case 'assobio': desce('sine', 1300, 2500, 0.16, 0.13); desce('sine', 2500, 1700, 0.18, 0.09, 0.15); break;
    case 'berimbau': for (const [f, at] of [[196, 0], [196, 0.14], [262, 0.3]]) { osc(ac, o, 'sawtooth', f, t + at, 0.3, 0.09); osc(ac, o, 'triangle', f * 2.01, t + at, 0.24, 0.1); ruido(0.05, 0.08, 'highpass', 5200, 1, 5200, at + 0.07); } break;
    case 'tambor': desce('sine', 118, 44, 0.32, 0.55); ruido(0.05, 0.16, 'lowpass', 1300); desce('triangle', 330, 210, 0.07, 0.16, 0.19); break;
    case 'sanfona': for (const [f, at] of [[587, 0], [740, 0.12], [880, 0.24], [740, 0.36], [587, 0.48]]) { osc(ac, o, 'sawtooth', f, t + at, 0.15, 0.055, 0.02); osc(ac, o, 'sawtooth', f * 1.006, t + at, 0.15, 0.045, 0.02); } break;
    case 'rojao': ruido(0.36, 0.34, 'lowpass', 2200, 1, 160); desce('sine', 180, 48, 0.22, 0.4); for (let i = 0; i < 7; i++) ruido(0.025, 0.12, 'highpass', 4200, 1, 6500, 0.13 + i * 0.045); break;
    case 'buzina': for (const at of [0, 0.17]) { const q = osc(ac, o, 'square', 330, t + at, 0.13, 0.11); q.frequency.setValueCurveAtTime(new Float32Array([440, 330, 247]), t + at, 0.12); } break;
    case 'caixinha': notas('sine', [784, 988, 1175, 988, 784, 988, 1319], 0.12, 0.2, 0.09); break;
    case 'guitarra': for (const f of [110, 165, 220]) { const q = osc(ac, o, 'sawtooth', f, t, 0.5, 0.13, 0.005); q.frequency.setValueCurveAtTime(new Float32Array([f, f * 1.122, f * 1.122, f * 1.335, f * 1.26]), t, 0.46); osc(ac, o, 'square', f * 2, t, 0.34, 0.035); } ruido(0.08, 0.1, 'bandpass', 2200, 2); break;
    default: return false;
  }
  return true;
}
