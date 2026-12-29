import { Capacitor } from '@capacitor/core';
import { h } from './dom';

const KEY = 'gororoba.analogico', SIDE = 'gororoba.analogico.lado';
/** Só faz sentido onde o dedo é o controle principal: celular e tablet. */
export const isMobile = () => Capacitor.isNativePlatform() || matchMedia('(hover: none) and (pointer: coarse)').matches;
const listeners = new Set<() => void>();
export const stickPref = {
  /** Começa desligado: tocar no chão continua sendo o jeito padrão de andar. */
  get: () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } },
  set: (on: boolean) => { try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* sem armazenamento: vale só agora */ } listeners.forEach((f) => f()); },
  /** Canto da tela onde ele fica. Quem é canhoto costuma preferir a direita. */
  side: (): 'esq' | 'dir' => { try { return localStorage.getItem(SIDE) === 'dir' ? 'dir' : 'esq'; } catch { return 'esq'; } },
  setSide: (s: 'esq' | 'dir') => { try { localStorage.setItem(SIDE, s); } catch { /* idem */ } listeners.forEach((f) => f()); },
  watch: (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; },
};

const DEAD = 0.2;
/** Analógico do canto da tela. Avisa a direção na tela (tamanho 1) ou null quando o dedo sai. */
export function joystick(onDir: (d: { x: number; y: number } | null) => void) {
  const knob = h('i'); const el = h('div', { class: 'analogico', role: 'img', 'aria-label': 'Analógico para andar' }, knob); let finger = -1;
  const aim = (e: PointerEvent) => {
    const r = el.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; }
    knob.style.transform = `translate(${(x * R * 0.6).toFixed(1)}px,${(y * R * 0.6).toFixed(1)}px)`; onDir(d < DEAD ? null : { x: x / Math.min(1, d), y: y / Math.min(1, d) });
  };
  const release = () => { if (finger < 0) return; finger = -1; knob.style.transform = ''; el.classList.remove('on'); onDir(null); };
  el.addEventListener('pointerdown', (e) => { if (finger >= 0) return; e.preventDefault(); finger = e.pointerId; el.setPointerCapture(e.pointerId); el.classList.add('on'); aim(e); });
  el.addEventListener('pointermove', (e) => { if (e.pointerId === finger) aim(e); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) el.addEventListener(t, (e) => { if (e.pointerId === finger) release(); });
  return { el, release };
}
