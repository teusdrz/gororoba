import { catalog, city, powerBy, enemyBy, MESTRE, nivelDe, prestigioDe, type Mission, type Profile } from '../core';
import { CORES } from '../art/prestigio';
import { cerimonia, molduraViva, viuPrestigio } from './prestigio';
import { NPC } from '../art/npc';
import { regionAt } from '../art/ground';
import { sound } from '../audio/audio';
import { DAY, GameView } from '../game/view';
import { radar } from '../game/minimap';
import type { Session, Snap } from '../net/session';
import { act, num, onProfile, S } from './state';
import { actor, dispensavel, fmt, h, ico, jogoPic, npcActor, pic, toast } from './dom';
import { isMobile, joystick, stickPref } from './joystick';
import { goalText, type Panel, type Where } from './panels';
import { avisoDaProtecao, bonde, corDoBonde, PainelBonde } from './bonde';
import { CORES_BONDE } from '../game/bonde';
import { Convivio } from './duelo';
import { CartaoEvento } from './evento';
import { EVENTOS } from '../game/eventos';
import { BotaoVoz } from './voz';
import type { Voz } from '../audio/voz';

const seenKey = 'gororoba.historia';
const seen = { get: () => { try { return sessionStorage.getItem(seenKey); } catch { return null; } }, set: (k: string) => { try { sessionStorage.setItem(seenKey, k); } catch { /* tudo bem */ } } };

/** Painel sobre o jogo: vida, missão, poderes, falas, avisos e tutorial. */
export class Hud {
  el: HTMLElement; private off: () => void; private heart = h('i'); private hp = h('span'); private xp = h('i'); private lvl = h('span', { class: 'lv' }); private coins = h('span'); private goal = h('button', { class: 'alvo' }); private combo = h('div', { class: 'combo', hidden: true }); private comboN = 0; private face = h('div', { class: 'retrato' }); private faceKey = ''; private prest = -1;
  private acao = h('button', { class: 'acao', hidden: true }); private acaoKey = ''; private quadro = h('div', { class: 'quadro', role: 'status', hidden: true }); private quadroKey = ''; private quadroX = dispensavel(this.quadro, () => { this.quadro.hidden = true; }); private quadroT = h('b', { class: 'tempo' }); private quadroS = h('span');
  private boss = h('div', { class: 'chefe', hidden: true }); private pw: { b: HTMLButtonElement; id: string; cd: HTMLElement; max: number }[] = []; private shop: HTMLButtonElement; private talkEl: HTMLElement | null = null; private queue: { npc: string; text: string }[] = []; private tip: HTMLElement | null = null; private tut = 0; private tutCount = 0; private playT = 0; private nextRest = 90 * 60; private n = 0;
  private evento!: CartaoEvento; private convivio!: Convivio; private bonde: PainelBonde | null = null; private mic: BotaoVoz | null; private map = h('canvas', { 'aria-hidden': 'true' }); private clock = h('canvas', { class: 'hora', width: 102, height: 102, 'aria-hidden': 'true' }); private clockKey = '';
  /** Sala de dinâmica: só fica na tela o que serve para ela. Sem poder, oficina, missão nem tutorial. */
  private sala: (typeof city.salas)[number] | undefined; private gente = 0;
  constructor(private view: GameView, session: Session, open: (p: Panel) => void, pause: () => void, leaveGame?: () => void, voz?: Voz | null) {
    this.sala = city.salas.find((q) => q.tipo === session.sala); this.mic = voz ? new BotaoVoz(voz) : null;
    this.shop = h('button', { class: 'gbtn', 'aria-label': 'Oficina', onclick: () => { sound.sfx('click'); open('oficina'); } });
    for (const i of [0, 1]) { const cd = h('div', { class: 'cd', hidden: true }); const use = () => { view.session.send(`pw:${i}`); if (this.tut === 5) this.step(); }; let touched = 0; const b = h('button', { class: 'gbtn pw', 'aria-label': `Poder ${i + 1}`, onclick: () => { if (performance.now() - touched > 700) use(); } });
      // Com um dedo no analógico, o celular não gera "click" para o segundo dedo: o poder sai já no toque.
      b.addEventListener('pointerdown', (e) => { if (!this.stick || b.disabled || e.pointerType !== 'touch') return; touched = performance.now(); use(); }); this.pw.push({ b, id: '?', cd, max: 1 }); }
    this.map.width = this.map.height = 312; this.map.style.width = this.map.style.height = '100%';
    this.el = h('div', { class: 'hud' }, h('div', { class: 'eu' }, h('button', { style: 'position:relative', 'aria-label': 'Meu treco', onclick: () => { sound.sfx('click'); open('treco'); } }, this.face, this.lvl), h('div', { class: 'barras' }, h('div', { class: 'n' }, h('span', { style: 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:9em' }, S.profile?.name ?? ''), this.hp), h('div', { class: 'bar' }, this.heart), h('div', { class: 'bar xp' }, this.xp))),
      h('div', { class: 'cofre' }, h('span', { class: 'vid' }, pic('moeda', 1, 24), this.coins), h('button', { class: 'vid so', 'aria-label': 'Menu', onclick: () => { sound.sfx('click'); pause(); } }, ico('menu')), leaveGame ? h('button', { class: 'vid so', 'aria-label': 'Sair', onclick: () => { sound.sfx('click'); leaveGame(); } }, ico('sair')) : null),
      h('div', { class: 'canto' }, h('button', { class: 'radar', 'aria-label': 'Mapa', onclick: () => { sound.sfx('click'); open('mapa'); } }, this.map, this.clock), this.goal),
      this.mic?.el ?? null, this.combo, this.acao, h('div', { class: 'baixo' }, this.shop, h('div', { class: 'sp', style: 'pointer-events:none' }), this.pw[1].b, this.pw[0].b));
    if (this.sala) { this.el.classList.add('na-sala'); this.goal.replaceChildren(h('b', null, this.sala.nome), h('span', null, '')); }
    this.evento = new CartaoEvento(this.el, session, () => this.tut < 6); this.convivio = new Convivio(this.el, view, session, (t, q) => this.banner(t, q)); view.onAmigo = (id) => this.convivio.abre(id); view.onToque = () => this.convivio.fecha(); if (this.mic) { this.bonde = new PainelBonde(this.el, (id) => voz!.falando(id)); this.mic.el.append(this.bonde.el); } this.el.append(h('div', { class: 'hudmeio' }, this.convivio.el, this.evento.el, this.quadro, this.boss)); this.el.querySelector('.canto')!.append(this.evento.volta);
    // O botão da vez responde no toque, sem esperar o dedo sair: na pescaria cada instante conta.
    this.acao.addEventListener('pointerdown', (e) => { e.preventDefault(); this.usa(); }); this.acao.addEventListener('click', (e) => { if (e.detail === 0) this.usa(); }); addEventListener('keydown', this.tecla);
    this.goal.addEventListener('click', () => { sound.sfx('click'); open(this.sala ? 'amigos' : 'missoes'); }); view.onHud = (s, n) => this.tick(s, n); view.onEvent = (e) => this.event(e); view.onNpc = (id) => this.npc(id); view.onInput = (k) => this.input(k);
    const offP = onProfile((p) => this.profile(p)), offS = stickPref.watch(() => this.controls()); this.off = () => { offP(); offS(); }; this.controls(); if (S.profile) this.profile(S.profile); this.tut = this.sala ? 6 : num('tut'); if (this.tut < 6) this.showTip(); else this.story();
  }
  destroy() { removeEventListener('keydown', this.tecla); this.convivio.destroy(); this.bonde?.destroy(); this.off(); this.stick?.release(); this.el.remove(); }
  private tecla = (e: KeyboardEvent) => { if (e.code === 'KeyE' && !e.repeat && (e.target as HTMLElement).tagName !== 'INPUT') this.usa(); };
  private usa() { if (this.acao.hidden || this.acao.classList.contains('espera')) return; this.view.session.send('usa'); sound.sfx('tap'); this.acao.classList.remove('foi'); void this.acao.offsetWidth; this.acao.classList.add('foi'); }
  /** Botão e quadro das brincadeiras do bairro, do jeito que o servidor manda. */
  private festa(s: Snap) {
    const a = s.me.acao, k = a ? a.join('|') : ''; if (k !== this.acaoKey) { const mudou = a?.[0] !== this.acaoKey.split('|')[0]; this.acaoKey = k; this.acao.hidden = !a; if (a) { const texto = h('span', null, a[1]); if (mudou || !this.acao.children.length) this.acao.replaceChildren(jogoPic(a[0], 46), texto, isMobile() ? '' : h('kbd', null, 'E')); else this.acao.children[1].replaceWith(texto); this.acao.classList.toggle('espera', !a[2]); this.acao.classList.toggle('ja', a[1] === 'PUXA!'); } }
    const f = s.me.festa, q = f ? f[0] : ''; if (q !== this.quadroKey) { this.quadroKey = q; this.quadro.hidden = !f; if (f) this.quadro.replaceChildren(jogoPic(f[0], 44), h('div', { class: 'sp' }, h('i', null, f[1]), this.quadroS), this.quadroT, this.quadroX); }
    if (!f) return; if (this.quadroS.textContent !== f[2]) this.quadroS.textContent = f[2]; const n = Math.max(0, Math.ceil(f[3])), t = f[3] < 0 ? '' : n > 59 ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}` : String(n); if (this.quadroT.textContent !== t) { this.quadroT.textContent = t; this.quadroT.hidden = !t; }
    this.quadro.classList.toggle('alerta', f[2].startsWith('ESTÁ COM VOCÊ') || f[2].startsWith('PAROU!') || (t !== '' && n < 6 && f[1] !== 'Trono do Castelo'));
  }
  /** Liga ou desliga o analógico na hora, conforme a escolha em Ajustes. */
  private stick: ReturnType<typeof joystick> | null = null;
  private controls() { const on = isMobile() && stickPref.get(); this.el.classList.toggle('analogico-dir', on && stickPref.side() === 'dir'); if (on === !!this.stick) return; if (this.stick) { this.stick.release(); this.stick.el.remove(); this.stick = null; } else { this.stick = joystick((d) => this.view.setStick(d)); this.el.prepend(this.stick.el); } this.el.classList.toggle('com-analogico', on); }

  private last = ''; private shopKey = '';
  private profile(p: Profile) {
    this.lvl.textContent = String(nivelDe(p.level)); this.xp.style.width = `${(100 * p.xp) / p.xpNext}%`; this.coins.textContent = fmt(p.coins); const m = p.story, g = goalText(m); const k = `${m.key}${m.step}${m.have}`;
    if (k !== this.last && !this.sala) { this.last = k; this.goal.replaceChildren(h('b', null, m.title), h('span', null, `${g.text} (${Math.min(m.have, g.amount)}/${g.amount})`)); }
    if (p.look !== this.faceKey) { this.faceKey = p.look; const a = actor(p.look, 96, 112, { lookX: 0.25, lookY: 0.05, noShadow: true }); this.face.replaceChildren(a); }
    const q0 = prestigioDe(p.level); if (q0 !== this.prest) { this.prest = q0; const btn = this.face.parentElement!; btn.querySelector('.moldura')?.remove(); this.el.classList.toggle('com-prestigio', q0 > 0); this.face.className = 'retrato'; this.lvl.className = `lv ${q0 === MESTRE ? 'mestre' : ''}`; if (q0) { const g = innerWidth >= 760 && innerHeight > 480; this.el.classList.toggle('aro-g', g); this.face.after(g ? molduraViva(q0, 37, 164) : molduraViva(q0, 29, 128)); this.el.style.setProperty('--prest', CORES[q0 - 1]); } }
    p.powers.forEach((id, i) => { const q = this.pw[i], n = p.poderes?.find((w) => w.id === id)?.lvl ?? 1, k = `${id}:${n}`; if (q.id === k) return; q.id = k; q.b.replaceChildren(pic('poder', id, i ? 44 : 56), n > 1 ? h('span', { class: `nv e${Math.floor((n - 1) / 3)}` }, n) : '', q.cd); q.b.setAttribute('aria-label', powerBy.get(id)?.name ?? `Poder ${i + 1}`); q.b.style.width = q.b.style.height = i ? '60px' : '78px'; });
    const can = catalog.weapons.some((w) => w.id !== 'vassoura' && !num(`wpn:${w.id}`) && p.level >= w.lvl && p.coins >= w.price && Object.entries(w.recipe).every(([a, b]) => num(`part:${a}`) >= b)); const sk = p.weapon + can; if (sk !== this.shopKey) { this.shopKey = sk; this.shop.replaceChildren(pic('arma', p.weapon, 44)); this.shop.classList.toggle('chama', can); }
  }

  private tick(s: Snap, night: number) {
    this.n++; if (this.sala && this.gente !== s.P.length) { this.gente = s.P.length; this.goal.children[1].textContent = this.gente > 1 ? `${this.gente} jogando` : 'Chame os amigos'; } const pct = `${((100 * s.me.hp) / s.me.max).toFixed(1)}%`; if (this.heart.style.width !== pct) { this.heart.style.width = pct; this.hp.textContent = fmt(Math.max(0, Math.ceil(s.me.hp))); }
    this.pw.forEach((q, i) => { const left = s.me.pw[i]; const on = left > 0 && !!q.id; if (q.cd.hidden === on) { q.cd.hidden = !on; q.max = left; } if (on) { q.max = Math.max(q.max, left); q.cd.style.setProperty('--p', `${(100 * left) / q.max}%`); q.cd.textContent = String(Math.ceil(left)); } q.b.classList.toggle('cheia', !on && !!q.id); q.b.classList.toggle('pronto', !on && !!q.id && this.tut === 5); });
    if (s.me.combo > 1) { if (this.comboN !== s.me.combo) { this.comboN = s.me.combo; this.combo.hidden = false; this.combo.replaceChildren(h('b', null, `${s.me.combo}`), h('span', null, 'combo'), h('div', { class: 'bar' }, h('i'))); this.combo.classList.remove('pula'); void this.combo.offsetWidth; this.combo.classList.add('pula'); } const i = this.combo.querySelector('i'); if (i) i.style.width = `${100 * s.me.comboT}%`; } else if (!this.combo.hidden) { this.combo.hidden = true; this.comboN = 0; }
    const me = s.P.find((p) => p[0] === s.me.id); const b = s.E.some((e) => enemyBy.get(e[1])?.boss), mini = s.E.some((e) => enemyBy.get(e[1])?.miniboss); this.bosses(s, me, b); this.festa(s); this.evento.tick(s); this.convivio.tick(s); this.bonde?.tick(s);
    if (me && this.n % 4 === 0) { const c = this.map.getContext('2d')!; c.setTransform(3, 0, 0, 3, 0, 0); c.clearRect(0, 0, 104, 104); const dots: [number, number, string, number][] = []; for (const e of s.E) { const kind = enemyBy.get(e[1]); dots.push([e[2], e[3], kind?.boss || kind?.miniboss ? '#a066ff' : '#f0524e', kind?.boss || kind?.miniboss ? 5 : 2.2]); } for (const q of s.S) if (q[5] === '') dots.push([q[2], q[3], '#fff6c4', 3]); for (const q of s.P) if (q[0] !== s.me.id) { const cor = CORES_BONDE[q[18] ?? -1]; dots.push([q[2], q[3], cor ? '#17141c' : '#fff', cor ? 5 : 4.6]); dots.push([q[2], q[3], cor ?? '#2f9be0', cor ? 3.8 : 3.2]); } for (const g of s.G ?? []) if (g[1] === 'cupom' || g[1].startsWith('ing:')) { dots.push([g[2], g[3], '#7a3a10', 3.4]); dots.push([g[2], g[3], '#ffb52e', 2.4]); } for (const g of s.G ?? []) if (g[1].startsWith('galinha') || g[1].startsWith('peca:')) { dots.push([g[2], g[3], '#17141c', 3]); dots.push([g[2], g[3], g[1] === 'galinhaouro' || /engrenagem|cristal|gema/.test(g[1]) ? '#ffd23a' : '#fff', 2]); } if (s.R && s.R[0] !== s.me.id) { dots.push([s.R[1], s.R[2], '#7a3a10', 6]); dots.push([s.R[1], s.R[2], '#ffd23a', 4.6]); } for (const g of this.sala ? s.G ?? [] : []) if (g[1].startsWith('cardume')) { dots.push([g[2], g[3], '#17141c', 5.4]); dots.push([g[2], g[3], g[1] === 'cardumeouro' ? '#ffd23a' : '#fff', 4]); } radar(c, 104, me[2], me[3], me[5], dots, s.me.goal, s.T, s.tc, s.P.map((p) => p[0]), s.W?.lugar && this.tut >= 6 ? [s.W.x, s.W.y, EVENTOS[s.W.k]?.cor ?? '#ffc52f', (this.n / 60) % 1] : undefined, s.me.ponto && [s.me.ponto[0], s.me.ponto[1], CORES_BONDE[s.me.ponto[2]] ?? '#fff'], this.sala); }
    if (this.n % 5 === 0) this.mic?.tick();
    if (this.n % 60 === 1) this.hour(s.now, night);
    // A trilha acompanha o que está acontecendo com você: perigo, vida, chefão, queda e noite.
    sound.mood({ tense: s.me.tense, hp: s.me.down >= 0 ? 0 : s.me.hp / s.me.max, boss: !!b || !!mini, down: s.me.down >= 0, night, region: me ? regionAt(city, me[2], me[3]) : undefined });
    this.playT += 1 / 60; if (this.playT > this.nextRest) { this.nextRest += 60 * 60; toast('Você já joga faz um tempão. Que tal beber uma água?', 6000); }
  }
  /** Vida dos chefões por perto, do mais perto para o mais longe, até três de uma vez. */
  private bosses(s: Snap, me: Snap['P'][number] | undefined, big: boolean) {
    const far = (e: Snap['E'][number]) => (me ? Math.hypot(e[2] - me[2], e[3] - me[3]) : 0), list = s.E.filter((e) => { const k = enemyBy.get(e[1]); return big ? k?.boss : k?.miniboss; }).sort((p, q) => far(p) - far(q)).slice(0, big ? 3 : 1).sort((p, q) => p[0] - q[0]);
    if (this.boss.hidden !== !list.length) this.boss.hidden = !list.length; const key = list.map((e) => e[0]).join(); if (this.boss.dataset.id !== key) { this.boss.dataset.id = key; this.boss.replaceChildren(...list.map((e) => h('div', null, enemyBy.get(e[1])!.name, h('div', { class: 'bar' }, h('i'))))); }
    this.boss.querySelectorAll('i').forEach((i, n) => { i.style.width = `${list[n][7] * 100}%`; i.parentElement!.classList.toggle('defesa', (list[n][10] & 16) > 0); });
  }
  /** Relógio do céu: sol ou lua, e um arco com o quanto falta para virar. */
  private hour(now: number, night: number) {
    const p = (now % (2 * DAY)) / DAY, dark = p >= 1, k = p % 1, key = `${dark}${Math.floor(k * 200)}`; if (key === this.clockKey) return; this.clockKey = key; const left = Math.ceil(((1 - k) * DAY) / 60000); this.clock.title = `${dark ? 'Noite' : 'Dia'}, falta ${Math.floor(left / 60)}h${String(left % 60).padStart(2, '0')}`; void night;
    const c = this.clock.getContext('2d')!; c.setTransform(3, 0, 0, 3, 0, 0); c.clearRect(0, 0, 34, 34); c.beginPath(); c.arc(17, 17, 15.5, 0, 7); c.fillStyle = dark ? '#33406e' : '#5fa9cf'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = 'rgba(28,34,44,.85)'; c.stroke(); c.beginPath(); c.arc(17, 17, 15.5, -1.571, -1.571 + 6.283 * (1 - k)); c.strokeStyle = '#fff3d0'; c.stroke();
    if (dark) { c.fillStyle = '#f6e6a8'; c.beginPath(); c.arc(17, 17, 7, 0, 7); c.fill(); c.fillStyle = '#33406e'; c.beginPath(); c.arc(20.5, 14.8, 6, 0, 7); c.fill(); c.fillStyle = '#f6e6a8'; for (const [x, y] of [[23, 12], [25, 19]]) { c.beginPath(); c.arc(x, y, 1, 0, 7); c.fill(); } } else { c.strokeStyle = '#ffd76a'; c.lineWidth = 1.8; c.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i * 0.785; c.beginPath(); c.moveTo(17 + Math.cos(a) * 7.6, 17 + Math.sin(a) * 7.6); c.lineTo(17 + Math.cos(a) * 10, 17 + Math.sin(a) * 10); c.stroke(); } c.fillStyle = '#ffd76a'; c.beginPath(); c.arc(17, 17, 5.2, 0, 7); c.fill(); }
  }

  private banner(title: string, sub = '') { this.el.querySelectorAll('.aviso').forEach((n) => n.remove()); const el = h('div', { class: 'aviso' }, h('div', { class: 'tit' }, title), sub ? h('span', { class: 'chip' }, sub) : null); el.append(dispensavel(el, () => el.remove())); this.el.append(el); setTimeout(() => el.remove(), 2700); }
  private event(e: (string | number)[]) {
    if (e[0] === 'prest' && e[1] === S.profile?.id) { viuPrestigio(e[1] as string, e[2] as number); setTimeout(() => cerimonia(e[2] as number), 350); return; }
    if (this.evento.event(e) || this.convivio.event(e)) return;
    if (e[0] === 'msg') { const [, k, text, extra] = e as string[]; if (this.tut < 6 && (k === 'place' || k === 'base' || k === 'horde')) toast(text); else if (k === 'place') this.banner(text, 'Lugar novo, +5 moedas'); else if (k === 'base') this.banner('Base aberta', text); else if (k === 'boss') { this.banner(text, `Apareceu em: ${extra}`); sound.sfx('horde'); } else if (k === 'raid') { this.banner(`Invasão ${extra}!`, text); sound.sfx('horde'); } else if (k === 'duel') { toast(text, 3000); sound.sfx('horde'); } else if (k === 'horde') { this.banner('Horda!', extra); sound.sfx('horde'); } else if (k === 'wave') toast(text); else if (k === 'paz') { avisoDaProtecao(text); toast(text, 4500); } else if (k === 'duelo') toast(text, 2800); else if (k === 'segue' || k === 'toca') toast(text, 3200); else if (k === 'hordewin') { this.banner('Horda vencida', `${extra} moedas`); sound.sfx('mission'); } else if (k === 'festa') toast(text, 3000, extra ? jogoPic(extra, 34) : undefined); else if (k === 'left') toast(`${text} saiu ${this.sala ? 'da sala' : 'do mundo'}`); else if (k === 'combo') toast(`${text} Moeda extra!`, 1400); else if (k === 'no') { toast(text); sound.sfx('no'); } }
    if (e[0] === 'mission') { const story = e[1] === 1; if (story) { this.banner('Missão cumprida', `${e[3]} moedas, ${e[4]} XP`); this.queue.push({ npc: e[5] as string, text: e[6] as string }); setTimeout(() => this.story(), 2200); } else toast(`Bico feito! +${e[3]} moedas`); sound.sfx('mission'); }
    if (e[0] === 'join' && e[1] !== S.profile?.id) toast(`${e[2]} entrou ${this.sala ? 'na sala' : 'no mundo'}`);
    if (this.tut === 4 && e[0] === 'chest') this.count(1); if (this.tut === 2 && e[0] === 'hit' && (e[3] as number) & 1) this.count(2);
  }

  // ---------- falas ----------
  private story() { const m = S.profile?.story; if (!m || this.tut < 6 || this.sala) return; if (seen.get() !== m.key) { seen.set(m.key); this.queue.push({ npc: m.npc, text: m.intro }); } this.next(); }
  private npc(id: string) { const m = S.profile!.story as Mission; const idle: Record<string, string> = { marmita: 'Se cair, levanta. Se tiver fome, tem sopa. Se tiver zumbi, tem frigideira!', parafuso: 'Peça sobrando? Turbina a arma! Na Oficina dá para melhorar quantas vezes quiser.', linha: 'Meu bem, com esse visual? Junta uns retalhos e passa no Ateliê!', bipe: 'BIPE. Baús em telhados contêm 40% mais alegria. Estatística inventada. BIPE.' }; this.queue = [{ npc: id, text: m.npc === id ? `${goalText(m).text}. ${m.intro}` : idle[id] }]; this.next(); }
  private next() {
    if (this.talkEl) return; const q = this.queue.shift(); if (!q) return; let i = 0; const p = h('p'); const speaking = () => i < q.text.length; const el = h('div', { class: 'fala', role: 'status', onclick: () => { if (speaking()) { i = q.text.length; p.textContent = q.text; return; } done(); } }, npcActor(q.npc, 112, 130, speaking), h('b', null, NPC[q.npc].name), p, h('i', null, 'Toque para seguir')); el.append(dispensavel(el, () => { this.queue = []; done(); })); this.talkEl = el; this.el.append(el);
    const timer = setInterval(() => { if (!el.isConnected) { clearInterval(timer); return; } if (speaking()) { i += 2; p.textContent = q.text.slice(0, i); if (i % 6 === 0) sound.sfx('talk', q.text.charCodeAt(i) || 0); } }, 34); const auto = setTimeout(() => done(), 4000 + q.text.length * 75); const done = () => { clearInterval(timer); clearTimeout(auto); if (this.talkEl !== el) return; el.remove(); this.talkEl = null; this.next(); };
  }

  // ---------- tutorial ----------
  private static TIPS: [string, string][] = [['Toque no chão para andar', 'Vale para telhado também. Segure para ele seguir o dedo.'], ['Toque num zumbi', 'Seu treco corre até ele e bate.'], ['Agora toque NA CABEÇA', 'O golpe vale o dobro. Acerte 2 vezes.'], ['Deslize o dedo rápido', 'Para qualquer lado. É a esquiva: o golpe passa reto.'], ['Reviste uma lixeira ou caixa', 'Siga o rastro dourado e pare em cima.'], ['Use seu poder', 'Toque no botão grande, embaixo à direita.']];
  /** Aponta a caixa ou lixeira fechada mais perto, no chão. */
  private nearest(): [number, number, number] | null { const s = this.view.snap, me = s?.P.find((p) => p[0] === s.me.id); if (!s || !me) return null; const open = new Set(s.O); let best: [number, number, number] | null = null, d = 1e12; city.chests.forEach((c, i) => { const q = (c[0] - me[2]) ** 2 + (c[1] - me[3]) ** 2; if (c[2] === 0 && !open.has(i) && q < d) { d = q; best = [c[0], c[1], 0]; } }); return best; }
  private showTip() { this.view.hint = this.tut === 4 ? this.nearest() : null; this.tip?.remove(); const t = Hud.TIPS[this.tut]; if (!t) return; this.tip = h('div', { class: 'dica' }, h('b', null, t[0]), t[1], h('div', { class: 'passos' }, Hud.TIPS.map((_, i) => h('i', { class: i === this.tut ? 'on' : '' }))), h('div', null, h('button', { class: 'link', onclick: () => { this.tut = 5; this.step(); } }, 'Pular tutorial'))); this.el.append(this.tip); }
  private count(n: number) { if (++this.tutCount >= n) this.step(); }
  private step() { this.tut++; this.view.hint = null; this.tutCount = 0; void act('tutorial', String(this.tut)); sound.sfx('part'); this.tip?.remove(); this.tip = null; if (this.tut >= 6) { this.banner('Bora jogar!'); setTimeout(() => this.story(), 1800); } else setTimeout(() => this.showTip(), 500); }
  private input(k: 'move' | 'attack' | 'head' | 'dash') { if (this.tip === null && this.tut < 6) return; if (this.tut === 0 && k === 'move') this.count(3); else if (this.tut === 1 && (k === 'attack' || k === 'head')) this.count(2); else if (this.tut === 3 && k === 'dash') this.count(2); }
  where(): Where | null { const s = this.view.snap; if (!s) return null; const me = s.P.find((p) => p[0] === s.me.id); if (!me) return null; return { x: me[2], y: me[3], friends: s.P.filter((p) => p[0] !== s.me.id).map((p) => [p[1], p[2], p[3], CORES_BONDE[p[18] ?? -1]] as [string, number, number, string?]), goal: s.me.goal, ponto: s.me.ponto && [s.me.ponto[0], s.me.ponto[1], CORES_BONDE[s.me.ponto[2]] ?? '#fff', s.me.ponto[3] === s.me.id ? '' : s.me.ponto[4]], cor: bonde.gente.length ? corDoBonde(s.me.id) : undefined, evento: s.W?.lugar ? [s.W.k, s.W.x, s.W.y] : undefined }; }
}
export { city, powerBy };
