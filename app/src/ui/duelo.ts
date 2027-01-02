import { sound } from '../audio/audio';
import type { GameView } from '../game/view';
import type { Session, Snap } from '../net/session';
import { bonde, noBonde } from './bonde';
import { actor, dispensavel, h, ico, toast } from './dom';
import { cartao, chama } from './social';

const PRAZO = 20;
const relogio = (s: number) => { const n = Math.max(0, Math.ceil(s)); return n > 59 ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}` : `0:${String(n).padStart(2, '0')}`; };

/** Amigo e gente do bonde não apanham: tocar neles abre uma roda de escolhas. Aqui ficam a roda, o desafio, a contagem e o placar do duelo. */
export class Convivio {
  /** Placar pequeno do duelo: só existe enquanto ele dura. */
  el = h('div', { class: 'quadro rival', role: 'status', hidden: true });
  private roda: { el: HTMLElement; quadro: number; fim: number } | null = null; private desafio: { id: string; el: HTMLElement } | null = null; private calado = { id: '', ate: 0 };
  private vida = h('i'); private tempo = h('b', { class: 'tempo' }); private contra = ''; private numero = 0; private aviso: HTMLElement | null = null; private fechado = false;
  constructor(private hud: HTMLElement, private view: GameView, private session: Session, private faixa: (titulo: string, sub?: string) => void) {}
  destroy() { this.fecha(); this.desafio?.el.remove(); this.desafio = null; this.aviso?.remove(); }

  // ---------- roda ----------
  abre(id: string) {
    this.fecha(); const p = this.view.snap?.P.find((q) => q[0] === id); if (!p) return; sound.sfx('click');
    type Escolha = [string, string, string, () => void]; const manda = (c: string) => () => { this.session.send(`${c}:${id}`); }, duelo: Escolha = ['Duelo', 'duelo', 'tomate', manda('duelo')], ver: Escolha = ['Ver cartão', 'cartao', '', () => cartao(id, { username: p[1], look: p[10], level: p[8] })];
    // Já é do bonde, ou não cabe mais ninguém: a escolha nem aparece. Os quatro cantos são sempre os mesmos; o cartão fica onde sobrar.
    const pro: Escolha | null = bonde.pronto && !noBonde(id) && bonde.gente.length < 4 ? ['Pro bonde', 'bonde', 'limao', () => void chama(id, 'bonde')] : null, me = this.view.snap!.me, indo = me.segue === id;
    const escolhas: Escolha[] = me.paz || this.session.sala ? [['Toca aqui', 'toca', 'manga', manda('toca')], pro ?? ver, duelo, indo ? ['Parar', 'fechar', '', () => this.session.send('segue')] : ['Seguir', 'segue', '', manda('segue')]] : pro ? [duelo, pro, ver] : [duelo, ver];
    if (this.session.sala) escolhas.splice(escolhas.indexOf(duelo), 1);
    const n = escolhas.length, el = h('div', { class: `roda${n === 4 ? ' quatro' : ''}`, role: 'menu', 'aria-label': `Escolhas para ${p[1]}` }, escolhas.map(([nome, icone, cor, faz], i) => { const a = (n === 4 ? 90 * i - 135 : 180 + (180 / (n - 1)) * i) * (Math.PI / 180); return h('button', { role: 'menuitem', class: `${cor}${Math.sin(a) < -0.9 ? ' alto' : ''}`, style: `--x:${(n === 4 ? 1.04 * Math.sign(Math.cos(a)) : Math.cos(a)).toFixed(3)};--y:${(n === 4 ? 0.62 * Math.sign(Math.sin(a)) : Math.sin(a)).toFixed(3)}`, onclick: () => { sound.sfx('click'); this.fecha(); faz(); } }, h('i', null, ico(icone, 2.2)), h('span', null, nome)); }), n === 4 && pro ? h('button', { role: 'menuitem', class: 'ver', onclick: () => { sound.sfx('click'); this.fecha(); ver[3](); } }, ico('cartao', 2.2), 'Ver cartão') : null);
    // Os botões ficam parados onde a roda abriu. Se o amigo se afastar muito dela, ela fecha.
    const o = this.view.onde(id) ?? [innerWidth / 2, innerHeight / 2], mx = n === 4 ? 142 : 132, x = Math.max(mx, Math.min(innerWidth - mx, o[0])), y = Math.max(n === 4 ? 108 : 150, Math.min(innerHeight - (n === 4 ? 180 : 90), o[1])); el.style.translate = `${x}px ${y}px`;
    const segue = () => {
      const r = this.roda, q = this.view.onde(id); if (r?.el !== el) return; if (!q || Math.hypot(q[0] - x, q[1] - y) > 210 || performance.now() > r.fim || this.view.snap?.me.duelo || document.querySelector('.veu,[data-painel]')) { this.fecha(); return; }
      r.quadro = requestAnimationFrame(segue);
    };
    this.roda = { el, quadro: 0, fim: performance.now() + 5000 }; this.hud.append(el); segue(); addEventListener('keydown', this.esc);
  }
  /** Tocar em qualquer outro lugar também fecha. */
  fecha() { if (!this.roda) return; cancelAnimationFrame(this.roda.quadro); this.roda.el.remove(); this.roda = null; removeEventListener('keydown', this.esc); }
  private esc = (e: KeyboardEvent) => { if (e.key === 'Escape') this.fecha(); };

  // ---------- desafio e duelo ----------
  tick(s: Snap) { this.pede(s); this.placar(s); }
  private pede(s: Snap) {
    const d = s.me.desafio, id = d?.[0] ?? '', cala = this.calado.id === id && performance.now() < this.calado.ate;
    if (this.desafio && this.desafio.id !== id) { this.desafio.el.remove(); this.desafio = null; }
    if (!d || this.desafio || cala || d[1] < 1 || s.me.down >= 0 || document.querySelector('.convite,.podio,.chamado,.cerimonia')) return;
    const p = s.P.find((q) => q[0] === id); if (!p) return;
    const responde = (sim: boolean) => { this.calado = { id, ate: performance.now() + 1500 }; el.remove(); if (this.desafio?.el === el) this.desafio = null; this.session.send(`duelo:${id}:${sim ? 1 : 0}`); };
    const el = h('div', { class: 'convite desafio', role: 'alertdialog', 'aria-label': `Desafio de ${p[1]}` }, h('div', { class: 'cara' }, actor(p[10], 72, 86, { noShadow: true })),
      h('div', { class: 'diz' }, h('b', null, `${p[1]} quer duelar`), h('p', null, 'Quem cair levanta na hora e não perde nada.')),
      h('div', { class: 'par2' }, h('button', { class: 'b', onclick: () => { sound.sfx('click'); responde(true); } }, 'Duelar', ico('duelo')), h('button', { class: 'b papel', onclick: () => { sound.sfx('click'); responde(false); } }, 'Agora não')),
      h('div', { class: 'tempo' }, h('i', { style: `--de:${Math.min(1, d[1] / PRAZO)};--dura:${Math.round(d[1] * 1000)}ms` })));
    el.append(dispensavel(el, () => responde(false))); this.desafio = { id, el }; sound.sfx('mission'); document.getElementById('ui')!.append(el);
  }
  private placar(s: Snap) {
    const d = s.me.duelo, p = d && s.P.find((q) => q[0] === d[0]);
    if (!d || !p) { if (this.contra) { this.contra = ''; this.el.hidden = true; this.numero = 0; this.tira(); } return; }
    if (this.contra !== d[0]) { this.contra = d[0]; this.fechado = false; this.fecha(); document.querySelectorAll('.brinde').forEach((q) => { if (q.textContent?.startsWith('Desafio enviado')) q.remove(); }); this.numero = 0; this.el.replaceChildren(h('div', { class: 'cara' }, actor(p[10], 44, 52, { noShadow: true })), h('div', { class: 'sp' }, h('span', null, p[1]), h('div', { class: 'bar' }, this.vida)), this.tempo, dispensavel(this.el, () => { this.fechado = true; this.el.hidden = true; })); }
    this.el.hidden = this.fechado; this.vida.style.width = `${Math.max(0, 100 * p[7]).toFixed(0)}%`; const t = relogio(d[2]); if (this.tempo.textContent !== t) this.tempo.textContent = t; this.el.classList.toggle('acaba', d[1] <= 0 && d[2] < 10);
    const n = Math.ceil(d[1]); if (n === this.numero) return; const antes = this.numero; this.numero = n; if (n > 0) { this.grande(String(n), 1100); sound.festa('bip'); } else if (antes > 0) { this.grande('VALENDO!', 1300); sound.festa('apito'); }
  }
  private tira() { this.aviso?.remove(); this.aviso = null; }
  private grande(texto: string, ms: number) { this.tira(); this.hud.querySelectorAll('.aviso').forEach((q) => q.remove()); const el = h('div', { class: `aviso conta${texto.length > 2 ? ' vale' : ''}` }, h('div', { class: 'tit' }, texto)); el.append(dispensavel(el, () => el.remove())); this.aviso = el; this.hud.append(el); setTimeout(() => el.remove(), ms); }

  /** Avisos do servidor. Devolve verdade quando era sobre um duelo. */
  event(e: unknown[]): boolean {
    if (e[0] !== 'fimduelo') return false; this.tira(); const como = String(e[1]), nome = String(e[2]);
    if (como === 'venceu') { this.faixa('Você venceu!', `Duelo com ${nome}`); sound.sfx('mission'); } else if (como === 'perdeu') { this.faixa(`${nome} venceu!`, 'Você já levanta, com a vida cheia'); sound.sfx('no'); }
    else if (como === 'empate') { this.faixa('Empate!', 'O tempo do duelo acabou'); sound.sfx('part'); } else toast(como === 'saiu' ? 'A outra pessoa saiu. O duelo acabou' : 'O duelo acabou', 3000);
    return true;
  }
}
