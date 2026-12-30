import { catalog, type Cosmetic, type Preset, type Rarity } from '../core';
import { SLOTS } from '../art/hero';
import { sound } from '../audio/audio';
import { act, num, onProfile, S } from './state';
import { actor, fmt, h, ico, modal, pic, price } from './dom';
import { vitrinePoderes } from './poderes';
import type { Nav } from './panels';

// ---------- constantes ----------
const SLOT_NAME: Record<string, string> = { corpo: 'Corpo', cor: 'Cor', olhos: 'Olhos', boca: 'Boca', cabelo: 'Cabelo', chapeu: 'Chapéu', oculos: 'Óculos', roupa: 'Roupa', bota: 'Bota', costas: 'Costas' };
const RARITY_NAME: Record<Rarity, string> = { common: 'Comum', rare: 'Raro', epic: 'Épico', legendary: 'Lendário' };
const RARITY_COLOR: Record<Rarity, string> = { common: '#697786', rare: '#2385c7', epic: '#9551cf', legendary: '#c88718' };

// ---------- estado local ----------
let tab: 'compras' | 'personagens' = 'personagens';
let busy = false;
let redrawNow: () => void = () => {};

// ---------- helpers ----------
const owns = (c: Cosmetic) => (!c.price && !c.cloth) || num(`own:${c.id}`) > 0;

function lookWith(base: string, c: Cosmetic): string {
  const l = base.split(',');
  const i = SLOTS.indexOf(c.slot as (typeof SLOTS)[number]);
  const v = c.id.split('.')[1];
  if (i >= 0 && v) l[i] = v;
  return l.join(',');
}

/** Executa uma ação no servidor e redesenha. Bloqueia cliques duplicados. */
async function doAction(action: string, arg: string, arg2 = '') {
  if (busy) return;
  busy = true;
  let ok = false;
  try { ok = await act(action, arg, arg2); } finally { busy = false; }
  if (ok) redrawNow(); // só redesenha depois de liberar, senão os cartões nascem travados
}

// ---------- abas ----------
function tabBar<T extends string>(items: [T, string][], cur: T, pick: (t: T) => void) {
  return h('div', { class: 'abas', role: 'tablist' }, items.map(([id, n]) =>
    h('button', { class: 'aba', role: 'tab', 'aria-selected': String(id === cur), onclick: () => { sound.sfx('tap'); pick(id); redrawNow(); } }, n)));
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
            h('div', { style: 'display:grid;place-items:center;height:190px' }, actor(pr.look, 260, 184, { cheer: true })),
            h('h2', { style: 'text-align:center' }, pr.name),
            h('p', { class: 'sub', style: 'text-align:center;margin:6px 0 12px' }, pr.desc),
            vitrinePoderes(pr),
            h('div', { class: 'linha' },
              h('button', { class: 'b claro', style: 'padding-inline:20px', onclick: () => v.remove() }, 'Voltar'),
              h('button', { class: 'b sp', style: 'padding-inline:14px', disabled: p.coins < pr.price, onclick: async () => { v.remove(); await doAction('buypreset', pr.id); } }, 'Comprar', price(pr.price, 22)),
            ),
          );
        }
      },
    },
      actor(pr.look, 100, 120, {}),
      h('b', { style: 'font-size:13px;display:block;margin-top:4px' }, pr.name),
      h('span', { class: 'par', 'aria-hidden': 'true' }, pr.powers.map((id) => pic('poder', id, 28))),
      mine ? h('span', { class: 'chip', style: 'background:var(--menta);font-size:11px' }, on ? 'Usando' : 'Usar')
        : lock ? h('span', { class: 'chip suave', style: 'font-size:11px' }, `Nível ${pr.lvl}`)
        : price(pr.price, 18),
    );
  };
  return h('div', null,
    h('p', { class: 'sub', style: 'margin-bottom:12px' }, 'Cada personagem vem com dois poderes só dele. Compre uma vez e use quando quiser.'),
    h('div', { class: 'g3' }, premiums.map(presetCard)),
  );
}

// ---------- preview do personagem ----------
function preview(p: { look: string }) {
  const cloth = num('part:retalho');
  return h('div', { style: 'position:relative;height:268px;margin:-66px 0 0;pointer-events:none' },
    h('div', { style: 'position:absolute;left:0;right:0;bottom:4px;display:grid;place-items:center' }, actor(p.look, 260, 232)),
    h('span', { class: 'peca', style: 'position:absolute;right:0;top:78px;background:#fff', title: 'Retalhos' }, pic('peca', 'retalho', 26), cloth),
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
  const draw = (): HTMLElement => {
    const p = S.profile!;
    const content = tab === 'compras' ? comprasTab(p) : personagensTab(p);
    return frame('Ateliê', nav, [
      preview(p),
      tabBar([['compras', 'Minhas compras'], ['personagens', 'Personagens']], tab, (s) => { tab = s; }),
      content,
    ]);
  };
  let el = draw();
  const redraw = () => { const y = el.scrollTop; const x = el.querySelector('.abas')?.scrollLeft ?? 0; const n = draw(); n.classList.remove('enter'); el.replaceWith(n); el = n; el.scrollTop = y; const a = el.querySelector('.abas'); if (a) a.scrollLeft = x; };
  (el as HTMLElement & { redraw?: () => void }).redraw = redraw;
  redrawNow = redraw;
  return el;
}

