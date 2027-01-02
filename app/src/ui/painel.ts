import type { Voz } from '../audio/voz';
import { sound } from '../audio/audio';
import { city } from '../core';
import { EVENTOS } from '../game/eventos';
import type { GameView } from '../game/view';
import type { Snap } from '../net/session';
import { bonde, fileiraBonde, telaBonde } from './bonde';
import { h, ico, jogoPic, modal, toast } from './dom';
import { novidades } from './novidades';
import { goalText, type Panel } from './panels';
import { linhaPaz, relogio } from './paz';
import { quemEsta } from './social';
import { S } from './state';
import { painelVoz, trocaVoz } from './voz';

interface Partida { view: () => GameView | null; voz: () => Voz | null; abre: (p: Panel) => void; sai: () => void }
const ha = (em: number) => { const m = Math.floor((Date.now() - em) / 60000); return m < 1 ? 'agora' : `há ${m} min`; };

/** Tudo o que saiu da frente do jogo mora aqui: abre tocando no rosto e mostra a partida ao vivo. */
export function painel(q: Partida) {
  const s = S.session!, sala = city.salas.find((x) => x.tipo === s.sala), clica = (f: () => void) => () => { sound.sfx('click'); f(); }, sai = (f: () => void) => clica(() => { v.remove(); f(); }), snap = () => q.view()?.snap;
  const gente = h('div', { class: 'sub' }), agora = h('div', { class: 'agora' }), feed = h('div', { class: 'feed' }), noticias = h('section', null, h('h3', null, 'Novidades'), feed), turma = h('section', { class: 'dobonde' });
  const atalho = (nome: string, icone: string, f: () => void) => h('button', { type: 'button', onclick: f }, ico(icone, 2), h('span', null, nome)), mic = h('button', { type: 'button', onclick: () => { const voz = q.voz(); if (voz) trocaVoz(voz); } }), linha = (nome: string, botao: string, f: () => void) => h('div', { class: 'linha' }, h('div', { class: 'sp' }, nome), h('button', { class: 'b min', onclick: f }, botao));
  const telas = ([['mapa', 'Mapa', 'mapa'], ['missoes', 'Missões', 'missao'], ['amigos', 'Amigos', 'amigos'], ['treco', 'Meu treco', 'treco'], ['oficina', 'Oficina', 'arma'], ['atelie', 'Ateliê', 'roupa'], ['guia', 'Ajuda', 'ajuda'], ['ajustes', 'Ajustes', 'ajuste']] as [Panel, string, string][]).map(([p, n, i]) => atalho(n, i, sai(() => q.abre(p))));
  const copia = clica(() => { navigator.clipboard.writeText(s.code).then(() => toast('Código copiado'), () => toast('Anote o código da tela')); });
  const v = modal('papel painel', h('div', { class: 'linha alto' }, h('div', { class: 'sp' }, h('h2', null, sala?.nome ?? 'Mundo aberto'), gente), h('button', { class: 'redondo', 'aria-label': 'Fechar', onclick: clica(() => v.remove()) }, ico('fechar'))),
    h('div', { class: 'metade' }, agora, turma, noticias), h('div', { class: 'metade' }, h('div', { class: 'atalhos' }, q.voz() ? mic : null, telas),
      s.online ? h('div', { class: 'juntos' }, h('div', { class: 'linha' }, h('div', { class: 'sp' }, h('div', { class: 'sub' }, 'Código para chamar a turma'), h('b', { class: 'cod' }, s.code)), h('button', { class: 'b min', onclick: copia }, 'Copiar')), linha('Quem está aqui', 'Ver', sai(() => quemEsta(() => (snap()?.P ?? []).map((p) => [p[0], p[1], p[8], p[10]])))), q.voz() ? linha('Quem você ouve', 'Escolher', sai(() => { const voz = q.voz(); if (voz) painelVoz(voz, S.profile?.id ?? '').style.zIndex = '9'; })) : null, linhaPaz(snap, (c) => s.send(c))) : null,
      h('button', { class: 'b cheio', onclick: sai(q.sai) }, sala ? 'Sair da sala' : 'Sair do mundo', ico('sair')))); v.style.zIndex = '9';
  const chaves = new Map<HTMLElement, string>(), muda = (el: HTMLElement, k: string, f: () => void) => { if (chaves.get(el) === k) return; chaves.set(el, k); f(); };
  const pinta = () => {
    const x = snap(), voz = q.voz(); novidades.viu(); if (!x) return; const n = x.P.length; muda(gente, String(n), () => { gente.textContent = n > 1 ? `${n} pessoas jogando` : 'Só você por aqui. Chame os amigos!'; });
    if (sala) placar(agora, x, sala.tipo, muda); else missao(agora, x, muda, sai(() => q.abre('missoes')));
    const vivo = fileiraBonde(x); muda(turma, `${bonde.gente.map((m) => m.id).join()}|${vivo.map((l) => l.join()).join()}`, () => { turma.hidden = !vivo.length; turma.replaceChildren(h('div', { class: 'linha' }, h('h3', { class: 'sp' }, 'Seu bonde'), h('button', { class: 'b min', onclick: sai(telaBonde) }, 'Ver')), h('div', { class: 'gente' }, vivo.map(([nome, cor, vida, diz]) => h('div', { style: `--k:${cor}` }, h('b', null, nome), diz ? h('em', null, diz) : h('u', null, h('i', { style: `width:${vida}%` })))))); });
    const l = novidades.lista(); muda(feed, l.map((e) => e.texto + ha(e.em)).join('|'), () => { noticias.hidden = !l.length; feed.replaceChildren(...l.map((e) => h('p', null, h('span', { class: 'sp' }, e.texto), h('small', null, ha(e.em))))); });
    if (voz) { const falam = voz.gente.filter(([id]) => voz.falando(id)).map(([, nome]) => nome); muda(mic, `${voz.ligado}${falam}`, () => { mic.className = voz.ligado ? 'on' : ''; mic.setAttribute('aria-pressed', String(voz.ligado)); mic.replaceChildren(ico(voz.ligado ? 'mic' : 'semmic', 2), h('span', null, voz.ligado ? 'Microfone ligado' : 'Ligar microfone')); }); }
  };
  pinta(); const t = window.setInterval(() => { if (!v.isConnected) clearInterval(t); else pinta(); }, 250);
}

type Muda = (el: HTMLElement, k: string, f: () => void) => void;
/** Na sala: tempo, recado da vez e a classificação. Quem não está entre os três primeiros aparece logo embaixo. */
function placar(el: HTMLElement, x: Snap, tipo: string, muda: Muda) {
  const w = x.W, e = EVENTOS[w?.k ?? tipo], eu = x.me.id, top = w?.top ?? [], conta = w?.presos !== undefined && w.t > 0 ? `${w.presos} na cela` : w?.faltam !== undefined ? `Faltam ${w.faltam} de ${w.todos} baús` : '';
  muda(el, [w ? Math.ceil(Math.abs(w.t)) * Math.sign(w.t) : '', w?.txt, w?.pos, w?.meu, conta, top.join()].join('|'), () => {
    el.style.setProperty('--cor', e.cor); const fora = w && w.pos > 3 && !top.some((q) => q[0] === eu) ? [[eu, 'Você', w.meu, w.pos] as const] : [];
    el.replaceChildren(h('div', { class: 'linha' }, jogoPic(w?.k ?? tipo, 48), h('div', { class: 'sp' }, h('h3', null, e.nome), h('div', { class: 'sub' }, !w ? 'A próxima rodada já vem' : w.t < 0 ? 'Já vai começar' : w.txt || e.naSala || e.chama)), w ? h('b', { class: 'tempo' }, relogio(Math.ceil(Math.abs(w.t)))) : null),
      top.length ? h('ol', null, [...top.map((q, i) => [q[0], q[0] === eu ? 'Você' : q[1], q[2], i + 1] as const), ...fora].map(([id, nome, pts, lugar]) => h('li', { class: id === eu ? 'sou' : '' }, h('b', null, `${lugar}º`), h('span', { class: 'sp' }, nome), h('i', null, `${pts} ${pts === 1 ? 'ponto' : 'pontos'}`)))) : '', conta ? h('div', { class: 'conta' }, conta) : '');
  });
}
/** No mundo aberto: a missão de agora e, se for o caso, a brincadeira do bairro em que a pessoa está. */
function missao(el: HTMLElement, x: Snap, muda: Muda, abre: () => void) {
  const m = S.profile!.story, g = goalText(m), tem = Math.min(m.have, g.amount), f = x.me.festa;
  muda(el, [m.key, m.step, tem, f?.join()].join('|'), () => { el.replaceChildren(h('button', { class: 'missao', type: 'button', onclick: abre }, h('div', { class: 'sub' }, 'Missão de agora'), h('h3', null, m.title), h('div', { class: 'linha' }, h('span', { class: 'sp' }, g.text), h('b', null, `${tem}/${g.amount}`)), h('div', { class: 'bar' }, h('i', { style: `width:${(100 * tem) / g.amount}%` }))), ...(f ? [h('div', { class: 'linha festinha' }, jogoPic(f[0], 44), h('div', { class: 'sp' }, h('h3', null, f[1]), h('div', { class: 'sub' }, f[2])))] : [])); });
}
