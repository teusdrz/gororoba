import { sound } from '../audio/audio';
import type { Voz } from '../audio/voz';
import { nivelDe, prestigioDe } from '../core';
import { account, api, type ApiError, type Card, type Invite, type News, type Prefs, type Ticket } from '../net/api';
import { actor, ask, dispensavel, fmt, h, ico, modal, toast } from './dom';
import { isMobile } from './joystick';
import { emblemaPic, rotuloNivel } from './prestigio';
import { S } from './state';

/**
 * Jogadores, amigos e privacidade. Um lugar só para: avisar que o jogo está aberto, receber recados,
 * abrir o cartão de alguém, denunciar, bloquear e escolher quem chega perto.
 */
interface Porta { entra: (id: string) => void; vai: (t: Promise<Ticket>) => void; voz: () => Voz | null; /** Caído, em duelo, no pódio ou com um chamado na frente: o convite espera. */ ocupado: () => boolean; /** Como desafiar esta pessoa agora. Nulo se ela não é amiga ou não está neste mundo. */ duelo: (id: string) => (() => void) | null; /** Toca aqui e Seguir, nas mesmas condições. */ junto: (id: string) => ((c: 'toca' | 'segue') => void) | null }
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
  const eu = account?.id ?? ''; if (!eu) return; if (eu !== dono) { dono = eu; desde = 0; lidos.clear(); chamados.clear(); social.waiting = 0; social.prefs = null; }
  if (!relogio && !voando) void bate(); if (!social.prefs) void api.prefs().then((p) => { if (account?.id === eu) social.prefs = p; }).catch(() => { /* servidor antigo ou sem rede: tenta na próxima vez */ });
}
async function bate() {
  clearTimeout(relogio); relogio = 0; if (voando) return; if (!account) { dono = ''; return; } let espera = S.session?.online ? 15000 : 5000;
  if (document.hidden) return; voando = true;
  try { const r = await api.ping(desde); const antes = social.waiting; desde = r.n; social.waiting = r.waiting; r.news.forEach(recado); mostraConvite(r.invite ?? null); if (antes !== r.waiting) mudou(); } catch (e) { espera = (e as ApiError).status === 404 ? 60000 : 15000; } finally { voando = false; }
  relogio = window.setTimeout(() => void bate(), espera);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && dono && !relogio) void bate(); });

/** Depois de aceitar, recusar ou bloquear: confere na hora, sem esperar a próxima consulta. */
export const confere = () => { if (dono) void bate(); };

/** Recado de outra pessoa. Chega pela partida e também pela consulta: o número evita mostrar duas vezes. */
export function recado(e: News) {
  if (lidos.has(e.n) || !['pedido', 'amigo', 'nao', 'cheio'].includes(e.kind)) return; lidos.add(e.n); const rosto = () => h('span', { class: 'rosto' }, actor(e.look, 40, 48, { noShadow: true }));
  if (e.kind === 'nao' || e.kind === 'cheio') {
    chamados.delete(e.id); sound.sfx('no'); if (e.kind === 'nao') toast(`${e.username} não pode agora`, 3600, rosto()); else toast(`O mundo encheu antes de ${e.username} entrar`, 9000, rosto(), ['Abrir outro', () => void chama(e.id, 'chama', true)]);
    if (naTela === e.id) atualiza?.(); mudou(); return;
  }
  sound.sfx(e.kind === 'amigo' ? 'mission' : 'part'); if (e.kind === 'pedido') social.waiting++;
  // O cartão dessa pessoa já está aberto: ele mesmo mostra a novidade.
  if (aberto?.isConnected && naTela === e.id) { atualiza?.(); mudou(); return; }
  toast(e.kind === 'amigo' ? `${e.username} aceitou. Agora vocês são amigos!` : `${e.username} quer ser seu amigo`, 6000, rosto(), ['Ver', () => cartao(e.id)]); mudou();
}

// ---------- convites ----------
/** Quem eu chamei e até quando o convite vale. */
const chamados = new Map<string, number>();
export const chamando = (id: string) => (chamados.get(id) ?? 0) > performance.now();
/** Chama alguém para o meu mundo, pede para entrar no mundo da pessoa ou chama para o bonde. Sem mundo aberto, o servidor abre um e eu entro nele. */
export async function chama(id: string, como: 'chama' | 'pede' | 'bonde' = 'chama', novo = false) {
  try {
    const r = como === 'pede' ? await api.ask(id) : como === 'bonde' ? await api.squad(id) : await api.call(id, novo);
    if (r.full) { ask('Seu mundo está cheio', 'Já são 12 pessoas. Quer abrir um mundo novo só para vocês?', 'Abrir', () => void chama(id, 'chama', true)); return; }
    chamados.set(id, performance.now() + 60000); sound.sfx('part'); if (r.ticket) { aberto?.remove(); aberto = null; social.porta?.vai(Promise.resolve(r.ticket)); } if (!aberto?.isConnected || naTela !== id) toast(r.message, 3000);
  } catch (e) { sound.sfx('no'); toast((e as ApiError).status === 404 && !(e as Error).message.includes('está') && !(e as Error).message.includes('existe') ? 'O jogo está se atualizando. Tente em alguns minutos.' : (e as Error).message, 3600); }
  if (naTela === id) atualiza?.(); mudou();
}
let barra: { n: number; el: HTMLElement } | null = null, vez: { i: Invite; ate: number } | null = null, espia = 0; const respondidos = new Set<number>();
/** Convite que chegou, pela partida ou pela consulta. Vazio: o que estava na tela deixou de valer. */
export function mostraConvite(i: Invite | null) {
  if (i && respondidos.has(i.n)) i = null; vez = i ? { i, ate: performance.now() + i.left } : null; if (barra && barra.n !== i?.n) { barra.el.remove(); barra = null; } poeConvite();
}
function poeConvite() {
  clearTimeout(espia); if (!vez || barra) return; const { i, ate } = vez, falta = ate - performance.now(); if (falta < 1500) { vez = null; return; }
  if (document.hidden || social.porta?.ocupado()) { espia = window.setTimeout(poeConvite, 600); return; }
  const responde = (aceita: boolean) => { respondidos.add(i.n); vez = null; if (barra?.n === i.n) barra = null; el.remove(); clearTimeout(fim); void respondeConvite(i, aceita); };
  const no12 = `Tem ${i.players} de 12 pessoas no mundo.`, [titulo, texto, sim, icone, nao] = ({ chama: [`${i.username} está chamando`, no12, 'Entrar', 'seta', 'Agora não'], pede: [`${i.username} quer entrar aqui`, 'Você deixa entrar no seu mundo?', 'Deixar', 'certo', 'Agora não'], abre: [`${i.username} deixou você entrar`, no12, 'Entrar', 'seta', 'Agora não'],
    bonde: [`${i.username} chama você pro bonde`, i.players > 1 ? `Já são ${i.players} de 4. Quem é do bonde não se machuca.` : 'Vocês jogam juntos e um não machuca o outro.', 'Entrar', 'bonde', 'Agora não'], junto: [`${i.username} foi para outro mundo`, `Tem ${i.players} de 12 pessoas lá. Ir junto?`, 'Ir junto', 'paraquedas', 'Ficar aqui'] } as Record<Invite['kind'], string[]>)[i.kind];
  const el = h('div', { class: 'convite', role: 'alertdialog', 'aria-label': `Convite de ${i.username}` }, h('div', { class: 'cara' }, actor(i.look, 72, 86, { noShadow: true })),
    h('div', { class: 'diz' }, h('b', null, titulo), h('p', null, texto)),
    h('div', { class: 'par2' }, h('button', { class: 'b', onclick: click(() => responde(true)) }, sim, ico(icone)), h('button', { class: 'b papel', onclick: click(() => responde(false)) }, nao)),
    h('div', { class: 'tempo' }, h('i', { style: `--de:${Math.min(1, falta / 60000)};--dura:${falta}ms` })));
  el.append(dispensavel(el, () => responde(false))); const fim = window.setTimeout(() => { el.remove(); if (barra?.n === i.n) barra = null; }, falta); barra = { n: i.n, el }; sound.sfx('mission'); document.getElementById('ui')!.append(el);
}
async function respondeConvite(i: Invite, sim: boolean) {
  if (!sim) { void api.answer(i.n, false).catch(() => { /* vence sozinho em um minuto */ }); return; }
  if (i.kind === 'pede' || i.kind === 'bonde') { try { toast((await api.answer(i.n, true)).message, 3000); } catch (e) { sound.sfx('no'); toast((e as Error).message, 3600); } return; }
  // Internet ruim: tenta de novo sozinho. Se não der, a pessoa continua onde estava.
  const tenta = async (): Promise<Ticket> => { for (let k = 0; ; k++) try { return (await api.answer(i.n, true)).ticket!; } catch (e) { if ((e as ApiError).status !== 0 || k >= 3) throw e; await new Promise((r) => setTimeout(r, 1200 * (k + 1))); } };
  aberto?.remove(); aberto = null; social.porta?.vai(tenta());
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
  /** Botão de chamar. Com convite em aberto ou espera, conta o tempo e volta sozinho. */
  const chamar = (c: Card, texto: string, cls: string, como: 'chama' | 'pede' | 'bonde' = 'chama') => {
    const desenho = como === 'bonde' ? 'bonde' : como === 'pede' ? 'casa' : 'paraquedas';
    const abre = c.open ?? 0, espera = c.wait ?? 0; if (!abre && !espera) return h('button', { class: `b cheio ${cls}`, onclick: click(() => { corpo.querySelectorAll<HTMLButtonElement>('.pilha .b').forEach((b) => { b.disabled = true; }); void chama(id, como).then(() => { visto = ''; void carrega(); }); }) }, ico(desenho), texto);
    const ate = performance.now() + (abre || espera) * 1000, t = h('span'); const b = h('button', { class: 'b cheio papel', 'aria-disabled': 'true' }, ico(desenho), t);
    const conta = () => { const s = Math.ceil((ate - performance.now()) / 1000); if (s <= 0) { clearInterval(r); visto = ''; if (v.isConnected) void carrega(); return; } t.textContent = abre ? `Chamando… ${s} s` : `Chame de novo em ${s > 90 ? `${Math.ceil(s / 60)} min` : `${s} s`}`; if (!b.isConnected && s < (abre || espera) - 1) clearInterval(r); }; const r = window.setInterval(conta, 1000); conta(); return b;
  };
  const desenha = (c: Card) => {
    const k = JSON.stringify({ ...c, open: !!c.open, wait: !!c.wait }); if (k === visto) return; visto = k; const [frase, bola] = situacao(c.place, c.players, c.seen), voz = social.porta?.voz() ?? null, mudo = voz?.mudos.has(id);
    const estado = frase || ({ eu: 'Esse é você', amigo: 'Vocês são amigos', enviado: 'Pedido de amizade enviado', recebido: 'Quer ser seu amigo', bloqueado: 'Você bloqueou esta pessoa', '': 'Vocês ainda não são amigos' })[c.tie];
    const bt = (t: string, cls: string, icone: string, f: () => void) => h('button', { class: `b cheio ${cls}`, onclick: click(f) }, ico(icone), t);
    const mini = (t: string, icone: string, f: () => void) => h('button', { onclick: click(f) }, ico(icone, 2.1), t);
    const bloqueia = () => ask(`Bloquear ${c.username}?`, 'Vocês deixam de ser amigos, a voz é cortada e um não entra no mundo do outro. A pessoa não é avisada.', 'Bloquear', () => void faz(api.blockFriend(id), 'Bloqueado', 'click'));
    // Desconhecido só tem o botão se a pessoa aceita convite de todos.
    const jogar = c.call && c.tie !== 'amigo' ? [chamar(c, 'Chamar para jogar', 'papel')] : [];
    // No mesmo mundo: bonde e duelo. Em outro mundo, quem é do bonde pode ir até lá.
    const juntos = c.tie === 'bloqueado' ? [] : [c.squad === 'chama' ? chamar(c, 'Chamar pro bonde', c.tie === 'amigo' ? 'limao' : 'papel', 'bonde') : null, c.go && !(c.tie === 'amigo' && c.place === 'mundo' && c.visit) ? bt('Ir até o mundo do bonde', 'limao', 'paraquedas', () => { fecha(); social.porta?.entra(id); }) : null,
      c.place === 'aqui' && social.porta?.duelo(id) ? bt('Chamar para um duelo', 'manga', 'duelo', () => { const vai = social.porta?.duelo(id); fecha(); document.querySelectorAll('.veu').forEach((q) => q.remove()); vai?.(); }) : null];
    const ao = c.place === 'aqui' && c.tie !== 'bloqueado' && social.porta?.junto(id) ? h('div', { class: 'par3' }, ([['Toca aqui', 'toca'], ['Seguir', 'segue']] as const).map(([t, k]) => bt(t, 'papel', k, () => { const vai = social.porta?.junto(id); fecha(); document.querySelectorAll('.veu').forEach((q) => q.remove()); vai?.(k); }))) : null;
    const principais: (HTMLElement | null)[] = c.tie === '' ? [bt('Adicionar amigo', 'manga', 'mais', () => void faz(api.befriend(id))), ...jogar]
      : c.tie === 'enviado' ? [bt('Cancelar pedido', 'papel', 'fechar', () => void faz(api.removeFriend(id), 'Pedido cancelado', 'click')), ...jogar]
      : c.tie === 'recebido' ? [bt('Aceitar', 'limao', 'certo', () => void faz(api.acceptFriend(id), 'Amizade feita!', 'mission')), bt('Recusar', 'papel', 'fechar', () => void faz(api.removeFriend(id), 'Pedido recusado', 'click'))]
      : c.tie === 'bloqueado' ? [bt('Desbloquear', 'papel', 'certo', () => void faz(api.unblock(id), 'Desbloqueado', 'click'))]
      : c.tie === 'amigo' && c.place !== 'aqui' ? [c.place !== 'mundo' ? null : c.visit ? bt('Entrar no mundo', 'limao', 'seta', () => { fecha(); social.porta?.entra(id); }) : c.players >= c.capacity ? h('p', { class: 'recusa' }, 'O mundo está cheio agora.') : c.ask && !c.open && !c.wait ? chamar(c, 'Pedir para entrar', 'limao', 'pede') : c.ask || c.open || c.wait ? null : h('p', { class: 'recusa' }, 'Não está recebendo visitas agora.'),
        c.call ? chamar(c, 'Chamar para o meu mundo', 'manga') : null] : [];
    principais.push(...juntos, ao);
    corpo.replaceChildren(palma(c.look, c.level, c.tie === 'amigo' ? 'var(--manga)' : c.tie === 'bloqueado' ? 'var(--cinza2)' : '#8fd0ff', c.weapon, c.weaponLevel),
      h('div', { class: 'co' }, h('h2', null, c.username), h('div', { class: 'sit', style: `--c:${bola}` }, frase ? h('i') : null, estado),
        h('div', { class: 'nums' }, h('div', null, h('b', null, nivelDe(c.level)), prestigioDe(c.level) ? `nível, prestígio ${prestigioDe(c.level)}` : 'nível'), h('div', null, h('b', null, fmt(c.kills)), 'derrotados'), h('div', null, h('b', null, c.weaponLevel), 'nível da arma')),
        principais.some(Boolean) ? h('div', { class: 'pilha', style: 'gap:8px' }, principais) : null,
        c.tie === 'eu' ? null : h('div', { class: 'minis' }, c.place === 'aqui' && voz ? mini(mudo ? 'Ouvir' : 'Silenciar', mudo ? 'ouvir' : 'semsom', () => { voz.muda(id); visto = ''; desenha(c); }) : null, c.tie === 'amigo' ? mini('Desfazer', 'fechar', () => ask('Desfazer a amizade?', `${c.username} sai da sua lista e você sai da lista dessa pessoa.`, 'Desfazer', () => void faz(api.removeFriend(id), 'Amizade desfeita', 'click'))) : null, c.squad === 'lider' ? mini('Tirar do bonde', 'bonde', () => ask(`Tirar ${c.username} do bonde?`, 'Você pode chamar essa pessoa de novo depois.', 'Tirar', () => void faz(api.expel(id), `${c.username} saiu do bonde`, 'click'))) : null, c.tie === 'bloqueado' ? null : mini('Bloquear', 'cadeado', bloqueia), mini('Denunciar', 'bandeira', () => denuncia(id, c.username, c.tie === 'bloqueado' ? null : bloqueia)),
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
  const escolhe = async (key: string, value: string) => { if (ocupado) return; ocupado = true; sound.sfx('click'); try { const p = await api.choose(key, value); social.prefs = p; if (p.message) { toast(p.message, 6000); codigo(key === 'voz' ? 'Voz' : 'Convite'); } } catch (e) { sound.sfx('no'); toast((e as Error).message, 3600); } ocupado = false; desenha(); };
  const codigo = (o: string) => { const i = h('input', { type: 'text', inputmode: 'numeric', maxlength: 6, autocomplete: 'one-time-code', 'aria-label': 'Código do responsável' }), erro = h('div', { class: 'erro', hidden: true }); const v = modal('v2', h('h2', null, 'Código do responsável'), h('p', { style: 'margin:8px 0 4px' }, 'Mandamos um código por e-mail para o seu responsável. Digite aqui para liberar.'), h('form', { onsubmit: (e: Event) => { e.preventDefault(); void api.guardian(i.value.trim()).then((p) => { social.prefs = p; v.remove(); sound.sfx('mission'); toast(`${o} liberado para todos`); desenha(); }).catch((x: Error) => { erro.hidden = false; erro.textContent = x.message; sound.sfx('no'); }); } }, h('label', { class: 'campo' }, i), erro, h('div', { class: 'linha', style: 'margin-top:14px' }, h('button', { class: 'b claro sp', type: 'button', onclick: () => v.remove() }, 'Depois'), h('button', { class: 'b sp' }, 'Liberar')))); i.focus(); };
  const opcoes = (titulo: string, texto: string, key: string, atual: string, lista: [string, string][]) => h('div', { class: 'carta v4' }, h('h3', null, titulo), h('p', { class: 'sub', style: 'margin-top:4px' }, texto), h('div', { class: 'escolha', role: 'group', 'aria-label': titulo }, lista.map(([v, n]) => h('button', { 'aria-pressed': String(v === atual), onclick: () => { if (v !== atual) void escolhe(key, v); } }, n))));
  const desenha = () => { const p = social.prefs; if (!p) return; caixa.replaceChildren(
    p.call ? opcoes('Quem pode me chamar', p.call === 'todos' ? 'Qualquer pessoa pode chamar você para jogar.' : p.call === 'amigos' ? 'Só amigos podem chamar você para jogar.' : 'Ninguém pode chamar você para jogar.', 'chamar', p.call, [['todos', 'Todos'], ['amigos', 'Amigos'], ['ninguem', 'Ninguém']]) : '',
    opcoes('Quem pode falar comigo', p.voice === 'todos' ? 'Todos no mundo ouvem você, e você ouve todos.' : p.voice === 'amigos' ? 'Só amigos ouvem você, e você só ouve amigos.' : 'Ninguém ouve você, e você não ouve ninguém.', 'voz', p.voice, [['todos', 'Todos'], ['amigos', 'Amigos'], ['ninguem', 'Ninguém']]),
    opcoes('Quem entra direto no meu mundo', p.visit === 'amigos' ? 'Amigos entram com um toque. Os outros precisam do código.' : p.call ? 'Amigos precisam pedir. Os outros precisam do código.' : 'Todos precisam do código, até os amigos.', 'entrar', p.visit, [['amigos', 'Amigos'], ['ninguem', 'Ninguém']]),
    h('div', { class: 'carta v4 linha' }, h('div', { class: 'sp' }, h('h3', null, 'Mostrar que estou online'), h('p', { class: 'sub', style: 'margin-top:4px' }, 'Só os seus amigos veem isso.')), h('button', { class: 'chave', role: 'switch', 'aria-checked': String(p.online), 'aria-label': 'Mostrar que estou online', onclick: () => void escolhe('online', p.online ? 'nao' : 'sim') })),
    p.guarded ? h('p', { class: 'sub' }, 'Conta de 12 a 17 anos: para liberar "Todos", o seu responsável confirma pelo e-mail.') : ''); };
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
