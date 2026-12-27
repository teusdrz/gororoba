import { api, type ApiError } from '../net/api';
import { sound } from '../audio/audio';
import { actor, foeActor, h, ico, logo, toast } from './dom';
import { legal } from './legal';
import { DEMO } from './state';

export interface AuthNav { back: () => void; done: (fresh: boolean) => void; guest: () => void }
type Mode = 'entrar' | 'criar' | 'esqueci' | 'nova';

const field = (label: string, input: HTMLInputElement, hint?: string) => h('label', { class: 'campo' }, h('span', null, label), input, hint ? h('small', null, hint) : null);
const text = (p: Record<string, unknown>) => h('input', { type: 'text', autocapitalize: 'off', spellcheck: 'false', ...p });
export function ageOn(birth: string, now = new Date()) { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(birth); if (!m) return NaN; const [y, mo, d] = [+m[1], +m[2], +m[3]]; let a = now.getFullYear() - y; if (now.getMonth() + 1 < mo || (now.getMonth() + 1 === mo && now.getDate() < d)) a--; return a; }

/** Entrada e cadastro em formato de figurinha, com o personagem por cima do título. */
export function auth(nav: AuthNav, start: Mode = 'criar'): HTMLElement {
  let mode = start, mail = ''; const root = h('div', { style: 'position:absolute;inset:0' });
  const show = (m: Mode) => { mode = m; draw(); };
  const draw = () => {
    const err = h('div', { class: 'erro', role: 'alert', hidden: true }); const fail = (t: string) => { err.hidden = false; err.textContent = t; sound.sfx('no'); err.scrollIntoView({ block: 'nearest' }); };
    const btn = h('button', { class: 'b cheio', style: 'margin-top:18px;min-height:62px;font-size:20px' });
    if (DEMO) { btn.type = 'button'; btn.addEventListener('click', () => { toast('Esta prévia roda sem servidor. Você vai jogar como visitante.', 4200); nav.guest(); }); }
    const form = (go: () => Promise<void>, ...kids: (Node | null)[]) => h('form', { novalidate: '', onsubmit: async (e: Event) => { e.preventDefault(); if (btn.disabled) return; err.hidden = true; btn.disabled = true; try { await go(); } catch (x) { const ae = x as ApiError; if (ae.status === 0) { btn.textContent = 'Conectando…'; try { await go(); } catch (x2) { fail((x2 as ApiError).message); btn.disabled = false; return; } } else { fail(ae.message); btn.disabled = false; return; } } btn.disabled = false; } }, kids, err, btn);
    const pass = (label: string, auto: string) => { const i = text({ type: 'password', autocomplete: auto, maxlength: 128 }); const eye = h('button', { type: 'button', class: 'link', style: 'position:absolute;right:14px;bottom:5px;text-decoration:none', onclick: () => { i.type = i.type === 'password' ? 'text' : 'password'; eye.textContent = i.type === 'password' ? 'Ver' : 'Esconder'; } }, 'Ver'); return { i, el: h('div', { style: 'position:relative' }, field(label, i), eye) }; };
    let body: Node, title: string, cls: string, art: Node;
    if (mode === 'entrar') {
      title = 'Bateu fome?'; cls = 'v2'; art = actor('feijao,tomate,sono,sorriso,nenhum,panela,nenhum,dolma,tenis,nenhum', 250, 200, { weapon: 'frigideira' });
      const who = text({ autocomplete: 'username', maxlength: 120 }), pw = pass('Senha', 'current-password'); btn.append('Entrar', ico('seta'));
      body = h('div', null, form(async () => { if (!who.value.trim() || !pw.i.value) throw new Error('Preencha o nome e a senha.'); await api.login(who.value.trim(), pw.i.value); nav.done(false); }, field('Nome de jogador ou e-mail', who), pw.el), h('button', { class: 'link', onclick: () => show('esqueci') }, 'Esqueci minha senha'));
    } else if (mode === 'criar') {
      title = 'Crie seu treco'; cls = 'v5'; art = actor('gota,menta,normal,lingua,nenhum,bone,nenhum,moletom,tenis,mochila', 180, 196, { cheer: true });
      const user = text({ autocomplete: 'username', maxlength: 16 }), email = text({ type: 'email', autocomplete: 'email', inputmode: 'email', maxlength: 120 }), pw = pass('Senha', 'new-password'), birth = h('input', { type: 'date', max: new Date().toISOString().slice(0, 10), min: '1920-01-01', autocomplete: 'bday' }), guard = text({ type: 'email', inputmode: 'email', maxlength: 120 });
      const t1 = h('input', { type: 'checkbox' }), t2 = h('input', { type: 'checkbox' }), t3 = h('input', { type: 'checkbox' }); const minor = h('div', { hidden: true, style: 'margin-top:14px;padding:2px 16px 16px;border-radius:22px;background:#fff3cf' }, field('E-mail do seu responsável', guard), h('label', { class: 'marca' }, t3, h('span', null, 'Meu pai, minha mãe ou responsável sabe e deixou eu criar esta conta.')));
      birth.addEventListener('change', () => { const a = ageOn(birth.value); minor.hidden = !(a >= 12 && a < 18); if (a < 12) fail('Contas são para maiores de 12 anos. Você pode jogar como visitante.'); else err.hidden = true; });
      const doc = (id: 'termos' | 'privacidade', label: string) => h('button', { type: 'button', class: 'link', style: 'min-height:0;font-weight:700', onclick: (e: MouseEvent) => { e.preventDefault(); legal(id); } }, label); btn.append('Criar conta', ico('seta'));
      body = form(async () => {
        const u = user.value.trim(), a = ageOn(birth.value); if (!/^[A-Za-z0-9_]{3,16}$/.test(u)) throw new Error('O nome precisa ter de 3 a 16 letras, números ou _.'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) throw new Error('Confira o e-mail.'); if (pw.i.value.length < 10) throw new Error('A senha precisa ter pelo menos 10 caracteres.'); if (!(a >= 0)) throw new Error('Informe sua data de nascimento.'); if (a < 12) throw new Error('Contas são para maiores de 12 anos. Você pode jogar como visitante.');
        if (a < 18 && (!t3.checked || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guard.value.trim()))) throw new Error('Precisamos do e-mail e da autorização do seu responsável.'); if (!t1.checked || !t2.checked) throw new Error('Para criar a conta, aceite os Termos e a Política de Privacidade.');
        await api.register({ username: u, email: email.value.trim(), password: pw.i.value, birthDate: birth.value, guardianEmail: a < 18 ? guard.value.trim() : undefined, acceptTerms: t1.checked, acceptPrivacy: t2.checked }); nav.done(true);
      }, field('Nome de jogador', user, 'Os outros veem este nome. Não use seu nome completo.'), field('E-mail', email), pw.el, field('Data de nascimento', birth), minor, h('label', { class: 'marca' }, t1, h('span', null, 'Li e aceito os ', doc('termos', 'Termos de Uso'), '.')), h('label', { class: 'marca' }, t2, h('span', null, 'Li e aceito a ', doc('privacidade', 'Política de Privacidade'), '.')));
    } else if (mode === 'esqueci') {
      title = 'Esqueceu?'; cls = 'v8'; art = foeActor('zumbi', 170, 180, 1, 3); const email = text({ type: 'email', inputmode: 'email', autocomplete: 'email', maxlength: 120, value: mail }); btn.append('Mandar código');
      body = form(async () => { mail = email.value.trim(); await api.forgot(mail); toast('Se o e-mail tiver conta, o código chega em instantes.', 4000); show('nova'); }, field('Seu e-mail', email, 'Mandamos um código de 6 números que vale por 15 minutos.'));
    } else {
      title = 'Senha nova'; cls = 'v6'; art = foeActor('bule', 170, 180, 0.95); const code = text({ inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: 6 }), pw = pass('Senha nova', 'new-password'); btn.append('Trocar senha');
      body = form(async () => { if (pw.i.value.length < 10) throw new Error('A senha precisa ter pelo menos 10 caracteres.'); await api.reset(mail, code.value.trim(), pw.i.value); toast('Senha trocada. Agora é só entrar.'); show('entrar'); }, field('Código do e-mail', code), pw.el);
    }
    const el = h('section', { class: `tela enter ${cls}`, style: `--fundo-topo:var(${({ v2: '--manga', v5: '--chiclete', v8: '--menta', v6: '--limao' } as Record<string, string>)[cls]})` }, h('div', { class: 'meio' },
      h('header', { class: 'topo' }, h('button', { class: 'redondo', 'aria-label': 'Voltar', onclick: () => { sound.sfx('click'); if (mode === 'esqueci' || mode === 'nova') show('entrar'); else nav.back(); } }, ico('voltar')), h('span', { class: 'sp', style: 'text-align:right' }, logo(23))),
      h('div', { style: 'position:relative;height:190px;margin-top:4px' }, h('h1', { style: 'max-width:60%;font-size:clamp(34px,10vw,46px)' }, title), h('div', { style: 'position:absolute;right:-22px;bottom:-22px;pointer-events:none' }, art)),
      h('div', { class: 'carta v4', style: 'padding:8px 20px 22px;border-radius:34px;z-index:1' }, body),
      h('div', { class: 'pilha', style: 'margin-top:16px;justify-items:center;gap:4px' }, mode === 'entrar' ? h('button', { class: 'link', onclick: () => show('criar') }, 'Ainda não tenho conta') : mode === 'criar' ? h('button', { class: 'link', onclick: () => show('entrar') }, 'Já tenho conta') : null, h('button', { class: 'link', onclick: nav.guest }, 'Jogar sem conta neste aparelho'))));
    root.replaceChildren(el);
  };
  draw(); return root;
}
