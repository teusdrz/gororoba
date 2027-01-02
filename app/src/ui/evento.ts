import { partBy } from '../core';
import { sound } from '../audio/audio';
import { EVENTOS } from '../game/eventos';
import type { Session, Snap } from '../net/session';
import { actor, dispensavel, h, jogoPic, pic, toast } from './dom';
import { cartao } from './social';
import { S } from './state';

type Linha = [id: string, nome: string, pontos: number];
const relogio = (s: number) => { const n = Math.max(0, Math.ceil(s)); return n > 59 ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}` : String(n); };
const FRIO = ['#5fb6ff', '#7fd8e8', '#ffd23a', '#ff9a2e', '#ff3b2e'];

/** Acontecimento do mundo na tela: a chamada grande, o cartão com tempo e placar ao vivo e o pódio com os prêmios. */
export class CartaoEvento {
  /** Nas salas de dinâmicas: quantos na cela, quantos baús faltam, e a explicação grande só na primeira rodada. */
  private conta = h('div', { class: 'conta' }); private explicou = false;
  el = h('div', { class: 'evento', hidden: true, role: 'status' }); private k = ''; private nome = h('i'); private txt = h('span'); private tempo = h('b', { class: 'tempo' }); private placar = h('div', { class: 'placar' }); private meio = h('div', { class: 'anda', hidden: true }); private ir: HTMLButtonElement; private antes = ''; private podia = false; private chamado: HTMLElement | null = null; private podio: HTMLElement | null = null;
  /** Quem fecha o cartão fica só com um botão no canto, que traz ele de volta. No próximo acontecimento o cartão aparece de novo. */
  volta = h('button', { class: 'volta', hidden: true, 'aria-label': 'Mostrar o acontecimento', onclick: () => { sound.sfx('click'); this.fechado = false; } }); private voltaT = h('b'); private entre = ''; private fechado = false; private x = dispensavel(this.el, () => { this.fechado = true; this.el.hidden = true; });
  constructor(private hud: HTMLElement, private session: Session, private quieto: () => boolean) { this.ir = this.voar(); }
  private voar() { return h('button', { class: 'voar', onclick: () => { this.session.send('vem'); sound.sfx('power'); this.chamado?.remove(); this.chamado = null; } }, jogoPic('chuva', 30, false), 'Ir de paraquedas'); }

  tick(s: Snap) {
    const w = s.W; this.pausa(!w && s.sala ? s.sala : ''); if (!w || this.quieto()) { if (this.k) { this.el.hidden = this.volta.hidden = true; this.fechado = false; this.k = ''; } if (this.chamado) { this.chamado.remove(); this.chamado = null; } return; }
    if (this.k !== w.k) { this.k = w.k; this.fechado = false; this.volta.style.setProperty('--cor', EVENTOS[w.k]?.cor ?? '#ffc52f'); this.volta.replaceChildren(jogoPic(w.k, 32), this.voltaT); this.antes = ''; this.ir = this.voar(); this.el.style.setProperty('--cor', EVENTOS[w.k]?.cor ?? '#ffc52f'); this.nome.textContent = EVENTOS[w.k]?.nome ?? ''; this.el.replaceChildren(h('div', { class: 'alto' }, jogoPic(w.k, 44), h('div', { class: 'sp' }, this.nome, this.txt), this.tempo), this.meio, h('div', { class: 'resumo' }, this.conta, this.placar), this.ir, this.x); }
    this.el.hidden = this.fechado; this.volta.hidden = !this.fechado; if (this.txt.textContent !== w.txt) this.txt.textContent = w.txt; const t = relogio(Math.abs(w.t)); if (this.tempo.textContent !== t) this.tempo.textContent = this.voltaT.textContent = t;
    this.el.classList.toggle('vem', w.t < 0); this.el.classList.toggle('corre', w.t > 0 && w.t < 10); if (this.chamado && this.podia && !w.ir) { this.chamado.remove(); this.chamado = null; } this.podia = w.ir === 1; this.ir.hidden = !w.ir || !!this.chamado; const voa = this.chamado?.querySelector<HTMLElement>('.voar'); if (voa) voa.hidden = !w.ir;
    const cela = w.presos !== undefined && w.t > 0 ? `Na cela: ${w.presos}` : w.faltam !== undefined ? `Faltam ${w.faltam} de ${w.todos} baús` : ''; if (this.conta.textContent !== cela) { this.conta.textContent = cela; this.conta.hidden = !cela; if (cela) { this.conta.classList.remove('pula'); void this.conta.offsetWidth; this.conta.classList.add('pula'); } }
    const key = `${w.k}|${Math.round(w.q * 100)}|${w.est}|${w.meu}|${w.pos}|${w.top.map((q) => q.join()).join(';')}`; if (key === this.antes) return; this.antes = key;
    // Andamento: barra para quem empurra junto, termômetro para o tesouro.
    this.meio.hidden = w.q < 0 || w.t < 0; this.meio.classList.toggle('termo', w.k === 'tesouro'); this.meio.classList.toggle('ruim', w.k !== 'ladrao' && w.k !== 'tesouro' && (w.k === 'crianca' ? w.est === 2 : w.est === 1));
    if (!this.meio.hidden) { if (w.k === 'tesouro') this.meio.replaceChildren(...FRIO.map((cor, i) => h('i', { style: i <= w.q ? `background:${cor}` : '' }))); else { const i = h('i', { style: `width:${Math.max(2, 100 * w.q)}%` }); this.meio.replaceChildren(i); } this.meio.classList.toggle('ferve', w.k === 'tesouro' && w.q === 4); }
    const eu = S.profile?.id ?? ''; this.placar.replaceChildren(...w.top.map((q: Linha, i) => h('span', { class: `m${i + 1}${q[0] === eu ? ' sou' : ''}` }, h('b', null, `${i + 1}º`), h('em', null, q[0] === eu ? 'Você' : q[1]), String(q[2]))), w.pos > 3 ? h('span', { class: 'sou' }, h('b', null, `${w.pos}º`), h('em', null, 'Você'), String(w.meu)) : ''); this.placar.hidden = !w.top.length;
  }

  /** Entre uma rodada e outra da sala: a pessoa nunca fica sem saber o que vem. */
  private pausa(k: string) {
    if (k === this.entre) return; this.entre = k; if (!k) { if (!this.k) this.el.hidden = true; return; } const v = EVENTOS[k]; if (!v) return;
    this.el.style.setProperty('--cor', v.cor); this.el.classList.remove('corre', 'vem'); this.el.replaceChildren(h('div', { class: 'alto' }, jogoPic(k, 44), h('div', { class: 'sp' }, h('i', null, v.nome), h('span', null, 'A próxima rodada já vem')))); setTimeout(() => { if (this.entre === k) this.el.hidden = false; }, 0);
  }

  /** Avisos do servidor. Devolve verdade quando era sobre um acontecimento. */
  event(e: unknown[]): boolean {
    const tipo = String(e[0]); if (!/^ev(ento|conta|vale|fim)$/.test(tipo)) return false; if (this.quieto()) return true;
    if (tipo === 'evento') { sound.festa('chamada'); this.chama(String(e[1]), String(e[2])); }
    else if (tipo === 'evconta') sound.festa('bip');
    else if (tipo === 'evvale') { sound.festa('apito'); this.chamado?.remove(); this.chamado = null; const el = h('div', { class: 'aviso' }, h('div', { class: 'tit' }, 'VALENDO!')); el.append(dispensavel(el, () => el.remove())); this.hud.append(el); setTimeout(() => el.remove(), 1500); }
    else this.fim(e);
    return true;
  }
  private chama(k: string, lugar: string) {
    const v = EVENTOS[k]; if (!v) return; this.chamado?.remove(); this.podio?.remove(); this.fechado = false; const sala = this.session.sala; if (sala && this.explicou) return; this.explicou = true;
    const el = h('div', { class: 'chamado', style: `--cor:${v.cor}` }, h('div', { class: 'medalhao' }, jogoPic(k, 92)), h('small', null, sala ? lugar : 'Acontecendo agora'), h('h2', null, v.nome), h('p', null, sala ? v.naSala : v.chama), sala ? null : h('div', { class: 'onde' }, lugar), sala ? null : this.voar()); el.append(dispensavel(el, () => { el.remove(); if (this.chamado === el) this.chamado = null; })); this.chamado = el; this.hud.append(el);
    setTimeout(() => { el.classList.add('some'); setTimeout(() => { el.remove(); if (this.chamado === el) this.chamado = null; }, 260); }, 6200);
  }
  private fim(e: unknown[]) {
    const [, k, texto, pos, pts, moedas, ganhou, topo] = e as [string, string, string, number, number, number, [string, number][], [string, string, string, number][]], v = EVENTOS[k]; if (!v) return; this.chamado?.remove(); this.chamado = null;
    const eu = S.profile?.id ?? '';
    // Quem não foi só fica sabendo quem venceu, sem nada na frente do jogo.
    if (pos < 1) { if (topo.length) toast(`${topo[0][1]} venceu: ${v.nome}`, 3200, jogoPic(k, 34)); return; }
    sound.festa(pos <= 3 || k === 'crianca' || k === 'caixa' ? 'festao' : 'pega'); this.podio?.remove();
    // O abraço, a captura e o caixote abrindo aparecem antes de o pódio entrar na frente.
    const espera = k === 'ladrao' || k === 'crianca' || k === 'tesouro' ? 1700 : 500;
    const ordem = topo.length > 2 ? [topo[1], topo[0], topo[2]] : topo.length === 2 ? [topo[1], topo[0]] : topo, alto = (q: (typeof topo)[number]) => topo.indexOf(q);
    const el = h('div', { class: 'podio', style: `--cor:${v.cor}` }, h('small', null, v.nome), h('h2', null, texto || (pos === 1 ? 'Você venceu!' : `${topo[0]?.[1] ?? ''} venceu!`)),
      h('div', { class: 'degraus' }, ordem.map((q) => h(q[0] === eu ? 'div' : 'button', { class: `d${alto(q) + 1}${q[0] === eu ? ' sou' : ''}`, onclick: q[0] === eu ? undefined : () => cartao(q[0], { username: q[1], look: q[2] }) }, actor(q[2], 74, 88, { cheer: alto(q) === 0, noShadow: true }), h('div', { class: 'bloco' }, h('b', null, `${alto(q) + 1}º`), h('span', null, q[0] === eu ? 'Você' : q[1]), h('i', null, `${q[3]} ${q[3] === 1 ? 'ponto' : 'pontos'}`))))),
      pos > 3 ? h('p', null, `Você ficou em ${pos}º lugar, com ${pts} ${pts === 1 ? 'ponto' : 'pontos'}`) : null,
      h('div', { class: 'premio' }, h('small', null, 'Seu prêmio'), h('div', null, ganhou.map(([id, n]) => h('span', { title: partBy.get(id)?.name ?? '', class: /^(engrenagem|cristal|gema)$/.test(id) ? 'boa' : '' }, pic('peca', id, 40), `×${n}`)), h('span', null, pic('moeda', 1, 32), `+${moedas}`))));
    el.append(dispensavel(el, () => el.remove())); this.podio = el; setTimeout(() => { if (this.podio === el && !this.chamado) this.hud.append(el); }, espera); setTimeout(() => { el.classList.add('some'); setTimeout(() => el.remove(), 260); }, 7500 + espera);
  }
}
