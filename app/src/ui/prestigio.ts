import { catalog, MESTRE, nivelDe, prestigioDe, VOLTA, type Profile } from '../core';
import { CORES, emblema, emblemaDe, ficha, moldura, prestigioPronto } from '../art/prestigio';
import { spark, star, type Ctx } from '../art/pen';
import { chama, raioLuz } from '../art/brilhos';
import { peca } from '../art/evolucao';
import { sound } from '../audio/audio';
import { act, num, S } from './state';
import { actor, animate, fmt, h, ico, modal, pic, sheet, weaponPic } from './dom';

const { sin, cos, PI, max, min } = Math;
const limpa = (c: Ctx, r: number, w: number, hh: number) => { c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, w, hh); };

/** Moldura viva do retrato: aro do prestígio, faíscas correndo e o emblema na frente. */
export function molduraViva(p: number, raio: number, lado: number) {
  const { cv, c, ratio } = sheet(lado, lado); cv.className = 'moldura'; const m = lado / 2, cor = CORES[p - 1];
  animate(cv, (t) => { limpa(c, ratio, lado, lado); if (p >= 7) { c.save(); c.globalAlpha = 0.5 + 0.18 * sin(t * 2.4); raioLuz(c, m, m, raio * 1.75, cor); c.restore(); } moldura(c, p, m, m, raio, p === 6 ? 0.05 * sin(t * 1.6) : 0);
    const n = p >= MESTRE ? 5 : p >= 8 ? 4 : p >= 5 ? 3 : 2; for (let i = 0; i < n; i++) { const a = t * 0.9 + (i / n) * 2 * PI, z = 0.5 + 0.5 * sin(t * 3.1 + i * 2.1), x = m + cos(a) * raio * 1.16, y = m + sin(a) * raio * 1.16; if (i % 2) star(c, x, y, 3.4 * z + 0.6, '#ffe58a', 5, 0.5, 1.2, t * 2); else spark(c, x, y, 5.4 * z + 0.4, '#ffffff', 1.4); }
    emblema(c, p, m - raio * 0.92, m + raio * 0.82, raio * 1.42 * (1 + 0.035 * sin(t * 2.2)), 0.05 * sin(t * 1.3), 1, true); });
  return cv;
}
/** Emblema em destaque, com raios de luz atrás. `apagado` mostra só a silhueta do que ainda falta. */
export function emblemaPic(p: number, w: number, hh = w, apagado = false, festa = false) {
  const { cv, c, ratio } = sheet(w, hh); cv.style.maxWidth = '100%'; const cor = CORES[p - 1], k = min(w, hh);
  animate(cv, (t) => { limpa(c, ratio, w, hh); if (!apagado && festa) { c.save(); c.translate(w / 2, hh / 2); c.rotate(t * 0.25); c.globalAlpha = 0.5; for (let i = 0; i < 12; i++) { c.rotate(PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(-k * 0.06, -k * 0.62); c.lineTo(k * 0.06, -k * 0.62); c.closePath(); c.fillStyle = i % 2 ? cor : '#fff3b0'; c.fill(); } const g = c.createRadialGradient(0, 0, k * 0.2, 0, 0, k * 0.5); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = 1; c.globalCompositeOperation = 'destination-in'; c.fillStyle = g; c.fillRect(-w, -w, w * 2, w * 2); c.restore(); }
    emblema(c, p, w / 2, hh / 2 + sin(t * 1.8) * k * 0.012, k * (festa ? 0.8 : 0.74), festa ? 0.03 * sin(t * 1.4) : 0, 1, true);
    if (apagado) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(40,36,48,.9)'; c.fillRect(0, 0, w, hh); c.globalCompositeOperation = 'source-over'; }
    else if (festa) for (let i = 0; i < 7; i++) { const a = i * 0.9 + t * 0.4, z = 0.5 + 0.5 * sin(t * 3 + i * 1.7); spark(c, w / 2 + cos(a) * k * 0.44, hh / 2 + sin(a) * k * 0.42, k * 0.035 * z + 0.5, '#ffffff', 2); } });
  return cv;
}
export function fichaPic(lado: number, gira = false) { const { cv, c, ratio } = sheet(lado, lado); animate(cv, (t) => { limpa(c, ratio, lado, lado); ficha(c, lado / 2, lado / 2, lado * 0.94, gira ? t * 1.6 : 0); }); return cv; }

/** Quanto falta, em níveis e em barra, para o próximo prestígio. */
function caminho(p: Profile) { const q = prestigioDe(p.level), n = nivelDe(p.level), mestre = q === MESTRE, frac = min(1, p.xp / p.xpNext); return { q, n, mestre, k: mestre ? (n - 50 + frac) / 950 : (n - 1 + frac) / VOLTA }; }

/** Cartão do prestígio no Treco: emblema de agora, caminho até o próximo e as fichas para trocar. */
export function cartaPrestigio(p: Profile, redesenha: () => void) {
  const { q, n, mestre, k } = caminho(p), agora = emblemaDe(q), vem = emblemaDe(q + 1), fichas = p.fichas ?? 0;
  return h('div', { class: 'carta prestigio', style: `--cor:${q ? CORES[q - 1] : '#9aa4b2'}` },
    h('div', { class: 'linha', style: 'align-items:center;gap:14px' }, h('button', { class: 'emb', 'aria-label': 'Ver todos os emblemas', onclick: () => { sound.sfx('click'); galeria(p); } }, q ? emblemaPic(q, 128, 128, false, true) : emblemaPic(1, 128, 128, true)),
      h('div', { class: 'sp' }, h('span', { class: 'chip', style: 'background:rgba(0,0,0,.34)' }, q ? (mestre ? 'Mestre' : `Prestígio ${q}`) : 'Sem prestígio'), h('h2', { style: 'margin:8px 0 3px;font-size:23px' }, agora?.name ?? 'Chegue ao nível 50'), h('p', { class: 'sub' }, agora?.desc ?? 'Você ganha o primeiro emblema, uma moldura e uma ficha.'))),
    h('div', { class: 'linha', style: 'margin:14px 0 7px;font-weight:660;font-size:13px' }, h('span', { class: 'sp' }, mestre ? `Nível ${n} de 1000` : `Nível ${n} de 50`), vem ? `Próximo: ${vem.name}` : 'O topo do topo'), h('div', { class: 'bar' }, h('i', { style: `width:${(100 * k).toFixed(1)}%` })),
    p.regra && p.regra >= 2 ? h('div', { class: 'fichas' }, fichaPic(52, fichas > 0), h('div', { class: 'sp' }, h('b', null, fichas === 1 ? '1 ficha' : `${fichas} fichas`), h('div', { class: 'sub', style: 'color:inherit;opacity:.85' }, fichas ? 'Troque por uma coisa que é só sua.' : 'Cada prestígio dá uma ficha.')), h('button', { class: 'b min manga', onclick: () => { sound.sfx('click'); troca(redesenha); } }, fichas ? 'Trocar' : 'Ver trocas', ico('seta'))) : null);
}
/** Os onze emblemas: os conquistados em cor, os que faltam em sombra. */
function galeria(p: Profile) {
  const q = prestigioDe(p.level), v = modal('v4', h('div', { class: 'linha', style: 'margin-bottom:6px' }, h('h2', { class: 'sp' }, 'Emblemas'), h('button', { class: 'redondo', 'aria-label': 'Fechar', onclick: () => v.remove() }, ico('fechar'))), h('p', { class: 'sub', style: 'margin-bottom:14px' }, 'No nível 50 você vira prestígio: ganha o emblema, a moldura do retrato e o distintivo na roupa, e a contagem volta para o nível 1. Vida, força, armas e moedas ficam todas com você.'),
    h('div', { class: 'galeria' }, catalog.emblemas.map((e, i) => h('div', { class: i < q ? '' : 'falta' }, emblemaPic(i + 1, 92, 92, i >= q), h('b', null, i === 10 ? 'Mestre' : `${i + 1}`), h('span', null, e.name)))));
}

// ---------- troca de fichas ----------
let aba: 'passe' | 'ouro' | 'rastro' = 'passe';
/** Pedacinho do rastro andando, para escolher vendo. */
function rastroPic(id: string, w: number, hh: number, look: string) { const boneco = actor(look, hh * 0.82, hh, { state: 'walk', mv: 1, noShadow: true }), { cv, c, ratio } = sheet(w, hh); animate(cv, (t) => { limpa(c, ratio, w, hh); for (let i = 0; i < 9; i++) { const u = (t * 0.7 + i / 9) % 1; pegada(c, id, w - hh * 0.62 - u * (w - hh * 0.5), hh - 13 + (i % 2 ? 4 : -3), u, i, t, 0.9); } }); return h('div', { class: 'rastropic', style: `width:${w}px;height:${hh}px` }, cv, boneco); }
/** Desenho de uma marca do rastro. u vai de 0 (acabou de pisar) a 1 (sumiu). */
export function pegada(c: Ctx, id: string, x: number, y: number, u: number, s: number, t: number, z = 1) {
  const f = (u < 0.12 ? u / 0.12 : 1 - ((u - 0.12) / 0.88) ** 2) * z; if (f <= 0.03) return; const lado = (s * 0.618) % 1 - 0.5;
  if (id === 'fogo') { chama(c, x, y + 3, 13 * f, 0.15 * sin(t * 7 + s), t, s); return; }
  if (id === 'raio') { c.save(); c.globalAlpha *= min(1, f * 1.4) * ((Math.floor(t * 14 + s) % 5) ? 1 : 0.25); peca(c, '*raio', x + lado * 16, y - 9 * f, 0.62 * f, lado * 5, s); c.restore(); return; }
  if (id === 'flores') { peca(c, s % 2 ? 'florrosa' : 'florazul', x + lado * 12, y - 9 * f, 0.33 * f, 0.2 * sin(t * 3 + s), s); return; }
  if (id === 'confete') { for (let i = 0; i < 3; i++) { const a = (s * 2.4 + i * 2.1) % 6.283, r = 9 + 16 * u; c.save(); c.translate(x + cos(a) * r, y - 12 - 18 * sin(u * PI) + sin(a) * r * 0.4); c.rotate(t * 5 + i + s); c.scale(f, f * cos(t * 7 + i)); c.fillStyle = '#17141c'; c.fillRect(-6.5, -5, 13, 10); c.fillStyle = ['#ff3d6e', '#ffd21a', '#2fc46a', '#2f9be8', '#ff8420'][(s + i) % 5]; c.fillRect(-4.5, -3, 9, 6); c.restore(); } return; }
  if (id === 'ouro') { peca(c, '*moeda', x + lado * 18, y - 8 - 20 * u, 0.42 * f, t * 2 + s, s); spark(c, x - lado * 26, y - 6 - 30 * u, 8 * f, '#fff3b0', 1.8); return; }
  peca(c, '*estrela', x + lado * 15, y - 7 - 15 * u, 0.44 * f, t * 2.4 + s, s);
}
export function troca(depois: () => void) {
  const p = S.profile!, v = modal('papel troca', h('div'), h('div')); const corpo = v.querySelector('.carta')!;
  const usa = async (tipo: string, id: string) => { if (await act('prestigio', tipo, id)) { sound.sfx('ficha'); depois(); pinta(); } }, muda = async (acao: string, id: string) => { if (await act(acao, id)) { depois(); pinta(); } };
  const pinta = () => { const f = S.profile!.fichas ?? 0, q = prestigioDe(S.profile!.level), tem = (id: string) => id === 'vassoura' || num(`wpn:${id}`) > 0, botao = (tipo: string, id: string) => h('button', { class: 'b min manga', disabled: f < 1, onclick: () => void usa(tipo, id) }, '1', fichaPic(20));
    const lista = aba === 'passe' ? catalog.weapons.filter((w) => !tem(w.id)).sort((a, b) => b.price - a.price).slice(0, 60).map((w) => h('div', { class: 'opt' }, pic('arma', w.id, 74), h('div', { class: 'sp' }, h('h3', null, w.name), h('div', { class: 'sub' }, `Montada ela custa ${fmt(w.price)} moedas`)), botao('passe', w.id)))
      : aba === 'ouro' ? [...catalog.weapons, ...catalog.premiumWeapons].filter((w) => tem(w.id)).sort((a, b) => Number(b.id === S.profile!.weapon) - Number(a.id === S.profile!.weapon) || num(`wpn:${b.id}`) - num(`wpn:${a.id}`)).slice(0, 40).map((w, i) => { const o = num(`ouro:${w.id}`); return h('div', { class: 'opt' }, i < 3 ? weaponPic(w.id, 92, 86, () => ({ ouro: true })) : pic('arma', w.id, 74), h('div', { class: 'sp' }, h('h3', null, w.name), h('div', { class: 'sub' }, o ? (o === 1 ? 'De ouro' : 'Com a cor de fábrica') : 'Fica dourada para sempre')), o ? h('button', { class: 'b min claro', onclick: () => void muda('pintura', w.id) }, o === 1 ? 'Tirar ouro' : 'Pôr ouro') : botao('ouro', w.id)); })
      : catalog.rastros.map((r) => { const meu = num(`rastro:${r.id}`) > 0, on = S.profile!.rastro === r.id, falta = q < r.desde; return h('div', { class: 'opt alto' }, rastroPic(r.id, 168, 78, S.profile!.look), h('div', { class: 'sp' }, h('h3', null, r.name), h('div', { class: 'sub' }, falta && !meu ? (r.desde === MESTRE ? 'Só para Mestre' : `Abre no prestígio ${r.desde}`) : r.desc)), meu ? h('button', { class: `b min ${on ? '' : 'claro'}`, onclick: () => void muda('rastro', on ? '' : r.id) }, on ? 'Usando' : 'Usar') : falta ? h('span', { class: 'redondo', style: 'width:42px;height:42px' }, ico('cadeado')) : botao('rastro', r.id)); });
    corpo.replaceChildren(h('div', { class: 'linha', style: 'margin-bottom:12px' }, h('h2', { class: 'sp' }, 'Trocar fichas'), h('span', { class: 'saldo', style: 'padding-right:14px' }, fichaPic(28), String(f)), h('button', { class: 'redondo', 'aria-label': 'Fechar', onclick: () => v.remove() }, ico('fechar'))),
      h('div', { class: 'abas', role: 'tablist' }, ([['passe', 'Passe livre'], ['ouro', 'Arma de ouro'], ['rastro', 'Rastros']] as const).map(([id, n]) => h('button', { class: 'aba', role: 'tab', 'aria-selected': String(id === aba), onclick: () => { sound.sfx('tap'); aba = id; pinta(); } }, n))),
      h('p', { class: 'sub', style: 'margin:2px 0 12px' }, aba === 'passe' ? 'Leve qualquer arma na hora: sem nível, sem peças e sem moedas.' : aba === 'ouro' ? 'Uma arma sua vira ouro. Todo mundo vê.' : 'O que fica no chão por onde você anda.'), h('div', { class: 'opts' }, lista.length ? lista : h('p', { class: 'sub' }, 'Você já tem tudo daqui!'))); };
  void p; pinta();
}

// ---------- cerimônia ----------
/** A tela para tudo: o emblema cai, bate, os raios abrem e a pessoa vê o que ganhou. */
export function cerimonia(p: number, estreia = false) {
  const e = emblemaDe(p); if (!e || document.querySelector('.cerimonia')) return; prestigioPronto('grande', 'aro'); const W = innerWidth, H = innerHeight, { cv, c, ratio } = sheet(W, H), cor = CORES[p - 1], look = S.profile?.look ?? ''; let t0 = 0; const cy = H * 0.31, R = min(W * 0.32, H * 0.165, 180);
  const texto = h('div', { class: 'txt' }, h('div', { class: 'de' }, p === MESTRE ? 'VOCÊ É' : 'PRESTÍGIO'), h('div', { class: 'num' }, p === MESTRE ? 'MESTRE' : String(p)), h('h2', null, p === MESTRE ? 'da Gororoba' : e.name), h('p', null, estreia ? 'O jogo contou tudo o que você já jogou. Agora o nível é contado em voltas de 50, e cada volta vale um prestígio. Sua vida, força, armas e moedas continuam as mesmas.' : e.desc), h('div', { class: 'ganhou' }, h('span', null, fichaPic(34, true), estreia && p > 1 ? `${S.profile?.fichas ?? p} fichas` : p === MESTRE ? '+3 fichas' : '+1 ficha'), h('span', null, 'Moldura nova'), h('span', null, 'Distintivo na roupa')), h('button', { class: 'b manga', onclick: () => fecha() }, 'Bora!', ico('seta')));
  const boneco = h('div', { class: 'bon' }, actor(look, 150, 170, { cheer: true, prest: p })), v = h('div', { class: 'cerimonia', role: 'dialog', 'aria-label': `Prestígio ${p}`, style: `--cor:${cor}` }, cv, texto, boneco); const fecha = () => { v.classList.add('sai'); setTimeout(() => v.remove(), 300); };
  animate(cv, (agora) => { if (!t0) t0 = agora; const t = agora - t0, bate = 0.62, k = min(1, t / bate), dep = max(0, t - bate); limpa(c, ratio, W, H); c.save(); if (dep > 0 && dep < 0.4) c.translate(sin(dep * 90) * 13 * (1 - dep / 0.4), cos(dep * 80) * 9 * (1 - dep / 0.4));
    if (dep > 0) { const a = min(1, dep * 3); c.save(); c.translate(W / 2, cy); c.rotate(t * 0.22); for (let i = 0; i < 16; i++) { c.rotate(PI / 8); c.globalAlpha = 0.34 * a; c.beginPath(); c.moveTo(0, 0); const L = Math.hypot(W, H) * a; c.lineTo(-L * 0.09, -L); c.lineTo(L * 0.09, -L); c.closePath(); c.fillStyle = i % 2 ? cor : '#fff0b0'; c.fill(); } c.restore(); raioLuz(c, W / 2, cy, R * 2.3, cor); }
    for (let i = 0; i < 3; i++) { const u = dep * 1.2 - i * 0.16; if (u > 0 && u < 1) { c.beginPath(); c.arc(W / 2, cy, R * (0.6 + 3 * u), 0, 7); c.lineWidth = 26 * (1 - u); c.strokeStyle = i % 2 ? '#ffffff' : cor; c.globalAlpha = 1 - u; c.stroke(); c.globalAlpha = 1; } }
    const z = k < 1 ? 5 - 4 * k * k * k : 1 + 0.16 * Math.exp(-dep * 7) * cos(dep * 26) + 0.02 * sin(t * 2); if (dep > 0.25) moldura(c, p, W / 2, cy, R * 0.98 * min(1, (dep - 0.25) * 5), 0.04 * sin(t)); c.globalAlpha = min(1, k * 2.4); emblema(c, p, W / 2, cy, R * 1.86 * z, k < 1 ? (1 - k) * 2.4 : 0.03 * sin(t * 1.7), 1, true); c.globalAlpha = 1;
    if (dep > 0) for (let i = 0; i < 70; i++) { const s = i * 7.31, a = (s % 6.283), v0 = 240 + ((s * 13) % 420), u = dep, x = W / 2 + cos(a) * v0 * (1 - Math.exp(-u * 2)) * 1.1, y = cy + sin(a) * v0 * (1 - Math.exp(-u * 2)) + 130 * u * u; if (y > H + 30 || u > 3.6) continue; const f = max(0, 1 - u / 3.6); if (i % 3 === 0) star(c, x, y, 13 * f, i % 2 ? '#ffd21a' : cor, 5, 0.5, 3, t * 3 + i); else { c.save(); c.translate(x, y); c.rotate(t * 5 + i); c.scale(f, f * cos(t * 6 + i)); c.fillStyle = '#17141c'; c.fillRect(-8, -6, 16, 12); c.fillStyle = ['#ff3d6e', '#ffd21a', '#2fc46a', '#2f9be8', '#ffffff'][i % 5]; c.fillRect(-5.5, -3.5, 11, 7); c.restore(); } }
    if (dep > 0 && dep < 0.22) { c.globalAlpha = 1 - dep / 0.22; c.fillStyle = '#ffffff'; c.fillRect(-30, -30, W + 60, H + 60); c.globalAlpha = 1; } c.restore(); });
  document.getElementById('ui')!.append(v); sound.sfx('whoosh'); setTimeout(() => sound.sfx('prestigio'), 560); setTimeout(() => { if (v.isConnected) v.classList.add('pronto'); }, 900); if (!estreia) setTimeout(() => { if (v.isConnected) fecha(); }, 9000);
}
/** Quem já jogava ganha a cerimônia uma vez, na primeira visita depois da novidade. */
export function estreia(p: Profile) { const q = prestigioDe(p.level), k = `gororoba.prestigio.${p.id}`; try { const visto = localStorage.getItem(k); localStorage.setItem(k, String(q)); if (q && visto === null && !((p.regra ?? 1) < 2)) setTimeout(() => cerimonia(q, true), 500); } catch { /* sem memória local, sem cerimônia */ } }
export const viuPrestigio = (id: string, p: number) => { try { localStorage.setItem(`gororoba.prestigio.${id}`, String(p)); } catch { /* tudo bem */ } };
export const rotuloNivel = (total: number) => { const p = prestigioDe(total); return p ? (p === MESTRE ? `Mestre ${nivelDe(total)}` : `Prestígio ${p} · nível ${nivelDe(total)}`) : `Nível ${total}`; };
