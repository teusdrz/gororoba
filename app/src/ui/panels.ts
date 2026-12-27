import { achBy, boostCost, catalog, city, cosmeticBy, partBy, powerBy, weaponBy, type Cosmetic, type Mission, type Preset, type Profile, type ShopItem, type Weapon, DISTRICT_COLOR } from '../core';

import { NPC } from '../art/npc';
import { SLOTS } from '../art/hero';
import { sound } from '../audio/audio';
import { account, api, ApiError, type Friend } from '../net/api';
import { act, isGuest, num, onProfile, S, setProfile, tierReady } from './state';
import { actor, ask, fmt, foeActor, h, ico, modal, npcActor, pic, price, toast, weaponPic } from './dom';
import { mapImage } from '../game/minimap';
import { legal } from './legal';

export type Panel = 'treco' | 'atelie' | 'oficina' | 'missoes' | 'amigos' | 'ajustes' | 'guia' | 'mapa' | 'loja';
export interface Nav { close: () => void; open: (p: Panel) => void; joinTicket: (t: Promise<{ code: string; ticket: string }>) => void; signOut: () => void; trip: (id: number) => void; login: () => void; inGame: () => boolean }
const click = (f: () => void) => () => { sound.sfx('click'); f(); };

/** Cabeçalho das telas: voltar, moedas no meio e um atalho. O título vem grande, embaixo. */
function frame(cls: string, title: string, nav: Nav, body: (Node | null)[], wallet = true, corner: Node | null = null) {
  const n = h('span', null, fmt(S.profile?.coins ?? 0)); const off = onProfile((p) => { if (!n.isConnected) { off(); return; } n.textContent = fmt(p.coins); }); const col = cls.startsWith('v') ? `var(${({ v0: '--tomate', v1: '--ceu', v2: '--manga', v5: '--chiclete', v6: '--limao', v7: '--uva', v8: '--menta', v9: '--laranja' } as Record<string, string>)[cls] ?? '--papel'})` : 'var(--papel)';
  return h('section', { class: `tela enter ${cls}`, style: `--fundo-topo:${col}` }, h('div', { class: 'meio' }, h('header', { class: 'topo' }, h('button', { class: 'redondo', 'aria-label': 'Voltar', onclick: click(nav.close) }, ico('voltar')), wallet ? h('span', { class: 'saldo' }, pic('moeda', 1, 30), n) : null, corner ?? h('span', { style: 'width:48px' })), h('h2', { class: 'grande' }, title), body));
}
const corner = (icon: string, label: string, go: () => void) => h('button', { class: 'redondo preto', 'aria-label': label, onclick: click(go) }, ico(icon));
/** Troca o conteúdo guardando a posição da rolagem. */
function live(draw: () => HTMLElement): HTMLElement { let el = draw(); const redraw = () => { const y = el.scrollTop; const x = el.querySelector('.abas')?.scrollLeft ?? 0; const n = draw(); n.classList.remove('enter'); el.replaceWith(n); el = n; el.scrollTop = y; const a = el.querySelector('.abas'); if (a) a.scrollLeft = x; }; (el as HTMLElement & { redraw?: () => void }).redraw = redraw; redrawNow = redraw; return el; }
let redrawNow: () => void = () => {};
/** "Resgate {n} {sobrevivente|sobreviventes}" vira a frase certa para 1 ou para muitos. */
const fill = (t: string, n: number) => t.replace('{n}', fmt(n)).replace(/\{([^|}]+)\|([^}]+)\}/g, (_, one: string, many: string) => (n === 1 ? one : many));
const go = async (...a: Parameters<typeof act>) => { if (await act(...a)) redrawNow(); };
const tabs = <T extends string>(items: [T, string][], cur: T, pick: (t: T) => void) => h('div', { class: 'abas', role: 'tablist' }, items.map(([id, n]) => h('button', { class: 'aba', role: 'tab', 'aria-selected': String(id === cur), onclick: () => { sound.sfx('tap'); pick(id); redrawNow(); } }, n)));

// ---------- Treco: personagem, melhorias e poderes ----------
export function treco(nav: Nav) {
  return live(() => { const p = S.profile!;
    const val: Record<string, string> = { vida: fmt(Math.round(p.stats.vida)), forca: fmt(Math.round(p.stats.forca)), sorte: `${Math.round(p.stats.sorte)}%`, pernas: `${(p.stats.pernas / 100).toFixed(1).replace('.', ',')} m/s`, poder: `${Math.round(p.stats.poder)}%` };
    const next: Record<string, string> = { vida: '+14', forca: '+10%', sorte: '+1%', pernas: '+2%', poder: '+10%' };
    return frame('v1', p.name, nav, [
      h('div', { style: 'position:relative;height:318px;margin:-6px 0 14px' }, h('div', { style: 'position:absolute;left:0;right:0;bottom:-4px;display:grid;place-items:center' }, actor(p.look, 420, 300, { weapon: p.weapon })),
        h('div', { class: 'bolha', style: 'position:absolute;left:0;top:14px;width:88px' }, h('b', null, p.level), 'Nível'), h('div', { class: 'bolha', style: 'position:absolute;right:0;top:0;width:94px' }, h('b', null, val.vida), 'Vida'), h('div', { class: 'bolha', style: 'position:absolute;left:4px;bottom:34px;width:84px' }, h('b', null, val.forca), 'Força')),
      h('div', { class: 'carta', style: 'padding:14px 18px;margin-bottom:12px' }, h('div', { class: 'linha', style: 'font-weight:640;font-size:13px;margin-bottom:8px' }, h('span', { class: 'sp' }, `Rumo ao nível ${p.level + 1}`), `${fmt(p.xp)} / ${fmt(p.xpNext)}`), h('div', { class: 'bar' }, h('i', { style: `width:${(100 * p.xp) / p.xpNext}%;background:var(--laranja)` }))),
      h('div', { class: 'carta', style: 'padding:8px 18px' }, catalog.upgrades.map((u, i) => { const c = p.costs[u.id]; return h('div', { class: 'linha', style: `padding:12px 0;${i ? 'box-shadow:0 -1px 0 rgba(19,19,19,.08)' : ''}` }, h('div', { class: 'sp' }, h('h3', null, u.name), h('div', { class: 'sub', style: 'margin-top:2px' }, u.desc), h('div', { style: 'font-weight:760;font-size:14px;margin-top:5px;font-variant-numeric:tabular-nums' }, val[u.id], c >= 0 ? h('span', { style: 'color:#2f9440;margin-left:7px' }, next[u.id]) : null)), c < 0 ? h('span', { class: 'chip suave' }, 'Máximo') : h('button', { class: 'b min', disabled: p.coins < c, 'aria-label': `Melhorar ${u.name} por ${c} moedas`, onclick: () => go('upgrade', u.id) }, price(c, 20))); })),
      h('h2', { style: 'margin:28px 0 4px' }, 'Poderes'), h('p', { class: 'sub', style: 'margin-bottom:12px;opacity:.85' }, 'Leve dois. Toque no 1 ou no 2 para escolher o botão.'),
      h('div', { class: 'grade' }, catalog.powers.map((q) => { const locked = p.level < q.lvl, at = p.powers.indexOf(q.id); return h('div', { class: 'carta', style: `padding:16px;display:flex;flex-direction:column;gap:4px;${locked ? 'background:rgba(255,255,255,.5)' : ''}` }, h('div', { class: 'linha', style: 'justify-content:space-between;align-items:flex-start' }, h('div', { style: locked ? 'opacity:.45' : '' }, pic('poder', q.id, 60)), locked ? h('span', { class: 'chip suave' }, `Nível ${q.lvl}`) : at >= 0 ? h('span', { class: 'chip', style: 'background:var(--manga);color:#131313' }, `Botão ${at + 1}`) : null), h('h3', { style: 'margin-top:6px' }, q.name), h('div', { class: 'sub', style: 'flex:1;font-size:12.5px' }, q.desc), locked ? null : h('div', { class: 'linha', style: 'gap:6px;margin-top:10px' }, [0, 1].map((s) => h('button', { class: `redondo ${at === s ? 'preto' : ''}`, style: `width:44px;height:44px;font-weight:760;${at === s ? '' : 'background:var(--papel)'}`, 'aria-label': `Usar no botão ${s + 1}`, onclick: () => go('power', q.id, String(s)) }, s + 1)))); })),
    ], true, corner('roupa', 'Trocar visual', () => nav.open('atelie'))); });
}

// ---------- Ateliê ----------
const slotName: Record<string, string> = { corpo: 'Corpo', cor: 'Cor', olhos: 'Olhos', boca: 'Boca', cabelo: 'Cabelo', chapeu: 'Chapéu', oculos: 'Óculos', roupa: 'Roupa', bota: 'Bota', costas: 'Costas' };
const rarityName: Record<Weapon['rarity'], string> = { common: 'Comum', rare: 'Raro', epic: 'Épico', legendary: 'Lendário' };
const rarityColor: Record<Weapon['rarity'], string> = { common: '#697786', rare: '#2385c7', epic: '#9551cf', legendary: '#c88718' };
let slot = 'chapeu', trying: Cosmetic | null = null, ateTab: 'pecas' | 'personagens' = 'pecas';
const lookWith = (base: string, c: Cosmetic | null) => { const l = base.split(','); if (c) { const i = SLOTS.indexOf(c.slot as (typeof SLOTS)[number]); const v = c.id.split('.')[1]; if (i >= 0 && v) l[i] = v; } return l.join(','); };
export function atelie(nav: Nav) {
  trying = null;
  return live(() => { const p = S.profile!; const owns = (c: Cosmetic) => (!c.price && !c.cloth) || num(`own:${c.id}`) > 0; const cloth = num('part:retalho'); const t = trying; const cur = p.look.split(',');
    const premiums = catalog.presets.filter((q) => q.price > 0);
    const presetCard = (pr: Preset) => { const mine = num(`preset:${pr.id}`) > 0, lock = p.level < pr.lvl, on = mine && p.look === pr.look;
      return h('button', { class: `carta ${on ? 'v2' : mine ? 'v4' : lock ? '' : ''}`, style: 'padding:12px;text-align:center;border-radius:24px', onclick: () => { sound.sfx('tap'); if (mine) void go('buypreset', pr.id); else if (!lock) { const v = modal('v4', h('div', { style: 'display:grid;place-items:center;height:240px' }, actor(pr.look, 320, 230, { cheer: true })), h('h2', { style: 'text-align:center' }, pr.name), h('p', { class: 'sub', style: 'text-align:center;margin:6px 0 16px' }, pr.desc), h('div', { class: 'linha' }, h('button', { class: 'b claro sp', onclick: () => v.remove() }, 'Voltar'), h('button', { class: 'b sp', disabled: p.coins < pr.price, onclick: async () => { v.remove(); await go('buypreset', pr.id); } }, 'Comprar', price(pr.price, 22)))); } } },
        actor(pr.look, 100, 120, {}), h('b', { style: 'font-size:13px;display:block;margin-top:4px' }, pr.name),
        mine ? h('span', { class: 'chip', style: 'background:var(--menta);font-size:11px' }, on ? 'Usando' : 'Usar') : lock ? h('span', { class: 'chip suave', style: 'font-size:11px' }, `Nível ${pr.lvl}`) : price(pr.price, 18)); };
    return frame('v5', 'Ateliê', nav, [
      h('div', { style: 'height:268px;margin:-66px 0 0;pointer-events:none' }, h('div', { style: 'position:absolute;left:0;right:0;bottom:4px;display:grid;place-items:center' }, actor(lookWith(p.look, t), 260, 232, { cheer: !!t && owns(t) })), h('span', { class: 'peca', style: 'position:absolute;right:0;top:78px;background:#fff', title: 'Retalhos' }, pic('peca', 'retalho', 26), cloth), t ? h('span', { class: 'chip branco', style: 'position:absolute;left:0;top:80px;max-width:42%;overflow:hidden;text-overflow:ellipsis;display:block' }, t.name) : null,
        t && !owns(t) ? h('button', { class: 'b min', style: 'position:absolute;right:0;bottom:14px;pointer-events:auto;min-height:50px', disabled: p.level < t.lvl || p.coins < t.price || cloth < t.cloth, onclick: async () => { if (await act('buy', t.id)) { trying = null; redrawNow(); } } }, p.level < t.lvl ? `Nível ${t.lvl}` : ['Costurar', price(t.price, 20), t.cloth ? h('span', { class: 'preco' }, pic('peca', 'retalho', 22), t.cloth) : null]) : null),
      tabs([['pecas', 'Peças'] as [string, string], ['personagens', 'Personagens']], ateTab, (s) => { ateTab = s as typeof ateTab; trying = null; }),
      ateTab === 'personagens'
        ? h('div', null, h('p', { class: 'sub', style: 'margin-bottom:12px' }, 'Visuais completos prontos para usar. Compre uma vez e vista quando quiser.'), h('div', { class: 'g3' }, premiums.map(presetCard)))
        : h('div', null, tabs(SLOTS.map((s) => [s, slotName[s]] as [string, string]), slot, (s) => { slot = s; trying = null; }),
          h('div', { class: 'g3' }, catalog.cosmetics.filter((c) => c.slot === slot).map((c) => { const mine = owns(c), on = !t && cur[SLOTS.indexOf(slot as 'cor')] === c.id.split('.')[1]; const lock = p.level < c.lvl;
            return h('button', { class: `item ${on ? 'on' : t === c ? 'v2' : mine ? '' : lock ? 'fora' : ''}`, 'aria-label': `${c.name} — ${rarityName[c.rarity]}`, onclick: () => { sound.sfx('tap'); if (mine) { trying = null; void go('wear', c.id); } else { trying = c; redrawNow(); } } }, actor(lookWith(p.look, c), 94, 104, {}, 0.94), c.name, h('span', { class: 'chip branco', style: `font-size:11px;padding:3px 9px;background:${rarityColor[c.rarity]}` }, rarityName[c.rarity]), c.strength || c.health ? h('span', { class: 'sub', style: 'font-size:12px' }, [c.strength ? `+${Math.round(c.strength * 100)}% força` : '', c.health ? `+${c.health} vida` : ''].filter(Boolean).join(' · ')) : null, mine ? null : lock ? h('span', { class: 'chip suave', style: 'font-size:11.5px;padding:3px 9px' }, `Nível ${c.lvl}`) : h('span', { class: 'linha', style: 'gap:6px' }, price(c.price, 17), c.cloth ? h('span', { class: 'preco' }, pic('peca', 'retalho', 18), c.cloth) : null)); }))),
    ]); });
}

// ---------- Oficina ----------
const kindName: Record<string, string> = { melee: 'Pancada', spin: 'Giro', shot: 'Tiro', lob: 'Arremesso', beam: 'Raio', spread: 'Rajada', boomerang: 'Vai e volta' }; const fxName: Record<string, string> = { fire: 'Fogo', ice: 'Gelo', shock: 'Choque', goo: 'Gosma', none: '' };
let shop: 'minhas' | 'montar' | 'pecas' = 'minhas'; let weaponRarity: Weapon['rarity'] | 'all' = 'all';
const need = (parts: Record<string, number>) => h('div', { class: 'pecas' }, Object.entries(parts).map(([k, q]) => { const have = num(`part:${k}`); return h('span', { class: `peca ${have < q ? 'falta' : ''}`, title: partBy.get(k)!.name }, pic('peca', k, 26), `${have}/${q}`); }));
const cardCol = ['#ffc52f', '#17aefb', '#ff86c8', '#55c257', '#ff8b33', '#4fd8bd', '#ff3f4b']; const picked: Record<string, string> = {};
/** Arma grande no cartão: a figura vaza pela borda, como em cartaz. */
export function oficina(nav: Nav) {
  if (num('stat:armas') === 0) shop = 'montar';
  return live(() => { const p = S.profile!; const has = (w: Weapon) => w.id === 'vassoura' || num(`wpn:${w.id}`) > 0; const can = (o: Record<string, number>) => Object.entries(o).every(([k, q]) => num(`part:${k}`) >= q);
    const bar = tabs([['minhas', 'Minhas armas'], ['montar', 'Montar'], ['pecas', 'Peças']], shop, (s) => { shop = s; });
    if (shop === 'pecas') return frame('papel', 'Oficina', nav, [bar, h('div', { class: 'g3' }, catalog.parts.map((q) => { const n = num(`part:${q.id}`); return h('div', { class: `item ${n ? '' : 'fora'}`, style: 'padding:16px 8px 13px' }, h('span', { class: `qtd ${n ? '' : 'zero'}` }, n), pic('peca', q.id, 72), q.name); })), h('p', { class: 'sub', style: 'margin-top:18px' }, 'Peças comuns caem dos monstros e ficam escondidas em lixeiras, geladeiras, armários e baús nos telhados. Engrenagens e gemas vêm do Castelo; cristais, das Montanhas Geladas. Retalhos viram roupa no Ateliê.')]);
    const rarityBar = tabs([['all', 'Todas'], ['common', 'Comum'], ['rare', 'Raro'], ['epic', 'Épico'], ['legendary', 'Lendário']], weaponRarity, (r) => { weaponRarity = r; });
    const list = catalog.weapons.filter((w) => has(w) === (shop === 'minhas') && (weaponRarity === 'all' || w.rarity === weaponRarity)); if (!list.length) return frame('papel', 'Oficina', nav, [bar, rarityBar, h('div', { class: 'carta' }, h('h3', null, 'Nenhuma arma nesta raridade ainda'), h('p', { class: 'sub', style: 'margin-top:6px' }, 'Escolha outra raridade ou continue explorando para encontrar materiais.'))]);
    let at = Math.max(0, list.findIndex((w) => w.id === (picked[shop] ?? (shop === 'minhas' ? p.weapon : list.find((q) => p.level >= q.lvl)?.id)))); const top = Math.max(...catalog.weapons.map((w) => w.dmg / Math.sqrt(w.cd)));
    const cta = (w: Weapon) => { const lock = p.level < w.lvl, on = p.weapon === w.id; return has(w) ? h('button', { class: `b ${on ? '' : 'claro'}`, onclick: () => { picked[shop] = w.id; if (on) nav.close(); else void go('weapon', w.id); } }, on ? 'Na mão' : 'Usar esta', on ? ico('certo') : ico('seta')) : lock ? h('button', { class: 'b claro', disabled: true }, `Abre no nível ${w.lvl}`) : h('button', { class: 'b', disabled: p.coins < w.price || !can(w.recipe), onclick: () => { picked.minhas = w.id; delete picked[shop]; void go('craft', w.id).then(() => { if (num(`wpn:${w.id}`)) { shop = 'minhas'; redrawNow(); } }); } }, 'Montar', price(w.price, 22)); };
    const card = (w: Weapon) => { const lock = p.level < w.lvl; const fig = weaponPic(w.id, 330, 400); fig.classList.add('figura'); return h('div', { class: `arma ${lock ? 'tranca' : ''}`, style: `background:${cardCol[catalog.weapons.indexOf(w) % 7]}` }, fig, h('span', { class: 'chip branco selo', style: `background:${rarityColor[w.rarity]}` }, rarityName[w.rarity]), h('div', { class: 'tit' }, w.name), h('div', { class: 'n' }, [kindName[w.kind], fxName[w.fx]].filter(Boolean).join(', ')), has(w) ? h('span', { class: 'chip branco' }, `Nível ${Math.max(1, num(`wpn:${w.id}`))}`) : null, cta(w)); };
    const meter = (n: string, k: number, v: string) => h('div', { class: 'medida' }, n, h('div', { class: 'bar' }, h('i', { style: `width:${Math.max(5, Math.min(100, k * 100))}%` })), h('b', null, v));
    const about = h('div', { class: 'carta', style: 'padding:18px 20px 20px' }); const dots = h('div', { class: 'pontos', 'aria-hidden': 'true' }, list.map(() => h('i'))); const rail = h('div', { class: 'trilho', tabindex: '0', 'aria-label': 'Armas' }, list.map(card)); const strip = h('div', { class: 'tiras' }, list.map((w, i) => h('button', { class: `tira ${p.level < w.lvl ? 'tr' : ''}`, 'aria-label': w.name, onclick: () => { sound.sfx('tap'); jump(i, true); } }, pic('arma', w.id, 50))));
    const fill2 = () => { const w = list[at]; picked[shop] = w.id; const mine = has(w), lvl = Math.max(1, num(`wpn:${w.id}`)), up = boostCost(w, lvl); const effDmg = w.dmg * (1 + 0.14 * (lvl - 1)), nextDmg = Math.round(w.dmg * 0.14); about.replaceChildren(h('span', { class: 'chip branco', style: `margin-bottom:10px;background:${rarityColor[w.rarity]}` }, rarityName[w.rarity]), h('p', { style: 'font-weight:540;margin-bottom:14px' }, w.desc), h('div', { class: 'pilha', style: 'gap:9px;margin-bottom:16px' }, meter('Pancada', effDmg / Math.sqrt(w.cd) / top, fmt(Math.round(effDmg)) + (mine && lvl > 1 ? ` (nv.${lvl})` : '')), meter('Rapidez', 0.22 / w.cd, `${(1 / w.cd).toFixed(1).replace('.', ',')}/s`), meter('Alcance', w.range / 700, `${(w.range / 100).toFixed(1).replace('.', ',')}m`)), h('div', { class: 'linha', style: 'align-items:flex-end;flex-wrap:wrap' }, h('div', { class: 'sp', style: 'min-width:150px' }, h('div', { class: 'sub', style: 'margin-bottom:7px' }, mine ? `Peças para o nível ${lvl + 1}` : 'Peças para montar'), need(mine ? up.parts : w.recipe)), mine ? h('button', { class: 'b min manga', disabled: p.coins < up.coins || !can(up.parts), onclick: () => go('boost', w.id) }, 'Turbinar +' + nextDmg, price(up.coins, 20)) : h('span'))); [...dots.children].forEach((d, i) => d.classList.toggle('on', i === at)); [...strip.children].forEach((d, i) => d.setAttribute('aria-current', String(i === at))); const c = strip.children[at] as HTMLElement; if (strip.isConnected) strip.scrollTo({ left: c.offsetLeft - strip.clientWidth / 2 + 31, behavior: 'smooth' }); };
    const pitch = () => { const a = rail.children[0] as HTMLElement, b = rail.children[1] as HTMLElement | undefined; return b ? b.offsetLeft - a.offsetLeft : a.offsetWidth || 1; };
    /** Cartão do lado entra inclinado e endireita conforme chega ao centro. */
    const tilt = () => { const q = rail.scrollLeft / pitch(); [...rail.children].forEach((n, i) => { const d = Math.max(-1.4, Math.min(1.4, i - q)); (n as HTMLElement).style.transform = `rotate(${(d * 5.5).toFixed(2)}deg) translateY(${(Math.abs(d) * -14).toFixed(1)}px) scale(${(1 - Math.abs(d) * 0.05).toFixed(3)})`; }); const i = Math.max(0, Math.min(list.length - 1, Math.round(q))); if (i !== at) { at = i; fill2(); sound.sfx('tap'); } };
    const jump = (i: number, smooth = false) => rail.scrollTo({ left: i * pitch(), behavior: smooth ? 'smooth' : 'auto' }); rail.addEventListener('scroll', () => requestAnimationFrame(tilt), { passive: true }); rail.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); jump(at + (e.key === 'ArrowRight' ? 1 : -1), true); } });
    fill2(); requestAnimationFrame(() => { jump(at); tilt(); const c = strip.children[at] as HTMLElement; strip.scrollLeft = c.offsetLeft - strip.clientWidth / 2 + 31; }); return frame('papel', 'Oficina', nav, [bar, rarityBar, rail, dots, about, strip]); });
}

// ---------- Missões e conquistas ----------
let mtab: 'missoes' | 'conquistas' = 'missoes';
export const goalText = (m: Mission) => m.goals[Math.min(m.step, m.goals.length - 1)];
const prizes = (m: Mission) => h('div', { class: 'pecas', style: 'margin-top:10px' }, h('span', { class: 'peca' }, pic('moeda', 1, 26), m.coins), h('span', { class: 'peca', style: 'padding-left:8px' }, `${m.xp} XP`), Object.entries(m.parts).map(([k, q]) => h('span', { class: 'peca' }, pic('peca', k, 26), q)));
export function missoes(nav: Nav) {
  return live(() => { const p = S.profile!; const st = p.story; const ready = tierReady();
    const ach = [...p.ach].filter((a) => !a[0].startsWith('com_') || a[2] > 0).sort((a, b) => { const r = (q: typeof a) => (q[3] < 0 ? -1 : q[2] >= q[3] ? 2 : q[2] / q[3]); return r(b) - r(a); }); 
    return frame('papel', 'Missões', nav, [tabs([['missoes', 'Agora'], ['conquistas', ready ? `Conquistas (${ready})` : 'Conquistas']], mtab, (s) => { mtab = s; }),
      mtab === 'missoes' ? h('div', { class: 'pilha' },
        h('div', { class: 'carta v2', style: 'padding:22px;border-radius:34px' }, h('div', { style: 'position:absolute;right:-8px;top:10px' }, npcActor(st.npc, 138, 160)), h('div', { class: 'sub', style: 'opacity:.8' }, NPC[st.npc].name), h('h2', { style: 'max-width:62%;margin:5px 0 10px' }, st.title), h('p', { style: 'max-width:60%;font-size:14px;min-height:76px' }, st.intro),
          h('div', { style: 'background:#fff;border-radius:22px;padding:4px 16px;margin-top:14px' }, st.goals.map((g, i) => { const done = i < st.step, now = i === st.step, have = done ? g.amount : now ? Math.min(st.have, g.amount) : 0; return h('div', { style: `padding:12px 0;${i ? 'box-shadow:0 -1px 0 rgba(19,19,19,.08);' : ''}${now || done ? '' : 'opacity:.5'}` }, h('div', { class: 'linha', style: 'font-weight:660;font-size:14.5px' }, h('span', { style: `width:22px;height:22px;border-radius:50%;flex:none;display:grid;place-items:center;${done ? 'background:#131313;color:#fff' : 'box-shadow:inset 0 0 0 1.8px #c9c5ba'}` }, done ? h('span', { style: 'width:13px;height:13px;display:grid' }, ico('certo', 3.4)) : null), h('span', { class: 'sp', style: done ? 'opacity:.55' : '' }, g.text), h('span', { style: 'font-variant-numeric:tabular-nums' }, `${have}/${g.amount}`)), now ? h('div', { class: 'bar', style: 'margin:9px 0 0 32px' }, h('i', { style: `width:${(100 * have) / g.amount}%;background:var(--laranja)` })) : null); })), prizes(st)),
        h('h2', { style: 'margin:18px 0 2px' }, 'Bicos'), p.jobs.map((j, i) => h('div', { class: 'carta' }, j.strict ? h('span', { class: 'chip', style: 'background:var(--tomate);margin-bottom:9px' }, 'Sem cair, prêmio dobrado') : null, h('div', { class: 'linha', style: 'align-items:flex-start' }, h('h3', { class: 'sp' }, j.goals[0].text), h('b', { style: 'font-weight:740;font-variant-numeric:tabular-nums' }, `${j.have}/${j.goals[0].amount}`)), h('div', { class: 'bar', style: 'margin-top:11px' }, h('i', { style: `width:${(100 * j.have) / j.goals[0].amount}%;background:${['var(--menta)', 'var(--chiclete)', 'var(--laranja)'][i]}` })), h('div', { class: 'linha', style: 'align-items:flex-end' }, h('div', { class: 'sp' }, prizes(j)), h('button', { class: 'b min claro', style: 'background:var(--papel)', disabled: p.coins < 5, onclick: () => go('swapjob', String(i)) }, 'Trocar', price(5, 18))))))
      : h('div', { class: 'pilha' }, ach.map((a) => { const q = achBy.get(a[0])!, done = a[3] > 0 && a[2] >= a[3], end = a[3] < 0; return h('div', { class: `carta ${done ? 'v2' : ''}`, style: 'padding:15px 18px' }, h('div', { class: 'linha', style: 'gap:16px' }, h('div', { class: 'sp' }, h('h3', null, q.name), h('div', { class: 'sub', style: 'margin:3px 0 9px' }, end ? 'Você conseguiu tudo aqui!' : fill(q.text, a[3])), h('div', { class: 'bar' }, h('i', { style: `width:${end ? 100 : Math.min(100, (100 * a[2]) / a[3])}%` })), h('div', { style: 'font-weight:620;font-size:12px;margin-top:6px;font-variant-numeric:tabular-nums' }, end ? '' : `${fmt(Math.min(a[2], a[3]))} de ${fmt(a[3])}`, a[1] ? `, selo ${a[1]}` : '')), done ? h('button', { class: 'b min', onclick: () => go('claim', a[0]) }, 'Pegar', price(a[4], 20)) : end ? ico('trofeu') : price(a[4], 24))); }))], true, corner('mapa', 'Mapa', () => nav.open('mapa'))); });
}

// ---------- Mapa ----------
export interface Where { x: number; y: number; friends: [string, number, number][]; goal?: [number, number, number] }
let pin = -1;
export function mapa(nav: Nav, where: () => Where | null) {
  const w = where(); const W = 1000, H = Math.round((W * city.h) / city.w), k = W / city.w; const dist = (b: { x: number; y: number }) => (w ? Math.hypot(b.x - w.x, b.y - w.y) : 0); const near = w ? [...city.bases].sort((a, b) => dist(a) - dist(b))[0].id : 0; pin = near;
  const img = h('canvas', { width: W * 1.5, height: H * 1.5, style: `width:${W}px;height:${H}px;display:block` }); img.getContext('2d')!.drawImage(mapImage(), 0, 0, W * 1.5, H * 1.5); const info = h('div', { class: 'carta', style: 'margin-top:12px' });
  const pins = city.bases.map((b) => { const known = num(`base:${b.id}`) > 0; return h('button', { class: `pino ${known ? '' : 'off'}`, style: `left:${b.x * k}px;top:${b.y * k}px`, onclick: () => { sound.sfx('tap'); pin = b.id; draw(); } }, h('i', null, ico(known ? 'casa' : 'cadeado', 2.4)), city.districts[b.id].name); });
  const draw = () => { pins.forEach((q, i) => q.setAttribute('aria-current', String(i === pin))); const d = city.districts[pin], b = city.bases[pin], known = num(`base:${pin}`) > 0; info.replaceChildren(h('div', { class: 'linha' }, h('span', { style: `width:44px;height:44px;border-radius:50%;flex:none;background:${DISTRICT_COLOR[pin]}` }), h('div', { class: 'sp' }, h('h3', null, d.name), h('div', { class: 'sub', style: 'margin-top:3px' }, known ? (w ? `Base aberta, a ${Math.round(dist(b) / 100)} metros` : 'Base aberta') : 'Visite a base para viajar até aqui')), known && w && dist(b) > 500 ? h('button', { class: 'b min', onclick: click(() => nav.trip(pin)) }, 'Viajar', ico('seta')) : null)); };
  const box = h('div', { class: 'mundo' }, h('div', { style: `width:${W}px;height:${H}px` }, img, pins, w ? w.friends.map((f) => h('span', { class: 'gente', style: `left:${f[1] * k}px;top:${f[2] * k}px`, title: f[0] })) : null, w ? h('span', { class: 'gente eu2', style: `left:${w.x * k}px;top:${w.y * k}px`, title: 'Você' }) : null)); draw();
  requestAnimationFrame(() => { const cx = (w?.x ?? city.bases[0].x) * k, cy = (w?.y ?? city.bases[0].y) * k; box.scrollLeft = cx - box.clientWidth / 2; box.scrollTop = cy - box.clientHeight / 2; });
  return frame('papel', 'Mapa', nav, [box, info, h('p', { class: 'sub', style: 'margin-top:14px' }, 'Arraste o mapa para ver tudo. Toda base que você visita vira ponto de viagem, desde que não tenha inimigo por perto.')], false);
}

// ---------- Amigos ----------
let ftab: 'amigos' | 'ranking' = 'amigos';
export function amigos(nav: Nav) {
  if (isGuest()) return frame('papel', 'Amigos', nav, [h('div', { class: 'carta v2 pilha' }, h('h2', null, 'Jogar junto precisa de conta'), h('p', null, 'Com uma conta você adiciona amigos, entra no mundo deles e guarda o progresso na nuvem.'), h('button', { class: 'b cheio', onclick: click(nav.login) }, 'Criar conta ou entrar'))], false);
  const list = h('div', { class: 'pilha' }, h('p', { class: 'sub' }, 'Carregando…'));
  const load = async () => { try {
    if (ftab === 'ranking') { const r = await api.ranking(); list.replaceChildren(...r.map((q, i) => h('div', { class: `carta linha ${q.me ? 'v2' : 'v4'}`, style: 'padding:6px 14px 6px 8px' }, actor(q.look, 62, 68), h('div', { class: 'sp' }, h('h3', null, `${i + 1}. ${q.username}`), h('div', { class: 'sub' }, `Nível ${q.level}, ${fmt(q.kills)} derrotados`))))); return; }
    const fs = await api.friends(); const order = { received: 0, friend: 1, sent: 2 }; fs.sort((a, b) => order[a.status] - order[b.status] || Number(b.online) - Number(a.online)); list.replaceChildren(...(fs.length ? fs.map(friend) : [h('div', { class: 'carta v4' }, h('h3', null, 'Ninguém por aqui ainda'), h('p', { class: 'sub', style: 'margin-top:6px' }, 'Mande seu código para um amigo ou digite o dele aqui em cima.'))]));
  } catch (e) { list.replaceChildren(h('div', { class: 'carta v0' }, h('b', null, (e as Error).message), h('button', { class: 'b min', style: 'margin-top:10px', onclick: () => void load() }, 'Tentar de novo'))); } };
  const run = async (q: Promise<unknown>, ok?: string) => { try { await q; if (ok) toast(ok); sound.sfx('part'); await load(); } catch (e) { sound.sfx('no'); toast((e as ApiError).message); } };
  const friend = (f: Friend) => h('div', { class: `carta ${f.status === 'received' ? 'v2' : 'v4'}`, style: 'padding:8px 12px 8px 6px' }, h('div', { class: 'linha' }, actor(f.look, 70, 78), h('div', { class: 'sp' }, h('h3', null, f.username), h('div', { class: 'sub' }, f.status === 'sent' ? 'Convite enviado' : f.status === 'received' ? 'Quer ser seu amigo' : f.room ? 'Jogando agora' : f.online ? 'Online' : 'Offline', `, nível ${f.level}`)), f.status === 'received' ? h('button', { class: 'b min limao', onclick: () => run(api.acceptFriend(f.id), 'Amizade feita!') }, 'Aceitar') : f.status === 'friend' && f.room && !nav.inGame() ? h('button', { class: 'b min limao', onclick: click(() => nav.joinTicket(api.joinFriend(f.id))) }, 'Entrar') : null, h('button', { class: 'redondo', style: 'width:44px;height:44px', 'aria-label': `Opções de ${f.username}`, onclick: () => { const v = modal('v4', h('h2', null, f.username), h('div', { class: 'pilha', style: 'margin-top:14px' }, h('button', { class: 'b claro cheio', onclick: () => { v.remove(); void run(api.removeFriend(f.id), 'Removido'); } }, f.status === 'friend' ? 'Desfazer amizade' : 'Remover convite'), h('button', { class: 'b tomate cheio', onclick: () => { v.remove(); void run(api.blockFriend(f.id), 'Bloqueado'); } }, 'Bloquear pessoa'), h('button', { class: 'b cheio', onclick: () => v.remove() }, 'Voltar'))); } }, ico('ajuste'))));
  const input = h('input', { type: 'text', placeholder: 'Código ou nome do amigo', maxlength: 24, autocapitalize: 'off', autocomplete: 'off', 'aria-label': 'Código ou nome do amigo' }); void load();
  return live(() => frame('papel', 'Amigos', nav, [
    h('div', { class: 'carta v2' }, h('div', { class: 'sub' }, 'Seu código'), h('div', { class: 'linha' }, h('div', { class: 'tit sp', style: 'font-size:30px;letter-spacing:.01em' }, account?.friendCode ?? ''), h('button', { class: 'b min', onclick: async () => { try { await navigator.clipboard.writeText(account?.friendCode ?? ''); toast('Código copiado'); } catch { toast('Anote o código que está na tela'); } } }, ico('copia'), 'Copiar'))),
    h('form', { class: 'linha campo', onsubmit: (e: Event) => { e.preventDefault(); const v = input.value.trim(); if (v) { input.value = ''; void run(api.addFriend(v).then((r) => toast(r.message))); } } }, input, h('button', { class: 'b', style: 'padding:0 18px', 'aria-label': 'Adicionar amigo' }, ico('mais'))),
    h('div', { style: 'height:14px' }), tabs([['amigos', 'Amigos'], ['ranking', 'Ranking']], ftab, (t) => { ftab = t; void load(); }), list], false));
}

// ---------- Loja ----------
let lojaTab: 'moedas' | 'exclusivos' = 'exclusivos';
export function loja(nav: Nav) {
  if (isGuest()) return frame('v9', 'Loja', nav, [h('div', { class: 'carta v2 pilha' }, h('h2', null, 'Loja precisa de conta'), h('p', null, 'Crie uma conta para comprar itens exclusivos com PIX.'), h('button', { class: 'b cheio', onclick: click(nav.login) }, 'Criar conta ou entrar'))], false);
  const items = catalog.shop;
  const coins = items.filter((i) => i.kind === 'coins');
  const exclusives = items.filter((i) => i.kind !== 'coins');
  const brl = (centavos: number) => `R$ ${(centavos / 100).toFixed(2).replace('.', ',')}`;
  let polling: ReturnType<typeof setInterval> | null = null;
  const cleanup = () => { if (polling) { clearInterval(polling); polling = null; } };

  const buyItem = async (item: ShopItem) => {
    const emailInput = h('input', { type: 'email', placeholder: 'Seu e-mail para o PIX', autocomplete: 'email', inputmode: 'email', maxlength: 120 }) as HTMLInputElement;
    const err = h('div', { class: 'erro', hidden: true });
    const btn = h('button', { class: 'b cheio', style: 'margin-top:14px;min-height:56px;font-size:18px' }, `Pagar ${brl(item.centavos)} via PIX`);
    const content = h('div', { class: 'pilha' });
    const v = modal('v9', h('h2', { style: 'text-align:center' }, item.name), h('p', { class: 'sub', style: 'text-align:center;margin:6px 0 16px' }, item.desc), content);

    // Phase 1: Email input
    content.replaceChildren(h('label', { class: 'campo' }, h('span', null, 'E-mail para recibo'), emailInput), err, btn);
    btn.addEventListener('click', async () => {
      const email = emailInput.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.hidden = false; err.textContent = 'Confira o e-mail.'; sound.sfx('no'); return; }
      btn.disabled = true; btn.textContent = 'Gerando PIX…';
      try {
        const pix = await api.shopPix(item.id, email);
        // Phase 2: Show QR code
        const qrImg = h('img', { src: `data:image/png;base64,${pix.qrCode}`, alt: 'QR Code PIX', style: 'width:220px;height:220px;border-radius:18px;image-rendering:pixelated;margin:0 auto;display:block' });
        const codeText = h('input', { type: 'text', readonly: '', value: pix.pixCode, style: 'width:100%;font-size:11px;padding:10px 14px;border:2px solid #e0dbd0;border-radius:14px;background:#faf8f4;text-align:center;user-select:all;-webkit-user-select:all' }) as HTMLInputElement;
        const statusEl = h('div', { style: 'text-align:center;padding:14px 0;font-weight:700;font-size:16px;color:#b08020' }, 'Aguardando pagamento…');
        content.replaceChildren(
          qrImg,
          h('p', { class: 'sub', style: 'text-align:center;margin:12px 0 6px' }, 'Escaneie o QR Code no app do seu banco ou copie o código:'),
          codeText,
          h('button', { class: 'b claro cheio', style: 'margin-top:8px', onclick: async () => { try { codeText.select(); await navigator.clipboard.writeText(pix.pixCode); toast('Código PIX copiado!'); } catch { codeText.select(); toast('Selecione e copie o código'); } } }, 'Copiar código PIX'),
          statusEl,
        );
        // Phase 3: Poll for payment
        let attempts = 0;
        cleanup();
        polling = setInterval(async () => {
          attempts++;
          try {
            const s = await api.shopStatus(pix.purchaseId);
            if (s.credited) {
              cleanup();
              statusEl.style.color = '#2f9440';
              statusEl.textContent = 'Pagamento confirmado! Item entregue!';
              sound.sfx('level');
              try { const pr = await api.profile(); setProfile(pr as Profile); } catch {}
              setTimeout(() => { v.remove(); redrawNow(); }, 2500);
            } else if (s.status === 'REJECTED') {
              cleanup();
              statusEl.style.color = '#c74b3a';
              statusEl.textContent = 'Pagamento recusado. Tente novamente.';
              sound.sfx('no');
            }
          } catch { /* retry silently */ }
          if (attempts > 120) { cleanup(); statusEl.textContent = 'Tempo esgotado. Reabra a loja para verificar.'; }
        }, 5000);
      } catch (e) {
        err.hidden = false; err.textContent = (e as Error).message; btn.disabled = false; btn.textContent = `Pagar ${brl(item.centavos)} via PIX`; sound.sfx('no');
      }
    });
    v.addEventListener('remove', cleanup);
  };

  const itemCard = (item: ShopItem) => {
    const cosmetic = item.cosmeticId ? cosmeticBy.get(item.cosmeticId) : null;
    const weapon = item.weaponId ? weaponBy.get(item.weaponId) : null;
    const owned = cosmetic ? num(`own:${cosmetic.id}`) > 0 : weapon ? num(`wpn:${weapon.id}`) > 0 : false;
    return h('button', { class: `carta ${owned ? 'v8' : 'v4'}`, style: 'padding:14px;text-align:center;border-radius:24px', onclick: () => { sound.sfx('tap'); if (!owned) buyItem(item); else toast('Você já tem este item!'); } },
      cosmetic ? actor(lookWith(S.profile!.look, cosmetic), 100, 120, {}) : weapon ? weaponPic(weapon.id, 100, 120) : h('div', { style: 'font-size:40px;line-height:100px' }, item.kind === 'coins' ? pic('moeda', 1, 60) : ''),
      h('b', { style: 'font-size:14px;display:block;margin-top:4px' }, item.name),
      h('div', { class: 'sub', style: 'font-size:12px;margin:4px 0;min-height:30px' }, item.desc),
      owned ? h('span', { class: 'chip', style: 'background:var(--menta);font-size:12px' }, 'Comprado')
        : h('span', { class: 'chip', style: 'background:var(--manga);color:#131313;font-size:13px;font-weight:700' }, brl(item.centavos)),
    );
  };
  const coinCard = (item: ShopItem) => h('button', { class: 'carta v4', style: 'padding:16px;border-radius:24px', onclick: () => { sound.sfx('tap'); buyItem(item); } },
    h('div', { style: 'display:flex;align-items:center;gap:10px;justify-content:center' }, pic('moeda', 1, 36), h('b', { style: 'font-size:22px' }, fmt(item.coins))),
    h('div', { class: 'sub', style: 'margin:6px 0 10px' }, item.desc),
    h('span', { class: 'chip', style: 'background:var(--manga);color:#131313;font-size:14px;font-weight:700;padding:6px 18px' }, brl(item.centavos)),
  );

  return live(() => frame('v9', 'Loja', nav, [
    h('p', { class: 'sub', style: 'margin-bottom:12px;text-align:center' }, 'Itens exclusivos via PIX. Comprou, é seu para sempre.'),
    tabs([['exclusivos', 'Exclusivos'], ['moedas', 'Moedas']], lojaTab, (s) => { lojaTab = s as typeof lojaTab; }),
    lojaTab === 'moedas'
      ? h('div', { style: 'display:grid;grid-template-columns:repeat(2,1fr);gap:12px' }, coins.map(coinCard))
      : h('div', { class: 'g3' }, exclusives.map(itemCard)),
  ]));
}

// ---------- Guia ----------
export function guia(nav: Nav) {
  const card = (cls: string, title: string, text: string, art: Node) => h('div', { class: `carta ${cls}`, style: 'min-height:148px' }, h('div', { style: 'position:absolute;right:4px;bottom:0' }, art), h('h2', { style: 'max-width:62%' }, title), h('p', { style: 'max-width:60%;margin-top:7px;font-size:14.5px' }, text)); const look = S.profile?.look ?? 'feijao,ceu,normal,sorriso,topete,nenhum,nenhum,listrada,branca,nenhum';
  return frame('papel', 'Como jogar', nav, [h('div', { class: 'pilha' },
    card('v2', 'Toque para ir', 'Toque em qualquer lugar: estrada, mato ou telhado. Seu treco acha o caminho e a escada sozinho. Segure o dedo para ele seguir.', actor(look, 130, 140, { state: 'walk' })),
    card('v1', 'Toque para bater', 'Ele bate sozinho em quem chega perto. Toque num inimigo para escolher o alvo e bata mais rápido tocando sem parar.', foeActor('zumbi', 130, 140, 1, 4)),
    card('v5', 'Na cabeça!', 'Tocou na cabeça, o golpe vale o dobro. É assim que se derruba peixe grande.', foeActor('bujao', 140, 140, 0.85)),
    card('v8', 'Deslize para escapar', 'Apareceu um ! vermelho? Deslize o dedo para qualquer lado e o golpe passa reto.', actor(look, 130, 140, { state: 'dash' })),
    card('v9', 'Fuce tudo', 'Lixeira, geladeira, armário e baú de telhado têm peça e moeda. É só parar em cima.', pic('peca', 'motor', 120)),
    card('v6', 'Faça gambiarra', 'Junte peças e monte armas na Oficina. Depois turbine quantas vezes quiser.', pic('arma', 'ventiserra', 140)),
    card('v1', 'Chame o bonde', 'Até 12 pessoas no mesmo mundo. Moeda, peça e abate valem para quem estiver perto. Amigo caiu? Fique do lado dele para levantar.', actor('gota,chiclete,normal,lingua,nenhum,bone,nenhum,moletom,tenis,nenhum', 130, 140, { cheer: true })),
    card('v4', 'Salve o povo', 'Achou alguém gritando AJUDA? Encoste e leve até uma base. Base também cura você e abre viagem no mapa.', npcActor('marmita', 130, 140)),
    card('v7', 'Olho no capacete', 'Quem chega de panela na cabeça aguenta mais: mire na cabeça para quebrar. De aura vermelha é mais rápido, e o gigante bate forte.', foeActor('zumbi', 130, 140, 1, 1, 1)),
    card('v3', 'Dia e noite', 'São 3 horas de dia e 3 de noite, no relógio de verdade. À noite aparecem mais inimigos e mais tesouro.', foeActor('olhudo', 130, 130)))], false);
}

// ---------- Ajustes ----------
export function ajustes(nav: Nav) {
  const vol = (label: string, get: () => number, set: (v: number) => void) => h('label', { class: 'campo' }, h('span', null, label), h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: String(get()), style: 'padding:0;height:44px;border:0;background:none;accent-color:#131313', oninput: (e: Event) => set(+(e.target as HTMLInputElement).value), onchange: () => sound.sfx('coin') }));
  return frame('papel', 'Ajustes', nav, [
    h('div', { class: 'carta v4' }, h('h3', null, 'Som'), vol('Música', () => sound.musicVol, (v) => sound.volumes(v, sound.fxVol)), vol('Efeitos', () => sound.fxVol, (v) => sound.volumes(sound.musicVol, v))),
    h('div', { class: 'pilha', style: 'margin-top:12px' }, h('button', { class: 'b claro cheio', onclick: click(() => nav.open('guia')) }, 'Como jogar'), h('button', { class: 'b claro cheio', onclick: click(() => legal('termos')) }, 'Termos de uso'), h('button', { class: 'b claro cheio', onclick: click(() => legal('privacidade')) }, 'Política de privacidade')),
    isGuest() ? h('div', { class: 'carta v5 pilha', style: 'margin-top:12px' }, h('h3', null, 'Você está como visitante'), h('p', { class: 'sub' }, 'O progresso fica só neste aparelho.'), h('button', { class: 'b cheio', onclick: click(nav.login) }, 'Criar conta ou entrar'))
      : h('div', { class: 'pilha', style: 'margin-top:12px' }, h('button', { class: 'b claro cheio', onclick: async () => { try { const d = JSON.stringify(await api.exportData(), null, 2); const v = modal('v4', h('h2', null, 'Seus dados'), h('textarea', { readonly: '', style: 'width:100%;height:240px;margin:12px 0;border:0;background:#fff;border-radius:18px;padding:14px;font:500 12.5px/1.5 monospace;user-select:text;-webkit-user-select:text' }, d), h('div', { class: 'linha' }, h('button', { class: 'b claro sp', onclick: () => v.remove() }, 'Fechar'), h('button', { class: 'b sp', onclick: async () => { try { await navigator.clipboard.writeText(d); toast('Copiado'); } catch { toast('Selecione o texto para copiar'); } } }, 'Copiar'))); } catch (e) { toast((e as Error).message); } } }, 'Ver e copiar meus dados'), h('button', { class: 'b cheio', onclick: () => ask('Sair da conta?', 'Seu progresso fica salvo. É só entrar de novo.', 'Sair', nav.signOut) }, 'Sair da conta'),
        h('button', { class: 'link', onclick: () => { const pw = h('input', { type: 'password', autocomplete: 'current-password', 'aria-label': 'Senha' }); const err = h('div', { class: 'erro', hidden: true }); const v = modal('v0', h('h2', null, 'Apagar minha conta'), h('p', { style: 'margin-top:8px' }, 'Isso apaga personagem, moedas, amigos e dados pessoais para sempre. Não dá para desfazer.'), h('label', { class: 'campo' }, h('span', null, 'Digite sua senha para confirmar'), pw), err, h('div', { class: 'linha', style: 'margin-top:16px' }, h('button', { class: 'b claro sp', onclick: () => v.remove() }, 'Voltar'), h('button', { class: 'b sp', onclick: async () => { try { await api.deleteAccount(pw.value); v.remove(); toast('Conta apagada'); nav.signOut(); } catch (e) { err.hidden = false; err.textContent = (e as Error).message; } } }, 'Apagar'))); } }, 'Apagar minha conta')),
  ], false);
}
export { cosmeticBy, powerBy };
