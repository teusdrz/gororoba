import { sound } from '../audio/audio';
import { CORES_BONDE } from '../game/bonde';
import { api, type Mate } from '../net/api';
import type { Snap } from '../net/session';
import { actor, ask, h, ico, modal, toast } from './dom';
import { cartao } from './social';
import { S } from './state';

/** O bonde de agora. [pronto]: o servidor desta partida sabe o que é um bonde; antes disso nenhum botão aparece. */
export const bonde = { pronto: false, gente: [] as Mate[] };
export const noBonde = (id: string) => bonde.gente.some((m) => m.id === id);
export const corDoBonde = (id: string) => CORES_BONDE[bonde.gente.find((m) => m.id === id)?.color ?? -1];
type Nova = [Mate, string, string];
let ouvinte: ((novas: Nova[], formou: boolean) => void) | null = null;

/** Começou outra partida: espera o servidor dela dizer como está o bonde. */
export const novaPartida = () => { bonde.pronto = false; };
/** Outra conta entrou neste aparelho. */
export const esqueceBonde = () => { bonde.gente = []; bonde.pronto = false; };
const some = (...inicio: string[]) => document.querySelectorAll('.brinde').forEach((q) => { if (inicio.some((t) => q.textContent?.startsWith(t))) q.remove(); });
/** O aviso mais completo, que fala da proteção, chega logo depois pelo mundo: fica só ele. */
export const avisoDaProtecao = (t: string) => { if (t.includes('do bonde')) some('Você saiu do bonde', 'O bonde acabou', 'Você não está mais no bonde'); };

/** O servidor contou como está o bonde. [porque]: por que acabou para mim. */
export function chegaBonde(lista: Mate[] | null, porque = '') {
  const antes = bonde.gente, eu = S.profile?.id ?? '', agora = lista ?? []; bonde.pronto = true; bonde.gente = agora;
  if (!agora.length) { if (antes.length) { sound.sfx(porque === 'saiu' ? 'click' : 'no'); toast(porque === 'saiu' ? 'Você saiu do bonde' : porque === 'tirado' ? 'Você não está mais no bonde' : porque === 'acabou' ? 'O bonde acabou: só sobrou você' : 'Seu bonde acabou enquanto você estava fora', 3600); } ouvinte?.([], false); return; }
  if (!antes.length) { sound.sfx('mission'); ouvinte?.([], true); return; }
  const novas: Nova[] = [], era = new Map(antes.map((m) => [m.id, m]));
  for (const m of agora) {
    const v = era.get(m.id); era.delete(m.id);
    if (m.id === eu) { if (m.leader && v && !v.leader) toast('Agora você é o líder do bonde', 3000); continue; }
    if (!v) { novas.push([m, 'entrou no bonde', 'bom']); continue; }
    if (v.state !== m.state && !(v.state === 'caiu' && m.state === 'fora')) novas.push([m, { aqui: 'voltou', mundo: 'foi para outro mundo', caiu: 'perdeu a conexão', fora: 'saiu do mundo' }[m.state], m.state === 'aqui' ? 'bom' : '']);
    else if (m.leader && !v.leader) novas.push([m, 'agora é líder', 'bom']);
  }
  for (const m of era.values()) if (m.id !== eu) novas.push([m, 'saiu do bonde', '']);
  if (novas.some((n) => n[2] === 'bom')) sound.sfx('part'); ouvinte?.(novas, false);
}

const metros = (n: number) => `${Math.max(1, Math.round(n / 100))} m`;
/** O bonde na tela da partida: uma bolinha por pessoa embaixo do microfone. O painel só aparece quando algo muda ou quando a pessoa pede. */
export class PainelBonde {
  el = h('div', { class: 'turma', hidden: true }); private bol = h('button', { class: 'bol', type: 'button', 'aria-label': 'Ver o bonde', 'aria-expanded': 'false' }); private pn = h('div', { class: 'pn' });
  private chave = ''; private pontos = new Map<string, HTMLElement>(); private linhas = new Map<string, { el: HTMLElement; vida: HTMLElement; diz: HTMLElement; fim: number }>(); private todos = false; private fim = 0; private n = 0;
  private caidos = new Set<string>(); private fracos = new Set<string>(); private ponto = ''; private snap: Snap | null = null; private desce = 0; private dedo: { x: number; arrastou: boolean; alvo: HTMLElement } | null = null;
  constructor(private hud: HTMLElement, private falando: (id: string) => boolean) {
    this.el.append(this.bol, this.pn); ouvinte = (novas, formou) => { this.monta(); if (formou) this.abre(2000); else novas.forEach(([m, t, k]) => this.nova(m, t, k)); };
    // Responde no toque, mesmo com outro dedo no analógico. Arrastar para a direita abre, para a esquerda fecha.
    this.el.addEventListener('pointerdown', (e) => { this.dedo = { x: e.clientX, arrastou: false, alvo: e.target as HTMLElement }; }); this.el.addEventListener('click', (e) => { if (e.detail === 0) this.toca(e.target as HTMLElement); });
    addEventListener('pointermove', this.move, { passive: true }); addEventListener('pointerup', this.solta); addEventListener('pointercancel', this.solta); this.monta();
  }
  destroy() { ouvinte = null; removeEventListener('pointermove', this.move); removeEventListener('pointerup', this.solta); removeEventListener('pointercancel', this.solta); this.el.remove(); }
  private move = (e: PointerEvent) => { const d = this.dedo; if (!d || d.arrastou || Math.abs(e.clientX - d.x) < 16) return; d.arrastou = true; if (e.clientX > d.x) { if (!this.todos) this.abre(4000); } else this.fecha(); };
  private solta = (e: PointerEvent) => { const d = this.dedo; this.dedo = null; if (d && !d.arrastou && e.type === 'pointerup') this.toca(d.alvo); };
  private toca(alvo: HTMLElement) { const l = alvo.closest<HTMLElement>('.m'); sound.sfx('click'); if (l) { const m = bonde.gente.find((q) => q.id === l.dataset.id); if (m) cartao(m.id, { username: m.username, look: this.veja(m)?.[10] ?? m.look, level: this.veja(m)?.[8] }); } else if (alvo.closest('.bol')) this.abre(4000); }

  private outros() { const eu = S.profile?.id; return bonde.gente.filter((m) => m.id !== eu); }
  private veja(m: Mate) { return this.snap?.P.find((q) => q[0] === m.id); }
  /** Refaz as bolinhas quando muda quem está no bonde. */
  private monta() {
    const g = this.outros(), k = g.map((m) => m.id + m.color).join(); this.el.hidden = !g.length && !this.linhas.size; this.bol.hidden = !g.length; if (k === this.chave) return; this.chave = k;
    this.pontos = new Map(g.map((m) => [m.id, h('i', { style: `--k:${CORES_BONDE[m.color]}` })])); this.bol.replaceChildren(...this.pontos.values()); for (const s of [this.caidos, this.fracos]) for (const id of s) if (!this.pontos.has(id)) s.delete(id);
  }
  private linha(m: Mate) {
    const p = this.veja(m), vida = h('i'), diz = h('em', { hidden: true }); const el = h('button', { class: 'm', type: 'button', 'data-id': m.id, style: `--k:${CORES_BONDE[m.color]}`, 'aria-label': `Cartão de ${m.username}` }, h('span', null, actor(p?.[10] ?? m.look, 38, 46, { noShadow: true })), h('div', null, h('b', null, m.username), diz, h('u', null, vida)));
    const l = { el, vida, diz, fim: 0 }; this.linhas.set(m.id, l); this.pinta(m, l); this.pn.append(el); return l;
  }
  /** Vida na barra; no lugar dela, uma palavra quando a pessoa caiu ou não está por aqui. */
  private pinta(m: Mate, l: { el: HTMLElement; vida: HTMLElement; diz: HTMLElement }, texto = l.diz.dataset.t ?? '', tipo = l.diz.dataset.k ?? '') {
    const p = this.veja(m), caiu = this.caidos.has(m.id), eu = this.snap?.P.find((q) => q[0] === this.snap!.me.id), longe = !p || m.state !== 'aqui';
    const t = texto || (caiu && p && eu ? `caiu, ${metros(Math.hypot(p[2] - eu[2], p[3] - eu[3]))}` : longe ? { aqui: 'chegando', mundo: 'em outro mundo', caiu: 'sem conexão', fora: 'fora do mundo' }[m.state] : '');
    if (l.diz.textContent !== t) l.diz.textContent = t; l.diz.hidden = !t; (l.vida.parentElement as HTMLElement).hidden = !!t; l.diz.className = tipo || (caiu ? 'ruim' : ''); l.el.classList.toggle('caiu', caiu); l.el.classList.toggle('longe', longe && !caiu);
    if (p) { l.vida.style.width = `${Math.max(3, 100 * p[7]).toFixed(0)}%`; l.vida.classList.toggle('pouca', p[7] < 0.3); }
  }
  /** Mostra todo mundo por um tempo. */
  private abre(ms: number) { this.limpa(); this.todos = true; this.outros().forEach((m) => this.linha(m)); this.fim = performance.now() + ms; this.el.classList.add('aberta'); this.bol.setAttribute('aria-expanded', 'true'); this.desvia(); }
  /** Uma novidade: só a linha de quem mudou, por 2 segundos. Com o painel aberto, a linha dessa pessoa conta a novidade. */
  private nova(m: Mate, texto = '', tipo = '') {
    if (document.hidden) return; const l = this.linhas.get(m.id) ?? this.linha(m); l.el.classList.remove('vai'); l.diz.dataset.t = texto; l.diz.dataset.k = tipo; this.pinta(m, l); l.fim = performance.now() + 2000; if (this.todos) this.fim = Math.max(this.fim, l.fim); this.el.hidden = false; this.desvia();
  }
  private fecha() { const agora = performance.now(); this.fim = 0; this.todos = false; this.el.classList.remove('aberta'); this.bol.setAttribute('aria-expanded', 'false'); for (const l of this.linhas.values()) { l.el.classList.add('vai'); l.fim = agora; } setTimeout(() => this.varre(), 210); }
  private limpa() { for (const l of this.linhas.values()) l.el.remove(); this.linhas.clear(); }
  private varre() { for (const [id, l] of this.linhas) if (l.el.classList.contains('vai')) { l.el.remove(); this.linhas.delete(id); } this.monta(); }

  /** Chefão, evento ou convite na tela: as bolinhas e o painel ficam embaixo deles, sem cobrir. */
  private desvia() {
    const o = this.el.getBoundingClientRect(), y0 = o.top - this.desce, larg = this.linhas.size ? 226 : 66, alt = this.todos ? this.linhas.size * 47 : 24 + this.linhas.size * 47; let d = 0;
    const r = [...this.hud.querySelectorAll('.hudmeio>:not([hidden])'), ...document.querySelectorAll('.convite')].map((q) => q.getBoundingClientRect()).filter((q) => q.height > 4 && q.left < o.left + larg).sort((a, b) => a.top - b.top);
    for (const q of r) if (q.bottom + 6 > y0 + d && q.top < y0 + d + alt) d = q.bottom + 8 - y0; if (d !== this.desce) { this.desce = d; this.el.style.setProperty('--desce', `${d}px`); }
  }

  tick(s: Snap) {
    this.snap = s; const g = this.outros(), agora = performance.now();
    for (const m of g) {
      const p = this.veja(m), i = this.pontos.get(m.id); if (!i) continue; const caiu = !!p && p[6] === 5 && !(p[12] & 64); i.style.setProperty('--v', `${p ? Math.round(100 * Math.max(0, p[7])) : 0}%`); i.className = `${caiu ? 'caiu' : ''} ${!p || m.state !== 'aqui' ? 'longe' : ''} ${this.falando(m.id) ? 'fala' : ''}`;
      if (caiu !== this.caidos.has(m.id)) { if (caiu) { this.caidos.add(m.id); sound.sfx('no'); this.nova(m, '', 'ruim'); } else { this.caidos.delete(m.id); if (p) this.nova(m, 'de pé de novo', 'bom'); } }
      if (p && !caiu) { if (p[7] < 0.3 && !this.fracos.has(m.id)) { this.fracos.add(m.id); this.nova(m); } else if (p[7] > 0.55) this.fracos.delete(m.id); }
    }
    const q = s.me.ponto, k = q ? `${q[3]}|${q[0]}|${q[1]}` : ''; if (k !== this.ponto) { this.ponto = k; const m = q && g.find((v) => v.id === q[3]), eu = s.P.find((v) => v[0] === s.me.id); if (q && m && eu) { this.nova(m, `marcou um ponto, ${metros(Math.hypot(q[0] - eu[2], q[1] - eu[3]))}`, 'bom'); sound.sfx('part'); } }
    for (const [id, l] of this.linhas) { const m = g.find((v) => v.id === id); if (m) this.pinta(m, l); if (!this.todos && agora > l.fim && !l.el.classList.contains('vai')) { l.el.classList.add('vai'); setTimeout(() => this.varre(), 210); } }
    if (this.todos && agora > this.fim) this.fecha(); if (++this.n % 5 === 0 && (g.length || this.linhas.size)) this.desvia();
  }
}

/** Pelo menu: quem está no bonde e o botão de sair. */
export function telaBonde() {
  const lista = h('div', { class: 'pilha', style: 'gap:8px' }), eu = S.profile?.id ?? ''; let antes = '';
  const sai = () => ask('Sair do bonde?', 'Seus amigos continuam seus amigos. Para voltar, alguém do bonde precisa chamar você.', 'Sair do bonde', () => { void api.leaveSquad().then(() => { v.remove(); }).catch((e: Error) => { sound.sfx('no'); toast(e.message, 3400); }); });
  const v = modal('papel', h('div', { class: 'linha', style: 'margin-bottom:14px' }, h('h2', { class: 'sp' }, 'Seu bonde'), h('button', { class: 'redondo', 'aria-label': 'Fechar', onclick: () => { sound.sfx('click'); v.remove(); } }, ico('fechar'))), lista); v.style.zIndex = '9';
  const onde = (m: Mate) => [m.leader ? 'líder' : '', m.id === eu ? 'você' : { aqui: 'no seu mundo', mundo: 'em outro mundo', caiu: 'sem conexão, o lugar fica guardado', fora: 'fora do mundo, o lugar fica guardado' }[m.state]].filter(Boolean).join(', ').replace(/^./, (q) => q.toUpperCase());
  const desenha = () => {
    const g = [...bonde.gente].sort((a, b) => Number(b.id === eu) - Number(a.id === eu)), k = JSON.stringify(g); if (k === antes) return; antes = k; if (!g.length) { v.remove(); return; }
    lista.replaceChildren(...g.map((m) => h('button', { class: 'pessoa dobonde', style: `--k:${CORES_BONDE[m.color]}`, disabled: m.id === eu, onclick: () => { sound.sfx('click'); cartao(m.id, m); } }, actor(m.look, 54, 60), h('span', { class: 'sp' }, h('b', null, m.username), h('i', null, onde(m))), m.id === eu ? null : ico('seta'))),
      h('p', { class: 'sub', style: 'margin:6px 2px 2px' }, g.length < 4 ? `Cabe mais ${4 - g.length}. Toque em alguém e chame pro bonde.` : 'O bonde está completo.'), h('button', { class: 'b cheio papel', onclick: () => { sound.sfx('click'); sai(); } }, 'Sair do bonde', ico('sair')));
  };
  desenha(); const t = window.setInterval(() => { if (!v.isConnected) clearInterval(t); else desenha(); }, 500);
}
