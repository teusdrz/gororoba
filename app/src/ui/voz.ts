import { sound } from '../audio/audio';
import { vozPref, type Voz } from '../audio/voz';
import { h, ico, modal, toast } from './dom';
import { quemOuve } from './social';

/** Primeira vez: explica quem ouve antes de o aparelho pedir a permissão. */
function combinado(sim: () => void) {
  document.querySelectorAll('.brinde').forEach((n) => n.remove());
  const v = modal('papel', h('div', { class: 'linha', style: 'margin-bottom:12px' }, h('h2', { class: 'sp' }, 'Conversar por voz'), h('button', { class: 'redondo', 'aria-label': 'Fechar', onclick: () => v.remove() }, ico('fechar'))),
    h('div', { class: 'texto' }, h('p', null, `Com o microfone ligado: ${quemOuve().toLowerCase()}. Você escolhe quem em Ajustes, "Jogar com amigos".`), h('p', null, 'A voz passa na hora e não é gravada. Você desliga quando quiser.'), h('p', null, 'Não fale seu nome completo, endereço, escola nem telefone. Tem menos de 18 anos? Combine antes com seu responsável.')),
    h('button', { class: 'b cheio', style: 'margin-top:16px', onclick: () => { v.remove(); vozPref.set({ aceite: true }); sim(); } }, 'Ligar microfone', ico('mic')), h('button', { class: 'b cheio claro', style: 'margin-top:9px', onclick: () => v.remove() }, 'Agora não'));
}
export async function ligaVoz(voz: Voz) { if (!vozPref.get().aceite) { combinado(() => void ligaVoz(voz)); return; } if (await voz.liga()) toast(`Microfone ligado. ${quemOuve()}.`, 3000); }
export function trocaVoz(voz: Voz) { sound.sfx('click'); if (voz.ligado) { voz.desliga(); toast('Microfone desligado'); } else void ligaVoz(voz); }

/** Tela com quem está no mundo: silenciar uma pessoa ou parar de ouvir todo mundo. */
export function painelVoz(voz: Voz, eu: string) {
  const corpo = h('div', { class: 'pilha' }), antes = voz.onMuda;
  const linha = (icone: string, nome: string, texto: string, ligado: boolean, rotulo: string, f: () => void) => h('div', { class: 'carta linha', style: 'padding:11px 14px;gap:12px;border-radius:22px' }, h('span', { class: 'redondo', style: ligado ? 'background:var(--menta)' : 'background:var(--cinza2)' }, ico(icone)), h('div', { class: 'sp', style: 'min-width:0' }, h('h3', { style: 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap' }, nome), texto ? h('div', { class: 'sub' }, texto) : null), h('button', { class: 'b min', type: 'button', 'aria-label': `${rotulo}: ${nome}`, onclick: f }, rotulo));
  const desenha = () => {
    const outros = voz.gente.filter(([id]) => id !== eu);
    corpo.replaceChildren(linha(voz.ligado ? 'mic' : 'semmic', 'Microfone', voz.ligado ? quemOuve() : 'Desligado', voz.ligado, voz.ligado ? 'Desligar' : 'Ligar', () => trocaVoz(voz)),
      linha(voz.ouve ? 'ouvir' : 'semsom', 'Ouvir todos', voz.ouve ? '' : 'Você não ouve ninguém', voz.ouve, voz.ouve ? 'Parar' : 'Ouvir', () => { sound.sfx('click'); voz.ouve = !voz.ouve; }),
      outros.length ? h('h3', { style: 'margin:10px 2px 0' }, 'Neste mundo') : h('p', { class: 'sub', style: 'text-align:center;margin-top:8px' }, 'Só você está neste mundo agora. Chame alguém com o código.'),
      ...outros.map(([id, nome]) => { const m = voz.mudos.has(id); return linha(m ? 'semsom' : 'ouvir', nome, m ? 'Você não ouve esta pessoa' : '', !m, m ? 'Ouvir' : 'Silenciar', () => { sound.sfx('click'); voz.muda(id); }); }));
  };
  const v = modal('papel', h('div', { class: 'linha', style: 'margin-bottom:14px' }, h('h2', { class: 'sp' }, 'Conversa por voz'), h('button', { class: 'redondo', 'aria-label': 'Fechar', onclick: () => v.remove() }, ico('fechar'))), corpo);
  let quem = ''; voz.onMuda = () => { antes(); desenha(); }; desenha();
  const relogio = window.setInterval(() => { if (!v.isConnected) { clearInterval(relogio); voz.onMuda = antes; return; } const k = voz.gente.join(); if (k !== quem) { quem = k; desenha(); } }, 500); return v;
}
