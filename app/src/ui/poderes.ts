import { catalog, powerBy, type MyPower, type Preset } from '../core';
import { novidade } from '../art/roteiros';
import { Palco } from '../game/palco';
import { animate, fmt, h, ico, pic, price, sheet } from './dom';
import { sound } from '../audio/audio';

/** Chão da prévia, uma cor por poder, sempre a mesma. */
const CHAO = ['#e8c98f', '#bfe0a8', '#f2c6b4', '#c9d6f0', '#e6cdf0', '#b9e3dc'];
const chaoDe = (id: string) => CHAO[[...id].reduce((s, q) => s + q.charCodeAt(0), 0) % CHAO.length];
/** Prévia viva do poder: o personagem solta, os bonecos de treino apanham, e recomeça. */
export function palcoPic(look: string, id: string, nivel: number, w: number, hh: number) {
  const { cv, c, ratio } = sheet(w, hh); cv.style.width = '100%'; cv.style.height = 'auto'; cv.style.display = 'block'; const p = new Palco(look, id, nivel), k = w / 1010; let antes = 0;
  animate(cv, (t) => { const dt = antes ? Math.min(0.05, t - antes) : 0; antes = t; p.passo(dt); c.setTransform(ratio, 0, 0, ratio, 0, 0); c.fillStyle = chaoDe(p.id); c.fillRect(0, 0, w, hh); c.fillStyle = 'rgba(255,255,255,.16)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(((i * 137) % 100) * w / 100, ((i * 61) % 100) * hh / 100, 34, 13, 0, 0, 7); c.fill(); } c.translate(w * 0.36, hh * 0.68); c.scale(k, k); p.pinta(c, t, -w * 0.4 / k, w * 0.7 / k); });
  return { el: cv, troca: (q: string, n: number) => p.troca(q, n) };
}
const estrelas = (n: number, max = 3) => h('span', { class: 'evo', 'aria-label': `Evolução ${n} de ${max}` }, Array.from({ length: max }, (_, i) => h('i', { class: i < n ? 'on' : '' }, '★')));
const evo = (n: number) => Math.floor((n - 1) / 3);

/** Prévias já montadas: assim a cena não recomeça do zero a cada compra. */
const cenas = new Map<string, ReturnType<typeof palcoPic>>(); const vendo = new Map<string, number>();
/** Cartão de um poder, com a prévia, os números de agora e do próximo nível e o botão de subir. */
export function cartaPoder(p: MyPower, i: number, look: string, moedas: number, subir: (id: string) => Promise<boolean>, redesenha: () => void) {
  const q = powerBy.get(p.id); if (!q) return null; const chave = `${p.id}|${look}`, ver = vendo.get(p.id) ?? p.lvl; let cena = cenas.get(chave); if (!cena) { cena = palcoPic(look, p.id, ver, 440, 244); if (cenas.size > 5) cenas.clear(); cenas.set(chave, cena); } cena.troca(p.id, ver);
  const max = p.cost < 0, degraus = Array.from({ length: 11 - p.lvl }, (_, k) => p.lvl + k), traz = novidade(p.id, Math.max(ver, 2));
  return h('div', { class: 'carta poder' },
    h('div', { class: 'palquinho' }, cena.el, h('span', { class: 'chip branco grau' }, `Nível ${p.lvl}`, estrelas(evo(p.lvl))), h('span', { class: 'chip botao' }, i ? 'Botão pequeno' : 'Botão grande')),
    degraus.length > 1 ? h('div', { class: 'espiar' }, h('span', null, 'Espiar:'), degraus.map((n) => h('button', { 'aria-pressed': String(n === ver), onclick: () => { sound.sfx('tap'); if (n === p.lvl) vendo.delete(p.id); else vendo.set(p.id, n); redesenha(); } }, n === p.lvl ? 'Agora' : n === 10 ? '10 ★' : String(n)))) : null,
    ver > 1 ? h('p', { class: 'traz' }, h('b', null, `Nível ${ver}: `), traz) : null,
    h('div', { class: 'linha', style: 'align-items:flex-start;margin-top:12px' }, h('div', { class: 'icone' }, pic('poder', p.id, 54)), h('div', { class: 'sp' }, h('h3', null, q.name), h('p', { class: 'sub', style: 'margin-top:3px' }, q.desc))),
    h('div', { class: 'ficha' }, p.ficha.map(([nome, agora, depois]) => h('div', null, h('span', null, nome), h('b', null, agora), !max && depois !== agora ? h('b', { class: 'sobe' }, ico('seta', 2.6), depois) : null))),
    max ? h('div', { class: 'cheio' }, 'Poder no máximo') : [h('p', { class: 'sub', style: 'margin:0 0 10px;font-weight:640' }, p.lvl === 9 ? `O último nível solta o final: ${novidade(p.id, 10)}!` : `No nível ${p.lvl + 1} entra: ${novidade(p.id, p.lvl + 1)}.`),
      h('button', { class: 'b', style: 'width:100%', disabled: moedas < p.cost, 'aria-label': `Subir ${q.name} para o nível ${p.lvl + 1} por ${p.cost} moedas`, onclick: async (e: MouseEvent) => { const b = e.currentTarget as HTMLButtonElement; b.disabled = true; vendo.delete(p.id); if (!(await subir(p.id))) b.disabled = moedas < p.cost; } }, moedas < p.cost ? `Faltam ${fmt(p.cost - moedas)}` : `Subir para o nível ${p.lvl + 1}`, price(p.cost, 22))]);
}
/** Os dois poderes de um personagem da loja: toque em um para ver a animação dele. */
export function vitrinePoderes(pr: Preset) {
  const cena = palcoPic(pr.look, pr.powers[0], 1, 360, 214), nome = h('p', { class: 'sub', style: 'text-align:center;margin:8px 0 0;min-height:38px' }), bots = pr.powers.map((id, i) => h('button', { class: 'opcao', 'aria-pressed': String(!i), onclick: () => { sound.sfx('tap'); mostra(i); } }, pic('poder', id, 38), h('span', null, powerBy.get(id)?.name ?? '')));
  const mostra = (i: number) => { cena.troca(pr.powers[i], 1); bots.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))); nome.textContent = powerBy.get(pr.powers[i])?.desc ?? ''; }; mostra(0);
  return h('div', { class: 'vitrine' }, h('div', { class: 'palquinho' }, cena.el), h('div', { class: 'opcoes' }, bots), nome);
}
/** Personagem que manda nos poderes de agora. */
export const donoAtual = (powers: string[], look: string) => { const q = powerBy.get(powers[0]); return (q?.hero && catalog.presets.find((p) => p.id === q.hero)) || catalog.presets.find((p) => p.look === look && p.price === 0) || null; };
