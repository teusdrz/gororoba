/**
 * Trilha e efeitos 100% originais, sintetizados na hora: nada de arquivo para licenciar.
 * O tema é um baião: sanfona, pífano, zabumba e triângulo, em ré mixolídio.
 *
 * A trilha é viva. Cada instrumento tem uma faixa de perigo (`from` a `to`) em que entra devagar,
 * o andamento acelera com a tensão, a troca de música espera a virada do compasso e a pouca vida
 * abafa tudo e deixa só o coração batendo.
 */
import { somPoder } from './poderes';
import { somFesta } from './festas';

type AC = AudioContext | OfflineAudioContext;
const NOTE: Record<string, number> = { c: 0, 'c#': 1, d: 2, 'd#': 3, e: 4, f: 5, 'f#': 6, g: 7, 'g#': 8, a: 9, 'a#': 10, b: 11 };
const hz = (n: string) => { const m = /^([a-g]#?)(\d)$/.exec(n)!; return 440 * 2 ** ((NOTE[m[1]] + (+m[2] + 1) * 12 - 69) / 12); };
const seq = (s: string) => s.trim().split(/[\s|]+/);

interface Track { inst: Inst; notes: string[]; gain: number; oct?: number; from: number; to: number }
/** `bpm` calmo e `fast` no auge. */
interface Song { bpm: number; fast: number; tracks: Track[]; len: number }
type Inst = 'sanfona' | 'pife' | 'pluck' | 'bass' | 'bell' | 'zab' | 'slap' | 'tri' | 'stab' | 'kick' | 'snare' | 'fuzz';

// Refrão principal: quatro notas que grudam, pergunta e resposta.
const HOOK = `a4 - a4 b4 - a4 f#4 - a4 - - f#4 - e4 d4 - | e4 - e4 f#4 - e4 c4 - d4 - - - - - . . | a4 - a4 b4 - a4 f#4 - a4 - - f#4 - e4 d4 - | e4 - f#4 a4 - c5 b4 - a4 - - - - - d5 - |
 d5 - d5 c5 - b4 a4 - b4 - - a4 - f#4 a4 - | b4 - b4 a4 - f#4 e4 - f#4 - - - - - a4 - | d5 - d5 c5 - b4 a4 - g4 - a4 b4 - g4 e4 - | d4 - f#4 a4 - f#4 e4 - d4 - - - . . . .`;
const VERSE = `. . d4 - f#4 - a4 - - - g4 f#4 - - e4 - | f#4 - - - d4 - - - . . . . a4 - b4 - | c5 - - - b4 - a4 - - - g4 - f#4 - g4 - | a4 - - - - - - - . . . . . . . . |
 . . b4 - a4 - g4 - - - f#4 g4 - - a4 - | f#4 - - - e4 - d4 - . . . . d4 - e4 - | g4 - - - f#4 - e4 - - - c4 - e4 - g4 - | a4 - - - c5 - b4 - a4 - - - a4 - - -`;
const rep = (s: string, n: number) => Array(n).fill(s).join(' ');
const bassLine = (roots: string[]) => roots.map((r) => { const [a, b] = r.split('/'); return `${a} - - ${a} . . ${b ?? a} . ${a} - - ${a} . . ${b ?? a} .`; }).join(' ');
const chordHits = (cs: string[]) => cs.map((c) => `. . ${c} . . . ${c} . . . ${c} . . . ${c} .`).join(' ');
const D = 'd4+f#4+a4', G = 'd4+g4+b4', A = 'c#4+e4+a4', Cc = 'c4+e4+g4', Bm = 'd4+f#4+b4', Dm = 'd4+f4+a4', F = 'c4+f4+a4';
const ZAB = 'x - - x - - . . x - - x - - . .', SLP = '. . . . . . x . . . . . x . x .', TRI = 'o . x o o . x o o . x o o . x o';

/** Faixa: instrumento, notas, volume, oitava e em que tensão ela entra (0 a 1). Sem intervalo, toca sempre. */
const song = (bpm: number, fast: number, tracks: [Inst, string, number, number?, number?, number?][]): Song => { const t = tracks.map(([inst, s, gain, oct, from, to]) => ({ inst, notes: seq(s), gain, oct, from: from ?? -1, to: to ?? 0 })); return { bpm, fast, tracks: t, len: Math.max(...t.map((q) => q.notes.length)) }; };
const REST8 = rep('. . . . . . . . . . . . . . . .', 8);

export const songs = {
  tema: song(120, 120, [
    ['sanfona', `${HOOK} ${HOOK}`, 0.2], ['pife', `${REST8} ${HOOK}`, 0.1, 1], ['pluck', chordHits([D, Cc, D, A, G, D, G, D, D, Cc, D, A, G, D, G, D]), 0.13],
    ['bass', bassLine(['d2/a2', 'c2/g2', 'd2/a2', 'a1/e2', 'g1/d2', 'd2/a2', 'g1/a1', 'd2/a2']), 0.34], ['zab', rep(ZAB, 8), 0.7], ['slap', rep(SLP, 8), 0.2], ['tri', rep(TRI, 8), 0.05]]),
  // Passeio: começa só com viola, baixo e triângulo; sanfona e zabumba chegam junto com os zumbis.
  aventura: song(104, 124, [
    ['pluck', `${VERSE} ${REST8} ${VERSE} ${REST8}`, 0.24, 0], ['bell', `${REST8} ${VERSE} ${REST8} ${VERSE}`, 0.09, 0], ['pife', `${REST8} ${REST8} ${VERSE} ${HOOK}`, 0.07, 1],
    ['bass', bassLine(['d2/a2', 'b1/f#2', 'c2/g2', 'a1/e2', 'g1/d2', 'd2/a2', 'c2/g2', 'a1/e2', 'd2/a2', 'c2/g2', 'd2/a2', 'a1/e2', 'g1/d2', 'd2/a2', 'g1/a1', 'd2/a2']), 0.27], ['tri', rep(TRI, 8), 0.028],
    ['zab', rep(ZAB, 8), 0.5, 0, 0.06, 0.24], ['stab', chordHits([D, Bm, Cc, A, G, D, Cc, A, D, Cc, D, A, G, D, G, D]), 0.075, 0, 0.12, 0.32], ['slap', rep(SLP, 8), 0.15, 0, 0.14, 0.34], ['sanfona', `${REST8} ${HOOK} ${REST8} ${HOOK}`, 0.16, 0, 0.1, 0.36],
    ['kick', rep('x . . . x . . . x . . . x . . .', 8), 0.45, 0, 0.36, 0.6], ['fuzz', ['d2', 'b1', 'c2', 'a1', 'g1', 'd2', 'c2', 'a1', 'd2', 'c2', 'd2', 'a1', 'g1', 'd2', 'g1', 'd2'].map((n) => `${n} . ${n} . ${n} ${n} . ${n} . ${n} . ${n} ${n} . ${n} .`).join(' '), 0.1, 0, 0.4, 0.62]]),
  // Briga: base de tambor e baixo; o solo da sanfona só abre quando a coisa aperta de verdade.
  luta: song(140, 160, [
    ['fuzz', rep('d2 . d2 . d2 d2 . d2 . d2 . c2 d2 . f2 .', 4) + ' ' + rep('f2 . f2 . f2 f2 . f2 . f2 . e2 f2 . g2 .', 2) + ' a#1 . a#1 . a#1 a#1 . a#1 . a#1 . a#1 a#1 . c2 . a1 . a1 . a1 a1 . a1 . a1 . a1 a1 . c#2 .', 0.2], ['kick', rep('x . . x . . x . x . . x . . x .', 8), 0.75], ['snare', rep('. . . . x . . . . . . . x . . x', 8), 0.28],
    ['stab', chordHits([Dm, Cc, Dm, Dm, F, Dm, 'd4+f4+a#4', A]), 0.09], ['tri', rep('o x o x', 32), 0.04, 0, 0.35, 0.6],
    ['sanfona', `d5 . d5 . c5 d5 . a4 . a4 c5 . d5 . f5 . | e5 . d5 . c5 . a4 . c5 - - - . . . . | d5 . d5 . c5 d5 . a4 . a4 c5 . d5 . f5 . | g5 . f5 . d5 . c5 . d5 - - - . . . . | f5 . f5 . e5 f5 . c5 . c5 e5 . f5 . g5 . | a5 . g5 . f5 . e5 . d5 - - - . . . . | a#4 . d5 . f5 . d5 . a#4 . d5 . g5 . f5 . | e5 . c#5 . a4 . c#5 . e5 - - - a4 - c#5 -`, 0.16, 0, 0.42, 0.62],
    ['pife', `${rep('d5 . a4 . f4 . a4 . d5 . a4 . f4 . a4 .', 4)} ${rep('f5 . c5 . a4 . c5 . f5 . c5 . a4 . c5 .', 2)} a#4 . f5 . d5 . f5 . a#4 . f5 . d5 . f5 . e5 . c#5 . a4 . c#5 . e5 . c#5 . a4 . c#5 .`, 0.07, 1, 0.7, 0.9]]),
  // Chefão: mais grave e pesada, com o ré brigando com o mi bemol.
  chefe: song(128, 146, [
    ['fuzz', `d2 . d2 d#2 . d2 . f2 . d2 d#2 . d2 . c2 . | d2 . d2 d#2 . d2 . g#2 . g2 f2 . d#2 . d2 . | d2 . d2 d#2 . d2 . f2 . d2 d#2 . d2 . c2 . | a#1 . a#1 c2 . a#1 . d2 . c2 a#1 . a1 . c#2 . | f2 . f2 g2 . f2 . g#2 . f2 g2 . f2 . d#2 . | d2 . d2 d#2 . d2 . f2 . d2 d#2 . d2 . c2 . | a#1 . a#1 c2 . d2 . d#2 . d2 c2 . a#1 . g1 . | a1 . a1 a1 . a1 . a#1 . a#1 a#1 . c#2 . e2 .`, 0.24],
    ['kick', rep('x . x . . . x . x . x . . x . .', 8), 0.7], ['snare', rep('. . . . x . . . . . . . x . x x', 8), 0.32], ['zab', rep('x - - - x - - - x - - - x - x -', 8), 0.4],
    ['sanfona', `d3+a3+d4 - - - - - - - d#3+a#3+d#4 - - - - - - - | d3+a3+d4 - - - - - f3+c4+f4 - - - d#3+a#3+d#4 - - - . . | d4+f4+a4 - - - - - - - d#4+g4+a#4 - - - - - - - | a#3+d4+f4 - - - - - a3+c#4+e4 - - - - - - - . . | f4+g#4+c5 - - - - - - - d#4+g4+a#4 - - - - - - - | d4+f4+a4 - - - - - - - a4 - g4 - f4 - d#4 - | a#3+d4+f4 - - - - - - - g3+a#3+d4 - - - - - - - | a3+c#4+e4 - - - - - - - a3+c#4+g4 - - - - - - -`, 0.1],
    ['bell', `. . . . a5 . g#5 . a5 . . . . . . . | . . . . a5 . g#5 . f5 . . . d5 . . . | . . . . a5 . g#5 . a5 . . . c6 . . . | a#5 . a5 . f5 . d5 . c#5 . . . . . . . | . . . . c6 . b5 . c6 . . . . . . . | . . . . a5 . g#5 . a5 . f5 . d5 . . . | a#5 . a5 . g5 . f5 . d#5 . d5 . c5 . a#4 . | a4 . c#5 . e5 . g5 . a#5 . g5 . e5 . c#5 .`, 0.12, 0, 0.2, 0.5],
    ['stab', rep('d5 . d#5 . d5 . d#5 . d5 . d#5 . d5 . d#5 .', 8), 0.045, 0, 0.55, 0.85]]),
  noite: song(84, 104, [
    ['bell', `a4 - - - - - d5 - - - c5 - a4 - - - | g4 - - - - - a4 - - - - - . . . . | f4 - - - - - a4 - - - c5 - d5 - - - | c5 - - - a4 - - - g4 - - - - - . . | a4 - - - - - d5 - - - e5 - f5 - - - | e5 - - - c5 - - - a4 - - - . . . . | a#4 - - - a4 - g4 - - - f4 - e4 - - - | d4 - - - - - - - . . . . . . . .`, 0.17],
    ['pluck', [Dm, Cc, 'c4+f4+a4', Cc, Dm, F, 'd4+g4+a#4', Dm].map((c) => { const [x, y, z] = c.split('+'); return `${x} . ${y} . ${z} . ${y} . ${x} . ${y} . ${z} . ${y} .`; }).join(' '), 0.1], ['bass', ['d2', 'c2', 'f2', 'c2', 'd2', 'f2', 'g1', 'd2'].map((n) => `${n} - - - - - - - . . ${n} - - - . .`).join(' '), 0.26], ['tri', rep('. . o . . . x .', 16), 0.03],
    ['zab', rep('x - - x - - . . x - - x - - . .', 8), 0.4, 0, 0.06, 0.26], ['slap', rep(SLP, 8), 0.11, 0, 0.18, 0.4], ['stab', chordHits([Dm, Cc, F, Cc, Dm, F, 'd4+g4+a#4', Dm]), 0.06, 0, 0.24, 0.46], ['kick', rep('x . . . x . . . x . . . x . . .', 8), 0.42, 0, 0.38, 0.6], ['fuzz', ['d2', 'c2', 'f2', 'c2', 'd2', 'f2', 'g1', 'd2'].map((n) => `${n} . ${n} . ${n} ${n} . ${n} . ${n} . ${n} ${n} . ${n} .`).join(' '), 0.1, 0, 0.42, 0.62]]),
  castelo: song(78, 88, [
    ['bass', bassLine(['d2/a2', 'a1/e2', 'd2/a2', 'c2/g2', 'a1/e2', 'd2/a2', 'c2/g2', 'd2/a2']), 0.23],
    ['bell', `${rep('d4 - - - a4 - - - f4 - - - a4 - - -', 4)} ${rep('c4 - - - g4 - - - e4 - - - g4 - - -', 4)}`, 0.075],
    ['pluck', chordHits([Dm, Dm, Cc, Dm, F, Cc, Dm, Dm]), 0.07],
    ['tri', rep('. . . . o . . . . . . . o . . .', 8), 0.018],
  ]),
  montanhas: song(92, 102, [
    ['bass', bassLine(['g1/d2', 'd2/a2', 'c2/g2', 'd2/a2', 'g1/d2', 'a1/e2', 'd2/a2', 'g1/d2']), 0.21],
    ['pluck', `${rep('g3 - d4 - b3 - d4 - g3 - d4 - b3 - d4 -', 4)} ${rep('d4 - a4 - f#4 - a4 - d4 - a4 - f#4 - a4 -', 4)}`, 0.10],
    ['bell', `${rep('. . d4 . . . a4 . . . b4 . . . a4 .', 4)} ${rep('. . g4 . . . d4 . . . e4 . . . d4 .', 4)}`, 0.065],
    ['tri', rep('o . . . . . o .', 16), 0.025],
  ]),
};
export type SongId = keyof typeof songs;

let noiseBuf: AudioBuffer | null = null;
function noise(ac: AC) { if (!noiseBuf || noiseBuf.sampleRate !== ac.sampleRate) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return noiseBuf; }
function osc(ac: AC, out: AudioNode, type: OscillatorType, f: number, t: number, dur: number, g: number, a = 0.005, end = 0.0001, det = 0) {
  const o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = det;
  v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(g, t + a); v.gain.exponentialRampToValueAtTime(end, t + dur); o.connect(v).connect(out); o.start(t); o.stop(t + dur + 0.03); return o;
}
function hiss(ac: AC, out: AudioNode, t: number, dur: number, g: number, type: BiquadFilterType, f: number, q = 1, f2 = f) {
  const s = ac.createBufferSource(); s.buffer = noise(ac); s.loop = true; const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + dur); fl.Q.value = q;
  const v = ac.createGain(); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(fl).connect(v).connect(out); s.start(t, Math.random() * 0.7); s.stop(t + dur + 0.02);
}

function play(ac: AC, out: AudioNode, inst: Inst, tok: string, t: number, dur: number, g: number, oct: number) {
  if (inst === 'zab') { const o = osc(ac, out, 'sine', 105, t, 0.3, g); o.frequency.exponentialRampToValueAtTime(46, t + 0.13); hiss(ac, out, t, 0.02, g * 0.25, 'lowpass', 900); return; }
  if (inst === 'kick') { const o = osc(ac, out, 'sine', 160, t, 0.2, g); o.frequency.exponentialRampToValueAtTime(44, t + 0.09); return; }
  if (inst === 'slap') { hiss(ac, out, t, 0.055, g, 'bandpass', 2300, 1.4); return; }
  if (inst === 'snare') { hiss(ac, out, t, 0.14, g, 'highpass', 1500); osc(ac, out, 'triangle', 210, t, 0.09, g * 0.7); return; }
  if (inst === 'tri') { const open = tok === 'x'; osc(ac, out, 'triangle', 1800, t, open ? 0.16 : 0.035, g * (open ? 1 : 0.55)); osc(ac, out, 'triangle', 2700, t, open ? 0.12 : 0.03, g * 0.45); return; }
  for (const n of tok.split('+')) {
    const f = hz(n) * 2 ** (oct - (inst === 'pife' ? 1 : 0));
    if (inst === 'sanfona') { const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = Math.min(4200, f * 3); fl.Q.value = 0.7; const v = ac.createGain(), d = Math.max(0.09, dur * 0.94); v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(g, t + 0.028); v.gain.setValueAtTime(g * 0.88, t + d * 0.7); v.gain.linearRampToValueAtTime(0.0001, t + d); fl.connect(v).connect(out); for (const [ty, de, k] of [['triangle', -7, 0.48], ['triangle', 7, 0.48], ['sawtooth', 0, 0.15]] as const) { const o = ac.createOscillator(), q = ac.createGain(); o.type = ty; o.frequency.value = f; o.detune.value = de; q.gain.value = k; o.connect(q).connect(fl); o.start(t); o.stop(t + d + 0.02); } }
    else if (inst === 'pife') { const d = Math.max(0.1, dur * 0.95), o = osc(ac, out, 'sine', f, t, d, g, 0.03, g * 0.25); const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 6; lg.gain.value = f * 0.009; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + d); osc(ac, out, 'triangle', f * 2, t, d * 0.7, g * 0.14); hiss(ac, out, t, 0.05, g * 0.12, 'bandpass', f * 2, 3); }
    else if (inst === 'pluck') { osc(ac, out, 'triangle', f, t, Math.max(0.22, dur * 1.1), g, 0.003); osc(ac, out, 'triangle', f * 2, t, 0.09, g * 0.1, 0.002); }
    else if (inst === 'stab') { const sf = ac.createBiquadFilter(); sf.type = 'lowpass'; sf.frequency.value = Math.min(3600, f * 4); sf.Q.value = 0.5; sf.connect(out); osc(ac, sf, 'square', f, t, 0.1, g, 0.004); osc(ac, sf, 'triangle', f, t, 0.12, g * 0.3, 0.005); }
    else if (inst === 'bell') { osc(ac, out, 'sine', f, t, dur * 1.5 + 0.4, g, 0.006); osc(ac, out, 'sine', f * 3.01, t, 0.5, g * 0.2, 0.002); osc(ac, out, 'triangle', f / 2, t, dur, g * 0.3, 0.03); }
    else if (inst === 'bass') { osc(ac, out, 'triangle', f, t, Math.max(0.17, dur), g, 0.006); osc(ac, out, 'square', f, t, 0.08, g * 0.13); }
    else if (inst === 'fuzz') { const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(900, t); fl.frequency.exponentialRampToValueAtTime(220, t + 0.14); fl.Q.value = 1.2; fl.connect(out); osc(ac, fl, 'sawtooth', f, t, 0.16, g * 0.8); osc(ac, fl, 'triangle', f, t, 0.16, g * 0.5); }
  }
}

const ramp = (tr: Track, k: number) => { if (tr.from < 0) return 1; const x = Math.max(0, Math.min(1, (k - tr.from) / (tr.to - tr.from))); return x * x * (3 - 2 * x); };
/** Agenda um passo (semicolcheia). `level` é a tensão de 0 a 1: decide quem toca e o andamento. */
export function step(ac: AC, out: AudioNode, id: SongId, i: number, t: number, level = 1) {
  const s = songs[id], q = 15 / (s.bpm + (s.fast - s.bpm) * level);
  for (const tr of s.tracks) { const n = tr.notes.length, k = i % n, tok = tr.notes[k]; if (tok === '.' || tok === '-') continue; const g = tr.gain * ramp(tr, level); if (g < 0.004) continue; let d = 1; while (d < 16 && tr.notes[(k + d) % n] === '-') d++; play(ac, out, tr.inst, tok, t + (i % 2 ? q * 0.07 : 0), d * q, g, tr.oct ?? 0); }
  return q;
}
/** Virada antes de trocar de música: rufo subindo para a briga, arpejo de alívio na volta. */
export function fill(ac: AC, out: AudioNode, to: SongId, t: number, dur: number) {
  if (to === 'luta' || to === 'chefe') { const n = to === 'chefe' ? 12 : 8; for (let i = 0; i < n; i++) { const at = t + (dur * i) / n; hiss(ac, out, at, 0.07, 0.06 + (0.16 * i) / n, 'bandpass', 1000, 1.2, 2000); osc(ac, out, 'triangle', 180 + i * 9, at, 0.07, 0.06 + (0.12 * i) / n); } hiss(ac, out, t, dur, 0.08, 'bandpass', 400, 1.5, 3000); osc(ac, out, 'sine', 120, t + dur, 0.5, 0.55).frequency.exponentialRampToValueAtTime(34, t + dur + 0.4); if (to === 'chefe') for (const f of [73.4, 77.8, 146.8]) osc(ac, out, 'triangle', f, t + dur, 1.3, 0.09, 0.02); }
  else ['d4', 'f#4', 'a4', 'd5', 'f#5', 'a5'].forEach((n, i) => osc(ac, out, 'triangle', hz(n), t + (dur * i) / 7, 0.5, 0.12 - i * 0.01, 0.01));
}

export interface Mood { tense: number; hp: number; boss: boolean; down: boolean; night: number; region?: number }
class Sound {
  private ac: AudioContext | null = null; private music!: GainNode; private fx!: GainNode; private wet!: BiquadFilterNode; private calma!: GainNode; private bus: GainNode | null = null; private song: SongId | null = null; private want: SongId = 'tema'; private i = 0; private next = 0; private filled = false;
  private level = 0; private goal = 0; private danger = 0; private down = false; private pulse = 0; private hold = 0; private fight = false; private playing = false;
  musicVol = 0.7; fxVol = 0.9; private last: Record<string, number> = {};
  constructor() { try { const s = JSON.parse(localStorage.getItem('gororoba.som') ?? '{}') as { m?: number; f?: number }; this.musicVol = s.m ?? 0.7; this.fxVol = s.f ?? 0.9; } catch { /* padrão */ } }
  /** Precisa ser chamado dentro de um toque: regra dos navegadores e do iOS. */
  unlock() {
    if (this.ac) { if (this.ac.state !== 'running') void this.ac.resume(); return; }
    const A = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; if (!A) return;
    const ac = (this.ac = new A()); const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.connect(ac.destination);
    this.music = ac.createGain(); this.fx = ac.createGain(); this.wet = ac.createBiquadFilter(); this.wet.type = 'lowpass'; this.wet.frequency.value = 11000; this.wet.Q.value = 0.6; this.wet.connect(this.music); this.calma = ac.createGain(); this.music.connect(this.calma); this.calma.connect(comp); this.fx.connect(comp); this.volumes(this.musicVol, this.fxVol); window.setInterval(() => this.pump(), 60);
  }
  volumes(m: number, f: number) { this.musicVol = m; this.fxVol = f; if (this.ac) { this.music.gain.value = m * 0.95; this.fx.gain.value = f; } try { localStorage.setItem('gororoba.som', JSON.stringify({ m, f })); } catch { /* sem armazenamento */ } }
  /** Música fixa das telas (abertura e casa). */
  playSong(id: SongId) { this.want = id; this.playing = false; this.goal = 1; this.danger = 0; this.down = false; this.fight = false; }
  /** Chamado a cada quadro da partida. */
  mood(m: Mood) {
    const now = performance.now(); if (!this.playing) { this.playing = true; this.level = 0; }
    // Entra na briga rápido, sai devagar: não fica trocando de música a cada zumbi.
    if (m.tense > 0.52 || m.boss) { this.fight = true; this.hold = now + 3800; } else if (this.fight && m.tense < 0.3 && now > this.hold) this.fight = false; else if (m.tense >= 0.3) this.hold = Math.max(this.hold, now + 1500);
    this.want = m.boss ? 'chefe' : this.fight ? 'luta' : m.region === 8 ? 'castelo' : m.region === 9 ? 'montanhas' : m.night > 0.5 ? 'noite' : 'aventura'; this.goal = this.fight ? Math.max(0, Math.min(1, (m.tense - 0.3) / 0.6)) : m.tense; this.down = m.down; this.danger = m.down ? 1 : Math.max(0, Math.min(1, (0.36 - m.hp) / 0.26));
  }
  /** Para a conversa por voz usar a mesma saída de som do jogo. */
  get contexto() { return this.ac; }
  /** Alguém está falando: a música abaixa e volta sozinha quando a pessoa para. */
  abaixa() { if (!this.ac) return; const g = this.calma.gain, t = this.ac.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(0.38, t, 0.08); g.setTargetAtTime(1, t + 0.7, 0.5); }
  suspend(off: boolean) { if (this.ac) void (off ? this.ac.suspend() : this.ac.resume()); }
  /** Para os testes: o que está tocando agora. */
  get now() { return { song: this.song, level: this.level, danger: this.danger, cut: this.ac ? this.wet.frequency.value : 0 }; }
  private pump() {
    const ac = this.ac!; if (ac.state !== 'running') return; const t = ac.currentTime; this.level += (this.goal - this.level) * (this.goal > this.level ? 0.07 : 0.025);
    // Pouca vida: som abafado e coração. Caiu: quase só o coração.
    this.wet.frequency.setTargetAtTime(this.down ? 420 : 11000 * Math.pow(0.055, this.danger), t, 0.25); if (this.danger > 0.02) { if (this.pulse < t) this.pulse = t + 0.02; if (this.pulse < t + 0.2) { const p = this.pulse, g = 0.35 + 0.4 * this.danger; for (const [d, k] of [[0, 1], [0.17, 0.7]]) osc(ac, this.music, 'sine', 74, p + d, 0.22, g * k, 0.008).frequency.exponentialRampToValueAtTime(38, p + d + 0.16); this.pulse += this.down ? 1.15 : 1 - 0.4 * this.danger; } }
    if (this.next < t - 0.3) this.next = t + 0.05;
    while (this.next < t + 0.22) {
      if (this.want !== this.song) { // espera a virada do compasso; nas telas troca na hora
        const quick = !this.song || !this.playing || this.song === 'tema'; const left = 16 - (this.i % 16); if (!quick && !this.filled && left <= 8) { this.filled = true; const q = 15 / (songs[this.song!].bpm + (songs[this.song!].fast - songs[this.song!].bpm) * this.level); fill(ac, this.wet, this.want, this.next, q * left); }
        if (quick || this.i % 16 === 0) { const old = this.bus; if (old) { old.gain.cancelScheduledValues(this.next); old.gain.setTargetAtTime(0, this.next, quick ? 0.25 : 0.07); setTimeout(() => old.disconnect(), 1800); } this.bus = ac.createGain(); this.bus.gain.setValueAtTime(quick ? 0.0001 : 0.8, this.next); this.bus.gain.linearRampToValueAtTime(1, this.next + 0.35); this.bus.connect(this.wet); this.song = this.want; this.i = 0; this.filled = false; }
      } else this.filled = false;
      this.next += step(ac, this.bus!, this.song!, this.i++, this.next, this.level); if (this.i >= songs[this.song!].len) this.i = 0;
    }
  }
  /** Som de poder: `v` de 0 a 1 conforme a distância. Usa os sons próprios e, se não houver, os do jogo. */
  poder(id: string, v = 1) {
    const ac = this.ac; if (!ac || ac.state !== 'running' || this.fxVol === 0) return; const t = ac.currentTime + 0.001, chave = `p:${id}`; if (t - (this.last[chave] ?? -1) < 0.09) return; this.last[chave] = t;
    const g = ac.createGain(); g.gain.value = Math.max(0, Math.min(1, v)); g.connect(this.fx); if (somPoder(ac, g, t, id, osc, hiss)) setTimeout(() => g.disconnect(), 2600); else { g.disconnect(); if (v > 0.4) this.sfx(id); }
  }
  /** Som de brincadeira de bairro, mais baixo para quem está longe. */
  festa(id: string, v = 1) {
    const ac = this.ac; if (!ac || ac.state !== 'running' || this.fxVol === 0 || v < 0.03) return; const t = ac.currentTime + 0.001, chave = `f:${id}`; if (t - (this.last[chave] ?? -1) < 0.07) return; this.last[chave] = t;
    const g = ac.createGain(); g.gain.value = Math.min(1, v); g.connect(this.fx); somFesta(ac, g, t, id, osc, hiss); setTimeout(() => g.disconnect(), 4600);
  }
  sfx(id: string, k = 0) {
    const ac = this.ac; if (!ac || ac.state !== 'running' || this.fxVol === 0) return; const t = ac.currentTime + 0.001, o = this.fx; if (t - (this.last[id] ?? -1) < 0.045) return; this.last[id] = t;
    const slide = (ty: OscillatorType, a: number, b: number, d: number, g: number, at = 0) => osc(ac, o, ty, a, t + at, d, g).frequency.exponentialRampToValueAtTime(b, t + at + d * 0.9);
    switch (id) {
      case 'tap': slide('sine', 500, 760, 0.06, 0.18); break;
      case 'click': slide('triangle', 340, 620, 0.07, 0.35); hiss(ac, o, t, 0.02, 0.1, 'highpass', 3000); break;
      case 'swing': hiss(ac, o, t, 0.11, 0.17, 'bandpass', 900, 1.2, 2600); break;
      case 'shoot': slide('square', 720, 170, 0.09, 0.09); break;
      case 'hit': slide('triangle', 260, 90, 0.09, 0.32); hiss(ac, o, t, 0.05, 0.22, 'lowpass', 2600); break;
      case 'zombie-hit': { // cartoon bonk + squelch
        const p = 340 + (k % 4) * 30; slide('sine', p, p * 1.6, 0.06, 0.28); slide('sine', p * 1.6, p * 0.5, 0.1, 0.18, 0.06);
        hiss(ac, o, t + 0.02, 0.08, 0.2, 'lowpass', 1200, 3, 300); // squelch
        osc(ac, o, 'triangle', 180, t, 0.07, 0.12); break; }
      case 'zombie-die': { // cartoon deflate + splat + comic descending slide
        const base = 520 + (k % 3) * 40;
        const q = osc(ac, o, 'sine', base, t, 0.45, 0.22); q.frequency.setValueCurveAtTime(new Float32Array([base, base * 1.2, base * 0.6, base * 0.3, 80]), t, 0.42); // whimsical slide
        slide('triangle', base * 0.7, 60, 0.3, 0.14, 0.08); // body thud
        hiss(ac, o, t + 0.05, 0.12, 0.22, 'lowpass', 1800, 4, 200); // wet splat
        osc(ac, o, 'sine', 90, t + 0.3, 0.2, 0.18); // comic thump on ground
        slide('triangle', 1200, 400, 0.08, 0.06, 0.02); // little pop accent
        break; }
      case 'head': slide('triangle', 1180, 1500, 0.15, 0.24); osc(ac, o, 'sine', 2360, t, 0.28, 0.12); slide('sine', 300, 110, 0.1, 0.35); break;
      case 'clang': osc(ac, o, 'square', 620, t, 0.16, 0.09); osc(ac, o, 'triangle', 1370, t, 0.32, 0.16); osc(ac, o, 'sine', 2210, t, 0.4, 0.08); hiss(ac, o, t, 0.03, 0.2, 'highpass', 3200); break;
      case 'splat': hiss(ac, o, t, 0.17, 0.34, 'lowpass', 1500, 4, 220); slide('sine', 210, 60, 0.15, 0.32); break;
      case 'coin': { const f = 988 * 2 ** ((k % 6) / 12); osc(ac, o, 'square', f, t, 0.06, 0.07); osc(ac, o, 'square', f * 1.335, t + 0.055, 0.16, 0.07); break; }
      case 'part': slide('triangle', 420, 840, 0.09, 0.22); slide('triangle', 630, 1260, 0.1, 0.18, 0.07); break;
      case 'food': [523, 659, 784].forEach((f, i) => osc(ac, o, 'triangle', f, t + i * 0.06, 0.14, 0.2)); break;
      case 'chest': hiss(ac, o, t, 0.08, 0.2, 'bandpass', 700, 2); slide('square', 200, 520, 0.14, 0.1, 0.05); break;
      case 'dash': hiss(ac, o, t, 0.2, 0.26, 'bandpass', 500, 1, 3200); break;
      case 'dodge': slide('sine', 900, 1800, 0.12, 0.2); break;
      case 'ouch': slide('sawtooth', 330, 120, 0.17, 0.2); break;
      case 'down': [392, 330, 262, 196].forEach((f, i) => osc(ac, o, 'triangle', f, t + i * 0.13, 0.22, 0.28)); break;
      case 'revive': [392, 523, 659, 784].forEach((f, i) => osc(ac, o, 'triangle', f, t + i * 0.07, 0.2, 0.24)); break;
      case 'boom': hiss(ac, o, t, 0.42, 0.55, 'lowpass', 1300, 1, 70); slide('sine', 140, 34, 0.36, 0.6); break;
      case 'zap': slide('sawtooth', 1900, 240, 0.11, 0.11); break;
      case 'power': slide('sawtooth', 130, 620, 0.26, 0.17); hiss(ac, o, t, 0.28, 0.2, 'bandpass', 600, 1, 2400); break;
      case 'burp': { const q = osc(ac, o, 'sawtooth', 105, t, 0.5, 0.36); q.frequency.setValueCurveAtTime(new Float32Array([110, 74, 132, 82, 118, 60]), t, 0.48); break; }
      case 'level': [523, 659, 784, 1047, 1319].forEach((f, i) => { osc(ac, o, 'square', f, t + i * 0.08, 0.2, 0.09); osc(ac, o, 'triangle', f / 2, t + i * 0.08, 0.24, 0.2); }); break;
      case 'mission': [[587, 0], [740, 0.1], [880, 0.2], [740, 0.32], [1175, 0.42]].forEach(([f, q]) => { osc(ac, o, 'sawtooth', f, t + q, 0.2, 0.08); osc(ac, o, 'triangle', f, t + q, 0.3, 0.24); }); break;
      case 'craft': [0, 0.12, 0.24].forEach((q) => { hiss(ac, o, t + q, 0.05, 0.3, 'bandpass', 2600, 3); slide('square', 700, 520, 0.05, 0.09, q); }); [784, 1175].forEach((f, i) => osc(ac, o, 'triangle', f, t + 0.38 + i * 0.09, 0.25, 0.26)); break;
      case 'no': slide('square', 220, 160, 0.13, 0.11); slide('square', 180, 120, 0.15, 0.11, 0.1); break;
      case 'horde': [0, 0.26, 0.52].forEach((q) => slide('sawtooth', 220, 440, 0.22, 0.14, q)); break;
      case 'talk': slide('square', 240 + (k % 7) * 34, 300 + (k % 5) * 40, 0.045, 0.06); break;
    }
  }
}
export const sound = new Sound();
