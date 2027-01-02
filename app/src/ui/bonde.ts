import { sound } from '../audio/audio';
import { CORES_BONDE } from '../game/bonde';
import { api, type Mate } from '../net/api';
import type { Snap } from '../net/session';
import { actor, ask, h, ico, modal, toast } from './dom';
import { novidades } from './novidades';
import { cartao } from './social';
import { S } from './state';

/** O bonde de agora. [pronto]: o servidor desta partida sabe o que é um bonde; antes disso nenhum botão aparece. */
export const bonde = { pronto: false, gente: [] as Mate[] };
export const noBonde = (id: string) => bonde.gente.some((m) => m.id === id);
export const corDoBonde = (id: string) => CORES_BONDE[bonde.gente.find((m) => m.id === id)?.color ?? -1];
type Nova = [Mate, string, string];
let ouvinte: ((novas: Nova[], formou: boolean) => void) | null = null;

/** Começou outra partida: espera o servidor dela dizer como está o bonde. */
export const novaPartida = () => { bonde.pronto = false; };
/** Outra conta entrou neste aparelho. */
export const esqueceBonde = () => { bonde.gente = []; bonde.pronto = false; };
const some = (...inicio: string[]) => document.querySelectorAll('.brinde').forEach((q) => { if (inicio.some((t) => q.textContent?.startsWith(t))) q.remove(); });
/** O aviso mais completo, que fala da proteção, chega logo depois pelo mundo: fica só ele. */
export const avisoDaProtecao = (t: string) => { if (t.includes('do bonde')) some('Você saiu do bonde', 'O bonde acabou', 'Você não está mais no bonde'); };

/** O servidor contou como está o bonde. [porque]: por que acabou para mim. */
export function chegaBonde(lista: Mate[] | null, porque = '') {
  const antes = bonde.gente, eu = S.profile?.id ?? '', agora = lista ?? []; bonde.pronto = true; bonde.gente = agora;
  if (!agora.length) { if (antes.length) { sound.sfx(porque === 'saiu' ? 'click' : 'no'); toast(porque === 'saiu' ? 'Você saiu do bonde' : porque === 'tirado' ? 'Você não está mais no bonde' : porque === 'acabou' ? 'O bonde acabou: só sobrou você' : 'Seu bonde acabou enquanto você estava fora', 3600); } ouvinte?.([], false); return; }
  if (!antes.length) { sound.sfx('mission'); ouvinte?.([], true); return; }
  const novas: Nova[] = [], era = new Map(antes.map((m) => [m.id, m]));
  for (const m of agora) {
    const v = era.get(m.id); era.delete(m.id);
    if (m.id === eu) { if (m.leader && v && !v.leader) novidades.poe('Agora você é o líder do bonde'); continue; }
    if (!v) { novas.push([m, 'entrou no bonde', 'bom']); continue; }
    if (v.state !== m.state && !(v.state === 'caiu' && m.state === 'fora')) novas.push([m, { aqui: 'voltou', mundo: 'foi para outro mundo', caiu: 'perdeu a conexão', fora: 'saiu do mundo' }[m.state], m.state === 'aqui' ? 'bom' : '']);
    else if (m.leader && !v.leader) novas.push([m, 'agora é líder', 'bom']);
  }
  for (const m of era.values()) if (m.id !== eu) novas.push([m, 'saiu do bonde', '']);
  if (novas.some((n) => n[2] === 'bom')) sound.sfx('part'); ouvinte?.(novas, false);
}

const metros = (n: number) => `${Math.max(1, Math.round(n / 100))} m`;
const outros = () => bonde.gente.filter((m) => m.id !== S.profile?.id), caiu = (p: Snap['P'][number] | undefined) => !!p && p[6] === 5 && !(p[12] & 64);
/** Durante a partida, conta para as novidades quem entrou, saiu, caiu, levantou ou marcou um ponto. [susto]: alguém do bonde precisa de ajuda. */
export class VigiaBonde {
  private caidos = new Set<string>(); private ponto = '';
  constructor(private susto: () => void) { ouvinte = (novas, formou) => { if (formou) novidades.poe(`Seu bonde: ${outros().map((m) => m.username).join(', ')}`); else novas.forEach(([m, t]) => novidades.poe(`${m.username} ${t}`)); }; }
  destroy() { ouvinte = null; }
  tick(s: Snap) {
    const eu = s.P.find((p) => p[0] === s.me.id); if (!eu) return; const longe = (x: number, y: number) => metros(Math.hypot(x - eu[2], y - eu[3]));
    for (const m of outros()) { const p = s.P.find((q) => q[0] === m.id), c = caiu(p); if (c === this.caidos.has(m.id)) continue; if (c) { this.caidos.add(m.id); sound.sfx('no'); this.susto(); novidades.poe(`${m.username} caiu a ${longe(p![2], p![3])}. Corre lá!`); } else { this.caidos.delete(m.id); if (p) novidades.poe(`${m.username} está de pé de novo`); } }
    const q = s.me.ponto, k = q ? `${q[3]}|${q[0]}|${q[1]}` : ''; if (k !== this.ponto) { this.ponto = k; const m = q && outros().find((v) => v.id === q[3]); if (q && m) { novidades.poe(`${m.username} marcou um ponto a ${longe(q[0], q[1])}`); sound.sfx('part'); } }
  }
}
/** Para o painel: nome, cor, vida e, quando não dá para ver a vida, uma palavra. */
export const fileiraBonde = (s: Snap): [string, string, number, string][] => outros().map((m) => { const p = s.P.find((q) => q[0] === m.id), eu = s.P.find((q) => q[0] === s.me.id);
  return [m.username, CORES_BONDE[m.color], p ? Math.max(3, Math.round(100 * p[7])) : 0, caiu(p) && eu ? `caiu, ${metros(Math.hypot(p![2] - eu[2], p![3] - eu[3]))}` : !p || m.state !== 'aqui' ? { aqui: 'chegando', mundo: 'em outro mundo', caiu: 'sem conexão', fora: 'fora do mundo' }[m.state] : '']; });

/** Pelo menu: quem está no bonde e o botão de sair. */
export function telaBonde() {
  const lista = h('div', { class: 'pilha', style: 'gap:8px' }), eu = S.profile?.id ?? ''; let antes = '';
  const sai = () => ask('Sair do bonde?', 'Seus amigos continuam seus amigos. Para voltar, alguém do bonde precisa chamar você.', 'Sair do bonde', () => { void api.leaveSquad().then(() => { v.remove(); }).catch((e: Error) => { sound.sfx('no'); toast(e.message, 3400); }); });
  const v = modal('papel', h('div', { class: 'linha', style: 'margin-bottom:14px' }, h('h2', { class: 'sp' }, 'Seu bonde'), h('button', { class: 'redondo', 'aria-label': 'Fechar', onclick: () => { sound.sfx('click'); v.remove(); } }, ico('fechar'))), lista); v.style.zIndex = '9';
  const onde = (m: Mate) => [m.leader ? 'líder' : '', m.id === eu ? 'você' : { aqui: 'no seu mundo', mundo: 'em outro mundo', caiu: 'sem conexão, o lugar fica guardado', fora: 'fora do mundo, o lugar fica guardado' }[m.state]].filter(Boolean).join(', ').replace(/^./, (q) => q.toUpperCase());
  const desenha = () => {
    const g = [...bonde.gente].sort((a, b) => Number(b.id === eu) - Number(a.id === eu)), k = JSON.stringify(g); if (k === antes) return; antes = k; if (!g.length) { v.remove(); return; }
    lista.replaceChildren(...g.map((m) => h('button', { class: 'pessoa dobonde', style: `--k:${CORES_BONDE[m.color]}`, disabled: m.id === eu, onclick: () => { sound.sfx('click'); cartao(m.id, m); } }, actor(m.look, 54, 60), h('span', { class: 'sp' }, h('b', null, m.username), h('i', null, onde(m))), m.id === eu ? null : ico('seta'))),
      h('p', { class: 'sub', style: 'margin:6px 2px 2px' }, g.length < 4 ? `Cabe mais ${4 - g.length}. Toque em alguém e chame pro bonde.` : 'O bonde está completo.'), h('button', { class: 'b cheio papel', onclick: () => { sound.sfx('click'); sai(); } }, 'Sair do bonde', ico('sair')));
  };
  desenha(); const t = window.setInterval(() => { if (!v.isConnected) clearInterval(t); else desenha(); }, 500);
}
