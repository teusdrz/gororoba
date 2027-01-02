import './styles/app.css';
import { App as Native } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar } from '@capacitor/status-bar';
import { sound } from './audio/audio';
import { Voz, vozPref } from './audio/voz';
import { catalog } from './core';
import { GameView } from './game/view';
import { api, setOnSignedOut, type Ticket } from './net/api';
import { OnlineSession, type Session } from './net/session';
import { auth } from './ui/auth';
import { actor, fmt, h, ico, logo, modal, pic, poster, toast } from './ui/dom';
import { Hud } from './ui/hud';
import { ajustes, amigos, amizade, atelie, goalText, guia, mapa, minha, missoes, oficina, treco, type Nav, type Panel } from './ui/panels';
import { estreia, rotuloNivel } from './ui/prestigio';
import { cartao, dicaCartao, ligaSocial, mostraConvite, onSocial, quemEsta, recado, social } from './ui/social';
import { linhaPaz } from './ui/paz';
import { bonde, chegaBonde, esqueceBonde, novaPartida, telaBonde } from './ui/bonde';
import { ligaVoz, painelVoz } from './ui/voz';
import { act, DEMO, loadProfile, S, setProfile, tierReady } from './ui/state';

const ui = document.getElementById('ui')!, stage = document.getElementById('jogo')!, canvas = stage.querySelector('canvas')!;
let view: GameView | null = null, hud: Hud | null = null, voz: Voz | null = null, panel: HTMLElement | null = null, screen: HTMLElement | null = null; const stack: Panel[] = [];
const show = (el: HTMLElement) => { stack.length = 0; render(); screen?.remove(); screen = el; ui.append(el); };
const click = (f: () => void) => () => { sound.sfx('click'); f(); };

// ---------- navegação de painéis (casa e dentro do jogo) ----------
const nav: Nav = { close: () => closePanel(), open: (p) => openPanel(p), signOut: () => void signOut(), login: () => { leave(true); showAuth(); }, inGame: () => !!view, joinTicket: (t) => void enterOnline(t), trip: (id) => { S.session?.send(`trip:${id}`); closePanel(true); }, marca: (x, y) => S.session?.send(`ponto:${x.toFixed(0)}:${y.toFixed(0)}`), ir: (x, y, nome) => { if (view) { view.marco = [x, y, 0]; toast(`Siga a trilha até ${nome}`, 3000); } closePanel(true); } };
social.porta = { entra: (id) => { closePanel(true); void enterOnline(api.joinFriend(id)); }, vai: (t) => { ui.querySelectorAll('.veu').forEach((n) => n.remove()); void enterOnline(t); }, voz: () => voz, ocupado: () => !!ui.querySelector('.podio,.chamado,.cerimonia,.loading-spin,.desafio') || (view?.snap?.me.down ?? -1) >= 0 || !!view?.snap?.me.duelo,
  duelo: (id) => { const v = view, s = S.session; return s?.online && v?.snap?.P.some((q) => q[0] === id && q[17] === 1) ? () => { closePanel(true); s.send(`duelo:${id}`); } : null; },
  junto: (id) => { const v = view, s = S.session; return s?.online && v?.snap?.me.paz && v.snap.P.some((q) => q[0] === id && q[17] === 1) ? (c) => { closePanel(true); s.send(`${c}:${id}`); } : null; } };
onSocial(() => document.querySelector('.nav [data-aba=amigos]')?.classList.toggle('novo', social.waiting > 0));
function openPanel(p: Panel) { if (stack[stack.length - 1] !== p) stack.push(p); render(); }
function closePanel(all = false) { if (all) stack.length = 0; else stack.pop(); render(); if (!all && !stack.length && !view && screen?.dataset.casa) home(); }
function render() { panel?.remove(); panel = null; ui.querySelectorAll('.tela[data-painel]').forEach((n) => n.remove()); const p = stack[stack.length - 1]; if (!p || !S.profile) return; const make: Record<Panel, () => HTMLElement> = { treco: () => treco(nav), atelie: () => atelie(nav), oficina: () => oficina(nav), missoes: () => missoes(nav), amigos: () => amigos(nav), ajustes: () => ajustes(nav), guia: () => guia(nav), amizade: () => amizade(nav), mapa: () => mapa(nav, () => hud?.where() ?? null) }; try { panel = h('div', { 'data-painel': p, style: 'position:absolute;inset:0;z-index:10' }, make[p]()); ui.append(panel); } catch (e) { console.error(`Painel ${p} falhou:`, e); toast((e as Error).message || 'Erro ao abrir'); } }

// ---------- telas ----------
function opening() {
  sound.playSong('tema'); const cv = h('canvas', { 'aria-hidden': 'true' }); show(h('div', { class: 'abertura' }, h('h1', { style: 'position:absolute;opacity:0' }, 'Gororoba'), cv, h('div', { class: 'pe' }, h('button', { class: 'b cheio claro', onclick: click(async () => { if (S.profile) home(); else showAuth(); }) }, 'Começar', ico('seta'))))); poster(cv);
}
function showAuth() { sound.playSong('tema'); show(auth({ back: opening, done: async (fresh) => { try { await loadProfile().catch(() => new Promise((r) => setTimeout(r, 1200)).then(loadProfile)); } catch (e) { throw fresh ? new Error('Sua conta foi criada! Só faltou carregar o jogo. Toque de novo para entrar.') : e; } if (fresh) showPicker(); else home(); } }, 'criar')); }
function showPicker() {
  const starters = catalog.presets.filter((p) => p.price === 0); let sel = 0;
  const draw = () => {
    const cards = starters.map((pr, i) => h('button', { class: `item ${i === sel ? 'on' : ''}`, style: 'padding:10px 6px 8px', onclick: () => { sound.sfx('tap'); sel = i; redraw(); } }, actor(pr.look, 108, 130), h('b', { style: 'font-size:14px' }, pr.name), h('div', { class: 'sub', style: 'font-size:12px;margin-top:2px' }, pr.desc)));
    return h('section', { class: 'tela enter v5', style: '--fundo-topo:var(--chiclete)' }, h('div', { class: 'meio' },
      h('div', { style: 'text-align:center;margin:34px 0 10px' }, logo(28), h('h1', { style: 'font-size:clamp(28px,8vw,40px);margin-top:12px' }, 'Escolha seu treco')),
      h('div', { style: 'display:grid;place-items:center;height:260px' }, actor(starters[sel].look, 380, 240, { cheer: true })),
      h('div', { class: 'g3', style: 'margin:12px 0' }, cards),
      h('button', { class: 'b cheio', style: 'min-height:66px;font-size:20px;margin-top:8px', onclick: async () => { const ok = await act('buypreset', starters[sel].id); if (ok) { await loadProfile(); home(); toast('Visual aplicado! Mude quando quiser no Ateliê.', 3600); } } }, 'Começar com esse', ico('seta'))));
  };
  let el = draw(); const redraw = () => { const n = draw(); n.classList.remove('enter'); el.replaceWith(n); el = n; };
  show(el);
}
async function signOut() { leave(true); esqueceBonde(); await api.logout(); S.profile = null; showAuth(); }
setOnSignedOut(() => { toast('Sua sessão terminou. Entre de novo.'); leave(true); S.profile = null; showAuth(); });

const HOME = [['--manga', '#ffc52f'], ['--ceu', '#17aefb'], ['--chiclete', '#ff86c8'], ['--menta', '#4fd8bd'], ['--laranja', '#ff8b33']];
function home() {
  ligaSocial(); sound.playSong('tema'); const p = S.profile!; const m = p.story, g = goalText(m); const ready = tierReady(); const c = HOME[(p.name.length + p.level) % HOME.length][0];
  const tab = (id: Panel, icon: string, label: string, hot = false) => h('button', { class: hot ? 'novo' : '', 'data-aba': id, onclick: click(() => openPanel(id)) }, ico(icon, 2.1), label);
  const round = (icon: string, label: string, id: Panel) => h('button', { class: 'redondo', 'aria-label': label, onclick: click(() => openPanel(id)) }, ico(icon));
  const el = h('div', { 'data-casa': '1', style: 'position:absolute;inset:0' }, h('section', { class: 'tela enter', style: `background-color:var(${c});padding-bottom:calc(120px + var(--sb))` }, h('div', { class: 'meio', style: 'display:flex;flex-direction:column;min-height:100%' },
    h('header', { class: 'linha', style: 'justify-content:space-between;position:relative' }, round('ajuste', 'Ajustes', 'ajustes'), h('span', { class: 'saldo', style: 'position:absolute;left:50%;transform:translateX(-50%)' }, pic('moeda', 1, 30), fmt(p.coins)), round('mapa', 'Mapa', 'mapa')),
    h('div', { style: 'text-align:center;margin:18px 0 0' }, logo(Math.min(50, innerWidth * 0.118)), h('div', { class: 'linha', style: 'justify-content:center;margin-top:10px;gap:7px' }, h('span', { class: 'chip branco' }, p.name), h('span', { class: 'chip' }, rotuloNivel(p.level)))),
    h('button', { 'aria-label': 'Ver meu treco', class: 'frente-casa', onclick: click(() => openPanel('treco')) }, actor(() => S.profile?.look ?? p.look, Math.min(960, innerWidth), Math.min(480, Math.max(innerHeight < 520 ? 232 : 270, innerHeight * 0.47)), minha(p))),
    h('button', { class: 'carta', style: 'display:flex;align-items:center;gap:14px;width:100%;text-align:left;padding:15px 20px;border-radius:28px 28px 0 0;z-index:1', onclick: click(() => openPanel('missoes')) }, h('div', { class: 'sp' }, h('h3', null, m.title), h('div', { class: 'sub', style: 'margin-top:3px' }, g.text)), h('span', { style: 'font-weight:740;font-variant-numeric:tabular-nums' }, `${m.have}/${g.amount}`)),
    h('button', { class: 'b cheio', style: 'min-height:74px;font-size:21px;border-radius:0 0 34px 34px;z-index:1', onclick: click(playMenu) }, 'JOGAR', ico('seta')))),
    h('nav', { class: 'nav' }, h('div', null, tab('treco', 'treco', 'Treco'), tab('atelie', 'roupa', 'Ateliê'), tab('oficina', 'arma', 'Oficina'), tab('missoes', 'missao', 'Missões', ready > 0), tab('amigos', 'amigos', 'Amigos', social.waiting > 0)))); show(el); estreia(p);
}

function playMenu() {
  const code = h('input', { type: 'text', maxlength: 5, placeholder: 'CÓDIGO', autocapitalize: 'characters', autocomplete: 'off', 'aria-label': 'Código do mundo', style: 'text-transform:uppercase;text-align:center;letter-spacing:.14em;font-weight:760;background:#fff' });
  const row = (icon: string, title: string, text: string, go: () => void) => h('button', { class: 'carta linha', style: 'width:100%;text-align:left;padding:16px 18px;gap:15px;border-radius:24px', onclick: go }, h('span', { class: 'redondo', style: 'background:var(--manga)' }, ico(icon)), h('div', { class: 'sp' }, h('h3', null, title), h('div', { class: 'sub', style: 'margin-top:2px' }, text)), ico('seta')); const arrow = (n: HTMLElement) => { const s = n.lastElementChild as SVGElement; s.setAttribute('width', '20'); s.setAttribute('height', '20'); return n; };
  const v = modal('papel', h('div', { class: 'linha', style: 'margin-bottom:16px' }, h('h2', { class: 'sp' }, 'Onde vamos?'), h('button', { class: 'redondo', 'aria-label': 'Fechar', onclick: () => v.remove() }, ico('fechar'))), h('div', { class: 'pilha' },
    arrow(row('mapa', 'Mundo aberto', 'Entra num mundo com vaga. Até 4 pessoas.', () => { v.remove(); void enterOnline(api.quick()); })),
    arrow(row('amigos', 'Salas públicas', 'Veja as salas abertas e entre com outras pessoas.', () => { v.remove(); publicRoomLobby(); })),
    arrow(row('casa', 'Criar sala pública', 'Escolha um nome para outras pessoas encontrarem.', () => { v.remove(); createPublicRoom(); })),
    arrow(row('casa', 'Meu mundo', 'Só entra quem é seu amigo ou tem o código.', () => { v.remove(); void enterOnline(api.room('private')); })),
    h('form', { class: 'linha campo', style: 'margin-top:4px', onsubmit: (e: Event) => { e.preventDefault(); const c = code.value.trim().toUpperCase(); if (c.length === 5) { v.remove(); void enterOnline(api.join(c)); } else toast('O código tem 5 letras ou números'); } }, code, h('button', { class: 'b' }, 'Entrar'))));
}

function createPublicRoom() {
  const name = h('input', { type: 'text', maxlength: 32, minlength: 3, required: true, placeholder: 'Ex.: Amigos do bairro', 'aria-label': 'Nome da sala', autocomplete: 'off' });
  let v!: HTMLElement;
  v = modal('papel', h('div', { class: 'linha', style: 'margin-bottom:16px' }, h('h2', { class: 'sp' }, 'Criar sala pública'), h('button', { class: 'redondo', 'aria-label': 'Fechar', onclick: () => v.remove() }, ico('fechar'))),
    h('form', { class: 'pilha', onsubmit: (e: Event) => { e.preventDefault(); const clean = name.value.trim(); if (clean.length < 3) { toast('O nome precisa ter pelo menos 3 letras'); return; } v.remove(); void enterOnline(api.room('public', clean)); } },
      h('label', { for: 'nome-sala', class: 'sub' }, 'Nome da sala (3 a 32 caracteres)'), name, h('button', { class: 'b cheio', style: 'margin-top:8px' }, 'Criar e entrar')));
  name.id = 'nome-sala';
  name.focus();
}

function publicRoomLobby() {
  const list = h('div', { class: 'pilha' }, h('p', { class: 'sub' }, 'Carregando salas…'));
  let v!: HTMLElement;
  const refresh = h('button', { class: 'b min', onclick: () => void loadRooms() }, 'Atualizar');
  v = modal('papel', h('div', { class: 'linha', style: 'margin-bottom:16px' }, h('h2', { class: 'sp' }, 'Salas públicas'), refresh, h('button', { class: 'redondo', 'aria-label': 'Fechar', onclick: () => v.remove() }, ico('fechar'))), list);
  async function loadRooms() {
    refresh.setAttribute('disabled', '');
    list.replaceChildren(h('p', { class: 'sub' }, 'Carregando salas…'));
    try {
      const rooms = await api.rooms();
      if (!rooms.length) {
        list.replaceChildren(h('div', { class: 'carta v2', style: 'text-align:center' }, h('p', null, 'Ainda não há salas públicas abertas.'), h('button', { class: 'b', style: 'margin-top:12px', onclick: () => { v.remove(); createPublicRoom(); } }, 'Criar a primeira sala')));
      } else {
        list.replaceChildren(...rooms.map((room) => h('div', { class: 'carta v2', style: 'padding:14px 16px;border-radius:22px' },
          h('div', { class: 'linha' }, h('h3', { class: 'sp' }, room.name), h('span', { class: 'chip' }, `${room.players}/${room.capacity}`)),
          h('div', { class: 'linha', style: 'margin-top:8px;justify-content:space-between' }, h('span', { class: 'sub' }, 'Criada por ', room.ownerId && room.ownerId !== S.profile?.id ? h('button', { class: 'nome', onclick: () => { sound.sfx('click'); cartao(room.ownerId!, { username: room.owner }); } }, room.owner) : room.owner, ` · código ${room.code}`), h('button', { class: 'b min', onclick: () => { v.remove(); void enterOnline(api.join(room.code)); } }, 'Entrar')))));
      }
    } catch (e) {
      list.replaceChildren(h('div', { class: 'carta v2' }, h('p', null, (e as Error).message), h('button', { class: 'b', style: 'margin-top:12px', onclick: () => void loadRooms() }, 'Tentar novamente')));
    } finally {
      refresh.removeAttribute('disabled');
    }
  }
  void loadRooms();
}

// ---------- partida ----------
async function enterOnline(t: Promise<Ticket>) {
  const loading = h('div', { class: 'veu', style: 'z-index:30' }, h('div', { class: 'carta v2', style: 'text-align:center;padding:36px 28px;border-radius:34px;max-width:340px' },
    h('div', { class: 'loading-spin', style: 'width:52px;height:52px;border:5px solid rgba(19,19,19,.15);border-top-color:#131313;border-radius:50%;margin:0 auto 20px;animation:gira .7s linear infinite' }),
    h('h2', { style: 'font-size:22px' }, 'Entrando no mundo…'),
    h('p', { class: 'sub', style: 'margin-top:8px' }, 'Preparando o jogo para você')));
  ui.append(loading);
  try { enter(new OnlineSession(await t)); } catch (e) { sound.sfx('no'); toast((e as Error).message, 3600); } finally { loading.remove(); }
}
function enter(s: Session) {
  leave(true); S.session = s; closePanel(true); screen?.remove(); screen = null; stage.hidden = false; view = new GameView(canvas, s); const v = view; if (import.meta.env.DEV) (window as unknown as { __gororoba: GameView }).__gororoba = view; let lost: HTMLElement | null = null;
  // A voz só existe online e só entre quem está no mesmo mundo.
  voz = s.online ? new Voz((b) => s.voice(b)) : null; const fala = voz; if (fala) { s.onVoice = (b) => fala.chega(b); fala.onAviso = (t) => toast(t, 4500); v.falando = (id) => fala.falando(id); }
  novaPartida(); s.onBonde = chegaBonde; s.onNews = recado; s.onInvite = mostraConvite; v.onPessoa = (id) => { const p = v.snap?.P.find((q) => q[0] === id); if (p && s.online) cartao(id, { username: p[1], look: p[10], level: p[8] }); };
  s.onProfile = setProfile; s.onSnap = (x) => { if (s.online) dicaCartao(x.P.length); if (fala) fala.gente = x.P.map((p) => [p[0], p[1]]); v.push(x); };
  s.onStatus = (st, why) => { lost?.remove(); lost = null; if (st === 'retry') { lost = h('div', { class: 'veu' }, h('div', { class: 'carta v2', style: 'text-align:center' }, h('div', { class: 'loading-spin', style: 'width:40px;height:40px;border:4px solid rgba(19,19,19,.15);border-top-color:#131313;border-radius:50%;margin:0 auto 16px;animation:gira .7s linear infinite' }), h('h2', null, why ? 'Arrumando a casa…' : 'Reconectando…'), h('p', { style: 'margin-top:8px' }, why ?? 'Seu progresso está salvo.'), why ? h('button', { class: 'b min', style: 'margin-top:14px', onclick: click(() => leave()) }, 'Voltar') : null)); ui.append(lost); } else if (st === 'closed') { leave(); toast(why ?? 'Partida encerrada', 4000); } };
  hud = new Hud(v, s, openPanel, pauseMenu, () => leave(), fala); ui.append(hud.el); s.start(); v.start();
  if (fala) { const p = vozPref.get(); if (p.on && p.aceite) void ligaVoz(fala); else if (!p.aceite) toast('Toque no microfone para conversar com quem está no mundo', 4500); }
}
function pauseMenu() {
  const online = S.session?.online; const v = modal('papel', h('div', { class: 'linha', style: 'margin-bottom:16px' }, h('h2', { class: 'sp' }, 'Menu'), h('button', { class: 'redondo', 'aria-label': 'Fechar', onclick: () => v.remove() }, ico('fechar'))),
    online ? h('div', { class: 'carta v2', style: 'margin-bottom:10px;padding:14px 18px;border-radius:24px' }, h('div', { class: 'sub' }, 'Chame a turma com o código'), h('div', { class: 'linha' }, h('div', { class: 'tit sp', style: 'font-size:min(32px,calc((100vw - 207px)*.155));letter-spacing:.05em' }, S.session!.code), h('button', { class: 'b min', onclick: async () => { try { await navigator.clipboard.writeText(S.session!.code); toast('Código copiado'); } catch { toast('Anote o código da tela'); } } }, 'Copiar')), voz ? h('div', { class: 'linha', style: 'margin-top:10px;gap:12px' }, h('div', { class: 'sp', style: 'font-weight:640' }, 'Conversa por voz'), h('button', { class: 'b min', onclick: () => { sound.sfx('click'); v.remove(); if (voz) painelVoz(voz, S.profile?.id ?? '').style.zIndex = '9'; } }, 'Abrir')) : null, h('div', { class: 'linha', style: 'margin-top:8px;gap:12px' }, h('div', { class: 'sp', style: 'font-weight:640' }, 'Quem está aqui'), h('button', { class: 'b min', onclick: () => { sound.sfx('click'); v.remove(); quemEsta(() => (view?.snap?.P ?? []).map((p) => [p[0], p[1], p[8], p[10]])); } }, 'Ver')), bonde.gente.length ? h('div', { class: 'linha', style: 'margin-top:8px;gap:12px' }, h('div', { class: 'sp', style: 'font-weight:640' }, `Seu bonde, ${bonde.gente.length} de 4`), h('button', { class: 'b min', onclick: () => { sound.sfx('click'); v.remove(); telaBonde(); } }, 'Ver')) : null, linhaPaz(() => view?.snap, (c) => S.session?.send(c))) : null,
    h('div', { class: 'lista' }, ([['treco', 'Meu treco', 'treco'], ['atelie', 'Ateliê', 'roupa'], ['oficina', 'Oficina', 'arma'], ['missoes', 'Missões', 'missao'], ['mapa', 'Mapa', 'mapa'], ['amigos', 'Amigos', 'amigos'], ['guia', 'Como jogar', 'ajuda'], ['ajustes', 'Ajustes', 'ajuste']] as [Panel, string, string][]).map(([p, n, i]) => h('button', { onclick: () => { sound.sfx('click'); v.remove(); openPanel(p); } }, ico(i, 2), n))), h('button', { class: 'b cheio', style: 'margin-top:12px', onclick: () => { v.remove(); leave(); } }, 'Sair do mundo', ico('sair'))); v.style.zIndex = '9';
}
function leave(silent = false) { if (!view) return; voz?.fim(); voz = null; view.destroy(); view = null; hud?.destroy(); hud = null; const s = S.session!; s.onStatus = () => {}; s.stop(); S.session = null; stage.hidden = true; ui.querySelectorAll('.veu').forEach((n) => n.remove()); closePanel(true); if (!silent) { if (bonde.gente.length) toast('Seu lugar no bonde fica guardado por 3 minutos', 4000); void loadProfile().then(home, home); } }

// ---------- ciclo de vida ----------
addEventListener('pointerdown', () => sound.unlock(), { passive: true });
document.addEventListener('visibilitychange', () => { sound.suspend(document.hidden); if (!view) return; if (document.hidden) { view.pause(); if (!S.session?.online) S.session?.stop(); } else { view.start(); if (!S.session?.online) S.session?.start(); } });
document.addEventListener('contextmenu', (e) => e.preventDefault()); document.addEventListener('gesturestart', (e) => e.preventDefault());
if (Capacitor.isNativePlatform()) { void StatusBar.hide().catch(() => {}); void Native.addListener('backButton', () => { const m = ui.querySelector('.veu'); if (m) m.remove(); else if (stack.length) closePanel(); else if (view) pauseMenu(); else void Native.minimizeApp(); }); }

async function boot() {
  await Promise.race([document.fonts.load("900 40px 'Archivo Variable'", 'GOROROBA'), new Promise((r) => setTimeout(r, 1800))]);
  if (!DEMO) { api.wake(); const a = await Promise.race([api.resume(), new Promise<null>((r) => setTimeout(() => r(null), 5000))]); if (a) try { await loadProfile(); } catch { /* entra pela tela de login */ } }
  opening(); if (Capacitor.isNativePlatform()) void SplashScreen.hide().catch(() => {});
}
void boot();

// ── PWA Service Worker ──
if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('./sw.js').catch(() => {});
