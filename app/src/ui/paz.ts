import { sound } from '../audio/audio';
import type { Snap } from '../net/session';
import { h } from './dom';

export const relogio = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
/** Modo paz no menu da partida: liga, desliga e, depois de uma briga, conta quanto falta para liberar. */
export function linhaPaz(snap: () => Snap | null | undefined, manda: (c: string) => void): HTMLElement | null {
  if (!snap()?.me.paz) return null; const diz = h('div', { class: 'sub', role: 'status' }), b = h('button', { class: 'b min' }), el = h('div', { class: 'linha', style: 'margin-top:8px;gap:12px' }, h('div', { class: 'sp' }, h('div', { style: 'font-weight:640' }, 'Modo paz'), diz), b); let chave = '';
  const pinta = () => {
    const [on, falta] = snap()?.me.paz ?? [0, 0, 0], k = `${on}|${falta}`; if (k === chave) return; chave = k;
    diz.textContent = on ? 'Ligado, sem briga entre jogadores' : falta ? 'Você brigou agora há pouco' : 'Sem briga entre jogadores'; b.textContent = on ? 'Desligar' : falta ? relogio(falta) : 'Ligar'; b.disabled = !on && falta > 0; b.setAttribute('aria-label', `${on ? 'Desligar' : 'Ligar'} Modo paz`);
  };
  b.onclick = () => { sound.sfx('click'); manda(`paz:${snap()?.me.paz?.[0] ? 0 : 1}`); }; pinta(); const t = window.setInterval(() => { if (!el.isConnected) clearInterval(t); else pinta(); }, 200); return el;
}
