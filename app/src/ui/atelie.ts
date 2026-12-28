import { catalog, type Cosmetic, type Preset, type Rarity } from '../core';
import { SLOTS } from '../art/hero';
import { sound } from '../audio/audio';
import { act, num, onProfile, S } from './state';
import { actor, fmt, h, ico, modal, pic, price } from './dom';
import type { Nav } from './panels';

// ---------- constantes ----------
const SLOT_NAME: Record<string, string> = { corpo: 'Corpo', cor: 'Cor', olhos: 'Olhos', boca: 'Boca', cabelo: 'Cabelo', chapeu: 'Chapéu', oculos: 'Óculos', roupa: 'Roupa', bota: 'Bota', costas: 'Costas' };
const RARITY_NAME: Record<Rarity, string> = { common: 'Comum', rare: 'Raro', epic: 'Épico', legendary: 'Lendário' };
const RARITY_COLOR: Record<Rarity, string> = { common: '#697786', rare: '#2385c7', epic: '#9551cf', legendary: '#c88718' };

// ---------- estado local ----------
let slot = 'chapeu';
let trying: Cosmetic | null = null;
let tab: 'pecas' | 'compras' | 'personagens' = 'pecas';
let busy = false;
let redrawNow: () => void = () => {};

// ---------- helpers ----------
const owns = (c: Cosmetic) => (!c.price && !c.cloth) || num(`own:${c.id}`) > 0;

function lookWith(base: string, c: Cosmetic | null): string {
  const l = base.split(',');
  if (c) {
    const i = SLOTS.indexOf(c.slot as (typeof SLOTS)[number]);
    const v = c.id.split('.')[1];
    if (i >= 0 && v) l[i] = v;
  }
  return l.join(',');
}

/** Executa uma ação no servidor e redesenha. Bloqueia cliques duplicados. */
async function doAction(action: string, arg: string, arg2 = '') {
  if (busy) return;
  busy = true;
  try {
    if (await act(action, arg, arg2)) { trying = null; redrawNow(); }
  } finally { busy = false; }
}

// ---------- abas ----------
function tabBar<T extends string>(items: [T, string][], cur: T, pick: (t: T) => void) {
  return h('div', { class: 'abas', role: 'tablist' }, items.map(([id, n]) =>
    h('button', { class: 'aba', role: 'tab', 'aria-selected': String(id === cur), onclick: () => { sound.sfx('tap'); pick(id); redrawNow(); } }, n)));
}

// ---------- card de cosmético ----------
function cosmeticCard(c: Cosmetic, isActive: boolean, isTrying: boolean, isOwned: boolean, p: { look: string; level: number; coins: number }) {
  const lock = p.level < c.lvl;
  return h('button', {
    class: `item ${isActive ? 'on' : isTrying ? 'v2' : isOwned ? '' : lock ? 'fora' : ''}`,
    disabled: busy,
    'aria-label': `${c.name} — ${RARITY_NAME[c.rarity]}`,
    onclick: () => {
      sound.sfx('tap');
      if (isOwned) { trying = null; void doAction('wear', c.id); }
      else { trying = c; redrawNow(); }
    },
  },
    actor(lookWith(p.look, c), 94, 104, {}, 0.94),
    c.name,
    h('span', { class: 'chip branco', style: `font-size:11px;padding:3px 9px;background:${RARITY_COLOR[c.rarity]}` }, RARITY_NAME[c.rarity]),
    c.strength || c.health ? h('span', { class: 'sub', style: 'font-size:12px' }, [c.strength ? `+${Math.round(c.strength * 100)}% força` : '', c.health ? `+${c.health} vida` : ''].filter(Boolean).join(' · ')) : null,
    isOwned ? null : lock ? h('span', { class: 'chip suave', style: 'font-size:11.5px;padding:3px 9px' }, `Nível ${c.lvl}`) : h('span', { class: 'linha', style: 'gap:6px' }, price(c.price, 17), c.cloth ? h('span', { class: 'preco' }, pic('peca', 'retalho', 18), c.cloth) : null),
  );
}

// ---------- aba Peças ----------
function pecasTab(p: { look: string; level: number; coins: number }) {
  const cur = p.look.split(',');
  const slotTabs = tabBar(SLOTS.map((s) => [s, SLOT_NAME[s]] as [string, string]), slot, (s) => { slot = s; trying = null; });
  const items = catalog.cosmetics.filter((c) => c.slot === slot);
  const grid = h('div', { class: 'g3' }, items.map((c) => {
    const mine = owns(c);
    const on = !trying && cur[SLOTS.indexOf(slot as 'cor')] === c.id.split('.')[1];
    return cosmeticCard(c, on, trying === c, mine, p);
  }));
  return h('div', null, slotTabs, grid);
}

// ---------- aba Minhas compras ----------
function comprasTab(p: { look: string }) {
  const cur = p.look.split(',');
  const groups = SLOTS.filter((s) => s !== 'corpo' && s !== 'cor').map((sl) => {
    const owned = catalog.cosmetics.filter((c) => c.slot === sl && owns(c));
    if (!owned.length) return null;
    const active = cur[SLOTS.indexOf(sl as 'cor')];
    return h('div', { style: 'margin-bottom:18px' },
      h('h3', { style: 'margin-bottom:8px' }, SLOT_NAME[sl]),
      h('div', { class: 'g3' }, owned.map((c) => {
        const on = active === c.id.split('.')[1];
        return h('button', {
          class: `item ${on ? 'on' : ''}`,
          disabled: busy,
          'aria-label': `${c.name} — ${RARITY_NAME[c.rarity]}`,
          onclick: () => { sound.sfx('tap'); void doAction('wear', c.id); },
        },
          actor(lookWith(p.look, c), 94, 104, {}, 0.94),
          c.name,
          h('span', { class: 'chip branco', style: `font-size:11px;padding:3px 9px;background:${RARITY_COLOR[c.rarity]}` }, RARITY_NAME[c.rarity]),
          on ? h('span', { class: 'chip', style: 'background:var(--menta);font-size:11px' }, 'Usando') : null,
        );
      })),
    );
  }).filter(Boolean) as HTMLElement[];
  return h('div', null,
    h('p', { class: 'sub', style: 'margin-bottom:12px' }, 'Tudo que você já tem. Toque para vestir.'),
    ...groups,
  );
}

// ---------- aba Personagens ----------
function personagensTab(p: { look: string; level: number; coins: number }) {
  const premiums = catalog.presets.filter((q) => q.price > 0);
  const presetCard = (pr: Preset) => {
    const mine = num(`preset:${pr.id}`) > 0;
    const lock = p.level < pr.lvl;
    const on = mine && p.look === pr.look;
    return h('button', {
      class: `carta ${on ? 'v2' : mine ? 'v4' : lock ? '' : ''}`,
      style: 'padding:12px;text-align:center;border-radius:24px',
      disabled: busy,
      onclick: () => {
        sound.sfx('tap');
        if (mine) { void doAction('buypreset', pr.id); }
        else if (!lock) {
          const v = modal('v4',
            h('div', { style: 'display:grid;place-items:center;height:240px' }, actor(pr.look, 320, 230, { cheer: true })),
            h('h2', { style: 'text-align:center' }, pr.name),
            h('p', { class: 'sub', style: 'text-align:center;margin:6px 0 16px' }, pr.desc),
            h('div', { class: 'linha' },
              h('button', { class: 'b claro sp', onclick: () => v.remove() }, 'Voltar'),
              h('button', { class: 'b sp', disabled: p.coins < pr.price, onclick: async () => { v.remove(); await doAction('buypreset', pr.id); } }, 'Comprar', price(pr.price, 22)),
            ),
          );
        }
      },
    },
      actor(pr.look, 100, 120, {}),
      h('b', { style: 'font-size:13px;display:block;margin-top:4px' }, pr.name),
      mine ? h('span', { class: 'chip', style: 'background:var(--menta);font-size:11px' }, on ? 'Usando' : 'Usar')
        : lock ? h('span', { class: 'chip suave', style: 'font-size:11px' }, `Nível ${pr.lvl}`)
        : price(pr.price, 18),
    );
  };
  return h('div', null,
    h('p', { class: 'sub', style: 'margin-bottom:12px' }, 'Visuais completos prontos para usar. Compre uma vez e vista quando quiser.'),
    h('div', { class: 'g3' }, premiums.map(presetCard)),
  );
}

// ---------- preview do personagem ----------
function preview(p: { look: string; level: number; coins: number }) {
  const t = trying;
  const cloth = num('part:retalho');
  return h('div', { style: 'position:relative;height:268px;margin:-66px 0 0;pointer-events:none' },
    h('div', { style: 'position:absolute;left:0;right:0;bottom:4px;display:grid;place-items:center' }, actor(lookWith(p.look, t), 260, 232, { cheer: !!t && owns(t) })),
    h('span', { class: 'peca', style: 'position:absolute;right:0;top:78px;background:#fff', title: 'Retalhos' }, pic('peca', 'retalho', 26), cloth),
    t ? h('span', { class: 'chip branco', style: 'position:absolute;left:0;top:80px;max-width:42%;overflow:hidden;text-overflow:ellipsis;display:block' }, t.name) : null,
    t && !owns(t) ? h('button', {
      class: 'b min',
      style: 'position:absolute;right:0;bottom:14px;pointer-events:auto;min-height:50px',
      disabled: busy || p.level < t.lvl || p.coins < t.price || cloth < t.cloth,
      onclick: () => void doAction('buy', t.id),
    }, p.level < t.lvl ? `Nível ${t.lvl}` : ['Costurar', price(t.price, 20), t.cloth ? h('span', { class: 'preco' }, pic('peca', 'retalho', 22), t.cloth) : null]) : null,
  );
}

// ---------- frame / cabeçalho ----------
function frame(title: string, nav: Nav, body: (Node | null)[]) {
  const n = h('span', null, fmt(S.profile?.coins ?? 0));
  const off = onProfile((p) => { if (!n.isConnected) { off(); return; } n.textContent = fmt(p.coins); });
  return h('section', { class: 'tela enter v5', style: '--fundo-topo:var(--chiclete)' },
    h('div', { class: 'meio' },
      h('header', { class: 'topo' },
        h('button', { class: 'redondo', 'aria-label': 'Voltar', onclick: () => { sound.sfx('click'); nav.close(); } }, ico('voltar')),
        h('span', { class: 'saldo' }, pic('moeda', 1, 30), n),
        h('span', { style: 'width:48px' }),
      ),
      h('h2', { class: 'grande' }, title),
      body,
    ),
  );
}

// ---------- ponto de entrada ----------
export function atelie(nav: Nav): HTMLElement {
  trying = null;
  const draw = (): HTMLElement => {
    const p = S.profile!;
    const content = tab === 'personagens' ? personagensTab(p)
      : tab === 'compras' ? comprasTab(p)
      : pecasTab(p);
    return frame('Ateliê', nav, [
      preview(p),
      tabBar([['pecas', 'Peças'] as [string, string], ['compras', 'Minhas compras'], ['personagens', 'Personagens']], tab, (s) => { tab = s as typeof tab; trying = null; }),
      content,
    ]);
  };
  let el = draw();
  const redraw = () => { const y = el.scrollTop; const x = el.querySelector('.abas')?.scrollLeft ?? 0; const n = draw(); n.classList.remove('enter'); el.replaceWith(n); el = n; el.scrollTop = y; const a = el.querySelector('.abas'); if (a) a.scrollLeft = x; };
  (el as HTMLElement & { redraw?: () => void }).redraw = redraw;
  redrawNow = redraw;
  return el;
}

