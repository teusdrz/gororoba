import { api, type ApiError } from '../net/api';
import { sound } from '../audio/audio';
import { actor, foeActor, h, ico, logo, toast } from './dom';
import { legal } from './legal';

export interface AuthNav { back: () => void; done: (fresh: boolean) => Promise<void> }
type Mode = 'entrar' | 'criar' | 'esqueci' | 'nova';

const field = (label: string, input: HTMLInputElement, hint?: string) => h('label', { class: 'campo' }, h('span', null, label), input, hint ? h('small', null, hint) : null);
const text = (p: Record<string, unknown>) => h('input', { type: 'text', autocapitalize: 'off', spellcheck: 'false', ...p });

const MIN_PASSWORD = 6;
/** O que ainda falta na senha. As mesmas regras valem no servidor. */
const missing = (pw: string) => [pw.length < MIN_PASSWORD && `${MIN_PASSWORD} caracteres`, !/\p{Lu}/u.test(pw) && '1 letra maiúscula', !/\d/.test(pw) && '1 número'].filter(Boolean) as string[];

/** Barra de força da senha: enquanto falta algo, diz o quê; depois disso a senha já é aceita. */
function passwordStrength(pw: string): { level: number; label: string; color: string } {
  const need = missing(pw);
  if (need.length) return { level: 0, label: `Falta: ${need.join(', ')}`, color: '#c74b3a' };
  if (pw.length >= 10 || (pw.length >= 8 && /[^\p{L}\d]/u.test(pw))) return { level: 3, label: 'Senha forte', color: '#2f9440' };
  return { level: 2, label: 'Senha boa', color: '#2f9440' };
}

function strengthBar(): { el: HTMLElement; update: (pw: string) => void } {
  const fill = h('div', { style: 'height:100%;border-radius:6px;transition:width .3s ease,background .3s ease;width:0' });
  const hint = h('small', { style: 'opacity:.6' }, `Mín. ${MIN_PASSWORD} caracteres, maiúscula e número`);
  const label = h('span', { style: 'font-size:12px;font-weight:700;transition:color .3s ease' });
  const bar = h('div', { style: 'height:8px;border-radius:6px;background:rgba(19,19,19,.08);overflow:hidden;margin-top:6px' }, fill);
  const el = h('div', { style: 'margin-top:2px' }, bar, h('div', { style: 'display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 10px;margin-top:4px' }, label, hint));
  return {
    el,
    update(pw: string) {
      const s = passwordStrength(pw);
      const pct = pw.length === 0 ? 0 : Math.max(10, (s.level / 3) * 100);
      fill.style.width = `${pct}%`;
      fill.style.background = s.color;
      label.style.color = s.color;
      label.textContent = pw.length === 0 ? '' : s.label;
      hint.hidden = pw.length > 0;
    },
  };
}

export function auth(nav: AuthNav, start: Mode = 'criar'): HTMLElement {
  let mode = start, mail = '', known = ''; const root = h('div', { style: 'position:absolute;inset:0' });
  const show = (m: Mode) => { mode = m; draw(); };
  const draw = () => {
    const err = h('div', { class: 'erro', role: 'alert', hidden: true }); const fail = (t: string) => { err.hidden = false; err.textContent = t; sound.sfx('no'); err.scrollIntoView({ block: 'nearest' }); };
    // Erro de campo aparece embaixo do próprio campo; o que sobrar vai para a caixa geral.
    const slots: Record<string, { input: HTMLInputElement; note: HTMLElement }> = {};
    const slot = (key: string, input: HTMLInputElement, el: HTMLElement) => { const note = h('div', { class: 'falha', role: 'alert', hidden: true }); slots[key] = { input, note }; input.addEventListener('input', () => clear(key)); return h('div', null, el, note); };
    const clear = (key: string) => { const s = slots[key]; s.note.hidden = true; s.input.removeAttribute('aria-invalid'); };
    const failed = (x: Error) => {
      const rest: string[] = []; let first: HTMLElement | null = null;
      for (const [k, t] of Object.entries((x as ApiError).fields ?? {})) { const s = slots[k]; if (!s) { rest.push(t); continue; } s.note.replaceChildren(t); s.note.hidden = false; s.input.setAttribute('aria-invalid', 'true'); first ??= s.input; if (k === 'email' && t.includes('já tem conta')) s.note.append(' ', h('button', { type: 'button', class: 'link', onclick: () => { known = s.input.value.trim(); show('entrar'); } }, 'Entrar com esse e-mail')); }
      if (!first) { fail(x.message); return; }
      if (rest.length) fail(rest.join(' ')); else sound.sfx('no'); first.scrollIntoView({ block: 'center' });
    };
    const btn = h('button', { class: 'b cheio', style: 'margin-top:18px;min-height:62px;font-size:20px' });
    const form = (go: () => Promise<void>, ...kids: (Node | null)[]) => h('form', { novalidate: '', onsubmit: async (e: Event) => { e.preventDefault(); if (btn.disabled) return; err.hidden = true; Object.keys(slots).forEach(clear); btn.disabled = true; const label = [...btn.childNodes];
      // Sem resposta: o servidor pode estar acordando, então tenta mais uma vez. Repetir o cadastro é seguro: quem já foi criado entra.
      try { try { await go(); } catch (x) { if ((x as ApiError).status !== 0) throw x; btn.replaceChildren('Conectando…'); await go(); } } catch (x) { failed(x as Error); } finally { btn.replaceChildren(...label); btn.disabled = false; }
    } }, kids, err, btn);
    const pass = (label: string, auto: string, withStrength = false) => {
      const i = text({ type: 'password', autocomplete: auto, maxlength: 128 });
      const eye = h('button', { type: 'button', class: 'link', style: 'position:absolute;right:14px;bottom:5px;text-decoration:none', onclick: () => { i.type = i.type === 'password' ? 'text' : 'password'; eye.textContent = i.type === 'password' ? 'Ver' : 'Esconder'; } }, 'Ver');
      const sb = withStrength ? strengthBar() : null;
      if (sb) i.addEventListener('input', () => sb.update(i.value));
      return { i, el: h('div', null, h('div', { style: 'position:relative' }, field(label, i), eye), sb?.el ?? null) };
    };
    let body: Node, title: string, cls: string, art: Node;
    if (mode === 'entrar') {
      title = 'Bateu fome?'; cls = 'v2'; art = actor('feijao,tomate,sono,sorriso,nenhum,panela,nenhum,dolma,tenis,nenhum', 250, 200, { weapon: 'frigideira' });
      const who = text({ autocomplete: 'username', maxlength: 120, value: known }), pw = pass('Senha', 'current-password'); btn.append('Entrar', ico('seta'));
      body = h('div', null, form(async () => { if (!who.value.trim() || !pw.i.value) throw new Error('Preencha o nome e a senha.'); await api.login(who.value.trim(), pw.i.value); await nav.done(false); }, field('Nome de jogador ou e-mail', who), pw.el), h('button', { class: 'link', onclick: () => show('esqueci') }, 'Esqueci minha senha'));
    } else if (mode === 'criar') {
      title = 'Crie seu treco'; cls = 'v5'; art = actor('gota,menta,normal,lingua,nenhum,bone,nenhum,moletom,tenis,mochila', 180, 196, { cheer: true });
      const user = text({ autocomplete: 'username', maxlength: 16 }), email = text({ type: 'email', autocomplete: 'email', inputmode: 'email', maxlength: 120 }), pw = pass('Senha', 'new-password', true);
      const t1 = h('input', { type: 'checkbox' }), t2 = h('input', { type: 'checkbox' });
      const doc = (id: 'termos' | 'privacidade', label: string) => h('button', { type: 'button', class: 'link', style: 'min-height:0;font-weight:700', onclick: (e: MouseEvent) => { e.preventDefault(); legal(id); } }, label); btn.append('Criar conta', ico('seta'));
      body = form(async () => {
        // Quem confere é o servidor, tudo de uma vez: senha, nome, e-mail e aceite voltam juntos.
        const u = user.value.trim();
        await api.register({ username: u, email: email.value.trim(), password: pw.i.value, acceptTerms: t1.checked, acceptPrivacy: t2.checked }); await nav.done(true);
      }, slot('username', user, field('Nome de jogador', user, 'Os outros veem este nome. Não use seu nome completo.')), slot('email', email, field('E-mail', email, 'Para recuperar a senha se esquecer.')), slot('password', pw.i, pw.el),
        h('label', { class: 'marca' }, t1, h('span', null, 'Li e aceito os ', doc('termos', 'Termos de Uso'), '.')), h('label', { class: 'marca' }, t2, h('span', null, 'Li e aceito a ', doc('privacidade', 'Política de Privacidade'), '.')));
    } else if (mode === 'esqueci') {
      title = 'Esqueceu?'; cls = 'v8'; art = foeActor('zumbi', 170, 180, 1, 3); const email = text({ type: 'email', inputmode: 'email', autocomplete: 'email', maxlength: 120, value: mail }); btn.append('Mandar código');
      body = form(async () => { mail = email.value.trim(); await api.forgot(mail); toast('Se o e-mail tiver conta, o código chega em instantes.', 4000); show('nova'); }, field('Seu e-mail', email, 'Mandamos um código de 6 números que vale por 15 minutos.'));
    } else {
      title = 'Senha nova'; cls = 'v6'; art = foeActor('bule', 170, 180, 0.95); const code = text({ inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: 6 }), pw = pass('Senha nova', 'new-password', true); btn.append('Trocar senha');
      body = form(async () => {
        const need = missing(pw.i.value); if (need.length) throw new Error(`Na senha nova falta: ${need.join(', ')}.`);
        await api.reset(mail, code.value.trim(), pw.i.value); toast('Senha trocada. Agora é só entrar.'); show('entrar');
      }, field('Código do e-mail', code), pw.el);
    }
    const el = h('section', { class: `tela enter ${cls}`, style: `--fundo-topo:var(${({ v2: '--manga', v5: '--chiclete', v8: '--menta', v6: '--limao' } as Record<string, string>)[cls]})` }, h('div', { class: 'meio' },
      h('header', { class: 'topo' }, h('button', { class: 'redondo', 'aria-label': 'Voltar', onclick: () => { sound.sfx('click'); if (mode === 'esqueci' || mode === 'nova') show('entrar'); else nav.back(); } }, ico('voltar')), h('span', { class: 'sp', style: 'text-align:right' }, logo(23))),
      h('div', { style: 'position:relative;height:190px;margin-top:4px' }, h('h1', { style: 'max-width:60%;font-size:clamp(34px,10vw,46px)' }, title), h('div', { style: 'position:absolute;right:-22px;bottom:-22px;pointer-events:none' }, art)),
      h('div', { class: 'carta v4', style: 'padding:8px 20px 22px;border-radius:34px;z-index:1' }, body),
      h('div', { class: 'pilha', style: 'margin-top:16px;justify-items:center;gap:4px' }, mode === 'entrar' ? h('button', { class: 'link', onclick: () => show('criar') }, 'Ainda não tenho conta') : mode === 'criar' ? h('button', { class: 'link', onclick: () => show('entrar') }, 'Já tenho conta') : null)));
    root.replaceChildren(el);
  };
  draw(); return root;
}
