import { partBy } from '../core';
import { sound } from '../audio/audio';
import { EVENTOS } from '../game/eventos';
import { actor, dispensavel, h, pic } from './dom';
import { novidades } from './novidades';
import { cartao } from './social';
import { S } from './state';

/** Largada e chegada de cada rodada. O tempo fica no aro do rosto, o resto no contorno da tela e no painel. */
export class Rodada {
  private podio: HTMLElement | null = null;
  constructor(private hud: HTMLElement) {}
  /** Avisos do servidor. Devolve verdade quando era sobre uma rodada. */
  event(e: unknown[]): boolean {
    const tipo = String(e[0]); if (!/^ev(ento|conta|vale|fim)$/.test(tipo)) return false;
    if (tipo === 'evento') sound.festa('chamada'); else if (tipo === 'evconta') sound.festa('bip');
    else if (tipo === 'evvale') { sound.festa('apito'); this.podio?.remove(); const el = h('div', { class: 'largada' }, 'VALENDO!'); this.hud.append(el); setTimeout(() => el.remove(), 1000); }
    else this.fim(e);
    return true;
  }
  private fim(e: unknown[]) {
    const [, k, texto, pos, pts, moedas, ganhou, topo] = e as [string, string, string, number, number, number, [string, number][], [string, string, string, number][]], v = EVENTOS[k]; if (!v) return;
    if (pos < 1) { if (topo.length) novidades.poe(`${topo[0][1]} venceu: ${v.nome}`, k); return; }
    const eu = S.profile?.id ?? ''; sound.festa(pos <= 3 || k === 'crianca' || k === 'caixa' ? 'festao' : 'pega'); this.podio?.remove();
    // O abraço, a captura e o caixote abrindo aparecem antes de o pódio entrar na frente.
    const espera = k === 'ladrao' || k === 'crianca' || k === 'tesouro' ? 1700 : 500;
    const ordem = topo.length > 2 ? [topo[1], topo[0], topo[2]] : topo.length === 2 ? [topo[1], topo[0]] : topo, alto = (q: (typeof topo)[number]) => topo.indexOf(q);
    const el = h('div', { class: 'podio', style: `--cor:${v.cor}` }, h('small', null, v.nome), h('h2', null, texto || (pos === 1 ? 'Você venceu!' : `${topo[0]?.[1] ?? ''} venceu!`)),
      h('div', { class: 'degraus' }, ordem.map((q) => h(q[0] === eu ? 'div' : 'button', { class: `d${alto(q) + 1}${q[0] === eu ? ' sou' : ''}`, onclick: q[0] === eu ? undefined : () => cartao(q[0], { username: q[1], look: q[2] }) }, actor(q[2], 74, 88, { cheer: alto(q) === 0, noShadow: true }), h('div', { class: 'bloco' }, h('b', null, `${alto(q) + 1}º`), h('span', null, q[0] === eu ? 'Você' : q[1]), h('i', null, `${q[3]} ${q[3] === 1 ? 'ponto' : 'pontos'}`))))),
      pos > 3 ? h('p', null, `Você ficou em ${pos}º lugar, com ${pts} ${pts === 1 ? 'ponto' : 'pontos'}`) : null,
      h('div', { class: 'premio' }, h('small', null, 'Seu prêmio'), h('div', null, ganhou.map(([id, n]) => h('span', { title: partBy.get(id)?.name ?? '', class: /^(engrenagem|cristal|gema)$/.test(id) ? 'boa' : '' }, pic('peca', id, 40), `×${n}`)), h('span', null, pic('moeda', 1, 32), `+${moedas}`))));
    el.append(dispensavel(el, () => el.remove())); this.podio = el; setTimeout(() => { if (this.podio === el) this.hud.append(el); }, espera); setTimeout(() => { el.classList.add('some'); setTimeout(() => el.remove(), 260); }, 7000 + espera);
  }
}
