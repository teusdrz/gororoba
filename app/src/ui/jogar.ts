import { begin, INK, type Ctx } from '../art/pen';
import { cuidaPecas, sombra, vive } from '../art/vila';
import { sound } from '../audio/audio';
import { city } from '../core';
import { EVENTOS } from '../game/eventos';
import { api, ApiError, type Ticket } from '../net/api';
import { animate, h, ico, jogoPic, modal, sheet, toast } from './dom';

/** Tudo que acontece depois do botão JOGAR: mundo aberto, criar sala e as salas de dinâmicas. */
export interface Portas { entra: (t: Promise<Ticket>) => void; abertas: () => void; casa: () => void; mostra: (el: HTMLElement) => void }
const click = (f: () => void) => () => { sound.sfx('click'); f(); };

// ---------- quadros desenhados ----------
type Peca = [peca: string, x: number, y: number, s: number];
/** Cenário de cada escolha, montado com as peças do próprio mapa: largura 480, altura 190, chão na altura 150. */
const CENA: Record<string, { ceu: [string, string]; chao: [string, string]; pecas: Peca[]; agua?: [string, string, number, number, number, number] }> = {
  mundo: { ceu: ['#8fd8ff', '#e9f8ff'], chao: ['#a9d25c', '#86b64a'], pecas: [['brocolis1', 52, 128, 0.42], ['couveflor1', 428, 126, 0.42], ['panelao', 240, 146, 0.22], ['brocolis2', 120, 150, 0.4], ['gemona', 372, 152, 0.4], ['aspargo1', 16, 170, 0.5], ['aspargo2', 458, 172, 0.5]] },
  pescaria: { ceu: ['#9be4e8', '#f2fbe6'], chao: ['#a5dc8e', '#6cba84'], agua: ['#2bb0bd', '#7fe0d8', 250, 168, 210, 34], pecas: [['14_chorao', 50, 128, 0.42], ['14c_iscas', 138, 132, 0.25], ['14_chorao', 440, 126, 0.4], ['14g_trofeu', 262, 150, 0.28], ['14_canoa', 372, 174, 0.44], ['14_folhao', 150, 180, 0.42], ['14_sapo', 200, 182, 0.42], ['14_junco', 24, 184, 0.44], ['14_junco', 458, 186, 0.44]] },
  ladrao: { ceu: ['#2c2352', '#6a56a2'], chao: ['#5f5a86', '#453f6c'], pecas: [['15c_cofre', 74, 128, 0.25], ['15g_banco', 240, 134, 0.3], ['15c_delegacia', 410, 128, 0.25], ['15_poste', 150, 152, 0.5], ['15_poste', 334, 152, 0.5], ['15_viatura', 400, 180, 0.34], ['13_lar_b', 262, 184, 0.36], ['15_sacos', 166, 180, 0.38], ['15_latao', 60, 180, 0.38]] },
  tesouro: { ceu: ['#ffcf8a', '#fff1cf'], chao: ['#fbe2a2', '#efc87e'], agua: ['#8a4fc4', '#b98ae6', 240, 118, 260, 12], pecas: [['16g_galeao', 92, 136, 0.25], ['16g_caveira', 262, 138, 0.28], ['16_palmeira', 396, 142, 0.4], ['16_palmeira', 448, 160, 0.44], ['16g_totem', 346, 158, 0.2], ['13_bauzinho', 192, 180, 0.48], ['16_tocha', 150, 164, 0.42], ['16_ossada', 44, 182, 0.4], ['16_papagaio', 304, 184, 0.42]] },
};
/** Quadro vivo de um lugar: as mesmas peças do mapa, com vento, água e luz. */
function quadro(k: string, L = 480, A = 190) {
  const { cv, c } = sheet(L, A), q = CENA[k], e = c.canvas.width / L; cv.className = 'vista'; cv.style.width = cv.style.height = '';
  const solta = cuidaPecas(q.pecas.map((p) => p[0])), olha = setInterval(() => { if (cv.isConnected) return; clearInterval(olha); solta(); }, 4000); animate(cv, (t) => { c.setTransform(e, 0, 0, e, 0, 0); pinta(c, q, L, A, t); }); return cv;
}
function pinta(c: Ctx, q: (typeof CENA)[string], L: number, A: number, t: number) {
  const g = (a: string, b: string, y1: number, y2: number) => { const d = c.createLinearGradient(0, y1, 0, y2); d.addColorStop(0, a); d.addColorStop(1, b); return d; }; c.clearRect(0, 0, L, A); c.fillStyle = g(q.ceu[0], q.ceu[1], 0, 118); c.fillRect(0, 0, L, A);
  const noite = q.ceu[0] === '#2c2352'; if (noite) for (let i = 0; i < 26; i++) { c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + i * 1.7)); c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc((i * 97) % L, (i * 41) % 84, 1.2 + (i % 3) * 0.5, 0, 7); c.fill(); } else for (let i = 0; i < 3; i++) { const x = ((i * 190 + t * 7) % (L + 160)) - 80; c.globalAlpha = 0.85; c.fillStyle = '#ffffff'; for (const [ox, oy, r] of [[0, 0, 15], [17, 4, 11], [-16, 5, 10]]) { c.beginPath(); c.ellipse(x + ox, 26 + i * 15 + oy, r * 1.3, r * 0.7, 0, 0, 7); c.fill(); } } c.globalAlpha = 1;
  c.beginPath(); c.moveTo(0, 124); for (let x = 0; x <= L; x += 24) c.lineTo(x, 117 + Math.sin(x * 0.021 + 1) * 6); c.lineTo(L, A); c.lineTo(0, A); c.closePath(); c.fillStyle = g(q.chao[0], q.chao[1], 112, A); c.fill(); c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke();
  if (q.agua) { const [cor, claro, x, y, rx, ry] = q.agua; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = cor; c.fill(); c.lineWidth = 2.6; c.stroke(); c.strokeStyle = claro; c.lineWidth = 2.4; for (let i = 0; i < 7; i++) { const a = x - rx * 0.8 + (i / 6) * rx * 1.6 + Math.sin(t + i) * 5, b = y - ry * 0.3 + ((i * 7) % 5) * ry * 0.16; c.beginPath(); c.moveTo(a - 12, b); c.quadraticCurveTo(a, b - 4, a + 12, b); c.stroke(); } }
  begin(c); for (const [k, x, y, s] of q.pecas) { if (!/folhao|canoa|sapo/.test(k)) sombra(c, x, y, 150 * s, 0.3); vive(c, k, x, y + (/canoa|folhao|sapo/.test(k) ? Math.sin(t * 1.5 + x) * 2 : 0), s, t); }
  if (noite) { c.globalAlpha = 0.16; c.fillStyle = '#1c1440'; c.fillRect(0, 0, L, A); c.globalAlpha = 1; }
}

// ---------- para onde vamos ----------
export function menuJogar(p: Portas) {
  const code = h('input', { type: 'text', maxlength: 5, placeholder: 'CÓDIGO', autocapitalize: 'characters', autocomplete: 'off', 'aria-label': 'Código da sala', style: 'text-transform:uppercase;text-align:center;letter-spacing:.14em;font-weight:760;background:#fff' });
  const rumo = (cena: string, titulo: string, texto: string, go: () => void) => h('button', { class: 'rumo', onclick: click(() => { v.remove(); go(); }) }, quadro(cena), h('div', { class: 'linha' }, h('div', { class: 'sp' }, h('h3', null, titulo), h('div', { class: 'sub' }, texto)), h('span', { class: 'redondo preto' }, ico('seta'))));
  const v = modal('papel jogar', h('div', { class: 'linha', style: 'margin-bottom:14px' }, h('h2', { class: 'sp' }, 'Onde vamos?'), h('button', { class: 'redondo', 'aria-label': 'Fechar', onclick: click(() => v.remove()) }, ico('fechar'))), h('div', { class: 'pilha' },
    rumo('mundo', 'Mundo aberto', 'A cidade inteira, com zumbis, chefões e missões.', () => p.entra(api.quick())),
    rumo('pescaria', 'Salas de dinâmicas', 'Pescaria, pega-ladrão e tesouro, cada um no seu mapa.', () => salasDeDinamicas(p)),
    h('button', { class: 'rumo so', onclick: click(() => { v.remove(); criarSala(p); }) }, h('div', { class: 'linha' }, h('span', { class: 'redondo', style: 'background:var(--manga)' }, ico('casa')), h('div', { class: 'sp' }, h('h3', null, 'Criar sala'), h('div', { class: 'sub' }, 'Um mundo aberto seu: só amigos ou todo mundo.')), h('span', { class: 'redondo preto' }, ico('seta')))),
    h('form', { class: 'linha codigo', onsubmit: (e: Event) => { e.preventDefault(); const c = code.value.trim().toUpperCase(); if (c.length === 5) { v.remove(); p.entra(api.join(c)); } else toast('O código tem 5 letras ou números'); } }, h('label', { class: 'campo sp', style: 'margin:0' }, code), h('button', { class: 'b' }, 'Entrar')),
    h('button', { class: 'link', style: 'justify-self:center;margin-top:-2px', onclick: click(() => { v.remove(); p.abertas(); }) }, 'Ver salas abertas')));
}

/** Sala nova do mundo aberto: a pessoa escolhe quem pode entrar. */
export function criarSala(p: Portas) {
  let todos = false; const nome = h('input', { id: 'nome-sala', type: 'text', maxlength: 32, placeholder: 'Ex.: Amigos do bairro', autocomplete: 'off' }), campo = h('div', { class: 'campo', hidden: true, style: 'margin-top:12px' }, h('label', { for: 'nome-sala', class: 'sub' }, 'Nome da sala (3 a 32 letras)'), nome);
  const op = (t: boolean, icone: string, titulo: string, texto: string) => h('button', { type: 'button', class: 'qual', 'aria-pressed': String(t === todos), onclick: () => { sound.sfx('tap'); todos = t; ops.forEach((b, i) => b.setAttribute('aria-pressed', String((i === 1) === todos))); campo.hidden = !todos; if (todos) nome.focus(); } }, ico(icone), h('b', null, titulo), h('span', { class: 'sub' }, texto));
  const ops = [op(false, 'amigos', 'Só amigos', 'Entra quem é seu amigo ou tem o código.'), op(true, 'mapa', 'Todo mundo', 'Aparece na lista de salas abertas.')];
  const v = modal('papel', h('div', { class: 'linha', style: 'margin-bottom:16px' }, h('h2', { class: 'sp' }, 'Criar sala'), h('button', { class: 'redondo', 'aria-label': 'Fechar', onclick: click(() => v.remove()) }, ico('fechar'))),
    h('form', { onsubmit: (e: Event) => { e.preventDefault(); const n = nome.value.trim(); if (todos && n.length < 3) { toast('O nome precisa ter pelo menos 3 letras'); nome.focus(); return; } v.remove(); p.entra(todos ? api.room('public', n) : api.room('private')); } }, h('div', { class: 'quens' }, ops), campo, h('button', { class: 'b cheio', style: 'margin-top:16px' }, 'Criar e entrar', ico('seta'))));
}

// ---------- salas de dinâmicas ----------
const RESUMO: Record<string, string> = { pescaria: 'Um lago só para pescar. Ache o cardume, puxe na hora certa e espere o peixe dourado.', ladrao: 'Madrugada no quarteirão do banco. Cerque os larápios antes que pulem no bueiro.', tesouro: 'Ilha de areia doce com baús enterrados. Siga o quente e frio e cave primeiro.' };
export function salasDeDinamicas(p: Portas) {
  const gente = new Map<string, HTMLElement>(), botoes: HTMLButtonElement[] = [], aviso = h('p', { class: 'carta v2', hidden: true, style: 'padding:14px 18px;font-weight:620' });
  const carta = (s: (typeof city.salas)[number]) => {
    const n = h('span', { class: 'chip jogando' }, 'Abrindo…'), vai = (modo: 'public' | 'private') => click(() => p.entra(api.hall(s.tipo, modo))); gente.set(s.tipo, n);
    const jogar = h('button', { class: 'b', onclick: vai('public') }, 'Jogar', ico('seta')), so = h('button', { class: 'b claro', onclick: vai('private') }, ico('amigos'), 'Só amigos'); botoes.push(jogar, so);
    return h('article', { class: 'sala', style: `--cor:${EVENTOS[s.tipo].cor}` }, h('div', { class: 'capa' }, quadro(s.tipo), n), h('div', { class: 'pe' }, h('div', { class: 'linha' }, jogoPic(s.tipo, 46), h('div', { class: 'sp' }, h('small', null, EVENTOS[s.tipo].nome), h('h3', null, s.nome))), h('p', null, RESUMO[s.tipo]), h('div', { class: 'par' }, jogar, so)));
  };
  const breve = Object.keys(EVENTOS).filter((k) => !city.salas.some((s) => s.tipo === k));
  const el = h('section', { class: 'tela enter', style: '--fundo-topo:var(--ceu);background-color:var(--ceu)' }, h('div', { class: 'meio salas' }, h('header', { class: 'topo' }, h('button', { class: 'redondo', 'aria-label': 'Voltar', onclick: click(() => p.casa()) }, ico('voltar')), h('span', { style: 'width:48px' })), h('h2', { class: 'grande' }, 'Salas de dinâmicas'),
    h('p', { class: 'abre' }, 'Escolha uma e jogue rodada atrás de rodada. Todas dão pontos de nível, moedas e peças.'), aviso, h('div', { class: 'grade' }, city.salas.map(carta)),
    h('h3', { style: 'margin:22px 2px 10px' }, 'Em breve'), h('div', { class: 'breve' }, breve.map((k) => h('div', null, jogoPic(k, 54), h('span', null, EVENTOS[k].nome))))));
  // O servidor sobe uns minutos depois do site: enquanto ele não conhece as salas, a tela avisa em vez de dar erro.
  const conta = async () => { try { const { halls } = await api.halls(); aviso.hidden = true; for (const b of botoes) b.disabled = false; for (const q of halls) { const n = gente.get(q.type); if (n) { n.textContent = q.players === 0 ? 'Seja o primeiro' : q.players === 1 ? '1 jogando' : `${q.players} jogando`; n.classList.toggle('vivo', q.players > 0); } } }
    catch (e) { const velho = e instanceof ApiError && (e.status === 404 || e.status === 405); aviso.hidden = false; aviso.textContent = velho ? 'As salas estão abrindo agora mesmo. Volte daqui a uns minutinhos.' : (e as Error).message; for (const b of botoes) b.disabled = velho; gente.forEach((n) => { n.textContent = velho ? 'Abrindo…' : 'Sem notícia'; n.classList.remove('vivo'); }); } };
  p.mostra(el); void conta(); const relogio = setInterval(() => { if (!el.isConnected) { clearInterval(relogio); return; } if (!document.hidden) void conta(); }, 8000);
}
