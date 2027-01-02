/** Sons das brincadeiras dos bairros, feitos na hora como todo o resto do jogo. */
type Osc = (ac: AudioContext, o: AudioNode, ty: OscillatorType, f: number, t: number, d: number, g: number) => OscillatorNode;
type Hiss = (ac: AudioContext, o: AudioNode, t: number, d: number, g: number, ty: BiquadFilterType, f: number, q?: number, f2?: number) => void;
export function somFesta(ac: AudioContext, o: AudioNode, t: number, id: string, osc: Osc, hiss: Hiss) {
  const vai = (ty: OscillatorType, a: number, b: number, d: number, g: number, at = 0) => osc(ac, o, ty, a, t + at, d, g).frequency.exponentialRampToValueAtTime(b, t + at + d * 0.92);
  const notas = (ty: OscillatorType, l: [number, number][], d: number, g: number) => l.forEach(([f, at]) => osc(ac, o, ty, f, t + at, d, g));
  const [nome, arg] = id.split(':');
  switch (nome) {
    case 'boing': { const q = osc(ac, o, 'triangle', 170, t, 0.5, 0.4); q.frequency.setValueCurveAtTime(new Float32Array([150, 420, 240, 520, 330, 600, 420]), t, 0.46); vai('sine', 300, 900, 0.3, 0.16); break; }
    case 'canhao': hiss(ac, o, t, 0.7, 0.7, 'lowpass', 1500, 1, 60); vai('sine', 150, 30, 0.5, 0.75); vai('sine', 420, 1500, 0.9, 0.09, 0.1); break;
    case 'palma': hiss(ac, o, t, 0.05, 0.85, 'bandpass', 1500, 0.8, 900); hiss(ac, o, t + 0.012, 0.09, 0.5, 'highpass', 2600, 0.7, 1800); vai('sine', 240, 110, 0.07, 0.3); vai('triangle', 880, 1320, 0.14, 0.13, 0.08); break;
    case 'pouso': hiss(ac, o, t, 0.12, 0.3, 'lowpass', 700, 1, 160); vai('sine', 190, 70, 0.14, 0.4); break;
    case 'pega': vai('triangle', 520, 1040, 0.08, 0.24); vai('triangle', 780, 1560, 0.1, 0.18, 0.06); break;
    case 'tchibum': vai('sine', 520, 130, 0.16, 0.34); hiss(ac, o, t + 0.05, 0.34, 0.34, 'bandpass', 900, 1, 2600); [0.16, 0.24, 0.31].forEach((q, i) => vai('sine', 420 + i * 130, 780 + i * 160, 0.06, 0.14, q)); break;
    case 'lanca': hiss(ac, o, t, 0.24, 0.2, 'bandpass', 700, 1.4, 3200); vai('sine', 700, 180, 0.12, 0.2, 0.3); hiss(ac, o, t + 0.32, 0.14, 0.14, 'bandpass', 1200, 1, 2400); break;
    case 'fisgou': notas('square', [[1320, 0], [1760, 0.08], [1320, 0.16], [1760, 0.24]], 0.07, 0.09); break;
    case 'batata': vai('sawtooth', 700, 1500, 0.09, 0.09); hiss(ac, o, t, 0.2, 0.2, 'highpass', 2600, 1, 5200); vai('triangle', 1200, 500, 0.14, 0.2, 0.08); break;
    case 'campainha': notas('sine', [[1175, 0], [988, 0.2]], 0.5, 0.3); notas('triangle', [[2350, 0], [1976, 0.2]], 0.3, 0.08); break;
    case 'sino': notas('sine', [[1568, 0], [1568, 0.16], [1568, 0.32]], 0.5, 0.24); notas('triangle', [[3136, 0], [3136, 0.16], [3136, 0.32]], 0.2, 0.07); break;
    case 'bip': osc(ac, o, 'square', 620, t, 0.16, 0.12); osc(ac, o, 'sine', 620, t, 0.2, 0.22); break;
    case 'apito': for (const at of [0, 0.16]) { const q = osc(ac, o, 'square', 2100, t + at, at ? 0.5 : 0.12, 0.1); q.frequency.setValueCurveAtTime(new Float32Array([2050, 2250, 2050, 2250, 2050, 2250, 2050]), t + at, at ? 0.46 : 0.1); } hiss(ac, o, t, 0.6, 0.07, 'bandpass', 2200, 4); break;
    case 'gol': hiss(ac, o, t, 1.5, 0.34, 'bandpass', 700, 0.8, 1500); hiss(ac, o, t + 0.15, 1.2, 0.2, 'bandpass', 1500, 1.4, 900); notas('sawtooth', [[523, 0], [659, 0.11], [784, 0.22], [1047, 0.33]], 0.26, 0.08); notas('triangle', [[523, 0], [659, 0.11], [784, 0.22], [1047, 0.33]], 0.34, 0.22); break;
    case 'festao': notas('triangle', [[523, 0], [659, 0.09], [784, 0.18], [1047, 0.27], [784, 0.4], [1047, 0.49], [1319, 0.6]], 0.3, 0.24); notas('square', [[262, 0], [330, 0.18], [392, 0.4], [523, 0.6]], 0.24, 0.07); hiss(ac, o, t + 0.6, 0.8, 0.12, 'highpass', 4200, 1, 7000); break;
    case 'fanfarra': notas('sawtooth', [[392, 0], [392, 0.14], [392, 0.24], [523, 0.34], [659, 0.62], [784, 0.76]], 0.3, 0.1); notas('triangle', [[196, 0], [262, 0.34], [330, 0.62], [392, 0.76]], 0.5, 0.26); break;
    case 'sirene': { const q = osc(ac, o, 'square', 600, t, 1.7, 0.09); q.frequency.setValueCurveAtTime(new Float32Array([600, 950, 600, 950, 600, 950, 600]), t, 1.65); notas('sine', [[1319, 0.2], [1568, 0.5], [1760, 0.8], [2093, 1.1]], 0.3, 0.16); break; }
    case 'prensa': vai('sine', 120, 38, 0.3, 0.7); hiss(ac, o, t, 0.1, 0.4, 'lowpass', 1800, 1, 300); osc(ac, o, 'square', 410, t, 0.14, 0.08); osc(ac, o, 'triangle', 930, t, 0.4, 0.12); hiss(ac, o, t + 0.24, 0.5, 0.13, 'highpass', 3000, 1, 1600); break;
    case 'ploft': vai('sine', 420, 60, 0.26, 0.5); hiss(ac, o, t, 0.24, 0.4, 'lowpass', 1300, 4, 200); { const q = osc(ac, o, 'triangle', 300, t + 0.28, 0.4, 0.2); q.frequency.setValueCurveAtTime(new Float32Array([260, 480, 300, 420, 320]), t + 0.28, 0.36); } break;
    case 'geiser': hiss(ac, o, t, 1.3, 0.55, 'lowpass', 500, 1, 2200); vai('sine', 60, 160, 0.7, 0.4); [0.1, 0.24, 0.36, 0.5, 0.7].forEach((q, i) => vai('sine', 190 + i * 40, 420 + i * 60, 0.09, 0.16, q)); break;
    case 'assombra': { for (const [f, g] of [[440, 0.24], [452, 0.16]] as const) { const q = osc(ac, o, 'sine', f, t, 0.95, g); q.frequency.setValueCurveAtTime(new Float32Array([f * 0.7, f * 1.3, f * 1.1, f * 1.25, f * 0.6, f * 0.45]), t, 0.9); } hiss(ac, o, t, 0.8, 0.09, 'bandpass', 900, 3, 400); break; }
    // Cantiga da Batatona: nove sílabas espalhadas pelo tempo que ela vai ficar de costas.
    case 'cantiga': { const d = (Number(arg) || 25) / 10, l = [392, 392, 440, 392, 330, 294, 523, 587, 659]; l.forEach((f, i) => { const at = (i < 6 ? (i / 6) * 0.6 : 0.62 + (i - 6) * 0.13) * d; osc(ac, o, 'triangle', f, t + at, i < 6 ? 0.22 : 0.16, 0.26); osc(ac, o, 'sine', f * 2, t + at, 0.14, 0.09); }); break; }
    case 'susto': notas('sawtooth', [[185, 0], [196, 0], [277, 0]], 0.42, 0.09); vai('square', 900, 220, 0.2, 0.08); hiss(ac, o, t, 0.12, 0.3, 'bandpass', 1800, 1, 500); break;
    case 'cocorico': { for (const [a, at, d] of [[620, 0, 0.1], [720, 0.12, 0.1], [900, 0.24, 0.34]] as const) { const q = osc(ac, o, 'sawtooth', a, t + at, d, 0.09); q.frequency.setValueCurveAtTime(new Float32Array([a * 0.8, a * 1.25, a * 1.1, a * 0.7]), t + at, d * 0.94); } hiss(ac, o, t + 0.05, 0.3, 0.12, 'highpass', 3000, 1, 5200); break; }
    case 'cava': for (const at of [0, 0.38, 0.76]) { hiss(ac, o, t + at, 0.16, 0.34, 'bandpass', 1500, 1, 500); vai('sine', 170, 80, 0.1, 0.26, at); } break;
    case 'minhoca': { const q = osc(ac, o, 'triangle', 300, t, 0.6, 0.22); q.frequency.setValueCurveAtTime(new Float32Array([260, 400, 250, 360, 200, 280, 130]), t, 0.56); break; }
    // Chamada de acontecimento: sininho de atenção e fanfarra curta.
    case 'chamada': notas('sine', [[1047, 0], [1319, 0.1], [1568, 0.2]], 0.4, 0.2); notas('sawtooth', [[523, 0.42], [523, 0.56], [659, 0.7], [784, 0.84], [1047, 1.06]], 0.24, 0.08); notas('triangle', [[262, 0.42], [330, 0.7], [392, 0.84], [523, 1.06]], 0.42, 0.24); hiss(ac, o, t + 1.06, 0.7, 0.1, 'highpass', 4000, 1, 7000); break;
    default: return false;
  }
  return true;
}
