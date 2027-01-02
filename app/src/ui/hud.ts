import { city, powerBy, enemyBy, prestigioDe, type Mission, type Profile } from '../core';
import { CORES } from '../art/prestigio';
import { cerimonia, molduraViva, viuPrestigio } from './prestigio';
import { NPC } from '../art/npc';
import { regionAt } from '../art/ground';
import { sound } from '../audio/audio';
import type { GameView } from '../game/view';
import type { Session, Snap } from '../net/session';
import { act, num, onProfile, S } from './state';
import { actor, dispensavel, fmt, h, ico, jogoPic, npcActor, pic, toast } from './dom';
import { isMobile, joystick, stickPref } from './joystick';
import { goalText, type Where } from './panels';
import { avisoDaProtecao, bonde, corDoBonde, VigiaBonde } from './bonde';
import { CORES_BONDE } from '../game/bonde';
import { Convivio } from './duelo';
import { Rodada } from './evento';
import { Contorno } from './contorno';
import { novidades } from './novidades';
import type { Voz } from '../audio/voz';

/** Sobre o jogo ficam só três coisas: o rosto, a vida e o dinheiro. O resto mora no painel que abre no rosto, e os botões só entram quando servem. */
export class Hud {
  el: HTMLElement; private off: () => void; private heart = h('i'); private hp = h('span'); private coins = h('span'); private face = h('div', { class: 'retrato' }); private aro = h('div', { class: 'aro', hidden: true }); private rosto: HTMLButtonElement; private faceKey = ''; private prest = -1;
  private acao = h('button', { class: 'acao', hidden: true }); private acaoKey = ''; private baixo: HTMLElement; private pw: { b: HTMLButtonElement; id: string; cd: HTMLElement; max: number }[] = []; private briga = 0; private talkEl: HTMLElement | null = null; private queue: { npc: string; text: string }[] = []; private tip: HTMLElement | null = null; private tut = 0; private tutCount = 0; private playT = 0; private nextRest = 90 * 60; private n = 0;
  private rodada: Rodada; private convivio: Convivio; private vigia: VigiaBonde | null = null; private contorno = new Contorno(); private sala: (typeof city.salas)[number] | undefined; private total = 0; private fala = ''; private missao = '';
  constructor(private view: GameView, session: Session, menu: () => void, private voz?: Voz | null) {
    this.sala = city.salas.find((q) => q.tipo === session.sala);
    for (const i of [0, 1]) { const cd = h('div', { class: 'cd', hidden: true }); const use = () => { view.session.send(`pw:${i}`); if (this.tut === 5) this.step(); }; let touched = 0; const b = h('button', { class: 'gbtn pw', 'aria-label': `Poder ${i + 1}`, onclick: () => { if (performance.now() - touched > 700) use(); } });
      // Com um dedo no analógico, o celular não gera "click" para o segundo dedo: o poder sai já no toque.
      b.addEventListener('pointerdown', (e) => { if (!this.stick || b.disabled || e.pointerType !== 'touch') return; touched = performance.now(); use(); }); this.pw.push({ b, id: '?', cd, max: 1 }); }
    this.rosto = h('button', { class: 'meurosto', 'aria-label': 'Abrir o painel', onclick: () => { sound.sfx('click'); menu(); } }, this.aro, this.face, h('i', { class: 'falo' }, ico('mic', 2.6))); this.baixo = h('div', { class: 'baixo' }, this.pw[1].b, this.pw[0].b);
    this.el = h('div', { class: 'hud' }, this.contorno.el, h('div', { class: 'eu' }, this.rosto, h('div', { class: 'barras' }, h('div', { class: 'bar' }, this.heart, this.hp), h('div', { class: 'grana' }, pic('moeda', 1, 22), this.coins))), this.acao, this.sala ? null : this.baixo);
    this.el.classList.toggle('na-sala', !!this.sala); this.rodada = new Rodada(this.el); this.convivio = new Convivio(this.el, view, session, (t, q) => novidades.poe(q ? `${t} ${q}` : t)); view.onAmigo = (id) => this.convivio.abre(id); view.onToque = () => this.convivio.fecha(); if (session.online) this.vigia = new VigiaBonde(() => this.contorno.pulsa('perigo', 2200));
    // O botão da vez responde no toque, sem esperar o dedo sair: na pescaria cada instante conta.
    this.acao.addEventListener('pointerdown', (e) => { e.preventDefault(); this.usa(); }); this.acao.addEventListener('click', (e) => { if (e.detail === 0) this.usa(); }); addEventListener('keydown', this.tecla);
    view.onHud = (s, noite) => this.tick(s, noite); view.onEvent = (e) => this.event(e); view.onNpc = (id) => this.npc(id); view.onInput = (k) => this.input(k);
    const novo = () => this.rosto.classList.toggle('tem', novidades.novas() > 0); novidades.limpa(); novo();
    const offP = onProfile((p) => this.profile(p)), offS = stickPref.watch(() => this.controls()), offN = novidades.ouve(novo); this.off = () => { offP(); offS(); offN(); }; this.controls(); if (S.profile) this.profile(S.profile); this.tut = this.sala ? 6 : num('tut'); if (this.tut < 6) this.showTip(); else this.ensina();
  }
  destroy() { removeEventListener('keydown', this.tecla); this.convivio.destroy(); this.vigia?.destroy(); this.off(); this.stick?.release(); this.el.remove(); }
  private tecla = (e: KeyboardEvent) => { if (e.code === 'KeyE' && !e.repeat && (e.target as HTMLElement).tagName !== 'INPUT') this.usa(); };
  private usa() { if (this.acao.hidden || this.acao.classList.contains('espera')) return; this.view.session.send('usa'); sound.sfx('tap'); this.acao.classList.remove('foi'); void this.acao.offsetWidth; this.acao.classList.add('foi'); }
  /** Botão da vez: só entra quando dá para usar. No tesouro, só quando está quente. */
  private festa(s: Snap) {
    let a = s.me.acao; if (a && s.W?.k === 'tesouro' && s.W.q < 3) a = undefined; const k = a ? a.join('|') : ''; if (k !== this.acaoKey) { const mudou = a?.[0] !== this.acaoKey.split('|')[0]; this.acaoKey = k; this.acao.hidden = !a; if (a) { const texto = h('span', null, a[1]); if (mudou || !this.acao.children.length) this.acao.replaceChildren(jogoPic(a[0], 40), texto, isMobile() ? '' : h('kbd', null, 'E')); else this.acao.children[1].replaceWith(texto); this.acao.classList.toggle('espera', !a[2]); this.acao.classList.toggle('quieta', a[1].endsWith('...')); this.acao.classList.toggle('ja', a[1] === 'PUXA!'); } }
    // Nas brincadeiras do bairro, o recado urgente sai do próprio personagem.
    const f = s.me.festa, t = f?.[2] ?? ''; if (t !== this.fala) { this.fala = t; const grito = /^[A-ZÀ-Ú ]{5,}!/.exec(t)?.[0]; if (grito) this.view.diz(grito, '#ff7a6e'); }
  }
  /** O aro em volta do rosto é o relógio: esvazia com o tempo da rodada, ou da brincadeira em que a pessoa está. */
  private relogio(s: Snap) {
    const w = s.W, f = s.me.festa, d = s.me.duelo, t = w ? w.t : d ? d[2] : f && f[3] > 0 ? f[3] : 0; if (!t) { this.total = 0; if (!this.aro.hidden) this.aro.hidden = true; return; } const conta = t < 0, v = Math.abs(t);
    if (w && !conta) this.total = w.dura ?? Math.max(this.total, v); else this.total = conta ? 8 : Math.max(this.total, v); if (this.aro.hidden) this.aro.hidden = false;
    const p = `${Math.round(200 * Math.min(1, conta ? 1 - v / this.total : v / this.total)) / 2}%`; if (this.aro.style.getPropertyValue('--p') !== p) this.aro.style.setProperty('--p', p); this.aro.classList.toggle('vem', conta); this.aro.classList.toggle('corre', !conta && v < 10);
  }
  /** Liga ou desliga o analógico na hora, conforme a escolha em Ajustes. */
  private stick: ReturnType<typeof joystick> | null = null;
  private controls() { const on = isMobile() && stickPref.get(); this.el.classList.toggle('analogico-dir', on && stickPref.side() === 'dir'); if (on === !!this.stick) return; if (this.stick) { this.stick.release(); this.stick.el.remove(); this.stick = null; } else { this.stick = joystick((d) => this.view.setStick(d)); this.el.prepend(this.stick.el); } this.el.classList.toggle('com-analogico', on); }

  private profile(p: Profile) {
    this.coins.textContent = fmt(p.coins); const m = p.story, k = `${m.key}${m.step}`; if (this.missao && k !== this.missao && this.tut >= 6) novidades.poe(`${NPC[m.npc].name}: ${goalText(m).text}`); this.missao = k;
    if (p.look !== this.faceKey) { this.faceKey = p.look; const a = actor(p.look, 96, 112, { lookX: 0.25, lookY: 0.05, noShadow: true }); this.face.replaceChildren(a); }
    const q0 = prestigioDe(p.level); if (q0 !== this.prest) { this.prest = q0; this.rosto.querySelector('.moldura')?.remove(); this.el.classList.toggle('com-prestigio', q0 > 0); if (q0) { const g = innerWidth >= 760 && innerHeight > 480; this.el.classList.toggle('aro-g', g); this.face.after(g ? molduraViva(q0, 37, 164) : molduraViva(q0, 29, 128)); this.el.style.setProperty('--prest', CORES[q0 - 1]); } }
    p.powers.forEach((id, i) => { const q = this.pw[i], n = p.poderes?.find((w) => w.id === id)?.lvl ?? 1, k = `${id}:${n}`; if (q.id === k) return; q.id = k; q.b.replaceChildren(pic('poder', id, i ? 40 : 50), q.cd); q.b.setAttribute('aria-label', powerBy.get(id)?.name ?? `Poder ${i + 1}`); q.b.style.width = q.b.style.height = i ? '54px' : '68px'; });
  }

  private tick(s: Snap, noite: number) {
    this.n++; const pct = `${((100 * s.me.hp) / s.me.max).toFixed(1)}%`; if (this.heart.style.width !== pct) { this.heart.style.width = pct; this.hp.textContent = fmt(Math.max(0, Math.ceil(s.me.hp))); }
    this.pw.forEach((q, i) => { const left = s.me.pw[i]; const on = left > 0 && !!q.id; if (q.cd.hidden === on) { q.cd.hidden = !on; q.max = left; } if (on) { q.max = Math.max(q.max, left); q.cd.style.setProperty('--p', `${(100 * left) / q.max}%`); q.cd.textContent = String(Math.ceil(left)); } q.b.classList.toggle('cheia', !on && !!q.id); q.b.classList.toggle('pronto', !on && !!q.id && this.tut === 5); });
    const me = s.P.find((p) => p[0] === s.me.id), b = s.E.some((e) => enemyBy.get(e[1])?.boss), mini = s.E.some((e) => enemyBy.get(e[1])?.miniboss);
    // Os poderes entram quando começa a briga e saem quando ela acaba.
    const now = performance.now(); if (s.me.tense > 0.3 || s.me.combo > 1 || b || mini || s.me.duelo || this.tut === 5) this.briga = now + 3500; this.baixo.classList.toggle('calmo', now > this.briga);
    this.festa(s); this.relogio(s); this.contorno.tick(s, this.view); this.convivio.tick(s); this.vigia?.tick(s); if (this.n % 5 === 0) { this.rosto.classList.toggle('voz-on', !!this.voz?.ligado); this.rosto.classList.toggle('voz-fala', !!this.voz?.ligado && this.voz.falando()); }
    // A trilha acompanha o que está acontecendo com você: perigo, vida, chefão, queda e noite.
    sound.mood({ tense: s.me.tense, hp: s.me.down >= 0 ? 0 : s.me.hp / s.me.max, boss: !!b || !!mini, down: s.me.down >= 0, night: noite, region: me ? regionAt(city, me[2], me[3]) : undefined });
    this.playT += 1 / 60; if (this.playT > this.nextRest) { this.nextRest += 60 * 60; novidades.poe('Você já joga faz um tempão. Que tal beber uma água?'); }
  }

  private event(e: (string | number)[]) {
    if (e[0] === 'prest' && e[1] === S.profile?.id) { viuPrestigio(e[1] as string, e[2] as number); setTimeout(() => cerimonia(e[2] as number), 350); return; }
    if (this.rodada.event(e) || this.convivio.event(e)) return;
    if (e[0] === 'msg') {
      const [, k, text, extra] = e as string[], susto = () => { sound.sfx('horde'); this.contorno.pulsa('perigo', 2600); };
      if (k === 'place') { novidades.poe(`Lugar novo: ${text}, +5 moedas`); this.contorno.pulsa('ouro', 1100); } else if (k === 'base') { novidades.poe(`Base aberta: ${text}`); this.contorno.pulsa('ouro', 1400); }
      else if (k === 'boss') { novidades.poe(`${text} apareceu em ${extra}`); susto(); } else if (k === 'raid') { novidades.poe(`Invasão ${extra}! ${text}`); susto(); } else if (k === 'horde') { novidades.poe(`Horda! ${extra}`); susto(); }
      else if (k === 'hordewin') { novidades.poe(`Horda vencida, +${extra} moedas`); sound.sfx('mission'); this.contorno.pulsa('ouro'); } else if (k === 'duel') { novidades.poe(text); sound.sfx('horde'); }
      else if (k === 'festa') novidades.poe(text, extra); else if (k === 'left') novidades.poe(`${text} saiu ${this.sala ? 'da sala' : 'do mundo'}`); else if (k === 'wave') novidades.poe(text);
      // Resposta ao que a pessoa acabou de fazer, e o aviso de que outra pessoa já pode bater nela, continuam aparecendo na hora.
      else if (k === 'paz') { avisoDaProtecao(text); toast(text, 3600); } else if (k === 'duelo' || k === 'segue' || k === 'toca') toast(text, 2200); else if (k === 'no') { toast(text, 1800); sound.sfx('no'); }
    }
    if (e[0] === 'mission') { novidades.poe(e[1] === 1 ? `Missão cumprida! +${e[3]} moedas, +${e[4]} XP` : `Bico feito! +${e[3]} moedas`); sound.sfx('mission'); this.contorno.pulsa('ouro'); }
    if (e[0] === 'join' && e[1] !== S.profile?.id) novidades.poe(`${e[2]} entrou ${this.sala ? 'na sala' : 'no mundo'}`);
    if (this.tut === 4 && e[0] === 'chest') this.count(1); if (this.tut === 2 && e[0] === 'hit' && (e[3] as number) & 1) this.count(2);
  }

  /** Uma vez só por aparelho: onde foi parar tudo o que saiu da tela. */
  private ensina() { const k = 'gororoba.dica.rosto'; setTimeout(() => { try { if (!this.el.isConnected || localStorage.getItem(k)) return; localStorage.setItem(k, '1'); } catch { return; } toast('Toque no seu rosto para ver placar, mapa, missões e sair', 6000); }, 3200); }

  // ---------- falas ----------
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
  private step() { this.tut++; this.view.hint = null; this.tutCount = 0; void act('tutorial', String(this.tut)); sound.sfx('part'); this.tip?.remove(); this.tip = null; if (this.tut >= 6) { const m = S.profile?.story; if (m) novidades.poe(`${NPC[m.npc].name}: ${goalText(m).text}`); this.contorno.pulsa('ouro'); this.ensina(); } else setTimeout(() => this.showTip(), 500); }
  private input(k: 'move' | 'attack' | 'head' | 'dash') { if (this.tip === null && this.tut < 6) return; if (this.tut === 0 && k === 'move') this.count(3); else if (this.tut === 1 && (k === 'attack' || k === 'head')) this.count(2); else if (this.tut === 3 && k === 'dash') this.count(2); }
  where(): Where | null { const s = this.view.snap; if (!s) return null; const me = s.P.find((p) => p[0] === s.me.id); if (!me) return null; return { x: me[2], y: me[3], friends: s.P.filter((p) => p[0] !== s.me.id).map((p) => [p[1], p[2], p[3], CORES_BONDE[p[18] ?? -1]] as [string, number, number, string?]), goal: s.me.goal, ponto: s.me.ponto && [s.me.ponto[0], s.me.ponto[1], CORES_BONDE[s.me.ponto[2]] ?? '#fff', s.me.ponto[3] === s.me.id ? '' : s.me.ponto[4]], cor: bonde.gente.length ? corDoBonde(s.me.id) : undefined, evento: s.W?.lugar ? [s.W.k, s.W.x, s.W.y] : undefined }; }
}
export { city, powerBy };
