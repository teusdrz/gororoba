import { sound } from '../audio/audio';
import type { Voz } from '../audio/voz';
import { nivelDe, prestigioDe } from '../core';
import { account, api, type ApiError, type Card, type News, type Prefs } from '../net/api';
import { actor, ask, fmt, h, ico, modal, toast } from './dom';
import { isMobile } from './joystick';
import { emblemaPic, rotuloNivel } from './prestigio';
import { S } from './state';

/**
 * Jogadores, amigos e privacidade. Um lugar só para: avisar que o jogo está aberto, receber recados,
 * abrir o cartão de alguém, denunciar, bloquear e escolher quem chega perto.
 */
interface Porta { entra: (id: string) => void; voz: () => Voz | null }
export const social = { prefs: null as Prefs | null, waiting: 0, porta: null as Porta | null };
const ouvintes = new Set<() => void>();
/** Avisa quando amizade, pedido ou bloqueio muda. Devolve como parar de ouvir. */
export const onSocial = (f: () => void) => { ouvintes.add(f); return () => ouvintes.delete(f); };
const mudou = () => ouvintes.forEach((f) => f());
const click = (f: () => void) => () => { sound.sfx('click'); f(); };

// ---------- jogo aberto e recados ----------
let relogio = 0, voando = false, desde = 0, dono = ''; const lidos = new Set<number>();
/** Liga os avisos da conta que entrou. Pode chamar de novo à vontade. */
export function ligaSocial() {
  const eu = account?.id ?? ''; if (!eu) return; if (eu !== dono) { dono = eu; desde = 0; lidos.clear(); social.waiting = 0; social.prefs = null; }
  if (!relogio && !voando) void bate(); if (!social.prefs) void api.prefs().then((p) => { if (account?.id === eu) social.prefs = p; }).catch(() => { /* servidor antigo ou sem rede: tenta na próxima vez */ });
}
async function bate() {
  clearTimeout(relogio); relogio = 0; if (voando) return; if (!account) { dono = ''; return; } let espera = S.session?.online ? 15000 : 5000;
  if (document.hidden) return; voando = true;
  try { const r = await api.ping(desde); const antes = social.waiting; desde = r.n; social.waiting = r.waiting; r.news.forEach(recado); if (antes !== r.waiting) mudou(); } catch (e) { espera = (e as ApiError).status === 404 ? 60000 : 15000; } finally { voando = false; }
  relogio = window.setTimeout(() => void bate(), espera);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && dono && !relogio) void bate(); });

/** Depois de aceitar, recusar ou bloquear: confere na hora, sem esperar a próxima consulta. */
export const confere = () => { if (dono) void bate(); };

/** Recado de outra pessoa. Chega pela partida e também pela consulta: o número evita mostrar duas vezes. */
export function recado(e: News) {
  if (lidos.has(e.n)) return; lidos.add(e.n); sound.sfx(e.kind === 'amigo' ? 'mission' : 'part'); if (e.kind === 'pedido') social.waiting++;
  // O cartão dessa pessoa já está aberto: ele mesmo mostra a novidade.
  if (aberto?.isConnected && naTela === e.id) { atualiza?.(); mudou(); return; }
  toast(e.kind === 'amigo' ? `${e.username} aceitou. Agora vocês são amigos!` : `${e.username} quer ser seu amigo`, 6000, h('span', { class: 'rosto' }, actor(e.look, 40, 48, { noShadow: true })), ['Ver', () => cartao(e.id)]); mudou();
}

// ---------- cartão do jogador ----------
const DIA = 86400;
/** "entrou hoje", "entrou ontem", "entrou há 5 dias". */
export function quando(s: number) { if (!s) return ''; const d = Math.floor((new Date().setHours(0, 0, 0, 0) / 1000 + DIA - s) / DIA); return d <= 0 ? 'entrou hoje' : d === 1 ? 'entrou ontem' : d < 60 ? `entrou há ${d} dias` : 'faz tempo que não entra'; }
/** Situação em uma frase e a cor da bolinha. */
export function situacao(place: string | undefined, players = 0, seen = 0): [string, string] {
  if (place === 'aqui') return ['Neste mundo com você', '#2fae4e']; if (place === 'mundo') return [`Jogando, ${players} de 12 no mundo`, '#2fae4e']; if (place === 'menu') return ['No menu', '#2b9df0'];
  const q = quando(seen); return place === 'fora' ? [`Fora do jogo${q ? `, ${q}` : ''}`, '#a7a295'] : ['', '#a7a295'];
}
let aberto: HTMLElement | null = null, naTela = '', atualiza: (() => void) | null = null;
/** Abre o cartão de um jogador. Enquanto o servidor responde, mostra o que a tela anterior já sabia. */
export function cartao(id: string, sabe: { username?: string; look?: string; level?: number } = {}) {
  aberto?.remove(); const fecha = () => { v.remove(); if (aberto === v) aberto = null; }; const corpo = h('div', { class: 'cartao' });
  const v = h('div', { class: 'veu baixo', role: 'dialog', 'aria-modal': 'true', 'aria-label': `Cartão de ${sabe.username ?? 'jogador'}`, onclick: (e: MouseEvent) => { if (e.target === v) fecha(); } }, corpo); aberto = v; naTela = id; const larg = Math.min(innerWidth - 20, 420);
  let visto = '';
  const carrega = async () => { try { const c = await api.card(id); if (v.isConnected) desenha(c); } catch (e) { if (!v.isConnected) return; fecha(); toast((e as ApiError).status === 404 && !(e as Error).message.includes('pessoa') ? 'O jogo está se atualizando. Tente em alguns minutos.' : (e as Error).message, 3400); } };
  atualiza = () => void carrega();
  /** Faz o pedido, conta o resultado e mostra o cartão já com a situação nova. */
  const faz = async (q: Promise<{ message?: string } | void>, ok = '', som = 'part') => { corpo.querySelectorAll('button').forEach((b) => { if (!b.classList.contains('xx')) b.disabled = true; }); try { const r = await q; sound.sfx(som); const t = (r && r.message) || ok; if (t) toast(t); } catch (e) { sound.sfx('no'); toast((e as Error).message, 3400); } visto = ''; confere(); await carrega(); mudou(); };
  const palma = (look: string, total: number, cor: string, arma?: string, nivelArma?: number) => h('div', { class: 'palma', style: `background-color:${cor}` }, prestigioDe(total) ? h('div', { class: 'emb' }, emblemaPic(prestigioDe(total), 62)) : null, look ? actor(look, larg, 198, { weapon: arma, nivelArma, prest: prestigioDe(total) }) : null, h('button', { class: 'xx', 'aria-label': 'Fechar', onclick: click(fecha) }, ico('fechar', 3)));
  const desenha = (c: Card) => {
    const k = JSON.stringify(c); if (k === visto) return; visto = k; const [frase, bola] = situacao(c.place, c.players, c.seen), voz = social.porta?.voz() ?? null, mudo = voz?.mudos.has(id);
    const estado = frase || ({ eu: 'Esse é você', amigo: 'Vocês são amigos', enviado: 'Pedido de amizade enviado', recebido: 'Quer ser seu amigo', bloqueado: 'Você bloqueou esta pessoa', '': 'Vocês ainda não são amigos' })[c.tie];
    const bt = (t: string, cls: string, icone: string, f: () => void) => h('button', { class: `b cheio ${cls}`, onclick: click(f) }, ico(icone), t);
    const mini = (t: string, icone: string, f: () => void) => h('button', { onclick: click(f) }, ico(icone, 2.1), t);
    const bloqueia = () => ask(`Bloquear ${c.username}?`, 'Vocês deixam de ser amigos, a voz é cortada e um não entra no mundo do outro. A pessoa não é avisada.', 'Bloquear', () => void faz(api.blockFriend(id), 'Bloqueado', 'click'));
    const principais = c.tie === '' ? [bt('Adicionar amigo', 'manga', 'mais', () => void faz(api.befriend(id)))]
      : c.tie === 'enviado' ? [bt('Cancelar pedido', 'papel', 'fechar', () => void faz(api.removeFriend(id), 'Pedido cancelado', 'click'))]
      : c.tie === 'recebido' ? [bt('Aceitar', 'limao', 'certo', () => void faz(api.acceptFriend(id), 'Amizade feita!', 'mission')), bt('Recusar', 'papel', 'fechar', () => void faz(api.removeFriend(id), 'Pedido recusado', 'click'))]
      : c.tie === 'bloqueado' ? [bt('Desbloquear', 'papel', 'certo', () => void faz(api.unblock(id), 'Desbloqueado', 'click'))]
      : c.tie === 'amigo' && c.place === 'mundo' ? (c.visit ? [bt('Entrar no mundo', 'limao', 'seta', () => { fecha(); social.porta?.entra(id); })] : [h('p', { class: 'recusa' }, c.players >= c.capacity ? 'O mundo está cheio agora.' : 'Não está recebendo visitas agora.')]) : [];
    corpo.replaceChildren(palma(c.look, c.level, c.tie === 'amigo' ? 'var(--manga)' : c.tie === 'bloqueado' ? 'var(--cinza2)' : '#8fd0ff', c.weapon, c.weaponLevel),
      h('div', { class: 'co' }, h('h2', null, c.username), h('div', { class: 'sit', style: `--c:${bola}` }, frase ? h('i') : null, estado),
        h('div', { class: 'nums' }, h('div', null, h('b', null, nivelDe(c.level)), prestigioDe(c.level) ? `nível, prestígio ${prestigioDe(c.level)}` : 'nível'), h('div', null, h('b', null, fmt(c.kills)), 'derrotados'), h('div', null, h('b', null, c.weaponLevel), 'nível da arma')),
        principais.length ? h('div', { class: 'pilha', style: 'gap:8px' }, principais) : null,
        c.tie === 'eu' ? null : h('div', { class: 'minis' }, c.place === 'aqui' && voz ? mini(mudo ? 'Ouvir' : 'Silenciar', mudo ? 'ouvir' : 'semsom', () => { voz.muda(id); visto = ''; desenha(c); }) : null, c.tie === 'amigo' ? mini('Desfazer', 'fechar', () => ask('Desfazer a amizade?', `${c.username} sai da sua lista e você sai da lista dessa pessoa.`, 'Desfazer', () => void faz(api.removeFriend(id), 'Amizade desfeita', 'click'))) : null, c.tie === 'bloqueado' ? null : mini('Bloquear', 'cadeado', bloqueia), mini('Denunciar', 'bandeira', () => denuncia(id, c.username, c.tie === 'bloqueado' ? null : bloqueia)),
          mini('Copiar nome', 'copia', () => void navigator.clipboard.writeText(c.username).then(() => toast('Nome copiado'), () => toast(c.username))))));
  };
  corpo.append(palma(sabe.look ?? '', sabe.level ?? 1, '#8fd0ff'), h('div', { class: 'co' }, h('h2', null, sabe.username ?? ' '), h('div', { class: 'sit' }, sabe.level ? rotuloNivel(sabe.level) : 'Procurando…'), h('div', { class: 'nums' }, h('div'), h('div'), h('div'))));
  document.getElementById('ui')!.append(v); void carrega();
  const pulso = window.setInterval(() => { if (!v.isConnected) clearInterval(pulso); else if (!document.hidden && !corpo.querySelector('button:disabled')) void api.card(id).then((c) => { if (v.isConnected) desenha(c); }).catch(() => { /* na próxima */ }); }, 6000);
}

const MOTIVOS: [string, string][] = [['voz', 'Ofendeu na voz'], ['nome', 'Nome ofensivo'], ['perturba', 'Fica me perturbando'], ['trapaca', 'Trapaça'], ['perigo', 'Algo perigoso ou pedido estranho']];
function denuncia(id: string, nome: string, bloqueia: (() => void) | null) {
  const v = modal('papel', h('h2', null, `Denunciar ${nome}`), h('p', { class: 'sub', style: 'margin:8px 0 14px' }, 'A pessoa não fica sabendo quem denunciou.'), h('div', { class: 'pilha', style: 'gap:8px' }, MOTIVOS.map(([k, t]) => h('button', { class: 'b claro cheio', onclick: click(() => { v.remove(); void api.report(id, k).then((r) => { toast(r.message, 3400); if (k === 'perigo') toast('Se alguém correr perigo, fale com um adulto e ligue 190.', 7000); if (bloqueia) bloqueia(); }).catch((e: Error) => { sound.sfx('no'); toast(e.message, 3400); }); }) }, t)), h('button', { class: 'b cheio papel', onclick: click(() => v.remove()) }, 'Voltar')));
}

/** Quem está no mundo agora. Tocar em alguém abre o cartão. */
export function quemEsta(gente: () => [string, string, number, string][]) {
  const lista = h('div', { class: 'pilha', style: 'gap:8px' }), eu = S.profile?.id ?? ''; let antes = '';
  const v = modal('papel', h('div', { class: 'linha', style: 'margin-bottom:14px' }, h('h2', { class: 'sp' }, 'Quem está aqui'), h('button', { class: 'redondo', 'aria-label': 'Fechar', onclick: click(() => v.remove()) }, ico('fechar'))), lista); v.style.zIndex = '9';
  const desenha = () => { const g = gente().sort((a, b) => Number(b[0] === eu) - Number(a[0] === eu) || a[1].localeCompare(b[1])), k = g.map((q) => q.join()).join(';'); if (k === antes) return; antes = k;
    lista.replaceChildren(...g.map(([id, nome, nivel, look]) => h('button', { class: 'pessoa', disabled: id === eu, onclick: click(() => cartao(id, { username: nome, look, level: nivel })) }, actor(look, 54, 60, { prest: prestigioDe(nivel) }), h('span', { class: 'sp' }, h('b', null, nome), h('i', null, id === eu ? 'Você' : rotuloNivel(nivel))), id === eu ? null : ico('seta'))), g.length < 2 ? h('p', { class: 'sub', style: 'text-align:center' }, 'Só você está neste mundo agora.') : ''); };
  desenha(); const t = window.setInterval(() => { if (!v.isConnected) clearInterval(t); else desenha(); }, 700);
}

// ---------- quem chega perto ----------
/** O corpo da tela "Jogar com amigos": quem fala comigo, quem entra direto, se apareço online e quem bloqueei. */
export function privacidade(): Node[] {
  const caixa = h('div', { class: 'pilha' }, h('p', { class: 'sub' }, 'Carregando…')), bloqueados = h('div'); let ocupado = false;
  const escolhe = async (key: string, value: string) => { if (ocupado) return; ocupado = true; sound.sfx('click'); try { const p = await api.choose(key, value); social.prefs = p; if (p.message) { toast(p.message, 6000); codigo(); } } catch (e) { sound.sfx('no'); toast((e as Error).message, 3600); } ocupado = false; desenha(); };
  const codigo = () => { const i = h('input', { type: 'text', inputmode: 'numeric', maxlength: 6, autocomplete: 'one-time-code', 'aria-label': 'Código do responsável' }), erro = h('div', { class: 'erro', hidden: true }); const v = modal('v2', h('h2', null, 'Código do responsável'), h('p', { style: 'margin:8px 0 4px' }, 'Mandamos um código por e-mail para o seu responsável. Digite aqui para liberar a voz com todos.'), h('form', { onsubmit: (e: Event) => { e.preventDefault(); void api.guardian(i.value.trim()).then((p) => { social.prefs = p; v.remove(); sound.sfx('mission'); toast('Voz liberada para todos'); desenha(); }).catch((x: Error) => { erro.hidden = false; erro.textContent = x.message; sound.sfx('no'); }); } }, h('label', { class: 'campo' }, i), erro, h('div', { class: 'linha', style: 'margin-top:14px' }, h('button', { class: 'b claro sp', type: 'button', onclick: () => v.remove() }, 'Depois'), h('button', { class: 'b sp' }, 'Liberar')))); i.focus(); };
  const opcoes = (titulo: string, texto: string, key: string, atual: string, lista: [string, string][]) => h('div', { class: 'carta v4' }, h('h3', null, titulo), h('p', { class: 'sub', style: 'margin-top:4px' }, texto), h('div', { class: 'escolha', role: 'group', 'aria-label': titulo }, lista.map(([v, n]) => h('button', { 'aria-pressed': String(v === atual), onclick: () => { if (v !== atual) void escolhe(key, v); } }, n))));
  const desenha = () => { const p = social.prefs; if (!p) return; caixa.replaceChildren(
    opcoes('Quem pode falar comigo', p.voice === 'todos' ? 'Todos no mundo ouvem você, e você ouve todos.' : p.voice === 'amigos' ? 'Só amigos ouvem você, e você só ouve amigos.' : 'Ninguém ouve você, e você não ouve ninguém.', 'voz', p.voice, [['todos', 'Todos'], ['amigos', 'Amigos'], ['ninguem', 'Ninguém']]),
    opcoes('Quem entra direto no meu mundo', p.visit === 'amigos' ? 'Amigos entram com um toque. Os outros precisam do código.' : 'Todos precisam do código, até os amigos.', 'entrar', p.visit, [['amigos', 'Amigos'], ['ninguem', 'Ninguém']]),
    h('div', { class: 'carta v4 linha' }, h('div', { class: 'sp' }, h('h3', null, 'Mostrar que estou online'), h('p', { class: 'sub', style: 'margin-top:4px' }, 'Só os seus amigos veem isso.')), h('button', { class: 'chave', role: 'switch', 'aria-checked': String(p.online), 'aria-label': 'Mostrar que estou online', onclick: () => void escolhe('online', p.online ? 'nao' : 'sim') })),
    p.guarded ? h('p', { class: 'sub' }, 'Conta de 12 a 17 anos: para falar com todos, o seu responsável confirma pelo e-mail.') : ''); };
  const lista = async () => { try { const l = await api.blocked(); bloqueados.replaceChildren(...(l.length ? [h('h3', { style: 'margin:18px 2px 8px' }, `Bloqueados (${l.length})`), h('div', { class: 'pilha', style: 'gap:8px' }, l.map((q) => h('button', { class: 'pessoa', onclick: click(() => cartao(q.id, q)) }, actor(q.look, 54, 60), h('span', { class: 'sp' }, h('b', null, q.username), h('i', null, 'Bloqueado')), ico('seta'))))] : [])); } catch { /* a lista só some; os ajustes continuam */ } };
  const carrega = async () => { try { social.prefs = await api.prefs(); desenha(); void lista(); } catch (e) { const velho = (e as ApiError).status === 404; caixa.replaceChildren(h('div', { class: 'carta v2' }, h('p', null, velho ? 'O jogo está se atualizando. Tente em alguns minutos.' : (e as Error).message), h('button', { class: 'b min', style: 'margin-top:10px', onclick: click(() => void carrega()) }, 'Tentar de novo'))); } };
  const para = onSocial(() => { if (caixa.isConnected) void lista(); else para(); }); desenha(); void carrega(); return [caixa, bloqueados];
}
/** Uma vez só por aparelho: como abrir o cartão de quem está no mesmo mundo. Espera a tela ficar livre de outros avisos. */
let ensinando = false, juntos = 0; const DICA = 'gororoba.dica.cartao';
export function dicaCartao(gente: number) {
  juntos = gente; if (ensinando || gente < 2) return; ensinando = true; try { if (localStorage.getItem(DICA)) return; } catch { return; }
  const mostra = () => { if (!S.session?.online || juntos < 2) { ensinando = false; return; } if (document.hidden || document.querySelector('.brinde,.fala,.veu,.podio,.tela')) { setTimeout(mostra, 4000); return; }
    localStorage.setItem(DICA, '1'); toast(isMobile() ? 'Segure o dedo em alguém para ver o cartão dessa pessoa' : 'Clique com o botão direito em alguém para ver o cartão dessa pessoa', 6000); };
  setTimeout(mostra, 9000);
}
/** Quem ouve o seu microfone, conforme a sua escolha. */
export const quemOuve = () => ({ todos: 'Todos neste mundo ouvem você', amigos: 'Só seus amigos neste mundo ouvem você', ninguem: 'Ninguém ouve você' })[social.prefs?.voice ?? 'todos'];
