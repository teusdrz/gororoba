import termos from '../../../legal/termos.md?raw';
import privacidade from '../../../legal/privacidade.md?raw';
import { h, ico } from './dom';

/** Transforma o Markdown simples dos documentos em elementos (sem HTML solto). */
export function markdown(src: string) {
  const out: Node[] = []; let ul: HTMLUListElement | null = null;
  for (const raw of src.split('\n')) { const l = raw.trim(); if (!l) { ul = null; continue; } if (l.startsWith('- ')) { if (!ul) { ul = h('ul'); out.push(ul); } ul.append(h('li', null, l.slice(2))); continue; } ul = null; out.push(l.startsWith('## ') ? h('h3', null, l.slice(3)) : l.startsWith('# ') ? h('h2', null, l.slice(2)) : h('p', null, l)); }
  return out;
}
export function legal(which: 'termos' | 'privacidade') {
  const el = h('section', { class: 'tela enter papel', style: 'z-index:40;position:absolute' }, h('div', { class: 'meio' }, h('header', { class: 'topo', style: 'justify-content:flex-start' }, h('button', { class: 'redondo', 'aria-label': 'Fechar', onclick: () => el.remove() }, ico('fechar')), h('h2', null, which === 'termos' ? 'Termos de uso' : 'Privacidade')), h('article', { class: 'texto' }, markdown(which === 'termos' ? termos : privacidade).slice(1))));
  document.getElementById('ui')!.append(el);
}
